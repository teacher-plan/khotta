import { useEffect, useState } from 'react';
import type { Remind } from '../../cloudflare/prayer.mjs';
import { say, useAlerts } from '../app/hooks.ts';
import { Button, Page, Switch } from '../components/ui.tsx';
import { PRAYERS } from '../content/adhkar.ts';
import { CITIES } from '../content/cities.ts';
import { canPush, type Blocked } from '../data/alerts.ts';
import { cloud } from '../data/cloud.ts';
import { dayKey, digits } from '../lib/days.ts';
import { clock, minutesOf } from '../lib/times.ts';

const WHY: Record<Blocked, string> = {
  unsupported: 'هذا المتصفّح لا يدعم الإشعارات هنا. على iPhone افتح التطبيق من أيقونته على الشاشة الرئيسية، لا من Safari.',
  denied: 'الإشعارات موقوفة من الجهاز. افتح إعدادات iPhone، ثم «الإشعارات»، ثم «نَفْس»، واسمح بها.',
  failed: 'لم يكتمل التفعيل. تأكّد من الاتصال، ثم أعد المحاولة.',
};
const SWITCHES: [keyof Omit<Remind, 'city' | 'adjust'>, string, string?][] = [
  ['before20', 'قبل الأذان بـ ٢٠ دقيقة'],
  ['before10', 'قبل الأذان بـ ١٠ دقائق'],
  ['at', 'عند الأذان'],
  ['morning', 'أذكار الصباح', 'بعد أذان الفجر بنصف ساعة'],
  ['evening', 'أذكار المساء', 'بعد أذان العصر بنصف ساعة'],
  ['night', 'تسجيل الصلوات وورد القرآن', 'العاشرة ليلًا'],
];

export function AlertSettings({ now }: { now: Date }) {
  const alerts = useAlerts();
  const { view } = alerts;
  const [why, setWhy] = useState<Blocked | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => void alerts.load(true), [alerts]);
  const run = async (job: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    await job();
    setBusy(false);
  };
  const change = (part: Partial<Remind>) => void alerts.change(part).then((ok) => ok || say('لم يصل التغيير. أعد المحاولة عند توفّر الاتصال.'));

  if (!cloud.linked || !view)
    return (
      <Page title="الإشعارات" back="settings">
        <p className="mt-3">{!cloud.linked ? 'تحتاج الإشعارات إلى الاتصال بالتخزين المشترك. اتصل بالإنترنت، ثم افتح التطبيق برمزك.' : alerts.failed ? 'تعذّر الاتصال الآن.' : 'لحظة'}</p>
        {cloud.linked && alerts.failed && <div className="mt-5"><Button kind="plain" onClick={() => void alerts.load(true)}>أعد المحاولة</Button></div>}
      </Page>
    );

  const { remind } = view;
  const today = dayKey(now);
  const shift = (p: keyof Remind['adjust'], by: number) => change({ adjust: { ...remind.adjust, [p]: Math.max(-30, Math.min(30, (remind.adjust[p] ?? 0) + by)) } });
  return (
    <Page title="الإشعارات" back="settings">
      <label className="mt-4 block font-semibold">
        مدينتك
        <select
          value={remind.city?.name ?? ''} onChange={(e) => change({ city: { id: CITIES.find(([, n]) => n === e.target.value)![0], name: e.target.value } })}
          className="mt-2 min-h-13 w-full rounded-2xl border border-ink/50 bg-surface px-4 text-base font-normal text-ink"
        >
          {!remind.city && <option value="" disabled>اختر</option>}
          {CITIES.map(([id, name]) => <option key={id} value={name}>{name}</option>)}
        </select>
      </label>

      <section className="mt-6 rounded-3xl bg-line p-5" aria-live="polite">
        <h2 className="text-lg font-semibold">{view.on ? 'مفعّلة على هذا الجهاز' : 'غير مفعّلة على هذا الجهاز'}</h2>
        {why && !view.on && <p role="alert" className="mt-1">{WHY[why]}</p>}
        <div className="mt-4 flex flex-col items-center gap-2">
          {view.on ? (
            <>
              <Button onClick={() => void run(async () => say((await alerts.test()) ? 'أُرسل، ويصلك خلال ثوانٍ' : 'لم يُرسل. أوقف الإشعارات ثم فعّلها.'))}>أرسل إشعارًا تجريبيًا</Button>
              <button type="button" onClick={() => void run(async () => void ((await alerts.disable()) || say('تعذّر الإيقاف. أعد المحاولة.')))} className="min-h-11 px-3 underline underline-offset-4">أوقفها على هذا الجهاز</button>
            </>
          ) : (
            <Button onClick={() => (remind.city ? void run(async () => setWhy(await alerts.enable())) : say('اختر مدينتك أولًا'))}>{busy ? 'لحظة' : 'فعّل الإشعارات'}</Button>
          )}
        </div>
        {!view.on && !why && !canPush() && <p className="mt-3">{WHY.unsupported}</p>}
      </section>

      <div className="mt-6 divide-y divide-line border-y border-line">
        {SWITCHES.map(([key, label, about]) => <Switch key={key} label={label} {...(about && { about })} on={remind[key]} onChange={(v) => change({ [key]: v })} />)}
      </div>

      {view.times[today] && (
        <section className="mt-9">
          <h2 className="font-display text-2xl">مواقيت اليوم</h2>
          <p className="text-soft">إن اختلف أذان مسجدك دقيقة أو أكثر، فعدّل الفرق هنا ويسري كل يوم.</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {PRAYERS.map(([p, name]) => {
              const diff = remind.adjust[p] ?? 0;
              const step = 'grid size-11 place-items-center rounded-full bg-line text-2xl leading-none';
              return (
                <li key={p} className="flex items-center gap-2 py-2">
                  <span className="flex-1">
                    <span className="font-semibold">{name}</span> {clock(minutesOf({ times: view.times, adjust: remind.adjust }, today, p)!)}
                    {diff !== 0 && <span className="block text-sm text-soft">{diff > 0 ? 'بعد' : 'قبل'} الموعد الرسمي بـ {digits(Math.abs(diff))} د</span>}
                  </span>
                  <button type="button" aria-label={`قدّم ${name} دقيقة`} onClick={() => shift(p, -1)} className={step}>−</button>
                  <button type="button" aria-label={`أخّر ${name} دقيقة`} onClick={() => shift(p, 1)} className={step}>+</button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="mt-6 text-soft">
        المواقيت من وزارة الأوقاف والشؤون الدينية، وتُراجع مرتين كل يوم.
        {view.fetched > 0 && ` آخر مراجعة ${digits(new Date(view.fetched).getDate())}/${digits(new Date(view.fetched).getMonth() + 1)} الساعة ${clock(new Date(view.fetched).getHours() * 60 + new Date(view.fetched).getMinutes())}.`}
        {remind.city && !view.times[today] && ' تعذّر جلبها الآن، وتُعاد المحاولة كل ساعة.'}
      </p>
      <p className="mt-3 text-soft">يعرف الخادم مدينتك ومواعيد التذكير ليرسلها، ولا يعرف ما سجّلته.</p>
    </Page>
  );
}
