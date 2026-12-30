// محرّك اختبارات «خُطّة الطالب» التفاعلية (١٩ ديسمبر).
// كل صفحة امتحان تعرّف window.EXAM = {id, h1, sub, mins, Q:[…]} قبل تحميل هذا الملف.
// أنواع المفردات:
//  mc    اختيار من متعدد {o:[…], a, one?, alt?:[إجابات أخرى مقبولة]}
//  nums  حقول أعداد {p:[{l,a,neg?,u?,m?}], any?, steps?, vec?, line?}
//  order.each درجة لكل عنصر في موضعه الصحيح (نصف درجة مثلاً)
//  sels  قوائم {opts, p:[{l,a}], each?}  (each: درجة لكل قائمة، وإلا الكل أو لا شيء)
//  sets  مجموعات بأزرار الأرقام {p:[{l,a:[…]}], max?}
//  pick  اختيار أرقام {l, a:[…], max?} درجة لكل صحيح ناقص الخطأ
//  yn    جدول نعم/لا أو صح/خطأ {p:[{l,a}], each?, cols?}
//  frac  كسر {a:[بسط,مقام], pre?}
//  order ترتيب {items, full?}  (الترتيب الصحيح هو ترتيب items)
//  mix   مركز ومعامل تكبير (خاص)
//  tiers: [درجة عند ٠ صحيح، ١، ٢…] لتوزيع نموذج الإجابة المتدرّج (nums/sels/yn)
//  shade تظليل {groups:[عدد الأجزاء…], a:عدد المظلّل}
//  cells شبكة مربعات للتظليل {r,c,fixed:[خلايا مظلّلة سلفاً], ok:[الخلايا المقبولة], n:عدد ما يُظلَّل}
//  nmc   حقول أعداد ثم اختيار {p:[{l,a,m}], l2, o:[…], a, m2}
//  cells.lab نص كل مربع · cells.tiers درجة حسب (الصحيح − الخطأ)
//  txt   إجابة مكتوبة {p:[{l,a:'الإجابة النموذجية',m,acc?:[كلمات مقبولة]}]} — acc تُصحَّح آلياً، والباقي يقيّمه الطالب بنفسه بعد رؤية الإجابة
//  wr    كتابة حرّة (تعبير) {min:عدد الكلمات، rub:[[درجة,وصف]…], tips?:[…], model?:'نموذج إرشادي'} — يقيّم الطالب نفسه بسلّم التصحيح الرسمي
//  EX.tl='fr'|'de' مع EX.lang='en' للفرنسية والألمانية
//  EX.lang='en' اختبار باللغة الإنجليزية (نص الأسئلة من اليسار) · EX.audio=ملف الاستماع، وq.au=[بداية,نهاية] بالثواني، وq.tr نص الاستماع يظهر بعد التحقّق · EX.tts وq.say لقراءة النص الرسمي آلياً حين لا تسجيل
//  txt.acc: عنصر المصفوفة إن كان مصفوفة فلا بدّ من كل كلماته معاً
//  nums.fn(قيم) تحقق مخصّص (مثل: أي ثلاثة أعداد فردية) · pick.lab أسماء بدل الأرقام · pick.all الكل أو لا شيء
(function(){
const EX=window.EXAM;
const AR='٠١٢٣٤٥٦٧٨٩';
const ar=s=>String(s).replace(/\d/g,d=>AR[d]).replace(/\./g,'٫');
function num(v){
  if(v==null)return NaN;
  let s=String(v).trim().replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[٫,،]/g,'.').replace(/[−–—]/g,'-').replace(/\s+/g,'');
  if(/^-?\d+\/\d+$/.test(s)){const[a,b]=s.split('/');return Number(a)/Number(b);}
  return s===''?NaN:Number(s);
}
const eq=(a,b)=>Math.abs(a-b)<1e-9;
const $=s=>document.querySelector(s);
const nrm=s=>String(s||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/(^|\s)ال/g,'$1').replace(/[^\u0621-\u064A0-9٠-٩a-z]/gi,'').toLowerCase();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ═════ كتابة الرياضيات (١٩ ديسمبر) ═════
// تُحوَّل النصوص: الأس (²، ⁻³، ^(…)) إلى أسٍّ مرفوع بأرقام عربية، والجذر (√ ، ∛) إلى جذرٍ
// مقلوب على الطريقة العربية فوق المقدار خطّ، والكسر (أ⁄ب) إلى بسطٍ فوق مقام.
const SUP={'⁰':'٠','¹':'١','²':'٢','³':'٣','⁴':'٤','⁵':'٥','⁶':'٦','⁷':'٧','⁸':'٨','⁹':'٩','⁻':'−'};
const TOK='[٠-٩0-9٫.]+[ء-ي]*|[ء-ي]+';
function mathFmt(t){
  let h=t.replace(/\^\(([^()]*)\)/g,'<sup>$1</sup>').replace(/\^([−\-]?[٠-٩0-9ء-ي]+)/g,'<sup>$1</sup>');
  h=h.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g,m=>'<sup>'+[...m].map(c=>SUP[c]).join('')+'</sup>');
  const rad=(idx,v)=>`<span class="mrt">${idx?`<i class="mri">${idx}</i>`:''}<span class="mrs">√</span><span class="mrv">${v}</span></span>`;
  h=h.replace(new RegExp('([∛√])\\(([^()]*)\\)','g'),(m,s,v)=>rad(s==='∛'?'٣':'',v));
  h=h.replace(new RegExp('([∛√])('+TOK+')','g'),(m,s,v)=>rad(s==='∛'?'٣':'',v));
  h=h.replace(new RegExp('('+TOK+')⁄('+TOK+')','g'),'<span class="fr"><i>$1</i><i>$2</i></span>');
  return h;
}
function mathify(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/[√∛⁄⁰¹²³⁴⁵⁶⁷⁸⁹⁻^]/.test(n.nodeValue)&&!n.parentElement.closest('svg,script,style,input,option,textarea')?1:2});
  const list=[];while(w.nextNode())list.push(w.currentNode);
  list.forEach(n=>{const sp=document.createElement('span');sp.innerHTML=mathFmt(esc(n.nodeValue));n.replaceWith(...sp.childNodes);});
}
// EX.day (daily.html): تحدّي اليوم، خمسة أسئلة من مواد مختلفة؛ q.en سؤال إنجليزي وq.sj رمز مادته
const DY=EX.day||null;let EN=EX.lang==='en';const TL=EX.tl||'en',PH={fr:['Écris ta réponse ici','Écris ici'],de:['Schreibe deine Antwort hier','Schreibe hier']}[TL];if(EN)document.documentElement.classList.add('en-ex');
const wc=t=>(String(t||'').match(/[A-Za-z\u0621-\u064A0-9']+/g)||[]).length;
// ═════ مشغّل الاستماع (٢٢ ديسمبر): ثابتٌ خارج بطاقة السؤال فلا ينقطع الصوت عند الانتقال بين مفردات القسم ═════
let AU=null,auEnd=null;
if(EX.audio){const w=document.createElement('div');w.className='aud';w.hidden=true;
  w.innerHTML='<button class="btn" type="button" id="auPlay">▶ استمع إلى المقطع</button><audio id="auEl" controls preload="none" src="'+EX.audio+'"></audio><p class="aun">في الامتحان يُسمع كل مقطع مرتين: الأولى للإجابة والثانية للتأكّد.</p>';
  const h=document.querySelector('.bar');h.parentNode.insertBefore(w,h.nextSibling);AU=w.querySelector('audio');
  AU.addEventListener('timeupdate',()=>{if(auEnd!=null&&AU.currentTime>=auEnd){AU.pause();auEnd=null;}});
  w.querySelector('#auPlay').onclick=()=>{const q=Q[st.i];if(!q||!q.au)return;auEnd=q.au[1];const go=()=>{try{AU.currentTime=q.au[0];}catch(_){}AU.play().catch(()=>{});};if(AU.readyState>=1)go();else{AU.addEventListener('loadedmetadata',go,{once:true});AU.load();}};}
// EX.tts: لا تسجيل رسمي، فيُقرأ نص الاستماع الرسمي q.say=[[المتحدث,النص],…] بصوت المتصفح (مجاناً، بلا إنترنت إضافي)
let TT=null;const SS=window.speechSynthesis;
if(EX.tts&&SS){const w=document.createElement('div');w.className='aud';w.hidden=true;
  w.innerHTML='<button class="btn" type="button" id="ttPlay">▶ استمع إلى المقطع</button><button class="btn sec" type="button" id="ttStop">■ إيقاف</button><p class="aun">لا يوجد تسجيل رسمي لهذا الامتحان، فيقرأ المتصفح نص الاستماع الرسمي بصوتٍ آلي. استمع مرتين: الأولى للإجابة والثانية للتأكّد.</p>';
  document.querySelector('.bar').after(w);TT=w;
  const vs=()=>{const v=SS.getVoices().filter(x=>/^en[-_]/i.test(x.lang));const pr=v.filter(x=>/GB|US/i.test(x.lang));return pr.length?pr:v;};
  w.querySelector('#ttStop').onclick=()=>SS.cancel();
  w.querySelector('#ttPlay').onclick=()=>{const q=Q[st.i];if(!q||!q.say)return;SS.cancel();const V=vs(),who={};let n=0;
    q.say.forEach(([sp,tx])=>{if(!(sp in who))who[sp]=n++;const u=new SpeechSynthesisUtterance(tx);const k=who[sp];
      if(V.length)u.voice=V[k%V.length];u.lang=(u.voice&&u.voice.lang)||'en-GB';u.rate=.88;u.pitch=k%2?1.25:0.95;SS.speak(u);});};}
function audFor(q){if(TT){const on=!!(q&&q.say);TT.hidden=!on;if(!on)SS.cancel();}
  if(!AU)return;const w=AU.parentNode,on=!!(q&&q.au);w.hidden=!on;if(!on&&!AU.paused)AU.pause();}
const Q=EX.Q,TOTAL=Q.reduce((s,q)=>s+q.m,0),KEY='khx-'+EX.id;
const sjk=x=>KH.EXK[x]||x;
// ═════ صورة السؤال مع كل أجزائه (٢٦ ديسمبر): الجزء (ب، ج…) الذي لا صورة فيه تُعرض فوقه صورة الجزء السابق من السؤال نفسه ═════
// q.up يغلب التعرّف الآلي: رقم المفردة التي تُؤخذ صورتها (من ١)، أو [أرقام]، أو 0 لإلغائها.
const plain=h=>String(h||'').replace(/<(svg|style|table)[\s\S]*?<\/\1>/g,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/\s+/g,' ').trim();
const PIC=/<img(?![^>]*class="ay")[^>]*>|<svg[\s\S]*?<\/svg>/g,TAB=/<table[\s\S]*?<\/table>/g;
const own=(q,r)=>((q.t||'')+(q.f||'')).match(r)||[];
const UP=(()=>{let num;const last={};return Q.map((q,i)=>{
  const t=plain(q.t),m=/^[^0-9]{0,60}?(\d{1,2})\s*(?:[).\-–]|$)/.exec(t);if(m)num=m[1];else if(!/^\(?\s*[أ-ي]\s*[).]/.test(t))num='?'+i;
  const out=[];[PIC,TAB].forEach((r,k)=>{const o=own(q,r);if(o.length)last[k]={n:num,f:o};else if(last[k]&&last[k].n===num)out.push(...last[k].f);});
  if(q.up!=null)return q.up?[].concat(q.up).flatMap(x=>[...own(Q[x-1],PIC),...own(Q[x-1],TAB)]):[];
  return out;});})();
const upFig=i=>{const f=[...new Set(UP[i])];if(!f.length)return '';
  return `<div class="upf"><p>${EN?'From the previous part':'من السؤال نفسه'}</p>${f.map(x=>x.replace(/ loading="lazy"/,'')).join('')}</div>`;};
const fmt=x=>ar(Math.round(x*10)/10);
let st={i:-1,ans:{},score:{},checked:{}};
try{const sv=JSON.parse(localStorage.getItem(KEY)||'null');if(sv&&sv.ans)st=sv;}catch(_){}
// نمط «امتحان تجريبي» (٢٥ ديسمبر): st.mode='sim' يؤجّل التصحيح كله إلى التسليم (st.sub)؛ والنمط المعتاد «تدريب» يصحّح كل سؤال فوراً.
const sim=()=>st.mode==='sim'&&!st.sub;
const has=i=>!!(st.ans[i]&&answered(Q[i],st.ans[i]));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(_){}};

// ═════ مؤقّت الوقت الحقيقي للامتحان (يبدأ عند «ابدأ الاختبار» ويُحفظ مع الحل) ═════
const EXG=DY?String(DY.g):(/g(\d+)-/.exec(location.pathname)||[])[1];
const LIM=(EX.mins||90)*60000;let TI=null;
const left=()=>st.t0?Math.max(0,LIM-(Date.now()-st.t0)):LIM;
const clock=ms=>{const t=Math.ceil(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;return ar((h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0'));};
function tick(){
  const el=$('#timer');if(!el)return;
  const on=st.t0&&!st.end&&st.i>=0&&st.i<Q.length;
  el.hidden=!st.t0;
  if(!st.t0)return;
  const l=st.end?Math.max(0,LIM-(st.end-st.t0)):left();
  el.classList.toggle('warn',!st.end&&l<=5*60000);
  el.classList.toggle('done',!!st.end);
  const ck=ms=>'<bdi dir="ltr">'+clock(ms)+'</bdi>';
  el.querySelector('b').innerHTML=st.end?(l>0?'استغرقت '+ck(st.end-st.t0):'انتهى الوقت'):ck(l);
  el.querySelector('i').style.width=(l/LIM*100)+'%';
  if(on&&l<=0){st.end=st.t0+LIM;save();if($('#map'))$('#map').close();sim()?submit():go(Q.length);}
}
function startTimer(){if(!st.t0){st.t0=Date.now();save();}if(!TI)TI=setInterval(tick,1000);tick();}
(function(){const t=document.createElement('div');t.id='timer';t.className='timer';t.hidden=true;t.setAttribute('role','timer');t.setAttribute('aria-live','off');
  t.innerHTML='<span class="ic" aria-hidden="true">⏱</span><b></b><span class="tl">من '+ar(EX.mins||90)+' دقيقة</span><i></i>';
  // رأس الصفحة بلون المادة ورسمتها (هوية «حيوي»، ٢٥ ديسمبر): رجوع، ورقم السؤال، والوقت، وشريط التقدّم
  const h=document.querySelector('header'),m=DY?[,EXG,'']:/g(\d+)-([a-z]+)-/.exec(location.pathname.split('/').pop())||[,'','math'],k=KH.EXK[m[2]]||m[2],br=h.querySelector('.brand');
  document.documentElement.style.setProperty('--c',DY?'#FFA45C':KH.color(k));
  br.className='back';br.href=DY?'../':'./#'+(/-s2(-|\.|$)/.test(location.pathname)?'f2/':'')+m[1]+'/'+m[2];br.innerHTML=KH.ic('back');
  const tt=document.createElement('button'),sm=document.createElement('small');tt.type='button';tt.className='htt';tt.onclick=openMap;sm.textContent=(DY?'تحدّي اليوم':KH.name(k))+(m[1]?' · الصف '+ar(m[1]):'');tt.append(sm,h.querySelector('#meta'));br.after(tt);
  h.append(t,document.querySelector('.bar'));h.insertAdjacentHTML('beforeend',DY?'<div class="hart dfl">'+KH.ic('fire')+'</div>':KH.art(k,'hart'));document.body.prepend(h);})();

// RV: أرقام الأسئلة التي نقصت درجتها، حين يضغط الطالب «راجع أخطاءك»
let RV=null,ckT=0,liveF=null;
const FLAG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4h11l-2.5 4L17 12H6"/></svg>';
function render(){
  const app=$('#app'),dock=$('#dock');tick();
  const k=document.querySelector('.klive:not(.khi)');if(k)k.style.display=st.i<0?'':'none';if(liveF&&st.i===0&&document.body.dataset.v==='intro')setTimeout(liveF,0);
  document.body.dataset.v=st.i<0?'intro':st.i>=Q.length?'end':'q';
  $('#prog').style.width=(st.i<0?0:st.i>=Q.length?100:(st.i/Q.length*100))+'%';
  if(st.i<0&&DY)return dayIntro(app,dock);
  if(st.i<0){audFor(null);
    $('#meta').textContent='اختبار الوزارة';
    const any=st.t0||Object.keys(st.checked).length,M=st.mode==='sim'?'sim':'';
    app.innerHTML=`<section class="sheet intro"><span class="pill">وزارة التربية والتعليم · سلطنة عُمان</span>
      <h1>${EX.h1}</h1><p>${EX.sub}</p>
      <div class="facts"><div><b>${ar(Q.length)}</b><span>مفردة</span></div><div><b>${ar(TOTAL)}</b><span>درجة</span></div><div><b>${ar(EX.mins||90)}</b><span>دقيقة</span></div></div>
      ${any?`<p>نمط الحل: <b>${M?'امتحان تجريبي':'تدريب'}</b></p>`:`<div class="modes" role="radiogroup" aria-label="نمط الحل">${[['','تدريب','يظهر لك الصح والخطأ مع الحل بعد كل سؤال.'],['sim','امتحان تجريبي','كقاعة الامتحان: لا يظهر الصح والخطأ إلا بعد أن تسلّم إجاباتك.']].map(([k,t,d])=>`<button type="button" role="radio" data-md="${k}" aria-checked="${k===M}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`}${st.last?`<p>نتيجتك السابقة: <b>${fmt(st.last)} من ${ar(TOTAL)}</b></p>`:''}
      <p>إن لم تستطع حلّ سؤالٍ (مثل أسئلة الرسم) فانتقل إلى الذي يليه.${EX.calc?' يُسمح باستخدام الآلة الحاسبة.':''}</p>${EX.note?`<p class="xnote">${EX.note}</p>`:''}</section>`;
    dock.innerHTML=`<button class="btn" id="go0">${any?'متابعة الاختبار':'ابدأ الاختبار'}</button>${any?'<button class="btn sec" id="rst">من جديد</button>':''}`;
    document.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.md;save();document.querySelectorAll('[data-md]').forEach(x=>x.setAttribute('aria-checked',x===b));});
    $('#go0').onclick=()=>{startTimer();if(KH.liveHi)KH.liveHi();go(any?firstOpen():0);};if(any)$('#rst').onclick=resetAll;
    return;}
  audFor(st.i>=0&&st.i<Q.length?Q[st.i]:null);
  if(st.i>=Q.length)return renderEnd();
  const q=Q[st.i],n=st.i+1;if(DY){EN=!!q.en;document.documentElement.classList.toggle('en-ex',EN);}
  $('#meta').textContent=`السؤال ${ar(n)} من ${ar(Q.length)}`;
  app.innerHTML=`<section class="sheet" aria-live="polite"><div class="qno"><span${DY?` class="sjt" style="--k:${KH.color(sjk(q.sj))}"`:''}>${DY?KH.name(sjk(q.sj)):q.m==1?'درجة واحدة':q.m==2?'درجتان':ar(q.m)+(q.m>2?' درجات':' درجة')}</span><button type="button" class="flg mu" id="mu" aria-label="أصوات التصحيح" aria-pressed="${!muted()}">${KH.ic(muted()?'mute':'snd')}</button>${DY||st.sub||st.end?'':`<button type="button" class="flg" id="flg" aria-pressed="${!!(st.fl||{})[st.i]}">${FLAG}<span>أرجع إليه</span></button>`}</div>
    ${upFig(st.i)}<div class="stem"${EN?' dir="ltr" lang="'+TL+'"':''}>${q.t}</div>${q.f||''}<div id="ans"${EN?' dir="ltr" lang="'+TL+'"':''}>${body(q)}</div><div class="fb" id="fb"></div></section>`;
  bind(q);
  if(st.checked[st.i])showFb(q);
  mathify($('#app'));fit();zoomable();
  $('#mu').onclick=e=>{const m=!muted(),b=e.currentTarget;try{localStorage.setItem('talib_mute',m?'1':'0');}catch(_){}b.innerHTML=KH.ic(m?'mute':'snd');b.setAttribute('aria-pressed',!m);if(!m)sound('good',1);};
  if($('#flg'))$('#flg').onclick=e=>{const f=st.fl=st.fl||{};f[st.i]?delete f[st.i]:f[st.i]=1;save();e.currentTarget.setAttribute('aria-pressed',!!f[st.i]);};
  // «تخطَّ» (١٩ ديسمبر): لا يُجبَر الطالب على الإجابة قبل الانتقال (أسئلة الرسم مثلاً لا تُحلّ في الصفحة)؛ السؤال المتخطّى درجته صفر ويظهر في النتيجة.
  const last=st.i===Q.length-1;
  dock.innerHTML=`<button class="btn sec" id="prev">السابق</button>`+(sim()?`<button class="btn" id="nx">${last?'راجع وسلّم':'التالي'}</button>`:st.checked[st.i]?`<button class="btn" id="next">${RV?(RV.some(x=>x>st.i)?'الخطأ التالي':'النتيجة'):st.i==Q.length-1?'النتيجة':'التالي'}</button>`:`<button class="btn sec" id="skip">${DY?'لا أعرف':st.i==Q.length-1?'النتيجة':'تخطَّ'}</button><button class="btn" id="chk">تحقّق</button>`);
  $('#prev').onclick=()=>go(st.i-1);
  if($('#next'))$('#next').onclick=()=>Date.now()-ckT<900||go(RV?RV.find(x=>x>st.i)??Q.length:st.i+1);
  // من أجاب ثم ضغط «تخطَّ» يرى التصحيح أولاً (٢٦ ديسمبر)
  if($('#skip'))$('#skip').onclick=()=>DY?check(1):q.k!=='order'&&answered(q,st.ans[st.i]||{})?check():go(st.i+1);
  if($('#chk'))$('#chk').onclick=()=>check();
  if($('#nx'))$('#nx').onclick=()=>last?openMap():go(st.i+1);
  if(st.checked[st.i])verdict(q);
}
function inp(id,neg,val){return `${neg?`<button class="neg" type="button" data-neg="${id}" aria-pressed="${String(val||'').startsWith('-')}" aria-label="سالب">−</button>`:''}<input class="in" id="${id}" inputmode="decimal" autocomplete="off" value="${esc(ar(String(val||'').replace(/^-/,'')))}">`}
const chipsRow=(key,vals,sel,lab)=>`<div class="chips">${vals.map(v=>`<button class="chip" data-c="${key}" data-v="${v}" aria-pressed="${(sel||[]).includes(v)}">${lab?lab[v]:ar(v)}</button>`).join('')}</div>`;
const labs=(q,arr)=>arr.slice().sort((a,b)=>a-b).map(v=>q.lab?q.lab[v]:ar(v)).join(' ، ')||'…';
function body(q){
  const A=st.ans[st.i]||{};
  if(q.k==='mc')return `<div class="opts ${q.one?'one':''}">${q.o.map((o,j)=>`<button class="opt" data-o="${j}" aria-pressed="${A.v===j}">${o}</button>`).join('')}</div>`;
  if(q.k==='nums'){
    if(q.vec)return `<div class="row" style="justify-content:center"><span>المتجه</span><span style="font-size:60px;font-weight:300">(</span><div style="display:grid;gap:8px">${q.p.map((p,j)=>`<div style="display:flex;gap:6px">${inp('n'+j,1,A['n'+j])}</div>`).join('')}</div><span style="font-size:60px;font-weight:300">)</span></div><p style="text-align:center;color:var(--ink2);font-size:15px;margin:4px 0 0">الأعلى: الإزاحة الأفقية · الأسفل: الإزاحة الرأسية</p>`;
    if(q.line)return `<div class="row ln"><span>ص =</span>${inp('n0',0,A.n0)}<span>س +</span>${inp('n1',1,A.n1)}</div>`;
    if(q.tpl)return `<div class="row tpl">${q.tpl.replace(/\{(\d)\}/g,(m,j)=>inp('n'+j,q.p[+j].neg,A['n'+j]))}</div>`;
    return q.p.map((p,j)=>`<div class="row"><label for="n${j}">${p.l}</label>${inp('n'+j,p.neg,A['n'+j])}${p.u?`<span>${p.u}</span>`:''}</div>`).join('');}
  if(q.k==='sels')return q.p.map((p,j)=>`<div class="srow"><div class="sl">${p.l}</div><div class="sopts" role="radiogroup">${q.opts.map((o,k)=>`<button class="sopt" data-sel="${j}" data-k="${k}" role="radio" aria-checked="${A['s'+j]===o}">${o}</button>`).join('')}</div></div>`).join('');
  if(q.k==='sets')return q.p.map((p,j)=>`<div class="set">${p.l} = { <span id="sv${j}">${(A['c'+j]||[]).slice().sort((a,b)=>a-b).map(ar).join(' ، ')||'…'}</span> }${chipsRow(j,q.vals||[1,2,3,4,5,6,7,8,9],A['c'+j])}</div>`).join('');
  if(q.k==='pick')return `<div class="set">${q.l} <span id="sv0">${labs(q,A.c0||[])}</span>${chipsRow(0,q.vals||[1,2,3,4,5,6,7,8,9],A.c0,q.lab)}</div>`;
  if(q.k==='cells'){const sh=A.sh||[];return `<div class="cells" style="grid-template-columns:repeat(${q.c},${q.w||46}px);--cw:${q.w||46}px">${Array.from({length:q.r*q.c},(_,id)=>q.fixed.includes(id)?`<span class="cl fx"></span>`:`<button class="cl${q.lab?' lb':''}" data-sh="${id}" aria-pressed="${sh.includes(id)}" aria-label="${q.lab?q.lab[id]:'مربع '+(id+1)}">${q.lab?q.lab[id]:''}</button>`).join('')}</div><p style="text-align:center;margin:6px 0 0;color:var(--ink2);font-size:15px">اضغط على المربع لتظليله</p>`;}
  if(q.k==='yn'){const c=q.cols||['نعم','لا'];return `<table class="yn"><tr><th>${EN?'Statements':'العبارة'}</th><th>${c[0]}</th><th>${c[1]}</th></tr>${q.p.map((p,j)=>`<tr><td>${p.l}</td>${[1,0].map(v=>`<td><button class="chip" data-y="${j}" data-v="${v}" aria-pressed="${A['y'+j]===v}" aria-label="${v?c[0]:c[1]}">${A['y'+j]===v?'✓':''}</button></td>`).join('')}</tr>`).join('')}</table>`;}
  if(q.k==='fracs')return q.p.map((p,j)=>`<div class="row"><span class="math">${p.l}</span><div style="display:grid;gap:6px;justify-items:center">${inp('f'+j+'a',0,A['f'+j+'a'])}<div style="height:3px;width:110px;background:var(--ink);border-radius:2px"></div>${inp('f'+j+'b',0,A['f'+j+'b'])}</div></div>`).join('');
  if(q.k==='frac')return `<div class="row" style="justify-content:center"><span>${q.pre||''}</span><div style="display:grid;gap:6px;justify-items:center">${inp('f0',0,A.f0)}<div style="height:3px;width:110px;background:var(--ink);border-radius:2px"></div>${inp('f1',0,A.f1)}</div></div>`;
  if(q.k==='order'){const ord=A.ord||shuffle(q.items.map((_,j)=>j));st.ans[st.i]=Object.assign(A,{ord});
    return `${q.hint?`<p style="margin:10px 0 0;color:var(--ink2);font-size:16px">${q.hint}</p>`:''}<ol class="order">${ord.map((j,pos)=>`<li><span class="n">${ar(pos+1)}</span><span>${q.items[j]}</span><span class="mv"><button data-up="${pos}" aria-label="أعلى">▲</button><button data-dn="${pos}" aria-label="أسفل">▼</button></span></li>`).join('')}</ol>`;}
  if(q.k==='mix')return `<div class="row"><span>مركز التكبير هو (س ، ص):</span></div>${q.parts[0].p.map((p,j)=>`<div class="row"><label for="n${j}">${p.l}</label>${inp('n'+j,1,A['n'+j])}</div>`).join('')}<div class="row"><span>${q.parts[1].l}</span></div><div class="opts">${q.parts[1].o.map((o,j)=>`<button class="opt" data-o="${j}" aria-pressed="${A.v===j}">${o}</button>`).join('')}</div>`;
  if(q.k==='txt')return q.p.map((p,j)=>`<div class="tx">${p.l?`<label for="t${j}">${p.l}</label>`:''}<textarea id="t${j}" data-t="${j}" rows="${p.rows||2}" placeholder="${EN?(PH?PH[0]:'Write your answer here'):'اكتب إجابتك هنا'}"${EN?' dir="ltr" lang="'+TL+'" spellcheck="false"':''}>${esc(A['t'+j]||'')}</textarea></div>`).join('');
  if(q.k==='wr')return `<div class="wr"><textarea id="w0" data-w="0" rows="${q.rows||11}" dir="ltr" lang="${TL}" spellcheck="false" placeholder="${PH?PH[1]:`Write here (at least ${q.min||80} words)`}…">${esc(A.w0||'')}</textarea><div class="wcount" id="wcn"><bdi dir="ltr">${wc(A.w0)}</bdi> كلمة${q.min?` · المطلوب ${ar(q.min)} كلمة على الأقل`:''}</div></div>`;
  if(q.k==='nmc')return q.p.map((p,j)=>`<div class="row"><label for="n${j}">${p.l}</label>${inp('n'+j,p.neg,A['n'+j])}${p.u?`<span>${p.u}</span>`:''}</div>`).join('')+`<div class="row"><span style="flex:1 1 auto;white-space:normal">${q.l2}</span></div><div class="opts one">${q.o.map((o,j)=>`<button class="opt" data-o="${j}" aria-pressed="${A.v===j}">${o}</button>`).join('')}</div>`;
  if(q.k==='shade'){const sh=A.sh||[];let k=0;return `<div class="shade">${q.groups.map(n=>`<div class="sg">${Array.from({length:n},()=>{const id=k++;return `<button class="sc" data-sh="${id}" aria-pressed="${sh.includes(id)}" aria-label="جزء ${id+1}"></button>`}).join('')}</div>`).join('')}</div><p style="text-align:center;margin:6px 0 0;color:var(--ink2);font-size:15px">اضغط على الجزء لتظليله</p>`;}
  return '';
}
function shuffle(a){let s=a.slice();do{for(let i=s.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s[i],s[j]]=[s[j],s[i]];}}while(s.length>1&&s.every((v,i)=>v===i));return s}
const A=()=>st.ans[st.i]=st.ans[st.i]||{};
function bind(q){
  if(st.checked[st.i]){document.querySelectorAll('#ans button,#ans input,#ans select,#ans textarea').forEach(e=>e.disabled=true);return;}
  document.querySelectorAll('[data-t]').forEach(t=>t.oninput=()=>{A()['t'+t.dataset.t]=t.value;save();});
  document.querySelectorAll('[data-w]').forEach(t=>t.oninput=()=>{A().w0=t.value;const n=wc(t.value),c=$('#wcn');if(c){c.querySelector('bdi').textContent=n;c.classList.toggle('ok',!q.min||n>=q.min);}save();});
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{A().v=+b.dataset.o;document.querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-pressed',x===b));save();});
  document.querySelectorAll('#ans input').forEach(i=>i.oninput=()=>{const c=i.selectionStart;i.value=i.value.replace(/\d/g,d=>AR[d]).replace(/\./g,'٫');try{i.setSelectionRange(c,c)}catch(_){}
    const nb=document.querySelector(`[data-neg="${i.id}"]`);A()[i.id]=(nb&&nb.getAttribute('aria-pressed')==='true'?'-':'')+i.value;save();});
  document.querySelectorAll('[data-neg]').forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');document.getElementById(b.dataset.neg).oninput();});
  document.querySelectorAll('[data-sel]').forEach(b=>b.onclick=()=>{const j=b.dataset.sel;A()['s'+j]=q.opts[+b.dataset.k];document.querySelectorAll(`[data-sel="${j}"]`).forEach(x=>x.setAttribute('aria-checked',x===b));save();});
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const k='c'+b.dataset.c,v=+b.dataset.v,arr=A()[k]=A()[k]||[];const i=arr.indexOf(v);i<0?arr.push(v):arr.splice(i,1);b.setAttribute('aria-pressed',i<0);const sv=$('#sv'+b.dataset.c);if(sv)sv.textContent=q.k==='pick'?labs(q,arr):arr.slice().sort((a,b)=>a-b).map(ar).join(' ، ')||'…';save();});
  document.querySelectorAll('[data-y]').forEach(b=>b.onclick=()=>{A()['y'+b.dataset.y]=+b.dataset.v;document.querySelectorAll(`[data-y="${b.dataset.y}"]`).forEach(x=>{const on=x===b;x.setAttribute('aria-pressed',on);x.textContent=on?'✓':'';});save();});
  document.querySelectorAll('[data-up],[data-dn]').forEach(b=>b.onclick=()=>{const o=A().ord,p=+(b.dataset.up??b.dataset.dn),t=b.dataset.up!=null?p-1:p+1;if(t<0||t>=o.length)return;[o[p],o[t]]=[o[t],o[p]];save();$('#ans').innerHTML=body(q);bind(q);});
  document.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const arr=A().sh=A().sh||[],v=+b.dataset.sh,i=arr.indexOf(v);i<0?arr.push(v):arr.splice(i,1);b.setAttribute('aria-pressed',i<0);save();});
}
function grade(q,a){
  a=a||{};
  if(q.k==='mc')return [a.v===q.a||(q.alt||[]).includes(a.v)?q.m:0,{}];
  if(q.k==='wr')return [a.band!=null?Math.min(q.m,a.band):0,{wr:a.band!=null}];
  if(q.k==='txt'){const r=q.p.map((p,j)=>p.acc?(p.acc.some(w=>Array.isArray(w)?w.every(x=>nrm(a['t'+j]).includes(nrm(x))):nrm(a['t'+j]).includes(nrm(w)))?1:0):(a['g'+j]===1?1:a['g'+j]===0?0:null));return [r.reduce((x,v,j)=>x+(v===1?(q.p[j].m||1):0),0),{tx:r}];}
  if(q.k==='nums'){
    if(q.any){const got=q.p.map((p,j)=>num(a['n'+j])),used=[];let hit=0;q.p.forEach(p=>{const k=got.findIndex((g,i)=>!used.includes(i)&&eq(g,p.a));if(k>=0){hit++;used.push(k);}});
      return [q.tiers?q.tiers[hit]:q.all?(hit===q.p.length?q.m:0):hit*q.m/q.p.length,{ok:used.map(i=>'n'+i)}];}
    if(q.fn){const v=q.p.map((p,j)=>num(a['n'+j])),r=q.fn(v),sc=typeof r==='number'?r:(r&&v.every(x=>!isNaN(x))?q.m:0);return [Math.min(q.m,sc),{ok:sc>=q.m?q.p.map((p,j)=>'n'+j):[]}];}
    const res=q.p.map((p,j)=>Math.abs(num(a['n'+j])-p.a)<=(p.tol||1e-9)),per=q.p.map(p=>p.m!=null?p.m:q.m/q.p.length);
    let sc=q.tiers?q.tiers[res.filter(Boolean).length]:res.reduce((s,r,j)=>s+(r?per[j]:0),0);
    if(q.steps&&res[res.length-1])sc=Math.max(sc,q.steps);
    return [Math.min(q.m,sc),{ok:q.p.map((p,j)=>res[j]?'n'+j:null).filter(Boolean)}];}
  if(q.k==='sels'){const r=q.p.map((p,j)=>a['s'+j]===p.a);if(q.tiers)return [q.tiers[r.filter(Boolean).length],{sel:r}];return [q.each?r.filter(Boolean).length*q.m/q.p.length:(r.every(Boolean)?q.m:0),{sel:r}];}
  if(q.k==='sets'){const r=q.p.map((p,j)=>{const s=(a['c'+j]||[]).slice().sort((x,y)=>x-y),w=p.a.slice().sort((x,y)=>x-y);return s.length===w.length&&s.every((v,i)=>v===w[i]);});return [r.filter(Boolean).length*q.m/q.p.length,{sets:r}];}
  if(q.k==='pick'&&q.all){const s=a.c0||[];return [s.length===q.a.length&&s.every(v=>q.a.includes(v))?q.m:0,{}];}
  if(q.k==='cells'&&q.tiers){const s=a.sh||[],g=s.filter(v=>q.ok.includes(v)).length,b=s.length-g;return [q.tiers[Math.max(0,g-b)],{cells:1}];}
  if(q.k==='cells'){const s=a.sh||[];return [s.length===(q.n||1)&&s.every(v=>q.ok.includes(v))?q.m:0,{cells:1}];}
  if(q.k==='pick'){const s=a.c0||[],good=s.filter(v=>q.a.includes(v)).length,bad=s.length-good;return [Math.max(0,Math.min(q.m,(good-bad)*q.m/q.a.length)),{}];}
  if(q.k==='yn'){const r=q.p.map((p,j)=>a['y'+j]===p.a);if(q.tiers)return [q.tiers[r.filter(Boolean).length],{yn:r}];return [q.each?r.filter(Boolean).length*q.m/q.p.length:(r.every(Boolean)?q.m:0),{yn:r}];}
  if(q.k==='fracs'){const r=q.p.map((p,j)=>{const n=num(a['f'+j+'a']),d=num(a['f'+j+'b']);return Number.isInteger(n)&&Number.isInteger(d)&&d>0&&n*p.a[1]===d*p.a[0];});return [r.filter(Boolean).length*q.m/q.p.length,{fr:r}];}
  if(q.k==='frac'){const n=num(a.f0),d=num(a.f1),ok=Number.isInteger(n)&&Number.isInteger(d)&&d>0&&n*q.a[1]===d*q.a[0],simple=ok&&(q.eqOk||n===q.a[0]);return [simple?q.m:ok?(q.partial??q.m-1):0,{frac:ok,simple}];}
  if(q.k==='order'){const o=a.ord||[],r=o.map((v,i)=>v===i),k=r.filter(Boolean).length;return [q.each?k*q.m/o.length:k===o.length?q.m:(q.full?0:(k>=(q.part||2)?1:0)),{ord:r}];}
  if(q.k==='nmc'){const r=q.p.map((p,j)=>Math.abs(num(a['n'+j])-p.a)<=(p.tol||1e-9));return [r.reduce((s,x,j)=>s+(x?q.p[j].m:0),0)+(a.v===q.a?q.m2:0),{ok:q.p.map((p,j)=>r[j]?'n'+j:null).filter(Boolean)}];}
  if(q.k==='mix'){const c=eq(num(a.n0),q.parts[0].p[0].a)&&eq(num(a.n1),q.parts[0].p[1].a),f=a.v===q.parts[1].a;return [(c?q.parts[0].m:0)+(f?q.parts[1].m:0),{ok:c?['n0','n1']:[]}];}
  if(q.k==='shade'){const n=(a.sh||[]).length;return [n===q.a?q.m:0,{}];}
  return [0,{}];
}
function answered(q,a){
  const filled=k=>String(a[k]||'').replace('-','')!=='';
  if(q.k==='mc')return a.v!=null;
  if(q.k==='nums')return q.p.every((p,j)=>filled('n'+j));
  if(q.k==='sels')return q.p.every((p,j)=>a['s'+j]);
  if(q.k==='sets')return q.p.every((p,j)=>(a['c'+j]||[]).length);
  if(q.k==='pick')return (a.c0||[]).length;
  if(q.k==='yn')return q.p.every((p,j)=>a['y'+j]!=null);
  if(q.k==='fracs')return q.p.every((p,j)=>filled('f'+j+'a')&&filled('f'+j+'b'));
  if(q.k==='frac')return filled('f0')&&filled('f1');
  if(q.k==='order')return true;
  if(q.k==='mix')return filled('n0')&&filled('n1')&&a.v!=null;
  if(q.k==='nmc')return q.p.every((p,j)=>filled('n'+j))&&a.v!=null;
  if(q.k==='shade'||q.k==='cells')return (a.sh||[]).length;
  if(q.k==='txt')return q.p.every((p,j)=>String(a['t'+j]||'').trim());
  if(q.k==='wr')return String(a.w0||'').trim().length>0;
}
// الشاشات الصغيرة: خيارٌ أعرض من عموده يجعل الخيارات عموداً واحداً، والمعادلة الأطول من الشاشة تلتفّ
function fit(){
  document.querySelectorAll('.opts:not(.one)').forEach(o=>{if([...o.children].some(b=>b.scrollWidth>b.clientWidth+1))o.classList.add('one');});
  document.querySelectorAll('#app .math').forEach(m=>{if(m.getBoundingClientRect().width>$('#app').clientWidth)m.style.whiteSpace='normal';});
}
function check(dunno){
  const q=Q[st.i],a=st.ans[st.i]||{};
  if(!dunno&&!answered(q,a)){const b=$('#chk');b.textContent='أجب أولاً';setTimeout(()=>{if($('#chk'))$('#chk').textContent='تحقّق'},1300);return;}
  st.checked[st.i]=1;st.score[st.i]=grade(q,a)[0];ckT=Date.now();save();render();showRes();celebrate(q);
}
// ── تأثيرات الإجابة (٢٧ ديسمبر): تُعرض مرة واحدة لحظة «تحقّق» فقط، لا عند الرجوع إلى السؤال ولا في الامتحان التجريبي.
// الصحّ: علامة تُرسم وقصاصات والرفيق يقفز. الخطأ: هزّة خفيفة ثم دائرة قلمٍ على الإجابة الصحيحة. تقف كلها مع «تقليل الحركة» في الجهاز.
// الصوت: يُولَّد في المتصفّح بلا ملفات، وأزمنته هي أزمنة الحركة نفسها في exam.css (العلامة ٠٫١٢، رسمها ٠٫٣، القلم ٠٫٥–١٫٢٥).
let AC=null;
const muted=()=>{try{return localStorage.getItem('talib_mute')==='1';}catch(_){return false;}};   // مشترك مع «ألعابي»
const wake=()=>{if(muted())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume().catch(()=>{});}catch(_){}};
document.addEventListener('click',wake,true);   // يصحو مع أول ضغطة، فلا يتأخّر صوت أول إجابة
function score(ac,kind,n,t0){
  const out=ac.createGain(),lim=ac.createDynamicsCompressor();out.gain.value=.55;out.connect(lim).connect(ac.destination);
  // نقرة خشبية دافئة (ماريمبا): نغمة أساس ونغمة رابعة تخفت سريعاً
  const note=(f,t,d,v)=>[[1,1,d],[3.93,.28,d*.3],[2,.12,d*.6]].forEach(([m,a,x])=>{const o=ac.createOscillator(),g=ac.createGain(),T=t0+t;o.frequency.value=f*m;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v*a,T+.004);g.gain.exponentialRampToValueAtTime(.0001,T+x);o.connect(g).connect(out);o.start(T);o.stop(T+x+.02);});
  const noise=(t,d,v,f,q,shape)=>{const L=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,L,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<L;i++)c[i]=(Math.random()*2-1)*shape(i/L);const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;g.gain.value=v;s.connect(bp).connect(g).connect(out);s.start(t0+t);};
  const pop=v=>noise(0,.11,v,1500,.7,x=>Math.pow(1-x,5));
  const S=[523.25,587.33,659.25,783.99,880];   // سلّم خماسي: كل إجابة متتالية ترفع النغمة درجة
  const up=k=>S[k%5]*2**Math.floor(k/5);
  if(kind==='good'){const k=Math.min(Math.max(n-1,0),7);pop(.5);note(up(k),.12,.4,.5);note(up(k+2),.3,.7,.55);
    if(n>=3&&n%3===0)[4,5,7].forEach((j,i)=>note(up(k+j),.42+i*.09,.9,.42));}
  else if(kind==='part'){note(523.25,.12,.4,.4);note(587.33,.3,.55,.35);}
  else if(kind==='no'){note(196,.04,.22,.6);note(174.61,.2,.3,.5);
    // حفيف القلم بطول رسم الدائرة، ثم نقرة لطيفة عند تمامها
    if(n){noise(.5,.75,.3,3200,.9,x=>Math.sin(Math.PI*x)**.5*(.55+.45*Math.sin(x*34)));note(659.25,1.25,.5,.28);}}
  else if(kind==='end'){pop(.7);[0,2,3,5].forEach((j,i)=>note(up(j),.05+i*.13,.8,.45));[5,7,8,10].forEach(j=>note(up(j),.62,1.5,.22));[10,12,11,13].forEach((j,i)=>note(up(j),.85+i*.12,.6,.1));}
}
window.__khsnd=score;
function sound(kind,n){if(muted()||(AU&&!AU.paused))return;wake();if(AC)try{score(AC,kind,n,AC.currentTime+.015);}catch(_){}}
const CALM=matchMedia('(prefers-reduced-motion:reduce)');
function confetti(x,y,n,pow){
  if(CALM.matches)return;
  const box=document.createElement('div'),C=['#FFC53D','#FF7A2F','#1F8A5B','#2F7FD0','#8A5CD1','#FF9DB0'];box.className='cfx';box.setAttribute('aria-hidden','true');document.body.append(box);
  let last;
  for(let i=0;i<n;i++){
    const e=document.createElement('i'),a=-Math.PI/2+(Math.random()-.5)*2.3,v=(.55+Math.random()*.75)*pow,sp=(Math.random()-.5)*1100,w=7+Math.random()*7,T=1+Math.random()*.7,K=[];
    e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${i%3?w*.55:w}px;background:${C[i%6]};border-radius:${i%3?2:9}px`;
    for(let k=0;k<=12;k++){const t=k/12*T;K.push({transform:`translate(${Math.cos(a)*v*t*(1-t*.22)}px,${Math.sin(a)*v*t+560*t*t}px) rotate(${sp*t}deg) scaleY(${k%2&&i%3?.35:1})`,opacity:k<9?1:(12-k)/3});}
    box.append(e);const an=e.animate(K,{duration:T*1000,fill:'both',easing:'linear'});if(!last||T>last[1])last=[an,T];
  }
  last[0].onfinish=()=>box.remove();
}
// دائرة القلم حول الخيار الصحيح، بأسلوب دائرة الدرجة في صفحة النتيجة
function penRing(o){
  const w=o.offsetWidth+14,h=o.offsetHeight+14,g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('viewBox',`0 0 ${w} ${h}`);g.setAttribute('class','pen');g.setAttribute('aria-hidden','true');
  const x=v=>(v*w).toFixed(1),y=v=>(v*h).toFixed(1);
  g.innerHTML=`<path pathLength="100" d="M${x(.9)} ${y(.1)}C${x(.6)} ${y(-.02)} ${x(.1)} ${y(.0)} ${x(.02)} ${y(.45)}S${x(.3)} ${y(1)} ${x(.6)} ${y(.97)} ${x(1.01)} ${y(.8)} ${x(.98)} ${y(.42)} ${x(.8)} ${y(.05)} ${x(.62)} ${y(.04)}"/>`;
  o.classList.add('penned');o.append(g);
}
function celebrate(q){
  const c=res(q),v=$('.vd');if(c==='w'||!v)return;
  v.classList.add('fx');
  if(c==='good'){
    let n=0;for(let j=st.i;j>=0&&st.checked[j]&&st.score[j]>=Q[j].m;j--)n++;
    const big=n>=3&&n%3===0,b=v.querySelector('i').getBoundingClientRect();
    if(n>=3)v.querySelector('b').insertAdjacentHTML('afterend',`<small>${ar(n)}${n<11?' إجابات صحيحة متتالية':' إجابة صحيحة متتالية'}</small>`);
    if(!CALM.matches){v.insertAdjacentHTML('beforeend',KH.img('cheer','jump',EXG));const im=v.querySelector('.jump');if(im)im.onanimationend=()=>im.remove();}
    sound('good',n);confetti(b.left+b.width/2,b.top,big?70:34,big?760:600);
  }else{
    document.querySelectorAll('#ans .bad').forEach(e=>e.classList.add('shk'));
    const ok=[...document.querySelectorAll('#ans .opt.ok')];const ring=ok.length===1&&c==='no';
    sound(c==='no'?'no':'part',ring&&!CALM.matches?1:0);if(ring)penRing(ok[0]);
  }
}
// «لا أعرف» في تحدّي اليوم: يُعرض الحل بلا كلمة «خاطئة»
const dunno=q=>DY&&!answered(q,st.ans[st.i]||{});
// نتيجة السؤال (٢٦ ديسمبر): شريطٌ ثابت فوق الأزرار يقول صحّ أم خطأ وما الصحيح، فلا يفوت الطالبَ تصحيحُه
const res=q=>{const a=st.ans[st.i]||{},[sc,d]=grade(q,a),pend=(q.k==='txt'&&d.tx.includes(null))||(q.k==='wr'&&!d.wr);return pend?'w':sc>=q.m?'good':sc>0?'part':'no';};
const optTx=h=>/<(img|svg|table|div|br|p)\b/.test(h)||plain(h).length>60?'':h;
function verdict(q){
  const c=res(q),tx=q.k==='mc'?optTx(String(q.o[q.a])):'',v=document.createElement('div');v.className='vd '+c;v.setAttribute('role','status');
  const more=c==='good'?'':c==='w'?'قارن إجابتك بالإجابة النموذجية أعلاه':tx?`الإجابة الصحيحة: <bdi>${tx}</bdi>`:q.k==='mc'||q.k==='sels'||q.k==='yn'?'الإجابة الصحيحة بالأخضر':'اقرأ الإجابة الصحيحة في الحل أعلاه';
  v.innerHTML=`<i aria-hidden="true">${c==='good'?'<svg viewBox="0 0 24 24"><path pathLength="100" d="M5 12.5l4.5 4.5L19 7.5"/></svg>':c==='no'?'✗':c==='w'?'؟':'½'}</i><span><b>${{good:'إجابة صحيحة',no:dunno(q)?'تعلّمها الآن':'إجابة خاطئة',part:'صحيحة جزئياً',w:'قيّم إجابتك'}[c]}</b>${more?`<small>${more}</small>`:''}</span>`;
  mathify(v);$('#dock').prepend(v);
}
// بعد «تحقّق» تتحرّك الصفحة حتى يظهر الحل، وتبقى الخيارات الملوّنة ظاهرة ما أمكن
function showRes(){
  const f=$('#fb').getBoundingClientRect(),a=$('#ans').getBoundingClientRect(),top=(($('header')||{}).offsetHeight||90)+10,bot=$('#dock').getBoundingClientRect().top;
  let y=Math.min(f.bottom-bot+10,a.top-top);if(f.top-y>bot-130)y=Math.min(f.top-top,f.top-bot+Math.min(f.height,260));
  if(y>0)window.scrollBy({top:y,behavior:'smooth'});
}
function showFb(q){
  const a=st.ans[st.i]||{},[sc,d]=grade(q,a),fb=$('#fb');
  if(q.k==='mc'||q.k==='mix'||q.k==='nmc'){const right=q.k==='mix'?q.parts[1].a:q.a;document.querySelectorAll('[data-o]').forEach(b=>{const j=+b.dataset.o;if(j===right||(j===a.v&&(q.alt||[]).includes(j)))b.classList.add('ok');else if(j===a.v)b.classList.add('bad');});}
  document.querySelectorAll('#ans input').forEach(i=>i.classList.add((d.ok||[]).includes(i.id)?'ok':'bad'));
  if(q.k==='frac')document.querySelectorAll('#ans input').forEach(i=>{i.classList.remove('ok','bad');i.classList.add(d.simple?'ok':'bad')});
  if(d.sel)q.p.forEach((p,j)=>document.querySelectorAll(`[data-sel="${j}"]`).forEach(b=>{const o=q.opts[+b.dataset.k];if(o===p.a)b.classList.add('ok');else if(o===a['s'+j])b.classList.add('bad');}));
  if(d.yn)q.p.forEach((p,j)=>document.querySelectorAll(`[data-y="${j}"]`).forEach(b=>{if(+b.dataset.v===p.a)b.classList.add('ok');else if(+b.dataset.v===a['y'+j])b.classList.add('bad');}));
  if(d.cells)document.querySelectorAll('.cells [data-sh]').forEach(b=>{const v=+b.dataset.sh;if(q.ok.includes(v)&&!(a.sh||[]).includes(v))b.classList.add('can');else if((a.sh||[]).includes(v))b.classList.add(q.ok.includes(v)?'ok':'bad');});
  if(d.ord)document.querySelectorAll('.order li').forEach((li,i)=>li.classList.add(d.ord[i]?'ok':'bad'));
  const pend=(q.k==='txt'&&d.tx.includes(null))||(q.k==='wr'&&!d.wr);
  const cls=pend?'part':sc>=q.m?'good':sc>0?'part':'no',title=pend?(q.k==='wr'?'قيّم كتابتك بسلّم التصحيح أدناه':'قارن إجابتك بالإجابة النموذجية وقيّمها'):sc>=q.m?'إجابة صحيحة':sc>0?'إجابة صحيحة جزئياً':dunno(q)?'هذا هو الحل':'إجابة خاطئة';
  let extra='';
  if(q.k==='sets')extra=`<p style="margin:0 0 4px">${q.p.map((p,j)=>`${p.l}: ${d.sets[j]?'✓':'✗'}`).join(' · ')}</p>`;
  if(q.k==='order')extra=`<p style="margin:0 0 4px">الترتيب الصحيح:</p><ol>${q.items.map(t=>`<li>${t}</li>`).join('')}</ol>`;
  if(q.k==='frac'&&d.frac&&!d.simple)extra='<p style="margin:0 0 4px">كسرك يساوي الناتج، لكنه ليس في أبسط صورة.</p>';
  if(q.k==='txt'){document.querySelectorAll('#ans textarea').forEach((t,j)=>{if(q.p[j].acc)t.classList.add(d.tx[j]?'ok':'bad');});
    extra=`<div class="mdls">${q.p.map((p,j)=>`<div class="mdl">${q.p.length>1?`<b>${p.l?p.l.replace(/<[^>]+>/g,''):'الجزء '+ar(j+1)}</b>`:''}<p>الإجابة النموذجية: ${EN?`<bdi dir="ltr" lang="${TL}">${p.a}</bdi>`:p.a}</p>${p.acc?`<span class="st ${d.tx[j]?'y':'n'}">${d.tx[j]?'✓ صحيحة':'✗ غير مطابقة'}</span>`:`<div class="sgr"><span>قارن إجابتك بالنموذجية:</span><button data-g="${j}" data-v="1" aria-pressed="${a['g'+j]===1}">✓ أصبت</button><button data-g="${j}" data-v="0" aria-pressed="${a['g'+j]===0}">✗ لم أصب</button></div>`}</div>`).join('')}</div>`;}
  if(q.k==='wr'){const n=wc(a.w0);
    extra=`<p style="margin:0 0 6px">عدد كلماتك: <bdi dir="ltr">${n}</bdi>${q.min&&n<q.min?` <b style="color:var(--warn)">(أقل من ${ar(q.min)} كلمة)</b>`:''}</p>${q.tips?`<b>تأكّد أن كتابتك فيها:</b><ul class="en-l" dir="ltr">${q.tips.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}${q.model?`<div class="mdl"><b>نموذج إرشادي (من إعداد خُطّة، وليس الإجابة الوحيدة):</b><p dir="ltr" lang="${TL}" class="en-p">${q.model}</p></div>`:''}<b>سلّم التصحيح الرسمي: اختر الدرجة التي تستحقها كتابتك</b><div class="rub">${q.rub.map(([b,t])=>`<button data-band="${b}" aria-pressed="${a.band===b}"><span class="bn">${ar(b)}</span><span dir="ltr" lang="${TL}">${t}</span></button>`).join('')}</div>`;}
  if(q.tr)extra+=`<details class="trs"${q.k==='yn'||q.k==='mc'?' open':''}><summary>نص الاستماع</summary><div dir="ltr" lang="${TL}">${q.tr}</div></details>`;
  fb.className='fb show '+cls;
  // الرفيق يظهر بعد التحقّق فقط، وحين تنقص الدرجة
  fb.innerHTML=`${!pend&&cls!=='good'&&!(DY&&EN)?KH.img('think','',EXG):''}<h4>${title}</h4>${DY?'':`<small>درجتك: ${fmt(sc)} من ${ar(q.m)}</small>`}${extra}${q.s&&q.s.length?`<b>${q.k==='txt'?'ملاحظات التصحيح':'خطوات الحل'}:</b><ol>${q.s.map(x=>`<li${EN?' dir="auto"':''}>${x}</li>`).join('')}</ol>`:''}${q.per?`<p style="margin:6px 0 0;font-size:16px;color:var(--ink2)">توزيع الدرجة: ${q.per}</p>`:''}`;
  fb.querySelectorAll('[data-band]').forEach(b=>b.onclick=()=>{const A2=st.ans[st.i]=st.ans[st.i]||{};A2.band=+b.dataset.band;st.score[st.i]=grade(q,A2)[0];save();render();});
  fb.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const A2=st.ans[st.i]=st.ans[st.i]||{};A2['g'+b.dataset.g]=+b.dataset.v;st.score[st.i]=grade(q,A2)[0];save();render();});
}
// خريطة الأسئلة: تُفتح بالضغط على رقم السؤال، ومنها يُسلَّم الامتحان التجريبي
function openMap(){
  if(st.i<0||st.i>=Q.length)return;
  const S=sim(),fl=st.fl||{},no=Q.filter((q,i)=>!has(i)).length,d=document.createElement('dialog');d.id='map';d.className='map';d.setAttribute('aria-labelledby','map-t');
  const cls=i=>st.checked[i]?(pending(i)?'w':st.score[i]>=Q[i].m?'g':st.score[i]>0?'p':'n'):has(i)?'a':'';
  const nm={g:'صحيح',p:'بعض الدرجة',n:'يحتاج مراجعة',w:'بانتظار تقييمك',a:'أجبت عنه','':'لم يُجب'};
  d.innerHTML=`<div class="mh"><h2 id="map-t">الأسئلة</h2><button type="button" class="mx0" aria-label="إغلاق">×</button></div>
    <p>${S?(no?`بقي ${cnt(no)} بلا إجابة.`:'أجبت عن كل الأسئلة.'):'اضغط رقم السؤال لتنتقل إليه.'}</p>
    <div class="rv">${Q.map((q,i)=>`<button type="button" class="${cls(i)}${fl[i]?' f':''}${i===st.i?' cur':''}" data-go="${i}" aria-label="السؤال ${ar(i+1)}، ${nm[cls(i)]}${fl[i]?'، معلَّم للرجوع إليه':''}"${i===st.i?' aria-current="true"':''}>${ar(i+1)}${fl[i]?FLAG:''}</button>`).join('')}</div>
    <div class="ma">${S?'<button type="button" class="btn" id="sbm">سلّم الإجابات</button>':'<button type="button" class="btn sec" id="sbm">اعرض النتيجة</button>'}</div>`;
  document.body.append(d);d.onclose=()=>d.remove();d.onclick=e=>{if(e.target===d)d.close();};
  d.querySelector('.mx0').onclick=()=>d.close();
  d.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{d.close();RV=null;go(+b.dataset.go);});
  d.querySelector('#sbm').onclick=()=>{d.close();S?submit():go(Q.length);};
  d.showModal();(d.querySelector('.cur')||d).focus();
}
const cnt=n=>n===1?'سؤال واحد':n===2?'سؤالان':ar(n)+(n<11?' أسئلة':' سؤالاً');
// الأسئلة المقالية: درجتها من مقارنة الطالب بالإجابة النموذجية، فهي معلّقة حتى يقيّمها
const pending=i=>{const q=Q[i];if(!st.checked[i])return false;const d=grade(q,st.ans[i])[1];return (q.k==='txt'&&d.tx.includes(null))||(q.k==='wr'&&!d.wr);};
function submit(){
  Q.forEach((q,i)=>{if(has(i)){st.checked[i]=1;st.score[i]=grade(q,st.ans[i])[0];}});
  st.sub=1;st.end=st.end||Math.min(Date.now(),st.t0+LIM);save();go(Q.length);
}
// تكبير صور السؤال ورسومه بالضغط عليها
function zoomable(){
  document.querySelectorAll('#app .upf img,#app .upf>svg,#app .stem~.fig,#app .stem .fig,#app .stem img:not(.ay),#app .sheet>img').forEach(f=>{if(f.closest('button,a')||f.querySelector('button,input'))return;
    f.classList.add('zm');f.tabIndex=0;f.setAttribute('role','button');if(!f.getAttribute('aria-label'))f.setAttribute('aria-label',(f.alt?f.alt+'، ':'')+'اضغط للتكبير');
    f.onclick=()=>zoom(f);f.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom(f);}};});
}
function zoom(f){
  const d=document.createElement('dialog');d.className='zoom';d.setAttribute('aria-label','الصورة مكبّرة');const c=f.cloneNode(true);c.removeAttribute('tabindex');c.removeAttribute('role');c.removeAttribute('style');c.className='';
  const w=document.createElement('div');w.className='zw';w.append(c);d.append(w);d.insertAdjacentHTML('beforeend','<div class="za"><button type="button" class="btn sec" data-z="1">تكبير أكثر</button><button type="button" class="btn" data-z="0">رجوع إلى السؤال</button></div>');
  document.body.append(d);d.onclose=()=>d.remove();
  d.querySelector('[data-z="0"]').onclick=()=>d.close();
  d.querySelector('[data-z="1"]').onclick=e=>{const on=d.classList.toggle('x2');e.currentTarget.textContent=on?'تصغير':'تكبير أكثر';if(on){w.scrollLeft=(w.scrollWidth-w.clientWidth)/-2;}};
  d.showModal();
}
function firstOpen(){if(sim()){const k=Q.findIndex((q,i)=>!has(i));return k<0?Q.length-1:k;}for(let i=0;i<Q.length;i++)if(!st.checked[i])return i;return Q.length}
function go(i){st.i=Math.max(-1,Math.min(Q.length,i));save();render();window.scrollTo({top:0,behavior:'smooth'});}
function resetAll(){const d=Object.keys(st.checked).length,last=d?Q.reduce((s,q,i)=>s+(st.score[i]||0),0):st.last;st={i:-1,ans:{},score:{},checked:{},mode:''};if(last)st.last=last;save();render();}
if(st.t0&&!st.end)startTimer();
// بعد النتيجة (٢٧ ديسمبر): مشاركة الاختبار مع زميل، وبطاقة متابعة واحدة تختفي نهائياً بعد إغلاقها أو فتحها.
// يوتيوب لرياضيات السابع فقط (شروح القناة لها)، وإنستغرام للصفوف ٨–١٢ (شرط العمر ١٣). لا شيء مشروط بالمتابعة.
const YT='https://www.youtube.com/@T.ISSA_harthy',IG='https://www.instagram.com/khottah.om/',XID=DY?[,EXG,'']:/g(\d+)-([a-z]+)-/.exec(location.pathname.split('/').pop())||[];
const FOL=XID[1]==='7'&&XID[2]==='math'?{k:'yt',u:YT,h:'شروح رياضيات السابع',p:'فيديو قصير لكل درس على يوتيوب.',b:'شاهد الشروح',i:'<rect x="2" y="5" width="20" height="14" rx="4.5"/><path d="M10 9l5 3-5 3z"/>'}
  :+XID[1]>=8?{k:'ig',u:IG,h:'تابع خُطّة',p:'جديد خُطّة وما نضيفه للطلاب، على إنستغرام.',b:'افتح إنستغرام',i:'<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.2 6.8v.01"/>'}:null;
const seenF=()=>{try{return localStorage.getItem('talib_fol_'+FOL.k);}catch(_){return '1';}},markF=()=>{try{localStorage.setItem('talib_fol_'+FOL.k,'1');}catch(_){}};
const folCard=()=>FOL&&!seenF()?`<aside class="fol" aria-label="${FOL.h}"><svg viewBox="0 0 24 24" aria-hidden="true">${FOL.i}</svg><div><b>${FOL.h}</b><p>${FOL.p}</p><a href="${FOL.u}" target="_blank" rel="noopener">${FOL.b}</a></div><button type="button" aria-label="إغلاق">×</button></aside>`:'';
// ═════ تحدّي اليوم ═════
const WD=['ح','ن','ث','ر','خ','ج','س'];
const weekRow=d=>`<ol class="dwk" aria-label="آخر سبعة أيام">${d.week.map(([k,v],i)=>`<li class="${v!=null?'on':''}${i===6?' now':''}"><span>${WD[new Date(k+'T00:00:00Z').getUTCDay()]}</span><i>${v!=null?KH.ic('fire'):''}</i></li>`).join('')}</ol>`;
function dayIntro(app,dock){
  audFor(null);$('#meta').textContent='٥ أسئلة، ٣ دقائق';
  const d=KH.daily(),any=Object.keys(st.checked).length,fin=d.today!=null;
  app.innerHTML=`<section class="sheet intro"><h1>${fin?'أنجزت تحدّي اليوم':d.streak?'حافظ على سلسلتك':'ابدأ سلسلتك اليوم'}</h1>
    <p>${fin?`أصبت ${ar(d.today)} من ${ar(Q.length)}. تحدٍّ جديد ينتظرك غداً.`:'خمسة أسئلة من امتحانات الوزارة لصفّك، تتجدّد كل يوم.'}</p>
    <div class="dst"><b>${KH.ic('fire')}${d.streak?KH.days(d.streak):'لم تبدأ بعد'}</b>${weekRow(d)}</div>
    ${any||fin?'':`<h2 class="dsh">مواد التحدّي</h2><p>ألغِ المادة التي لا تدرسها.</p><div class="dsj" role="group" aria-label="مواد التحدّي">${DY.all.map(x=>`<button type="button" data-sj="${x}" aria-pressed="${DY.subs.includes(x)}" style="--k:${KH.color(sjk(x))}">${KH.name(sjk(x))}</button>`).join('')}</div>`}</section>`;
  dock.innerHTML=fin&&any?'<button class="btn" id="go0">شاهد النتيجة</button>':fin?'<a class="btn" href="../">الرئيسية</a>':`<button class="btn" id="go0">${any?'أكمل التحدّي':'ابدأ التحدّي'}</button>`;
  if($('#go0'))$('#go0').onclick=()=>go(any?firstOpen():0);
  document.querySelectorAll('[data-sj]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')==='true',n=on?DY.subs.filter(x=>x!==b.dataset.sj):DY.all.filter(x=>x===b.dataset.sj||DY.subs.includes(x));if(!n.length)return;DY.pick(n);});
}
function dayEnd(){
  const ok=Q.filter((q,i)=>st.checked[i]&&st.score[i]>=q.m).length,left=Q.length-Object.keys(st.checked).length;
  if(left){st.i=firstOpen();save();return render();}
  const first=!st.cel,d=KH.dailyDone(ok);RV=null;$('#meta').textContent='النتيجة';document.documentElement.classList.remove('en-ex');EN=false;
  const msg=ok===Q.length?'علامة كاملة!':ok>=3?'أحسنت، عمل جيد':'تعلّمت شيئاً جديداً اليوم';
  $('#app').innerHTML=`<section class="score"><div class="scw"><div class="ring"><svg viewBox="0 0 220 150" aria-hidden="true"><path d="M30 84C22 34 78 10 128 16s78 38 66 78-64 48-110 40S28 104 40 62"/></svg><div class="big">${ar(ok)}</div><small>من ${ar(Q.length)}</small></div>${KH.img(ok>=3?'cheer':'show','rbud',EXG)}</div><h1>${msg}</h1><button type="button" class="shr" id="shr">${KH.ic('share')}شارك بطاقتك</button></section>
    <section class="sheet"><div class="dst${first?' new':''}"><b>${KH.ic('fire')}${KH.days(d.streak)}</b>${weekRow(d)}<p>ارجع غداً لتكبر سلسلتك.</p></div>
    <h2>أسئلتك</h2><div class="dls">${Q.map((q,i)=>`<button type="button" class="${st.score[i]>=q.m?'g':'n'}" data-go="${i}"><i aria-hidden="true">${st.score[i]>=q.m?'✓':'✗'}</i><b>${KH.name(sjk(q.sj))}</b><small>${st.score[i]>=q.m?'صحيحة':'راجع الحل'}</small></button>`).join('')}</div></section>${folCard()}`;
  $('#shr').onclick=()=>shareCard({day:1,score:ok,total:Q.length,pct:ok/Q.length,streak:d.streak});bindFol();
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
  $('#dock').innerHTML='<a class="btn" href="../">الرئيسية</a>';
  if(first){st.cel=1;save();if(window.khPV)window.khPV('talib-go:daily-done');const r=$('.ring').getBoundingClientRect();if(ok>=3){sound('end');confetti(r.left+r.width/2,r.top+r.height/2,ok===Q.length?110:60,640);}}
}
function bindFol(){const F=$('.fol');if(F){F.querySelector('button').onclick=()=>{markF();F.remove();};F.querySelector('a').onclick=()=>{markF();if(window.khPV)window.khPV('talib-go:'+FOL.k);};}}
// بطاقة النتيجة صورةً (card.js)، والرابط وحده بديلٌ عنها
function shareCard(o){
  const k=DY?'':sjk(XID[2]),g=EXG;
  const tx=DY?(o.pct>=.5?`أصبت ${ar(o.score)} من ${ar(o.total)} في تحدّي اليوم على خُطّة الطالب. جرّب أنت:`:'أنهيت تحدّي اليوم على خُطّة الطالب. جرّب أنت:'):'',u='https://talib.khotati.com/exams/daily?g='+g+'&s=1';
  const link=()=>DY?sendLink(tx,u):shareExam(o.tot,o.pct);
  KH.card({day:!!DY,g,name:DY?'تحدّي اليوم':KH.name(k),sub:DY?`الصف ${ar(g)}`:`الصف ${ar(g)} · ${plain(EX.sub).replace(/\d/g,d=>AR[d]).match(/الفصل الدراسي \S+/)?.[0]||'اختبار الوزارة'}`,color:DY?'#FFA45C':KH.color(k),art:DY?'':KH.art(k),score:DY?ar(o.score):fmt(o.tot),total:ar(DY?o.total:TOTAL),show:o.pct>=.5,streak:o.streak,days:o.streak?KH.days(o.streak):'',buddy:KH.buddy(),ig:+g>=8,
    text:DY?tx:shareText(o.tot,o.pct),url:DY?u:shareUrl(),link,sent:()=>{if(window.khPV)window.khPV('talib-go:card');}}).catch(link);
}
async function sendLink(t,u){
  if(window.khPV)window.khPV('talib-go:share');
  if(navigator.share)try{await navigator.share({text:t,url:u});return;}catch(e){if(e.name==='AbortError')return;}
  window.open('https://wa.me/?text='+encodeURIComponent(t+'\n'+u),'_blank','noopener');
}
const shareUrl=()=>'https://talib.khotati.com'+location.pathname+'?s=1';
const shareText=(tot,pct)=>{const n=KH.name(sjk(XID[2]));return (pct>=.5?`حصلت على ${fmt(tot)} من ${ar(TOTAL)} في اختبار ${n}`:`اختبار ${n}`)+(XID[1]?` للصف ${ar(XID[1])}`:'')+(pct>=.5?'. جرّب أنت:':'، تعال نحلّه:');};
const shareExam=(tot,pct)=>sendLink(shareText(tot,pct),shareUrl());
function renderEnd(){
  if(DY)return dayEnd();
  if(st.t0&&!st.end){st.end=Math.min(Date.now(),st.t0+LIM);save();}tick();
  $('#meta').textContent='النتيجة';
  const tot=Q.reduce((s,q,i)=>s+(st.score[i]||0),0),done=Object.keys(st.checked).length,pct=tot/TOTAL;
  const lost=Q.map((q,i)=>i).filter(i=>st.checked[i]&&(st.score[i]||0)<Q[i].m),wait=lost.filter(pending);RV=null;
  const msg=pct>=.95?'ممتاز، أتقنت هذا الاختبار':pct>=.75?'أحسنت، أنت قريب من الدرجة الكاملة':pct>=.5?'عمل جيد، ومراجعة أخطائك ترفع درجتك':'بداية تتعلّم منها، راجع الحلول ثم أعد المحاولة',b=KH.img(pct>=.5?'cheer':'show','rbud',EXG);
  $('#app').innerHTML=`<section class="score"><div class="scw"><div class="ring"><svg viewBox="0 0 220 150" aria-hidden="true"><path d="M30 84C22 34 78 10 128 16s78 38 66 78-64 48-110 40S28 104 40 62"/></svg><div class="big">${fmt(tot)}</div><small>من ${ar(TOTAL)}</small></div>${b}</div><h1>${msg}</h1><button type="button" class="shr" id="shr">${KH.ic('share')}شارك بطاقة نتيجتك</button></section>
    <section class="sheet"><h2>أسئلتك</h2>${wait.length?`<p class="wt"><b>درجتك لم تكتمل:</b> ${cnt(wait.length)} من الأسئلة المقالية. قارن إجابتك بالنموذجية لتُحسب.</p>`:''}${done<Q.length?`<p>بقي ${cnt(Q.length-done)} بلا إجابة.</p>`:''}
    <div class="rv">${Q.map((q,i)=>{const s=st.score[i],c=!st.checked[i]?'':pending(i)?'w':s>=q.m?'g':s>0?'p':'n';return `<button class="${c}" data-go="${i}" aria-label="السؤال ${ar(i+1)}، ${!c?'لم يُجب':fmt(s)+' من '+ar(q.m)}">${ar(i+1)}<small>${c==='w'?'؟':c?fmt(s)+'/'+ar(q.m):'—'}</small></button>`}).join('')}</div>
    <div class="lgd"><span class="g">صحيح</span><span class="p">بعض الدرجة</span><span class="n">يحتاج مراجعة</span></div></section>${folCard()}`;
  $('#shr').onclick=()=>shareCard({tot,pct});bindFol();
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
  const cont=done<Q.length;
  // احتفال النتيجة مرة واحدة لكل محاولة
  if(pct>=.75&&!cont&&!st.cel){st.cel=1;save();const r=$('.ring').getBoundingClientRect();sound('end');confetti(r.left+r.width/2,r.top+r.height/2,90,640);}
  $('#dock').innerHTML=(lost.length?`<button class="btn" id="rvw">راجع أخطاءك</button>`:'')+(cont?`<button class="btn${lost.length?' sec':''}" id="cont">أكمل</button>`:'')+(lost.length&&cont?'':`<button class="btn${lost.length||cont?' sec':''}" id="rst">أعد الاختبار</button>`);
  if($('#rst'))$('#rst').onclick=resetAll;if($('#cont'))$('#cont').onclick=()=>go(firstOpen());
  if($('#rvw'))$('#rvw').onclick=()=>{RV=lost;go(lost[0]);};
}
// للاختبار الآلي
window.__khx={get st(){return st},Q,TOTAL,submit};
render();
// يُحسب الطالب وهو داخل الأسئلة فقط، ويُعرض العدد في صفحة البداية لا أثناء الحل
if(KH.live&&!DY)liveF=KH.live(()=>st.i>=0&&st.i<Q.length,()=>st.i<0);
if(window.khPV){window.khPV(DY?'talib-go:daily':'talib-exam:'+EX.id);if(/[?&]s=1\b/.test(location.search))window.khPV('talib-go:from');}
})();
