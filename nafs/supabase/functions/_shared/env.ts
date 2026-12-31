/** قراءة أسرار الخادم والتحقّق منها. الأخطاء تذكر الاسم فقط، ولا تذكر القيمة أبدًا. */

export type ReadEnv = (name: string) => string | undefined;

export class ConfigError extends Error {
  readonly names: string[];
  constructor(names: string[]) {
    super(`إعدادات ناقصة أو غير صحيحة على الخادم: ${names.join(', ')}`);
    this.name = 'ConfigError';
    this.names = names;
  }
}

export interface ServerConfig {
  allowedOrigin: string;
}

function isOrigin(value: string): boolean {
  try {
    return new URL(value).origin === value;
  } catch {
    return false;
  }
}

/** لكل خدمة تحتاج مفاتيح (Supabase، وGemini لاحقًا): تُطلب عند استعمالها فقط. */
export function requireSecrets<K extends string>(read: ReadEnv, names: readonly K[]): Record<K, string> {
  const missing = names.filter((n) => !read(n)?.trim());
  if (missing.length) throw new ConfigError(missing);
  return Object.fromEntries(names.map((n) => [n, read(n)!.trim()])) as Record<K, string>;
}

export function loadConfig(read: ReadEnv): ServerConfig {
  const allowedOrigin = read('ALLOWED_ORIGIN')?.trim() ?? '';
  if (!isOrigin(allowedOrigin)) throw new ConfigError(['ALLOWED_ORIGIN']);
  return { allowedOrigin };
}
