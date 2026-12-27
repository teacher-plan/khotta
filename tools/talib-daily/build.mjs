// «تحدّي اليوم» (٢٧ ديسمبر): يجمع من صفحات الاختبارات الأسئلةَ التي تُفهم وحدها وتُصحَّح آلياً،
// ويكتبها في talib/exams/daily/<الصف>-<الفصل>.json. أعد تشغيله بعد إضافة اختبارات: node tools/talib-daily/build.mjs
import fs from 'fs';import vm from 'vm';import path from 'path';import {fileURLToPath} from 'url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'../../talib/exams/'),O=R+'daily/';
const figs=fs.readFileSync(R+'figs.js','utf8');
const AR='٠١٢٣٤٥٦٧٨٩',plain=h=>String(h||'').replace(/<(svg|style)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/\s+/g,' ').trim();
const pic=h=>/<(img|svg|table)\b/.test(h||'');
// كلمات تحيل إلى نصٍّ أو جزءٍ سابق غير ظاهر
const REF=/السابق|أعلاه|الفقرة|النص\b|النصّ|القصيدة|الأبيات|البيت|القصة|المقال|الخطبة|استمع|سمعت|الاستماع|نفسه|المقطع|الجملة رقم|الحوار|\b(text|passage|listen|hear|story|paragraph|email|article|above|speaker|conversation|dialogue|read)\b/i;
const FIG=/الشكل|الجدول|المخطط|الصورة|الرسم|الخريطة|المجاور|الآتي[ةه]? تمثل|picture|chart|map|table/i;
// العناوين والأرقام في أول السؤال («أولًا: الأسئلة الموضوعية ١)»، «Vocabulary · Items…») لا معنى لها خارج الامتحان
const HEAD=/^\s*(?:(?:تابع\s*)?السؤال\s+\S+\s*[:：]?\s*)?(?:(?:أولا|أولًا|أولاً|ثانيًا|ثانياً|ثالثًا|ثالثاً|رابعًا|رابعاً)\s*[:：−\-]?\s*)?(?:الأسئلة الموضوعية\s*[:：]?\s*)?/;
const NUM=/^\s*(?:\(?[0-9٠-٩]{1,2}\s*[).\-–]+\s*)?/;
const DEG=/^\s*\(?\s*[0-9٠-٩]{1,2}\s*\)?\s*درج(?:ة|ات)\s*\)?\s*[:：]?\s*/;
const lead=t=>t.replace(HEAD,'').replace(DEG,'').replace(NUM,'');
const LATER=/^\(?\s*([ب-ي]ـ?|جـ|هـ|[b-hB-H]|[2-9]|ii+|iv)\s*[).\-–](\s|$)/;
// يحذف البادئة نفسها من نص HTML من غير أن يمسّ الوسوم
function strip(h){
  h=h.replace(/<(span|div|b|strong)[^>]*class="[^"]*\bsec\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g,'').replace(/\((?:حُوّلت|بدل التظليل)[^)]*\)/g,'');
  for(const r of [HEAD,DEG,NUM,/^\s*(?:\(?(?:[أ-ي]ـ?)\s*[).\-–]+\s*)/,NUM])for(let k=0;k<3;k++){const m=/^((?:\s*<(?!svg|img|table)[^>]+>)*)([^<]*)/.exec(h);if(!m||!m[2].trim())break;const n=m[2].replace(r,'');if(n===m[2])break;h=m[1]+n+h.slice(m[0].length);}
  return h.replace(/^((?:\s*<(?!svg|img|table|br)[^>]+>)*)(?:\s*<br\s*\/?>)+/,'$1').trim();}
const KEY=['m','t','k','o','a','s','p','opts','tiers','each','one','cols','f','alt','steps','any','all','tpl','eqOk','pre','partial'];
// الإنجليزية: فراغات النحو والمفردات داخل فقرة؛ تُؤخذ الجملة التي فيها الفراغ وحدها (والتي قبلها إن خلت من الفراغات)
function cloze(q){
  if(q.k!=='mc'||!/class="sec">[^<]*(Grammar|Vocabulary)/.test(q.t||'')||!/blank cur/.test(q.t))return null;
  const p=[...(q.t+(q.f||'')).matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m=>m[1]).find(x=>/blank cur/.test(x));if(!p)return null;
  const S=p.replace(/<br\s*\/?>/g,' ').split(/(?<=[.?!])\s+(?=(?:<b>)?[A-Z<‘“"'])/),i=S.findIndex(x=>/blank cur/.test(x));let t=S[i];
  if((t.match(/class="blank/g)||[]).length!==1||plain(t).split(' ').length<5)return null;
  if(i>0&&!/class="blank/.test(S[i-1])&&plain(S[i-1]).length<140)t=S[i-1]+' '+t;
  if(/<img|<table/.test(t)||(t.match(/<b>/g)||[]).length!==(t.match(/<\/b>/g)||[]).length)return null;
  return {...q,f:undefined,t:'<span class="ins">Choose the correct option.</span><div class="psg"><p>'+t.trim().replace(/(<span class="blank cur">)[^<]*/,'$1?')+'</p></div>'};
}
const out={},why={};const no=(w)=>{why[w]=(why[w]||0)+1;return false;};
function ok(q,sj,en){
  if(!['mc','nums','sels','yn'].includes(q.k))return no('kind');
  if(q.say||q.au||q.tr||q.fn||q.up||q.vec||q.line||q.tpl||q.steps)return no('special');
  if(!q.s||!q.s.length)return no('nosol');
  const t=plain(q.t),all=t+' '+plain(q.f),has=pic(q.t)||pic(q.f);
  if((!/^(ar|isl)$/.test(sj)||q.k!=='mc')&&!en&&LATER.test(lead(t))||/تابع/.test(t))return no('laterpart');
  if(REF.test(t))return no('ref');
  if(FIG.test(all)&&!has)return no('nofig');
  if(all.length<14)return no('short');
  if(all.length>330)return no('long');
  if(q.k==='mc'&&(q.o.length<2||q.o.some(o=>plain(o).length>110)))return no('opts');
  if(q.k!=='mc'&&(q.p.length>4||plain(q.p.map(p=>p.l||'').join(' ')).length>(en?140:320)))return no('parts');
  if(en&&/>\s*Reading/.test(q.t))return no('reading');
  if(q.k==='nums'&&q.p.some(p=>typeof p.a!=='number'))return no('numa');
  if(typeof q.a==='function'||JSON.stringify(q).length>14000)return no('big');
  return true;}
for(const f of fs.readdirSync(R).filter(f=>/^g\d+-[a-z0-9]+-\d{4}.*\.html$/.test(f)).sort()){
  const h=fs.readFileSync(R+f,'utf8'),m=/^g(\d+)-([a-z0-9]+)-(\d{4})/.exec(f),term=/-s2(-|\.)/.test(f)?2:1;
  
  const el=new Proxy(function(){},{get:()=>el,apply:()=>el,set:()=>true}),w={document:el,location:{pathname:'/exams/'+f},console,navigator:{}};w.window=w;
  vm.runInNewContext(figs+'\n;'+[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n;'),w);
  const E=w.EXAM,G=((out[m[1]+'-'+term]??={})[m[2]]??=[]);
  E.Q.forEach((q,i)=>{const cz=E.lang==='en'?cloze(q):null;if(cz){if(!q.s||!q.s.length||q.o.some(o=>plain(o).length>40))return no('cloze');q=cz;}else if(!ok(q,m[2],E.lang==='en'))return;const x={};KEY.forEach(k=>{if(q[k]!==undefined)x[k]=q[k];});
    x.t=strip(x.t);if(plain(x.t).length+plain(x.f).length<10)return no('short');
    if(E.lang==='en')x.en=1;x.from=f.replace('.html','')+'#'+(i+1);x.y=+m[3];
    const sig=plain(q.t)+JSON.stringify(q.o||q.p.map(p=>p.l));if(G.some(z=>z.sig===sig))return no('dup');G.push({sig,x});});}
// خلطٌ ثابت: الترتيب نفسه في كل بناء ما لم تتغيّر الأسئلة، فيرى طلاب الصف الواحد التحدّي نفسه
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0;};
fs.mkdirSync(O,{recursive:true});
for(const k in out){const o={};for(const s of Object.keys(out[k]).sort())if(out[k][s].length>=5)o[s]=out[k][s].map(z=>z.x).sort((a,b)=>hash(a.from)-hash(b.from));
  const j=JSON.stringify(o);fs.writeFileSync(O+k+'.json',j);console.log(k,Math.round(j.length/1024)+'K',Object.entries(o).map(([s,a])=>s+':'+a.length).join(' '));}
console.log(why);
