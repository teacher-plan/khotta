// يرسم أيقونات التطبيق من favicon.svg. شغّله فقط عند تغيير الرسم: npm run icons
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const dir = new URL('../public/icons/', import.meta.url);
const svg = readFileSync(new URL('favicon.svg', dir), 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512], ['maskable-512', 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  await page.screenshot({ path: new URL(`${name}.png`, dir).pathname });
}
await browser.close();
