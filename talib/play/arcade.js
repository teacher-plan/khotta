// ألعاب خُطّة الطالب الفردية (٢٧ ديسمبر): الإطار المشترك — الأسئلة من مادة الدرس، والصوت، والرسم، والنتيجة.
const ARC=(()=>{
const cv=$('cv'),c=cv.getContext('2d'),INK='#12315C',G0={},RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,D=null,M=false,game=null,raf=0,last=0,S=null;
const REC=ls.j('talib_arc',{});
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const f=s=>rich(s,M);
const SH=['<circle cx="8" cy="8" r="7"/>','<path d="M8 1l7.5 14H.5z"/>','<rect x="1.5" y="1.5" width="13" height="13" rx="2"/>','<path d="M8 0l8 8-8 8-8-8z"/>'];
const COL=['#C2500F','#0B73B8','#6A45CC','#A8326E'];
const HEART='<svg viewBox="0 0 24 24" class="@"><path fill="#E5484D" stroke="#12315C" stroke-width="2" d="M12 21C3 14 2 10 2 7.5A5.3 5.3 0 0 1 12 5a5.3 5.3 0 0 1 10 2.5C22 10 21 14 12 21z"/></svg>',STAR='<svg viewBox="0 0 24 24" class="@"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z"/></svg>';

/* ── الصوت: كلّه مولَّد في المتصفّح، ويتبع زرّ الكتم المشترك مع الاختبارات ── */
let AC=null,bus=null,beatT=0,beatN=0,beatOn=false,mute=ls.get('talib_mute')==='1';
const wake=()=>{if(mute)return;try{if(!AC){AC=new (window.AudioContext||webkitAudioContext)();bus=AC.createDynamicsCompressor();bus.connect(AC.destination);}if(AC.state!=='running')AC.resume();}catch(_){}};
function tone(h,at,d,v,type,to){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(at||0);o.type=type||'triangle';o.frequency.setValueAtTime(h,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.03);}
let NB=null;function noise(at,d,v,fr){if(!NB){NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+(at||0);s.buffer=NB;q.type='bandpass';q.frequency.value=fr;q.Q.value=1.2;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q).connect(g).connect(bus);s.start(t);s.stop(t+d);}
const FX={coin:n=>{const k=Math.pow(2,Math.min(n||0,12)/12);tone(880*k,0,.09,.09);tone(1320*k,.05,.14,.08);},ok:()=>[523,659,784,1047].forEach((h,i)=>tone(h,i*.07,.2,.16)),no:()=>{tone(220,0,.28,.2,'sawtooth',90);noise(0,.2,.18,300);},jump:()=>tone(300,0,.22,.13,'sine',760),lane:()=>noise(0,.12,.1,1400),hit:()=>{tone(150,0,.2,.24,'square',60);noise(0,.18,.25,500);},drop:()=>{tone(120,0,.16,.3,'sine',55);noise(0,.1,.2,700);},perfect:n=>[784,988,1175].forEach((h,i)=>tone(h*Math.pow(2,Math.min(n||0,7)/12),i*.05,.18,.13)),cut:()=>noise(0,.16,.16,2400),tick:()=>tone(520,0,.1,.16),go:()=>tone(1040,0,.3,.18),win:()=>[523,659,784,1047,784,1047,1319].forEach((h,i)=>tone(h,i*.11,.28,.16)),end:()=>[523,440,392].forEach((h,i)=>tone(h,i*.16,.3,.14))};
const snd=(k,n)=>{if(mute)return;wake();try{AC&&FX[k](n);}catch(_){}};
// إيقاعٌ خفيف (دُم تَك) يسرع مع اللعب
const PAT=[1,0,2,2,1,0,2,0];function beat(bpm){if(mute||!AC||!beatOn)return;const st=30/bpm;if(beatT<AC.currentTime-.3)beatT=AC.currentTime+.05;while(beatT<AC.currentTime+.15){const at=beatT-AC.currentTime,k=PAT[beatN%8];if(k===1)tone(105,at,.16,.13,'sine',58);else if(k===2)noise(at,.045,.06,3200);const q=game.tune&&game.tune[beatN%game.tune.length];if(q!=null){tone(220*Math.pow(2,q/12),at,.3,.075);tone(440*Math.pow(2,q/12),at,.12,.03);}beatT+=st;beatN++;}}

/* ── الأسئلة: أسئلة الدرس، ومعها «أي مصطلح معناه…» ── */
function questions(n,opts){
  const g=D.games,q=g.mcq.map(([t,ch,a])=>({q:t,r:ch[a],w:ch.filter((x,i)=>i!==a&&x!==ch[a])}));
  if(g.terms.length>=opts)g.terms.forEach(([t,d])=>q.push({q:'أي كلمة معناها: '+d,r:t,w:g.terms.map(x=>x[0]).filter(x=>x!==t)}));
  g.tf.forEach(([s,t])=>q.push({q:s,r:t?'صح':'خطأ',w:[t?'خطأ':'صح'],tf:1}));
  const a=shuf(q.filter(x=>!x.tf&&x.w.length>=opts-1)),b=shuf(q.filter(x=>x.tf));
  let L=a.slice(0,n);if(L.length<n)L=L.concat(b.slice(0,n-L.length));
  return shuf(L).map(x=>{const w=shuf(x.w).slice(0,opts-1),o=x.tf?['صح','خطأ']:shuf([x.r,...w]);return {q:x.q,o,a:o.indexOf(x.r),tf:x.tf};});
}
/* ── أدوات الرسم ── */
function size(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);A.W=W;A.H=H;if(game&&game.size)game.size();if(game&&S&&!raf)game.draw();}
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),x=p(a),y=p(b);return 'rgb('+x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()+')';};
const ramp=(L,t)=>{const x=Math.max(0,Math.min(.9999,t))*(L.length-1),i=Math.floor(x);return mix(L[i],L[i+1],x-i);};
/* الجسيمات */
let P=[];const burst=(x,y,n,cols,v)=>{if(RM)n=Math.min(n,6);for(let i=0;i<n;i++){const a=Math.random()*6.28,s=(.3+Math.random())*(v||260);P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(v||260)*.6,l:.6+Math.random()*.6,c:cols[i%cols.length],r:3+Math.random()*5,a:Math.random()*6});}};
function parts(dt){P=P.filter(p=>(p.l-=dt)>0);P.forEach(p=>{p.vy+=700*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=6*dt;c.save();c.globalAlpha=Math.min(1,p.l*3);c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.fillRect(-p.r,-p.r/2,p.r*2,p.r);c.restore();});}
/* ── الواجهة ── */
const pop=(t,x,y)=>{const d=document.createElement('div');d.className='pop';d.textContent=ar(t);d.style.left=x+'px';d.style.top=y+'px';document.body.append(d);setTimeout(()=>d.remove(),900);};
let tT=0;const tip=(h,k,ms)=>{const e=$('tip');clearTimeout(tT);e.hidden=!h;if(!h)return;e.className='tip '+(k||'');e.innerHTML=h;if(ms)tT=setTimeout(()=>e.hidden=true,ms);};
function lives(){$('lives').hidden=S.lives==null;if(S.lives!=null)$('lives').innerHTML=[1,2,3].map(i=>HEART.replace('@',i>S.lives?'off':'')).join('');}
function coins(){$('coins').innerHTML=`<svg viewBox="0 0 24 24"><path fill="#FFC53D" stroke="#12315C" stroke-width="2" stroke-linejoin="round" d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8z"/></svg>${ar(S.coins)}`;$('coins').classList.remove('bump');void $('coins').offsetWidth;$('coins').classList.add('bump');}
const prog=()=>$('prog').innerHTML=`<i style="width:${100*S.done/S.total}%"></i>`;
function ask(Q,pick,two){tip('');const e=$('ask');e.className='ask'+(two?' two':'');e.hidden=false;void e.offsetWidth;e.classList.add('in');$('q').innerHTML=f(Q.q);$('q').className='q'+(Q.q.length>52?' l':'');
  $('os').style.gridTemplateColumns=two?'':`repeat(${Q.o.length},1fr)`;
  $('os').innerHTML=Q.o.map((o,i)=>`<button type="button" class="o${o.length>14?' s':''}" data-i="${i}" style="--o:${COL[i]}"><svg class="sh" viewBox="0 0 16 16">${SH[i]}</svg><span>${f(o)}</span></button>`).join('');
  $('os').querySelectorAll('.o').forEach(b=>b.addEventListener('pointerdown',ev=>{ev.stopPropagation();ev.preventDefault();b.done=1;pick(+b.dataset.i);}));
  $('os').querySelectorAll('.o').forEach(b=>b.onclick=()=>{if(b.done){b.done=0;return;}pick(+b.dataset.i);});}
const mark=(Q,i)=>$('os').querySelectorAll('.o').forEach((b,j)=>{$('ask').classList.remove('in');b.classList.remove('on');b.classList.add(j===Q.a?'ok':j===i?'no':'dim');});
const on=i=>$('os').querySelectorAll('.o').forEach((b,j)=>b.classList.toggle('on',j===i));
/* تسجيل الإجابة: من أول محاولة تُحسب، والخطأ يعود سؤالُه آخر الجولة مرةً واحدة */
function answer(Q,ok){if(!Q.again){S.first++;if(ok)S.right++;}if(ok)S.done++;else{S.miss.set(Q.q,Q.o[Q.a]);if(!Q.again&&(S.lives==null||S.lives>1)){const p=shuf(Q.o);S.qs.push({q:Q.q,o:Q.tf?Q.o:p,a:Q.tf?Q.a:p.indexOf(Q.o[Q.a]),tf:Q.tf,again:1});}else S.done++;}prog();}
function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;c.clearRect(0,0,W,H);if(S.run)game.step(dt);game.draw(dt);parts(dt);beat(game.bpm?game.bpm():104);}
const stop=()=>{cancelAnimationFrame(raf);raf=0;beatOn=false;};
function start(){
  P=[];tip('');$('ask').hidden=true;$('over').className='over on';
  S=A.S={qs:[],done:0,total:0,first:0,right:0,coins:0,miss:new Map(),run:false,lives:null,score:0};
  game.init(S);S.total=S.qs.length;lives();coins();prog();stop();last=performance.now();raf=requestAnimationFrame(frame);
  if(game.free){$('over').className='over';$('over').innerHTML='';snd('go');S.run=true;beatOn=true;game.begin();return;} // لعبةٌ مفتوحة بلا عدٍّ ولا نهاية
  let n=3;const s=S,k=()=>{if(s!==S)return;if(!n){$('over').className='over';$('over').innerHTML='';snd('go');S.run=true;beatOn=true;game.begin&&game.begin();return;}$('over').innerHTML=`<div class="cnt">${ar(n--)}</div>`;snd('tick');setTimeout(k,650);};k();
}
function intro(){
  S=null;A.S=S={coins:0,lives:null,done:0,total:1,qs:[],miss:new Map()};game.init(S);S.run=false;stop();last=performance.now();raf=requestAnimationFrame(frame);lives();coins();
  const r=(REC[D.id]||{})[game.id]||{};
  $('over').className='over on';$('over').innerHTML=`<div class="cd">${KH.img('wave')}<h1>${game.name}</h1><p>${game.about}</p><div class="how">${game.how.map(([p,t])=>`<div><svg viewBox="0 0 36 36">${p}</svg>${t}</div>`).join('')}</div>${r.best?`<p>رقمك القياسي: <b>${ar(r.best)}</b> ${game.unit}</p>`:''}<button type="button" class="b" id="go">ابدأ</button></div>`;
  $('go').onclick=()=>{wake();start();};$('go').focus({preventScroll:true});
}
function finish(){
  if(S.over)return;S.over=1;S.run=false;beatOn=false;$('ask').hidden=true;tip('');
  const q=S.first?S.right/S.first:0,all=S.done>=S.total&&!(S.lives===0),st=all?(q>=.9?3:q>=.6?2:1):q>=.6?1:0,r=REC[D.id]=REC[D.id]||{},o=r[game.id]=r[game.id]||{best:0,st:0},rec=S.score>o.best&&o.best>0;
  o.best=Math.max(o.best,S.score);o.st=Math.max(o.st,st);ls.set('talib_arc',JSON.stringify(REC));snd(st?'win':'end');if(st)burst(W/2,H*.4,60,['#FFC53D','#FF7A2F','#86E0A6','#8CCBFF','#D3C0FF'],420);
  const s=S;setTimeout(()=>{if(s!==S)return;
  $('over').className='over on';$('over').innerHTML=`<div class="cd">${KH.img(st>1?'cheer':st?'show':'calm')}<div class="big" role="img" aria-label="${ar(st)} من ٣ نجوم">${[1,2,3].map(i=>STAR.replace('@"',(i<=st?'on':'')+`" style="animation-delay:${i*.18}s"`)).join('')}</div>
    <h1>${st===3?'أداء بطل':st===2?'أحسنت':st?'بداية قوية':'جرّب مرة أخرى'}</h1>
    <div class="nums"><div><b>${ar(S.right)}/${ar(S.first)}</b>من أول محاولة</div><div class="${rec?'r':''}"><b>${ar(S.score)}</b>${rec?'رقم قياسي جديد':game.unit}</div><div><b>${ar(o.best)}</b>أفضل نتيجة</div></div>
    ${game.extra?game.extra():''}${S.miss.size?`<div class="rv">${[...S.miss].slice(0,4).map(([a,b])=>`${f(a)}<br><b>${f(b)}</b>`).join('<hr>')}</div>`:''}
    <button type="button" class="b" id="ag">العب مرة أخرى</button><button type="button" class="b g" id="ot">ألعاب أخرى</button></div>`;
  $('ag').onclick=start;$('ot').onclick=()=>location.href=back();KH.rest();},game.endWait||900);
}
const back=()=>'./#/'+D.id;
const mic=()=>{$('mu').innerHTML=KH.ic(mute?'mute':'snd');$('mu').setAttribute('aria-pressed',!mute);};
/* اللمس: سحبٌ في الاتجاهات أو نقرة */
let t0=null;
addEventListener('pointerdown',e=>{if(!S||!S.run||e.target.closest('.hud,.o,.over,.pad,#seed'))return;t0={x:e.clientX,y:e.clientY};});
addEventListener('pointermove',e=>{if(!t0||!S||!S.run)return;const dx=e.clientX-t0.x,dy=e.clientY-t0.y;if(Math.max(Math.abs(dx),Math.abs(dy))<34)return;t0=null;game.input(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy<0?'up':'down'));});
addEventListener('pointerup',e=>{if(!t0||!S||!S.run)return;const t=t0;t0=null;game.input('tap',t.x,t.y);});addEventListener('pointercancel',()=>t0=null);
addEventListener('keydown',e=>{if(!S||!S.run)return;const k={ArrowRight:'right',ArrowLeft:'left',ArrowUp:'up',' ':'tap',Enter:'tap'}[e.key];if(!k||(k==='tap'&&e.target.closest('button,a')))return;e.preventDefault();game.input(k,W/2,H/2);});
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){beatOn=false;if(AC)AC.suspend();}else if(S&&S.run){beatOn=true;wake();}});
async function boot(id,k){
  const m=id?[0,id,k]:/^#\/(\d+)\/(\w+)/.exec(location.hash);if(!G||!m||!G0[m[2]]){location.replace('./');return;}
  try{D=await loadL(m[1]);}catch(_){location.replace('./');return;}
  M=/رياضيات/.test(D.s);A.lesson=D;document.title=D.l+' — ألعب وأتعلّم';game=G0[m[2]];$('bk').innerHTML=KH.ic('back');$('bk').href=back();mic();
  $('mu').onclick=()=>{mute=!mute;ls.set('talib_mute',mute?'1':'0');mic();if(!mute)wake();};
  addEventListener('resize',size);size();intro();
}
const A={prog,tone:(...a)=>{if(mute)return;wake();try{AC&&tone(...a);}catch(_){}},shuf,add:g=>G0[g.id]=g,cur:()=>game,boot,c,INK,COL,RM,snd,questions,mix,ramp,burst,pop,tip,ask,mark,on,answer,lives,coins,finish,f,G,W,H,S,buddy:()=>KH.BUD[KH.buddy()]?KH.buddy():'salem'};
return A;})();
