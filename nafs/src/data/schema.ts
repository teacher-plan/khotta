/** أشكال البيانات. أسماء الحقول هي أسماء الأعمدة نفسها، فلا تحويل عند المزامنة. */

export type Situation = 'seen' | 'memory' | 'urge' | 'talk' | 'stress';
export type Tool = 'breath' | 'senses' | 'wave' | 'activity' | 'contact' | 'reminder';
export type Factor =
  | 'stress' | 'sad' | 'bored' | 'alone' | 'tired' | 'late' | 'phone' | 'seen' | 'talk' | 'free';
export type DayPart = 'morning' | 'noon' | 'evening' | 'night';
export type CheckinKind = 'morning' | 'evening';
export type Prayer = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface Tables {
  settings: {
    reminders_on: boolean;
    hidden_reminders: string[];
    weekend_days: number[];
    delay_minutes: number;
    help_tools: Tool[];
  };
  checkins: {
    day: string;
    kind: CheckinKind;
    mood: number | null;
    urge: number | null;
    stress: number | null;
    expects_trigger: boolean | null;
    intention: string | null;
    strong_urge: boolean | null;
    exposed: boolean | null;
    helped: string[];
    note: string | null;
  };
  moments: {
    day: string;
    kind: 'situation' | 'lapse';
    situation: Situation | null;
    factors: Factor[];
    next_step: string | null;
  };
  help_sessions: {
    day: string;
    situation: Situation | null;
    tools: Tool[];
    minutes: number;
    outcome: 'lower' | 'same' | 'higher' | null;
  };
  programs: { started_on: string };
  program_days: {
    program_id: string;
    day_number: number;
    status: 'done' | 'skipped';
    on_day: string;
    reflection: string | null;
  };
  goals: { title: string; done: boolean };
  activities: { title: string; weekday: number; part: DayPart };
  /** «خطتي»: سبب واحد (when فارغ)، وجمل «إذا… فسوف…». */
  plan: { when: string | null; text: string };
  /** صلاة أو ورد في يوم. ما لم يُسجَّل لا صفّ له. */
  worship: { day: string; item: Prayer | CheckinKind | 'quran'; how: 'group' | 'alone' | 'late' | 'done' };
  /** أدعية كتبها بكلماته. */
  duas: { text: string };
  /** المال. المبالغ بالبيسة. */
  money_setup: { payday: number };
  money_entries: { day: string; kind: 'in' | 'out'; amount: number; category: string; note: string | null };
  /** دخل أو التزام يتكرّر كل شهر من from حتى until (ولا تدخل فيه)، فتغييره لا يغيّر ما مضى. */
  money_fixed: { title: string; kind: 'in' | 'out'; amount: number; from: string; until: string | null };
  /** قسم أنشأه، أو تعديله على قسم جاهز. at للترتيب. */
  money_sections: { name: string; icon: string; color: string; shown: boolean; at: number };
  money_goals: { title: string; kind: 'owe' | 'owed' | 'save'; total: number };
  /** kind منسوخ من الدين أو الهدف، فيبقى الحساب صحيحًا بعد حذفه. والسحب من الادخار سالب. */
  money_moves: { goal_id: string; kind: 'owe' | 'owed' | 'save'; day: string; amount: number; counted: boolean };
  /** تمارينه: ما سجّله، وجلسات ركّبها، وكم يومًا يريد في الأسبوع. title منسوخ فيبقى بعد حذف الجلسة. */
  move_log: { day: string; title: string; minutes: number; note: string | null };
  move_sessions: { title: string; moves: string[]; work: number; rest: number; rounds: number };
  move_setup: { days: number };
  weekly_reviews: {
    week_start: string;
    went_well: string | null;
    was_hard: string | null;
    next_focus: string | null;
  };
}

export type TableName = keyof Tables;

/** بترتيب الإدخال: الأصل قبل ما يعتمد عليه. والحذف بعكسه. */
export const TABLES = [
  'settings', 'checkins', 'moments', 'help_sessions', 'programs',
  'program_days', 'goals', 'activities', 'plan', 'worship', 'duas',
  'money_setup', 'money_sections', 'money_entries', 'money_fixed', 'money_goals', 'money_moves', 'move_setup', 'move_sessions', 'move_log', 'weekly_reviews',
] as const satisfies readonly TableName[];

export const ALL_TOOLS: Tool[] = ['breath', 'senses', 'wave', 'activity', 'contact', 'reminder'];

export const DEFAULT_SETTINGS: Tables['settings'] = {
  reminders_on: true,
  hidden_reminders: [],
  weekend_days: [5, 6],
  delay_minutes: 10,
  help_tools: ALL_TOOLS,
};

export const LIMITS = { note: 500, intention: 200, next_step: 200, goal: 120, activity: 80, review: 300, reason: 200, plan: 120, dua: 300, money: 80, section: 24 } as const;
