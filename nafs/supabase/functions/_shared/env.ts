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

/** المطلوب في هذه المرحلة وحدها؛ مفاتيح Supabase وGemini تُضاف هنا حين تُستعمل. */
export function loadConfig(read: ReadEnv): ServerConfig {
  const allowedOrigin = read('ALLOWED_ORIGIN')?.trim() ?? '';
  if (!isOrigin(allowedOrigin)) throw new ConfigError(['ALLOWED_ORIGIN']);
  return { allowedOrigin };
}
