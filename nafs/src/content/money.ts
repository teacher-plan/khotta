/** الأقسام الجاهزة. القيمة المحفوظة مع المصروف هي id، فلا يُغيَّر. shown: تظهر من البداية. */
export interface Section {
  id: string;
  name: string;
  icon: string;
  color: string;
  shown: boolean;
}
export const SECTIONS: Section[] = [
  { id: 'home', name: 'البيت', icon: 'home', color: 'blue', shown: true },
  { id: 'bills', name: 'الفواتير', icon: 'receipt', color: 'amber', shown: true },
  { id: 'car', name: 'السيارة', icon: 'car', color: 'orange', shown: true },
  { id: 'food', name: 'الأكل والمقاضي', icon: 'food', color: 'slate', shown: true },
  { id: 'fun', name: 'الترفيه', icon: 'game', color: 'green', shown: true },
  { id: 'shopping', name: 'التسوق', icon: 'bag', color: 'purple', shown: true },
  { id: 'health', name: 'الصحة', icon: 'heart', color: 'pink', shown: false },
  { id: 'transport', name: 'المواصلات', icon: 'bus', color: 'teal', shown: false },
  { id: 'family', name: 'العائلة', icon: 'people', color: 'brown', shown: false },
  { id: 'charity', name: 'الصدقة', icon: 'gift', color: 'teal', shown: false },
  { id: 'other', name: 'أخرى', icon: 'tag', color: 'slate', shown: false },
];
export const SPECIAL: Record<string, string> = { income: 'دخل إضافي', adjust: 'تصحيح المتبقي' };

/** [اللون، درجته الداكنة خلف النصّ الأبيض، اسمه] */
export const COLORS: Record<string, [string, string, string]> = {
  blue: ['#2f74f5', '#2466e0', 'أزرق'],
  amber: ['#f59a0c', '#9a5b00', 'ذهبي'],
  orange: ['#f9661a', '#b8420a', 'برتقالي'],
  slate: ['#64748b', '#566479', 'رمادي'],
  green: ['#79c41a', '#477a0b', 'أخضر'],
  purple: ['#8b4df5', '#7a3fe0', 'بنفسجي'],
  pink: ['#ec3d96', '#c21f74', 'وردي'],
  teal: ['#16b3a4', '#0b776d', 'فيروزي'],
  brown: ['#b7794a', '#8a5429', 'بنّي'],
};
export const ICON_NAMES: [string, string][] = [
  ['home', 'بيت'], ['receipt', 'فاتورة'], ['car', 'سيارة'], ['food', 'أكل'], ['game', 'لعبة'], ['bag', 'حقيبة'], ['heart', 'قلب'], ['bus', 'حافلة'],
  ['people', 'ناس'], ['gift', 'هدية'], ['tag', 'بطاقة'], ['phone', 'هاتف'], ['book', 'كتاب'], ['plane', 'سفر'], ['cup', 'قهوة'], ['star', 'نجمة'],
];

export const GOAL_KINDS = [['owe', 'دين عليّ'], ['owed', 'دين لي'], ['save', 'ادخار']] as const;
export const GOAL_WORDS = {
  owe: { done: 'سدّدت', left: 'بقي عليك', act: 'سجّل دفعة', full: 'سُدّد كاملًا' },
  owed: { done: 'رجع إليك', left: 'بقي لك', act: 'سجّل ما رجع', full: 'رجع كاملًا' },
  save: { done: 'جمعت', left: 'بقي للهدف', act: 'أضف إلى الادخار', full: 'اكتمل الهدف' },
} as const;
