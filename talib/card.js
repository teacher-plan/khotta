// بطاقة النتيجة للمشاركة (٢٧ ديسمبر): صورة ١٠٨٠×١٣٥٠ تُرسم في الجهاز نفسه، بلا اسم الطالب ولا رفع إلى أي مكان.
// يستدعيها KH.card من صفحة النتيجة في exams/exam.js. دون نصف الدرجة لا تظهر الدرجة (o.show).
(function(){
const BASE=new URL('.',document.currentScript.src).href,W=1080,H=1350,INK='#12315C',F="'Baloo Bhaijaan 2',system-ui,sans-serif";
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
// بعض المتصفّحات لا ترسم SVG بلا أبعاد صريحة على اللوحة
async function svg(t,h){
  const m=/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(t),w=h*m[3]/m[4];
  t=t.replace(/<svg([^>]*)>/,(x,a)=>`<svg${/xmlns=/.test(a)?'':' xmlns="http://www.w3.org/2000/svg"'}${a.replace(/\s(width|height|class)="[^"]*"/g,'')} width="${Math.round(w)}" height="${Math.round(h)}">`);
  const u=URL.createObjectURL(new Blob([t],{type:'image/svg+xml'}));
  try{const i=await load(u);return {i,w,h};}finally{setTimeout(()=>URL.revokeObjectURL(u),2000);}
}
const RING='M30 84C22 34 78 10 128 16s78 38 66 78-64 48-110 40S28 104 40 62',FIRE='M12 3c1 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.2-3.8 2.3-5 .3 1.6 1 2.3 1.8 2.6C10.2 8.5 10.5 5.5 12 3z';
async function draw(o){
  try{await Promise.all(['800','700'].map(w=>document.fonts.load(w+" 80px 'Baloo Bhaijaan 2'",'خطة ٠')));}catch(_){}
  const has=o.buddy&&o.buddy!=='none',pose=o.show?'cheer':'show';
  const [bud,art,ico]=await Promise.all([
    has?fetch(`${BASE}chars/${o.buddy}${+o.g>=10?'T':''}-${pose}.svg`).then(r=>r.ok?r.text():Promise.reject()).then(t=>svg(t,640)).catch(()=>null):null,
    o.art?svg(o.art,230).catch(()=>null):null,load(BASE+'app/icon-192.png?v=1').catch(()=>null)]);
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.direction='rtl';
  const T=(t,px,py,s,col,al,w,max)=>{x.fillStyle=col||INK;x.textAlign=al||'center';let z=s;do{x.font=`${w||800} ${z}px ${F}`;z-=3;}while(max&&x.measureText(t).width>max&&z>24);x.fillText(t,px,py);};
  const box=(a,b,w,h,r,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.fill();};
  const path=(d,a,b,s,f)=>{x.save();x.translate(a,b);x.scale(s,s);f(new Path2D(d));x.restore();};
  x.fillStyle=o.color;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.arc(80,330,300,0,7);x.fill();
  if(ico){x.save();x.beginPath();const a=W-64-104,b=56;x.moveTo(a+28,b);x.arcTo(a+104,b,a+104,b+104,28);x.arcTo(a+104,b+104,a,b+104,28);x.arcTo(a,b+104,a,b,28);x.arcTo(a,b,a+104,b,28);x.clip();x.drawImage(ico,a,b,104,104);x.restore();}
  T('خُطّة الطالب',W-190,128,54,INK,'right');
  T(o.name,W-64,300,96,INK,'right',800,o.art?700:940);T(o.sub,W-64,374,46,INK,'right',700,o.art?700:940);
  // لوح الدرجة: على اليمين مع الرفيق، وفي الوسط بدونه
  const pw=has&&bud?560:760,px=has&&bud?W-64-pw:(W-pw)/2,py=450,ph=o.days?620:560,cx=px+pw/2;
  if(art)x.drawImage(art.i,64,60,art.w,art.h);
  box(px,py,pw,ph,64,'#fff');
  if(o.show){
    path(RING,cx-112*2.05,py+36,2.05,p=>{x.strokeStyle='#FF7A2F';x.lineWidth=7.5;x.lineCap='round';x.stroke(p);});
    T(o.score,cx,py+250,o.score.length>3?140:o.score.length>1?180:210,INK);T('من '+o.total,cx,py+410,64,INK,'center',700);
    if(!o.days)T(o.score===o.total?'علامة كاملة!':'جرّب أنت',cx,py+500,54,INK,'center',800,pw-60);
  }else{T(o.day?'أنهيت التحدّي':'أنهيت الاختبار',cx,py+210,72,INK,'center',800,pw-60);T('وتعلّمت من أخطائي',cx,py+300,50,INK,'center',700,pw-60);if(!o.days)T('جرّب أنت',cx,py+440,54,INK);}
  if(o.days){const z=pw-96;box(cx-z/2,py+ph-168,z,112,56,'#FFF1DE');path(FIRE,cx+z/2-108,py+ph-160,4,p=>{x.fillStyle='#FF7A2F';x.fill(p);x.strokeStyle=INK;x.lineWidth=1.3;x.lineJoin='round';x.stroke(p);});T(o.days,cx+z/2-116,py+ph-94,46,INK,'right',800,z-150);}
  // الشريط السفلي والرفيق واقفٌ عليه
  x.fillStyle=INK;x.fillRect(0,H-190,W,190);
  if(bud){const k=Math.min(1,430/bud.w);x.drawImage(bud.i,24,H-176-bud.h*k,bud.w*k,bud.h*k);}
  x.direction='ltr';T('talib.khotati.com',W/2,o.ig?H-98:H-74,62,'#FFC53D');if(o.ig)T('Instagram  @khottah.om',W/2,H-36,38,'#fff','center',700);
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('toBlob')),'image/png'));
}
window.KHCard=async function(o){
  const blob=await draw(o),file=new File([blob],'khotta.png',{type:'image/png'}),url=URL.createObjectURL(blob);
  let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}));}catch(_){}
  const d=KH.layer(`<div class="kcd"><img src="${url}" alt="بطاقة نتيجتك" width="${W}" height="${H}"><p>لا يظهر اسمك في البطاقة.</p><button type="button" class="klk" data-x="link">أرسل الرابط فقط</button></div>
    <div class="kact"><button type="button" class="kb2" data-x="no">إغلاق</button>${can?'<button type="button" class="kb2" data-x="save">احفظها</button><button type="button" class="kb1" data-x="go">أرسل البطاقة</button>':'<button type="button" class="kb1" data-x="save">احفظ الصورة</button>'}</div>`,'بطاقة النتيجة');
  const back=document.activeElement,end=()=>{removeEventListener('keydown',esc);d.done();URL.revokeObjectURL(url);if(back&&back.focus)back.focus();},esc=e=>{if(e.key==='Escape')end();};
  addEventListener('keydown',esc);
  const on=(k,f)=>{const b=d.querySelector(`[data-x=${k}]`);if(b)b.onclick=f;};
  on('no',end);on('link',()=>o.link());
  on('save',()=>{const a=document.createElement('a');a.href=url;a.download='khotta.png';document.body.append(a);a.click();a.remove();o.sent();});
  on('go',async()=>{try{await navigator.share({files:[file],text:o.text+'\n'+o.url});o.sent();}catch(e){if(e.name!=='AbortError')o.link();}});
  d.querySelector('.kb1').focus({preventScroll:true});
};
})();
