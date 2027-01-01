/** حواجز وقت البناء: تمنع تسرّب الأسرار، وتحصر من تخاطبه الواجهة. */

const FORBIDDEN = /SECRET|SERVICE_ROLE|GEMINI|PRIVATE|PASSWORD/i;

/** كل متغيّر يبدأ بـ VITE_ يُكتب داخل ملفات الواجهة، فلا يُقبل منه ما يشبه السرّ. */
export function assertNoPublicSecrets(env: Record<string, string>): void {
  const bad = Object.keys(env).filter((k) => k.startsWith('VITE_') && FORBIDDEN.test(k));
  // أسماء فقط، ولا تُطبع القيم
  if (bad.length) throw new Error(`متغيّرات سرّية في الواجهة: ${bad.join(', ')} — مكانها الخادم.`);
}

/** لا يُقبل في الواجهة إلا المفتاح العام الجديد؛ المفاتيح القديمة (JWT) لا يُميَّز سرّها من عامّها بالنظر. */
export function assertPublishableKey(key: string | undefined): void {
  if (key?.trim() && !key.trim().startsWith('sb_publishable_'))
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY يجب أن يبدأ بـ sb_publishable_ — لا تضع مفتاحًا سرّيًا هنا.');
}

export function originOf(name: string, raw: string | undefined): string | null {
  if (!raw?.trim()) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error(`${name} ليس عنوانًا صحيحًا.`);
  }
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new Error(`${name} يجب أن يبدأ بـ https.`);
  }
  return url.origin;
}

export function contentSecurityPolicy(origins: (string | null)[]): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "media-src 'self' blob:",
    ['connect-src', "'self'", ...origins.filter(Boolean)].join(' '),
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}
