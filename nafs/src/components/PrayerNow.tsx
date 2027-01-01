import { useAlerts, saySaved, useStore } from '../app/hooks.ts';
import { HOW, PRAYERS } from '../content/adhkar.ts';
import { worshipId } from '../data/ids.ts';
import type { Prayer } from '../data/schema.ts';
import { addDays, dayKey, weekday } from '../lib/days.ts';
import { clock, leftText, minutesOf, nextPrayer } from '../lib/times.ts';

export const prayerName = (p: Prayer, day: string) => (p === 'dhuhr' && weekday(day) === 5 ? 'الجمعة' : PRAYERS.find(([id]) => id === p)![1]);

/** الصلاة القادمة بنصّ واحد، أو null إن لم تُعرف المواقيت. */
export function useNextPrayer(now: Date) {
  const known = useAlerts().times;
  const day = dayKey(now);
  const next = nextPrayer(known, day, addDays(day, 1), now.getHours() * 60 + now.getMinutes());
  return next && { name: prayerName(next.prayer, day), at: clock(next.at), left: leftText(next.left) };
}

/** يسأل في «اليوم» عن آخر صلاة دخل وقتها ولم تُسجَّل، فتُسجَّل بضغطة دون فتح صفحتها. */
export function PrayerNow({ now, today }: { now: Date; today: string }) {
  const store = useStore();
  const known = useAlerts().times;
  // بعد منتصف الليل يبقى اليوم يومه حتى الرابعة
  const minutes = now.getHours() * 60 + now.getMinutes() + (dayKey(now) === today ? 0 : 1440);
  const due = PRAYERS.map(([p]) => p).filter((p) => (minutesOf(known, today, p) ?? Infinity) <= minutes).at(-1);
  if (!due || store.get('worship', worshipId(today, due))) return null;
  const name = prayerName(due, today);
  return (
    <section aria-label={`صلاة ${name}`} className="mt-5 rounded-3xl border border-on-ridge/25 p-4">
      <h2 className="font-semibold">كيف صلّيت {name}؟</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {HOW.map(([how, label]) => (
          <button
            key={how} type="button" onClick={() => void store.put('worship', worshipId(today, due), { day: today, item: due, how }).then(saySaved)}
            className="min-h-12 rounded-2xl border border-on-ridge/40 px-1 transition-transform duration-100 active:scale-[0.96]"
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

export function PrayerCard({ now }: { now: Date }) {
  const next = useNextPrayer(now);
  const city = useAlerts().times?.city;
  return (
    <a href="#/settings/alerts" className="mt-4 flex items-center justify-between gap-4 rounded-3xl bg-ridge p-5 text-on-ridge transition-transform duration-100 active:scale-[0.98]">
      {next ? (
        <>
          <span>
            <span className="block text-(--on-ridge-soft)">الصلاة القادمة</span>
            <span className="block text-2xl font-semibold">{next.name}</span>
            <span className="block text-(--on-ridge-soft)">بعد {next.left}</span>
          </span>
          <span className="text-end">
            <span className="block text-4xl leading-tight font-semibold">{next.at}</span>
            <span className="block text-(--on-ridge-soft)">{city}</span>
          </span>
        </>
      ) : (
        <span><span className="block font-semibold">مواقيت الصلاة والتذكير بها</span><span className="block text-(--on-ridge-soft)">اختر مدينتك وفعّل الإشعارات</span></span>
      )}
    </a>
  );
}
