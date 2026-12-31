import { Ridges } from '../components/Ridges.tsx';
import { useBreath } from '../components/useBreath.ts';
import { arabicDate, greetingAt } from '../lib/scene.ts';

const WORDS = { in: 'شهيق', out: 'زفير', done: 'أحسنت' } as const;

export function Today({ now }: { now: Date }) {
  const { state, running, start, stop } = useBreath();
  const phase = state?.phase;

  return (
    <main className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-linear-to-b from-sky to-horizon pt-[env(safe-area-inset-top)]">
      <Ridges />

      <header className="relative mx-auto w-full max-w-md px-6 pt-6">
        <h1 className="font-display text-4xl leading-normal">{greetingAt(now.getHours())}</h1>
        <p className="text-soft">{arabicDate(now)}</p>
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center py-6">
        <div className="grid size-[min(13rem,26dvh)] place-items-center">
          <div className="disc col-start-1 row-start-1 size-full rounded-full" data-phase={phase} />
          <p
            aria-live="polite"
            className="relative col-start-1 row-start-1 font-display text-3xl leading-loose text-(--on-disc)"
          >
            {phase ? WORDS[phase] : 'نَفْس'}
          </p>
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-md flex-col items-center gap-3 px-6 pb-6 text-center">
        <button
          type="button"
          onClick={running ? stop : start}
          className="min-h-14 w-full rounded-full bg-action px-8 text-lg font-semibold text-on-action transition-transform active:scale-[0.98]"
        >
          {running ? 'أتوقف هنا' : phase === 'done' ? 'دقيقة أخرى' : 'خذ دقيقة تنفّس'}
        </button>
        <p className="min-h-7 text-on-ridge">
          {running
            ? 'تابع القرص: يتّسع مع الشهيق ويهدأ مع الزفير'
            : phase === 'done'
              ? 'أكمل يومك على مهلك'
              : 'شهيق ٤ ثوانٍ، وزفير ٦'}
        </p>
      </div>
    </main>
  );
}
