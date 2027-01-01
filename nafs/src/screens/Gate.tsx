import { useState, type ReactNode } from 'react';
import { ConfirmButton, TextInput } from '../components/ui.tsx';
import { say } from '../app/hooks.ts';
import { cloud, type Gate as GateState, type Tried } from '../data/cloud.ts';
import { normalizeCode } from '../data/crypto.ts';
import { face } from '../data/face.ts';
import { weakCode } from '../lib/code.ts';
import { digits } from '../lib/days.ts';

/** اسم محايد ليحفظ iPhone الرمز في «كلمات المرور». */
export const ACCOUNT = 'me';

function message(t: Tried): string {
  if (t === 'ok') return '';
  if (t === 'wrong') return 'الرمز غير صحيح.';
  if (t === 'unreachable') return 'تعذّر الاتصال. أعد المحاولة بعد قليل.';
  return t.wait >= 90 ? `محاولات كثيرة. انتظر ${digits(Math.ceil(t.wait / 60))} دقيقة ثم أعد المحاولة.` : `محاولات كثيرة. انتظر ${digits(t.wait)} ثانية ثم أعد المحاولة.`;
}

export function Gate({ gate }: { gate: GateState }) {
  return (
    <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-linear-to-b from-sky to-horizon pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      {gate !== 'loading' && (
        <div className="mx-auto flex min-h-full max-w-md flex-col px-6 pt-10 pb-8">
          {gate === 'setup' ? <Setup /> : gate === 'gone' ? <Gone /> : <Enter key={gate} here={gate === 'locked'} />}
          <a href="#/help" className="mt-auto flex min-h-16 items-center justify-center rounded-full bg-action px-6 text-xl font-semibold text-on-action">
            أحتاج مساعدة الآن
          </a>
        </div>
      )}
    </main>
  );
}

function CodeForm({ button, error, busy, onSubmit, children }: { button: string; error: string; busy: boolean; onSubmit: () => void; children: ReactNode }) {
  return (
    <form className="mt-4 mb-8" onSubmit={(e) => { e.preventDefault(); if (!busy) onSubmit(); }}>
      <input type="text" name="username" autoComplete="username" value={ACCOUNT} readOnly hidden />
      {children}
      {error && <p role="alert" className="mt-3 font-semibold">{error}</p>}
      <button type="submit" disabled={busy} className="mt-6 min-h-14 w-full rounded-full bg-ridge text-lg font-semibold text-on-ridge">{busy ? 'لحظة' : button}</button>
    </form>
  );
}

function Setup() {
  const [code, setCode] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    const weak = weakCode(code) || (normalizeCode(code) === normalizeCode(again) ? '' : 'الرمزان غير متطابقين.');
    if (weak) return setError(weak);
    setBusy(true);
    const r = await cloud.create(code);
    setBusy(false);
    setError(message(r));
  };
  return (
    <>
      <h1 className="font-display text-4xl leading-normal">اختر رمزك</h1>
      <p className="mt-2 text-lg">رمز واحد يفتح بياناتك على هذا الجهاز وعلى أي جهاز آخر لك.</p>
      <CodeForm button="ابدأ" error={error} busy={busy} onSubmit={() => void submit()}>
        <TextInput label="الرمز" type="password" ltr autoComplete="new-password" max={100} value={code} onChange={setCode} />
        <TextInput label="أعد كتابته" type="password" ltr autoComplete="new-password" max={100} value={again} onChange={setAgain} />
        <p className="mt-4 text-soft">ستة أحرف أو أرقام على الأقل، وكلما طال كان أقوى. لا يستطيع أحد استرجاعه، فاحفظه في «كلمات المرور» على هاتفك.</p>
      </CodeForm>
    </>
  );
}

function Enter({ here }: { here: boolean }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!code.trim()) return setError('اكتب الرمز أولًا.');
    setBusy(true);
    const r = await cloud.open(code);
    setBusy(false);
    setCode('');
    setError(message(r));
  };
  const look = async () => {
    setBusy(true);
    const ok = await cloud.openByFace();
    setBusy(false);
    if (!ok) setError('لم يكتمل التعرّف. أعد المحاولة، أو اكتب رمزك.');
  };
  const erase = async () => {
    if (!(await cloud.deleteEverything())) return setError('تعذّر الحذف، ولم يُحذف شيء. تأكّد من الاتصال ثم أعد المحاولة.');
    say('حُذفت بياناتك');
  };
  return (
    <>
      <h1 className="font-display text-4xl leading-normal">أهلًا بك</h1>
      <p className="mt-2 text-lg">{here ? 'أدخل رمزك للمتابعة.' : 'أدخل رمزك لتظهر بياناتك على هذا الجهاز.'}</p>
      {here && face.on && <button type="button" disabled={busy} onClick={() => void look()} className="mt-6 min-h-16 w-full rounded-full bg-ridge text-xl font-semibold text-on-ridge transition-transform duration-100 active:scale-[0.98]">افتح بالوجه أو البصمة</button>}
      <CodeForm button="ادخل" error={error} busy={busy} onSubmit={() => void submit()}>
        <TextInput label="الرمز" type="password" ltr autoComplete="current-password" max={100} value={code} onChange={setCode} />
      </CodeForm>
      <details className="mb-8">
        <summary className="min-h-11 py-2 text-soft underline underline-offset-4">نسيت الرمز</summary>
        <p className="mt-2">إن كان التطبيق مفتوحًا على جهاز آخر، فغيّر الرمز من الإعدادات هناك. وإلا فلا سبيل إلى استرجاعه، لأن بياناتك مشفّرة به.</p>
        {here && (
          <div className="mt-3 flex flex-col items-center">
            <ConfirmButton label="احذف كل شيء وابدأ من جديد" confirm="تُحذف كل بياناتك نهائيًا من التخزين المشترك ومن هذا الجهاز. هل تريد ذلك؟" onConfirm={() => void erase()} />
          </div>
        )}
      </details>
    </>
  );
}

function Gone() {
  return (
    <>
      <h1 className="font-display text-4xl leading-normal">حُذفت البيانات المشتركة</h1>
      <p className="mt-2 text-lg">حُذفت من جهاز آخر، وما زالت على هذا الجهاز نسخة منها.</p>
      <div className="mt-6 mb-8 flex flex-col items-center gap-3">
        <ConfirmButton label="احذفها من هذا الجهاز أيضًا" confirm="تُحذف نسخة هذا الجهاز نهائيًا. هل تريد ذلك؟" onConfirm={() => void cloud.afterGone(false)} />
        <ConfirmButton label="أبقِ نسختي" yes="نعم، أبقها" confirm="تبقى نسخة هذا الجهاز، وتُرفع من جديد بعد إدخال الرمز. هل تريد ذلك؟" onConfirm={() => void cloud.afterGone(true)} />
      </div>
    </>
  );
}
