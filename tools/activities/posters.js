// node posters.js keys.. | W H k out
const { chromium } = require('playwright'); const fs = require('fs');
const [,, out, W, H, k, q, ...keys] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  let i = 0; const work = async () => { const p = await b.newPage({ viewport: { width: +W, height: +H } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('C', m.text()));
    await p.goto('http://localhost:8841/tools/activities/shot.html');
    while (i < keys.length) { const key = keys[i++]; try { const u = await p.evaluate(async ([key, k, q]) => { window.__SHOT.k = k; document.body.innerHTML = '<div id=h style="position:fixed;inset:0"></div>'; await document.fonts.load('40px Lalezar', 'قمر'); const w = World.mount(document.getElementById('h'), key); const c = w.shot(2.2); const u = c.toDataURL('image/webp', q); w.destroy(); return u; }, [key, +k, +q]); fs.writeFileSync(`${out}/${key}.webp`, Buffer.from(u.split(',')[1], 'base64')); } catch (e) { console.log(key, e.message.slice(0, 300)); } } };
  await Promise.all([work(), work(), work(), work()]); await b.close();
})();
