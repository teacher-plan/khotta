import type { ReactNode } from 'react';
import type { Route } from '../app/useRoute.ts';

const TABS: { route: Route; label: string; icon: ReactNode }[] = [
  {
    route: 'today',
    label: 'اليوم',
    icon: (
      <>
        <circle cx="12" cy="9" r="4.5" />
        <path d="M2.5 19c3-3.5 6-3.5 9.5 0 3.5-3.5 6.5-3.5 9.5 0" />
      </>
    ),
  },
  {
    route: 'settings',
    label: 'الإعدادات',
    icon: (
      <>
        <path d="M4 8h8M18 8h2M4 16h2M12 16h8" />
        <circle cx="15" cy="8" r="2.5" />
        <circle cx="9" cy="16" r="2.5" />
      </>
    ),
  },
];

export function TabBar({ route }: { route: Route }) {
  return (
    <nav aria-label="التنقّل الرئيسي" className="relative bg-ridge pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map((tab) => (
          <li key={tab.route} className="flex-1">
            <a
              href={`#/${tab.route}`}
              aria-current={route === tab.route ? 'page' : undefined}
              className="flex min-h-16 flex-col items-center justify-center text-sm text-(--on-ridge-soft) aria-[current]:font-semibold aria-[current]:text-on-ridge"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill={route === tab.route ? 'currentColor' : 'none'}
                fillOpacity={0.25}
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {tab.icon}
              </svg>
              {tab.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
