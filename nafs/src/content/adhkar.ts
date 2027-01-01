import type { CheckinKind, Prayer } from '../data/schema.ts';
import data from './adhkar.json';

export interface Dhikr {
  id: string;
  /** morning وevening للأذكار، وما عداهما أبواب الأدعية. */
  places: string[];
  kind: string;
  text: string;
  reference: string;
  times: number;
  note: string | null;
}
const ALL: Dhikr[] = data.items;
export const adhkarOf = (kind: CheckinKind) => ALL.filter((d) => d.places.includes(kind));
export const duasIn = (topic: string) => ALL.filter((d) => d.places.includes(topic));

/** مواضع يختلف فيها لفظ القارئ عن النصّ المكتوب، فتُعرض معه حتى لا يتحيّر من يقرأ. */
export const HEARD: Record<string, string> = {
  'bika-pm': 'وإليك المصير',
  sayyid: 'وأبوء بذنبي فاغفر لي',
  afiya: 'أسألك العفو والعافية في الدنيا والآخرة … اللهم استر عوراتي',
};

export const DUA_TOPICS = [
  ['patience', 'الصبر والعون'],
  ['firm', 'العفاف والثبات'],
  ['forgive', 'المغفرة'],
  ['whole', 'أدعية جامعة'],
] as const;

export const ADHKAR_TITLE: Record<CheckinKind, string> = { morning: 'أذكار الصباح', evening: 'أذكار المساء' };
export const PRAYERS: [Prayer, string][] = [['fajr', 'الفجر'], ['dhuhr', 'الظهر'], ['asr', 'العصر'], ['maghrib', 'المغرب'], ['isha', 'العشاء']];
export const HOW = [['group', 'في جماعة'], ['alone', 'منفردًا'], ['late', 'قضاءً']] as const;

/** كلمات عامة كتبناها، وليست مأثورة، وتُعرض بهذا الوصف. واحد لكل يوم من الأسبوع. */
const PLAIN = [
  'يا الله، كن معي في يومي هذا. أعنّي على ما يصعب عليّ، ولا تكلني إلى نفسي.',
  'اللهم ارزقني صبرًا جميلًا وقلبًا مطمئنًا، وأعنّي على خطوة صغيرة أثبت عليها اليوم.',
  'يا رب، إن ضعفت فقوّني، وإن تعثّرت فخذ بيدي وردّني إليك ردًّا جميلًا.',
  'اللهم أبعد عني ما يبعدني عنك، واشغل وقتي وقلبي بما ينفعني.',
  'يا رب، أنت تعلم ما أجاهده وإن لم يعلمه غيرك. فآنس وحدتي، وأعنّي، وكن معي.',
  'اللهم اجعل لي من كل ضيق مخرجًا، وصبّرني حتى يهدأ قلبي.',
  'الحمد لله على كل خطوة أعنتني عليها. اللهم زدني صبرًا، وبارك لي في يومي.',
];
/** دعاءان لليوم: مأثور يدور على بابي الصبر والثبات، وآخر بكلمات عامة. */
export function duaOfDay(day: string) {
  const n = Math.round(Date.parse(day) / 86_400_000);
  const list = [...duasIn('patience'), ...duasIn('firm')];
  return { dhikr: list[n % list.length]!, plain: PLAIN[n % PLAIN.length]! };
}
