/**
 * التشفير على الجهاز. من الرمز تُشتقّ قيمتان: واحدة يتحقّق بها الخادم، وأخرى لا تغادر الجهاز
 * وتفتح المفتاح العشوائي الذي تُشفَّر به السجلات. تغيير الرمز يعيد إقفال المفتاح ولا يعيد تشفير السجلات.
 */
export const ITERATIONS = 600_000;
export const MIN_CODE = 6;

export interface Lock {
  salt: string;
  iterations: number;
  wrapped: string;
}

type Bytes = Uint8Array<ArrayBuffer>;
const utf8 = (s: string): Bytes => new TextEncoder().encode(s) as Bytes;
const random = (n: number): Bytes => crypto.getRandomValues(new Uint8Array(n));
export const toB64 = (b: Uint8Array): string => {
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s);
};
export const fromB64 = (s: string): Bytes => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** الأرقام العربية والإنجليزية رمز واحد، فلوحة المفاتيح تختلف بين جهاز وآخر. */
export const normalizeCode = (raw: string): string =>
  raw.normalize('NFKC').trim().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0));

const aes = (raw: Bytes) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

async function seal(key: CryptoKey, plain: Bytes, context: string): Promise<string> {
  const iv = random(12);
  const box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: utf8(context) }, key, plain));
  const out = new Uint8Array(12 + box.length);
  out.set(iv);
  out.set(box, 12);
  return toB64(out);
}
async function unseal(key: CryptoKey, sealed: string, context: string): Promise<Bytes> {
  const all = fromB64(sealed);
  return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12), additionalData: utf8(context) }, key, all.slice(12)));
}

async function derive(code: string, salt: string, iterations: number) {
  const base = await crypto.subtle.importKey('raw', utf8(normalizeCode(code)), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(salt), iterations }, base, 512));
  return { auth: toB64(bits.slice(0, 32)), key: await aes(bits.slice(32)) };
}

export const newMaster = (): Bytes => random(32);

export async function makeLock(code: string, master: Bytes, iterations = ITERATIONS): Promise<Lock & { auth: string }> {
  const salt = toB64(random(16));
  const { auth, key } = await derive(code, salt, iterations);
  return { salt, iterations, auth, wrapped: await seal(key, master, 'master') };
}
export async function tryCode(code: string, lock: Pick<Lock, 'salt' | 'iterations'>) {
  const { auth, key } = await derive(code, lock.salt, lock.iterations);
  return {
    auth,
    /** null = الرمز غير صحيح. */
    open: (wrapped: string): Promise<Bytes | null> => unseal(key, wrapped, 'master').catch(() => null),
  };
}

/** مفتاحان من المفتاح العشوائي: للمحتوى، ولإخفاء أرقام الصفوف (لأن فيها التاريخ). */
export async function rowCipher(master: Bytes) {
  const base = await crypto.subtle.importKey('raw', master, 'HKDF', false, ['deriveKey']);
  const from = (info: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: utf8(info) });
  const content = await crypto.subtle.deriveKey(from('rows'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const names = await crypto.subtle.deriveKey(from('ids'), base, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign']);
  return {
    name: async (table: string, id: string) => toB64(new Uint8Array(await crypto.subtle.sign('HMAC', names, utf8(`${table}/${id}`)))),
    // رقم الصف جزء من التحقّق، فلا يستطيع الخادم تبديل محتوى صفّين
    seal: (name: string, value: unknown) => seal(content, utf8(JSON.stringify(value)), name),
    open: async (name: string, blob: string): Promise<unknown> => JSON.parse(new TextDecoder().decode(await unseal(content, blob, name))),
  };
}
