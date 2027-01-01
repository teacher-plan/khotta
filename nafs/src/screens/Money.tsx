import { useState, type ReactNode } from 'react';
import { say, saySaved, useDraft, useStore } from '../app/hooks.ts';
import { before, go, goBack, swap } from '../app/route.ts';
import { colorOf, Glyph, SectionIcon } from '../components/SectionIcon.tsx';
import { Button, ConfirmButton, Page, PickOne, RowLink, SaveBar, Switch, TextInput } from '../components/ui.tsx';
import { COLORS, GOAL_KINDS, GOAL_WORDS, ICON_NAMES } from '../content/money.ts';
import { MONEY_ID, newId } from '../data/ids.ts';
import { LIMITS, type Tables } from '../data/schema.ts';
import type { Store } from '../data/store.ts';
import { addDays, isDayKey } from '../lib/days.ts';
import {
  activeIn, compare, countName, dayName, daysBetween, effect, entryName, fold, inPeriod, money, parseAmount, perDay, periodName, periodOf, plain,
  previous, report, rial, sectionOf, sectionsOf, shortDay, type Books, type Period, type Shelf,
} from '../lib/money.ts';

type EntryRow = Tables['money_entries'] & { id: string };
const paydayOf = (s: Store) => s.get('money_setup', MONEY_ID)?.payday ?? 1;
const booksOf = (s: Store): Books => ({ entries: s.list('money_entries'), fixed: s.list('money_fixed'), moves: s.list('money_moves') });
const shelves = (s: Store) => sectionsOf(s.list('money_sections'));
const BAD = 'اكتب المبلغ بالأرقام، مثل 2.500';
const LIST = 'mt-3 divide-y divide-line rounded-3xl border border-line bg-(--card) px-4';
const LINK = 'min-h-11 px-2 text-soft underline underline-offset-4';
const ROUND = 'grid size-11 shrink-0 place-items-center rounded-full border border-line bg-(--card)';

/** يعرض المبلغ كما فهمه التطبيق قبل الحفظ. */
function Amount({ label = 'المبلغ بالريال', value, focus, onChange }: { label?: string; value: string; focus?: boolean; onChange: (v: string) => void }) {
  const n = parseAmount(value);
  return <TextInput label={label} value={value} max={12} decimal focus={focus} onChange={onChange} hint={value.trim() ? (n ? rial(n) : BAD) : undefined} />;
}

/** إطار الصفحتين الرئيسيتين: زرّ إضافة ثابت فوق الشريط. */
function Shell({ add, children }: { add: string; children: ReactNode }) {
  return (
    <div className="relative min-h-0 flex-1">
      <main className="h-full overflow-x-hidden overflow-y-auto overscroll-contain bg-surface pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-md px-4 pt-4 pb-28">{children}</div>
      </main>
      <a href={`#/${add}`} className="absolute bottom-4 left-1/2 flex min-h-13 -translate-x-1/2 items-center gap-2 rounded-full bg-ridge px-7 text-lg font-semibold whitespace-nowrap text-on-ridge shadow-[0_6px_24px_rgb(0_0_0/0.45)] transition-transform active:scale-[0.97]">
        <Plus /> أضف مصروفًا
      </a>
    </div>
  );
}
const Plus = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);
const Arrow = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={back ? 'm9 5 7 7-7 7' : 'm15 5-7 7 7 7'} /></svg>
);

function MonthNav({ base, p, today, payday, as: Title = 'h1' }: { base: string; p: Period; today: string; payday: number; as?: 'h1' | 'p' }) {
  const now = inPeriod(today, p);
  return (
    <nav aria-label="الأشهر" className="flex items-center justify-between gap-2">
      <a href={`#/${base}/${previous(p, payday).start}`} onClick={swap} aria-label="الشهر السابق" className={ROUND}><Arrow back /></a>
      <div className="min-w-0 text-center">
        <Title className="text-lg leading-snug font-bold">{periodName(p)}</Title>
        {now && <p className="text-sm text-(--accent)">الشهر الحالي</p>}
      </div>
      {now ? <span className="size-11" /> : <a href={`#/${base}/${p.end}`} onClick={swap} aria-label="الشهر التالي" className={ROUND}><Arrow /></a>}
    </nav>
  );
}

/** حلقة بنسب الأقسام. النسب نفسها مكتوبة تحتها، فالحلقة للنظر فقط. */
function Ring({ parts }: { parts: { color: string; part: number }[] }) {
  let from = 0;
  return (
    <div className="relative size-28 shrink-0">
      <svg viewBox="0 0 100 100" className="-rotate-90" fill="none" strokeWidth="11" aria-hidden="true">
        <circle cx="50" cy="50" r="43" stroke="rgb(255 255 255 / 0.12)" />
        {parts.map((x, i) => {
          const at = from;
          from += x.part;
          return <circle key={i} cx="50" cy="50" r="43" pathLength="100" stroke={x.color} strokeDasharray={`${x.part * 100} 100`} strokeDashoffset={-at * 100} />;
        })}
      </svg>
      <span className="absolute inset-0 grid place-items-center text-xs text-(--on-hero-soft)">إجمالي الشهر</span>
    </div>
  );
}

export function Money({ today, day }: { today: string; day: string }) {
  const store = useStore();
  const books = booksOf(store);
  const payday = paydayOf(store);
  const p = periodOf(day, payday);
  const now = inPeriod(today, p);
  const r = report(books, p);
  const all = shelves(store);
  const [query, setQuery] = useState('');

  const entries: EntryRow[] = store.list('money_entries').filter((e) => inPeriod(e.day, p) && e.category !== 'adjust');
  const out = entries.filter((e) => e.kind === 'out');
  const totals = new Map<string, { sum: number; count: number }>();
  for (const e of out) {
    const { id } = sectionOf(all, e.category);
    const t = totals.get(id) ?? { sum: 0, count: 0 };
    totals.set(id, { sum: t.sum + e.amount, count: t.count + 1 });
  }
  const shown = all.filter((s) => s.shown || totals.has(s.id));
  const ready = all.filter((s) => !s.shown && !totals.has(s.id));
  const parts = shown.filter((s) => totals.has(s.id)).map((s) => ({ ...s, part: totals.get(s.id)!.sum / r.spent })).sort((a, b) => b.part - a.part);
  const q = fold(query);
  const found = q ? entries.filter((e) => fold(`${entryName(all, e.category)} ${e.note ?? ''} ${money(e.amount)}`).includes(q)) : [];
  const days = daysBetween(today, p.end);

  return (
    <Shell add="money/entry/new">
      <MonthNav base="money" p={p} today={today} payday={payday} />

      <section className="mt-4 rounded-3xl bg-(--hero) p-5 text-white">
        <div className="flex flex-wrap items-center gap-4">
          <Ring parts={parts.map((x) => ({ color: colorOf(x.color)[0], part: x.part }))} />
          <div className="grow">
            <h2 className="text-(--on-hero-soft)">مجموع ما صرفته</h2>
            <p className="text-3xl leading-tight font-bold whitespace-nowrap">{rial(r.spent)}</p>
            <p className="mt-1 text-(--on-hero-soft)">{countName(out.length)}</p>
          </div>
        </div>
        {parts.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {parts.slice(0, 5).map((x) => (
              <li key={x.id} className="flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-sm">
                <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: colorOf(x.color)[0] }} />
                {x.name} {Math.round(x.part * 100)}%
              </li>
            ))}
          </ul>
        )}
        {r.planned ? (
          <div className="mt-4 border-t border-white/15 pt-3">
            <p className="flex justify-between gap-3"><span className="text-(--on-hero-soft)">{r.left < 0 ? 'زاد الصرف على المتبقي' : 'المتبقي لك'}</span><b>{rial(r.left)}</b></p>
            {now && r.left > 0 && days > 1 && <p className="flex justify-between gap-3 text-sm"><span className="text-(--on-hero-soft)">لليوم حتى {shortDay(p.end)}</span><span>{rial(perDay(r.left, today, p))}</span></p>}
          </div>
        ) : now && (
          <a href="#/money/fixed" className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4">أضف راتبك ليظهر المتبقي لك</a>
        )}
      </section>

      <label className="mt-4 flex min-h-13 items-center gap-2 rounded-2xl border border-line bg-(--card) px-4 focus-within:outline-3 focus-within:outline-(--focus)">
        <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-soft" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.500" /><path d="m16 16 4.500 4.500" /></svg>
        <input type="search" aria-label="ابحث في مصاريف هذا الشهر" placeholder="ابحث في مصاريف هذا الشهر" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent py-3 outline-none placeholder:text-soft placeholder:opacity-100" />
      </label>

      {q ? (
        <section className="mt-5">
          <h2 className="font-display text-2xl">نتائج البحث</h2>
          {found.length ? <Entries list={found} all={all} withDay /> : <p className="mt-2 text-soft">لا شيء بهذا الاسم في هذا الشهر.</p>}
        </section>
      ) : (
        <>
          <div className="mt-6 flex items-center justify-between">
            <h2 className="font-display text-2xl">أقسامي</h2>
            <a href="#/money/section/new" className="flex min-h-11 items-center gap-1.5 rounded-full bg-(--hero) px-4 font-semibold text-(--on-hero-soft)"><Plus /> قسم جديد</a>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {shown.map((s) => {
              const t = totals.get(s.id);
              const part = t ? t.sum / r.spent : 0;
              return (
                <li key={s.id}>
                  <a href={`#/money/cat/${s.id}/${p.start > day ? p.start : day}`} className="flex h-full flex-col rounded-3xl border border-line bg-(--card) p-4 transition-transform active:scale-[0.98]">
                    <span className="flex items-start justify-between">
                      <SectionIcon icon={s.icon} color={s.color} />
                      {t && <span className="rounded-full bg-line px-2 text-sm font-semibold">{Math.round(part * 100)}%</span>}
                    </span>
                    <span className="mt-3 font-semibold break-words">{s.name}</span>
                    <span className="text-lg leading-snug font-bold">{rial(t?.sum ?? 0)}</span>
                    <span className="mb-3 text-sm text-soft">{countName(t?.count ?? 0)}</span>
                    <span className="mt-auto"><Bar part={part} color={colorOf(s.color)[0]} /></span>
                  </a>
                </li>
              );
            })}
          </ul>
          {ready.length > 0 && (
            <section className="mt-6">
              <h2 className="text-soft">أقسام جاهزة، اضغط لإضافتها</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {ready.map((s) => (
                  <button key={s.id} type="button" onClick={() => void saveSection(store, s, { shown: true }).then(saySaved)} className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-(--card) py-1 ps-2 pe-4">
                    <SectionIcon icon={s.icon} color={s.color} small /> {s.name}<span className="text-(--accent)"><Plus /></span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <ul className={`${LIST} mt-8`}>
        <RowLink to={`money/details/${day}`} title="تفاصيل الشهر" detail="كل ما سجّلته، والمقارنة بما قبله" />
        <RowLink to="money/fixed" title="الراتب والالتزامات" detail="ما يتكرّر كل شهر" />
        <RowLink to="money/goals" title="الديون والادخار" />
      </ul>
      {now && <Correct today={today} left={r.left} />}
    </Shell>
  );
}

const saveSection = (store: Store, s: Shelf, change: Partial<Shelf>) => {
  const next = { ...s, ...change };
  return store.put('money_sections', s.row, { name: next.name, icon: next.icon, color: next.color, shown: next.shown, at: store.get('money_sections', s.row)?.at ?? Date.now() });
};

export function SectionPage({ id, today, day }: { id: string; today: string; day: string }) {
  const store = useStore();
  const all = shelves(store);
  const s = sectionOf(all, id);
  const payday = paydayOf(store);
  const p = periodOf(day, payday);
  const list = store.list('money_entries').filter((e) => inPeriod(e.day, p) && e.kind === 'out' && e.category !== 'adjust' && sectionOf(all, e.category).id === s.id);
  return (
    <Shell add={`money/entry/new/${s.id}`}>
      <div className="mb-3 flex items-center justify-between">
        <a href={`#/money/${day}`} onClick={goBack(`money/${day}`)} className="flex min-h-11 items-center gap-1 rounded-full border border-line bg-(--card) ps-3 pe-5"><Arrow back /> كل الأقسام</a>
        <a href={`#/money/section/${s.id}`} aria-label={`عدّل قسم ${s.name}`} className={ROUND}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m4 20 1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500 17.500 10" /></svg>
        </a>
      </div>
      <MonthNav base={`money/cat/${s.id}`} p={p} today={today} payday={payday} as="p" />
      <section style={{ background: colorOf(s.color)[1] }} className="mt-4 rounded-3xl p-5 text-white">
        <div className="flex items-center gap-3">
          <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-white/20"><Glyph name={s.icon} className="size-7" /></span>
          <h1 className="min-w-0 text-2xl font-bold break-words">{s.name}</h1>
        </div>
        <p className="mt-4 text-4xl leading-tight font-bold">{rial(list.reduce((n, e) => n + e.amount, 0))}</p>
        <p className="mt-1">{countName(list.length)}</p>
      </section>
      {list.length ? <ByDay list={list} all={all} /> : (
        <p className="mt-4 rounded-3xl border border-dashed border-line p-6 text-center text-soft">أول ما تدفع شيئًا من هذا القسم، اضغط «أضف مصروفًا» واكتب المبلغ، فيُحفظ هنا.</p>
      )}
    </Shell>
  );
}

function ByDay({ list, all }: { list: EntryRow[]; all: Shelf[] }) {
  return [...new Set(list.map((e) => e.day))].sort().reverse().map((d) => (
    <section key={d} className="mt-6">
      <h2 className="font-semibold">{dayName(d)}</h2>
      <Entries list={list.filter((e) => e.day === d)} all={all} />
    </section>
  ));
}

export function SectionEdit({ id }: { id: string }) {
  const store = useStore();
  const fresh = id === 'new';
  const s = fresh ? undefined : shelves(store).find((x) => x.id === id);
  const [v, set] = useState({ name: s?.name ?? '', icon: s?.icon ?? 'star', color: s?.color ?? 'teal' });
  if (!fresh && !s) return <Page title="غير موجود" back="money"><p className="mt-3">حُذف هذا القسم.</p></Page>;
  const used = !!s && store.list('money_entries').some((e) => e.category === s.id);
  const save = async () => {
    const name = v.name.trim();
    if (!name) return say('اكتب اسم القسم أولًا');
    const row = s?.row ?? newId();
    saySaved(await store.put('money_sections', row, { ...v, name, shown: true, at: store.get('money_sections', row)?.at ?? Date.now() }));
    go(`money/cat/${s?.id ?? row}`);
  };
  const remove = async () => {
    // قسم فيه مصاريف يُخفى ولا يُحذف، فلا تفقد أشهره الماضية اسمه
    saySaved(s!.custom && !used ? await store.remove('money_sections', s!.row) : await saveSection(store, s!, { shown: false }));
    go('money');
  };
  const pick = 'grid size-13 place-items-center rounded-2xl border-2 border-transparent aria-pressed:border-ink';
  return (
    <Page title={fresh ? 'قسم جديد' : 'عدّل القسم'} back={fresh ? 'money' : `money/cat/${id}`}>
      <div className="mt-5 flex items-center gap-3"><SectionIcon icon={v.icon} color={v.color} /><span className="min-w-0 text-lg font-semibold break-words">{v.name || 'اسم القسم'}</span></div>
      <TextInput label="الاسم" value={v.name} max={LIMITS.section} onChange={(name) => set({ ...v, name })} />
      <div role="group" aria-label="اللون" className="mt-6">
        <h2 className="font-semibold">اللون</h2>
        <div className="mt-2 flex flex-wrap gap-1">
          {Object.entries(COLORS).map(([c, [hex, , label]]) => (
            <button key={c} type="button" aria-label={label} aria-pressed={v.color === c} onClick={() => set({ ...v, color: c })} className={pick}><span className="size-9 rounded-xl" style={{ background: hex }} /></button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="الرمز" className="mt-6">
        <h2 className="font-semibold">الرمز</h2>
        <div className="mt-2 flex flex-wrap gap-1">
          {ICON_NAMES.map(([icon, label]) => (
            <button key={icon} type="button" aria-label={label} aria-pressed={v.icon === icon} onClick={() => set({ ...v, icon })} className={pick}><Glyph name={icon} /></button>
          ))}
        </div>
      </div>
      <div className="mt-8 flex flex-col items-center gap-3">
        <Button onClick={() => void save()}>{fresh ? 'أنشئ القسم' : 'احفظ'}</Button>
        {s && <ConfirmButton label="أزل القسم" yes="نعم، أزله" confirm={used ? 'يختفي القسم من الأشهر التي لا مصاريف له فيها، وتبقى مصاريفه السابقة. هل تريد ذلك؟' : 'يُزال القسم من صفحتك. هل تريد ذلك؟'} onConfirm={() => void remove()} />}
      </div>
    </Page>
  );
}

function Entries({ list, all, withDay }: { list: EntryRow[]; all: Shelf[]; withDay?: boolean }) {
  return (
    <ul className={LIST}>
      {list.map((e) => {
        const s = sectionOf(all, e.category);
        const name = entryName(all, e.category);
        const special = e.category === 'income' || e.category === 'adjust';
        return (
          <li key={e.id}>
            <a href={`#/money/entry/${e.id}`} className="flex min-h-14 items-center gap-3 py-3">
              <SectionIcon icon={special ? 'star' : s.icon} color={special ? 'teal' : s.color} small />
              <span className="min-w-0 flex-1 break-words">
                {e.note ?? name}
                {(e.note || withDay) && <span className="block text-sm text-soft">{[e.note && name, withDay && shortDay(e.day)].filter(Boolean).join('، ')}</span>}
              </span>
              <span className="shrink-0 font-semibold">{e.kind === 'in' ? 'دخل ' : ''}{money(e.amount)}<span className="sr-only"> ريال، عدّل</span></span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** الواقع أصدق من التسجيل: يكتب ما معه، فيُسجَّل الفرق وحده. */
function Correct({ today, left }: { today: string; left: number }) {
  const store = useStore();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const save = async () => {
    const real = /^[0٠]+$/.test(text.trim()) ? 0 : parseAmount(text);
    if (real === null) return say(BAD);
    const diff = real - left;
    if (diff) saySaved(await store.put('money_entries', newId(), { day: today, kind: diff > 0 ? 'in' : 'out', amount: Math.abs(diff), category: 'adjust', note: null }));
    setOpen(false);
    setText('');
  };
  if (!open) return <div className="mt-6 text-center"><Button kind="quiet" onClick={() => setOpen(true)}>الرقم لا يطابق ما معي</Button></div>;
  return (
    <section className="mt-8 rounded-3xl border border-line p-5">
      <h2 className="text-lg font-semibold">صحّح المتبقي</h2>
      <p className="text-soft">اكتب ما معك الآن بعد أن تطرح منه الالتزامات التي لم تدفعها بعد. لا يلزم أن تتذكّر أين ذهب الفرق.</p>
      <Amount label="المتبقي معك فعلًا" value={text} onChange={setText} />
      <div className="mt-4 flex gap-3">
        <Button kind="plain" onClick={() => setOpen(false)}>تراجع</Button>
        <Button onClick={() => void save()}>صحّح</Button>
      </div>
    </section>
  );
}

export function EntryPage({ id, section, today }: { id: string; section: string | undefined; today: string }) {
  const store = useStore();
  const all = shelves(store);
  const saved = store.get('money_entries', id);
  const fresh = id === 'new';
  const draft = useDraft(`money-${id}-${section ?? ''}`, {
    kind: saved?.kind ?? 'out', amount: saved ? plain(saved.amount) : '', category: saved?.category ?? section ?? '', note: saved?.note ?? '', day: saved?.day ?? today,
  });
  const v = draft.value;
  const adjust = saved?.category === 'adjust';
  const back = section ? `money/cat/${section}` : 'money';
  const save = async () => {
    const amount = parseAmount(v.amount);
    if (!amount) return say(BAD);
    if (!isDayKey(v.day) || v.day > today) return say('اختر يومًا مضى أو اليوم');
    const category = adjust ? 'adjust' : v.kind === 'in' ? 'income' : v.category && v.category !== 'income' ? v.category : 'other';
    saySaved(await store.put('money_entries', fresh ? newId() : id, { day: v.day, kind: v.kind, amount, category, note: v.note.trim() || null }));
    draft.done();
    // يرجع إلى حيث كان، إلا من شهر غير شهر ما سجّله، وإلا إلى شهر ما سجّله
    const from = before();
    const shown = from?.split('/').find(isDayKey) ?? today;
    const payday = paydayOf(store);
    go(from && (!from.startsWith('money') || periodOf(shown, payday).start === periodOf(v.day, payday).start) ? from : section ? `money/cat/${section}/${v.day}` : `money/${v.day}`);
  };
  if (!fresh && !saved) return <Page title="غير موجود" back="money"><p className="mt-3">حُذف هذا التسجيل.</p></Page>;
  // الأكثر استعمالًا أولًا
  const uses = new Map<string, number>();
  for (const e of store.list('money_entries')) uses.set(e.category, (uses.get(e.category) ?? 0) + 1);
  const options = all.filter((s) => s.shown || s.id === v.category || s.id === 'other').sort((a, b) => (uses.get(b.id) ?? 0) - (uses.get(a.id) ?? 0));
  const yesterday = addDays(today, -1);
  return (
    <Page title={adjust ? 'تصحيح المتبقي' : !fresh ? 'عدّل التسجيل' : v.kind === 'in' ? 'دخل جديد' : 'مصروف جديد'} back={back}>
      <Amount value={v.amount} focus={fresh} onChange={(amount) => draft.change({ amount })} />
      <TextInput label={v.kind === 'in' ? 'من أين؟' : 'على ماذا؟'} value={v.note} max={LIMITS.money} onChange={(note) => draft.change({ note })} />
      {v.kind === 'out' && !adjust && (
        <div role="group" aria-label="القسم" className="mt-6">
          <h2 className="font-semibold">القسم</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {options.map((s) => (
              <button key={s.id} type="button" aria-pressed={v.category === s.id} onClick={() => draft.change({ category: s.id })} className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-(--card) py-1.5 ps-2 pe-4 aria-pressed:border-ridge aria-pressed:bg-(--hero) aria-pressed:font-semibold">
                <SectionIcon icon={s.icon} color={s.color} small /> {s.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <div role="group" aria-label="متى؟" className="mt-6 grid grid-cols-2 gap-2">
        {([[today, 'اليوم'], [yesterday, 'أمس']] as const).map(([day, label]) => (
          <button key={day} type="button" aria-pressed={v.day === day} onClick={() => draft.change({ day })} className="min-h-11 rounded-full border border-line bg-(--card) aria-pressed:border-ridge aria-pressed:bg-(--hero) aria-pressed:font-semibold">{label}</button>
        ))}
      </div>
      <TextInput label="أو اختر يومًا" type="date" value={v.day} onChange={(day) => draft.change({ day })} />
      {!adjust && <PickOne legend="النوع" options={[['out', 'مصروف'], ['in', 'دخل']] as const} value={v.kind} onChange={(kind) => draft.change({ kind: kind ?? v.kind })} />}
      <SaveBar onClick={() => void save()}>احفظ</SaveBar>
      <div className="flex flex-col items-center gap-3">
        {!fresh && <ConfirmButton label="احذف" confirm="يُحذف ولا يمكن استرجاعه. هل تريد ذلك؟" onConfirm={() => void store.remove('money_entries', id).then(() => { draft.done(); go(back); })} />}
      </div>
    </Page>
  );
}

export function FixedPage({ today }: { today: string }) {
  const store = useStore();
  const payday = paydayOf(store);
  const period = periodOf(today, payday);
  const active = store.list('money_fixed').filter((f) => activeIn(f, period));
  const fresh = { id: '', kind: 'out' as 'in' | 'out', title: '', amount: '' };
  const [edit, setEdit] = useState({ ...fresh, ...(active.length ? {} : { kind: 'in' as const, title: 'الراتب' }) });
  const [day, setDay] = useState(String(payday));

  /** ينهي البند من هذا الشهر، وتبقى الأشهر الماضية كما كانت. */
  const end = async (id: string) => {
    const f = store.get('money_fixed', id);
    if (!f) return true;
    return f.from >= period.start ? store.remove('money_fixed', id) : store.put('money_fixed', id, { ...f, until: period.start });
  };
  const save = async () => {
    const amount = parseAmount(edit.amount);
    if (!edit.title.trim()) return say('اكتب الاسم أولًا');
    if (!amount) return say(BAD);
    // تُفرَّغ الخانات فورًا، فلا يُمحى ما يكتبه أثناء الحفظ
    setEdit(fresh);
    if (edit.id) await end(edit.id);
    saySaved(await store.put('money_fixed', newId(), { title: edit.title.trim(), kind: edit.kind, amount, from: period.start, until: null }));
  };
  const savePayday = async () => {
    const n = Number(day.replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))));
    if (!Number.isInteger(n) || n < 1 || n > 31) return say('اكتب رقمًا من 1 إلى 31');
    saySaved(await store.put('money_setup', MONEY_ID, { payday: n }));
  };
  const total = (k: 'in' | 'out') => active.filter((f) => f.kind === k).reduce((s, f) => s + f.amount, 0);
  return (
    <Page title="الراتب والالتزامات" back="money">
      <p className="text-soft">تكتبها مرة واحدة، وتُحسب من أول كل شهر مالي. التغيير يبدأ من هذا الشهر، ولا يغيّر ما مضى.</p>
      {([['in', 'ما يدخل'], ['out', 'ما يخرج']] as const).map(([k, title]) => {
        const list = active.filter((f) => f.kind === k);
        return list.length > 0 && (
          <section key={k} className="mt-7">
            <h2 className="flex justify-between font-display text-2xl"><span>{title}</span><span>{money(total(k))}</span></h2>
            <ul className={LIST}>
              {list.map((f) => (
                <li key={f.id} className="flex items-center gap-1 py-1">
                  <span className="min-w-0 flex-1 py-2 break-words">{f.title}<span className="block text-soft">{rial(f.amount)}</span></span>
                  <button type="button" onClick={() => setEdit({ id: f.id, kind: f.kind, title: f.title, amount: plain(f.amount) })} className={LINK}>عدّل<span className="sr-only"> {f.title}</span></button>
                  <button type="button" onClick={() => void end(f.id).then(saySaved)} className={LINK}>أوقف<span className="sr-only"> {f.title}</span></button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <PickOne legend={edit.id ? 'عدّل البند' : 'أضف بندًا'} options={[['in', 'دخل ثابت'], ['out', 'التزام']] as const} value={edit.kind} onChange={(kind) => setEdit({ ...edit, kind: kind ?? edit.kind })} />
      <TextInput label="الاسم" value={edit.title} max={LIMITS.money} onChange={(title) => setEdit({ ...edit, title })} />
      <Amount label="المبلغ كل شهر" value={edit.amount} onChange={(amount) => setEdit({ ...edit, amount })} />
      <div className="mt-5 flex flex-col items-center gap-3">
        <Button onClick={() => void save()}>{edit.id ? 'احفظ التعديل' : 'أضف'}</Button>
        {edit.id && <Button kind="quiet" onClick={() => setEdit(fresh)}>تراجع عن التعديل</Button>}
      </div>
      <section className="mt-9">
        <TextInput label="يوم نزول الراتب من الشهر" value={day} max={2} decimal onChange={setDay} hint={`شهرك المالي الآن من ${shortDay(period.start)} إلى ${shortDay(addDays(period.end, -1))}.`} />
        <div className="mt-3"><Button kind="plain" onClick={() => void savePayday()}>احفظ اليوم</Button></div>
      </section>
    </Page>
  );
}

const paidOf = (s: Store, id: string) => s.list('money_moves').filter((m) => m.goal_id === id).reduce((n, m) => n + m.amount, 0);

function Bar({ part, color = 'var(--ridge-mid)' }: { part: number; color?: string }) {
  return (
    <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-line">
      <span className="block h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, part * 100))}%`, background: color }} />
    </span>
  );
}

export function Goals() {
  const store = useStore();
  const goals = store.list('money_goals');
  const [v, set] = useState({ kind: 'owe' as Tables['money_goals']['kind'], title: '', total: '' });
  const add = async () => {
    const total = parseAmount(v.total);
    if (!v.title.trim()) return say('اكتب الاسم أولًا');
    if (!total) return say(BAD);
    set({ ...v, title: '', total: '' });
    saySaved(await store.put('money_goals', newId(), { kind: v.kind, title: v.title.trim(), total }));
  };
  return (
    <Page title="الديون والادخار" back="money">
      {GOAL_KINDS.map(([k, label]) => {
        const list = goals.filter((g) => g.kind === k);
        return list.length > 0 && (
          <section key={k} className="mt-7">
            <h2 className="font-display text-2xl">{label}</h2>
            <ul className={LIST}>
              {list.map((g) => {
                const done = paidOf(store, g.id);
                const left = g.total - done;
                return (
                  <li key={g.id}>
                    <a href={`#/money/goals/${g.id}`} className="block py-4">
                      <span className="block font-semibold break-words">{g.title}</span>
                      <span className="block text-soft">{left <= 0 ? GOAL_WORDS[k].full : `${GOAL_WORDS[k].left} ${rial(left)} من ${money(g.total)}`}</span>
                      <Bar part={done / g.total} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <PickOne legend="أضف" options={GOAL_KINDS} value={v.kind} onChange={(kind) => set({ ...v, kind: kind ?? v.kind })} />
      <TextInput label={v.kind === 'save' ? 'لماذا تدّخر؟' : 'الاسم'} value={v.title} max={LIMITS.money} onChange={(title) => set({ ...v, title })} />
      <Amount label={v.kind === 'save' ? 'المبلغ الذي تريد جمعه' : 'المبلغ الباقي الآن'} value={v.total} onChange={(total) => set({ ...v, total })} />
      <div className="mt-5"><Button onClick={() => void add()}>أضف</Button></div>
    </Page>
  );
}

export function GoalPage({ id, today }: { id: string; today: string }) {
  const store = useStore();
  const goal = store.get('money_goals', id);
  const [amount, setAmount] = useState('');
  const [counted, setCounted] = useState(true);
  if (!goal) return <Page title="غير موجود" back="money/goals"><p className="mt-3">حُذف هذا البند.</p></Page>;
  const w = GOAL_WORDS[goal.kind];
  const moves = store.list('money_moves').filter((m) => m.goal_id === id).sort((a, b) => (a.day < b.day ? 1 : -1));
  const done = paidOf(store, id);
  const left = goal.total - done;
  const add = async (sign: 1 | -1) => {
    const n = parseAmount(amount);
    if (!n) return say(BAD);
    if (sign < 0 && n > done) return say('المبلغ أكبر مما جمعته');
    setAmount('');
    saySaved(await store.put('money_moves', newId(), { goal_id: id, kind: goal.kind, day: today, amount: sign * n, counted }));
  };
  return (
    <Page title={goal.title} back="money/goals">
      <p className="mt-2 text-lg">{left <= 0 ? w.full : `${w.left} ${rial(left)}`}</p>
      <p className="text-soft">{w.done} {rial(done)} من {money(goal.total)}</p>
      <Bar part={done / goal.total} />
      <Amount value={amount} onChange={setAmount} />
      <div className="mt-3">
        <Switch
          label="احسبه في المتبقي" on={counted} onChange={setCounted}
          about={goal.kind === 'owe' ? 'أطفئه إن كان القسط مسجّلًا في التزاماتك، حتى لا يُخصم مرتين.' : goal.kind === 'save' ? 'أطفئه إن كان المبلغ خارج راتب هذا الشهر.' : 'أطفئه إن سجّلته دخلًا من قبل.'}
        />
      </div>
      <div className="mt-4 flex flex-col items-center gap-3">
        <Button onClick={() => void add(1)}>{w.act}</Button>
        {goal.kind === 'save' && done > 0 && <Button kind="plain" onClick={() => void add(-1)}>سحبت منه</Button>}
      </div>
      {moves.length > 0 && (
        <ul className={`${LIST} mt-8`}>
          {moves.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 py-2">
              <span>{m.amount < 0 ? 'سحب ' : ''}{rial(m.amount)}<span className="block text-soft">{dayName(m.day)}</span></span>
              <button type="button" onClick={() => void store.remove('money_moves', m.id)} className={LINK}>احذف<span className="sr-only"> {money(m.amount)}</span></button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-10 text-center">
        <ConfirmButton
          label="احذف هذا البند" confirm="يُحذف البند، وتبقى دفعاته محسوبة في أشهرها. هل تريد ذلك؟"
          onConfirm={() => void store.remove('money_goals', id).then(() => go('money/goals'))}
        />
      </div>
    </Page>
  );
}

export function Month({ today, day }: { today: string; day: string }) {
  const store = useStore();
  const books = booksOf(store);
  const payday = paydayOf(store);
  const p: Period = periodOf(day, payday);
  const r = report(books, p);
  const old = compare(books, p, today, payday);
  const all = shelves(store);
  const cats = [...r.byCategory].sort((a, b) => b[1] - a[1]);
  const top = cats[0]?.[1] ?? 1;
  const list = store.list('money_entries').filter((e) => inPeriod(e.day, p));
  const diff = r.spent - old.spent;
  const saved = -books.moves.filter((m) => inPeriod(m.day, p) && m.kind === 'save').reduce((s, m) => s + effect(m), 0);
  const debts = books.moves.filter((m) => inPeriod(m.day, p) && m.kind !== 'save').reduce((s, m) => s + effect(m), 0);
  const lines: [string, number][] = [['الدخل', r.income], ['الالتزامات', -r.commitments], ['المصروفات', -r.spent], ['الديون', debts], ['الادخار', -saved], ['تصحيح', r.adjust]];
  return (
    <Page title="تفاصيل الشهر" back={`money/${day}`}>
      <div className="mt-3"><MonthNav base="money/details" p={p} today={today} payday={payday} as="p" /></div>

      <dl className={`${LIST} mt-3`}>
        {lines.filter(([, n], i) => n || i < 3).map(([label, n]) => (
          <div key={label} className="flex justify-between py-3"><dt>{label}</dt><dd>{n < 0 ? 'خرج ' : ''}{money(n)}</dd></div>
        ))}
        {r.planned && <div className="flex justify-between py-3 text-lg font-semibold"><dt>{r.left < 0 ? 'زيادة على المتبقي' : 'المتبقي'}</dt><dd>{rial(r.left)}</dd></div>}
      </dl>

      <section className="mt-9">
        <h2 className="font-display text-2xl">أين ذهب؟</h2>
        {!cats.length ? <p className="text-soft">لا مصروفات في هذا الشهر بعد.</p> : (
          <>
            {old.known && (
              <p>
                {diff === 0 ? 'مثل' : `${diff > 0 ? 'أكثر بـ' : 'أقل بـ'} ${rial(diff)} من`} {old.partial ? 'الأيام نفسها من الشهر السابق' : 'الشهر السابق'}
              </p>
            )}
            <ul className="mt-3 space-y-4">
              {cats.map(([c, n]) => (
                <li key={c}>
                  <span className="flex justify-between gap-3"><span>{entryName(all, c)}</span><span className="font-semibold">{money(n)}</span></span>
                  <Bar part={n / top} color={colorOf(sectionOf(all, c).color)[0]} />
                  {old.known && <span className="text-sm text-soft">قبله: {money(old.byCategory.get(c) ?? 0)}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <ByDay list={list} all={all} />
    </Page>
  );
}
