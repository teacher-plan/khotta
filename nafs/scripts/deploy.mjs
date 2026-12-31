// يرفع dist إلى مشروع Cloudflare Pages موجود، بطلب واحد وبمفتاح الحساب وحده.
// الملفات مضمّنة في عامل صغير يقدّمها، فلا حاجة إلى الرفع على مراحل كما تفعل wrangler
// (تلك تستعمل مفتاحًا مؤقتًا ثانيًا لا يمرّ عبر وسيط يضيف المفتاح بنفسه).
//
//   npm run build
//   NODE_USE_ENV_PROXY=1 CLOUDFLARE_API_TOKEN=... node scripts/deploy.mjs <اسم-المشروع>
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';

const project = process.argv[2];
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!/^[a-z0-9-]+$/.test(project ?? '') || !token) throw new Error('يلزم اسم المشروع وCLOUDFLARE_API_TOKEN');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
};
const dist = new URL('../dist/', import.meta.url);
const files = {};
for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || entry.name === '_headers') continue;
  const full = `${entry.parentPath}/${entry.name}`.replaceAll('//', '/');
  const type = TYPES[extname(entry.name)];
  if (!type) throw new Error(`نوع غير معروف: ${entry.name}`);
  const body = readFileSync(full);
  files[`/${full.slice(dist.pathname.length)}`] = [type, createHash('sha256').update(body).digest('hex').slice(0, 16), body.toString('base64')];
}

// public/_headers لا يُطبَّق على العامل، فتُقرأ منه الترويسات نفسها
const headers = Object.fromEntries(
  readFileSync(new URL('_headers', dist), 'utf8').split('\n').filter((l) => l.startsWith('  ')).map((l) => l.trim().split(/:\s*/, 2)),
);
const worker = `const FILES = ${JSON.stringify(files)};
const HEADERS = ${JSON.stringify(headers)};
export default {
  fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: HEADERS });
    const { pathname } = new URL(request.url);
    const path = pathname === '/' ? '/index.html' : pathname;
    if (!Object.hasOwn(FILES, path)) return new Response('404', { status: 404, headers: HEADERS });
    const [type, hash, body] = FILES[path];
    const etag = '"' + hash + '"';
    const h = { ...HEADERS, 'content-type': type, etag, 'cache-control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' };
    if ((request.headers.get('if-none-match') ?? '').includes(etag)) return new Response(null, { status: 304, headers: h });
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(body), (c) => c.charCodeAt(0)), { headers: h });
  },
};
`;

async function api(path, init) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, { ...init, headers: { authorization: `Bearer ${token}` } });
  const data = await res.json();
  if (!data.success) throw new Error(JSON.stringify(data.errors));
  return data.result;
}

const accounts = await api('/accounts');
if (accounts.length !== 1) throw new Error(`المتوقّع حساب واحد، والموجود ${accounts.length}`);

const bundle = new FormData();
bundle.set('metadata', JSON.stringify({ main_module: 'worker.js', compatibility_date: '2026-01-01' }));
bundle.set('worker.js', new File([worker], 'worker.js', { type: 'application/javascript+module' }));
const packed = new Response(bundle);
const form = new FormData();
form.set('manifest', '{}');
form.set('branch', 'main');
form.set('commit_message', 'release');
form.set('_worker.bundle', new File([await packed.blob()], '_worker.bundle', { type: packed.headers.get('content-type') }));
const result = await api(`/accounts/${accounts[0].id}/pages/projects/${project}/deployments`, { method: 'POST', body: form });
console.log(`رُفع ${Object.keys(files).length} ملفًا:`, result.latest_stage?.name, result.latest_stage?.status);
