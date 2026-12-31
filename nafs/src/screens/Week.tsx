import { useState } from 'react';
import { saySaved, useDraft, useSettings, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { Button, ConfirmButton, Page, PickOne, RowLink, TextArea, TextInput } from '../components/ui.tsx';
import { HELPED, situationOf } from '../content/help.ts';
import { PARTS, SUGGESTIONS, WEEKDAYS } from '../content/week.ts';
import { newId, reviewId } from '../data/ids.ts';
import { LIMITS, type DayPart, type Tables } from '../data/schema.ts';
import { addDays, digits, toDate, weekday, weekStart } from '../lib/days.ts';
import { ENOUGH, lastDays, suggestSupport, weekendPattern, weekSummary } from '../lib/insights.ts';
import { arabicDate } from '../lib/scene.ts';
import { STRESS, URGE } from './Checkin.tsx';

const partOrder = (p: DayPart) => PARTS.findIndex(([id]) => id === p);

export function Week({ today }: { today: string }) {
  const store = useStore();
  const [settings] = useSettings();
  const weekend = settings.weekend_days;
  const activities = store.list('activities').filter((a) => weekend.includes(a.weekday));
  const support = suggestSupport(store.list('checkins'), store.list('moments'), today);

  return (
    <Page title="أسبوعي">
      {support && (
        <p className="mt-4 rounded-3xl bg-line p-5">
          مرّت عليك أيام ثقيلة مؤخرًا. الحديث مع مختص قد يخفّف عنك.{' '}
          <a href="#/support" className="underline underline-offset-4">متى أطلب مساعدة مختص؟</a>
        </p>
      )}

      <section className="mt-7">
        <h2 className="font-display text-2xl">نهاية الأسبوع</h2>
        <p className="text-soft">أفكار لا جدول. اترك فيها وقتًا للراحة ووقتًا بلا خطة.</p>
        {activities.length > 0 && (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {activities
              .sort((a, b) => weekend.indexOf(a.weekday) - weekend.indexOf(b.weekday) || partOrder(a.part) - partOrder(b.part))
              .map((a) => (
                <li key={a.id} className="flex min-h-12 items-center justify-between gap-4 py-2">
                  <span className="min-w-0 break-words">{a.title}</span>
                  <span className="shrink-0 text-soft">{WEEKDAYS[a.weekday]} {PARTS[partOrder(a.part)]![1]}</span>
                </li>
              ))}
          </ul>
        )}
        <ul><RowLink to="week/activities" title={activities.length ? 'عدّل أنشطة الأسبوع' : 'اختر أنشطة تناسبك'} /></ul>
      </section>

      <Trends today={today} weekend={weekend} />

      <ul className="mt-8 divide-y divide-line border-y border-line">
        <RowLink to="worship" title="صلاتي وأذكاري" detail="وآخر سبعة أيام" />
        <RowLink to="week/review" title="مراجعة الأسبوع" detail="ثلاثة أسئلة قصيرة" />
        <RowLink to="week/log" title="تسجيلاتي" detail="للتعديل أو الحذف" />
      </ul>
    </Page>
  );
}

function Trends({ today, weekend }: { today: string; weekend: number[] }) {
  const checkins = useStore().list('checkins');
  const days = lastDays(checkins, today, 14);
  const enough = days.filter((d) => d.urge !== null || d.stress !== null).length >= ENOUGH;
  const pattern = weekendPattern(checkins, weekend);
  const exposed = checkins.filter((c) => c.exposed && c.day > addDays(today, -14)).length;
  return (
    <section className="mt-9">
      <h2 className="font-display text-2xl">آخر أسبوعين</h2>
      {!enough ? (
        <p className="text-soft">يظهر هنا اتجاه بسيط بعد أربعة أيام من متابعة الصباح. لا يلزم أن تكون متتالية.</p>
      ) : (
        <>
          <Strip title="الرغبة" days={days} field="urge" words={URGE} />
          <Strip title="التوتر" days={days} field="stress" words={STRESS} />
          {exposed > 0 && <p className="mt-5">سجّلت ظهور شيء مثير أمامك في {exposed === 1 ? 'يوم واحد' : exposed === 2 ? 'يومين' : `${digits(exposed)} أيام`}.</p>}
          {pattern === 'higher' && <p className="mt-3">سجّلت رغبة أعلى في نهاية الأسبوع. قد ينفعك أن ترتّب لها شيئًا تحبّه.</p>}
          {pattern === 'similar' && <p className="mt-3">نهاية الأسبوع قريبة من بقية أيامك في ما سجّلته.</p>}
          <p className="mt-3 text-soft">هذه مؤشّرات أولية ممّا سجّلته أنت، وليست تشخيصًا ولا تفسيرًا للسبب. والارتفاع يومًا لا يعني تراجعًا.</p>
        </>
      )}
    </section>
  );
}

/** أربعة عشر عمودًا، ومعها نصّ لقارئ الشاشة. اليوم بلا تسجيل نقطة لا صفر. */
function Strip({ title, days, field, words }: {
  title: string; days: ReturnType<typeof lastDays>; field: 'urge' | 'stress'; words: readonly (readonly [number, string])[];
}) {
  const label = days.filter((d) => d[field] !== null).map((d) => `${WEEKDAYS[weekday(d.day)]} ${digits(toDate(d.day).getDate())}: ${words[d[field]!]![1]}`).join('، ');
  return (
    <figure className="mt-5">
      <figcaption className="font-semibold">{title}</figcaption>
      <div role="img" aria-label={`${title}. ${label || 'لا تسجيلات'}`} className="mt-2 grid h-16 grid-cols-14 items-end gap-1 border-b border-line">
        {days.map((d) => {
          const v = d[field];
          return <span key={d.day} className={v === null ? 'mx-auto mb-1 size-1 rounded-full bg-(--ridge-mid)/50' : `rounded-t-md bg-(--ridge-mid) ${['h-1', 'h-5', 'h-10', 'h-15'][v]}`} />;
        })}
      </div>
      <p aria-hidden="true" className="mt-1 flex justify-between text-sm text-soft"><span>قبل أسبوعين</span><span>اليوم</span></p>
    </figure>
  );
}

export function Activities() {
  const store = useStore();
  const [settings] = useSettings();
  const list = store.list('activities').sort((a, b) => a.weekday - b.weekday || partOrder(a.part) - partOrder(b.part));
  const fresh = { id: '', title: '', weekday: settings.weekend_days[0] ?? 5, part: 'evening' as DayPart };
  const [edit, setEdit] = useState(fresh);
  const taken = new Set(list.map((a) => a.title));
  const save = async () => {
    const { id, ...data } = edit;
    if (!data.title.trim()) return;
    saySaved(await store.put('activities', id || newId(), { ...data, title: data.title.trim() }));
    setEdit(fresh);
  };
  return (
    <Page title="أنشطة الأسبوع" back="week">
      <p className="text-soft">اثنان أو ثلاثة تكفي. والراحة نشاط أيضًا.</p>
      {list.length > 0 && (
        <ul className="mt-5 divide-y divide-line border-y border-line">
          {list.map((a) => (
            <li key={a.id} className="flex items-center gap-1 py-1">
              <span className="min-w-0 flex-1 py-2 break-words">
                {a.title}
                <span className="block text-soft">{WEEKDAYS[a.weekday]} {PARTS[partOrder(a.part)]![1]}</span>
              </span>
              <button type="button" onClick={() => setEdit(a)} className="min-h-11 px-2 text-soft underline underline-offset-4">عدّل<span className="sr-only"> {a.title}</span></button>
              <button type="button" onClick={() => void store.remove('activities', a.id)} className="min-h-11 px-2 text-soft underline underline-offset-4">احذف<span className="sr-only"> {a.title}</span></button>
            </li>
          ))}
        </ul>
      )}
      {!edit.id && (
        <div className="mt-7">
          <h2 className="text-lg font-semibold">اقتراحات</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.filter((s) => !taken.has(s.title)).map((s) => (
              <button key={s.title} type="button" onClick={() => setEdit({ ...edit, ...s })} className="min-h-12 rounded-2xl bg-line px-4 text-start">{s.title}</button>
            ))}
          </div>
        </div>
      )}
      <TextInput label={edit.id ? 'عدّل النشاط' : 'النشاط'} value={edit.title} max={LIMITS.activity} onChange={(title) => setEdit({ ...edit, title })} />
      <PickOne legend="اليوم" options={WEEKDAYS.map((w, i) => [i, w] as const)} value={edit.weekday} onChange={(w) => setEdit({ ...edit, weekday: w ?? edit.weekday })} />
      <PickOne legend="الوقت" options={PARTS} value={edit.part} onChange={(p) => setEdit({ ...edit, part: p ?? edit.part })} />
      <div className="mt-8 flex flex-col items-center gap-3">
        <Button onClick={() => void save()}>{edit.id ? 'احفظ التعديل' : 'أضف'}</Button>
        {edit.id && <Button kind="quiet" onClick={() => setEdit(fresh)}>تراجع عن التعديل</Button>}
      </div>
    </Page>
  );
}

export function Review({ today }: { today: string }) {
  const store = useStore();
  const start = weekStart(today);
  const id = reviewId(start);
  const draft = useDraft<Tables['weekly_reviews']>(id, store.get('weekly_reviews', id) ?? { week_start: start, went_well: null, was_hard: null, next_focus: null });
  const v = draft.value;
  const s = weekSummary(store.list('checkins'), start);
  const helped = s.helped.map((h) => HELPED.find(([k]) => k === h)?.[1]).filter(Boolean);
  const save = async () => {
    const t = (x: string | null) => x?.trim() || null;
    saySaved(await store.put('weekly_reviews', id, { ...v, went_well: t(v.went_well), was_hard: t(v.was_hard), next_focus: t(v.next_focus) }));
    draft.done();
    go('week');
  };
  return (
    <Page title="مراجعة الأسبوع" back="week">
      <p className="text-soft">من {arabicDate(toDate(start))}</p>
      {s.days > 0 && (
        <p className="mt-4">
          سجّلت في {s.days === 1 ? 'يوم واحد' : s.days === 2 ? 'يومين' : s.days > 10 ? `${digits(s.days)} يومًا` : `${digits(s.days)} أيام`}.
          {helped.length > 0 && ` وأكثر ما ذكرت أنه ساعدك: ${helped.join('، ')}.`}
        </p>
      )}
      <TextArea label="ما الذي سار جيدًا؟" value={v.went_well ?? ''} max={LIMITS.review} onChange={(went_well) => draft.change({ went_well })} />
      <TextArea label="ما الذي كان صعبًا؟" value={v.was_hard ?? ''} max={LIMITS.review} onChange={(was_hard) => draft.change({ was_hard })} />
      <TextArea label="على ماذا تركّز الأسبوع القادم؟" hint="شيء واحد يكفي." value={v.next_focus ?? ''} max={LIMITS.review} onChange={(next_focus) => draft.change({ next_focus })} />
      <div className="mt-10"><Button onClick={() => void save()}>احفظ</Button></div>
    </Page>
  );
}

const OUTCOME = { lower: 'هدأت الرغبة', same: 'بقيت كما هي', higher: 'زادت' } as const;

export function Log() {
  const store = useStore();
  const others = [
    ...store.list('moments').map((m) => ({ table: 'moments' as const, id: m.id, day: m.day, title: m.kind === 'lapse' ? 'موقف صعب' : 'موقف', detail: m.next_step ?? situationOf(m.situation)?.label })),
    ...store.list('help_sessions').map((h) => ({ table: 'help_sessions' as const, id: h.id, day: h.day, title: 'جلسة مساعدة', detail: h.outcome ? OUTCOME[h.outcome] : undefined })),
  ];
  const checkins = store.list('checkins');
  const days = [...new Set([...checkins, ...others].map((x) => x.day))].sort().reverse();
  return (
    <Page title="تسجيلاتي" back="week">
      {!days.length && <p className="mt-3 text-soft">لا تسجيلات بعد.</p>}
      {days.map((day) => (
        <section key={day} className="mt-7">
          <h2 className="font-semibold">{arabicDate(toDate(day))}</h2>
          <ul className="divide-y divide-line border-b border-line">
            {checkins.filter((c) => c.day === day).sort((a) => (a.kind === 'morning' ? -1 : 1)).map((c) => (
              <RowLink key={c.id} to={`checkin/${c.kind}/${day}`} title={c.kind === 'morning' ? 'متابعة الصباح' : 'متابعة المساء'} />
            ))}
            {others.filter((o) => o.day === day).map((o) => (
              <li key={o.id} className="py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 break-words">
                    <span className="block font-semibold">{o.title}</span>
                    {o.detail && <span className="block text-soft">{o.detail}</span>}
                  </span>
                </div>
                <ConfirmButton label="احذف" confirm="يُحذف ولا يمكن استرجاعه. هل تريد ذلك؟" onConfirm={() => void store.remove(o.table, o.id)} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Page>
  );
}
