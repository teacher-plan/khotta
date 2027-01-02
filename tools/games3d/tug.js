import{T,V,ar,ease,out,mount,bits,cupMesh}from'./core.js';import{person,animate,POSE,M,mesh}from'./world.js';import{meadow,STEP}from'./meadow.js';
const CSS=`
.gm3t-top{position:absolute;top:10px;left:50%;transform:translate(-50%,-140%);width:min(1120px,calc(100% - 28px));transition:transform .45s cubic-bezier(.3,1.2,.4,1);background:#FFF8EC;border-radius:32px;padding:8px 24px 12px;text-align:center}.gm3.ask .gm3t-top,.gm3.rev .gm3t-top{transform:translate(-50%,0)}
.gm3t-top p{margin:0;font-weight:800;font-size:clamp(22px,2.800vw,50px);line-height:1.3;text-wrap:balance}.gm3t-top p.lg{font-size:clamp(18px,2vw,34px)}
.gm3t-m{display:flex;justify-content:center;align-items:center;gap:7px;font-weight:700;font-size:clamp(15px,1.300vw,22px)}.gm3t-m b{color:var(--c);font-weight:800;margin-inline:8px}.gm3t-m s{text-decoration:none;display:inline-block;background:var(--c);color:#fff;border-radius:99px;min-width:1.7em;padding:0 6px;margin-inline:5px}.gm3t-m i{width:17px;height:17px;border-radius:50%;background:#E8D9BF;transition:background .3s}.gm3t-m i.on{background:var(--c)}.gm3t-m u{width:14px;height:22px;background:#C23C3F;border-radius:3px 3px 7px 7px;margin-inline:3px}
.gm3t-ps{position:absolute;bottom:12px;inset-inline:14px;display:flex;justify-content:space-between;gap:14px;transform:translateY(120%);transition:transform .45s cubic-bezier(.3,1.2,.4,1)}.gm3.ask .gm3t-ps,.gm3.rev .gm3t-ps{transform:none}
.gm3t-p{flex:1;max-width:46%;background:var(--c);border-radius:30px;padding:8px 12px 12px;color:#fff;transition:opacity .3s}.gm3t-p h4{display:flex;align-items:center;gap:10px;margin:0 6px 6px;font-size:clamp(17px,1.600vw,26px);font-weight:800;min-height:46px;line-height:1.2}.gm3t-p h4 span{flex:1}
.gm3t-s{background:rgba(20,12,30,.28);color:#fff;border-radius:99px;min-height:44px;padding:2px 16px;font-size:clamp(14px,1.150vw,19px);font-weight:700;display:flex;align-items:center;gap:8px}.gm3t-s i{width:11px;height:11px;border-radius:50%;background:#FFD24A}.gm3t-s i.no{background:rgba(255,255,255,.28)}.gm3t-s.on{background:#FFD24A;color:#38201A}.gm3t-s.on i{background:#38201A}.gm3t-s:disabled{opacity:.55;cursor:default}
.gm3t-o{display:grid;grid-template-columns:1fr 1fr;gap:8px}.gm3t-o button{background:#FFF8EC;color:#38201A;border-radius:20px;min-height:clamp(50px,8.600vh,92px);font-weight:800;font-size:clamp(19px,2vw,38px);line-height:1.15;padding:4px 10px;overflow-wrap:anywhere;transition:background .25s,opacity .25s}.gm3t-o button.lg{font-size:clamp(15px,1.300vw,24px)}.gm3t-o button:hover,.gm3t-o button:focus-visible,.gm3t-s:focus-visible{outline:4px solid #38201A;outline-offset:0}
.gm3t-p.done .gm3t-o button{opacity:.32;pointer-events:none}.gm3t-p.done .gm3t-s{pointer-events:none}.gm3.rev .gm3t-o button{pointer-events:none;opacity:.3}.gm3.rev .gm3t-o button.good{background:#CDEBB0;opacity:1}.gm3.rev .gm3t-o button.bad{background:#F6C9C2;opacity:1;text-decoration:line-through}
.gm3-e .r small{display:block;font-size:15px;font-weight:600;margin-top:-5px}.gm3t-mud{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}.gm3t-mud i{position:absolute;background:#5B371E;border-radius:52% 48% 58% 42%/55% 42% 58% 45%;animation:gm3m 2.600s cubic-bezier(.5,0,.8,.6) forwards}.gm3t-mud i:after{content:'';position:absolute;inset:18% 50% 60% 20%;border-radius:50%;background:rgba(255,235,205,.28)}@keyframes gm3m{0%{scale:.1}7%{scale:1}45%{translate:0 0;opacity:1}100%{translate:0 34vh;opacity:0;scale:.9 1.25}}
@media(max-aspect-ratio:1/1){.gm3t-top{border-radius:24px;padding:6px 12px 10px}.gm3t-ps{inset-inline:8px;gap:8px}.gm3t-p{max-width:none;border-radius:24px;padding:6px 8px 8px}.gm3t-p h4{flex-wrap:wrap;justify-content:center;gap:4px;margin:0 0 6px}.gm3t-s{width:100%;justify-content:center;padding:2px 6px}.gm3t-p h4 span{text-align:center}}`;
const SKIN=['#D79C68','#B97A48','#E3B07A','#9C6233'],X0=2.75,GAP=.82,WIN=4,D=Math.PI/2;
POSE.pull=t=>{const b=Math.sin(t*2.2)*.02;return[[0,0,0],[.12+b,0,0],[.16,0,0],[-1,0,0],[0,0,0],[-1,0,0],[0,0,0],[-.34,0,.1],[.42,0,0],[.22,0,-.1],[.34,0,0],-.05]};
POSE.haul=t=>{const s=Math.sin(t*9),c=Math.cos(t*9);return[[0,s*.1,0],[-.02,-s*.08,0],[.24,0,0],[-1,0,0],[0,0,0],[-1,0,0],[0,0,0],[-.1-s*.42,0,.1],[.42+Math.max(0,c)*.5,0,0],[-.1+s*.42,0,-.1],[.42+Math.max(0,-c)*.5,0,0],-.06]};
POSE.slip=t=>{const s=Math.sin(t*15);return[[.2,0,s*.06],[.12,0,-s*.06],[-.2,0,s*.1],[-1,0,0],[0,0,0],[-1,0,0],[0,0,0],[-.52,0,.14],[.12,0,0],[-.4,0,-.14],[.16,0,0],-.03]};
POSE.flop=t=>{const s=Math.sin(t*13);return[[0,0,0],[-.1,0,0],[-.35,0,0],[-2.6,0,.4+s*.1],[-.2,0,0],[-2.6,0,-.4+s*.1],[-.2,0,0],[.2+s*.3,0,.2],[.4,0,0],[.2-s*.3,0,-.2],[.4,0,0],0]};
POSE.sit=t=>{const b=Math.sin(t*9);return[[-.12,0,0],[.18+b*.04,0,b*.04],[-.12,0,b*.07],[.45,0,.5],[-.25,0,0],[.45,0,-.5],[-.25,0,0],[-1.5,0,.26],[.3,0,0],[-1.5,0,-.26],[.45,0,0],-.42]};

window.gmRunTug3D=function(qs){
  gmKitReset(2);const S=new T.Scene(),C=mount(CSS,S);if(!C)return false;const{st,el,big,go,tw,wait,SH,live}=C,run=C.run;
  const cols=GM_TEAM_COLS.slice(0,2),W=meadow(S,C.u,cols),gen=g3Gender(),girl=i=>gen==='f'||(gen!=='m'&&i%2===1),name=t=>'الفريق '+GM_TEAM_NAMES[t],sg=t=>t?-1:1;C.thin=W.thin;
  const teams=cols.map((c,t)=>[0,1,2,3].map(k=>{const p=person({shirt:c,short:girl(k+t)?'#2B2A44':['#FFF8EC','#2F3350'][t],sock:'#FFF8EC',skin:SKIN[(k+t*2)%4],girl:girl(k+t),scarf:'#FFF8EC',shoe:'#F0F0F0'});p.root.rotation.order='YXZ';p.root.rotation.y=-sg(t)*D;p.t=t;p.k=k;p.lean=.3;p.dx=(k*37%10-5)*.012;p.z=(k%2?-1:1)*.1;p.hold=true;p.mood='pull';p.snap=1;p.clean=p.mats.map(m=>m.color.clone());S.add(p.root);return p}));
  const all=teams.flat(),lean=[.3,.3],lt=[.3,.3];let rx=0,pos=0,strong=[2,2],use=[0,0],pick=[-1,-1],wins=[0,0],rounds=[0,0],qi=0,busy=true,panels=[],opts=[[],[]],tie=false;
  const confetti=bits(S,380,new T.PlaneGeometry(.075,.12),new T.MeshBasicMaterial({side:T.DoubleSide}),{term:1.5}),mudB=bits(S,240,new T.IcosahedronGeometry(.06,1),M('#fff',{roughness:.45}),{g:9,drag:.5}),dust=bits(S,110,new T.IcosahedronGeometry(.1,1),new T.MeshLambertMaterial({color:'#E2BE8B',transparent:true,opacity:.5}),{g:-.35,drag:3.2,floor:.03,grow:1});
  const pod=mesh(new T.CylinderGeometry(2.5,2.7,.3,40),M('#C23C3F'),0,.15,3.4);pod.receiveShadow=true;pod.visible=false;S.add(pod);const cup=cupMesh(M,mesh);cup.visible=false;S.add(cup);let star=null;
  /* اليدان تمسكان الحبل بالحساب: كتفٌ ومرفقٌ يصلان إلى نقطةٍ على الحبل نفسه */
  const a1=V(0,0,0),a2=V(0,0,0),dn=V(0,-1,0),q1=new T.Quaternion(),q2=new T.Quaternion(),ax=V(1,0,0),U=.235,F=.235;
  const reach=(p,arm,dx)=>{arm.s.getWorldPosition(a1);a2.set(a1.x-sg(p.t)*dx,W.ropeY+Math.sin(C.clock*38)*W.amp*.02,0);p.chest.worldToLocal(a2).sub(arm.s.position);const d=Math.min(U+F-.004,Math.max(.12,a2.length())),b=Math.acos(Math.max(-1,Math.min(1,(d*d-U*U-F*F)/(2*U*F)))),g=Math.atan2(F*Math.sin(b),U+F*Math.cos(b));q1.setFromUnitVectors(dn,a2.normalize());q2.setFromAxisAngle(ax,g);arm.s.quaternion.copy(q1).multiply(q2);arm.e.rotation.set(-b,0,0)};
  const bx=p=>rx+sg(p.t)*(X0+p.k*GAP)+p.dx;
  C.ticks.push(dt=>{const t=C.clock;for(let i=0;i<2;i++)lean[i]+=(lt[i]-lean[i])*Math.min(1,dt*7);
    W.rope.position.x=rx;W.ropeTick(t);
    for(const p of all){if(p.hold){p.root.position.set(bx(p),0,p.z);p.root.rotation.x=-(lean[p.t]+Math.sin(t*2+p.seed)*.018+W.amp*Math.sin(t*23+p.seed)*.014)}animate(p,t,dt);if(p.hold){p.root.updateMatrixWorld(true);reach(p,p.k%2?p.aL:p.aR,.2);reach(p,p.k%2?p.aR:p.aL,.33)}}
    if(cup.visible&&star){star.root.updateMatrixWorld(true);star.aL.e.localToWorld(a1.set(-.08,-.25,0));star.aR.e.localToWorld(a2.set(.08,-.25,0));cup.position.copy(a1).lerp(a2,.5);cup.rotation.y=t*.6}confetti.tick(dt);mudB.tick(dt);dust.tick(dt)});
  const crowd=C.crowd,fit=(w,d,m)=>Math.max(m,2*Math.atan(w/C.cam.aspect/d)*57.3);
  let ws=1;const fr=t=>teams[t][0].root.position;
  Object.assign(SH,{
    fly:t=>{const k=ease(Math.min(1,t/4.200)),a=-1.900+k*1.900;return[V(Math.sin(a)*(15-5.400*k),8.500-6.300*k,Math.cos(a)*(15-5.200*k)),V(0,.9,-1.500*(1-k)),C.port?64:46-8*k]},
    ask:t=>[V(rx*.6+Math.sin(t*.4)*.3,1.900,9.800),V(rx*.6,C.port?.75:.3,0),C.port?fit(4.500,9.800,40):fit(6.200,9.800,28)],
    eyes:t=>{const k=ease(Math.min(1,Math.max(0,(t-.35)/.7))),z=1.900,x=2.250*(1-2*k);return[V(rx+x*.12,1.050,z+.75),V(rx+x*(C.port?1.320:1.150),1,-.1),C.port?56:42]},
    flag:t=>[V(rx*.9+.5-t*.35,.42,2.150),V(rx,.80,0),C.port?62:46],
    face:t=>{const p=fr(ws>0?0:1);return[V(p.x-ws*(1.500-t*.12),.88,.98-t*.05),V(p.x+ws*.42,1.040,0),C.port?52:42]},
    slide:t=>{const p=fr(ws>0?1:0);return[V(p.x+ws*1.300,.32,1.300),V(p.x-ws*.32,.62,0),C.port?66:52]},
    track:t=>[V(rx+ws*(1.200-t*.5),1.350,6.200-t*.35),V(rx,.8,0),C.port?fit(3,6.200,50):fit(5,6.200,36)],
    top:t=>[V(rx*.7,8.600-t*.25,1.600),V(rx*.7,0,-.05),C.port?fit(3.600,8.600,40):fit(6.300,8.600,38)],
    pit:t=>[V(ws*.5+t*ws*.12,.55,4.200-t*.18),V(-ws*.25,.62,0),C.port?70:48],
    muddy:t=>[V(-ws*.35+t*.12,.95,3.500-t*.15),V(-ws*.55,.55,0),C.port?64:46],
    joy:t=>{const p=teams[ws>0?0:1][1].root.position,a=ws*(-.5+t*.32);return[V(p.x+Math.sin(a)*4,1.100+t*.12,p.z+Math.cos(a)*4),V(p.x,.95,0),C.port?60:42]},
    end:t=>{const a=Math.sin(t*.22)*.42-.15;return[V(Math.sin(a)*8.200,1.900+Math.sin(t*.3)*.3,3.400+Math.cos(a)*8.200),V(C.port?0:2.100,C.port?.1:1.150,3.200),C.port?58:40]}
  });
  /* ── الواجهة: السؤال فوق، ولوحة لكل فريق، والاختيار سرّي حتى يختار الفريقان ── */
  const top=el('gm3t-top'),ps=el('gm3t-ps');
  const meter=()=>{const d=(t,k)=>`<i class="${(t?-pos:pos)>=k?'on':''}" style="--c:${cols[t]}"></i>`;return`<div class="gm3t-m"><b style="--c:${cols[0]}">${GM_TEAM_NAMES[0]} <s>${ar(rounds[0])}</s></b>${[4,3,2,1].map(k=>d(0,k)).join('')}<u></u>${[1,2,3,4].map(k=>d(1,k)).join('')}<b style="--c:${cols[1]}"><s>${ar(rounds[1])}</s> ${GM_TEAM_NAMES[1]}</b></div>`};
  const label=(t,s)=>panels[t].querySelector('h4 span').textContent=name(t)+(s?': '+s:'');
  function drawS(t){const b=panels[t].querySelector('.gm3t-s');b.innerHTML='شدّة مضاعفة'+[0,1].map(k=>`<i class="${k<strong[t]?'':'no'}"></i>`).join('');b.classList.toggle('on',!!use[t]);b.setAttribute('aria-pressed',!!use[t]);b.disabled=!strong[t]}
  async function ask(){
    const Q=qs[qi],last=qi===qs.length-1;busy=true;use=[0,0];pick=[-1,-1];all.forEach(p=>{p.mood='pull';p.rate=9;p.face('')});lt[0]=lt[1]=.3;W.amp=.12;crowd(.2);gmHudSet('السؤال '+ar(qi+1)+' من '+ar(qs.length));
    top.innerHTML=meter()+`<p class="${Q.q.length>52?'lg':''}">${escHtml(Q.q)}</p>`;ps.innerHTML='';
    panels=[0,1].map(t=>{const p=el('gm3t-p','<h4><span></span><button class="gm3t-s gm-q-free"></button></h4><div class="gm3t-o"></div>',ps);p.style.setProperty('--c',cols[t]);opts[t]=Q.c.map((c,i)=>{if(!c)return null;const b=document.createElement('button');b.textContent=c;if(String(c).length>11)b.className='lg';b.onclick=()=>choose(t,i);p.querySelector('.gm3t-o').appendChild(b);return b});p.querySelector('.gm3t-s').onclick=()=>{if(busy||pick[t]>=0||!strong[t]||gmQ.hush)return;use[t]=use[t]?0:1;drawS(t);gmSound('chime')};return p});label(0);label(1);drawS(0);drawS(1);
    go('ask',.8);gmSound('whistle');if(last)big('الشدّة الأخيرة بضعف القوة','sm','#C23C3F',1500);await wait(last?1.500:.5);if(!live())return;st.classList.add('ask');busy=false;gmQTurn({both:1});
    g3OnKey(run,d=>{const t=pick[0]<0?0:1;if(opts[t][d])choose(t,d)})}
  function choose(t,i){if(busy||pick[t]>=0||!live())return;pick[t]=i;panels[t].classList.add('done');label(t,'تمّ الاختيار');gmSound('click');if(pick[1-t]>=0)resolve();else gmQSay('ننتظر '+name(1-t),'لا تظهر الإجابة حتى يختار الفريقان')}
  const heave=async(to,n,sh)=>{const w=ws>0?0:1,x0=rx,x1=to*STEP;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;lt[w]=.66;lt[1-w]=.06;gmSound(i%2?'whoosh':'creak');C.shk=.12;teams[1-w].slice(0,3).forEach(p=>dust.burst({n:7,x:p.root.position.x-ws*-.1,y:.06,z:p.z,v:.8,up:.5,s:.25,vx:ws*.7,life:.75,cols:['#E2BE8B','#D3AA74']}));if(sh&&sh[i])go(sh[i],sh[i]==='track'?.35:0);await tw(.42,k=>{rx=a+(b-a)*out(k)});lt[w]=.45;await wait(.2)}};
  const strain=(f)=>{all.forEach(p=>{p.mood='pull';p.rate=12;p.face('effort')});lt[0]=lt[1]=.52;W.amp=f};
  async function resolve(){
    busy=true;const Q=qs[qi],a=Q.a||0,ok=pick.map(p=>p===a),last=qi===qs.length-1;gmQ.tok++;gmQPhase('busy');gmQSay('الإجابتان معاً…','عيونكم على الشاشة');crowd(.05);await wait(.7);if(!live())return;
    st.classList.remove('ask');st.classList.add('rev');[0,1].forEach(t=>{opts[t][pick[t]].classList.add(ok[t]?'good':'bad');label(t,ok[t]?'إجابة صحيحة':'ليست هذه')});gmSound(ok[0]||ok[1]?'reveal':'bad');
    if(ok[0]||ok[1])[0,1].forEach(t=>opts[t][a].classList.add('good'));
    const f=[0,1].map(t=>ok[t]?1+use[t]:-use[t]);[0,1].forEach(t=>{if(use[t])strong[t]--});[0,1].forEach(t=>{if(ok[t])wins[t]++});let d=(f[0]-f[1])*(last?2:1);
    const pop=gmKitPop;gmKitPop=()=>{};gmKitDirect=true;[0,1].forEach(t=>{if(!ok[t]&&(ok[0]||ok[1])){const s=gmT.stats[Q.q]||(gmT.stats[Q.q]={w:0,r:0});s.w++}});
    await wait(1.300);if(!live())return;st.classList.remove('rev');
    if(!ok[0]&&!ok[1]){gmT.cur=0;gmKitAnswer(false,Q.q,0,true);gmKitDirect=false;setTimeout(()=>{gmKitPop=pop},260);gmQSay('لم يصب أحد','نقرأ الإجابة بهدوء');all.forEach(p=>p.face('sad'));go('track',.6);lt[0]=lt[1]=.12;if(!d){await wait(3.600);return after()}await wait(3.300);document.querySelectorAll('.gm-fb').forEach(e=>e.remove());if(!live())return;const bad=use[0]?0:1;big('ارتدّت الشدّة المضاعفة!','sm',cols[bad],1900)}
    st.classList.add('cine');strain(1);go('flag');gmSound('creak');crowd(.35);await wait(1);
    if(!d){ // كلاهما أصاب بالقوة نفسها
      big('شدّة متساوية!','sm','#C23C3F',1700);await tw(1.500,k=>{rx=pos*STEP+Math.sin(k*13)*.17*(1-k)});gmT.cur=0;gmKitAnswer(true,Q.q,50,true);gmKitDirect=false;setTimeout(()=>{gmKitPop=pop},260);gmSound('cheer');crowd(.8);go('top');await wait(1.500);W.amp=.12;st.classList.remove('cine');return after()}
    ws=d>0?1:-1;const w=ws>0?0:1,n0=pos;pos=Math.max(-WIN,Math.min(WIN,pos+d));const fall=Math.abs(pos)>=WIN;
    teams[w].forEach(p=>{p.mood='haul'});teams[1-w].forEach(p=>{p.mood='slip'});crowd(.85,ws);
    const sets=[['face','track','track'],['slide','face','track'],['face','top','top'],['track','slide','slide']];await heave(pos,3,sets[qi%4]);
    if(ok[w]){gmT.cur=w;const sk=gmKitAnswer(true,Q.q,100,true);if(sk)gmSound('streak')}gmKitDirect=false;setTimeout(()=>{gmKitPop=pop},260);
    if(fall)return splash(w);
    big(Math.abs(d)>1?'شدّة هائلة!':'شدّة!','sm',cols[w],1500);gmSound('cheer');crowd(1,ws);W.amp=.15;teams[w].forEach(p=>{p.mood='pull';p.face('laugh')});teams[1-w].forEach(p=>{p.mood='pull';p.face('')});lt[0]=lt[1]=.3;go('joy',.5);confetti.burst({n:110,x:rx+ws*3,y:.6,z:.6,v:6,up:4,s:2.400,cols:[cols[w],'#FFD24A','#FFFDF9']});await wait(1.900);st.classList.remove('cine');after()}
  const after=()=>{if(!live())return;gmQPhase('idle');qi++;if(qi>=qs.length)finale();else ask()};
  async function finale(){ // انتهت الأسئلة قبل الشدّات الأربع
    st.classList.remove('ask','rev');if(!pos&&rounds[0]!==rounds[1])return end(rounds[0]>rounds[1]?0:1);if(!pos){st.classList.add('cine');strain(1.300);go('flag');gmSound('creak');await wait(1.600);W.amp=0;crowd(1);gmSound('boing');big('تعادل الأبطال!','sm','#C23C3F',1900);go('track');all.forEach(p=>{p.hold=false;p.mood='sit';p.face('laugh');p.rate=11;const x=p.root.position.x;tw(.45,k=>{p.root.position.x=x+sg(p.t)*.55*out(k);p.root.position.y=Math.sin(k*3.14)*.25-.17*k;p.root.rotation.x=-lean[p.t]*(1-k)-.12*k})});W.ropeY=.8;tw(.4,k=>W.ropeY=.86-.8*k);await wait(2.600);return end(-1)}
    ws=pos>0?1:-1;const w=ws>0?0:1;st.classList.add('cine');big('الشدّة الحاسمة!','sm',cols[w],1500);strain(1.200);go('flag');crowd(.6,ws);await wait(1.400);teams[w].forEach(p=>p.mood='haul');teams[1-w].forEach(p=>p.mood='slip');pos=ws*WIN;await heave(pos,3,['face','slide','track']);splash(w)}
  async function splash(w){
    const L=teams[1-w];go('pit');C.ts=.75;W.amp=0;teams[w].forEach(p=>{p.face('laugh')});tw(.5,k=>W.ropeY=.86-.5*k);
    rounds[w]++;L.forEach((p,k)=>{p.hold=false;const x=p.root.position.x,d=[1.050,.9,.95,.8][k],z=p.z,tx=Math.max(-1.150,Math.min(1.150,ws*(-.2-k*.42)))*1;(async()=>{await wait(k*.13);p.mood='flop';p.rate=18;await tw(.55,q=>{p.root.position.set(x+(tx-ws*.9-x)*q,Math.sin(q*3.140)*.42*(1-q*.3),z*(1+q*3.200));p.root.rotation.x=-lean[1-w]*(1-q)+1.420*q*q;});
      p.root.position.y=.1;gmSound('splash');C.shk=.35;mudB.burst({n:k?38:70,x:tx,y:.12,z:z*4,v:5,up:5.500,s:.7,life:1.700,cols:['#5A3519','#6E4526','#48290F']});const mud=new T.Color('#6B4226');p.mats.forEach(m=>m.color.lerp(mud,.55+Math.random()*.2));p.mud=1})()});
    await wait(.62);if(!C.calm){const m=el('gm3t-mud');for(let i=0;i<11;i++){const s=5+Math.random()*13,b=document.createElement('i');b.style.cssText=`left:${Math.random()*96}%;top:${Math.random()*78}%;width:${s}vmin;height:${s*(.75+Math.random()*.4)}vmin;rotate:${Math.random()*360}deg;animation-delay:${Math.random()*.3}s`;m.appendChild(b)}C.later(3200,()=>m.remove())}
    crowd(1,ws);gmSound('cheer');big('إلى الطين!','sm',cols[w],1500);await wait(1.100);C.ts=1;go('muddy');L.forEach((p,k)=>{p.mood='sit';p.rate=7;p.face('laugh');const r=p.root.rotation.x,y0=p.root.rotation.y,z=p.root.position.z,x=p.root.position.x,tx=-ws*(-.5+k*.55)-ws*.35;tw(.55,q=>{const e=ease(q);p.root.rotation.x=r*(1-e);p.root.rotation.y=y0+(-ws*.25*(k-1.500)*.5-y0)*e;p.root.position.set(x+(tx-x)*e,.1-.24*e,z+((k%2?-.35:.25)-z)*e)})});await wait(2.100);
    go('joy');teams[w].forEach(p=>{p.hold=false;p.mood='joy';p.rate=12;p.root.rotation.x=0;p.root.rotation.y=0});W.ropeY=.06;confetti.burst({x:rx+ws*3.600,y:.6,z:.6,v:9,up:4,s:3,cols:[cols[w],'#FFD24A','#FFFDF9']});gmSound('win');await wait(.3);const fin=qi>=qs.length-1;if(!fin)big('جولة للفريق '+GM_TEAM_NAMES[w],'sm',cols[w],1700);await wait(2);if(!live())return;if(fin){end(rounds[0]===rounds[1]?-1:rounds[0]>rounds[1]?0:1);return}
    // جولة جديدة: يُغسل الطين ويعود الحبل إلى الوسط، وتستمرّ الأسئلة
    pos=0;rx=0;W.ropeY=.86;lean[0]=lean[1]=lt[0]=lt[1]=.3;all.forEach(p=>{p.mats.forEach((m,i)=>m.color.copy(p.clean[i]));p.hold=true;p.mood='pull';p.snap=1;p.root.rotation.set(0,-sg(p.t)*D,0,'YXZ')});st.classList.remove('cine');after()}
  function end(w){
    if(!live())return;busy=true;document.querySelectorAll('.gm-fb').forEach(e=>e.remove());gmQEnd();st.classList.remove('cine');top.remove();ps.remove();gmT.s[0]=rounds[0]*100;gmT.s[1]=rounds[1]*100;W.ropeY=.06;W.amp=0;W.flag.visible=false;pod.visible=true;
    const P=(p,x,z,y,m,f)=>{p.hold=false;p.root.visible=true;p.root.rotation.set(0,0,0);p.root.position.set(x,y,z);p.mood=m;p.snap=1;p.face(f)};
    if(w<0)all.forEach((p,i)=>P(p,(i-3.500)*.6,3.300+(i%2?-.35:.35),.3,['joy','clap'][i%2],'laugh'));else{teams[w].forEach((p,i)=>P(p,(i-1.500)*.95+(i===1?.12:0),3.400+(i===1?.35:-.1),.3,i===1?'cup':'joy','laugh'));star=teams[w][1];cup.visible=true;teams[1-w].forEach((p,i)=>P(p,-1.800+i*1.100,.3+(i%2)*.4,0,'clap','laugh'))}
    go('end');crowd(1,w<0?0:w?-1:1);confetti.burst({x:0,y:4,z:3.400,v:7,up:3,s:7,cols:[...(w<0?cols:[cols[w]]),'#FFD24A','#FFFDF9']});gmSound('cheer');
    const ms=gmKitMissed(),e=el('gm3-e');e.innerHTML=`<h2>${w<0?'تعادل الأبطال!':'فاز '+name(w)+'!'}</h2>`+[0,1].sort((a,b)=>(b===w)-(a===w)||rounds[b]-rounds[a]).map(i=>`<div class="r" style="--c:${cols[i]}"><span>${GM_TEAM_NAMES[i]}<small>إجابات صحيحة: ${ar(wins[i])}</small></span><b>${ar(rounds[i])}</b></div>`).join('')+(ms.length?'<h3>نراجعها معاً</h3>'+ms.slice(0,4).map(q=>{const f=gmKitInfo(q)||{ans:''};return`<p>${escHtml(q)} <b>${escHtml(f.ans)}</b></p>`}).join(''):'<h3>كل الإجابات صحيحة، أحسنتم!</h3>')+`<div class="bt">${ms.length?'<button data-r="1">جولة التصحيح</button>':''}<button class="s" data-r="0">جولة جديدة</button></div>`;
    e.onclick=x=>{const b=x.target.closest('button');if(b)b.dataset.r==='1'?gmKitRetry():gmKitStart(gmRunTug)}}
  // القرعة: الكاميرا تمرّ على وجهَي قائدَي الفريقين
  C.ticks.push(()=>{if(!busy&&!C.calm){if(gmQ.phase==='draw'&&C.shot==='ask')go('eyes',.3);else if(gmQ.phase!=='draw'&&C.shot==='eyes')go('ask',.5)}if(!busy)st.classList.toggle('ask',C.shot==='ask')});
  window.__g3={st:()=>({qi,pos,wins:[...wins],rounds:[...rounds],pick:[...pick],strong:[...strong],busy,shot:C.shot,dpr:C.dpr}),opts:()=>opts,R:C.R,go,rx:()=>rx+','+W.ropeY+','+all[0].root.rotation.x,C,all};
  go('fly');C.start();(async()=>{if(C.calm){ask();return}st.classList.add('cine');crowd(.7);gmSound('cheer');C.later(700,()=>big('شدّ الحبل','sm','#C23C3F',2400));await wait(4.300);st.classList.remove('cine');if(live())ask()})();
  return true};
