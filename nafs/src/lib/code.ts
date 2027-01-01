import { MIN_CODE, normalizeCode } from '../data/crypto.ts';

/** سبب رفض الرمز، أو نصّ فارغ إن قُبل. */
export function weakCode(raw: string): string {
  const code = normalizeCode(raw);
  if (code.length < MIN_CODE) return 'ستة أحرف أو أرقام على الأقل.';
  if (/^(.)\1+$/.test(code) || '01234567890'.includes(code) || '09876543210'.includes(code)) return 'هذا الرمز سهل التخمين. اختر غيره.';
  return '';
}
