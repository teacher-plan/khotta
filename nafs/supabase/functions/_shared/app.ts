/**
 * منطق الخادم بواجهات الويب القياسية وحدها، فيعمل نفسه في Supabase (Deno)
 * وفي خادم التطوير (Node) وفي الاختبارات.
 */
import { loadConfig, type ReadEnv } from './env.ts';

const BASE_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  vary: 'Origin',
};

export function createApp(read: ReadEnv): (req: Request) => Response {
  return (req) => {
    let allowedOrigin: string;
    try {
      ({ allowedOrigin } = loadConfig(read));
    } catch (err) {
      // للسجلّ اسم المتغيّر الناقص، وللمتصفّح رمز عام
      console.error(err instanceof Error ? err.message : 'config error');
      return json(500, { error: 'server_misconfigured' });
    }

    const origin = req.headers.get('origin');
    // المتصفّح يرسل Origin مع الطلبات العابرة؛ أصلٌ غير أصلنا يُرفض
    if (origin && origin !== allowedOrigin) return json(403, { error: 'origin_not_allowed' });
    const cors: Record<string, string> = origin
      ? { 'access-control-allow-origin': origin }
      : {};

    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          vary: 'Origin',
          'access-control-allow-methods': 'GET, OPTIONS',
          'access-control-allow-headers': 'content-type, authorization',
        },
      });
    }

    // في Supabase يسبق المسارَ اسمُ الدالة (/api/health)، ومحليًا يصل كما هو
    const path = new URL(req.url).pathname.replace(/^\/api(?=\/|$)/, '') || '/';
    if (path !== '/health') return json(404, { error: 'not_found' }, cors);
    if (req.method !== 'GET') return json(405, { error: 'method_not_allowed' }, { ...cors, allow: 'GET, OPTIONS' });
    return json(200, { ok: true, service: 'nafs' }, cors);
  };
}

function json(status: number, body: unknown, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...BASE_HEADERS, ...extra } });
}
