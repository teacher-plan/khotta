import type { ReactNode } from 'react';
import { openTab } from '../app/route.ts';

const ICONS: Record<string, ReactNode> = {
  today: <><circle cx="12" cy="9" r="4.5" /><path d="M2.5 19c3-3.5 6-3.5 9.5 0 3.5-3.5 6.5-3.5 9.5 0" /></>,
  worship: <path strokeLinejoin="round" d="M4 20v-8c0-3 4-4 8-8 4 4 8 5 8 8v8zM9.500 20v-3.500a2.500 2.500 0 0 1 5 0V20" />,
  help: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.2" /></>,
  money: <><rect x="3" y="6" width="18" height="13.5" rx="3" /><path d="M3 10.5h18M15.500 15h2" /></>,
  more: <><rect x="4" y="4" width="6.500" height="6.500" rx="2" /><rect x="13.500" y="4" width="6.500" height="6.500" rx="2" /><rect x="4" y="13.500" width="6.500" height="6.500" rx="2" /><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="2" /></>,
};
const TABS = [['today', 'اليوم'], ['worship', 'صلاتي'], ['help', 'مساعدة'], ['money', 'أموالي'], ['more', 'المزيد']] as const;
const PARENT: Record<string, string> = { checkin: 'today', moment: 'today', lapse: 'today', program: 'more', week: 'more', move: 'more', plan: 'more', settings: 'more', support: 'more' };

export function TabBar({ active }: { active: string }) {
  const current = PARENT[active] ?? active;
  return (
    <nav aria-label="التنقّل الرئيسي" className="tabbar relative bg-(--bar) pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(([route, label]) => (
          <li key={route} className="min-w-0 flex-1">
            <a
              href={`#/${route}`}
              onClick={openTab(route)}
              aria-current={current === route ? 'page' : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs text-(--on-bar-soft) transition-transform duration-100 active:scale-[0.92] aria-[current]:font-semibold aria-[current]:text-(--on-bar)"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={current === route ? 2.1 : 1.6} strokeLinecap="round" aria-hidden="true">
                {ICONS[route]}
              </svg>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
