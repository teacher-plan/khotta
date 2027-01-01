// ينشر التطبيق على Cloudflare: عامل الخزنة (البيانات المشفّرة)، ثم موقع Pages مربوطًا به.
// كل شيء بمفتاح الحساب وحده (Cloudflare Pages: Edit وWorkers Scripts: Edit)، وبلا wrangler،
// لأنها تستعمل مفتاحًا مؤقتًا ثانيًا لا يمرّ عبر وسيط يضيف المفتاح بنفسه.
// إعادة النشر لا تمسّ البيانات المحفوظة.
//
//   npm run build
//   NAFS_CITY="رقم:اسم" (اختياري، من src/content/cities.ts)
//   NODE_USE_ENV_PROXY=1 CLOUDFLARE_API_TOKEN=... npm run release -- <اسم-المشروع>
import { readFileSync } from 'node:fs';
import { pack } from '../cloudflare/pack.mjs';

const project = process.argv[2];
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!/^[a-z0-9-]+$/.test(project ?? '') || !token) throw new Error('يلزم اسم المشروع وCLOUDFLARE_API_TOKEN');
const vaultName = `${project}-data`;
const DATE = '2026-01-01';
const source = (name) => readFileSync(new URL(`../cloudflare/${name}`, import.meta.url), 'utf8');
const module = (name, text) => new File([text], name, { type: 'application/javascript+module' });

async function api(path, init = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, { ...init, headers: { authorization: `Bearer ${token}`, ...init.headers } });
  const data = await res.json();
  if (!data.success) throw new Error(`${path.split('/').slice(3).join('/')}: ${JSON.stringify(data.errors)}`);
  return data.result;
}
const accounts = await api('/accounts');
if (accounts.length !== 1) throw new Error(`المتوقّع حساب واحد، والموجود ${accounts.length}`);
const account = `/accounts/${accounts[0].id}`;
const findVault = async () => (await api(`${account}/workers/durable_objects/namespaces?per_page=100`)).find((n) => n.script === vaultName && n.class === 'Vault');

// ١) الخزنة. تُنشأ قاعدتها مرة واحدة فقط
let vault = await findVault();
const worker = new FormData();
worker.set('metadata', JSON.stringify({
  main_module: 'vault.mjs', compatibility_date: DATE,
  // المدينة الافتراضية للمواقيت: تُعطى مرة واحدة، ثم تبقى مع كل نشر
  keep_bindings: ['plain_text'],
  ...(process.env.NAFS_CITY && { bindings: [{ type: 'plain_text', name: 'CITY', text: process.env.NAFS_CITY }] }),
  ...(!vault && { migrations: { new_tag: 'v1', new_sqlite_classes: ['Vault'] } }),
}));
for (const name of ['vault.mjs', 'alerts.mjs', 'prayer.mjs', 'push.mjs']) worker.set(name, module(name, source(name)));
await api(`${account}/workers/scripts/${vaultName}`, { method: 'PUT', body: worker });
// لا عنوان عامّ لها: لا يصل إليها إلا الموقع
await api(`${account}/workers/scripts/${vaultName}/subdomain`, {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ enabled: false, previews_enabled: false }),
});
vault ??= await findVault();
if (!vault) throw new Error('لم تُنشأ الخزنة');
console.log('الخزنة جاهزة');

// ٢) ربط الموقع بها
await api(`${account}/pages/projects/${project}`, {
  method: 'PATCH',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ deployment_configs: { production: { compatibility_date: DATE, durable_object_namespaces: { VAULT: { namespace_id: vault.id } } } } }),
});

// ٣) الموقع
const { files, headers } = pack(new URL('../dist/', import.meta.url).pathname);
const bundle = new FormData();
bundle.set('metadata', JSON.stringify({ main_module: 'worker.mjs', compatibility_date: DATE }));
bundle.set('worker.mjs', module('worker.mjs', `import { site } from './site.mjs';\nexport default site(${JSON.stringify(files)}, ${JSON.stringify(headers)});\n`));
bundle.set('site.mjs', module('site.mjs', source('site.mjs')));
const packed = new Response(bundle);
const form = new FormData();
form.set('manifest', '{}');
form.set('branch', 'main');
form.set('commit_message', 'release');
form.set('_worker.bundle', new File([await packed.blob()], '_worker.bundle', { type: packed.headers.get('content-type') }));
const result = await api(`${account}/pages/projects/${project}/deployments`, { method: 'POST', body: form });
console.log(`رُفع ${Object.keys(files).length} ملفًا:`, result.latest_stage?.name, result.latest_stage?.status);
