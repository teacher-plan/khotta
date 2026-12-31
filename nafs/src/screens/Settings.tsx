import { useEffect, useState, type ReactNode } from 'react';
import { checkServer, type ServerStatus } from '../lib/api.ts';
import type { Preferences } from '../lib/preferences.ts';

const SERVER_TEXT: Record<ServerStatus, string> = {
  'not-linked': 'لم يُربط بعد. التطبيق يعمل على هذا الجهاز وحده.',
  ok: 'متصل',
  unreachable: 'تعذّر الوصول إليه الآن. بقية التطبيق تعمل كالمعتاد.',
};

interface Props {
  prefs: Preferences;
  onChange: (change: Partial<Preferences>) => void;
  saveFailed: boolean;
  offlineReady: boolean;
  onUpdate: (() => void) | undefined;
}

export function Settings({ prefs, onChange, saveFailed, offlineReady, onUpdate }: Props) {
  const [server, setServer] = useState<ServerStatus | null>(null);
  useEffect(() => {
    let alive = true;
    void checkServer().then((s) => alive && setServer(s));
    return () => {
      alive = false;
    };
  }, []);

  const installed = matchMedia('(display-mode: standalone)').matches;
  // يتحكّم عامل الخدمة بالصفحة بعد أول زيارة؛ عندها فقط يصحّ القول إنه يعمل دون إنترنت
  const offline = offlineReady || Boolean(navigator.serviceWorker?.controller);

  return (
    <main className="min-h-0 flex-1 overflow-y-auto bg-surface pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-md px-6 pt-6 pb-10">
        <h1 className="font-display text-4xl leading-normal">الإعدادات</h1>

        {onUpdate && (
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-ridge py-3 ps-5 pe-3 text-on-ridge">
            <p>توجد نسخة أحدث</p>
            <button type="button" onClick={onUpdate} className="min-h-11 rounded-full bg-action px-5 font-semibold text-on-action">
              حدّث الآن
            </button>
          </div>
        )}

        <Choice
          legend="المظهر"
          name="appearance"
          value={prefs.appearance}
          options={[
            ['auto', 'مع الوقت'],
            ['light', 'فاتح'],
            ['dark', 'داكن'],
          ]}
          onChange={(appearance) => onChange({ appearance })}
        />
        <Choice
          legend="حجم الخط"
          name="textSize"
          value={prefs.textSize}
          options={[
            ['normal', 'عادي'],
            ['large', 'كبير'],
          ]}
          onChange={(textSize) => onChange({ textSize })}
        />
        {saveFailed && (
          <p role="status" className="mt-3 text-soft">
            لم يسمح المتصفّح بالحفظ، فسيعود الاختيار كما كان عند إغلاق التطبيق.
          </p>
        )}

        <dl className="mt-9 divide-y divide-line border-y border-line">
          {!installed && (
            <Row title="التثبيت على iPhone">
              افتح الصفحة في Safari، ثم زرّ المشاركة، ثم «إضافة إلى الشاشة الرئيسية».
            </Row>
          )}
          <Row title="العمل دون إنترنت">
            {offline ? 'جاهز' : 'يصبح جاهزًا بعد اكتمال أول فتح للتطبيق.'}
          </Row>
          <Row title="الخادم">{server ? SERVER_TEXT[server] : 'جارٍ التحقّق'}</Row>
          <Row title="ما يُحفظ على هذا الجهاز">اختيار المظهر وحجم الخط فقط.</Row>
          <Row title="الإصدار">
            <bdi>{__APP_VERSION__}</bdi>
          </Row>
        </dl>
      </div>
    </main>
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

function Choice<T extends string>({ legend, name, value, options, onChange }: ChoiceProps<T>) {
  return (
    <fieldset className="mt-7">
      <legend className="mb-2 font-semibold">{legend}</legend>
      <div className="flex gap-1 rounded-full bg-line p-1">
        {options.map(([v, label]) => (
          <label
            key={v}
            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full has-checked:bg-ridge has-checked:font-semibold has-checked:text-on-ridge has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus)"
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={value === v}
              onChange={() => onChange(v)}
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
