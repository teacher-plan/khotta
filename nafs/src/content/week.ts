import type { DayPart } from '../data/schema.ts';

export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const PARTS: [DayPart, string][] = [['morning', 'صباحًا'], ['noon', 'ظهرًا'], ['evening', 'مساءً'], ['night', 'ليلًا']];

/** اقتراحات لنهاية الأسبوع، فيها راحة وصلة وحركة، يأخذ منها المستخدم ما يريد ويعدّله. */
export const SUGGESTIONS: { title: string; part: DayPart }[] = [
  { title: 'فطور على مهل', part: 'morning' },
  { title: 'مشي في مكان مفتوح', part: 'evening' },
  { title: 'زيارة أو جلسة مع الأهل', part: 'evening' },
  { title: 'قيلولة أو راحة بلا هاتف', part: 'noon' },
  { title: 'هواية أحبّها', part: 'noon' },
  { title: 'الهاتف خارج الغرفة', part: 'night' },
];
