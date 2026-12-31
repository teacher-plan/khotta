import { useSyncExternalStore } from 'react';

const listen = (fn: () => void) => {
  addEventListener('hashchange', fn);
  return () => removeEventListener('hashchange', fn);
};
const read = () => location.hash.replace(/^#\/?/, '') || 'today';

/** أجزاء العنوان بعد #، فيعمل زرّ الرجوع دون خادم ودون مكتبة. */
export const useRoute = (): string[] => useSyncExternalStore(listen, read).split('/');
export const go = (path: string) => void (location.hash = `/${path}`);
