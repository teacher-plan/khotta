import { useEffect, useState } from 'react';
import { say, useCloud, useSettings, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { ReminderText } from '../components/ReminderText.tsx';
import { Button, ConfirmButton, Page, PickMany, Switch, TextInput } from '../components/ui.tsx';
import { TOOL_LABELS } from '../content/help.ts';
import { REMINDERS, TOPICS } from '../content/library.ts';
import { WEEKDAYS } from '../content/week.ts';
import { cloud } from '../data/cloud.ts';
import { face } from '../data/face.ts';
import { ALL_TOOLS } from '../data/schema.ts';
import type { Rec } from '../data/store.ts';
import { cleanPhone, loadContact, saveContact } from '../lib/contact.ts';
import { store } from '../data/store.ts';
import { entryName, rial, sectionsOf } from '../lib/money.ts';
import { digits } from '../lib/days.ts';
import { ACCOUNT } from './Gate.tsx';
import { weakCode } from '../lib/code.ts';
import { Choice } from './Settings.tsx';

export function HelpSettings() {
  const [s, change] = useSettings();
  const [contact, setContact] = useState(() => loadContact() ?? { name: '', phone: '' });
  const saveIt = () => {
    const phone = cleanPhone(contact.phone);
    if (!phone) return say('اكتب الرقم أولًا');
    say(saveContact({ name: contact.name.trim(), phone }) ? 'حُفظ على هذا الجهاز' : 'لم يُحفظ على الجهاز');
  };
  return (
    <Page title="المساعدة ونهاية الأسبوع" back="settings">
      <Choice
        legend="مدة الانتظار بالدقائق" name="delay" value={String(s.delay_minutes)}
        options={['5', '10', '15', '20'].map((n) => [n, digits(n)])}
        onChange={(v) => void change({ delay_minutes: Number(v) })}
      />
      <PickMany
        legend="الأدوات التي تظهر لك" options={ALL_TOOLS.map((t) => [t, TOOL_LABELS[t].title] as const)} value={s.help_tools}
        onChange={(v) => void change({ help_tools: ALL_TOOLS.filter((t) => v.includes(t)) })}
      />
      <PickMany
        legend="أيام نهاية الأسبوع" options={WEEKDAYS.map((w, i) => [i, w] as const)} value={s.weekend_days}
        onChange={(v) => void change({ weekend_days: v })}
      />
      <section className="mt-9">
        <h2 className="text-lg font-semibold">شخص تثق به</h2>
        <p className="text-soft">يبقى على هذا الجهاز فقط، ولا يُزامَن ولا يُصدَّر.</p>
        <TextInput label="الاسم" value={contact.name} max={40} onChange={(name) => setContact({ ...contact, name })} />
        <TextInput label="رقم الهاتف" type="tel" ltr value={contact.phone} max={20} onChange={(phone) => setContact({ ...contact, phone })} />
        <div className="mt-4 flex flex-col items-center gap-3">
          <Button kind="plain" onClick={saveIt}>احفظ الرقم</Button>
          {contact.phone && <Button kind="quiet" onClick={() => { saveContact(null); setContact({ name: '', phone: '' }); say('أُزيل الرقم'); }}>أزل الرقم</Button>}
        </div>
      </section>
    </Page>
  );
}

export function ReminderSettings() {
  const [s, change] = useSettings();
  const toggle = (id: string, show: boolean) =>
    void change({ hidden_reminders: show ? s.hidden_reminders.filter((x) => x !== id) : [...s.hidden_reminders, id] });
  return (
    <Page title="التذكيرات الإيمانية" back="settings">
      <Switch label="أظهر التذكيرات" about="في المساعدة وفي بعض خطوات البرنامج" on={s.reminders_on} onChange={(reminders_on) => void change({ reminders_on })} />
      {s.reminders_on &&
        TOPICS.map(([topic, title]) => (
          <section key={topic} className="mt-7">
            <h2 className="font-display text-2xl">{title}</h2>
            <ul className="divide-y divide-line border-b border-line">
              {REMINDERS.filter((r) => r.topic === topic).map((r) => {
                const on = !s.hidden_reminders.includes(r.id);
                return (
                  <li key={r.id} className="py-4">
                    <div className={on ? '' : 'opacity-60'}><ReminderText item={r} /></div>
                    <Switch label={on ? 'ظاهر' : 'مخفيّ'} on={on} onChange={(v) => toggle(r.id, v)} />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      <p className="mt-6 text-soft">نصّ الآيات من مشروع تنزيل (<bdi>tanzil.net</bdi>)، والأحاديث من موسوعة الأحاديث النبوية (<bdi>hadeethenc.com</bdi>).</p>
    </Page>
  );
}

/** لا يظهر إلا على جهاز يدعمه. */
function FaceSwitch() {
  const [can, setCan] = useState(false);
  const [on, setOn] = useState(face.on);
  useEffect(() => void face.available().then(setCan), []);
  if (!can && !on) return null;
  const change = async (v: boolean) => {
    if (!v) face.disable();
    else if (!(await face.enable())) say('لم يكتمل التفعيل');
    setOn(face.on);
  };
  return (
    <div className="mt-6 border-y border-line">
      <Switch label="افتح بالوجه أو البصمة" about="على هذا الجهاز وحده، ويقبل أيضًا رمز قفل الجهاز نفسه. ويبقى رمزك يعمل." on={on} onChange={(v) => void change(v)} />
    </div>
  );
}

export function Account() {
  const state = useCloud();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = async () => {
    const weak = weakCode(code);
    if (weak) return setError(weak);
    setBusy(true);
    const ok = await cloud.changeCode(code);
    setBusy(false);
    setError(ok ? '' : 'تعذّر تغيير الرمز. تأكّد من الاتصال ثم أعد المحاولة.');
    if (!ok) return;
    setCode('');
    say('تغيّر رمزك');
  };
  if (!cloud.linked)
    return (
      <Page title="الرمز والمزامنة" back="settings">
        <p className="mt-3">تعذّر الوصول إلى التخزين المشترك، فكل شيء على هذا الجهاز وحده. حين يعود الاتصال يُطلب منك الرمز وتكتمل المزامنة.</p>
      </Page>
    );
  return (
    <Page title="الرمز والمزامنة" back="settings">
      <p className="mt-3" role="status">{{ off: 'لم تبدأ المزامنة بعد.', syncing: 'تجري المزامنة الآن.', synced: 'كل شيء متزامن.', offline: 'لا يوجد اتصال. تسجيلاتك محفوظة على الجهاز.', failed: 'تعذّرت المزامنة. تسجيلاتك محفوظة على الجهاز.' }[state]}</p>
      <p className="mt-2 text-soft">لتفتح بياناتك على جهاز آخر، افتح الرابط نفسه عليه وأدخل رمزك.</p>
      <div className="mt-6 flex flex-col gap-3">
        <Button kind="plain" onClick={() => void cloud.sync()}>زامن الآن</Button>
        <Button kind="plain" onClick={() => cloud.lock()}>اقفل الآن</Button>
      </div>
      <FaceSwitch />
      <form className="mt-10" onSubmit={(e) => { e.preventDefault(); if (!busy) void change(); }}>
        <h2 className="font-display text-2xl">غيّر الرمز</h2>
        <p className="text-soft">تُطلب إعادة الدخول بالرمز الجديد على أجهزتك الأخرى.</p>
        <input type="text" name="username" autoComplete="username" value={ACCOUNT} readOnly hidden />
        <TextInput label="الرمز الجديد" type="password" ltr autoComplete="new-password" value={code} max={100} onChange={setCode} />
        {error && <p role="alert" className="mt-3">{error}</p>}
        <button type="submit" disabled={busy} className="mt-5 min-h-14 w-full rounded-full bg-ridge text-lg font-semibold text-on-ridge">{busy ? 'لحظة' : 'غيّر الرمز'}</button>
      </form>
      <div className="mt-10 flex flex-col items-center">
        <ConfirmButton
          label="اخرج من هذا الجهاز" yes="نعم، اخرج"
          confirm="تُمسح نسخة هذا الجهاز، وتبقى بياناتك في التخزين المشترك وعلى أجهزتك الأخرى. هل تريد ذلك؟"
          onConfirm={() => void cloud.leave().then((ok) => (ok ? go('today') : say('بقي ما لم يُزامَن، فلم يُمسح شيء')))}
        />
      </div>
    </Page>
  );
}

const NAMES: Partial<Record<Rec['table'], string>> = {
  checkins: 'متابعة', program_days: 'خطوة في البرنامج', weekly_reviews: 'مراجعة أسبوع', goals: 'هدف', activities: 'نشاط', moments: 'موقف', plan: 'خطتي', duas: 'دعاء', money_entries: 'مصروف أو دخل', money_fixed: 'التزام أو دخل ثابت', money_goals: 'دين أو ادخار', money_sections: 'قسم مصاريف', money_moves: 'دفعة', move_log: 'تمرين', move_sessions: 'جلسة تمارين',
};
/** يعرض ما اختلف بين النسختين بنصّه، ليختار المستخدم وهو يرى. */
function describe(r: Rec, data: object): string {
  const other = (data === r.data ? r.conflict!.data : r.data) as unknown as Record<string, unknown>;
  const parts = Object.entries(data)
    .filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(other[k]))
    .map(([k, v]) => (k === 'category' ? entryName(sectionsOf(store.list('money_sections')), String(v)) : k === 'amount' || k === 'total' ? rial(Number(v)) : typeof v === 'string' ? v : typeof v === 'number' ? digits(v) : v === true ? 'نعم' : v === false ? 'لا' : Array.isArray(v) ? `${digits(v.length)} اختيارات` : 'بلا إجابة'));
  return parts.join('، ');
}
export function Conflicts() {
  const store = useStore();
  const list = store.rawAll().filter((r) => r.conflict);
  const pick = (r: Rec, keep: 'mine' | 'theirs') => {
    void store.resolve(r.table, r.id, keep);
  };
  return (
    <Page title="نسختان مختلفتان" back="settings">
      <p className="text-soft">عُدّل التسجيل نفسه على جهازين. اختر ما تريد إبقاءه؛ لم يُحذف شيء.</p>
      {!list.length && <p className="mt-6">لا شيء ينتظر اختيارك.</p>}
      {list.map((r) => (
        <section key={r.key} className="mt-7 rounded-3xl border border-line p-5">
          <h2 className="font-semibold">{NAMES[r.table] ?? 'تسجيل'}{'day' in r.data ? ` (${digits(r.data.day)})` : ''}</h2>
          <p className="mt-3 break-words"><b>هذا الجهاز:</b> {describe(r, r.data)}</p>
          <p className="mt-1 break-words"><b>الجهاز الآخر:</b> {describe(r, r.conflict!.data)}</p>
          <div className="mt-4 flex flex-col gap-3">
            <Button kind="plain" onClick={() => pick(r, 'mine')}>أبقِ نسخة هذا الجهاز</Button>
            <Button kind="plain" onClick={() => pick(r, 'theirs')}>أبقِ النسخة الأخرى</Button>
          </div>
        </section>
      ))}
    </Page>
  );
}
