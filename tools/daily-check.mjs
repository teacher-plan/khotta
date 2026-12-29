#!/usr/bin/env node
// الفحص اليومي للمنصّة (٢٥ ديسمبر، طلب الأستاذ عيسى): يعمل من GitHub Actions قبل الدوام،
// ولا يراسل الأستاذ في تلغرام إلا عند وجود مشكلة. لا يستهلك رصيد OpenRouter ولا حدّ Claude.
// السجلّ علنيّ: لا يُطبع فيه إلا أسماء الصفحات والدوال والأعداد، لا بيانات معلّمين ولا نصوص أخطاء.
import { execFile } from 'node:child_process';
const REF = 'mkdsnnfkkdwdkywnwnjh', TOKEN = process.env.SUPABASE_ACCESS_TOKEN, API = `https://api.supabase.com/v1/projects/${REF}`;
const VERIFY = '.claude/skills/khotta-verify/scripts/verify.cjs';
const PAGES = [['صفحة الترويج', 'https://khotati.com/landing.html'], ['صفحة التسجيل', 'https://khotati.com/subscribe.html'], ['منصّة المعلّم', 'https://khotati.com/cycle1.html'],
  ['لوحة الإدارة', 'https://khotati.com/manager.html'], ['الأسئلة الشائعة', 'https://khotati.com/faq.html'], ['صفحة اسأل', 'https://khotati.com/ask.html'],
  ['أنشطة الاحتياط', 'https://khotati.com/activities/index.html'], ['خُطّة الطالب', 'https://talib.khotati.com/']];
const problems = [], notes = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const verify = (url) => new Promise((ok) => execFile('node', [VERIFY, url, '--quick', '--json'], { timeout: 150000, maxBuffer: 1 << 24 }, (e, out) => {
  try { ok(JSON.parse(out).fail); } catch { ok(['تعذّر إكمال الفحص']); }
}));
async function pages() {
  const queue = [...PAGES];
  await Promise.all([0, 1, 2].map(async () => {
    for (let p; (p = queue.shift());) {
      let bad = await verify(p[1]);
      // انقطاعٌ عابر لا يستحقّ رسالة: لا يُبلَّغ إلا ما تكرّر بعد دقيقة
      if (bad.length) { await wait(60000); const again = await verify(p[1]); bad = bad.filter((x) => again.includes(x)); }
      console.log(`${bad.length ? '✗' : '✓'} ${p[0]}`); bad.slice(0, 4).forEach((b) => problems.push(`${p[0]}: ${b}`));
    }
  }));
}
const auth = { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' };
async function logs() {
  // نعدّ كل النداءات مع أخطائها: صفر نداءات يعني أن القراءة نفسها معطّلة، لا أن الدوال سليمة
  const sql = `select log_attributes['request.pathname'] as path, countIf(toInt32OrZero(log_attributes['response.status_code']) >= 500) as n, countIf(toInt32OrZero(log_attributes['response.status_code']) > 0) as total from logs where source = 'function_edge_logs' group by path order by n desc limit 200`;
  const end = new Date(), start = new Date(end - 24 * 3600e3 + 60e3);
  const r = await fetch(`${API}/analytics/endpoints/logs?` + new URLSearchParams({ sql, iso_timestamp_start: start.toISOString(), iso_timestamp_end: end.toISOString() }), { headers: auth });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !Array.isArray(j.result)) { problems.push(`لم أستطع قراءة سجلّ الدوال (${r.status}${j.error ? ' ' + String(j.error.message || j.error).slice(0, 160) : ''})`); return; }
  const by = {}; let total = 0;
  for (const x of j.result) { total += Number(x.total); if (+x.n) { const f = String(x.path).split('/').pop(); by[f] = (by[f] || 0) + Number(x.n); } }
  console.log(`نداءات الدوال في ٢٤ ساعة: ${total}`);
  if (!total) { problems.push('سجلّ الدوال فارغ في آخر ٢٤ ساعة: إمّا أن القراءة معطّلة أو أن الدوال لا تُستدعى'); return; }
  console.log('أخطاء الخادم في الدوال خلال ٢٤ ساعة:', JSON.stringify(by));
  for (const [f, n] of Object.entries(by)) (n >= 3 ? problems : notes).push(`الدالة ${f}: ${n} خطأ في آخر ٢٤ ساعة`);
}
async function db() {
  const query = `select
    (select coalesce(json_agg(json_build_object('job', jobname, 'n', n)), '[]') from (select j.jobname, count(*) n from cron.job_run_details r join cron.job j using (jobid) where r.start_time > now() - interval '24 hours' and r.status = 'failed' group by 1) f) as failed_jobs,
    (select round(extract(epoch from now() - max(checked_at)) / 3600)::int from public.health_checks) as health_age_h,
    (select count(*)::int from public.emergency_alerts where created_at > now() - interval '24 hours') as alerts,
    round(pg_database_size(current_database()) / 1048576.0)::int as db_mb`;
  const r = await fetch(`${API}/database/query`, { method: 'POST', headers: auth, body: JSON.stringify({ query }) });
  const j = await r.json().catch(() => null), d = Array.isArray(j) && j[0];
  if (!d) { problems.push(`لم أستطع قراءة حالة قاعدة البيانات (${r.status})`); if (j && j.message) console.log(String(j.message).slice(0, 200)); return; }
  console.log('القاعدة:', JSON.stringify(d));
  for (const f of d.failed_jobs) problems.push(`المهمة المجدولة ${f.job} فشلت ${f.n} مرة في آخر ٢٤ ساعة`);
  if (d.health_age_h === null || d.health_age_h > 3) problems.push(`فحص الصحة المستمرّ متوقّف منذ ${d.health_age_h ?? '؟'} ساعة`);
}
let srv;
async function ops(body) {
  srv ||= (async () => {
    const keys = await (await fetch(`${API}/api-keys?reveal=true`, { headers: auth })).json();
    const key = keys.find((k) => k.name === 'service_role').api_key;
    console.log(`::add-mask::${key}`);
    return key;
  })();
  const r = await fetch(`https://${REF}.supabase.co/functions/v1/system-health-check`, { method: 'POST', headers: { Authorization: `Bearer ${await srv}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return { r, j: await r.json().catch(() => ({})) };
}
// رصيد OpenRouter (٢٩ ديسمبر، طلب الأستاذ عيسى بعد أن نفد دون علمه): تنبيهٌ عند أقل من ٥ دولارات، يتكرّر يومياً حتى يُشحن.
// المبلغ يُرسل في تلغرام فقط ولا يُطبع في السجلّ العلنيّ.
const LOW_USD = 5, LOW = 'رصيد OpenRouter منخفض', EMPTY = 'رصيد OpenRouter نفد، وخدمات الذكاء الجديدة متوقّفة';
let lowDetail = '';
async function credit() {
  const { r, j } = await ops({ balance: true });
  if (!r.ok || typeof j.remaining !== 'number') { problems.push(`لم أستطع قراءة رصيد OpenRouter (${r.status})`); return; }
  const low = j.remaining < LOW_USD, empty = j.remaining < 0.05;
  console.log(`رصيد OpenRouter: ${low ? 'منخفض' : 'كافٍ'}`);
  if (!low) return;
  problems.unshift(empty ? EMPTY : LOW);
  lowDetail = `${empty ? '' : `: بقي ${j.remaining.toFixed(2)} دولار`}. الشحن من openrouter.ai/settings/credits`;
}
async function notify(text) {
  const { r, j } = await ops({ notify: text });
  if (!r.ok || !j.sent) throw new Error(`لم تصل رسالة تلغرام (${r.status})`);
  console.log('وصلت رسالة تلغرام');
}
const safe = (f, name) => f().catch((e) => problems.push(`تعذّر ${name}: ${e.message.slice(0, 120)}`));
await Promise.all([safe(pages, 'فحص الصفحات'), safe(logs, 'فحص سجلّ الدوال'), safe(db, 'فحص القاعدة'), safe(credit, 'فحص الرصيد')]);
if (notes.length) console.log('ملاحظات لا تستدعي رسالة:\n' + notes.join('\n'));
console.log(problems.length ? 'مشكلات:\n' + problems.join('\n') : '✓ لا مشكلات اليوم');
if (process.env.TEST_ALERT === 'true') await notify('✅ تجربة التنبيه اليومي لمنصّة خُطّة: الرسائل تصلك هنا، ولن تصلك إلا عند وجود مشكلة.');
else if (problems.length) await notify(`⚠️ الفحص اليومي لمنصّة خُطّة وجد ${problems.length === 1 ? 'مشكلة' : 'مشكلات (' + problems.length + ')'}:\n\n` + problems.slice(0, 15).map((p) => '• ' + p + (p === LOW || p === EMPTY ? lowDetail : '')).join('\n')
  + (problems.every((p) => p === LOW || p === EMPTY) ? '' : '\n\nأرسل هذه الرسالة إلى Claude في محادثة «خطة 1» ليصلحها.'));
