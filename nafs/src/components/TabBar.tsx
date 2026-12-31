import type { ReactNode } from 'react';

const ICONS: Record<string, ReactNode> = {
  today: <><circle cx="12" cy="9" r="4.5" /><path d="M2.5 19c3-3.5 6-3.5 9.5 0 3.5-3.5 6.5-3.5 9.5 0" /></>,
  program: <path strokeLinejoin="round" d="M4 19h5v-5h5V9h5V4" />,
  help: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.2" /></>,
  week: <><rect x="3.5" y="5" width="17" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10.5h16" /></>,
  money: <><rect x="3" y="6" width="18" height="13.5" rx="3" /><path d="M3 10.5h18M15.500 15h2" /></>,
  settings: <><path d="M4 8h8M18 8h2M4 16h2M12 16h8" /><circle cx="15" cy="8" r="2.5" /><circle cx="9" cy="16" r="2.5" /></>,
};
const TABS = [['today', 'اليوم'], ['program', 'البرنامج'], ['help', 'مساعدة'], ['week', 'أسبوعي'], ['money', 'أموالي'], ['settings', 'الإعدادات']] as const;
const PARENT: Record<string, string> = { checkin: 'today', moment: 'today', lapse: 'today', support: 'settings', worship: 'today', move: 'today', plan: 'program' };

export function TabBar({ active }: { active: string }) {
  const current = PARENT[active] ?? active;
  return (
    <nav aria-label="التنقّل الرئيسي" className="relative bg-(--bar) pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map(([route, label]) => (
          <li key={route} className="min-w-0 flex-1">
            <a
              href={`#/${route}`}
              aria-current={current === route ? 'page' : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs text-(--on-bar-soft) aria-[current]:font-semibold aria-[current]:text-(--on-bar)"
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
