import { useEffect, useState } from 'react';

const ROUTES = ['today', 'settings'] as const;
export type Route = (typeof ROUTES)[number];

/** العنوان بعد # يحمل اسم الشاشة، فيعمل زرّ الرجوع دون خادم ودون مكتبة. */
function current(): Route {
  const name = location.hash.replace(/^#\/?/, '');
  return ROUTES.find((r) => r === name) ?? 'today';
}

export function useRoute(): Route {
  const [route, setRoute] = useState(current);
  useEffect(() => {
    const onChange = () => setRoute(current());
    addEventListener('hashchange', onChange);
    return () => removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
