import type { ReactNode } from 'react';
import { useStore } from '../app/hooks.ts';
import { Page } from '../components/ui.tsx';

const TILES: [to: string, title: string, about: string, icon: ReactNode][] = [
  ['program', 'البرنامج', 'ثلاثون خطوة', <path key="i" d="M4 19h5v-5h5V9h5V4" />],
  ['move', 'تماريني', 'جلسات في البيت', <path key="i" d="M3 9.500v5M6 7v10M18 7v10M21 9.500v5M6 12h12" />],
  ['week', 'أسبوعي', 'أنشطتك واتجاهك', <g key="i"><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10.500h16" /></g>],
  ['plan', 'خطتي', 'سببك، وما ستفعله', <path key="i" d="M6 21V4h11l-2.500 4L17 12H6" />],
  ['worship/duas', 'الأدعية', 'ودعاؤك بكلماتك', <path key="i" d="M12 20c-4-2.500-8-5.500-8-10a4 4 0 0 1 8-1.500A4 4 0 0 1 20 10c0 4.500-4 7.500-8 10z" />],
  ['week/log', 'تسجيلاتي', 'للتعديل أو الحذف', <path key="i" d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />],
  ['settings/alerts', 'الإشعارات', 'الصلاة والأذكار', <path key="i" d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4" />],
  ['settings', 'الإعدادات', 'المظهر والرمز', <g key="i"><path d="M4 8h8M18 8h2M4 16h2M12 16h8" /><circle cx="15" cy="8" r="2.500" /><circle cx="9" cy="16" r="2.500" /></g>],
];

/** كل ما ليس في الشريط السفلي، على بعد ضغطتين. */
export function More({ update }: { update: (() => void) | undefined }) {
  const conflicts = useStore().rawAll().some((r) => r.conflict);
  return (
    <Page title="المزيد">
      {update && <button type="button" onClick={update} className="mt-4 min-h-14 w-full rounded-full bg-action px-5 font-semibold text-on-action">توجد نسخة أحدث، حدّث الآن</button>}
      {conflicts && <a href="#/settings/conflicts" className="mt-4 flex min-h-14 items-center rounded-3xl bg-line px-5 font-semibold">نسختان مختلفتان تنتظران اختيارك</a>}
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {TILES.map(([to, title, about, icon]) => (
          <li key={to}>
            <a href={`#/${to}`} className="flex h-full min-h-32 flex-col rounded-3xl bg-line p-4 transition-transform duration-100 active:scale-[0.97]">
              <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
              <span className="mt-auto pt-3 font-semibold">{title}</span>
              <span className="text-sm">{about}</span>
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}
