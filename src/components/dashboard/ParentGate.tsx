import { useState } from 'react';
import { Delete, Lock } from 'lucide-react';
import { Button } from '../common/Button';
import { useLanguage } from '../../hooks/useLanguage';

const newTask = () => ({ a: 3 + Math.floor(Math.random() * 7), b: 3 + Math.floor(Math.random() * 7) });

/** A simple grown-up check: a multiplication written in words, answered on a keypad. */
export function ParentGate({ onPass }: { onPass: () => void }) {
  const { t } = useLanguage();
  const [task, setTask] = useState(newTask);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  const submit = () => {
    if (Number(value) === task.a * task.b) onPass();
    else {
      setWrong(true);
      setValue('');
      setTask(newTask());
    }
  };

  return (
    <section className="mx-auto flex max-w-sm flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-soft">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-dusty-soft">
        <Lock className="h-7 w-7 text-dusty-deep" aria-hidden="true" />
      </span>
      <h1 className="text-2xl font-black">{t('gate.title')}</h1>
      <p className="text-muted">{t('gate.body')}</p>
      <p className="text-xl font-extrabold" id="gate-q">
        {t('gate.question', { a: task.a, b: task.b })}
      </p>
      <form
        className="flex w-full flex-col items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          aria-labelledby="gate-q"
          aria-describedby={wrong ? 'gate-wrong' : undefined}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value.replace(/\D/g, '').slice(0, 3));
            setWrong(false);
          }}
          placeholder={t('gate.answer')}
          className="min-h-14 w-40 rounded-2xl border-2 border-line text-center text-3xl font-black outline-none focus:border-dusty-deep"
        />
        {wrong ? (
          <p id="gate-wrong" role="alert" className="font-semibold text-terracotta-deep">
            {t('gate.wrong')}
          </p>
        ) : null}
        <div className="grid grid-cols-3 gap-2" aria-hidden="true">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <button
              key={d}
              type="button"
              tabIndex={-1}
              onClick={() => setValue((v) => (v + d).slice(0, 3))}
              className="h-14 w-16 rounded-2xl bg-cream-deep text-2xl font-extrabold active:scale-95"
            >
              {d}
            </button>
          ))}
          <button type="button" tabIndex={-1} onClick={() => setValue('')} className="h-14 w-16 rounded-2xl bg-cream-deep active:scale-95">
            <Delete className="mx-auto h-6 w-6" />
          </button>
          <button type="button" tabIndex={-1} onClick={() => setValue((v) => (v + '0').slice(0, 3))} className="h-14 w-16 rounded-2xl bg-cream-deep text-2xl font-extrabold active:scale-95">
            0
          </button>
        </div>
        <Button type="submit" size="lg" full disabled={!value}>
          {t('gate.enter')}
        </Button>
      </form>
    </section>
  );
}
