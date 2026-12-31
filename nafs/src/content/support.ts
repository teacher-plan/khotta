/** أرقام الطوارئ العامة. رقم عُمان مؤكّد من عدة مصادر، ومنها إرشادات السفر الأمريكية. */
export const EMERGENCY: { zone: string; country: string; number: string }[] = [
  { zone: 'Asia/Muscat', country: 'سلطنة عُمان', number: '9999' },
  { zone: 'Asia/Riyadh', country: 'السعودية', number: '911' },
  { zone: 'Asia/Dubai', country: 'الإمارات', number: '999' },
  { zone: 'Asia/Qatar', country: 'قطر', number: '999' },
  { zone: 'Asia/Bahrain', country: 'البحرين', number: '999' },
  { zone: 'Asia/Kuwait', country: 'الكويت', number: '112' },
];

/** المنطقة الزمنية تقترح البلد دون طلب الموقع. عند الشك تُعرض عُمان أولًا. */
export function emergencyFirst(zone: string): typeof EMERGENCY {
  const here = EMERGENCY.findIndex((e) => e.zone === zone);
  if (here <= 0) return EMERGENCY;
  return [EMERGENCY[here]!, ...EMERGENCY.filter((_, i) => i !== here)];
}

export const SIGNS = [
  'تشعر أن الأمر خارج عن إرادتك مع محاولات متكرّرة.',
  'يؤثّر في عملك أو نومك أو علاقاتك أو عبادتك.',
  'ضيق شديد أو حزن يستمرّ أكثر من أسبوعين.',
  'تستعمله لتسكين ألم أو ذكرى قديمة مؤذية.',
];
