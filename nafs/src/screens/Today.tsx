import { useStore } from '../app/hooks.ts';
import { Breath } from '../components/Breath.tsx';
import { PrayerNow, useNextPrayer } from '../components/PrayerNow.tsx';
import { Ridges } from '../components/Ridges.tsx';
import { RowLink } from '../components/ui.tsx';
import { checkinId } from '../data/ids.ts';
import { PROGRAM } from '../content/program.ts';
import { MOODS, STRESS } from './Checkin.tsx';
import type { Preferences } from '../lib/preferences.ts';
import { prayersOn } from '../lib/worship.ts';
import { moveWeek, forDays } from '../lib/moves.ts';
import { programState } from '../lib/program.ts';
import { digits } from '../lib/days.ts';
import { arabicDate, greetingAt } from '../lib/scene.ts';

interface Props {
  now: Date;
  today: string;
  prefs: Preferences;
  onChange: (change: Partial<Preferences>) => void;
}

export function Today({ now, today, prefs, onChange }: Props) {
  const store = useStore();
  const morning = store.get('checkins', checkinId(today, 'morning'));
  const evening = store.get('checkins', checkinId(today, 'evening'));
  const prayers = prayersOn(store.list('worship'), today);
  const active = moveWeek(store.list('move_log'), today).active;
  const late = now.getHours() >= 16 || now.getHours() < 4;

  const next = useNextPrayer(now);
  const rows = [
    <RowLink key="m" to="checkin/morning" title="متابعة الصباح" detail={morning ? 'سُجّلت، ويمكنك تعديلها' : 'أقل من دقيقة'} />,
    <RowLink key="e" to="checkin/evening" title="متابعة المساء" detail={evening ? 'سُجّلت، ويمكنك تعديلها' : 'أقل من دقيقة'} />,
  ];
  const [first, second] = late ? rows.reverse() : rows;
  // المُنجَز ينزل إلى آخر القائمة
  const secondDone = late ? morning : evening;
  const firstDone = late ? evening : morning;

  return (
    <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain bg-ridge">
      <div className="relative bg-linear-to-b from-sky to-horizon pt-[env(safe-area-inset-top)] pb-24">
        <Ridges />
        <header className="relative mx-auto max-w-md px-6 pt-6">
          <h1 className="font-display text-4xl leading-normal">{greetingAt(now.getHours())}</h1>
          <p className="text-soft">{arabicDate(now)}</p>
        </header>
        <div className="relative pt-4">
          <Breath size="size-[min(11rem,22dvh)]" />
        </div>
      </div>

      <div className="mx-auto max-w-md px-6 pb-8 text-on-ridge">
        <a href="#/help" className="relative -mt-6 flex min-h-16 items-center justify-center rounded-full bg-action px-6 text-xl font-semibold text-on-action transition-transform active:scale-[0.98]">
          أحتاج مساعدة الآن
        </a>
        <PrayerNow now={now} today={today} />
        <ul className="mt-5 divide-y divide-on-ridge/20">
          {!firstDone && first}
          <TaskRow today={today} />
          {!secondDone && second}
          <RowLink to="worship" title={next ? `${next.name} ${next.at}، بعد ${next.left}` : 'صلاتي وأذكاري'} detail={prayers ? `سجّلت ${digits(prayers)} من ${digits(5)} صلوات` : 'الصلوات، وأذكار الصباح والمساء'} />
          <RowLink to="money/entry/new" title="سجّل مصروفًا" detail="المبلغ والقسم، ثم احفظ" />
          <RowLink to="worship/duas" title="دعاء اليوم" detail="للصبر والعون" />
          <RowLink to="move" title="تماريني" detail={active ? `تحرّكت هذا الأسبوع ${forDays(active)}` : 'جلسات في البيت من خمس دقائق'} />
          <RowLink to="moment" title="سجّل موقفًا" detail="إن أردت أن تفهمه لاحقًا" />
          {firstDone && first}
          {secondDone && second}
        </ul>
        <Summary today={today} open={prefs.showSummary} onToggle={() => onChange({ showSummary: !prefs.showSummary })} />
      </div>
    </main>
  );
}

function TaskRow({ today }: { today: string }) {
  const p = programState(useStore());
  if (!p) return <RowLink to="program" title="برنامج الثلاثين يومًا" detail="ابدأه متى ناسبك" />;
  if (!p.current) return <RowLink to="program" title="أتممت أيام البرنامج" detail="راجع خطتك متى أردت" />;
  const doneToday = [...p.days.values()].some((d) => d.on_day === today);
  if (doneToday) return <RowLink to="program" title="خطوة اليوم اكتملت" detail="الباقي ينتظر الغد" />;
  return <RowLink to={`program/${p.current}`} title="خطوة اليوم" detail={PROGRAM[p.current - 1]!.title} />;
}

function Summary({ today, open, onToggle }: { today: string; open: boolean; onToggle: () => void }) {
  const store = useStore();
  const p = programState(store);
  const m = store.get('checkins', checkinId(today, 'morning'));
  const lines = [
    m?.mood && `بدأت يومك وأنت ${MOODS[m.mood - 1]![1]}`,
    m && m.stress !== null && `التوتر صباحًا: ${STRESS[m.stress]![1]}`,
    p && p.done > 0 && `أكملت ${digits(p.done)} من خطوات البرنامج`,
  ].filter(Boolean);
  return (
    <section className="mt-3">
      <button type="button" aria-expanded={open} onClick={onToggle} className="min-h-11 text-(--on-ridge-soft) underline decoration-1 underline-offset-4">
        {open ? 'أخفِ الملخّص' : 'أظهر ملخّص اليوم'}
      </button>
      {open && <div className="mt-1">{lines.length ? lines.map((l) => <p key={String(l)}>{l}</p>) : <p>لا تسجيلات اليوم بعد، ولا بأس.</p>}</div>}
    </section>
  );
}
