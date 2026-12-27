// خُطّة الطالب بلا إنترنت (٢٦ ديسمبر). القاعدة: الشبكة أولاً دائماً، والمحفوظ عند انقطاعها أو بطئها،
// فلا يرى الطالب نسخةً قديمة ما دام متصلاً. الصوت والصور والخطوط: المحفوظ أولاً توفيراً للبيانات.
const C='talib-1',ROOT=new URL('./',self.location).href;
const SHELL=['./','play/','plan/','sums/','exams/','kh.js?v=8','learn/app.js','learn/learn.css','learn/index.json','lessons/index.json','exams/exam.js','exams/exam.css','exams/figs.js','exams/pv.js','exams/daily.html','card.js?v=1','offline.json?v=1','manifest.json?v=2','app/icon-192.png?v=2',
  ...['salem','maryam','hamad','noura'].flatMap(b=>['calm','wave','cheer','think','oops','show'].map(p=>`chars/${b}-${p}.svg`))];
const FONTS=['https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@400;500;600;700;800&family=Harmattan:wght@400;500;600;700&display=swap','https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;600;700;800&family=Harmattan:wght@500;600;700&display=swap','https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;600;700;800&display=swap'];
// مفتاح واحد للصفحة كيفما طُلبت: x.html وx وx?v=3، والمجلد وindex.html
const key=u=>{u=new URL(u);u.hash='';if(u.origin===location.origin){u.search='';u.pathname=u.pathname.replace(/index(\.html)?$/,'').replace(/\.html$/,'');}return u.href;};
// الاستجابة المحوَّلة (redirect) يرفضها المتصفّح للصفحات، فتُنسخ
const clean=async r=>r.redirected?new Response(await r.blob(),{status:200,headers:r.headers}):r;
async function keep(url,r){if(!r||r.status!==200)return;try{const c=await caches.open(C);await c.put(key(url),await clean(r));}catch(_){}}
const hit=u=>caches.open(C).then(c=>c.match(key(u),{ignoreVary:true}));

self.addEventListener('install',e=>{self.skipWaiting();
  e.waitUntil((async()=>{
    await Promise.all(SHELL.map(async f=>{try{await keep(ROOT+f,await fetch(new Request(ROOT+f,{cache:'no-cache'})));}catch(_){}}));
    await Promise.all(FONTS.map(async f=>{try{const r=await fetch(f,{mode:'cors'}),t=await r.clone().text();await keep(f,r);
      // العربي واللاتيني فقط
      const u=[...t.matchAll(/\/\* (arabic|latin) \*\/[^}]*url\(([^)]+)\)/g)].map(m=>m[2]);
      await Promise.all([...new Set(u)].map(async x=>{if(!await hit(x))await keep(x,await fetch(x,{mode:'cors'}));}));}catch(_){}}));
  })());});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('talib-')&&k!==C)await caches.delete(k);
  await self.clients.claim();})()));

const OFF=`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>بلا إنترنت</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;font-family:'Baloo Bhaijaan 2',system-ui,sans-serif;background:#fff;color:#12315C"><h1 style="margin:0 0 6px;font-size:28px">هذه الصفحة غير محفوظة</h1><p style="margin:0 0 20px;font-size:18px;line-height:1.7">أنت الآن بلا إنترنت. افتحها مرة واحدة وأنت متصل، أو احفظ صفّك كاملاً من الإعدادات.</p><a href="${ROOT}" style="background:#FFC53D;color:#12315C;font-weight:800;font-size:18px;text-decoration:none;border-radius:18px;padding:12px 26px">الرئيسية</a></body></html>`;
// سفاري لا يشغّل الصوت إلا بجزءٍ من الملف (206)
async function part(r,req){const g=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');if(!g)return r;
  const b=await r.blob(),n=b.size,s=g[1]?+g[1]:Math.max(0,n-+g[2]),e=g[1]&&g[2]?Math.min(+g[2],n-1):n-1;
  if(s>=n)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${n}`}});
  return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':r.headers.get('content-type')||'audio/mpeg','Content-Range':`bytes ${s}-${e}/${n}`,'Accept-Ranges':'bytes','Content-Length':String(e-s+1)}});}
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const mine=q.url.startsWith(ROOT),font=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(q.url);
  if(!mine&&!font)return;
  if(font){e.respondWith((async()=>{const h=await hit(q.url);if(h)return h;const r=await fetch(q.url,{mode:'cors'});e.waitUntil(keep(q.url,r.clone()));return r;})());return;}
  if(/\.(webp|png|svg|mp3)(\?|$)/.test(q.url)){e.respondWith((async()=>{
    const h=await hit(q.url);if(h)return part(h,q);
    const r=await fetch(q);if(r.status===200)e.waitUntil(keep(q.url,r.clone()));return r;})());return;}
  e.respondWith((async()=>{
    const net=fetch(q).then(r=>{if(r.status===200)e.waitUntil(keep(q.url,r.clone()));return r;});net.catch(()=>{});
    try{return await Promise.race([net,new Promise((_,j)=>setTimeout(j,4000))]);}
    catch(_){const h=await hit(q.url);if(h)return h;
      try{return await net;}catch(x){if(q.mode==='navigate')return new Response(OFF,{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});throw x;}}
  })());});
