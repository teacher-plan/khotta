/** إرسال إشعار Web Push: محتواه مشفّر للجهاز وحده (RFC 8291)، والمرسل موثّق بمفتاح الخزنة (RFC 8292). */
const utf8 = (s) => new TextEncoder().encode(s);
export const toB64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const fromB64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...parts) => new Uint8Array(parts.flatMap((p) => [...p]));

/** خدمات الإشعارات المعروفة وحدها، فلا يُرسل الخادم إلى عنوان غيرها. */
const SERVICES = /^https:\/\/(web\.push\.apple\.com|[\w-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.notify\.windows\.com)\//;
export const validSub = (s) =>
  typeof s?.endpoint === 'string' && s.endpoint.length < 1000 && SERVICES.test(s.endpoint) && /^[\w-]{87}$/.test(s.p256dh ?? '') && /^[\w-]{22}$/.test(s.auth ?? '');

export async function newVapid() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { jwk: await crypto.subtle.exportKey('jwk', pair.privateKey), key: toB64(await crypto.subtle.exportKey('raw', pair.publicKey)) };
}

async function derive(secret, salt, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}
/** fixed للاختبار بقيم المعيار فقط. */
export async function seal(sub, text, fixed) {
  const curve = { name: 'ECDH', namedCurve: 'P-256' };
  const mine = fixed?.pair ?? (await crypto.subtle.generateKey(curve, true, ['deriveBits']));
  const salt = fixed?.salt ?? crypto.getRandomValues(new Uint8Array(16));
  const theirs = fromB64(sub.p256dh);
  const sender = new Uint8Array(await crypto.subtle.exportKey('raw', mine.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, curve, false, []) }, mine.privateKey, 256));
  const secret = await derive(shared, fromB64(sub.auth), join(utf8('WebPush: info\0'), theirs, sender), 32);
  const key = await crypto.subtle.importKey('raw', await derive(secret, salt, utf8('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await derive(secret, salt, utf8('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(utf8(text), [2])));
  return join(salt, [0, 0, 16, 0, sender.length], sender, body);
}

export async function pushRequest(sub, text, { jwk, key }, contact, ttl) {
  const part = (o) => toB64(utf8(JSON.stringify(o)));
  const claim = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 6 * 3600, sub: contact })}`;
  const signer = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const token = `${claim}.${toB64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, signer, utf8(claim)))}`;
  return {
    method: 'POST',
    headers: { authorization: `vapid t=${token}, k=${key}`, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(ttl), urgency: 'high' },
    body: await seal(sub, text),
  };
}
