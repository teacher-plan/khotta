import { useState } from 'react';
import { say, saySaved, useDraft, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { Button, ConfirmButton, Page, PickOne, RowLink, Switch, TextInput } from '../components/ui.tsx';
import { CATEGORIES, categoryName, GOAL_KINDS, GOAL_WORDS, type Category } from '../content/money.ts';
import { MONEY_ID, newId } from '../data/ids.ts';
import { LIMITS, type Tables } from '../data/schema.ts';
import type { Store } from '../data/store.ts';
import { addDays, isDayKey, toDate } from '../lib/days.ts';
import {
  activeIn, compare, daysBetween, effect, inPeriod, money, parseAmount, perDay, periodOf, plain, previous, report, rial, type Books, type Period,
} from '../lib/money.ts';
import { arabicDate } from '../lib/scene.ts';

const paydayOf = (s: Store) => s.get('money_setup', MONEY_ID)?.payday ?? 1;
const booksOf = (s: Store): Books => ({ entries: s.list('money_entries'), fixed: s.list('money_fixed'), moves: s.list('money_moves') });
const BAD = 'اكتب المبلغ بالأرقام، مثل ٢٫٥٠٠';
const LIST = 'mt-3 divide-y divide-line border-y border-line';

/** يعرض المبلغ كما فهمه التطبيق قبل الحفظ. */
function Amount({ label = 'المبلغ بالريال', value, onChange }: { label?: string; value: string; onChange: (v: string) => void }) {
  const n = parseAmount(value);
  return <TextInput label={label} value={value} max={12} decimal onChange={onChange} hint={value.trim() ? (n ? rial(n) : BAD) : undefined} />;
}

export function Money({ today }: { today: string }) {
  const store = useStore();
  const books = booksOf(store);
  const period = periodOf(today, paydayOf(store));
  const r = report(books, period);
  const days = daysBetween(today, period.end);
  const draft = useDraft<{ amount: string; category: Category | null; note: string }>('money-new', { amount: '', category: null, note: '' });
  const v = draft.value;
  const recent = store.list('money_entries').filter((e) => e.day === today && e.category !== 'adjust');

  const add = async () => {
    const amount = parseAmount(v.amount);
    if (!amount) return say(BAD);
    saySaved(await store.put('money_entries', newId(), { day: today, kind: 'out', amount, category: v.category ?? 'other', note: v.note.trim() || null }));
    draft.change({ amount: '', category: null, note: '' });
    draft.done();
  };
  return (
    <Page title="أموالي" back="today">
      <section className="mt-4 rounded-3xl bg-line p-5">
        {r.planned ? (
          <>
            <h2 className="opacity-80">{r.left < 0 ? 'زاد الصرف على المتبقي بـ' : 'المتبقي لك'}</h2>
            <p className="font-display text-4xl leading-normal">{rial(r.left)}</p>
            <p>
              {days === 1 ? 'الشهر المالي الجديد يبدأ غدًا.' : `حتى ${arabicDate(toDate(period.end))}.`}
              {r.left > 0 && days > 1 && ` أي نحو ${rial(perDay(r.left, today, period))} لليوم.`}
            </p>
            {r.left < 0 && <p className="mt-2">راجع التزاماتك، أو صحّح الرقم إن كان معك غير ذلك.</p>}
          </>
        ) : (
          <>
            <h2 className="opacity-80">صرفت هذا الشهر</h2>
            <p className="font-display text-4xl leading-normal">{r.spent ? rial(r.spent) : 'لا شيء بعد'}</p>
            <p>أضف راتبك والتزاماتك مرة واحدة، فيظهر لك المتبقي.</p>
            <a href="#/money/fixed" className="inline-flex min-h-11 items-center underline underline-offset-4">أضف الراتب والالتزامات</a>
          </>
        )}
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl">سجّل مصروفًا</h2>
        <Amount value={v.amount} onChange={(amount) => draft.change({ amount })} />
        <PickOne legend="على ماذا؟" options={CATEGORIES} value={v.category as (typeof CATEGORIES)[number][0] | null} onChange={(category) => draft.change({ category })} />
        <TextInput label="ملاحظة، إن أردت" value={v.note} max={LIMITS.money} onChange={(note) => draft.change({ note })} />
        <div className="mt-5"><Button onClick={() => void add()}>احفظ المصروف</Button></div>
      </section>

      {recent.length > 0 && (
        <section className="mt-9">
          <h2 className="font-display text-2xl">اليوم</h2>
          <Entries list={recent} />
        </section>
      )}

      <ul className="mt-9 divide-y divide-line border-y border-line">
        <RowLink to="money/month" title="ملخّص الشهر" detail="أين ذهب مالك" />
        <RowLink to="money/fixed" title="الراتب والالتزامات" detail="ما يتكرّر كل شهر" />
        <RowLink to="money/goals" title="الديون والادخار" />
        <RowLink to="money/entry/new" title="سجّل دخلًا أو مصروفًا سابقًا" detail="مكافأة أو هدية، أو يوم مضى" />
      </ul>
      <Correct today={today} left={r.left} />
    </Page>
  );
}

function Entries({ list }: { list: (Tables['money_entries'] & { id: string })[] }) {
  return (
    <ul className={LIST}>
      {list.map((e) => (
        <li key={e.id}>
          <a href={`#/money/entry/${e.id}`} className="flex min-h-14 items-center justify-between gap-4 py-2">
            <span className="min-w-0 break-words">
              {categoryName(e.category)}
              {e.note && <span className="block text-soft">{e.note}</span>}
            </span>
            <span className="shrink-0 font-semibold">{e.kind === 'in' ? 'دخل ' : ''}{money(e.amount)}<span className="sr-only"> ريال، عدّل</span></span>
          </a>
        </li>
      ))}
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

export function EntryPage({ id, today }: { id: string; today: string }) {
  const store = useStore();
  const saved = store.get('money_entries', id);
  const fresh = id === 'new';
  const draft = useDraft(`money-${id}`, {
    kind: saved?.kind ?? 'out', amount: saved ? plain(saved.amount) : '', category: (saved?.category ?? null) as Category | null, note: saved?.note ?? '', day: saved?.day ?? today,
  });
  const v = draft.value;
  const adjust = saved?.category === 'adjust';
  const save = async () => {
    const amount = parseAmount(v.amount);
    if (!amount) return say(BAD);
    if (!isDayKey(v.day) || v.day > today) return say('اختر يومًا مضى أو اليوم');
    const category = adjust ? 'adjust' : v.kind === 'in' ? 'income' : v.category && v.category !== 'income' ? v.category : 'other';
    saySaved(await store.put('money_entries', fresh ? newId() : id, { day: v.day, kind: v.kind, amount, category, note: v.note.trim() || null }));
    draft.done();
    go('money');
  };
  if (!fresh && !saved) return <Page title="غير موجود" back="money"><p className="mt-3">حُذف هذا التسجيل.</p></Page>;
  return (
    <Page title={fresh ? 'تسجيل جديد' : adjust ? 'تصحيح المتبقي' : 'عدّل التسجيل'} back="money">
      {!adjust && <PickOne legend="النوع" options={[['out', 'مصروف'], ['in', 'دخل']] as const} value={v.kind} onChange={(kind) => draft.change({ kind: kind ?? v.kind })} />}
      <Amount value={v.amount} onChange={(amount) => draft.change({ amount })} />
      {v.kind === 'out' && !adjust && (
        <PickOne legend="على ماذا؟" options={CATEGORIES} value={v.category as (typeof CATEGORIES)[number][0] | null} onChange={(category) => draft.change({ category })} />
      )}
      <TextInput label="اليوم" type="date" value={v.day} onChange={(day) => draft.change({ day })} />
      <TextInput label="ملاحظة، إن أردت" value={v.note} max={LIMITS.money} onChange={(note) => draft.change({ note })} />
      <div className="mt-8 flex flex-col items-center gap-3">
        <Button onClick={() => void save()}>احفظ</Button>
        {!fresh && <ConfirmButton label="احذف" confirm="يُحذف ولا يمكن استرجاعه. هل تريد ذلك؟" onConfirm={() => void store.remove('money_entries', id).then(() => { draft.done(); go('money'); })} />}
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
    if (edit.id) await end(edit.id);
    saySaved(await store.put('money_fixed', newId(), { title: edit.title.trim(), kind: edit.kind, amount, from: period.start, until: null }));
    setEdit(fresh);
  };
  const savePayday = async () => {
    const n = Number(day.replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))));
    if (!Number.isInteger(n) || n < 1 || n > 31) return say('اكتب رقمًا من ١ إلى ٣١');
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
                  <button type="button" onClick={() => setEdit({ id: f.id, kind: f.kind, title: f.title, amount: plain(f.amount) })} className="min-h-11 px-2 text-soft underline underline-offset-4">عدّل<span className="sr-only"> {f.title}</span></button>
                  <button type="button" onClick={() => void end(f.id).then(saySaved)} className="min-h-11 px-2 text-soft underline underline-offset-4">أوقف<span className="sr-only"> {f.title}</span></button>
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
        <TextInput label="يوم نزول الراتب من الشهر" value={day} max={2} decimal onChange={setDay} hint={`شهرك المالي الآن من ${arabicDate(toDate(period.start))} إلى ${arabicDate(toDate(addDays(period.end, -1)))}.`} />
        <div className="mt-3"><Button kind="plain" onClick={() => void savePayday()}>احفظ اليوم</Button></div>
      </section>
    </Page>
  );
}

const paidOf = (s: Store, id: string) => s.list('money_moves').filter((m) => m.goal_id === id).reduce((n, m) => n + m.amount, 0);

function Bar({ part }: { part: number }) {
  return (
    <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-line">
      <span className="block h-full rounded-full bg-(--ridge-mid)" style={{ width: `${Math.min(100, Math.max(0, part * 100))}%` }} />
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
    saySaved(await store.put('money_goals', newId(), { kind: v.kind, title: v.title.trim(), total }));
    set({ ...v, title: '', total: '' });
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
    saySaved(await store.put('money_moves', newId(), { goal_id: id, kind: goal.kind, day: today, amount: sign * n, counted }));
    setAmount('');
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
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {moves.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 py-2">
              <span>{m.amount < 0 ? 'سحب ' : ''}{rial(m.amount)}<span className="block text-soft">{arabicDate(toDate(m.day))}</span></span>
              <button type="button" onClick={() => void store.remove('money_moves', m.id)} className="min-h-11 px-2 text-soft underline underline-offset-4">احذف<span className="sr-only"> {money(m.amount)}</span></button>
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
  const cats = [...r.byCategory].sort((a, b) => b[1] - a[1]);
  const top = cats[0]?.[1] ?? 1;
  const list = store.list('money_entries').filter((e) => inPeriod(e.day, p)).sort((a, b) => (a.day < b.day ? 1 : -1));
  const days = [...new Set(list.map((e) => e.day))];
  const nav = 'inline-flex min-h-11 items-center text-soft underline underline-offset-4';
  const diff = r.spent - old.spent;
  const saved = -books.moves.filter((m) => inPeriod(m.day, p) && m.kind === 'save').reduce((s, m) => s + effect(m), 0);
  const debts = books.moves.filter((m) => inPeriod(m.day, p) && m.kind !== 'save').reduce((s, m) => s + effect(m), 0);
  const lines: [string, number][] = [['الدخل', r.income], ['الالتزامات', -r.commitments], ['المصروفات', -r.spent], ['الديون', debts], ['الادخار', -saved], ['تصحيح', r.adjust]];
  return (
    <Page title="ملخّص الشهر" back="money">
      <p className="text-soft">من {arabicDate(toDate(p.start))} إلى {arabicDate(toDate(addDays(p.end, -1)))}</p>
      <nav aria-label="الأشهر" className="flex justify-between">
        <a href={`#/money/month/${previous(p, payday).start}`} className={nav}>الشهر السابق</a>
        {p.end <= today && <a href={`#/money/month/${p.end}`} className={nav}>الشهر التالي</a>}
      </nav>

      <dl className="mt-3 divide-y divide-line border-y border-line">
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
                {diff === 0 ? 'مثل' : `${diff > 0 ? 'أكثر بـ' : 'أقل بـ'} ${rial(diff)} من`} {old.partial ? 'الأيام نفسها من الشهر السابق' : 'الشهر السابق'}.
              </p>
            )}
            <ul className="mt-3 space-y-4">
              {cats.map(([c, n]) => (
                <li key={c}>
                  <span className="flex justify-between gap-3"><span>{categoryName(c)}</span><span className="font-semibold">{money(n)}</span></span>
                  <Bar part={n / top} />
                  {old.known && <span className="text-sm text-soft">قبله: {money(old.byCategory.get(c) ?? 0)}</span>}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {days.map((d) => (
        <section key={d} className="mt-7">
          <h2 className="font-semibold">{arabicDate(toDate(d))}</h2>
          <Entries list={list.filter((e) => e.day === d)} />
        </section>
      ))}
    </Page>
  );
}
