import { useEffect, useMemo, useRef, useState } from 'react';
import { say, saySaved, useDraft, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { Model, Thumb } from '../components/Model.tsx';
import { Button, ButtonLink, ConfirmButton, Page, PickOne, RowLink, TextInput } from '../components/ui.tsx';
import { ACTIVITIES, CARE, MOVE_KINDS, moveOf, MOVES, SESSIONS, type Move, type Session } from '../content/moves.ts';
import { WEEKDAYS } from '../content/week.ts';
import { MOVE_ID, newId } from '../data/ids.ts';
import { LIMITS } from '../data/schema.ts';
import type { Store } from '../data/store.ts';
import { digits, isDayKey, toDate, weekday } from '../lib/days.ts';
import { forDays, forMinutes, minutesName, minutesOf, moveWeek, segmentAt, segmentsOf, totalOf } from '../lib/moves.ts';
import { arabicDate } from '../lib/scene.ts';

const LIST = 'mt-3 divide-y divide-line border-y border-line';
const LINK = 'min-h-11 px-2 text-soft underline underline-offset-4';
const length = (s: Session) => minutesName(minutesOf(totalOf(segmentsOf(s))));
const own = (store: Store): Session[] =>
  store.list('move_sessions').map((s) => ({ ...s, about: 'من إعدادك', moves: s.moves.filter(moveOf) })).filter((s) => s.moves.length);
const find = (store: Store, id: string) => SESSIONS.find((s) => s.id === id) ?? own(store).find((s) => s.id === id);

export function Moves({ today }: { today: string }) {
  const store = useStore();
  const log = store.list('move_log').sort((a, b) => (a.day < b.day ? 1 : -1));
  const goal = store.get('move_setup', MOVE_ID)?.days ?? null;
  const week = moveWeek(log, today);
  const [all, setAll] = useState(false);
  const card = (s: Session) => (
    <li key={s.id}>
      <a href={`#/move/s/${s.id}`} className="flex min-h-24 items-center gap-4 rounded-3xl bg-line p-3 transition-transform active:scale-[0.98]">
        <Thumb move={moveOf(s.moves[1] ?? s.moves[0]!)!} className="size-20 shrink-0" />
        <span className="min-w-0">
          <span className="block text-lg leading-snug font-semibold break-words">{s.title}</span>
          <span className="block">{s.about}</span>
          <span className="block">{length(s)}</span>
        </span>
      </a>
    </li>
  );
  return (
    <Page title="تماريني" back="today">
      <section className="mt-3">
        <h2 className="text-lg font-semibold">هذا الأسبوع</h2>
        <p>{week.active ? `تحرّكت ${forDays(week.active)}${goal ? ` من ${digits(goal)}` : ''}، ${forMinutes(week.minutes)}.` : 'لم تسجّل حركة بعد، وخمس دقائق تكفي للبداية.'}</p>
        <div aria-hidden="true" className="mt-3 grid grid-cols-7 text-center text-sm">
          {week.days.map((d) => (
            <span key={d.day} className={d.day === today ? 'font-semibold' : 'text-soft'}>
              <span className={`mx-auto mb-1 grid size-9 place-items-center rounded-full border-2 ${d.minutes ? 'border-ink bg-ink text-surface' : 'border-line'}`}>{d.minutes ? digits(d.minutes) : ''}</span>
              {WEEKDAYS[weekday(d.day)]!.replace(/^ال/, '').slice(0, 2)}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-2xl">ابدأ جلسة</h2>
        <ul className="mt-3 grid gap-3">{[...SESSIONS, ...own(store)].map(card)}</ul>
      </section>
      <ul className={`${LIST} mt-6`}>
        <RowLink to="move/all" title="كل التمارين" detail="مجسّم متحرّك لكل تمرين" />
        <RowLink to="move/edit/new" title="ركّب جلستك" detail="اختر التمارين والمدة" />
        <RowLink to="move/log/new" title="سجّل نشاطًا آخر" detail="مشي أو نادٍ أو كرة أو غيرها" />
      </ul>

      <PickOne
        legend="كم يومًا تريد أن تتحرّك في الأسبوع؟" hint="اختر ما تقدر عليه فعلًا، ويمكنك تغييره." value={goal}
        options={[2, 3, 4, 5, 6, 7].map((n) => [n, digits(n)] as const)}
        onChange={(days) => void (days ? store.put('move_setup', MOVE_ID, { days }) : store.remove('move_setup', MOVE_ID)).then(saySaved)}
      />

      {log.length > 0 && (
        <section className="mt-9">
          <h2 className="font-display text-2xl">ما سجّلته</h2>
          <ul className={LIST}>
            {(all ? log : log.slice(0, 7)).map((e) => (
              <RowLink key={e.id} to={`move/log/${e.id}`} title={e.title} detail={`${arabicDate(toDate(e.day))}، ${minutesName(e.minutes)}`} />
            ))}
          </ul>
          {!all && log.length > 7 && <button type="button" onClick={() => setAll(true)} className={LINK}>أظهر الأقدم</button>}
        </section>
      )}
      <p className="mt-8 text-soft">{CARE}</p>
    </Page>
  );
}

const Missing = () => <Page title="غير موجود" back="move"><p className="mt-3">حُذف هذا التسجيل أو هذه الجلسة.</p></Page>;

const MoveRow = ({ move }: { move: Move }) => (
  <a href={`#/move/m/${move.id}`} className="flex items-center gap-4 py-3">
    <Thumb move={move} className="size-24 shrink-0 rounded-2xl bg-line p-1" />
    <span className="min-w-0">
      <span className="block font-semibold">{move.name}</span>
      <span className="block text-soft">{move.how}</span>
    </span>
  </a>
);

/** كل التمارين، مرتّبة بنوعها. */
export function AllMoves() {
  return (
    <Page title="كل التمارين" back="move">
      <p className="text-soft">{digits(MOVES.length)} تمرينًا. اضغط أيّها لتراه من كل الجهات.</p>
      {MOVE_KINDS.map(([kind, name]) => (
        <section key={kind} className="mt-7">
          <h2 className="font-display text-2xl">{name}</h2>
          <ul className={LIST}>{MOVES.filter((m) => m.kind === kind).map((m) => <li key={m.id}><MoveRow move={m} /></li>)}</ul>
        </section>
      ))}
      <p className="mt-8 text-soft">المجسّمات من <bdi>TalktoFit 3D Exercises</bdi>، برخصة <bdi>MIT</bdi>.</p>
    </Page>
  );
}
export function MovePage({ id }: { id: string }) {
  const move = moveOf(id);
  if (!move) return <Missing />;
  return (
    <Page title={move.name} back="move/all">
      <Model move={move} className="mt-3 h-[min(26rem,52dvh)] rounded-3xl bg-line" />
      <p className="mt-2 text-center text-sm text-soft">اسحب لتلفّه، واضغطه ليقف.</p>
      <p className="mt-4 text-lg">{move.how}</p>
      <p className="mt-6 text-soft">{CARE}</p>
    </Page>
  );
}

export function SessionPage({ id }: { id: string }) {
  const store = useStore();
  const s = find(store, id);
  if (!s) return <Missing />;
  return (
    <Page title={s.title} back="move">
      <p className="text-soft">{length(s)}. كل تمرين {digits(s.work)} ثانية، ثم راحة {digits(s.rest)}{s.rounds > 1 && `، وتُعاد الجولة ${s.rounds === 2 ? 'مرتين' : `${digits(s.rounds)} مرات`}`}.</p>
      <div className="mt-5"><ButtonLink to={`move/play/${id}`}>ابدأ</ButtonLink></div>
      <ol className={`${LIST} mt-6`}>
        {s.moves.map((m, i) => {
          const move = moveOf(m)!;
          return (
            <li key={i}><MoveRow move={move} /></li>
          );
        })}
      </ol>
      <p className="mt-6 text-soft">{CARE}</p>
      {!SESSIONS.some((x) => x.id === id) && <div className="mt-5 text-center"><ButtonLink kind="quiet" to={`move/edit/${id}`}>عدّل الجلسة</ButtonLink></div>}
    </Page>
  );
}

const SOUND = 'nafs.beep';
/** نغمة قصيرة يصنعها الجهاز، بلا ملف. */
function useBeep() {
  const ctx = useRef<AudioContext | null>(null);
  const [on, setOn] = useState(() => localStorage.getItem(SOUND) !== 'off');
  useEffect(() => () => void ctx.current?.close(), []);
  return {
    on,
    toggle() {
      localStorage.setItem(SOUND, on ? 'off' : 'on');
      setOn(!on);
    },
    /** Safari لا يسمح بالصوت إلا بعد ضغطة. */
    wake() {
      if (typeof AudioContext === 'undefined') return;
      ctx.current ??= new AudioContext();
      void ctx.current.resume();
    },
    play(high: boolean) {
      const c = ctx.current;
      if (!on || c?.state !== 'running') return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.frequency.value = high ? 880 : 520;
      g.gain.setValueAtTime(0.15, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.3);
      o.connect(g).connect(c.destination);
      o.start();
      o.stop(c.currentTime + 0.3);
    },
  };
}

export function Player({ id, today }: { id: string; today: string }) {
  const store = useStore();
  const [s] = useState(() => find(store, id));
  const segs = useMemo(() => (s ? segmentsOf(s) : []), [s]);
  /** at: الثواني حتى آخر توقّف. since: لحظة آخر تشغيل. */
  const [clock, setClock] = useState<{ at: number; since: number | null }>({ at: 0, since: null });
  const [now, setNow] = useState(0);
  const [moved, setMoved] = useState(0);
  const [ended, setEnded] = useState(false);
  const beep = useBeep();
  const running = clock.since !== null;
  const seconds = clock.at + (clock.since === null ? 0 : Math.max(0, now - clock.since) / 1000);
  const seg = segmentAt(segs, seconds);
  const over = ended || !seg;
  const index = seg ? segs.indexOf(seg) : segs.length;

  const pause = () => setClock((c) => (c.since === null ? c : { at: c.at + (performance.now() - c.since) / 1000, since: null }));
  const play = () => {
    beep.wake();
    setNow(performance.now());
    setClock((c) => ({ ...c, since: performance.now() }));
  };
  const jump = (at: number) => {
    setNow(performance.now());
    setClock((c) => ({ at, since: c.since === null ? null : performance.now() }));
  };

  useEffect(() => {
    if (!running || over) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const t = performance.now();
      const step = (t - last) / 1000;
      // ما قفز فوقه لا يُحسب حركة
      setMoved((m) => m + step);
      last = t;
      setNow(t);
    }, 200);
    const hide = () => document.hidden && pause();
    document.addEventListener('visibilitychange', hide);
    // الشاشة لا تنطفئ أثناء التمرين
    let lock: WakeLockSentinel | undefined;
    let left = false;
    void navigator.wakeLock?.request('screen').then((l) => (left ? void l.release() : (lock = l))).catch(() => {});
    return () => {
      left = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hide);
      void lock?.release().catch(() => {});
    };
  }, [running, over]);

  useEffect(() => {
    if (running) beep.play(!seg || seg.kind === 'work');
    // النغمة عند تغيّر المقطع وحده
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!s) return <Missing />;
  if (over) {
    const minutes = minutesOf(moved);
    const save = async () => {
      saySaved(await store.put('move_log', newId(), { day: today, title: s.title, minutes, note: null }));
      go('move');
    };
    return (
      <Page title={ended ? 'يكفي لليوم' : 'أتممت الجلسة'}>
        <p className="mt-3 text-lg">{moved < 20 ? 'لم تبدأ بعد، ولا بأس.' : `تحرّكت ${forMinutes(minutes)}. اشرب ماء وخذ نفسًا هادئًا.`}</p>
        <div className="mt-8 flex flex-col items-center gap-3">
          {moved >= 20 && <Button onClick={() => void save()}>سجّلها</Button>}
          <ButtonLink kind="quiet" to="move">ارجع دون تسجيل</ButtonLink>
        </div>
      </Page>
    );
  }
  const move = moveOf(seg.move)!;
  const left = Math.ceil(seg.end - seconds);
  const started = running || seconds > 0;
  const works = segs.filter((x) => x.kind === 'work');
  const nth = works.findIndex((x) => x.end >= seg.end) + 1;
  const title = seg.kind === 'work' ? move.name : seg.kind === 'ready' ? 'استعدّ' : 'راحة';
  const prev = [...segs].reverse().find((x) => x.kind === 'work' && x.end <= seg.start);
  return (
    <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-surface pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-6 pt-4 pb-6 text-center">
        <div className="flex min-h-11 items-center justify-between">
          <span className="text-soft">{digits(nth)} من {digits(works.length)}</span>
          <button type="button" aria-pressed={beep.on} onClick={beep.toggle} className={LINK}>{beep.on ? 'الصوت يعمل' : 'الصوت مغلق'}</button>
          <button type="button" onClick={() => (pause(), setEnded(true))} className={LINK}>أنهِ</button>
        </div>
        <div aria-hidden="true" className="mt-1 h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-ink" style={{ width: `${(seconds / totalOf(segs)) * 100}%` }} /></div>
        <Model move={move} moving={running || !started} className="mt-2 h-[min(24rem,36dvh)]" />
        <div aria-live="polite">
          <h1 className="text-3xl leading-snug font-bold">{title}</h1>
          <p className="mt-1 text-soft">{seg.kind === 'work' ? move.how : `التالي: ${move.name}`}</p>
        </div>
        <p role="timer" aria-label={`بقي ${digits(left)} ثانية`} className="my-1 text-6xl leading-none font-bold tabular-nums">{left}</p>
        <div className="mt-auto flex flex-col items-center gap-2 pt-2">
          <Button onClick={running ? pause : play}>{running ? 'أوقف مؤقتًا' : started ? 'أكمل' : 'ابدأ'}</Button>
          <div className="flex gap-4">
            <button type="button" disabled={!prev} onClick={() => prev && jump(prev.start)} className={`${LINK} disabled:opacity-40`}>السابق</button>
            <button type="button" onClick={() => jump(seg.end)} className={LINK}>{seg.kind === 'work' ? 'تخطَّ التمرين' : 'ابدأه الآن'}</button>
          </div>
        </div>
      </div>
    </main>
  );
}

export function SessionEdit({ id }: { id: string }) {
  const store = useStore();
  const saved = store.get('move_sessions', id);
  const fresh = id === 'new';
  const draft = useDraft(`move-${id}`, saved ? { ...saved } : { title: '', moves: [] as string[], work: 30, rest: 15, rounds: 2 });
  const v = draft.value;
  if (!fresh && !saved) return <Missing />;
  const save = async () => {
    const title = v.title.trim();
    if (!title) return say('اكتب اسم الجلسة أولًا');
    if (!v.moves.length) return say('اختر تمرينًا واحدًا على الأقل');
    const row = fresh ? newId() : id;
    saySaved(await store.put('move_sessions', row, { title, moves: v.moves, work: v.work, rest: v.rest, rounds: v.rounds }));
    draft.done();
    go(`move/s/${row}`);
  };
  const numbers = (list: number[]) => list.map((n) => [n, digits(n)] as const);
  return (
    <Page title={fresh ? 'ركّب جلستك' : 'عدّل الجلسة'} back={fresh ? 'move' : `move/s/${id}`}>
      <TextInput label="الاسم" value={v.title} max={LIMITS.activity} onChange={(title) => draft.change({ title })} />
      {MOVE_KINDS.map(([kind, name]) => (
        <div key={kind} role="group" aria-label={name} className="mt-7">
          <h2 className="text-lg font-semibold">{name}</h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {MOVES.filter((m) => m.kind === kind).map((m) => {
              const at = v.moves.indexOf(m.id);
              return (
                <button
                  key={m.id} type="button" aria-label={m.name} aria-pressed={at >= 0}
                  onClick={() => draft.change({ moves: at >= 0 ? v.moves.filter((x) => x !== m.id) : [...v.moves, m.id] })}
                  className="relative rounded-2xl border-2 border-line p-2 text-center aria-pressed:border-ink aria-pressed:bg-line aria-pressed:font-semibold"
                >
                  <Thumb move={m} className="mx-auto size-20" />
                  {m.name}
                  {at >= 0 && <span aria-hidden="true" className="absolute start-2 top-2 grid size-7 place-items-center rounded-full bg-ink text-sm text-surface">{digits(at + 1)}</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <p className="mt-3 text-soft">الرقم على التمرين هو ترتيبه في الجلسة.</p>
      <PickOne legend="مدة التمرين بالثواني" options={numbers([20, 30, 40, 45, 60])} value={v.work} onChange={(n) => draft.change({ work: n ?? v.work })} />
      <PickOne legend="الراحة بالثواني" options={numbers([10, 15, 20, 30, 45])} value={v.rest} onChange={(n) => draft.change({ rest: n ?? v.rest })} />
      <PickOne legend="عدد الجولات" options={numbers([1, 2, 3, 4, 5])} value={v.rounds} onChange={(n) => draft.change({ rounds: n ?? v.rounds })} />
      {v.moves.length > 0 && <p className="mt-6 font-semibold">المدة كلها: {length({ ...v, id, about: '' })}</p>}
      <div className="mt-6 flex flex-col items-center gap-3">
        <Button onClick={() => void save()}>احفظ</Button>
        {!fresh && <ConfirmButton label="احذف الجلسة" confirm="تُحذف الجلسة، ويبقى ما سجّلته منها. هل تريد ذلك؟" onConfirm={() => void store.remove('move_sessions', id).then(() => { draft.done(); go('move'); })} />}
      </div>
    </Page>
  );
}

export function MoveLog({ id, today }: { id: string; today: string }) {
  const store = useStore();
  const saved = store.get('move_log', id);
  const fresh = id === 'new';
  const draft = useDraft(`move-log-${id}`, { title: saved?.title ?? '', minutes: saved ? digits(saved.minutes) : '', day: saved?.day ?? today, note: saved?.note ?? '' });
  const v = draft.value;
  if (!fresh && !saved) return <Missing />;
  const save = async () => {
    const minutes = Number(v.minutes.replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).trim());
    if (!v.title.trim()) return say('اكتب النشاط أولًا');
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) return say('اكتب الدقائق رقمًا من ١ إلى ٦٠٠');
    if (!isDayKey(v.day) || v.day > today) return say('اختر يومًا مضى أو اليوم');
    saySaved(await store.put('move_log', fresh ? newId() : id, { day: v.day, title: v.title.trim(), minutes, note: v.note.trim() || null }));
    draft.done();
    go('move');
  };
  return (
    <Page title={fresh ? 'سجّل نشاطًا' : 'عدّل التسجيل'} back="move">
      <PickOne legend="ماذا فعلت؟" options={ACTIVITIES.map((a) => [a, a] as const)} value={v.title as (typeof ACTIVITIES)[number]} onChange={(title) => draft.change({ title: title ?? '' })} />
      <TextInput label="أو اكتبه بنفسك" value={v.title} max={LIMITS.activity} onChange={(title) => draft.change({ title })} />
      <TextInput label="كم دقيقة؟" value={v.minutes} max={3} decimal onChange={(minutes) => draft.change({ minutes })} />
      <TextInput label="اليوم" type="date" value={v.day} onChange={(day) => draft.change({ day })} />
      <TextInput label="ملاحظة لك (اختياري)" value={v.note} max={LIMITS.reason} onChange={(note) => draft.change({ note })} />
      <div className="mt-8 flex flex-col items-center gap-3">
        <Button onClick={() => void save()}>احفظ</Button>
        {!fresh && <ConfirmButton label="احذف" confirm="يُحذف ولا يمكن استرجاعه. هل تريد ذلك؟" onConfirm={() => void store.remove('move_log', id).then(() => { draft.done(); go('move'); })} />}
      </div>
    </Page>
  );
}
