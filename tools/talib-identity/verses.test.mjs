// اختبار حارس الآيات في دالة talib من أول الطلب إلى الردّ، بنموذجٍ وتخزينٍ وهميين (بلا شبكة ولا رصيد):
//   node --no-warnings tools/talib-identity/verses.test.mjs
import {registerHooks} from 'node:module';
registerHooks({resolve(s,c,n){if(s.startsWith('https://esm.sh/'))return {url:'data:text/javascript,export const createClient=()=>globalThis.ADMIN',shortCircuit:true};return n(s,c)}});
const R=new URL('../../',import.meta.url).pathname;
const store={},model={out:null},sent=[];let settings=[];
const q=(rows)=>{const o=new Proxy(()=>{}, {get:(_,k)=>k==='then'?(r)=>r({data:rows,count:0,error:null}):k==='maybeSingle'?async()=>({data:Array.isArray(rows)?rows[0]:rows}):()=>o,apply:()=>o});return o};
globalThis.ADMIN={from:t=>q(t==='ai_settings'?settings:t==='curriculum'?[{id:5142,grade:8,semester:'الفصل الأول',subject:'التربية الإسلامية',unit:'و',lesson:'د',sort:1,page:'10',book_no:1}]:t==='book_sources'?[{base_path:'b',page_count:200,offset_pages:1}]:[]),
 storage:{from:()=>({download:async k=>store[k]?{data:{text:async()=>store[k]}}:{error:1},upload:async(k,b)=>{store[k]=await b.text();return{}},remove:async ks=>{ks.forEach(k=>delete store[k])}})}};
let H;globalThis.Deno={env:{get:k=>k==='SUPABASE_URL'?'http://sb':'x'},serve:h=>{H=h}};
globalThis.fetch=async(u,o)=>{u=String(u);sent.push([u,o?.body]);if(u.includes('openrouter'))return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(model.out)}}],usage:{cost:0}}));if(u.includes('voice.khotati'))return new Response(new Uint8Array(900));if(u.includes('r2-files'))return new Response('{}');return new Response('',{status:404})};
await import(R+'supabase/functions/talib/index.ts');
const call=async b=>(await H(new Request('http://x',{method:'POST',body:JSON.stringify(b)}))).json();
let fail=0;const ok=(n,c,x)=>{if(!c)fail++;console.log(c?'✓':'✗',n,c?'':String(JSON.stringify(x)).slice(0,600))};
const N='(نصّ الآية في كتاب الطالب)';
const bad={title:'ت',steps:[
 {say:'اقرأ الآية',ops:[{t:'box',text:'﴿إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ﴾'}]},
 {say:'قال تعالى: "قل هو الله احدا الله الصمد"',ops:[{t:'text',text:'﴿يا أيها الذين آمنوا إن جاءكم فاسق بخبر فتبينوا﴾'}]},
 {say:'س',ops:[{t:'note',text:'﴿إن الطالب المجتهد يفوز في كل اختبار دائما﴾'},{t:'math',text:'3 + 4 = 7'}]}]};
const flat=x=>JSON.stringify(x);
model.out=structuredClone(bad);let t0=performance.now();
let a=await call({action:'ask',q:'اشرح'});console.log('ms',Math.round(performance.now()-t0));
ok('ask: السليمة كما هي',a.steps[0].ops[0].text===bad.steps[0].ops[0].text,a);
ok('ask: المحرّفة صُحّحت',a.steps[1].ops[0].text.includes('بِنَبَإٍ')&&!flat(a).includes('بخبر'),a.steps[1]);
ok('ask: «قال تعالى» بلا قوسين صُحّحت',a.steps[1].say.includes('أَحَدٌ'),a.steps[1]);
ok('ask: المجهولة لا تُعرض',a.steps[2].ops[0].text===N,a.steps[2]);
ok('ask: الحساب لم يتغيّر',a.steps[2].ops[1].text==='3 + 4 = 7');
let e=await call({action:'explain',id:5142});const saved=store['talib/explain/v1/5142.json'];
ok('explain: حُفظ مصحّحاً',saved&&!saved.includes('بخبر')&&!saved.includes('المجتهد يفوز')&&!e.cached,saved||e);
store['talib/explain/v1/5142.json']=flat({id:'5142',steps:bad.steps});sent.length=0;
e=await call({action:'explain',id:5142});ok('explain: القديم المحفوظ يُصحَّح عند العرض بلا نموذج',e.cached&&!flat(e).includes('بخبر')&&!sent.some(x=>x[0].includes('openrouter')),e);
await call({action:'tts',id:5142,i:1});const vb=sent.find(x=>x[0].includes('voice.khotati'));ok('الصوت يقرأ النصّ المصحّح المعروض',vb&&JSON.parse(vb[1]).text===e.steps[1].say,sent);
// آية طويلة تتجاوز الحدّ
const {QURAN_TEXT}=await import(R+'supabase/functions/_shared/quranText.ts');const dayn=QURAN_TEXT.split('\n').find(l=>l.startsWith('2|282|')).split('|')[2];
model.out={title:'ط',steps:[{say:'س',ops:[{t:'text',text:'﴿'+dayn+'﴾'}]}]};a=await call({action:'ask',q:'x'});const lt=a.steps[0].ops[0].text;
ok('الطويلة تُقصّ عند كلمة كاملة وتُغلق',lt.endsWith(' …﴾')&&dayn.startsWith(lt.slice(1,-3))&&dayn[lt.length-4]===' ',lt);
model.out={title:'x',steps:[{say:'أ<<b>script>ب 3 < 5',ops:[]}]};a=await call({action:'ask',q:'x'});ok('الوسوم المتداخلة تُحذف وعلامة أصغر من تبقى',a.steps[0].say==='أب 3 < 5',a);
// v2
settings=[{key:'talib_v2',value:'all'}];for(const k in store)delete store[k];
const ch=(q,c)=>({q,choices:c.map((t,i)=>({t,ok:i===0,fb:'f'}))});
model.out={title:'ت',minutes:10,steps:[...bad.steps,
 {ph:'exit',say:'سؤال محرّف',ops:[],check:ch('أي الآيتين صحيحة؟',['﴿قُلْ هُوَ اللَّهُ أَحَدٌ﴾','﴿قُلْ هُوَ اللَّهُ وَاحِدٌ﴾'])},
 {ph:'exit',say:'سؤال ضبط',ops:[],check:ch('أي الضبطين صحيح؟',['﴿قُلْ هُوَ اللَّهُ أَحَدٌ﴾','﴿قُلْ هُوَ اللَّهُ أَحَدٍ﴾'])},
 {ph:'exit',say:'سؤال سليم',ops:[],check:{...ch('ما معنى ﴿اللَّهُ الصَّمَدُ﴾؟',['المقصود','البعيد']),remedy:[{say:'ر',ops:[{t:'text',text:'﴿قل هو الله واحد﴾'}]}]}}]};
for(let i=0;i<3;i++)e=await call({action:'explain',id:5142});const v2=JSON.parse(store['talib/explain/v2/5142.json']||'{"steps":[]}');
ok('v2: ثلاثة أجزاء محفوظة ومصحّحة',v2.steps.length===18&&!flat(v2).includes('بخبر'),v2);
ok('v2: السؤال المحرّف حُذف وبقيت خطوته',v2.steps[3].say==='سؤال محرّف'&&!v2.steps[3].check);
ok('v2: سؤال الضبط حُذف',!v2.steps[4].check,v2.steps[4]);
ok('v2: السؤال السليم بقي وعلاجه صُحّح',v2.steps[5].check?.choices.length===2&&v2.steps[5].check.choices[0].ok&&v2.steps[5].check.remedy[0].ops[0].text.includes('أَحَدٌ'),v2.steps[5]);
ok('v2: التعليمات تصل النموذج',sent.some(x=>x[0].includes('openrouter')&&x[1].includes('الآيات القرآنية: تُكتب')));
// الدروس اليدوية: لا تغيير
const fs=await import('node:fs');const {guardLesson}=await import(R+'supabase/functions/talib/verses.ts');
for(const f of ['4893','9986','10064']){const j=JSON.parse(fs.readFileSync(`${R}talib/lessons/${f}.json`));ok('درس يدوي بلا تغيير '+f,flat(guardLesson(j,'m'))===flat(j)||Object.keys(j).length===0);}
console.log(fail?'فشل '+fail:'الكل ناجح');process.exitCode=fail?1:0;
