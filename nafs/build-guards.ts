/** حواجز وقت البناء: تمنع تسرّب الأسرار، وتحصر من تخاطبه الواجهة. */

const FORBIDDEN = /SECRET|SERVICE_ROLE|GEMINI|PRIVATE|PASSWORD/i;

/** كل متغيّر يبدأ بـ VITE_ يُكتب داخل ملفات الواجهة، فلا يُقبل منه ما يشبه السرّ. */
export function assertNoPublicSecrets(env: Record<string, string>): void {
  const bad = Object.keys(env).filter((k) => k.startsWith('VITE_') && FORBIDDEN.test(k));
  // أسماء فقط، ولا تُطبع القيم
  if (bad.length) throw new Error(`متغيّرات سرّية في الواجهة: ${bad.join(', ')} — مكانها الخادم.`);
}

export function apiOrigin(raw: string | undefined): string | null {
  if (!raw?.trim()) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error('VITE_API_BASE_URL ليس عنوانًا صحيحًا.');
  }
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new Error('VITE_API_BASE_URL يجب أن يبدأ بـ https.');
  }
  return url.origin;
}

export function contentSecurityPolicy(api: string | null): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${api ? ` ${api}` : ''}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}
