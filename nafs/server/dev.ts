/** خادم التطوير المحلي: يشغّل منطق الدالة نفسه دون Deno ودون اتصال خارجي. */
import { createServer } from 'node:http';
import { createApp } from '../supabase/functions/_shared/app.ts';

const PORT = Number(process.env.PORT ?? 8787);
const app = createApp((name) => process.env[name]);

createServer(async (req, res) => {
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  const out = app(new Request(`http://localhost:${PORT}${req.url ?? '/'}`, { method: req.method, headers }));
  res.writeHead(out.status, Object.fromEntries(out.headers));
  res.end(await out.text());
}).listen(PORT, '127.0.0.1', () => console.log(`الخادم المحلي: http://localhost:${PORT}/health`));
