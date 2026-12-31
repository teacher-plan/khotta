import { useBreath } from './useBreath.ts';

const WORDS = { in: 'شهيق', out: 'زفير', done: 'أحسنت' } as const;

/** القرص زرّ: لمسة تبدأ دقيقة التنفّس، ولمسة توقفها. */
export function Breath({ size, autoStart = false }: { size: string; autoStart?: boolean }) {
  const { state, running, start, stop } = useBreath(autoStart);
  const phase = state?.phase;
  return (
    <div className="flex flex-col items-center text-center">
      <button type="button" onClick={running ? stop : start} className={`grid place-items-center rounded-full ${size}`}>
        <span className="disc col-start-1 row-start-1 size-full rounded-full" data-phase={phase} />
        <span className="relative col-start-1 row-start-1 font-display text-3xl leading-loose text-(--on-disc)">
          <span aria-live="polite">{phase ? WORDS[phase] : 'نَفْس'}</span>
          <span className="sr-only">{running ? '، المس للتوقف' : '، المس لبدء دقيقة تنفّس'}</span>
        </span>
      </button>
      <p className="mt-4 text-soft">
        {running ? 'يتّسع القرص مع الشهيق ويهدأ مع الزفير' : phase === 'done' ? 'المس القرص لدقيقة أخرى' : 'المس القرص لدقيقة تنفّس'}
      </p>
    </div>
  );
}
