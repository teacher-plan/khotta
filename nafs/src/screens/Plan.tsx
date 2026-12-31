import { useState } from 'react';
import { say, saySaved, useDraft, useStore } from '../app/hooks.ts';
import { Button, Page, TextArea, TextInput } from '../components/ui.tsx';
import { newId, REASON_ID } from '../data/ids.ts';
import { LIMITS } from '../data/schema.ts';

/** يكتبها وهو هادئ، وتظهر له أول ما يفتح المساعدة. */
export function Plan() {
  const store = useStore();
  const steps = store.list('plan').filter((l) => l.when);
  const reason = useDraft('plan-reason', { text: store.get('plan', REASON_ID)?.text ?? '' });
  const [when, setWhen] = useState('');
  const [then, setThen] = useState('');

  const saveReason = async () => {
    const text = reason.value.text.trim();
    saySaved(text ? await store.put('plan', REASON_ID, { when: null, text }) : await store.remove('plan', REASON_ID));
    reason.done();
  };
  const add = async () => {
    if (!when.trim() || !then.trim()) return say('أكمل الجملتين أولًا');
    saySaved(await store.put('plan', newId(), { when: when.trim(), text: then.trim() }));
    setWhen('');
    setThen('');
  };
  return (
    <Page title="خطتي" back="program">
      <p className="text-soft">اكتبها وأنت هادئ. تظهر لك أول ما تفتح «أحتاج مساعدة الآن».</p>
      <TextArea label="لماذا بدأت؟" hint="جملة واحدة تخصّك." value={reason.value.text} max={LIMITS.reason} onChange={(text) => reason.change({ text })} />
      <div className="mt-3"><Button kind="plain" onClick={() => void saveReason()}>احفظ السبب</Button></div>

      <section className="mt-10">
        <h2 className="font-display text-2xl">حين يصعب الأمر</h2>
        <p className="text-soft">مثال: إذا سهرت وحدي، فسوف أضع الهاتف في الصالة.</p>
        {steps.length > 0 && (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {steps.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0 break-words">إذا {s.when}، فسوف {s.text}</span>
                <button type="button" onClick={() => void store.remove('plan', s.id)} className="min-h-11 shrink-0 px-2 text-soft underline underline-offset-4">
                  احذف<span className="sr-only"> إذا {s.when}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <TextInput label="إذا" value={when} max={LIMITS.plan} onChange={setWhen} />
        <TextInput label="فسوف" value={then} max={LIMITS.plan} onChange={setThen} />
        <div className="mt-4"><Button kind="plain" onClick={() => void add()}>أضف إلى خطتي</Button></div>
      </section>
    </Page>
  );
}
