/**
 * المساعدة الفورية. لا تحتاج إلى إنترنت ولا خادم ولا ذكاء اصطناعي، ولا تسأل قبل أن تساعد.
 * كل خطوة يمكن تخطّيها، ولا يُسجَّل شيء إلا بموافقة في آخرها.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { saySaved, useGate, useSettings, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { Breath } from '../components/Breath.tsx';
import { ReminderText } from '../components/ReminderText.tsx';
import { ACTIVITIES, FEELINGS, SENSES, SITUATIONS, situationOf, TOOL_LABELS, WAVE } from '../content/help.ts';
import { duasIn } from '../content/adhkar.ts';
import { visibleReminders } from '../content/library.ts';
import { DhikrText } from '../components/DhikrText.tsx';
import { newId, REASON_ID } from '../data/ids.ts';
import type { Situation, Tables, Tool } from '../data/schema.ts';
import { loadContact } from '../lib/contact.ts';
import { digits } from '../lib/days.ts';
import { clock, loadTimer, saveTimer, type HelpTimer } from '../lib/timer.ts';
import { Danger } from './Support.tsx';

type Step = 'stop' | 'move' | 'what' | 'feeling' | 'hub' | 'close' | 'end' | 'danger' | Tool;
type Outcome = NonNullable<Tables['help_sessions']['outcome']>;

export function Help({ now, today }: { now: Date; today: string }) {
  const store = useStore();
  const [settings] = useSettings();
  // قبل إدخال الرمز لا تظهر كلماته الخاصة
  const unlocked = useGate() === 'open';
  const [timer, setTimer] = useState<HelpTimer>(() => loadTimer() ?? { startedAt: Date.now(), until: Date.now() + settings.delay_minutes * 60_000 });
  // عاد إلى جلسة قائمة: يصل إلى الأدوات مباشرة
  const [step, setStep] = useState<Step>(() => (loadTimer() ? 'hub' : 'stop'));
  const [situation, setSituation] = useState<Situation | null>(null);
  const [feeling, setFeeling] = useState<string | null>(null);
  const [used, setUsed] = useState<Tool[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);

  useEffect(() => saveTimer(timer), [timer]);

  const extend = (minutes: number) => setTimer((t) => ({ ...t, until: Math.max(t.until, Date.now()) + minutes * 60_000 }));
  const open = (tool: Tool) => {
    setUsed((u) => (u.includes(tool) ? u : [...u, tool]));
    setStep(tool);
  };
  const leave = () => {
    saveTimer(null);
    go('today');
  };
  const record = async () => {
    const minutes = Math.min(600, Math.round((Date.now() - timer.startedAt) / 60_000));
    saySaved(await store.put('help_sessions', newId(), { day: today, situation, tools: used, minutes, outcome }));
    leave();
  };

  const back = <Quiet onClick={() => setStep('hub')}>رجوع إلى الخيارات</Quiet>;
  const isTool = step in TOOL_LABELS;

  return (
    <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-linear-to-b from-sky to-horizon pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-6 pt-4 pb-8" aria-live="off">
        <div className="flex min-h-11 items-center justify-between">
          {(isTool || step === 'hub') ? <Countdown timer={timer} small={isTool} /> : <span />}
          <button type="button" onClick={leave} className="min-h-11 px-2 text-soft underline underline-offset-4">أغلق</button>
        </div>

        {step === 'stop' && (
          <Stage key="stop" title="أنت هنا، وهذه خطوة">
            <Lead>أغلق الآن الصفحة أو التطبيق الذي أمامك، وتوقّف عن البحث. لا تحتاج إلى قرار أكبر من هذا.</Lead>
            {unlocked && <MyPlan />}
            <Actions>
              <Big onClick={() => setStep('move')}>أغلقته</Big>
              <Quiet onClick={() => setStep('hub')}>خذني إلى الأدوات مباشرة</Quiet>
            </Actions>
          </Stage>
        )}

        {step === 'move' && (
          <Stage key="move" title="غيّر مكانك">
            <Lead>قم من حيث أنت. اذهب إلى غرفة فيها ضوء أو ناس، وضع الهاتف على طاولة بحيث ترى هذه الشاشة ولا تحمله.</Lead>
            <Lead>وأجّل أي قرار {settings.delay_minutes === 10 ? 'عشر دقائق' : `${digits(settings.delay_minutes)} دقيقة`}. بدأ العدّ.</Lead>
            <Actions>
              <Big onClick={() => setStep('what')}>غيّرت مكاني</Big>
              <Quiet onClick={() => setStep('what')}>لا أستطيع الآن</Quiet>
            </Actions>
          </Stage>
        )}

        {step === 'what' && (
          <Stage key="what" title="ما الأقرب إليك الآن؟">
            <div className="mt-6 flex flex-col gap-3">
              {SITUATIONS.map((s) => (
                <Option key={s.id} onClick={() => { setSituation(s.id); setStep(s.id === 'stress' ? 'feeling' : 'hub'); }}>{s.label}</Option>
              ))}
            </div>
            <Actions><Quiet onClick={() => setStep('hub')}>أتخطّى السؤال</Quiet></Actions>
          </Stage>
        )}

        {step === 'feeling' && (
          <Stage key="feeling" title="كيف تصف شعورك؟">
            <div className="mt-6 flex flex-wrap gap-3">
              {FEELINGS.map((f) => (
                <Option key={f.id} onClick={() => { setFeeling(f.id); setStep('hub'); }}>{f.label}</Option>
              ))}
            </div>
            <Actions><Quiet onClick={() => setStep('hub')}>أتخطّى السؤال</Quiet></Actions>
          </Stage>
        )}

        {step === 'hub' && (
          <Hub
            key="hub" timer={timer} now={now} situation={situation} feeling={feeling} tools={settings.help_tools}
            remindersOn={settings.reminders_on} onExtend={() => extend(5)} onTool={open} onClose={() => setStep('close')} onDanger={() => setStep('danger')}
          />
        )}

        {step === 'breath' && (
          <Stage key="breath" title="دقيقة تنفّس">
            <div className="mt-8"><Breath size="size-60" autoStart /></div>
            <Actions>{back}</Actions>
          </Stage>
        )}
        {step === 'senses' && <Steps key="senses" title="ما حولك الآن" items={SENSES.map((text) => ({ text }))} back={back} onDone={() => setStep('hub')} />}
        {step === 'wave' && <Steps key="wave" title="ركوب الموجة" items={WAVE} back={back} onDone={() => setStep('hub')} />}
        {step === 'activity' && (
          <Stage key="activity" title="اختر شيئًا واحدًا وافعله">
            <Lead>اترك الهاتف حيث هو، وارجع إليه إن احتجت. العدّ مستمر.</Lead>
            <ul className="mt-5 space-y-2 text-lg">{ACTIVITIES.map((a) => <li key={a} className="border-b border-ink/15 pb-2">{a}</li>)}</ul>
            {unlocked && <a href="#/move/play/five" className="mt-4 inline-flex min-h-11 items-center text-lg underline underline-offset-4">تحرّك معي خمس دقائق</a>}
            <Actions><Big onClick={() => setStep('hub')}>رجعت</Big></Actions>
          </Stage>
        )}
        {step === 'contact' && <ContactTool key="contact" back={back} />}
        {step === 'reminder' && <ReminderTool key="reminder" topics={situationOf(situation)?.topics} hidden={settings.hidden_reminders} back={back} />}

        {step === 'close' && (
          <Stage key="close" title="كيف شدّة الرغبة الآن؟">
            <div className="mt-6 flex flex-col gap-3">
              {([['lower', 'أخفّ من قبل'], ['same', 'كما هي'], ['higher', 'أشدّ']] as const).map(([id, label]) => (
                <Option key={id} onClick={() => { setOutcome(id); setStep('end'); }}>{label}</Option>
              ))}
            </div>
            <Actions><Quiet onClick={() => setStep('end')}>أتخطّى السؤال</Quiet></Actions>
          </Stage>
        )}

        {step === 'end' && (
          <Stage key="end" title={outcome === 'higher' ? 'لا بأس، ابقَ قريبًا' : outcome === 'same' ? 'بقيتَ معها ولم تتبعها' : 'أحسنت بوقوفك هنا'}>
            <Lead>
              {outcome === 'higher'
                ? 'اشتداد الرغبة لا يعني أنك أخفقت. الأهمّ الآن ألا تبقى وحدك مع الهاتف.'
                : outcome === 'same'
                  ? 'قد تحتاج إلى وقت أطول، ولا يلزم أن تختفي حتى تكمل يومك.'
                  : 'قد تعود الرغبة لاحقًا، وهذا طبيعي. تعرف الآن ما يمكنك فعله.'}
            </Lead>
            <Actions>
              {(outcome === 'higher' || outcome === 'same') && (
                <Big onClick={() => { extend(10); setStep('hub'); }}>أبقى عشر دقائق أخرى</Big>
              )}
              {outcome === 'higher' && <Option onClick={() => open('contact')}>أكلّم شخصًا</Option>}
              <Option onClick={() => void record()}>احفظ أنني استعملت المساعدة</Option>
              <Quiet onClick={leave}>أنهِ دون حفظ</Quiet>
            </Actions>
            <a href="#/lapse" onClick={() => saveTimer(null)} className="mx-auto mt-4 inline-flex min-h-11 items-center text-soft underline underline-offset-4">عدت إلى السلوك، وأريد أن أبدأ من جديد</a>
          </Stage>
        )}

        {step === 'danger' && (
          <Stage key="danger" title="سلامتك أولًا">
            <div className="mt-4"><Danger /></div>
            <Actions>{back}</Actions>
          </Stage>
        )}
      </div>
    </main>
  );
}

/** ما كتبه لنفسه وهو هادئ. */
function MyPlan() {
  const lines = useStore().list('plan');
  const reason = lines.find((l) => l.id === REASON_ID);
  const steps = lines.filter((l) => l.when);
  if (!lines.length) return null;
  return (
    <section className="mt-6 rounded-3xl bg-surface/60 p-5 text-lg">
      <h2 className="text-soft">كتبتَ لنفسك</h2>
      {reason && <p className="mt-1 break-words font-semibold">{reason.text}</p>}
      {steps.map((l) => <p key={l.id} className="mt-2 break-words">إذا {l.when}، فسوف {l.text}</p>)}
    </section>
  );
}

function Hub(p: {
  timer: HelpTimer; now: Date; situation: Situation | null; feeling: string | null; tools: Tool[]; remindersOn: boolean;
  onExtend: () => void; onTool: (t: Tool) => void; onClose: () => void; onDanger: () => void;
}) {
  const s = situationOf(p.situation);
  const f = FEELINGS.find((x) => x.id === p.feeling);
  const shown = p.tools.filter((t) => t !== 'reminder' || p.remindersOn);
  // الأداة الأنسب للشعور تأتي أولًا
  const tools = f && shown.includes(f.tool) ? [f.tool, ...shown.filter((t) => t !== f.tool)] : shown;
  return (
    <Stage title={s ? 'خذها خطوة خطوة' : 'لا تقرّر شيئًا الآن'}>
      {s ? s.lines.map((l) => <Lead key={l}>{l}</Lead>) : <Lead>وجود الرغبة لا يلزمك بشيء، وقد تتغيّر مع الوقت. اختر ما يساعدك على الانتظار.</Lead>}
      {f && <Lead>{f.advice}</Lead>}
      <ul className="mt-6 divide-y divide-ink/15 border-y border-ink/15">
        {tools.map((t) => (
          <li key={t}>
            <button type="button" onClick={() => p.onTool(t)} className="flex min-h-16 w-full flex-col justify-center py-2 text-start">
              <span className="text-lg font-semibold">{TOOL_LABELS[t].title}</span>
              <span className="text-soft">{TOOL_LABELS[t].about}</span>
            </button>
          </li>
        ))}
      </ul>
      <Actions>
        <Big onClick={p.onClose}>أكتفي الآن</Big>
        <Quiet onClick={p.onExtend}>مدّد خمس دقائق</Quiet>
        <Quiet onClick={p.onDanger}>أخشى على نفسي أو على غيري</Quiet>
      </Actions>
    </Stage>
  );
}

function Countdown({ timer, small }: { timer: HelpTimer; small: boolean }) {
  const [, redraw] = useState(0);
  useEffect(() => {
    const id = setInterval(() => redraw((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const left = timer.until - Date.now();
  const over = left <= 0;
  return (
    <p className={small ? '' : 'text-lg'}>
      {over ? 'انتهت المدة. خذ وقتك.' : <><bdi role="timer" className="text-2xl font-semibold tabular-nums">{clock(left)}</bdi> <span className="text-soft">انتظار</span></>}
    </p>
  );
}

function Steps({ title, items, back, onDone }: { title: string; items: { title?: string; text: string }[]; back: ReactNode; onDone: () => void }) {
  const [i, setI] = useState(0);
  const item = items[i]!;
  return (
    <Stage title={title}>
      <p className="mt-2 text-soft">{digits(i + 1)} من {digits(items.length)}</p>
      <div aria-live="polite" className="mt-4 min-h-40">
        {item.title && <p className="font-display text-2xl">{item.title}</p>}
        <p className="mt-2 text-xl leading-loose">{item.text}</p>
      </div>
      <Actions>
        <Big onClick={() => (i + 1 < items.length ? setI(i + 1) : onDone())}>{i + 1 < items.length ? 'التالي' : 'انتهيت'}</Big>
        {back}
      </Actions>
    </Stage>
  );
}

function ContactTool({ back }: { back: ReactNode }) {
  const contact = loadContact();
  return (
    <Stage title="كلّم شخصًا تثق به">
      <Lead>لا يلزم أن تخبره بشيء. «كيف حالك؟» تكفي، فالصوت الآخر يغيّر المكان.</Lead>
      <Actions>
        {contact ? (
          <a href={`tel:${contact.phone}`} className={BIG}>اتصل بـ {contact.name || 'الرقم المحفوظ'}</a>
        ) : (
          <Lead>لم تضف رقمًا بعد. افتح جهات الاتصال في هاتفك، أو اجلس مع من في البيت. ويمكنك إضافة رقم لاحقًا من الإعدادات.</Lead>
        )}
        {back}
      </Actions>
    </Stage>
  );
}

function ReminderTool({ topics, hidden, back }: { topics: string[] | undefined; hidden: string[]; back: ReactNode }) {
  const [list] = useState(() => visibleReminders(hidden, topics));
  const [i, setI] = useState(() => Math.floor(Math.random() * Math.max(1, list.length)));
  const item = list[i % Math.max(1, list.length)];
  const duas = duasIn('patience');
  const [dua, setDua] = useState<number | null>(null);
  if (dua !== null)
    return (
      <Stage key="dua" title="ادعُ الله">
        <div aria-live="polite" className="mt-6"><DhikrText item={duas[dua % duas.length]!} /></div>
        <Actions>
          <Big onClick={() => setDua(dua + 1)}>دعاء آخر</Big>
          {back}
        </Actions>
      </Stage>
    );
  return (
    <Stage title="تذكير">
      <div aria-live="polite" className="mt-6">{item ? <ReminderText item={item} /> : <Lead>أخفيت كل التذكيرات. يمكنك إظهارها من الإعدادات.</Lead>}</div>
      <Actions>
        {list.length > 1 && <Big onClick={() => setI(i + 1)}>تذكير آخر</Big>}
        <Option onClick={() => setDua(0)}>أريد دعاءً للصبر</Option>
        {back}
      </Actions>
    </Stage>
  );
}

/** ينقل التركيز إلى العنوان عند كل خطوة، فيقرؤها قارئ الشاشة. */
function Stage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-1 flex-col pt-4">
      <h1 tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })} className="font-display text-3xl leading-relaxed outline-none">{title}</h1>
      {children}
    </section>
  );
}
const Lead = ({ children }: { children: ReactNode }) => <p className="mt-3 text-lg leading-loose">{children}</p>;
const Actions = ({ children }: { children: ReactNode }) => <div className="mt-auto flex flex-col items-center gap-3 pt-8">{children}</div>;
const BIG = 'flex min-h-16 w-full items-center justify-center rounded-full bg-ridge px-6 text-xl font-semibold text-on-ridge transition-transform active:scale-[0.98]';
const Big = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => <button type="button" onClick={onClick} className={BIG}>{children}</button>;
const Quiet = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="min-h-11 px-3 text-ink underline decoration-1 underline-offset-4">{children}</button>
);
const Option = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button type="button" onClick={onClick} className="min-h-14 w-full rounded-3xl border border-ink/25 bg-surface/60 px-5 py-3 text-start text-lg">{children}</button>
);
