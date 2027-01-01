import { useState, useSyncExternalStore } from 'react';
import { alerts } from '../data/alerts.ts';
import { cloud } from '../data/cloud.ts';
import { SETTINGS_ID } from '../data/ids.ts';
import { DEFAULT_SETTINGS, type Tables } from '../data/schema.ts';
import { store } from '../data/store.ts';

/** يعيد الرسم عند أي تغيير في البيانات. */
export function useStore() {
  useSyncExternalStore(store.subscribe, () => store.version);
  return store;
}
export const useCloud = () => useSyncExternalStore(cloud.subscribe, () => cloud.state);
export const useGate = () => useSyncExternalStore(cloud.subscribe, () => cloud.gate);

export function useAlerts() {
  useSyncExternalStore(alerts.subscribe, () => alerts.version);
  return alerts;
}

export function useSettings() {
  const s = useStore();
  const settings = { ...DEFAULT_SETTINGS, ...s.get('settings', SETTINGS_ID) };
  return [settings, (change: Partial<Tables['settings']>) => s.put('settings', SETTINGS_ID, { ...settings, ...change })] as const;
}

/**
 * مسوّدة نموذج تبقى في الذاكرة عند الانتقال إلى شاشة أخرى (المساعدة مثلًا) ثم الرجوع.
 * لا تُكتب على الجهاز حتى يضغط المستخدم «احفظ».
 */
const drafts = new Map<string, unknown>();
export function useDraft<T extends object>(key: string, initial: T) {
  const [value, set] = useState<T>(() => (drafts.get(key) as T | undefined) ?? initial);
  return {
    value,
    change(part: Partial<T>) {
      const next = { ...value, ...part };
      drafts.set(key, next);
      set(next);
    },
    done: () => void drafts.delete(key),
  };
}
export const hasDrafts = () => drafts.size > 0;
export const clearDrafts = () => drafts.clear();

/** رسالة قصيرة بعد الحفظ، تُقرأ من نتيجته الفعلية. */
let notice = '';
const noticeListeners = new Set<() => void>();
let timer = 0;
export function say(text: string) {
  notice = text;
  noticeListeners.forEach((f) => f());
  clearTimeout(timer);
  if (text) timer = window.setTimeout(() => say(''), 4000);
}
export const useNotice = () =>
  useSyncExternalStore((f) => (noticeListeners.add(f), () => void noticeListeners.delete(f)), () => notice);
export const saySaved = (ok: boolean) =>
  say(ok ? 'حُفظ على هذا الجهاز' : 'لم يُحفظ على الجهاز، وسيضيع عند إغلاق التطبيق');
