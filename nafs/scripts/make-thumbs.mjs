// يصوّر كل تمرين عند أوضح لحظة فيه إلى public/moves/{id}.webp. شغّله بعد make-moves.
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { MOVES } from '../src/content/moves.ts';

const sheet = process.argv[2]; // مجلد لصور أربع لحظات من كل تمرين، للمراجعة بالعين
const server = await createServer({ server: { port: 4188 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 240, height: 240 } });
await page.goto('http://localhost:4188/icons/favicon.svg');
await page.goto('about:blank');
await page.goto('http://localhost:4188/');
await page.evaluate(async () => {
  document.body.innerHTML = '<canvas style="position:fixed;inset:0;width:240px;height:240px"></canvas>';
  document.documentElement.style.background = document.body.style.background = 'transparent';
  const { Stage } = await import('/src/body/stage.ts');
  globalThis.stage = new Stage(document.querySelector('canvas'));
});
const shoot = async (part) => {
  await page.evaluate((p) => new Promise((ok) => {
    stage.seek(p);
    requestAnimationFrame(() => requestAnimationFrame(ok));
  }), part);
  const png = await page.locator('canvas').screenshot({ omitBackground: true });
  return Buffer.from(await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = new OffscreenCanvas(240, 240);
    c.getContext('2d').drawImage(img, 0, 0, 240, 240);
    const blob = await c.convertToBlob({ type: 'image/webp', quality: 0.8 });
    return btoa(String.fromCharCode(...new Uint8Array(await blob.arrayBuffer())));
  }, png.toString('base64')), 'base64');
};
let total = 0;
for (const m of MOVES) {
  await page.evaluate((c) => stage.load(c), m.clip);
  const image = await shoot(m.at ?? 0.5);
  total += image.length;
  writeFileSync(new URL(`../public/moves/${m.id}.webp`, import.meta.url), image);
  if (sheet) for (const p of [0, 0.25, 0.5, 0.75]) writeFileSync(`${sheet}/${m.id}-${p * 100}.webp`, await shoot(p));
}
console.log(`${MOVES.length} صورة، ${Math.round(total / 1024)} ك.ب`);
await browser.close();
await server.close();
process.exit(0);
