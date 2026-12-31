import { afterEach, describe, expect, it, vi } from 'vitest';
import { assertNoPublicSecrets, assertPublishableKey, contentSecurityPolicy, originOf } from '../build-guards.ts';
import { requireSecrets } from '../supabase/functions/_shared/env.ts';
import { createApp } from '../supabase/functions/_shared/app.ts';

const ORIGIN = 'https://app.test';
const app = createApp((n) => (n === 'ALLOWED_ORIGIN' ? ORIGIN : undefined));
const call = (path: string, init?: RequestInit) => app(new Request(`https://api.test${path}`, init));
afterEach(() => vi.restoreAllMocks());

describe('الخادم', () => {
  it('يجيب عن الصحة بالمسارين', async () => {
    for (const p of ['/health', '/api/health']) {
      const res = call(p, { headers: { origin: ORIGIN } });
      expect(res.status).toBe(200);
      expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN);
      expect(res.headers.get('cache-control')).toBe('no-store');
    }
  });
  it('يرفض الأصل الغريب والمسار المجهول والطريقة غير المسموحة', () => {
    const evil = call('/health', { headers: { origin: 'https://evil.test' } });
    expect(evil.status).toBe(403);
    expect(evil.headers.has('access-control-allow-origin')).toBe(false);
    expect(call('/health', { method: 'OPTIONS', headers: { origin: 'https://evil.test' } }).status).toBe(403);
    expect(call('/anything').status).toBe(404);
    expect(call('/health', { method: 'POST' }).status).toBe(405);
  });
  it('الإعداد الخاطئ لا يكشف القيمة لا للمتصفّح ولا للسجلّ', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = createApp(() => 'قيمة-سرّية')(new Request('https://api.test/health'));
    expect(res.status).toBe(500);
    expect(await res.text()).toBe('{"error":"server_misconfigured"}');
    expect(JSON.stringify(log.mock.calls)).toContain('ALLOWED_ORIGIN');
    expect(JSON.stringify(log.mock.calls)).not.toContain('قيمة-سرّية');
  });
});

describe('مفاتيح الخادم', () => {
  it('الناقص يُذكر باسمه وحده', () => {
    const read = (n: string) => (n === 'SUPABASE_URL' ? 'https://x.test' : '');
    expect(() => requireSecrets(read, ['SUPABASE_URL', 'GEMINI_API_KEY'])).toThrow(/: GEMINI_API_KEY$/);
    expect(requireSecrets(read, ['SUPABASE_URL'])).toEqual({ SUPABASE_URL: 'https://x.test' });
  });
});

describe('حواجز البناء', () => {
  it('ترفض السرّ في الواجهة دون طباعة قيمته', () => {
    expect(() => assertNoPublicSecrets({ VITE_GEMINI_API_KEY: 'abc123' })).toThrow('VITE_GEMINI_API_KEY');
    expect(() => assertNoPublicSecrets({ VITE_GEMINI_API_KEY: 'abc123' })).not.toThrow('abc123');
    expect(() => assertNoPublicSecrets({ VITE_API_BASE_URL: 'https://x.test' })).not.toThrow();
  });
  it('لا تقبل إلا المفتاح العام', () => {
    expect(() => assertPublishableKey('')).not.toThrow();
    expect(() => assertPublishableKey('sb_publishable_x')).not.toThrow();
    expect(() => assertPublishableKey('sb_secret_x')).toThrow('sb_publishable_');
    expect(() => assertPublishableKey('eyJabc')).not.toThrow('eyJabc');
    expect(() => assertPublishableKey('eyJabc')).toThrow();
  });
  it('لا تقبل عنوانًا غير مشفّر خارج الجهاز', () => {
    expect(originOf('X', '')).toBeNull();
    expect(originOf('X', 'http://localhost:8787')).toBe('http://localhost:8787');
    expect(() => originOf('X', 'http://x.test')).toThrow('https');
  });
  it('لا يُسمح بالاتصال إلا بالخادم المضبوط', () => {
    expect(contentSecurityPolicy([null, null])).toContain("connect-src 'self';");
    expect(contentSecurityPolicy([null, 'https://x.test'])).toContain("connect-src 'self' https://x.test;");
  });
});
