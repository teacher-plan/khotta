/** تفضيلات العرض فقط. لا يُحفظ في التخزين المحلي أي شيء شخصي في هذه المرحلة. */
import type { Appearance } from './scene.ts';

export type TextSize = 'normal' | 'large';
export interface Preferences {
  appearance: Appearance;
  textSize: TextSize;
  /** ملخّص الحالة في الشاشة الأولى مخفيّ حتى يطلبه المستخدم. */
  showSummary: boolean;
  /** في مقطع الأذكار: المئة كاملة لا مختصرة. */
  fullCount: boolean;
}

export const DEFAULTS: Preferences = { appearance: 'auto', textSize: 'normal', showSummary: false, fullCount: false };
const KEY = 'nafs.preferences.v1';

/** أي قيمة تالفة أو غير معروفة تعود إلى الافتراضي بدل أن تُسقط التطبيق. */
export function parsePreferences(raw: string | null): Preferences {
  let v: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(raw ?? '{}');
    if (parsed && typeof parsed === 'object') v = parsed as Record<string, unknown>;
  } catch {
    /* نص تالف */
  }
  return {
    appearance: v.appearance === 'light' || v.appearance === 'dark' ? v.appearance : 'auto',
    textSize: v.textSize === 'large' ? 'large' : 'normal',
    showSummary: v.showSummary === true,
    fullCount: v.fullCount === true,
  };
}

export function loadPreferences(): Preferences {
  try {
    return parsePreferences(localStorage.getItem(KEY));
  } catch {
    return DEFAULTS;
  }
}

/** يعيد false إذا رفض المتصفّح الحفظ، لتخبر الواجهة المستخدم بالحقيقة. */
export function savePreferences(p: Preferences): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
