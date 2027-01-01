import { useState } from 'react';
import { saySaved, useAlerts, useDraft, useStore } from '../app/hooks.ts';
import { PrayerCard } from '../components/PrayerNow.tsx';
import { go, swap } from '../app/route.ts';
import { DhikrText } from '../components/DhikrText.tsx';
import { Button, ButtonLink, Page, RowLink, TextArea } from '../components/ui.tsx';
import { ADHKAR_TITLE, adhkarOf, DUA_TOPICS, duaOfDay, duasIn, HOW, PRAYERS } from '../content/adhkar.ts';
import { WEEKDAYS } from '../content/week.ts';
import { newId, worshipId } from '../data/ids.ts';
import { LIMITS, type CheckinKind, type Tables } from '../data/schema.ts';
import { addDays, digits, toDate, weekday } from '../lib/days.ts';
import { arabicDate } from '../lib/scene.ts';
import { clock, minutesOf } from '../lib/times.ts';
import { prayerWeek } from '../lib/worship.ts';

type How = Tables['worship']['how'];

export function Worship({ today, day, now }: { today: string; day: string; now: Date }) {
  const store = useStore();
  const known = useAlerts().times;
  const mark = async (item: Tables['worship']['item'], how: How) => {
    const id = worshipId(day, item);
    // الضغط على المختار يلغيه
    const ok = store.get('worship', id)?.how === how ? await store.remove('worship', id) : await store.put('worship', id, { day, item, how });
    if (!ok) saySaved(false);
  };
  const nav = 'inline-flex min-h-11 items-center text-soft underline underline-offset-4';
  return (
    <Page title="صلاتي وأذكاري">
      {day === today && <PrayerCard now={now} />}
      <p className="mt-2 text-soft">{day === today ? 'اليوم، ' : ''}{arabicDate(toDate(day))}</p>
      <nav aria-label="الأيام" className="flex justify-between">
        <a href={`#/worship/${addDays(day, -1)}`} onClick={swap} className={nav}>اليوم السابق</a>
        {day < today && <a href={`#/worship/${addDays(day, 1)}`} onClick={swap} className={nav}>اليوم التالي</a>}
      </nav>

      <div className="mt-2 divide-y divide-line border-y border-line">
        {PRAYERS.map(([prayer, name]) => {
          const label = prayer === 'dhuhr' && weekday(day) === 5 ? 'الجمعة' : name;
          const how = store.get('worship', worshipId(day, prayer))?.how;
          const at = minutesOf(known, day, prayer);
          return (
            <div key={prayer} role="group" aria-label={label} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
              <p className="min-w-14 leading-snug font-semibold">{label}{at !== null && <span className="block text-sm font-normal text-soft">{clock(at)}</span>}</p>
              <div className="grid min-w-[min(13.5rem,100%)] grow grid-cols-3 gap-2">
                {HOW.map(([id, text]) => (
                  <button
                    key={id} type="button" aria-pressed={how === id} onClick={() => void mark(prayer, id)}
                    className="min-h-12 rounded-2xl border border-line px-1 text-center transition-colors aria-pressed:border-ridge aria-pressed:bg-ridge aria-pressed:font-semibold aria-pressed:text-on-ridge"
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <QuranMark day={day} />
      {day === today && (
        <ul className="divide-y divide-line border-b border-line">
          {(['morning', 'evening'] as const).map((k) => (
            <RowLink key={k} to={`worship/${k}`} title={ADHKAR_TITLE[k]} detail={store.get('worship', worshipId(day, k)) ? 'أتممتها اليوم' : 'لم تُسجَّل بعد'} />
          ))}
          <RowLink to="worship/duas" title="الأدعية" detail="دعاء اليوم، وأدعية جامعة، ودعاؤك" />
        </ul>
      )}
      <LastWeek day={day} />
    </Page>
  );
}

/** ما يذكّر به إشعار العاشرة مع الصلوات. */
function QuranMark({ day }: { day: string }) {
  const store = useStore();
  const id = worshipId(day, 'quran');
  const done = !!store.get('worship', id);
  const toggle = async () => void ((done ? await store.remove('worship', id) : await store.put('worship', id, { day, item: 'quran', how: 'done' })) || saySaved(false));
  return (
    <button type="button" role="checkbox" aria-checked={done} onClick={() => void toggle()} className="press flex min-h-16 w-full items-center justify-between gap-4 border-b border-line py-3 text-start">
      <span>
        <span className="block font-semibold">ورد القرآن</span>
        <span className="block text-soft">{done ? 'قرأت ما تيسّر' : 'اضغط بعد قراءة ما تيسّر'}</span>
      </span>
      <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full border-2 border-ridge ${done ? 'bg-ridge text-on-ridge' : ''}`}>{done && <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.500 4.500 4.500L19 7.500" /></svg>}</span>
    </button>
  );
}

function LastWeek({ day }: { day: string }) {
  const w = prayerWeek(useStore().list('worship'), day);
  if (!w.recorded) return null;
  const said = w.rows.map((r) => `${r.label}: ${digits(r.marks.filter((m) => m === 'group').length)} في جماعة من ${digits(r.marks.filter(Boolean).length)}`).join('، ');
  return (
    <section className="mt-9">
      <h2 className="font-display text-2xl">سبعة أيام</h2>
      <p>في جماعة: {digits(w.group)} من {digits(w.recorded)} سجّلتها.</p>
      <div role="img" aria-label={said} className="mt-4 grid grid-cols-[auto_repeat(7,1fr)] items-center gap-x-1 gap-y-3">
        <span />
        {w.days.map((d) => <span key={d} className="text-center text-sm text-soft">{WEEKDAYS[weekday(d)]!.replace(/^ال/, '').slice(0, 2)}</span>)}
        {w.rows.map((r) => [
          <span key={r.prayer} className="pe-2">{r.label}</span>,
          ...r.marks.map((m, i) => (
            <span
              key={r.prayer + w.days[i]}
              className={`mx-auto rounded-full ${m === 'group' ? 'size-5 bg-ridge' : m ? 'size-5 border-2 border-ridge' : 'size-1.5 bg-(--ridge-mid)/50'}`}
            />
          )),
        ])}
      </div>
      <p className="mt-4 text-sm text-soft">الممتلئة في جماعة، والحلقة منفردًا أو قضاءً، والنقطة لم تُسجَّل.</p>
    </section>
  );
}

export function Adhkar({ kind, today }: { kind: CheckinKind; today: string }) {
  const store = useStore();
  const list = adhkarOf(kind);
  const id = worshipId(today, kind);
  const done = !!store.get('worship', id);
  const draft = useDraft<{ said: Record<string, number> }>(`adhkar-${kind}-${today}`, { said: {} });
  const { said } = draft.value;

  const finish = async () => {
    saySaved(await store.put('worship', id, { day: today, item: kind, how: 'done' }));
    draft.done();
    go('worship');
  };
  return (
    <Page title={ADHKAR_TITLE[kind]} back="worship">
      <p className="text-soft">{done ? 'أتممتها اليوم.' : 'اضغط العدد بعد كل مرة. ولا بأس إن قرأت بعضها فقط.'}</p>
      <div className="mt-4"><ButtonLink to={`worship/${kind}/listen`}>استمع واقرأ معه</ButtonLink></div>
      <ol className="mt-6 divide-y divide-line border-y border-line">
        {list.map((d) => {
          const n = said[d.id] ?? 0;
          const left = d.times - n;
          return (
            <li key={d.id} className="py-6">
              <DhikrText item={d} />
              <button
                type="button" disabled={left <= 0} onClick={() => draft.change({ said: { ...said, [d.id]: n + 1 } })}
                className="mt-4 min-h-14 w-full rounded-full bg-line text-lg transition-transform active:scale-[0.98] disabled:bg-ridge disabled:text-on-ridge"
              >
                {left <= 0 ? 'قرأته' : d.times === 1 ? 'مرة واحدة' : `${digits(n)} من ${digits(d.times)}`}
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-8 flex flex-col items-center gap-3">
        <Button onClick={() => void finish()}>أتممت {ADHKAR_TITLE[kind]}</Button>
        {done && <Button kind="quiet" onClick={() => void store.remove('worship', id)}>ألغِ التسجيل</Button>}
      </div>
    </Page>
  );
}

export function Duas({ today }: { today: string }) {
  const store = useStore();
  const mine = store.list('duas');
  const { dhikr, plain } = duaOfDay(today);
  const draft = useDraft('dua', { text: '' });
  const add = async () => {
    const text = draft.value.text.trim();
    if (!text) return;
    saySaved(await store.put('duas', newId(), { text }));
    draft.change({ text: '' });
    draft.done();
  };
  return (
    <Page title="الأدعية" back="worship">
      <section className="mt-4 rounded-3xl bg-line p-5">
        <h2 className="mb-2 font-display text-2xl">دعاء اليوم</h2>
        <DhikrText item={dhikr} />
        <p className="mt-6 text-xl leading-loose">{plain}</p>
        <p className="opacity-80">بكلمات عامة، وليس حديثًا. زد عليه ما في قلبك.</p>
      </section>

      <section className="mt-9">
        <h2 className="font-display text-2xl">دعائي بكلماتي</h2>
        {mine.length > 0 && (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {mine.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0 text-lg break-words whitespace-pre-line">{d.text}</span>
                <button type="button" onClick={() => void store.remove('duas', d.id)} className="min-h-11 shrink-0 px-2 text-soft underline underline-offset-4">
                  احذف<span className="sr-only"> {d.text.slice(0, 30)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <TextArea label="اكتب دعاءك" value={draft.value.text} max={LIMITS.dua} onChange={(text) => draft.change({ text })} />
        <div className="mt-3"><Button kind="plain" onClick={() => void add()}>احفظ الدعاء</Button></div>
      </section>

      <Topics />
    </Page>
  );
}

function Topics() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="mt-9">
      <h2 className="font-display text-2xl">من القرآن والسنّة</h2>
      <div className="mt-3 divide-y divide-line border-y border-line">
        {DUA_TOPICS.map(([topic, title]) => (
          <div key={topic}>
            <h3>
              <button type="button" aria-expanded={open === topic} onClick={() => setOpen(open === topic ? null : topic)} className="flex min-h-14 w-full items-center justify-between py-3 text-start font-semibold">
                {title}
                <span className="font-normal text-soft">{open === topic ? 'أخفِ' : digits(duasIn(topic).length)}</span>
              </button>
            </h3>
            {open === topic && <ul className="space-y-8 pt-2 pb-8">{duasIn(topic).map((d) => <li key={d.id}><DhikrText item={d} /></li>)}</ul>}
          </div>
        ))}
      </div>
    </section>
  );
}
