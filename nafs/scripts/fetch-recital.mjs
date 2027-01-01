// يجلب تسجيلات الأذكار ويقصّها إلى public/adhkar/{id}.mp3. يحتاج إلى ffmpeg. شغّله مرة قبل البناء:
//   npm run recital
// الملفات خارج المستودع العام، لأن موقع حصن المسلم لا يذكر رخصة لتسجيلاته. التطبيق شخصي.
// القرآن: مشاري العفاسي من Islamic Network (يسمح بالتنزيل الشخصي غير التجاري).
// الأحاديث: حمد الدريهم من موقع حصن المسلم. و«أمسينا وأمسى الملك لله» من أرشيف الإنترنت، إذ لا توجد كاملة فيه.
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const out = new URL('../public/adhkar/', import.meta.url).pathname;
const ayat = (from, to = from) => Array.from({ length: to - from + 1 }, (_, i) => [`https://cdn.islamic.network/quran/audio/64/ar.alafasy/${from + i}.mp3`]);
const hisn = (n, from, to) => [[`http://www.hisnmuslim.com/audio/ar/${n}.mp3`, from, to]];
const BISMILLAH = ayat(1);
// [الرابط، من ثانية، إلى ثانية]. القصّ يزيل قول القارئ «ثلاث مرات» و«إذا أصبح» ونحوه
const PARTS = {
  kursi: ayat(262),
  'baqara-end': ayat(292, 293),
  ikhlas: [...BISMILLAH, ...ayat(6222, 6225)],
  falaq: [...BISMILLAH, ...ayat(6226, 6230)],
  nas: [...BISMILLAH, ...ayat(6231, 6236)],
  'mulk-am': hisn(77, 0.85, 41.15),
  'mulk-pm': [['https://archive.org/download/adkarMassae/adkar-massae.mp3', 1.25, 71.6]],
  'bika-am': hisn(78, 1.05, 12.4),
  'bika-pm': hisn(78, 14.75, 22.95),
  sayyid: hisn(79, 0.8, 26.7),
  afiya: hisn(84, 0.1, 35.9),
  ghayb: hisn(85, 0.6, 20.8),
  bismillah: hisn(86, 0.3, 9.6),
  subhan: hisn(91, 0, 3.7),
  tahlil: hisn(93, 0.45, 11),
  juwayriya: hisn(94, 0.25, 12.4),
  tammat: hisn(97, 0.45, 6.06),
};
// معدّل ثابت وإطارات مستقلة، فتوصل الملفات ببعضها داخل التطبيق ويُعرف زمن كل ذكر من حجمه
const MP3 = ['-vn', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-y'];
const quiet = ['-hide_banner', '-nostdin'];

await mkdir(out, { recursive: true });
const dir = await mkdtemp(join(tmpdir(), 'recital-'));
const got = new Map();
const source = (url) => {
  if (!got.has(url))
    got.set(url, (async () => {
      const r = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      const file = join(dir, url.replace(/\W+/g, '-'));
      await writeFile(file, Buffer.from(await r.arrayBuffer()));
      return file;
    })());
  return got.get(url);
};
let total = 0;
try {
  await Promise.all(Object.entries(PARTS).map(async ([id, parts]) => {
    const files = await Promise.all(parts.map(([url]) => source(url)));
    const cut = parts.map(([, from, to], i) => `[${i}:a]${to ? `atrim=${from}:${to},asetpts=PTS-STARTPTS,` : ''}aresample=24000,aformat=channel_layouts=mono[a${i}]`);
    const joined = `${cut.join(';')};${parts.map((_, i) => `[a${i}]`).join('')}concat=n=${parts.length}:v=0:a=1`;
    const inputs = files.flatMap((f) => ['-i', f]);
    const { stderr } = await run('ffmpeg', [...quiet, ...inputs, '-filter_complex', `${joined},loudnorm=print_format=json`, '-f', 'null', '-']);
    const gain = -17 - Number(/"input_i" : "([-\d.]+)"/.exec(stderr)[1]);
    await run('ffmpeg', [...quiet, ...inputs, '-filter_complex', `${joined},volume=${gain}dB,alimiter=limit=0.9:level=false,afade=t=in:d=0.03`, ...MP3, join(out, `${id}.mp3`)]);
    total += (await readFile(join(out, `${id}.mp3`))).length;
  }));
  await run('ffmpeg', [...quiet, '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '0.5', ...MP3, join(out, 'gap.mp3')]);
} catch (e) {
  console.error(String(e).slice(-1500));
  process.exitCode = 1;
} finally {
  await rm(dir, { recursive: true, force: true, maxRetries: 5 });
}
if (!process.exitCode) console.log(`${Object.keys(PARTS).length} ذكرًا، ${Math.round(total / 1024)} ك.ب، ${Math.round(total / 6000)} ثانية`);
