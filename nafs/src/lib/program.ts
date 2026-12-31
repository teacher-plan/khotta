import type { Store } from '../data/store.ts';
import type { Tables } from '../data/schema.ts';

export interface ProgramState {
  id: string;
  startedOn: string;
  days: Map<number, Tables['program_days']>;
  /** أول يوم لم يُنجز ولم يُتخطَّ. null = انتهت الأيام كلها. */
  current: number | null;
  done: number;
}
/** البرنامج لا يربط اليوم بالتقويم: يتقدّم حين يتقدّم صاحبه، ولا يعود إلى الصفر أبدًا. */
export function programState(store: Store): ProgramState | null {
  const latest = store.list('programs').sort((a, b) => (a.started_on < b.started_on ? 1 : a.started_on > b.started_on ? -1 : a.id < b.id ? 1 : -1))[0];
  if (!latest) return null;
  const days = new Map(store.list('program_days').filter((d) => d.program_id === latest.id).map(({ id: _, ...d }) => [d.day_number, d]));
  const current = Array.from({ length: 30 }, (_, i) => i + 1).find((n) => !days.has(n)) ?? null;
  return { id: latest.id, startedOn: latest.started_on, days, current, done: [...days.values()].filter((d) => d.status === 'done').length };
}
