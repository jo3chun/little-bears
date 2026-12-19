import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, LogOut, Pencil, Play, Plus, RotateCcw, Trash2, Unlock, Lock, Check } from 'lucide-react';
import type { ChildProfile, LevelId, Subject } from '../types';
import { TopBar } from '../components/navigation/TopBar';
import { ParentGate } from '../components/dashboard/ParentGate';
import { ColumnChart, HBarList } from '../components/dashboard/Charts';
import { Button } from '../components/common/Button';
import { Dialog } from '../components/common/Dialog';
import { Avatar } from '../components/common/AvatarPicker';
import { ProfileForm } from '../components/common/ProfileForm';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { allActivities, getActivity, levelPrefix, levelsOf, subjects } from '../data/levels';
import { instrumentIds, sfxIds } from '../services/music';
import { MusicIcon } from '../components/music/MusicIcon';
import { useLanguage } from '../hooks/useLanguage';
import { useProfiles } from '../hooks/useProfiles';
import { useAppData, useSettings } from '../hooks/useAppData';
import { useSpeech, useVoices } from '../hooks/useSpeech';
import { packs } from '../i18n';
import {
  accuracy,
  activityTitleKey,
  currentLevel,
  dayKey,
  exportData,
  isActivityComplete,
  isLevelPassed,
  isLevelUnlocked,
  letterStruggles,
  minutesByDay,
  overallProgress,
  resetProgress,
  setLevelUnlocked,
  struggles,
  suggestions,
  totalMinutes,
  totalStars,
} from '../services/progressService';
import { clearData, defaultData, store } from '../services/storage';
import { isEmbedded } from '../services/cloudSync';

// The gate stays open until the app is reloaded or the parent leaves.
let gatePassed = false;

export default function ParentDashboard() {
  const [open, setOpen] = useState(gatePassed);
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (!open) {
    return (
      <div className="min-h-dvh">
        <TopBar back="/" title={t('parent.title')} showSound={false} />
        <main className="px-4 py-6">
          <ParentGate
            onPass={() => {
              gatePassed = true;
              setOpen(true);
            }}
          />
        </main>
      </div>
    );
  }

  const leave = () => {
    gatePassed = false;
    navigate('/');
  };

  return (
    <div className="min-h-dvh bg-[#F6F2E9]">
      <TopBar
        back={leave}
        title={t('parent.title')}
        showSound={false}
        right={
          <Button variant="secondary" icon={<LogOut className="h-5 w-5" />} onClick={leave} className="hidden sm:inline-flex">
            {t('parent.exit')}
          </Button>
        }
      />
      <Dashboard />
    </div>
  );
}

function Section({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
      <h2 className="text-xl font-extrabold">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-muted">{hint}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Tile({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="rounded-2xl bg-cream p-4">
      <p className="text-sm font-bold text-muted">{label}</p>
      <p className="mt-1 text-3xl font-black tabular-nums">{value}</p>
      {sub ? <p className="text-xs font-semibold text-muted">{sub}</p> : null}
    </div>
  );
}

function Switch({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <label className={`flex min-h-12 items-center justify-between gap-4 ${disabled ? 'opacity-50' : ''}`}>
      <span className="font-semibold">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? 'bg-sage-deep' : 'bg-[#CFC8B8]'}`}
      >
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-[left] ${checked ? 'left-7' : 'left-1'}`} />
      </button>
    </label>
  );
}

function Dashboard() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const data = useAppData();
  const { profiles, active, create, edit, remove, select } = useProfiles();
  const [selectedId, setSelectedId] = useState<string | null>(active?.id ?? profiles[0]?.id ?? null);
  const child = profiles.find((p) => p.id === selectedId) ?? profiles[0] ?? null;
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<ChildProfile | null>(null);
  const [confirm, setConfirm] = useState<null | { text: string; action: () => void }>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const locale = lang === 'en' ? 'en-GB' : lang === 'de' ? 'de-CH' : 'fr-CH';

  const embedded = isEmbedded();
  const doExport = () => {
    if (embedded) {
      // Downloads are blocked inside an embedding frame: copy instead.
      navigator.clipboard
        ?.writeText(exportData(data))
        .then(() => setNotice(t('parent.copied')))
        .catch(() => setNotice(t('error.generic')));
      return;
    }
    const blob = new Blob([exportData(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `little-bears-${dayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 pb-16 pt-2 sm:px-6">
      <p className="text-sm text-muted">{t(embedded ? 'parent.privacyCloud' : 'parent.privacy')}</p>

      {/* Child selector */}
      <section aria-label={t('parent.child')} className="flex flex-wrap items-center gap-2">
        {profiles.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={child?.id === p.id}
            onClick={() => setSelectedId(p.id)}
            className={`inline-flex min-h-12 items-center gap-2 rounded-2xl border-2 px-3 font-bold ${
              child?.id === p.id ? 'border-charcoal bg-white' : 'border-line bg-white/60'
            }`}
          >
            <Avatar kind={p.avatar} size={32} />
            {p.name}
          </button>
        ))}
        <Button variant="soft" icon={<Plus className="h-5 w-5" />} onClick={() => setAdding(true)}>
          {t('parent.addChild')}
        </Button>
      </section>

      {!child ? (
        <Section title={t('parent.noProfiles')}>
          <Button icon={<Plus className="h-5 w-5" />} onClick={() => setAdding(true)}>
            {t('parent.addChild')}
          </Button>
        </Section>
      ) : (
        <ChildReport
          child={child}
          locale={locale}
          onPlay={(subject, levelId, activityId) => {
            select(child.id);
            gatePassed = false;
            navigate(`/play/${subject}/${levelId}/${activityId}`);
          }}
          onConfirm={setConfirm}
          onNotice={setNotice}
          onEdit={() => setEditing(child)}
          onDelete={() =>
            setConfirm({
              text: t('parent.deleteConfirm', { name: child.name }),
              action: () => {
                remove(child.id);
                setSelectedId(null);
              },
            })
          }
        />
      )}

      <SettingsSection />

      <Section title={t('parent.data')} hint={t('parent.exportHint')}>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" icon={<Download className="h-5 w-5" />} onClick={doExport}>
            {embedded ? t('parent.exportCopy') : t('parent.export')}
          </Button>
          <Button
            variant="danger"
            icon={<Trash2 className="h-5 w-5" />}
            onClick={() =>
              setConfirm({
                text: t('parent.resetAllConfirm'),
                action: () => {
                  clearData();
                  store.replace({ ...defaultData(), language: data.language, settings: data.settings });
                  setSelectedId(null);
                },
              })
            }
          >
            {t('parent.resetAll')}
          </Button>
        </div>
      </Section>

      {notice ? (
        <p role="status" className="rounded-2xl bg-sage-soft px-4 py-3 font-bold">
          {notice}
        </p>
      ) : null}

      <Dialog open={adding} title={t('profiles.create')} onClose={() => setAdding(false)}>
        <ProfileForm
          onSave={(name, avatar) => {
            const p = create(name, avatar);
            setSelectedId(p.id);
            setAdding(false);
          }}
          onCancel={() => setAdding(false)}
        />
      </Dialog>

      <Dialog open={!!editing} title={t('profiles.edit')} onClose={() => setEditing(null)}>
        {editing ? (
          <ProfileForm
            initialName={editing.name}
            initialAvatar={editing.avatar}
            onSave={(name, avatar) => {
              edit(editing.id, name, avatar);
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        ) : null}
      </Dialog>

      <Dialog
        open={!!confirm}
        title={t('parent.reset')}
        onClose={() => setConfirm(null)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              {t('parent.cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                confirm?.action();
                setConfirm(null);
              }}
            >
              {t('parent.confirm')}
            </Button>
          </>
        }
      >
        {confirm?.text}
      </Dialog>
    </main>
  );
}

/** Music at a glance: what the child has explored and made. */
function MusicReport({ child }: { child: ChildProfile }) {
  const { t } = useLanguage();
  const heard = child.music?.heard ?? [];
  const inst = instrumentIds.filter((i) => heard.includes(i));
  const sfx = sfxIds.filter((i) => heard.includes(i));
  const rhythmSessions = child.history.filter((h) => h.activityId.startsWith('m2-') || h.activityId === 'm5-rhythm').length;
  const songs = child.music?.songs.length ?? 0;
  return (
    <Section title={t('parent.music')} hint={t('parent.musicHint')}>
      <div className="grid grid-cols-2 gap-3">
        <Tile label={t('parent.instrumentsHeard')} value={`${inst.length}/${instrumentIds.length}`} />
        <Tile label={t('parent.soundsHeard')} value={`${sfx.length}/${sfxIds.length}`} />
        <Tile label={t('parent.rhythmSessions')} value={rhythmSessions} />
        <Tile label={t('parent.songsMade')} value={songs} />
      </div>
      {inst.length ? (
        <p className="mt-3 flex flex-wrap items-center gap-2" aria-label={inst.map((i) => t(`music.icon.${i}`)).join(', ')}>
          {inst.map((i) => (
            <MusicIcon key={i} id={i} size={36} />
          ))}
        </p>
      ) : null}
    </Section>
  );
}

interface ReportProps {
  child: ChildProfile;
  locale: string;
  onPlay: (subject: Subject, level: LevelId, activityId: string) => void;
  onConfirm: (c: { text: string; action: () => void }) => void;
  onNotice: (s: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function ChildReport({ child, locale, onPlay, onConfirm, onNotice, onEdit, onDelete }: ReportProps) {
  const { t } = useLanguage();
  const [subject, setSubject] = useState<Subject>('numbers');
  const done = allActivities.filter((a) => isActivityComplete(child, a.id)).length;
  const all = Object.values(child.levelStats).reduce(
    (s, v) => ({ correct: s.correct + (v?.correct ?? 0), incorrect: s.incorrect + (v?.incorrect ?? 0) }),
    { correct: 0, incorrect: 0 },
  );
  const firstTry = accuracy(all);
  const hard = struggles(child);
  const hardLetters = letterStruggles(child);
  const suggest = suggestions(child, subject);
  const days = minutesByDay(child, 7);
  const today = days[days.length - 1]?.minutes ?? 0;
  const week = days.reduce((s, d) => s + d.minutes, 0);
  const weekday = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short' });
  const subjectLevels = levelsOf(subject);

  return (
    <>
      <Section title={child.name}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile label={t('parent.overall')} value={`${Math.round(overallProgress(child) * 100)}%`} />
          <Tile label={t('parent.activitiesDone')} value={`${done}/${allActivities.length}`} />
          <Tile label={t('parent.stars')} value={totalStars(child)} />
          <Tile
            label={t('parent.firstTry')}
            value={firstTry === null ? '–' : `${Math.round(firstTry * 100)}%`}
            sub={`${all.correct + all.incorrect} ${t('parent.answers').toLowerCase()}`}
          />
        </div>
        <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {subjects.map((sub) => {
            const lv = currentLevel(child, sub.id);
            const pct = Math.round(overallProgress(child, sub.id) * 100);
            return (
              <li key={sub.id} className="rounded-2xl p-4" style={{ background: sub.softColor }}>
                <p className="font-extrabold">{t(`subject.${sub.id}.name`)}</p>
                <p className="text-sm font-semibold text-muted">
                  {t('parent.currentLevel')}: {lv} · {t(`${levelPrefix(sub.id, lv)}.name`)}
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {pct}% · {t('profiles.stars', { n: totalStars(child, sub.id) })}
                </p>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="secondary" icon={<Pencil className="h-4 w-4" />} onClick={onEdit}>
            {t('parent.rename')}
          </Button>
          <Button
            variant="secondary"
            icon={<RotateCcw className="h-4 w-4" />}
            onClick={() =>
              onConfirm({
                text: t('parent.resetConfirm', { name: child.name }),
                action: () => {
                  resetProgress(child.id);
                  onNotice(t('parent.resetDone'));
                },
              })
            }
          >
            {t('parent.reset')}
          </Button>
          <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={onDelete}>
            {t('parent.delete')}
          </Button>
        </div>
      </Section>

      <div role="tablist" aria-label={t('parent.subjectTabs')} className="flex flex-wrap gap-2">
        {subjects.map((sub) => (
          <button
            key={sub.id}
            type="button"
            role="tab"
            aria-selected={subject === sub.id}
            onClick={() => setSubject(sub.id)}
            className={`min-h-12 rounded-2xl border-2 px-4 font-extrabold ${subject === sub.id ? 'border-charcoal bg-white' : 'border-line bg-white/60'}`}
          >
            {t(`subject.${sub.id}.name`)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Section title={t('parent.accuracyByLevel')} hint={t('parent.firstTry')}>
          <HBarList
            color="#7E9A74"
            emptyLabel="–"
            rows={subjectLevels.map((l) => {
              const s = child.levelStats[l.key];
              return {
                label: `${t('level.label', { n: l.id })}`,
                value: accuracy(s),
                detail: s ? `${s.correct} / ${s.correct + s.incorrect}` : t('parent.noAnswers'),
              };
            })}
          />
        </Section>

        <Section title={t('parent.time')}>
          <div className="mb-4 grid grid-cols-3 gap-3">
            <Tile label={t('parent.today')} value={t('parent.minutes', { n: today })} />
            <Tile label={t('parent.week')} value={t('parent.minutes', { n: week })} />
            <Tile label={t('parent.total')} value={t('parent.minutes', { n: totalMinutes(child) })} />
          </div>
          <ColumnChart
            label={t('parent.dailyChart')}
            color="#7E9DB2"
            unit={(n) => t('parent.minutes', { n })}
            data={days.map((d) => ({ key: d.key, label: weekday(d.date), value: d.minutes }))}
          />
        </Section>

        {subject === 'music' ? (
          <MusicReport child={child} />
        ) : subject === 'numbers' ? (
        <Section title={t('parent.struggles')} hint={t('parent.strugglesHint')}>
          {hard.length ? (
            <ul className="flex flex-wrap gap-3">
              {hard.map((h) => (
                <li key={h.n} className="flex items-center gap-3 rounded-2xl bg-terracotta-soft px-4 py-2">
                  <span className="numeral text-3xl">{h.n}</span>
                  <span className="text-sm font-semibold">{t('parent.numberAcc', { pct: Math.round(h.acc * 100), n: h.tries })}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t('parent.noStruggles')}</p>
          )}
        </Section>
        ) : (
          <Section title={t('parent.letterStruggles')} hint={t('parent.letterStrugglesHint')}>
            {hardLetters.length ? (
              <ul className="flex flex-wrap gap-3">
                {hardLetters.map((h) => (
                  <li key={h.l} className="flex items-center gap-3 rounded-2xl bg-terracotta-soft px-4 py-2">
                    <span className="letter text-3xl">
                      {h.l.toUpperCase()} {h.l}
                    </span>
                    <span className="text-sm font-semibold">{t('parent.numberAcc', { pct: Math.round(h.acc * 100), n: h.tries })}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">{t('parent.noLetterStruggles')}</p>
            )}
          </Section>
        )}

        <Section title={t('parent.suggestions')}>
          {suggest.length ? (
            <ul className="flex flex-col gap-2">
              {suggest.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-2">
                  <span className="font-semibold">{t('parent.suggestActivity', { activity: t(`activity.${a.id}.title`), n: a.level })}</span>
                  <Button variant="soft" icon={<Play className="h-4 w-4" />} onClick={() => onPlay(a.subject, a.level, a.id)} aria-label={`${t(`activity.${a.id}.title`)}`}>
                    {t('level.practice')}
                  </Button>
                </li>
              ))}
              {(subject === 'numbers' ? hard : []).slice(0, 2).map((h) => (
                <li key={`n${h.n}`} className="rounded-2xl bg-cream px-4 py-2 text-sm font-semibold text-muted">
                  {t('parent.suggestNumber', { n: h.n })}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted">{t('parent.noSuggestions')}</p>
          )}
        </Section>
      </div>

      <Section title={`${t('parent.levels')}: ${t(`subject.${subject}.name`)}`} hint={t('parent.unlockHint')}>
        <ul className="flex flex-col gap-2">
          {subjectLevels.map((l) => {
            const passed = isLevelPassed(child, l.key);
            const byParent = child.unlockedLevels.includes(l.key);
            const unlocked = isLevelUnlocked(child, l.key);
            const status = passed ? t('parent.passed') : byParent ? t('parent.unlockedByParent') : unlocked ? t('parent.unlocked') : t('parent.locked');
            return (
              <li key={l.key} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream px-4 py-3">
                <span className="h-4 w-4 rounded-full" style={{ background: l.color }} aria-hidden="true" />
                <span className="min-w-40 flex-1 font-bold">
                  {t('level.label', { n: l.id })}: {t(`${levelPrefix(l.subject, l.id)}.name`)}
                </span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
                  {passed ? <Check className="h-4 w-4" aria-hidden="true" /> : unlocked ? <Unlock className="h-4 w-4" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
                  {status}
                </span>
                {l.id > 1 && !passed ? (
                  <Button variant={byParent ? 'secondary' : 'soft'} onClick={() => setLevelUnlocked(child.id, l.key, !byParent)}>
                    {byParent ? t('parent.lock') : t('parent.unlock')}
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title={t('parent.recent')}>
        {child.history.length ? (
          <ul className="divide-y divide-line">
            {child.history.slice(0, 10).map((h) => (
              <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="font-semibold">
                  {t(`subject.${h.subject ?? getActivity(h.activityId)?.subject ?? 'numbers'}.short`)} · {t('level.label', { n: h.level })} ·{' '}
                  {t('parent.sessionLine', { activity: t(activityTitleKey(h.activityId)), pct: Math.round(h.accuracy * 100) })}
                  {h.completed ? <Check className="ml-1 inline h-4 w-4 text-sage-deep" aria-label={t('level.done')} /> : null}
                </span>
                <span className="text-sm text-muted">
                  {new Date(h.startedAt).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">{t('parent.noSessions')}</p>
        )}
      </Section>
    </>
  );
}

function SettingsSection() {
  const { t, lang: language } = useLanguage();
  const [s, update] = useSettings();
  const { supported, speak } = useSpeech();
  const voices = useVoices(packs[language].speechCode);

  return (
    <Section title={t('parent.settings')}>
      <div className="grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
        <div className="flex min-h-12 items-center justify-between gap-4">
          <span className="font-semibold">{t('nav.language')}</span>
          <LanguageSelector full />
        </div>
        {!supported ? <p className="text-sm font-semibold text-terracotta-deep md:col-span-2">{t('parent.speechUnsupported')}</p> : null}
        <Switch label={t('parent.speech')} checked={s.speechEnabled} disabled={!supported} onChange={(v) => update({ speechEnabled: v })} />
        <Switch label={t('parent.autoSpeak')} checked={s.autoSpeak} disabled={!supported || !s.speechEnabled} onChange={(v) => update({ autoSpeak: v })} />
        <Switch label={t('parent.sound')} checked={s.soundEnabled} onChange={(v) => update({ soundEnabled: v })} />
        <Switch label={t('parent.mute')} checked={s.muted} onChange={(v) => update({ muted: v })} />
        <label className="flex min-h-12 items-center justify-between gap-4">
          <span className="font-semibold">{t('parent.volume')}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={s.volume}
            onChange={(e) => update({ volume: Number(e.target.value) })}
            className="w-40 accent-[#5F7657]"
          />
        </label>
        <label className="flex min-h-12 items-center justify-between gap-4">
          <span className="font-semibold">{t('parent.rate')}</span>
          <select
            value={s.speechRate}
            onChange={(e) => update({ speechRate: Number(e.target.value) })}
            className="min-h-11 rounded-xl border-2 border-line bg-white px-3 font-semibold"
          >
            <option value={0.75}>{t('parent.slow')}</option>
            <option value={0.9}>{t('parent.normal')}</option>
            <option value={1.05}>1.05×</option>
          </select>
        </label>
        <label className="flex min-h-12 items-center justify-between gap-4">
          <span className="font-semibold">{t('parent.mastery')}</span>
          <select
            value={s.masteryThreshold}
            onChange={(e) => update({ masteryThreshold: Number(e.target.value) })}
            className="min-h-11 rounded-xl border-2 border-line bg-white px-3 font-semibold"
          >
            {[0.6, 0.7, 0.8, 0.9, 1].map((v) => (
              <option key={v} value={v}>
                {Math.round(v * 100)}%
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-12 items-center justify-between gap-4">
          <span className="font-semibold">{t('parent.questions')}</span>
          <select
            value={s.questionsPerActivity}
            onChange={(e) => update({ questionsPerActivity: Number(e.target.value) })}
            className="min-h-11 rounded-xl border-2 border-line bg-white px-3 font-semibold"
          >
            {[4, 5, 6, 8, 10].map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <Switch label={t('parent.aiVoice')} checked={s.aiVoice !== false} onChange={(v) => update({ aiVoice: v })} />
        <p className="text-sm text-muted md:col-span-2">{t('parent.aiVoiceHint')}</p>
        {supported ? (
          <label className="flex min-h-12 items-center justify-between gap-4 md:col-span-2">
            <span className="font-semibold">{t('parent.voice')}</span>
            <select
              value={s.voiceNames?.[language] ?? ''}
              onChange={(e) => update({ voiceNames: { ...(s.voiceNames ?? {}), [language]: e.target.value || undefined } })}
              className="min-h-11 max-w-[60%] rounded-xl border-2 border-line bg-white px-3 font-semibold"
            >
              <option value="">{t('parent.voiceAuto')}</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {supported ? <p className="text-sm text-muted md:col-span-2">{t('parent.voiceHint')}</p> : null}
        <p className="text-sm text-muted md:col-span-2">{t('parent.masteryHint')}</p>
        {supported ? (
          <div>
            <Button variant="soft" onClick={() => speak(t('parent.testVoiceText'))} disabled={!s.speechEnabled || s.muted}>
              {t('parent.testVoice')}
            </Button>
          </div>
        ) : null}
      </div>
    </Section>
  );
}
