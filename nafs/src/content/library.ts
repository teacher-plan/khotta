import data from './library.json';

export type Topic = 'hope' | 'repentance' | 'patience' | 'gaze' | 'reliance';
export interface Reminder {
  id: string;
  kind: string;
  topic: string;
  text: string;
  excerpt: boolean;
  reference: string;
}
export const REMINDERS: Reminder[] = data.items;
export const TOPICS: [Topic, string][] = [
  ['hope', 'الرجاء'],
  ['repentance', 'التوبة'],
  ['patience', 'الصبر'],
  ['gaze', 'غضّ البصر'],
  ['reliance', 'الاستعانة بالله'],
];

export function visibleReminders(hidden: string[], topics?: string[]): Reminder[] {
  const shown = REMINDERS.filter((r) => !hidden.includes(r.id));
  const fit = topics ? shown.filter((r) => topics.includes(r.topic)) : shown;
  return fit.length ? fit : shown;
}
