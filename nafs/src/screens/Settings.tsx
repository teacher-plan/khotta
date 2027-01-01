import { useState, type ReactNode } from 'react';
import { clearDrafts, say, useCloud, useSettings, useStore } from '../app/hooks.ts';
import { go } from '../app/route.ts';
import { Button, ConfirmButton, Page, RowLink } from '../components/ui.tsx';
import { cloud, type CloudState } from '../data/cloud.ts';
import { dayKey, digits } from '../lib/days.ts';
import { DEFAULTS, type Preferences } from '../lib/preferences.ts';

const CLOUD: Record<CloudState, string> = {
  off: 'متوقّفة الآن. كل شيء على هذا الجهاز وحده.',
  syncing: 'تجري الآن',
  synced: 'كل شيء متزامن',
  offline: 'لا يوجد اتصال. تكتمل تلقائيًا عند عودته.',
  failed: 'تعذّرت الآن. بياناتك على الجهاز، وتُعاد المحاولة تلقائيًا.',
};

interface Props {
  prefs: Preferences;
  onChange: (change: Partial<Preferences>) => void;
  saveFailed: boolean;
  offlineReady: boolean;
  onUpdate: (() => void) | undefined;
}

export function Settings({ prefs, onChange, saveFailed, offlineReady, onUpdate }: Props) {
  const store = useStore();
  const [settings] = useSettings();
  const state = useCloud();
  const waiting = store.rawAll().filter((r) => r.dirty && !r.conflict).length;
  const conflicts = store.rawAll().filter((r) => r.conflict).length;
  const [deleteFailed, setDeleteFailed] = useState(false);

  const installed = matchMedia('(display-mode: standalone)').matches;
  const offline = offlineReady || Boolean(navigator.serviceWorker?.controller);

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-${dayKey(new Date())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  const deleteAll = async () => {
    const ok = await cloud.deleteEverything();
    setDeleteFailed(!ok);
    if (!ok) return;
    clearDrafts();
    onChange(DEFAULTS);
    say('حُذفت بياناتك');
    go('today');
  };

  return (
    <Page title="الإعدادات" back="more">
      {onUpdate && (
        <div className="mt-4 flex items-center justify-between gap-4 rounded-3xl bg-ridge py-3 ps-5 pe-3 text-on-ridge">
          <p>توجد نسخة أحدث</p>
          <button type="button" onClick={onUpdate} className="min-h-11 rounded-full bg-action px-5 font-semibold text-on-action">حدّث الآن</button>
        </div>
      )}
      {!store.durable && <p className="mt-4 rounded-3xl bg-line p-5">المتصفّح يمنع الحفظ على هذا الجهاز، فسيضيع ما تكتبه عند الإغلاق. جرّب الخروج من وضع التصفّح الخاص.</p>}

      <Choice legend="المظهر" name="appearance" value={prefs.appearance} options={[['auto', 'مع الوقت'], ['light', 'فاتح'], ['dark', 'داكن']]} onChange={(appearance) => onChange({ appearance })} />
      <Choice legend="حجم الخط" name="textSize" value={prefs.textSize} options={[['normal', 'عادي'], ['large', 'كبير']]} onChange={(textSize) => onChange({ textSize })} />
      {saveFailed && <p role="status" className="mt-3 text-soft">لم يسمح المتصفّح بالحفظ، فسيعود الاختيار كما كان عند إغلاق التطبيق.</p>}

      <ul className="mt-9 divide-y divide-line border-y border-line">
        {conflicts > 0 && <RowLink to="settings/conflicts" title="نسختان مختلفتان" detail={`${digits(conflicts)} تنتظر اختيارك`} />}
        <RowLink to="settings/alerts" title="الإشعارات" detail="قبل الصلاة، والأذكار، وآخر اليوم" />
        <RowLink to="settings/help" title="المساعدة ونهاية الأسبوع" detail="المدة والأدوات والشخص الموثوق" />
        <RowLink to="settings/reminders" title="التذكيرات الإيمانية" detail={settings.reminders_on ? 'ظاهرة' : 'مخفيّة'} />
        <RowLink to="support" title="متى أطلب مساعدة مختص؟" />
        <RowLink to="settings/account" title="الرمز والمزامنة" detail={waiting && state === 'offline' ? `${CLOUD.offline} (${digits(waiting)} بالانتظار)` : CLOUD[state]} />
      </ul>

      <dl className="mt-8 divide-y divide-line border-b border-line">
        {!installed && <Row title="التثبيت على iPhone">افتح الصفحة في Safari، ثم زرّ المشاركة، ثم «إضافة إلى الشاشة الرئيسية».</Row>}
        <Row title="العمل دون إنترنت">{offline ? 'جاهز' : 'يصبح جاهزًا بعد اكتمال أول فتح للتطبيق.'}</Row>
        <Row title="خصوصيتك">{cloud.linked ? 'تُشفَّر بياناتك برمزك قبل أن تغادر الجهاز. أما على الجهاز نفسه فيحميها قفله ورمزك.' : 'بياناتك على هذا الجهاز، ويحميها قفله.'} لا تتبّع، ولا يصلك إشعار إلا إن فعّلته، ونصّه عام.</Row>
        <Row title="الإصدار"><bdi>{__APP_VERSION__}</bdi></Row>
      </dl>

      <section className="mt-9">
        <h2 className="font-display text-2xl">بياناتي</h2>
        <p className="mt-1 mb-4 text-soft">الملف المصدَّر غير مشفّر، فاحفظه في مكان لا يصل إليه غيرك.</p>
        <div className="flex flex-col items-center gap-3">
          <Button kind="plain" onClick={exportData}>صدّر نسخة من بياناتي</Button>
          <ConfirmButton
            label="احذف كل بياناتي"
            confirm={cloud.linked ? 'يُحذف كل شيء من التخزين المشترك ومن هذا الجهاز نهائيًا. هل تريد ذلك؟' : 'يُحذف كل ما على هذا الجهاز نهائيًا. هل تريد ذلك؟'}
            onConfirm={() => void deleteAll()}
          />
          {deleteFailed && <p role="alert">تعذّر الوصول إلى التخزين المشترك، فلم يُحذف شيء. أعد المحاولة عند توفّر الاتصال.</p>}
        </div>
      </section>
    </Page>
  );
}

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="py-4">
      <dt className="font-semibold">{title}</dt>
      <dd className="text-soft">{children}</dd>
    </div>
  );
}

interface ChoiceProps<T extends string> {
  legend: string;
  name: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}
export function Choice<T extends string>({ legend, name, value, options, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="mt-7">
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex gap-1 rounded-full bg-line p-1">
        {options.map(([v, label]) => (
          <label
            key={v}
            className="relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full has-checked:bg-ridge has-checked:font-semibold has-checked:text-on-ridge has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)"
          >
            <input type="radio" className="sr-only" name={name} checked={value === v} onChange={() => onChange(v)} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
