// ربط تجارب «المختبر الافتراضي» بدروسها (٣١ ديسمبر — طلب الأستاذ عيسى).
// يقرأ فهرس التجارب من lab/index.html ودروس الفصل الثاني من tools/exam-bank/bank/lessons، ويكتب LAB_MAP في cycle1.html.
// الربط باسم الدرس لا برقمه: ترقيم المختبر من الكتاب، وقد يخالف ترقيم المنصّة (أحياء ١١ مثلاً)، فتُذكر الاستثناءات في FIX.
// التشغيل بعد أي تجربة جديدة: node tools/lab-map.cjs   والتحقّق فقط: node tools/lab-map.cjs --check
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..');
const FIX={osmo11:['5-4'],potato11:['5-4'],plasmo11:['5-4'],agar11:['5-4'],tissue11:['6-1'],potom11:['6-2'],vessel11:['7-1'],blood11:['7-3'],hemat11:['7-3'],spiro11:['8-1']};
const lat=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const h=fs.readFileSync(R+'/lab/index.html','utf8');
// المصفوفة P تنتهي عند قوسها المقابل، مع تجاوز ما بين علامات الاقتباس
const at=h.indexOf('[',h.indexOf('\nvar P='));let end=at,d=0,q='';
for(;end<h.length;end++){const c=h[end];if(q){if(c==='\\')end++;else if(c===q)q='';}else if('\'"`'.includes(c))q=c;else if(c==='[')d++;else if(c===']'&&!--d)break;}
if(at<1||end>=h.length)throw Error('لم أجد فهرس التجارب');
const P=Function('return '+h.slice(at,end+1))(),errs=[],map={},T={};let n=0;
// «٦-٢ إلى ٦-٤» مدى، و«٧-٢ و٧-٣» قائمة، وما بعد «استقصاء/نشاط/مهارة» رقم نشاط لا درس
function nums(s){s=lat(s).split(/،|استقصاء|نشاط|مهارة/)[0];const r=s.match(/(\d+)-(\d+)\s*إلى\s*(\d+)-(\d+)/);if(r){const o=[];for(let i=+r[2];i<=+r[4];i++)o.push(r[1]+'-'+i);return o;}return s.match(/\d+-\d+/g)||[];}
for(const p of P){
  const S=JSON.parse(fs.readFileSync(`${R}/tools/exam-bank/bank/lessons/g${p.g}.json`)).subjects[p.s],by={};
  S['الفصل الثاني'].forEach(u=>u.lessons.forEach(l=>{const x=lat(l.lesson).match(/^\s*(\d+-\d+)\s+(.+)$/);if(x)by[x[1]]=l.lesson.replace(/^\s*[\d٠-٩]+-[\d٠-٩]+\s+/,'').trim();}));
  const M=map[p.g+'|'+p.s]={};
  for(const u of p.u)for(const e of u[2]){n++;T[e[0]]=[e[2],e[3]];
    const k=FIX[e[0]]||nums(e[1]);if(!k.length)errs.push(e[0]+': بلا رقم درس ('+e[1]+')');
    k.forEach(x=>{if(!by[x])errs.push(`${e[0]}: لا درس ${x} في ${p.s} ${p.g}`);else(M[by[x]]=M[by[x]]||[]).push(e[0]);});
    if(!fs.existsSync(`${R}/lab/thumbs/${e[0]}.jpg`))errs.push(e[0]+': بلا صورة');}
}
if(errs.length){console.error(errs.join('\n'));process.exit(1);}
const block='/*LAB_MAP*/const LAB_T='+JSON.stringify(T)+',LAB_L='+JSON.stringify(map)+';/*END_LAB_MAP*/',re=/\/\*LAB_MAP\*\/[\s\S]*?\/\*END_LAB_MAP\*\//;
const f=R+'/cycle1.html',c=fs.readFileSync(f,'utf8');if(!re.test(c)){console.error('لا موضع لـ LAB_MAP في cycle1.html');process.exit(1);}
const out=c.replace(re,()=>block),L=Object.values(map).reduce((a,x)=>a+Object.keys(x).length,0);
if(process.argv.includes('--check')){if(out!==c){console.error('الربط في cycle1.html قديم: شغّل node tools/lab-map.cjs');process.exit(1);}}
else fs.writeFileSync(f,out);
if(process.argv.includes('-v'))for(const k in map)for(const l in map[k])console.log(k,'|',l,'=>',map[k][l].map(e=>T[e][0]).join(' ؛ '));
console.log(`✓ ${n} تجربة مربوطة بـ ${L} درساً (${(block.length/1024).toFixed(0)}ك)`);
