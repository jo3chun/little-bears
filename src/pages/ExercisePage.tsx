import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Lightbulb, Sparkles, Volume2 } from 'lucide-react';
import type { ActivityDef, Exercise, Lang, LevelDef, Msg } from '../types';
import { ASSESSMENT_ID, getActivity, getLevel, isLevelId, isSubject } from '../data/levels';
import { generateAssessment, generatePractice, generateSession } from '../services/learningEngine';
import {
  addTime,
  finishSession,
  isActivityComplete,
  isAssessmentOpen,
  isLevelUnlocked,
  recordAnswer,
  type SessionResult,
} from '../services/progressService';
import { store } from '../services/storage';
import { TopBar } from '../components/navigation/TopBar';
import { IconButton, Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { Celebration } from '../components/common/Celebration';
import { ExerciseView } from '../components/exercises/ExerciseView';
import { SessionEnd } from '../components/learning/SessionEnd';
import { useLanguage } from '../hooks/useLanguage';
import { useSpeech } from '../hooks/useSpeech';
import { useProgress } from '../hooks/useProgress';
import { useAppData } from '../hooks/useAppData';

const MAX_EXTRA = 2;
const IDLE_CAP_MS = 60_000;

interface Feedback {
  kind: 'praise' | 'hint';
  text: string;
}

function buildQueue(level: LevelDef, activity: ActivityDef | undefined, count: number, lang: Lang): Exercise[] {
  return activity ? generateSession(activity, count, Math.random, lang) : generateAssessment(level, Math.random, lang);
}

export default function ExercisePage() {
  const { subject, levelId, activityId } = useParams();
  const progress = useProgress();
  const { lang } = useLanguage();
  const id = Number(levelId);
  const level = isSubject(subject) && isLevelId(id) ? getLevel(subject, id) : undefined;
  const isAssessment = activityId === ASSESSMENT_ID;
  const activity = !isAssessment && activityId ? getActivity(activityId) : undefined;

  if (!progress || !level) return <Navigate to="/learn" replace />;
  const levelUrl = `/learn/${level.subject}/${level.id}`;
  if (!isAssessment && (!activity || activity.level !== level.id || activity.subject !== level.subject)) return <Navigate to={levelUrl} replace />;
  if (!isLevelUnlocked(progress.profile, level.key)) return <Navigate to={levelUrl} replace />;
  if (isAssessment && !isAssessmentOpen(progress.profile, level.key) && !progress.profile.assessments[level.key]?.passed)
    return <Navigate to={levelUrl} replace />;

  // Reading and writing content is language-specific, so a language change starts a fresh session.
  const sessionKey = `${level.key}-${activityId}${level.subject === 'numbers' ? '' : `-${lang}`}`;
  return <Session key={sessionKey} level={level} activity={activity} isAssessment={isAssessment} />;
}

function Session({ level, activity, isAssessment }: { level: LevelDef; activity?: ActivityDef; isAssessment: boolean }) {
  const { t, tm, lang, pack } = useLanguage();
  const { speak, cancel, play, canSpeak } = useSpeech();
  const { settings } = useAppData();
  const navigate = useNavigate();
  const progress = useProgress()!;
  const profileId = progress.profile.id;
  const practiceOnly = !!activity?.practiceOnly;

  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState<Exercise[]>(() => buildQueue(level, activity, settings.questionsPerActivity, lang));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [extras, setExtras] = useState<Set<string>>(new Set());
  const [tally, setTally] = useState({ scored: 0, correct: 0 });
  const [result, setResult] = useState<SessionResult | null>(null);
  const [celebrate, setCelebrate] = useState(0);
  const startedAt = useRef(Date.now());
  const lastTick = useRef(Date.now());

  const ex = queue[index];
  // Development-only test seam: lets automated browser tests see the current exercise.
  if (import.meta.env.DEV) (window as unknown as { __lnaExercise?: Exercise }).__lnaExercise = ex;

  /* --- time tracking: count active time, ignore long pauses --- */
  const tick = useCallback(() => {
    const now = Date.now();
    addTime(profileId, Math.min(now - lastTick.current, IDLE_CAP_MS));
    lastTick.current = now;
  }, [profileId]);
  useEffect(() => () => tick(), [tick]);

  /* --- speak each new question --- */
  const questionText = ex ? tm(ex.question) : '';
  const spokenQuestion = ex ? tm(ex.speech ?? ex.question) : '';
  useEffect(() => {
    if (!ex || result || !settings.autoSpeak) return;
    const timer = window.setTimeout(() => speak(spokenQuestion), 250);
    return () => window.clearTimeout(timer);
    // speak only when the question (or language) changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex?.id, lang, result]);
  useEffect(() => () => cancel(), [cancel]);

  const say = useCallback(
    (text: string) => {
      play('tap');
      speak(text);
    },
    [play, speak],
  );

  const sayNumber = useCallback(
    (n: number) => {
      play('tap', n);
      if (n > 0 && level.subject === 'numbers') speak(pack.grammar.word(n));
    },
    [level.subject, pack, play, speak],
  );

  const onAttempt = useCallback(
    (correct: boolean, message?: Msg) => {
      if (!ex || solved) return;
      const firstTry = wrong === 0;
      if (ex.scored && firstTry) {
        recordAnswer(profileId, ex, correct);
        setTally((s) => ({ scored: s.scored + 1, correct: s.correct + (correct ? 1 : 0) }));
      }
      tick();
      if (correct) {
        setSolved(true);
        const text = tm(ex.praise);
        setFeedback({ kind: 'praise', text });
        setCelebrate((c) => c + 1);
        play('correct');
        speak(text);
        return;
      }
      // Gentle retry: never a "wrong", always a hint and another chance.
      if (firstTry && ex.scored && !isAssessment && activity && extras.size < MAX_EXTRA) {
        const used = new Set(queue.map((q) => q.signature));
        const extra = generatePractice(activity, ex, used, Math.random, lang);
        setQueue((q) => [...q, extra]);
        setExtras((s) => new Set(s).add(extra.id));
      }
      const tries = ['fb.tryAgain1', 'fb.tryAgain2', 'fb.tryAgain3'];
      const lead = t(tries[wrong % tries.length]);
      const text = message ? `${lead} ${tm(message)}` : `${lead} ${tm(ex.hint)}`;
      setWrong((w) => w + 1);
      setFeedback({ kind: 'hint', text });
      play('tryAgain');
      speak(text);
    },
    [activity, ex, extras.size, isAssessment, lang, play, profileId, queue, solved, speak, t, tick, tm, wrong],
  );

  const onPick = (value: number) => {
    if (!ex || solved) return;
    if (value === ex.answer) onAttempt(true);
    else {
      setEliminated((e) => [...e, value]);
      onAttempt(false);
    }
  };

  const finish = () => {
    tick();
    const scored = practiceOnly ? 0 : tally.scored;
    const res = finishSession(
      profileId,
      { subject: level.subject, level: level.id, activityId: activity?.id ?? ASSESSMENT_ID, startedAt: startedAt.current, scored, correctFirstTry: tally.correct, practiceOnly },
      settings.masteryThreshold,
    );
    setResult(res);
    play('fanfare');
    const title = practiceOnly
      ? t(level.subject === 'numbers' ? 'end.intro' : 'end.introLetters')
      : isAssessment
        ? res.completed ? t('end.levelPassed', { n: level.id }) : t('end.levelNotYet')
        : res.completed ? t('end.great') : t('end.good');
    speak(`${title} ${res.stars > 0 ? t('end.stars', { n: res.stars }) : ''}`);
  };

  const next = () => {
    cancel();
    if (index + 1 >= queue.length) {
      finish();
      return;
    }
    setIndex((i) => i + 1);
    setWrong(0);
    setEliminated([]);
    setSolved(false);
    setFeedback(null);
  };

  const again = () => {
    setQueue(buildQueue(level, activity, settings.questionsPerActivity, lang));
    setIndex(0);
    setWrong(0);
    setEliminated([]);
    setSolved(false);
    setFeedback(null);
    setExtras(new Set());
    setTally({ scored: 0, correct: 0 });
    setResult(null);
    setRound((r) => r + 1);
    startedAt.current = Date.now();
    lastTick.current = Date.now();
  };

  const title = activity ? t(`activity.${activity.id}.title`) : t('level.assessment');

  if (result) {
    const profile = store.get().profiles.find((p) => p.id === profileId);
    const nextActivity =
      profile && activity
        ? (level.activities.find((a) => a.id !== activity.id && !isActivityComplete(profile, a.id))?.id ??
          (isAssessmentOpen(profile, level.key) && !profile.assessments[level.key]?.passed ? ASSESSMENT_ID : undefined))
        : undefined;
    return (
      <div className="min-h-dvh">
        <TopBar back={`/learn/${level.subject}/${level.id}`} title={title} />
        <main className="mx-auto max-w-3xl px-4 pb-12">
          <SessionEnd
            result={result}
            level={level}
            isAssessment={isAssessment}
            practiceOnly={practiceOnly}
            nextActivityId={nextActivity}
            onAgain={again}
          />
        </main>
      </div>
    );
  }

  if (!ex) return null;
  const isIntro = ex.type === 'intro';
  const position = index + 1;
  const isExtra = extras.has(ex.id);

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar
        back={() => navigate(`/learn/${level.subject}/${level.id}`)}
        title={<span className="text-base font-bold text-muted sm:text-lg">{title}</span>}
      />
      <div className="mx-auto w-full max-w-3xl px-4">
        <ProgressBar
          value={(index + (solved ? 1 : 0)) / queue.length}
          color={level.color}
          height={12}
          label={t('ex.progress', { n: position, total: queue.length })}
        />
        <p className="mt-1 text-right text-sm font-semibold text-muted">{t('ex.progress', { n: position, total: queue.length })}</p>
      </div>

      <main className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-5 px-4 pb-8 pt-2" key={`${round}-${ex.id}`}>
        {isExtra ? (
          <span className="rounded-full bg-dusty-soft px-3 py-1 text-sm font-bold text-dusty-deep">{t('ex.extraPractice')}</span>
        ) : null}
        <div className="anim-fade flex w-full items-start justify-center gap-3">
          <h1 className="text-center text-2xl font-black leading-snug sm:text-3xl" aria-live="polite">
            {questionText}
          </h1>
          {canSpeak ? (
            <IconButton label={t('nav.repeat')} onClick={() => speak(spokenQuestion)} className="mt-0.5">
              <Volume2 className="h-6 w-6" />
            </IconButton>
          ) : null}
        </div>
        {ex.helper && !solved ? <p className="-mt-2 text-center text-base text-muted">{tm(ex.helper)}</p> : null}

        <div className="anim-fade flex w-full flex-1 flex-col items-center justify-center py-2">
          <ExerciseView ex={ex} solved={solved} eliminated={eliminated} onPick={onPick} onAttempt={onAttempt} onCount={sayNumber} onSay={say} onRepeat={() => speak(spokenQuestion)} />
        </div>

        {celebrate > 0 && solved ? <Celebration seed={celebrate} /> : null}

        <div className="w-full max-w-xl" aria-live="assertive">
          {feedback ? (
            <div
              className={`anim-fade flex items-start gap-3 rounded-2xl px-4 py-3 text-lg font-bold ${
                feedback.kind === 'praise' ? 'bg-sage-soft text-charcoal' : 'bg-mustard-soft text-charcoal'
              }`}
            >
              {feedback.kind === 'praise' ? (
                <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-sage-deep" aria-hidden="true" />
              ) : (
                <Lightbulb className="mt-0.5 h-6 w-6 shrink-0 text-mustard-deep" aria-hidden="true" />
              )}
              <span>
                <span className="sr-only">{feedback.kind === 'praise' ? t('fb.correct') : t('fb.hint')}: </span>
                {feedback.text}
              </span>
            </div>
          ) : null}
        </div>

        {solved || isIntro ? (
          <Button size="xl" className="w-full max-w-sm" icon={<ArrowRight className="h-7 w-7" />} onClick={next} autoFocus={solved}>
            {position >= queue.length ? t('ex.done') : t('ex.next')}
          </Button>
        ) : null}
      </main>
    </div>
  );
}
