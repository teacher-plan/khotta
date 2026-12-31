import { useState } from 'react';
import { saySaved, useDraft, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { Breath } from '../components/Breath.tsx';
import { Button, ButtonLink, Page, PickMany, PickOne, TextArea } from '../components/ui.tsx';
import { FACTORS, NEXT_STEPS, SITUATIONS } from '../content/help.ts';
import { newId } from '../data/ids.ts';
import { LIMITS, type Tables } from '../data/schema.ts';

const blank = (kind: 'situation' | 'lapse', day: string): Tables['moments'] => ({ day, kind, situation: null, factors: [], next_step: null });

function useMoment(kind: 'situation' | 'lapse', today: string) {
  const store = useStore();
  const draft = useDraft<Tables['moments']>(`new-${kind}`, blank(kind, today));
  return {
    v: draft.value,
    change: draft.change,
    discard: draft.done,
    save: async () => {
      saySaved(await store.put('moments', newId(), { ...draft.value, next_step: draft.value.next_step?.trim() || null }));
      draft.done();
      go('today');
    },
  };
}

function NextStep({ value, onChange }: { value: string | null; onChange: (v: string) => void }) {
  return (
    <>
      <TextArea label="ما الذي تجرّبه في المرة القادمة؟" hint="خطوة واحدة صغيرة تكفي." value={value ?? ''} max={LIMITS.next_step} onChange={onChange} />
      <div className="mt-2 flex flex-wrap gap-2">
        {NEXT_STEPS.map((t) => (
          <button key={t} type="button" onClick={() => onChange(t)} className="min-h-11 rounded-2xl bg-line px-4 text-start">{t}</button>
        ))}
      </div>
    </>
  );
}

export function Situation({ today }: { today: string }) {
  const m = useMoment('situation', today);
  return (
    <Page title="سجّل موقفًا" back="today">
      <p className="text-soft">اختيارات قصيرة تكفي، ولا حاجة إلى وصف ما رأيت أو تذكّرت.</p>
      <PickOne legend="ماذا حدث؟" options={SITUATIONS.map((s) => [s.id, s.label] as const)} value={m.v.situation} onChange={(situation) => m.change({ situation })} />
      <PickMany legend="ما الذي كان حاضرًا؟" options={FACTORS} value={m.v.factors} onChange={(factors) => m.change({ factors })} />
      <NextStep value={m.v.next_step} onChange={(next_step) => m.change({ next_step })} />
      <div className="mt-10 flex flex-col items-center gap-3">
        <Button onClick={() => void m.save()}>احفظ</Button>
        <ButtonLink kind="quiet" to="lapse">عدت إلى السلوك، وأريد أن أبدأ من جديد</ButtonLink>
      </div>
    </Page>
  );
}

/** بعد التعثّر: تهدئة، ثم فهم، ثم نقطة تدخّل، ثم رجوع إلى الخطة. لا شيء يُمحى. */
export function Lapse({ today }: { today: string }) {
  const m = useMoment('lapse', today);
  const [step, setStep] = useState(0);
  const next = () => setStep(step + 1);
  const leave = () => {
    m.discard();
    go('today');
  };
  return (
    <Page title={['خذ لحظة', 'ما الذي سبق؟', 'نقطة مبكّرة', 'عُد إلى خطتك'][step]!} back="today">
      {step === 0 && (
        <>
          <p className="mt-3">ما حدث موقف واحد، ولا يمحو ما تعلّمته ولا ما أنجزته. لا يلزمك أن تحاسب نفسك الآن.</p>
          <div className="mt-8"><Breath size="size-44" /></div>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Button onClick={next}>أكمل</Button>
            <Button kind="quiet" onClick={leave}>أكتفي بهذا</Button>
          </div>
        </>
      )}
      {step === 1 && (
        <>
          <p className="mt-3 text-soft">اختر ما كان حاضرًا قبلها. قد يكون أكثر من شيء، وقد لا تعرف.</p>
          <PickMany legend="قبلها كنت في" options={FACTORS} value={m.v.factors} onChange={(factors) => m.change({ factors })} />
          <div className="mt-10 flex flex-col items-center gap-3">
            <Button onClick={next}>أكمل</Button>
            <Button kind="quiet" onClick={next}>أتخطّى السؤال</Button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <p className="mt-3 text-soft">أسهل لحظة للتدخّل تأتي عادةً قبل أن تشتدّ الرغبة بوقت.</p>
          <NextStep value={m.v.next_step} onChange={(next_step) => m.change({ next_step })} />
          <div className="mt-10 flex flex-col items-center gap-3">
            <Button onClick={next}>أكمل</Button>
            <Button kind="quiet" onClick={next}>أتخطّى السؤال</Button>
          </div>
        </>
      )}
      {step === 3 && (
        <>
          <p className="mt-3">برنامجك وتسجيلاتك كما تركتها. الخطوة التالية هي نفسها التي كانت تنتظرك.</p>
          <p className="mt-3">
            إن تكرّر الأمر وشعرت أنه خارج عن إرادتك، فالحديث مع مختص خطوة جيدة.{' '}
            <a href="#/support" className="underline underline-offset-4">متى أطلب مساعدة مختص؟</a>
          </p>
          <div className="mt-10 flex flex-col items-center gap-3">
            <Button onClick={() => void m.save()}>احفظ وارجع إلى يومي</Button>
            <Button kind="plain" onClick={leave}>ارجع دون حفظ</Button>
          </div>
        </>
      )}
    </Page>
  );
}
