export const CATEGORIES = [
  ['food', 'الأكل'], ['car', 'الوقود والسيارة'], ['home', 'البيت'], ['family', 'العائلة'], ['bills', 'الفواتير'],
  ['health', 'الصحة'], ['shopping', 'التسوق'], ['fun', 'الترفيه'], ['charity', 'الصدقة'], ['other', 'أخرى'],
] as const;
export type Category = (typeof CATEGORIES)[number][0] | 'income' | 'adjust';
export const categoryName = (id: string) =>
  id === 'income' ? 'دخل إضافي' : id === 'adjust' ? 'تصحيح المتبقي' : (CATEGORIES.find(([c]) => c === id)?.[1] ?? 'أخرى');

export const GOAL_KINDS = [['owe', 'دين عليّ'], ['owed', 'دين لي'], ['save', 'ادخار']] as const;
export const GOAL_WORDS = {
  owe: { done: 'سدّدت', left: 'بقي عليك', act: 'سجّل دفعة', move: 'سداد دين', full: 'سُدّد كاملًا' },
  owed: { done: 'رجع إليك', left: 'بقي لك', act: 'سجّل ما رجع', move: 'دين رجع إليك', full: 'رجع كاملًا' },
  save: { done: 'جمعت', left: 'بقي للهدف', act: 'أضف إلى الادخار', move: 'ادخار', full: 'اكتمل الهدف' },
} as const;
