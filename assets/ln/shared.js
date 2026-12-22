// مشترك بين صفحات الترويج الجديدة: الإحالة، والأسعار الحيّة، ومواد الصفوف، وعدّ الزيارات.
(function(){
const U='https://mkdsnnfkkdwdkywnwnjh.supabase.co';
const K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1rZHNubmZra2R3ZGt5d253bmpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMDk0MDgsImV4cCI6MjA5NDU4NTQwOH0.girscgcDBxUi2O1kWjD5Q_Uc-6bJZEtuAa_tpZlazQo';
const post=(p,b,h)=>fetch(U+'/rest/v1/'+p,{method:'POST',headers:Object.assign({apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},h||{}),body:JSON.stringify(b||{})});
const ar=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);
window.LN={ar,still:matchMedia('(prefers-reduced-motion: reduce)').matches,
// مواد الفصل الثاني كما هي في جدول curriculum (٢٢ ديسمبر ٢٠٢٦) — 2013 درساً
SUBJ:{"1":["أحب لغتي","الرياضيات","العلوم","اللغة الإنجليزية","الهوية والمواطنة","ديني حياتي"],"2":["أحب لغتي","الرياضيات","العلوم","اللغة الإنجليزية","الهوية والمواطنة","ديني حياتي"],"3":["أحب لغتي","الرياضيات","العلوم","اللغة الإنجليزية","الهوية والمواطنة","ديني حياتي","عالمي الرقمي"],"4":["أحب لغتي","الرياضيات","العلوم","اللغة الإنجليزية","الهوية والمواطنة","ديني حياتي"],"5":["التربية الإسلامية","الدراسات الاجتماعية","الرياضيات","العلوم","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","المهارات الحياتية"],"6":["التربية الإسلامية","الدراسات الاجتماعية","الرياضيات","العلوم","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","المهارات الحياتية"],"7":["التربية الإسلامية","الدراسات الاجتماعية","الرياضيات","العلوم","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","المهارات الحياتية"],"8":["التربية الإسلامية","الدراسات الاجتماعية","الرياضيات","العلوم","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","المهارات الحياتية"],"9":["الأحياء","التربية الإسلامية","الدراسات الاجتماعية","الرياضيات","الفيزياء","الكيمياء","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","الرياضة المدرسية","المهارات الموسيقية"],"10":["الأحياء","التربية الإسلامية","الدراسات الاجتماعية","الرياضيات","الفيزياء","الكيمياء","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","مسارك المهني","الرياضة المدرسية","الفنون التشكيلية","المهارات الموسيقية"],"11":["الأحياء","التربية الإسلامية","الرياضيات الأساسية","الرياضيات المتقدمة","العلوم البيئية","الفيزياء","الكيمياء","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","هذا وطني","الجغرافيا الاقتصادية","الحضارة الإسلامية","مسارك المهني","الرياضة المدرسية","الفنون التشكيلية","المهارات الموسيقية"],"12":["الأحياء","التربية الإسلامية","الرياضيات الأساسية","الرياضيات المتقدمة","الفيزياء","الكيمياء","اللغة الإنجليزية","اللغة العربية","تقنية المعلومات","هذا وطني","الجغرافيا والتقنيات الحديثة","العالم من حولي","مسارك المهني","الرياضة المدرسية","الفنون التشكيلية"]},
finder(root){const g=root.querySelector('[data-grades]'),o=root.querySelector('[data-out]'),w=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
 const show=n=>{g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==n));const s=LN.SUBJ[n];
  o.innerHTML='<p class="fd-h">الصف '+w[n-1]+': '+(s.length>10?ar(s.length)+' مادة':ar(s.length)+' مواد')+'</p><ul>'+s.map((x,i)=>'<li style="--i:'+i+'">'+x+'</li>').join('')+'</ul>';};
 for(let i=1;i<=12;i++){const b=document.createElement('button');b.type='button';b.dataset.g=i;b.textContent=ar(i);b.setAttribute('aria-label','الصف '+w[i-1]);b.onclick=()=>show(i);g.appendChild(b);}
 show(5);}};
/* الإحالة كما في landing.html: localStorage ثلاثين يوماً */
const TTL=2592e6;let ref=null,now=null;
try{now=new URLSearchParams(location.search).get('ref');if(now)localStorage.setItem('kh_ref_code',JSON.stringify({c:now.trim(),t:Date.now()}));}catch(e){}
try{const r=localStorage.getItem('kh_ref_code');if(r){if(r[0]!=='{')ref=r.trim()||null;else{const o=JSON.parse(r);if(o&&o.c&&Date.now()-o.t<TTL)ref=o.c;}}}catch(e){}
ref=ref||now;
if(ref)document.querySelectorAll('a[href^="/subscribe.html"]').forEach(a=>{const u=new URL(a.href,location.href);u.searchParams.set('ref',ref);a.href=u.pathname+u.search;});
LN.rating=()=>post('rpc/landing_rating').then(r=>r.ok?r.json():null).catch(()=>null);
LN.visits=()=>post('rpc/landing_visits').then(r=>r.ok?r.json():null).catch(()=>null);
// آراء المعلّمين المنشورة من لوحة الإدارة («الترويج»)، عدا رأيين أُضيفا مع إنشاء الجدول بانتظار تأكيد الأستاذ عيسى
// الشبكة الضعيفة: يُعاد طلب الآراء مرتين قبل أن يُستغنى عن القسم
LN.voices=(t=2)=>fetch(U+'/rest/v1/testimonials?select=teacher_name,quote&is_published=eq.true&created_at=gt.2026-08-31T11:00:00Z&order=sort_order,created_at.desc',{headers:{apikey:K,Authorization:'Bearer '+K}}).then(r=>{if(!r.ok)throw 0;return r.json();}).catch(()=>t?new Promise(r=>setTimeout(r,2500)).then(()=>LN.voices(t-1)):[]);
const page=document.documentElement.dataset.page;
if(!/\/preview\//.test(location.pathname)&&/khotati\.com$/.test(location.hostname))post('page_views',{page,ref},{Prefer:'return=minimal'}).catch(()=>{});
post('rpc/sub_offer').then(r=>r.ok?r.json():null).then(o=>{if(!o||!o.full_price)return;
 const set=(k,v)=>document.querySelectorAll('[data-p="'+k+'"]').forEach(e=>e.textContent=ar(v));
 // العرض حقيقي: الخادم يحاسب بالسعر الأساسي بعد اكتمال المقاعد، فتتبعه الصفحة ويختفي كل ما فيه [data-offer]
 const over=o.taken>=o.seats;document.documentElement.classList.toggle('offer-over',over);
 set('full',over?o.full_regular:o.full_price);set('old',o.full_regular);set('tr',o.trainee_price);set('seats',o.seats);}).catch(()=>{});
document.querySelectorAll('[data-yr]').forEach(e=>e.textContent=ar(new Date().getFullYear()));
})();
