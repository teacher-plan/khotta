// أدوات مشتركة لصفحات خطّتي وألعابي وملخّصاتي
const $=id=>document.getElementById(id),ar=s=>KH.ar(String(s).replace(/(\d)[.,](\d)/g,'$1٫$2'));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k);}catch(_){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}},j:(k,d)=>{try{return JSON.parse(ls.get(k)||'')||d;}catch(_){return d;}}};
const GRADE=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
const G=+ls.get('talib_grade')||0;
if(!G)location.replace(KH.BASE);
const cnt=(n,a,b,c,d)=>n===1?a:n===2?b:ar(n)+' '+(n<11?c:d);
const lcnt=n=>cnt(n,'درس واحد','درسان','دروس','درساً');
const title=l=>esc(ar(l));
// كسور الرياضيات عمودية: ٣/٤
const rich=(s,math)=>{const t=esc(ar(s)).replace(/\n/g,'<br>');return math?t.replace(/([٠-٩]+)\/([٠-٩]+)/g,'<span class="fr"><i>$1</i><i>$2</i></span>'):t;};
const loadIx=()=>fetch(KH.BASE+'learn/index.json',{cache:'no-cache'}).then(r=>r.json()).then(a=>a.filter(x=>x.g===G).sort((a,b)=>/الثاني/.test(a.f)-/الثاني/.test(b.f)||a.id-b.id));
const loadL=id=>fetch(KH.BASE+'learn/'+id+'.json').then(r=>{if(!r.ok)throw 0;return r.json();});
function hdr(o){ // {h,p,k (رمز المادة),back,bud}
  const h=$('top');h.className='top'+(o.k?' on':'')+(o.k||o.bud?' art':'');if(o.k)document.documentElement.style.setProperty('--c',KH.color(o.k));
  h.innerHTML=`<div class="hin"><div class="hbr"><a class="rb" href="${o.back||KH.BASE}" aria-label="رجوع">${KH.ic('back')}</a>${o.x||''}<span class="hpill">الصف ${ar(G)}</span></div><h1>${o.h}</h1>${o.p?`<p>${o.p}</p>`:''}${o.k?KH.art(o.k,'hart'):o.bud?KH.img(o.bud):''}</div>`;
  document.title=h.querySelector('h1').textContent+' — خُطّة الطالب';
}
// قائمة الدروس الجاهزة لصفّ الطالب، مجموعةً بالمادة
function lessonList(L,sub){
  const by={};L.forEach(x=>(by[x.s]=by[x.s]||[]).push(x));
  return Object.entries(by).map(([s,l])=>{const k=KH.key(s);return `<section style="--c:${KH.color(k)}"><h2>${esc(s)}</h2>${l.map(x=>`<a class="lrow" href="#/${x.id}"><span class="n">${KH.art(k)}</span><span class="t"><b>${title(x.l)}</b><small>${sub?sub(x):esc(x.f)}</small></span>${KH.ic('go')}</a>`).join('')}</section>`;}).join('');
}
const none=w=>`<div class="note"><b>${w} الصف ${GRADE[G]} قيد الإعداد.</b><br>نضيف الدروس تباعاً من كتب الوزارة. إلى ذلك الحين <a href="${KH.BASE}">راجع دروسك</a>${G>4?` أو <a href="${KH.BASE}exams/#${G}">حلّ اختباراً</a>`:''}.</div>`;
