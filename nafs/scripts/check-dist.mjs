// يفحص ناتج البناء: لا أسرار، ولا روابط لخدمات خارجية، وملفات التطبيق كاملة.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const problems = [];
for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'adhkar/gap.mp3', 'adhkar/kursi.mp3']) {
  if (!existsSync(new URL(f, dist))) problems.push(`ملف ناقص: ${f}`);
}
const SECRETS = [/SERVICE_ROLE/i, /GEMINI_API_KEY/i, /AIza[\w-]{30,}/, /sb_secret_/, /eyJ[\w-]{20,}\.eyJ/];
for (const f of readdirSync(dist, { recursive: true })) {
  if (!/\.(js|css|html|webmanifest)$/.test(f)) continue;
  const text = readFileSync(new URL(f, dist), 'utf8');
  for (const re of SECRETS) if (re.test(text)) problems.push(`ما يشبه سرًّا في ${f}: ${re}`);
  if (/\.(html|css)$/.test(f) && /(?:src|href)=["']?https?:|url\(["']?https?:/.test(text)) problems.push(`مورد خارجي في ${f}`);
}
if (!readFileSync(new URL('index.html', dist), 'utf8').includes('Content-Security-Policy')) problems.push('سياسة المحتوى ناقصة');
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('✓ ناتج البناء سليم: لا أسرار ولا موارد خارجية');
