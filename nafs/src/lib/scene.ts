/** مشهد الشاشة يتبع ساعة اليوم: فجر، نهار، غروب، ليل. */
export type Scene = 'dawn' | 'day' | 'dusk' | 'night';
export type Appearance = 'auto' | 'light' | 'dark';

export function sceneAt(hour: number): Scene {
  if (hour >= 4 && hour < 7) return 'dawn';
  if (hour >= 7 && hour < 17) return 'day';
  if (hour >= 17 && hour < 19) return 'dusk';
  return 'night';
}

export function resolveScene(appearance: Appearance, hour: number): Scene {
  if (appearance === 'light') return 'day';
  if (appearance === 'dark') return 'night';
  return sceneAt(hour);
}

export function greetingAt(hour: number): string {
  if (hour >= 4 && hour < 12) return 'صباح الخير';
  if (hour >= 12 && hour < 16) return 'نهارك طيّب';
  if (hour >= 16 && hour < 20) return 'مساء الخير';
  return 'ليلتك هادئة';
}

const dateFormat = new Intl.DateTimeFormat('ar-u-ca-gregory-nu-arab', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function arabicDate(date: Date): string {
  return dateFormat.format(date);
}
