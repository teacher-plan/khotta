import { ButtonLink, Page } from '../components/ui.tsx';
import { emergencyFirst, SIGNS } from '../content/support.ts';
import { loadContact } from '../lib/contact.ts';

export function Danger() {
  const [here, ...rest] = emergencyFirst(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const contact = loadContact();
  return (
    <>
      <p>إن كنت تفكّر في إيذاء نفسك أو غيرك، أو تشعر أنك لست بأمان، فلا تبقَ وحدك. كلّم إنسانًا الآن، واذهب إلى مكان فيه أحد.</p>
      <div className="mt-5 flex flex-col gap-3">
        <ButtonLink to={`tel:${here!.number}`}>
          <span>الطوارئ في {here!.country}</span> <bdi className="mr-3">{here!.number}</bdi>
        </ButtonLink>
        {contact && <ButtonLink kind="plain" to={`tel:${contact.phone}`}>اتصل بـ {contact.name || 'شخص تثق به'}</ButtonLink>}
      </div>
      <details className="mt-4">
        <summary className="min-h-11 py-2 underline underline-offset-4">أنا في بلد آخر</summary>
        <ul className="mt-1">
          {rest.map((e) => (
            <li key={e.zone}>
              <a href={`tel:${e.number}`} className="flex min-h-11 items-center justify-between">{e.country}<bdi className="underline">{e.number}</bdi></a>
            </li>
          ))}
        </ul>
        <p className="opacity-80">في غير هذه البلدان: اتصل برقم الطوارئ المحلي، أو اذهب إلى أقرب مستشفى.</p>
      </details>
    </>
  );
}

export function Support() {
  return (
    <Page title="متى أطلب مساعدة مختص؟" back="settings">
      <p className="mt-3">هذا التطبيق يساعدك على التدرّب، ولا يشخّص ولا يعالج. المختص النفسي يستطيع ما لا يستطيعه تطبيق، وزيارته خطوة عادية.</p>
      <h2 className="mt-7 text-lg font-semibold">علامات تستحق أن تكلّم مختصًا</h2>
      <ul className="mt-2 list-disc space-y-1 ps-6">{SIGNS.map((s) => <li key={s}>{s}</li>)}</ul>
      <h2 className="mt-7 text-lg font-semibold">كيف تبدأ</h2>
      <p>اطلب موعدًا مع طبيب المركز الصحي أو عيادة نفسية مرخّصة. تكفي جملة واحدة: «عندي سلوك متكرّر يضايقني وأريد مساعدة». التفاصيل ليست مطلوبة في البداية.</p>
      <section className="mt-9 rounded-3xl bg-line p-5">
        <h2 className="mb-2 text-lg font-semibold">إن كان الأمر عاجلًا</h2>
        <Danger />
      </section>
    </Page>
  );
}
