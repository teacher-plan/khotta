// هوية «خُطّة الطالب» المشتركة (٢٥ ديسمبر): رسوم المواد وألوانها، والرفيق، والوضع الليلي، ووقت الراحة، وشريط التنقّل.
// ملفٌّ مولَّد: عدّل tools/talib-identity/ ثم شغّل build.py. تحمّله الرئيسية وفهرس الاختبارات وكل صفحة اختبار (عبر exam.js).
(function(){
if(window.KH)return;
const BASE=new URL('.',document.currentScript.src).href;
const ART=/*ART*/{};
ART.fr=['#A9C7F5',ART.en[1],'اللغة الفرنسية'];ART.de=['#FFD98A',ART.en[1],'اللغة الألمانية'];
const RX=[[/متقدمة/,'matha'],[/أساسية/,'mathb'],[/رياضيات/,'math'],[/أحب لغتي/,'love'],[/العربية/,'ar'],[/الإنجليزية/,'en'],[/الفرنسية/,'fr'],[/الألمانية/,'de'],[/الفيزياء/,'phy'],[/الكيمياء/,'chem'],[/الأحياء/,'bio'],
  [/البيئية/,'env'],[/الحضارة/,'civ'],[/الإسلامية/,'isl'],[/ديني/,'dini'],[/الاقتصادية/,'geoe'],[/التقنيات الحديثة/,'geot'],[/الجغرافيا/,'geo'],[/التاريخ/,'hist'],[/وطني/,'watan'],[/الهوية/,'huw'],
  [/الاجتماعية/,'soc'],[/من حولي/,'world'],[/تقنية/,'ict'],[/الرقمي/,'digi'],[/الحياتية/,'life'],[/الموسيقية/,'mus'],[/الرياضة/,'sport'],[/التشكيلية/,'art'],[/المهني/,'career'],[/العلوم/,'sci']];
// رمز المادة في روابط الاختبارات ← رمز الرسمة
const EXK={arb:'ar',eng:'en',ens:'en',wat:'watan'};
const KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1rZHNubmZra2R3ZGt5d253bmpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMDk0MDgsImV4cCI6MjA5NDU4NTQwOH0.girscgcDBxUi2O1kWjD5Q_Uc-6bJZEtuAa_tpZlazQo';
const get=k=>{try{return localStorage.getItem(k);}catch(_){return null;}},set=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
const key=n=>{const m=RX.find(r=>r[0].test(n||''));return m?m[1]:'love';};
const art=(k,c)=>`<svg class="${c||'kart'}" viewBox="0 0 100 100" aria-hidden="true">${(ART[k]||ART.love)[1]}</svg>`;
const color=k=>(ART[k]||ART.love)[0];
const I={fire:'M12 3c1 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.2-3.8 2.3-5 .3 1.6 1 2.3 1.8 2.6C10.2 8.5 10.5 5.5 12 3z',home:'M4 11l8-7 8 7v9H4z',exam:'M6 3h9l4 4v14H6zM9 12l2 2 4-4M9 18h6',ask:'M4 5h16v11h-8l-4 4v-4H4zM8 10.5h8',go:'M15 6l-6 6 6 6',back:'M9 6l6 6-6 6',moon:'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',sun:'M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',play:'M16 5L5 12l11 7z',plan:'M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4M8.5 15l2.3 2.2 4.7-4.4',game:'M7.5 8h9a5 5 0 0 1 4.8 6.4l-.6 2a2.2 2.2 0 0 1-3.7.9L15 15.5H9l-2 1.8a2.2 2.2 0 0 1-3.7-.9l-.6-2A5 5 0 0 1 7.5 8zM8 10.5v3M6.5 12h3M16 11.9v.2',sum:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3.5',print:'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',snd:'M4 10v4h4l5 4V6L8 10zM16.5 9.5a4 4 0 0 1 0 5',mute:'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4',share:'M12 15V4M8 7.5L12 3.5l4 4M7 11H5v9.5h14V11h-2',plus:'M5 4h14v16H5zM12 8.5v7M8.5 12h7',dots:'M12 4.6a.7.7 0 1 0 .01 0M12 11.3a.7.7 0 1 0 .01 0M12 18a.7.7 0 1 0 .01 0',check:'M5 12.5l4.5 4.5L19 7.5',phone:'M7.5 3h9v18h-9zM11 18h2M12 7v6M9.7 11l2.3 2.3 2.3-2.3',save:'M12 4v10M8 10.5l4 4 4-4M5 19.5h14',cam:'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7'};
const ic=k=>`<svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const LOGO='<svg class="klg" viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="18" fill="#12315C"/><path d="M12 48c8-4 13 4 21 0s11 1 19-3" stroke="#FFC53D" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M41 11l11 10-18 20-13 4 3-14z" fill="#fff"/><path d="M41 11l11 10-6 6.5-11-10z" fill="#FF7A2F"/></svg>';

/* ── الوضع الليلي ── */
const root=document.documentElement;
function theme(v){if(v){set('talib_theme',v);root.dataset.theme=v;}return root.dataset.theme||'light';}
root.dataset.theme=get('talib_theme')==='dark'?'dark':'light';

/* ── الشخصيات الاثنتا عشرة (٢٧ ديسمبر). نسخة الثانوي (T) للصفوف ١٠–١٢ ── */
const BUD={salem:['سالم','#FFC53D','يحبّ المسائل الصعبة'],maryam:['مريم','#8CCBFF','ترتّب أفكارها قبل الحلّ'],majid:['ماجد','#BDEFD0','يقود فريقه ويساعد زملاءه'],shaikha:['شيخة','#FFD9A8','تخطّط ليومها من الصباح'],
  said:['سعيد','#FFC4B4','يقرأ كل ما يقع في يده'],reem:['ريم','#C9E7FF','تحبّ القصص والحروف'],hamad:['حمد','#86E0A6','يتعلّم باللعب والحركة'],noura:['نورة','#D3C0FF','ترسم ما تفهمه'],
  azzan:['عزّان','#FFE29B','يحبّ التاريخ والحكايات'],aisha:['عائشة','#FFB9CC','تحاول حتى تصل'],yousuf:['يوسف','#B9EDE6','يسأل حتى يفهم'],hind:['هند','#FFD98A','تكتشف شيئاً جديداً كل يوم']};
const buddy=()=>get('talib_buddy');            // اسم الرفيق، أو null لمن لم يختر بعد (none من نسخة سابقة: يُسأل من جديد)
const src=(b,pose,g)=>BASE+'chars/'+b+(+g>=10?'T':'')+'-'+pose+'.svg';
const img=(pose,cls,g)=>{const b=buddy();return BUD[b]?`<img class="kbud ${cls||''}" src="${src(b,pose,g||get('talib_grade'))}" alt="" aria-hidden="true">`:'';};
function layer(html,label){const d=document.createElement('div');d.className='klay';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',label);d.innerHTML=html;document.body.appendChild(d);root.style.overflow='hidden';d.done=()=>{d.remove();root.style.overflow='';};return d;}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// لوح الشخصيات الاثنتي عشرة، وتحته صفة الشخصية المختارة
const grid=(g)=>`<div class="kcp" role="radiogroup" aria-label="الشخصيات">${Object.entries(BUD).map(([k,[n,c]])=>`<button type="button" role="radio" data-b="${k}" style="background:${c}"><span><img src="${src(k,'calm',g)}" alt=""></span><b>${n}</b></button>`).join('')}</div><p class="ktr" aria-live="polite"></p>`;
function pickIn(d,cur,on){const up=()=>{d.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-checked',b.dataset.b===cur));d.querySelector('.ktr').textContent=cur?BUD[cur][0]+' '+BUD[cur][2]+'.':'';on(cur);};
  d.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{cur=b.dataset.b;up();});up();}
const setBud=k=>{set('talib_buddy',k);if(BUD[k])['wave','cheer','think','oops','show'].forEach(p=>{new Image().src=src(k,p,get('talib_grade'));});};   // تُحمَّل وضعياتها مسبقاً (وتُحفظ بلا إنترنت)
function chooseBuddy(cb){
  let cur=BUD[buddy()]?buddy():'';
  const d=layer(`<div class="ktop"><h1>اختر شخصيتك</h1></div>${grid(get('talib_grade'))}<div class="kact"><button type="button" class="kb1" data-x="ok">هذه شخصيتي</button></div>`,'اختيار الشخصية');
  pickIn(d,cur,k=>{cur=k;d.querySelector('.kb1').disabled=!k;});
  d.querySelector('[data-x=ok]').onclick=()=>{setBud(cur);d.done();if(cb)cb();};
}

/* ── التسجيل أول الدخول (٢٧ ديسمبر): الاسم، ثم الصف، ثم الشخصية ──
   الاسم يُحفظ في talib_set.name (الاسم نفسه الذي يناديه به المعلّم)، ويصل مع الصف إلى الإدارة وحدها (talib_register).
   talib_me: '1' سجّل اسمه بعد أن قرأ ذلك، '0' حذف اسمه من عندنا فلا يُرسل عنه شيء حتى يسجّل ثانية. رمز التسجيل talib_rid منفصل عن رمز الزيارات عمداً.
   يُجدَّد مرة كل شهر ما دام الطالب يدخل، فيُحذف من عندنا من غاب سنة. */
const NRX=/^[\p{L}\p{M}][\p{L}\p{M} ]{0,18}[\p{L}\p{M}]$/u;
const tidy=n=>String(n||'').replace(/[\u0640\u200e\u200f]/g,'').replace(/\s+/g,' ').trim().slice(0,20);
const lset=()=>{try{return JSON.parse(get('talib_set')||'{}')||{};}catch(_){return {};}};
const nick=n=>{if(n!==undefined){const s=lset();s.name=n;set('talib_set',JSON.stringify(s));}return lset().name||'';};
const SB='https://mkdsnnfkkdwdkywnwnjh.supabase.co/rest/v1/';
let syn=0;
async function sync(){
  if(location.hostname!=='talib.khotati.com'||syn||navigator.onLine===false)return;
  const n=get('talib_me')==='1'&&NRX.test(nick())?nick():'',g=+get('talib_grade')||0,k=n&&g?n+'|'+g+'|'+new Date().toISOString().slice(0,7):'',old=get('talib_me_s')||'';
  if(k===old||(!k&&!old))return;
  let r=get('talib_rid');if(!r){r=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>(x%36).toString(36)).join('')+Date.now().toString(36);set('talib_rid',r);}
  syn=1;try{const q=await fetch(SB+'rpc/talib_register',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY},body:JSON.stringify({p_ref:r,p_name:n||null,p_grade:g||null})});
    if(q.ok&&await q.json()===true)set('talib_me_s',k);}catch(_){}syn=0;
}
const GR=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
// التسجيل إلزامي (٢٧ ديسمبر — طلب الأستاذ عيسى): لا تخطّي للاسم ولا للشخصية، من أي صفحة دخل الطالب.
// من نقصه شيء (تخطّى سابقاً مثلاً) يُسأل عن الناقص وحده. ومتصفّح لا يحفظ شيئاً لا يُسأل، وإلا تكرّر السؤال في كل صفحة.
const okName=()=>get('talib_me')==='1'&&NRX.test(nick()),keeps=()=>{set('talib_t','1');const k=get('talib_t')==='1';try{localStorage.removeItem('talib_t');}catch(_){}return k;};
const unreg=()=>window===top&&!(okName()&&+get('talib_grade')&&BUD[buddy()])&&keeps();
function join(cb){
  const had=+get('talib_grade')||0;let g=had,cur=BUD[buddy()]?buddy():'',nm=nick(),i=0;
  const st=[okName()?'':'n',had?'':'g',BUD[buddy()]?'':'b','h'].filter(Boolean),d=layer('','التسجيل');d.classList.add('kj');
  const bg=[...document.body.children].filter(x=>x!==d&&!x.inert);bg.forEach(x=>x.inert=true);
  const bar=()=>`<div class="kjt">${i?'<button type="button" class="kbk" data-x="back" aria-label="رجوع">'+ic('back')+'</button>':'<span></span>'}<div class="kdt" role="img" aria-label="الخطوة ${ar(i+1)} من ${ar(st.length-1)}">${st.slice(0,-1).map((_,j)=>`<i${j===i?' class="on"':''}></i>`).join('')}</div><span></span></div>`;
  const go=k=>{i+=k;show();};
  function show(){
    const s=st[i];d.dataset.s=s;d.scrollTop=0;
    if(s==='n'){
      d.innerHTML=bar()+`<form class="kjb"><div class="k3" aria-hidden="true">${['maryam','salem','shaikha'].map((b,j)=>`<img src="${src(b,j===1?'wave':'calm',g)}" alt="">`).join('')}</div><h1>أهلاً بك! ما اسمك؟</h1><p>لنناديك به في دروسك.</p><label class="ksr" for="kn">اسمك الأول</label><input id="kn" maxlength="20" autocomplete="given-name" enterkeyhint="next" placeholder="اسمك الأول" value="${esc(nm)}"><p class="ker" role="alert"></p><p class="kpv">يصل اسمك وصفّك إلى إدارة خُطّة فقط، ولا يراهما غيرها. الاسم الأول يكفي.</p><div class="kact"><button class="kb1">التالي</button></div></form>`;
      const f=d.querySelector('form'),e=d.querySelector('#kn');
      f.onsubmit=ev=>{ev.preventDefault();const v=tidy(e.value);if(!NRX.test(v)){d.querySelector('.ker').textContent=v?'اكتب اسمك بالحروف فقط.':'اكتب اسمك لتبدأ.';e.focus();return;}nm=v;nick(v);set('talib_me','1');go(1);};
    }else if(s==='g'){
      d.innerHTML=bar()+`<div class="kjb"><h1>في أي صف أنت${get('talib_me')==='1'?' يا '+esc(nm):''}؟</h1><p>لنعرض لك دروس صفّك.</p><div class="kgr">${GR.map((n,j)=>`<button type="button" data-g="${j+1}" aria-label="الصف ${n}"${g===j+1?' aria-pressed="true"':''}>${ar(j+1)}</button>`).join('')}</div></div>`;
      d.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=+b.dataset.g;set('talib_grade',g);go(1);});
    }else if(s==='b'){
      d.innerHTML=bar()+`<div class="kjb"><h1>اختر شخصيتك</h1>${grid(g)}<div class="kact"><button type="button" class="kb1" data-x="ok">هذه شخصيتي</button></div></div>`;
      pickIn(d,cur,k=>{cur=k;d.querySelector('.kb1').disabled=!k;});
      d.querySelector('[data-x=ok]').onclick=()=>{setBud(cur);go(1);};
    }else{
      const n=get('talib_me')==='1'?nick():'',b=BUD[buddy()];
      d.style.setProperty('--h',b?b[1]:'#86E0A6');
      d.innerHTML=`<div class="kjb khl">${img('cheer','',g)}<h1>${n?'أهلاً يا '+esc(n)+'!':'أهلاً بك!'}</h1><p>${b?b[0]+' معك في كل درس.':'كل شيء جاهز لك.'}</p><div class="kact"><button type="button" class="kb1" data-x="end">ابدأ</button></div></div>`;
      d.querySelector('[data-x=end]').onclick=()=>{bg.forEach(x=>x.inert=false);d.done();if(cb)cb(g);};sync();
    }
    const bk=d.querySelector('[data-x=back]');if(bk)bk.onclick=()=>go(-1);
    const h=d.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
  }
  show();
}

/* ── الألعاب «قريباً» (٢٧ ديسمبر — طلب الأستاذ عيسى): تظهر باهتة ولا تُفتح، وكل ضغطة تُعدّ (talib-go:games).
   للفتح لاحقاً: GAMES=true. للتجربة على غير الموقع الحقيقي: localStorage.talib_lab='1' ── */
const GAMES=false,games=()=>GAMES||(location.hostname!=='talib.khotati.com'&&get('talib_lab')==='1');
let toT;
function gameSoon(){
  if(location.hostname==='talib.khotati.com')hit('talib-go:games');
  let t=document.querySelector('.kto');if(!t){t=document.createElement('div');t.className='kto';t.setAttribute('role','status');document.body.append(t);}
  t.textContent='الألعاب قريباً! نجهّز لك شيئاً ممتعاً.';t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(toT);toT=setTimeout(()=>t.classList.remove('on'),2600);
}

/* ── وقت الراحة: بعد ٤٠ دقيقة نشطة، ويُعرض فقط عند نهاية درس أو اختبار أو في الرئيسية (لا يقطع عملاً بدأه الطالب) ── */
const MAX=40,GAP=10*60000;
const T=()=>{try{const t=JSON.parse(get('talib_study')||'');if(Date.now()-t.at<GAP)return t;}catch(_){}return {m:0,at:Date.now()};};
setInterval(()=>{if(document.hidden)return;const t=T();set('talib_study',JSON.stringify({m:t.m+.5,at:Date.now()}));},30000);
function rest(){
  if(T().m<MAX||document.querySelector('.klay'))return false;
  const m=Math.round(T().m),reset=()=>set('talib_study',JSON.stringify({m:0,at:Date.now()}));let iv;
  const d=layer(`<div class="krest">${img('calm')}<h1>وقت استراحة قصيرة</h1><p>درست نحو ${ar(m)} دقيقة. اشرب ماءً وحرّك جسمك، وتقدّمك محفوظ في مكانه.</p></div><div class="kact"><button type="button" class="kb2" data-x="go">أكمل الآن</button><button type="button" class="kb1" data-x="r">خمس دقائق</button></div>`,'وقت استراحة');
  d.classList.add('kr');
  const end=()=>{clearInterval(iv);reset();d.done();};
  d.querySelector('[data-x=go]').onclick=end;
  d.querySelector('[data-x=r]').onclick=e=>{e.target.hidden=true;const t0=Date.now(),h=d.querySelector('h1'),p=d.querySelector('p');
    const f=()=>{const l=Math.max(0,300-Math.floor((Date.now()-t0)/1000));h.textContent=l?ar(Math.floor(l/60)+':'+String(l%60).padStart(2,'0')):'أهلاً بعودتك';p.textContent=l?'أبعد عينيك عن الشاشة قليلاً.':'متى كنت مستعداً نكمل.';if(!l){clearInterval(iv);d.querySelector('[data-x=go]').textContent='نكمل';}};
    f();iv=setInterval(f,1000);};
  return true;
}
const ar=s=>String(s).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);

/* ── شريط التنقّل ── */
function tabs(on){
  const n=document.createElement('nav');n.className='ktab';n.setAttribute('aria-label','التنقّل');const g=get('talib_grade');
  // on: 0 الرئيسية، 1 الاختبارات، 2 خطّتي، 3 ألعابي (أو ملخّصاتي ما دامت الألعاب مغلقة). الصفوف ١–٤ بلا اختبارات فتأخذ مكانها
  n.innerHTML=[['home','الرئيسية',BASE],...(g&&+g<5?[games()?['game','ألعابي',BASE+'play/',3]:['sum','ملخّصاتي',BASE+'sums/',3]]:[['exam','الاختبارات',BASE+'exams/'+(g?'#'+g:''),1],['plan','خطّتي',BASE+'plan/',2]])]/* «اسأل» عاد «قريباً» (٢ يناير): ['ask','اسأل',BASE+'#/new',9] */.map(([k,t,h,i=0])=>`<a href="${h}"${i===on?' aria-current="page"':''}>${ic(k)}<span>${t}</span></a>`).join('');
  document.body.appendChild(n);return n;
}

/* ── التطبيق: أيقونة على الهاتف، وحفظ الصف كاملاً للعمل بلا إنترنت (sw.js) ── */
let ask=null;const appCbs=[];
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;appCbs.forEach(f=>f());});
addEventListener('appinstalled',()=>{ask=null;set('talib_app','done');appCbs.forEach(f=>f());});
const h1=document.head;for(const [r,h] of [['manifest','manifest.json?v=2'],['apple-touch-icon','app/apple-180.png?v=2'],['icon','app/icon-192.png?v=2']])if(!h1.querySelector(`link[rel="${r}"]`)){const l=document.createElement('link');l.rel=r;l.href=BASE+h;h1.appendChild(l);}
/* ── عدّاد الدخول (٢٦ ديسمبر): صفٌّ في page_views لكل دخولٍ إلى الموقع من أي صفحة، بلا اسم ولا بيانات شخصية.
   الدخول الجديد = أول فتح، أو عودةٌ بعد ٣٠ دقيقة من آخر استعمال. kh_vid رمز الجهاز العشوائي نفسه في pv.js ── */
function hit(page){
  let v=get('kh_vid');if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);set('kh_vid',v);}
  try{fetch(SB+'page_views',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY,Prefer:'return=minimal'},body:JSON.stringify({page,ref:'v:'+v})}).catch(()=>{});}catch(_){}
}
function visit(){
  if(location.hostname!=='talib.khotati.com'||document.visibilityState==='hidden')return;   // نسخ التجربة والمعاينة لا تُعدّ
  const now=Date.now(),last=+get('talib_seen')||0;
  if(now-last<18e5&&now>=last){set('talib_seen',now);return;}
  if(navigator.onLine===false)return;
  set('talib_seen',now);
  hit('talib-visit');
}
/* ── كم طالباً يؤدّي اختباراً الآن (٢٧ ديسمبر) ──
   doing() صحيحة والطالب داخل الأسئلة وقد لمس الصفحة خلال ٥ دقائق: عندها فقط يُحسب. غير ذلك قراءةٌ بلا عدّ.
   العدد حقيقي دائماً: دون ٥ يُعرض عدد اليوم، ودونه لا يُعرض شيء. */
let liveEl=null,touched=Date.now();
addEventListener('pointerdown',()=>{touched=Date.now();},{passive:true});addEventListener('keydown',()=>{touched=Date.now();});
const stu=n=>n%100>=3&&n%100<=10?'طلاب':n%100>=11?'طالباً':'طالب';
// «لست وحدك»: ثلاثة من أصدقاء خُطّة يطلّون من أسفل الشريط، ورفيق الطالب أوّلهم
let liveD=null;
const pals=()=>{const g=get('talib_grade'),me=buddy()||'salem';return [me,...['maryam','salem','noura','hamad'].filter(b=>b!==me)].slice(0,3).map((b,i)=>`<img src="${src(b,i===1?'cheer':'wave',g)}" alt="" style="--i:${i}">`).join('');};
const liveTx=d=>d.now>=5?`<i aria-hidden="true"></i><b>${ar(d.now)}</b> ${stu(d.now)} يؤدّون اختباراً الآن`:`<b>${ar(d.today)}</b> ${stu(d.today)} أدّوا اختباراً اليوم`;
const liveBox=(d,c)=>{const e=document.createElement('div');e.className='klive '+(c||'');e.innerHTML=`<div class="kin"><div class="ktx"><strong>لست وحدك!</strong><span>${liveTx(d)}</span></div><div class="kpl" aria-hidden="true">${pals()}</div></div>`;return e;};
function liveShow(d){
  liveD=d.now>=5||d.today>=5?d:null;
  if(!liveD){if(liveEl)liveEl.hidden=true;return;}
  if(!liveEl){liveEl=liveBox(d);document.body.prepend(liveEl);}
  else liveEl.querySelector('.ktx span').innerHTML=liveTx(d);
  liveEl.hidden=false;
}
// تحيّة قصيرة لحظة بدء الاختبار: تنزل من الأعلى وتختفي وحدها، ولا تمنع اللمس
function liveHi(){if(!liveD||liveD.now<5)return;const e=liveBox(liveD,'khi');e.querySelector('strong').textContent='بالتوفيق، لست وحدك!';document.body.append(e);setTimeout(()=>e.remove(),3400);}
function live(doing,shown){
  if(location.hostname!=='talib.khotati.com')return;
  const f=async()=>{
    if(document.hidden||navigator.onLine===false)return;
    const on=doing&&doing()&&Date.now()-touched<3e5,see=!shown||shown();
    if(!on&&!see)return;
    let v=get('kh_vid');if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);set('kh_vid',v);}
    try{const r=await fetch('https://mkdsnnfkkdwdkywnwnjh.supabase.co/rest/v1/rpc/talib_live_count',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY},body:JSON.stringify(on?{p_ref:v}:{})});
      if(r.ok&&see)liveShow(await r.json());}catch(_){}
  };
  f();setInterval(f,60000);document.addEventListener('visibilitychange',f);return f;
}
/* ── تحدّي اليوم (٢٧ ديسمبر): نتيجة كل يوم في الجهاز {التاريخ: عدد الصحيح}، والسلسلة تُحسب منها فلا تُحفظ وحدها. اليوم بتوقيت مسقط ── */
const dkey=n=>new Date(Date.now()+144e5-(n||0)*864e5).toISOString().slice(0,10);
const dlog=()=>{try{return JSON.parse(get('talib_daily')||'{}')||{};}catch(_){return {};}};
function daily(){const d=dlog();let n=0,i=d[dkey()]!=null?0:1;while(d[dkey(i)]!=null){n++;i++;}return {today:d[dkey()],streak:n,week:[6,5,4,3,2,1,0].map(k=>[dkey(k),d[dkey(k)]])};}
function dailyDone(sc){const d=dlog();if(d[dkey()]==null)d[dkey()]=sc;const k=Object.keys(d).sort().slice(-400);set('talib_daily',JSON.stringify(Object.fromEntries(k.map(x=>[x,d[x]]))));return daily();}
const days=n=>n===1?'يوم واحد':n===2?'يومان متتاليان':ar(n)+(n<11?' أيام متتالية':' يوماً متتالياً');
/* ── بطاقة النتيجة للمشاركة: card.js يُحمَّل عند الطلب فقط ── */
let cjs;const card=o=>{cjs=cjs||new Promise((ok,no)=>{const c=document.createElement('script');c.src=BASE+'card.js?v=1';c.onload=ok;c.onerror=()=>{cjs=null;no();};document.head.append(c);});return cjs.then(()=>window.KHCard(o));};
visit();setTimeout(sync,1500);document.addEventListener('visibilitychange',visit);addEventListener('pointerdown',visit,{passive:true});

if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>navigator.serviceWorker.register(BASE+'sw.js?v=1',{scope:BASE}).catch(()=>{}));
const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1);
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
async function install(){
  if(ask){const a=ask;ask=null;a.prompt();const r=await a.userChoice.catch(()=>({}));if(r.outcome==='accepted')set('talib_app','done');appCbs.forEach(f=>f());return;}
  const st=ios?[['share','اضغط زر المشاركة','في شريط متصفّح سفاري'],['plus','اختر «إضافة إلى الشاشة الرئيسية»','مرّر القائمة إلى أسفل إن لم تظهر'],['check','اضغط «إضافة»','ثم افتح الأيقونة واختر صفّك']]
    :[['dots','افتح قائمة المتصفّح','النقاط الثلاث في أعلى الشاشة'],['plus','اختر «تثبيت التطبيق»','أو «إضافة إلى الشاشة الرئيسية»'],['check','أكّد التثبيت','وتظهر الأيقونة بين تطبيقاتك']];
  const d=layer(`<div class="ktop"><img class="kapi" src="${BASE}app/icon-192.png?v=2" alt=""><h1>ثبّت خُطّة الطالب</h1><p>ثلاث خطوات فقط.</p></div><ol class="kst">${st.map(([i,a,b],n)=>`<li>${ic(i)}<span><b>${a}</b><small>${b}</small></span></li>`).join('')}</ol><p class="kno">فتحت الرابط من واتساب ولم تجد الخيار؟ افتحه في ${ios?'سفاري':'كروم'} أولاً.</p><div class="kact"><button type="button" class="kb1">فهمت</button></div>`,'خطوات التثبيت');
  d.querySelector('button').onclick=()=>d.done();
}
// الحفظ يمرّ على sw.js: كل طلبٍ ناجح يُحفظ هناك، فالنجاح هنا يعني أنه محفوظ
const jget=async u=>{const r=await fetch(BASE+u);if(!r.ok)throw 0;return r.json();};
async function need(g){const [o,l]=await Promise.all([jget('offline.json?v=1'),jget('learn/index.json')]),e=o[g]||{b:0,f:[]},m=l.filter(x=>x.g===+g);
  return {f:[...e.f,...(+g>=5?['exams/daily.html','exams/daily/'+g+'-1.json','exams/daily/'+g+'-2.json','card.js?v=1']:[]),...m.map(x=>'learn/'+x.id+'.json')],b:e.b+m.length*6000,x:e.f.filter(x=>/\.html$/.test(x)).length,l:m.length};}
async function saveGrade(g,tick){
  if(!('serviceWorker' in navigator))throw 0;
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)await new Promise((ok,no)=>{navigator.serviceWorker.addEventListener('controllerchange',ok,{once:true});setTimeout(no,8000);});
  const N=await need(g),q=N.f.slice();let n=0,bad=0;
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  const go=async()=>{while(q.length&&bad<4){const u=q.shift();try{const r=await fetch(BASE+u);if(!r.ok)throw 0;await r.arrayBuffer();}catch(_){bad++;}tick(++n/N.f.length);}};
  await Promise.all([go(),go(),go(),go(),go(),go()]);
  if(bad)throw 0;
  set('talib_saved',JSON.stringify({g:+g,n:N.f.length,at:Date.now()}));return N;
}
const app={isApp,ios,install,need,save:saveGrade,can:()=>!isApp()&&get('talib_app')!=='done',on:f=>appCbs.push(f)};

const css=document.createElement('style');css.textContent=`/*CSS*/`;document.head.appendChild(css);
window.KH={unreg,BASE,ART,EXK,BUD,LOGO,key,art,color,ic,theme,buddy,img,chooseBuddy,join,nick,sync,tidy,NRX,games,gameSoon,app,rest,tabs,live,liveShow,liveHi,daily,dailyDone,dkey,days,card,layer,ar,name:k=>(ART[k]||[])[2]||k};
// الرئيسية تفتح التسجيل بنفسها (KH.own)، وبقية الصفحات من هنا ثم تُعاد لتعرض اسمه وصفّه
const gate=()=>{if(!KH.own&&unreg())join(()=>location.reload());};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',gate):gate();
})();
