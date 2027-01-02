/* «سباق الفرق» ثلاثي الأبعاد: إشارةٌ حمراء للتفكير، واختيارٌ سرّي، ثم انطلاقٌ معاً */
import{T,V,ar,ease,out,mount,bits,cupMesh}from'./core.js';import{person,animate,POSE,M,L,mesh}from'./world.js';import{track,at,STOP,LEN,ROAD}from'./track.js';import{parts}from'./glb.js';import KART from'./kart.glb';
const CSS=`
.gm3r-top{position:absolute;top:10px;left:50%;transform:translate(-50%,-140%);width:min(1240px,calc(100% - 28px));transition:transform .45s cubic-bezier(.3,1.2,.4,1);background:#FFF8EC;border-radius:32px;padding:8px 20px 14px;text-align:center}.gm3.ask .gm3r-top,.gm3.rev .gm3r-top{transform:translate(-50%,0)}
.gm3r-top p{margin:0 0 8px;font-weight:800;font-size:clamp(22px,2.7vw,48px);line-height:1.3;text-wrap:balance}.gm3r-top p.lg{font-size:clamp(18px,2vw,34px)}
.gm3r-m{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:4px 18px;font-weight:700;font-size:clamp(14px,1.25vw,21px)}.gm3r-m b{color:var(--c);font-weight:800}.gm3r-m s{text-decoration:none;display:inline-block;background:var(--c);color:#fff;border-radius:99px;min-width:1.8em;padding:0 6px;margin-inline-start:5px}
.gm3r-a{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.gm3r-a.w{grid-template-columns:1fr 1fr}.gm3r-a div{display:flex;align-items:center;justify-content:center;gap:10px;background:#F3E3C6;border-radius:20px;padding:4px 12px;min-height:clamp(44px,7vh,74px);font-weight:800;font-size:clamp(18px,2vw,36px);line-height:1.2;transition:background .25s,opacity .25s}.gm3r-a.w div{font-size:clamp(15px,1.45vw,26px);min-height:clamp(38px,5.6vh,60px)}.gm3r-a span{overflow-wrap:anywhere}.gm3r-a em{font-style:normal;flex:none;width:1.55em;height:1.55em;border-radius:50%;background:#38201A;color:#fff;display:grid;place-items:center;font-size:.8em}
.gm3.rev .gm3r-a div{opacity:.45}.gm3.rev .gm3r-a div.good{background:#BDE59B;opacity:1}
.gm3r-ps{position:absolute;bottom:12px;inset-inline:14px;display:flex;justify-content:space-between;gap:12px;transform:translateY(120%);transition:transform .45s cubic-bezier(.3,1.2,.4,1)}.gm3.ask .gm3r-ps,.gm3.rev .gm3r-ps{transform:none}
.gm3r-p{flex:1;max-width:44%;background:var(--c);border-radius:28px;padding:7px 12px 12px;color:#fff}.gm3r-p h4{display:flex;align-items:center;gap:8px;margin:0 4px 6px;font-size:clamp(16px,1.5vw,25px);font-weight:800;min-height:46px;line-height:1.15}.gm3r-p h4 span{flex:1}.gm3r-p h4 small{display:block;font-size:.8em;font-weight:700}
.gm3r-s{background:rgba(20,12,30,.3);color:#fff;border-radius:99px;min-height:44px;padding:2px 14px;font-size:clamp(14px,1.15vw,19px);font-weight:700;display:flex;align-items:center;gap:7px}.gm3r-s i{width:11px;height:11px;border-radius:50%;background:#FFD24A}.gm3r-s i.no{background:rgba(255,255,255,.28)}.gm3r-s.on{background:#FFD24A;color:#38201A}.gm3r-s.on i{background:#38201A}.gm3r-s:disabled{opacity:.55;cursor:default}
.gm3r-o{display:flex;gap:8px}.gm3r-o button{flex:1;background:#FFF8EC;color:#38201A;border-radius:18px;min-height:clamp(50px,8vh,86px);font-weight:800;font-size:clamp(22px,2.3vw,42px);line-height:1;padding:0;transition:background .25s,opacity .25s}.gm3r-o button:hover,.gm3r-o button:focus-visible,.gm3r-s:focus-visible{outline:4px solid #38201A;outline-offset:0}
.gm3r-p.done .gm3r-o button{opacity:.32;pointer-events:none}.gm3r-p.done .gm3r-s{pointer-events:none}.gm3.rev .gm3r-o button{pointer-events:none;opacity:.3}.gm3.rev .gm3r-o button.good{background:#CDEBB0;opacity:1}.gm3.rev .gm3r-o button.bad{background:#F6C9C2;opacity:1;text-decoration:line-through}
.gm3-e .r small{display:inline-block;font-size:15px;font-weight:600;margin-inline-start:10px}.gm3-e h2{font-size:clamp(26px,3vw,44px)}.gm3-e h3{margin:10px 0 2px;font-size:20px}
@media(max-aspect-ratio:1/1){.gm3r-m>span{display:none}.gm3r-m{gap:4px 12px}.gm3r-top{border-radius:24px;padding:6px 10px 10px}.gm3r-a{grid-template-columns:1fr 1fr;gap:6px}.gm3r-a div{min-height:42px;border-radius:14px}.gm3r-ps{inset-inline:8px;gap:8px;flex-wrap:wrap}.gm3r-p{flex:1 1 40%;max-width:none;border-radius:22px;padding:6px 7px 8px}.gm3r-p h4{flex-wrap:wrap;justify-content:center;gap:3px;margin:0 0 6px;text-align:center}.gm3r-p h4 span{flex:1 1 100%}.gm3r-s{width:100%;justify-content:center;padding:2px 6px}.gm3r-o{gap:5px}.gm3r-o button{border-radius:12px;min-height:50px}}`;
const SKIN=['#D79C68','#B97A48','#E3B07A','#9C6233'],LT=['أ','ب','ج','د'];
POSE.drive=t=>{const s=Math.sin(t*1.7)*.05;return[[0,0,0],[-.06,0,s*.4],[.06,0,0],[-1.2+s,0,-.16],[-.42,0,0],[-1.2-s,0,.16],[-.42,0,0],[-1.45,0,.1],[.25,0,0],[-1.45,0,-.1],[.25,0,0],0]};
POSE.cheer=t=>{const b=Math.sin(t*10);return[[0,0,0],[-.04,0,b*.05],[-.1,0,b*.06],[-1.2,0,-.16],[-.42,0,0],[-.2,0,-2.6-b*.3],[-.25,0,0],[-1.45,0,.1],[.25,0,0],[-1.45,0,-.1],[.25,0,0],Math.abs(b)*.03]};
const E=(u,a=.2)=>{const v=1/(1-a);return u<=0?0:u>=1?1:u<a?v*u*u/2/a:u<1-a?v*(u-a/2):1-v*(1-u)*(1-u)/2/a},sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

window.gmRunRace3D=function(qs){
  const n=Math.min(4,gmMinTeams());if(n<2)return false;gmKitReset(n);const S=new T.Scene(),C=mount(CSS,S);if(!C)return false;const{st,el,big,go,tw,wait,SH,live}=C,run=C.run;
  const cols=GM_TEAM_COLS.slice(0,n),W=track(S,C.u,cols),gen=g3Gender(),girl=i=>gen==='f'||(gen!=='m'&&i%2===1),name=t=>'الفريق '+GM_TEAM_NAMES[t];C.thin=W.thin;
  const K=parts(KART);for(const k in K)K[k].rotateY(Math.PI);const trim=M('#fff',{vertexColors:true,roughness:.5}),glow=new T.MeshBasicMaterial({color:'#7FE3FF',transparent:true,opacity:.9}),glow2=new T.MeshBasicMaterial({color:'#FFF6C8'}),hg=new T.SphereGeometry(.315,26,18,Math.PI/2+.92,Math.PI*2-1.84,0,2.1),hs=new T.TorusGeometry(.318,.03,8,26,Math.PI);
  const karts=cols.map((c,t)=>{const root=new T.Group(),car=new T.Group(),m=M(c,{roughness:.32,metalness:.05});root.add(car);car.add(mesh(K.body,m),mesh(K.trim,trim));const wh=[[.76,.27,.82,.82],[-.76,.27,.82,.82],[.8,.33,-.78,1],[-.8,.33,-.78,1]].map(([x,y,z,s],i)=>{const g=new T.Group(),w=mesh(K.wheel,trim);g.position.set(x,y,z);w.scale.setScalar(s);g.add(w);root.add(g);return{g,w,f:i<2}});
    const sw=mesh(K.steer,trim,0,.8,.1);sw.rotation.x=1.05;car.add(sw);
    const d=person({shirt:c,short:'#2F3350',skin:SKIN[(t+1)%4],girl:girl(t),scarf:'#FFF8EC',gloves:0,shoe:'#F0F0F0'});d.root.scale.setScalar(.8);d.root.position.set(0,.02,-.3);d.mood='drive';d.snap=1;car.add(d.root);const hm=M(c,{roughness:.3});const he=mesh(hg,hm,0,.03,-.02),hb=mesh(hs,M('#FFF8EC',{roughness:.4}),0,.03,-.02);hb.rotation.y=Math.PI/2;d.head.add(he,hb);d.helm=[he,hb];
    const fl=[];for(const s of[-1,1]){const f=new T.Group(),a=new T.Mesh(new T.ConeGeometry(.12,.9,10),glow),b=new T.Mesh(new T.ConeGeometry(.065,.5,8),glow2);a.rotation.x=b.rotation.x=-Math.PI/2;a.position.z=-.45;b.position.z=-.25;f.add(a,b);f.position.set(s*.17,.52,-1.4);f.visible=false;car.add(f);fl.push(f)}
    S.add(root);return{t,root,car,wh,sw,d,fl,lane:(t-(n-1)/2)*(n>2?2.05:2.6),off:0,lag:0,yaw:0,side:0,v:0,s:0,ps:0,boost:0,ok:false}});
  let base=STOP(0),leg=0,pos=cols.map(()=>0),right=cols.map(()=>0),strong=cols.map(()=>2),use=[],pick=[],qi=0,busy=true,panels=[],opts=[],chips=[],F=karts[0],parked=false,slow=false,corner=0,done=false;
  const disp=p=>{const l=Math.max(...p);return p.map(x=>-9*(1-Math.exp(-(l-x)/5)))};
  const confetti=bits(S,420,new T.PlaneGeometry(.09,.14),new T.MeshBasicMaterial({side:T.DoubleSide}),{term:1.5}),smoke=bits(S,170,new T.IcosahedronGeometry(.13,1),new T.MeshLambertMaterial({color:'#fff',transparent:true,opacity:.55}),{g:-.4,drag:2.6,floor:.05,grow:1});
  // صوت المحرّك: يعلو مع السرعة، ويصمت مع «هدوء» وكتم الصوت
  let eng=null;try{const A=new(window.AudioContext||webkitAudioContext)(),g=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=420;g.gain.value=0;const o=[0,7].map(d=>{const x=A.createOscillator();x.type='sawtooth';x.detune.value=d*3;x.frequency.value=48;x.connect(f);x.start();return x});f.connect(g).connect(A.destination);eng={A,g,f,o};C.kills.push(()=>A.close())}catch(e){}
  const pod=new T.Group();pod.visible=false;S.add(pod);const cup=cupMesh(M,mesh);cup.visible=false;S.add(cup);let star=null;const a1=V(0,0,0),a2=V(0,0,0),p0={},p1={};let puff=0;
  C.ticks.push(dt=>{const t=C.clock;let vm=0;if(!parked)for(const k of karts){k.s=base+k.off+k.lag;const ds=k.s-k.ps;k.ps=k.s;const v=dt>0?Math.max(-4,Math.min(40,ds/dt)):k.v,acc=dt>0?(v-k.v)/dt:0;k.v=v;vm=Math.max(vm,Math.abs(v));at(k.s,k.lane+k.side,p0);at(k.s+1.2,k.lane+k.side,p1);
      k.root.position.set(p0.x,0,p0.z);k.root.rotation.y=p0.h+k.yaw;const mv=Math.min(1,Math.abs(v)/8);k.pitch=(k.pitch||0)+((Math.max(-.07,Math.min(.07,-acc*.004))-k.boost*.05)-(k.pitch||0))*Math.min(1,dt*8);k.car.rotation.x=k.pitch;k.car.rotation.z=(p0.curve*.05*mv)+Math.sin(t*3+k.t)*.006;k.car.position.y=Math.sin(t*(31+k.t)+k.t*2)*(.004+.008*mv);
      const str=p0.curve*.24+Math.sin(k.yaw)*.4;k.sw.rotation.z=-str*2;k.wh.forEach(w=>{w.w.rotation.x+=v*dt/(w.f?.27:.33);if(w.f)w.g.rotation.y=str});k.fl.forEach(f=>{f.visible=k.boost>.02;f.scale.set(1,1,k.boost*(1+Math.sin(t*60+k.t)*.25))});k.d.head.rotation.y+=p0.curve*.16*mv;animate(k.d,t,dt)}
    else for(const k of karts)animate(k.d,t,dt);
    if((puff-=dt)<0&&!parked){puff=.07;for(const k of karts){const spin=Math.abs(k.yaw%6.283)>.1;if(spin||k.v>1&&k.v<7||k.cough){const h=k.root.rotation.y;smoke.burst({n:spin?5:2,x:k.root.position.x-Math.sin(h)*1.1,y:.15,z:k.root.position.z-Math.cos(h)*1.1,v:.7,up:.4,s:.8,life:.9,k:spin?1.9:1.1,cols:k.cough?['#8b8492','#a59fab']:['#F4F0EA','#E3DCD2']})}}}
    if(eng){const q=gmMuted||gmQ.hush||parked;eng.g.gain.value=q?0:(vm>.4?.022:.006);eng.o.forEach((o,i)=>o.frequency.value=44+vm*6.5+i*3+F.boost*40);eng.f.frequency.value=300+vm*55;if(eng.A.state==='suspended')eng.A.resume().catch(()=>{})}
    if(cup.visible&&star){star.root.updateMatrixWorld(true);star.aL.e.localToWorld(a1.set(-.08,-.25,0));star.aR.e.localToWorld(a2.set(.08,-.25,0));cup.position.copy(a1).lerp(a2,.5);cup.rotation.y=t*.6}
    if(!parked)W.sun(karts.reduce((a,k)=>a+k.root.position.x,0)/n,karts.reduce((a,k)=>a+k.root.position.z,0)/n);W.tick(t,dt);confetti.tick(dt);smoke.tick(dt)});
  const crowd=C.crowd,fit=(w,d,m)=>Math.max(m,2*Math.atan(w/C.cam.aspect/d)*57.3),pt=(s,o,y)=>{const p=at(s,o);return V(p.x,y,p.z)},mid=()=>{const a=karts.map(k=>k.s);return(Math.max(...a)+Math.min(...a))/2},steps=g=>g===1?'خطوة':g===2?'خطوتان':ar(g)+(g>=3&&g<=10?' خطوات':' خطوة'),zoom=(d,m)=>Math.min(m,Math.max(15,2*Math.atan((C.port?4.3:4.6)/Math.max(3,d))*57.3)),lead=()=>Math.max(...karts.map(k=>k.s));
  Object.assign(SH,{
    fly:t=>{const k=ease(Math.min(1,t/5)),a=.9-k*.9,r=62-50*k;return[V(Math.sin(a)*r*.9+2*k,34-30.2*k,-23+Math.cos(a)*r),V(-1.5*k,1.2,-12-11.5*k),C.port?62-4*k:46]},
    ask:t=>{const c=mid();return[pt(c-3.2+Math.sin(t*.35)*.4,-11,C.port?5.4:4.4),pt(c-.2,0,C.port?.7:.5),C.port?fit(5.6,11.5,46):fit(n>2?10.4:9.4,12,38)]},
    eyes:t=>{const k=ease(Math.min(1,Math.max(0,(t-.25)/.85)))*(n-1),i=Math.min(n-2,Math.floor(k)),f=k-i,a=karts[i],b=karts[i+1],s=a.s+(b.s-a.s)*f,l=a.lane+(b.lane-a.lane)*f;return[pt(s+2.9,l-.55,1.45+Math.sin(f*Math.PI)*Math.min(1.3,Math.abs(b.s-a.s)*.4)),pt(s-.3,l,1.1),C.port?54:38]},
    light:t=>{const s=lead(),b=Math.min(...karts.map(k=>k.s));return[pt(b-4.4+t*.5,-.4,1.6+(s-b)*.06),pt(s+6,0,2.6),C.port?66:50]},
    launch:t=>{const l=lead(),s=Math.max(corner+9,l+4.2);return[pt(s,-1.2,.6),pt(l-1,0,.9),zoom(s-l,C.port?60:46)]},
    chase:t=>[pt(F.s-4.9-F.boost*.9,F.lane*.72,2.05),pt(F.s+3.4,F.lane*.8,.8),(C.port?62:50)+F.boost*13],
    side:t=>[pt(F.s+2.3-t*.5,F.lane-4.1,1.05),pt(F.s+.1,F.lane+.4,.72),C.port?60:42],
    front:t=>[pt(F.s+5.4-t*.35,F.lane-1.4,1.15),pt(F.s-1.2,F.lane*.8,.8),C.port?58:42],
    heli:t=>{const c=mid();return[pt(c-5+t*.8,-8.5,11.5),pt(c+1,0,0),C.port?fit(5.5,13.5,44):fit(9,13.5,38)]},
    corner:t=>{const tun=leg%4===2,s=STOP(leg)+(leg%2?24:25.5);return[pt(s,tun?4:ROAD/2+1.9,tun?1.7:2.1),pt(mid(),0,.7),zoom(s-mid(),C.port?60:46)]},
    driver:t=>[pt(F.s-1.55,F.lane+.42,1.72),pt(F.s+7,F.lane*.9,.5),C.port?74:62],
    finish:t=>[pt(STOP(leg)+8.6,-5.3,.95),pt(Math.min(lead(),STOP(leg)+4),.3,1),zoom(STOP(leg)+8.6-lead(),C.port?64:48)],
    end:t=>{const a=Math.sin(t*.22)*.34-.1;return[V(7+Math.sin(a)*8.6,2.1+Math.sin(t*.3)*.25,-15.2+Math.cos(a)*8.6),V(7+(C.port?0:2.2),C.port?.2:1.35,-15.4),C.port?62:42]}
  });
  /* ── الواجهة: السؤال وخياراته فوق، ولكل فريق لوحة حروف، والاختيار سرّي حتى يختار الجميع ── */
  const top=el('gm3r-top'),ps=el('gm3r-ps'),slip=t=>Math.max(...pos)-pos[t]>=3;
  const meter=()=>`<div class="gm3r-m"><span>الخطوات</span>${cols.map((c,t)=>`<b style="--c:${c}">${GM_TEAM_NAMES[t]} <s>${ar(pos[t])}</s></b>`).join('')}</div>`;
  const label=(t,s,x)=>{panels[t].querySelector('h4 span').innerHTML=name(t)+(s?': '+s:'')+(x?`<small>${x}</small>`:'')};
  function drawS(t){const b=panels[t].querySelector('.gm3r-s');b.innerHTML='نيترو'+[0,1].map(k=>`<i class="${k<strong[t]?'':'no'}"></i>`).join('');b.classList.toggle('on',!!use[t]);b.setAttribute('aria-pressed',!!use[t]);b.disabled=!strong[t]}
  async function ask(){
    const Q=qs[qi],last=qi===qs.length-1;busy=true;use=cols.map(()=>0);pick=cols.map(()=>-1);karts.forEach(k=>{k.d.mood='drive';k.d.rate=9;k.d.face('');k.cough=0});crowd(.18);W.light(leg,'red');gmHudSet('السؤال '+ar(qi+1)+' من '+ar(qs.length));
    const wide=Q.c.some(c=>String(c||'').length>14);top.innerHTML=meter()+`<p class="${Q.q.length>52?'lg':''}">${escHtml(Q.q)}</p><div class="gm3r-a ${wide?'w':''}">${Q.c.map((c,i)=>c?`<div data-i="${i}"><em>${LT[i]}</em><span>${escHtml(c)}</span></div>`:'').join('')}</div>`;chips=Q.c.map((c,i)=>top.querySelector(`[data-i="${i}"]`));ps.innerHTML='';
    panels=cols.map((c,t)=>{const p=el('gm3r-p','<h4><span></span><button class="gm3r-s gm-q-free"></button></h4><div class="gm3r-o"></div>',ps);p.style.setProperty('--c',c);opts[t]=Q.c.map((c,i)=>{if(!c)return null;const b=document.createElement('button');b.textContent=LT[i];b.setAttribute('aria-label',name(t)+' '+LT[i]+': '+c);b.onclick=()=>choose(t,i);p.querySelector('.gm3r-o').appendChild(b);return b});p.querySelector('.gm3r-s').onclick=()=>{if(busy||pick[t]>=0||!strong[t]||gmQ.hush)return;use[t]=use[t]?0:1;drawS(t);gmSound('chime')};return p});cols.forEach((c,t)=>{label(t,'',slip(t)?'تيار الهواء معكم: خطوة إضافية':'');drawS(t)});
    go('ask',.8);if(last)big('اللفة الأخيرة بضعف الخطوات','sm','#C23C3F',1600);await wait(last?1.6:.5);if(!live())return;st.classList.add('ask');busy=false;gmQTurn({both:1});
    g3OnKey(run,d=>{const t=pick.indexOf(-1);if(t>=0&&opts[t][d])choose(t,d)})}
  function choose(t,i){if(busy||pick[t]>=0||!live())return;pick[t]=i;panels[t].classList.add('done');label(t,'تمّ الاختيار');gmSound('click');const w=pick.map((p,k)=>p<0?k:-1).filter(k=>k>=0);if(!w.length)resolve();else gmQSay('ننتظر '+(w.length>1?ar(w.length)+' فرق':name(w[0])),'لا تظهر الإجابة حتى يختار الجميع')}
  async function resolve(){
    busy=true;const Q=qs[qi],a=Q.a||0,ok=pick.map(p=>p===a),any=ok.some(x=>x),last=qi===qs.length-1,sl=cols.map((c,t)=>slip(t));gmQ.tok++;gmQPhase('busy');gmQSay('الإجابات معاً…','عيونكم على الشاشة');crowd(.05);W.light(leg,'set');await wait(.7);if(!live())return;
    st.classList.remove('ask');st.classList.add('rev');cols.forEach((c,t)=>{opts[t][pick[t]].classList.add(ok[t]?'good':'bad')});if(any)chips[a].classList.add('good');gmSound(any?'reveal':'bad');
    const old=[...pos],gain=ok.map((o,t)=>o?(1+use[t])*(last?2:1)+(sl[t]?1:0):-use[t]);pos=pos.map((p,t)=>Math.max(0,p+gain[t]));cols.forEach((c,t)=>{if(use[t])strong[t]--;if(ok[t])right[t]++;const g=pos[t]-old[t];label(t,ok[t]?'إجابة صحيحة':'ليست هذه',ok[t]?'تتقدّم '+(g===2?'خطوتين':steps(g)):use[t]?'النيترو يرتدّ عليها':'')});
    const pop=gmKitPop;gmKitPop=()=>{};gmKitDirect=true;if(any){cols.forEach((c,t)=>{if(!ok[t]){const s=gmT.stats[Q.q]||(gmT.stats[Q.q]={w:0,r:0});s.w++}});cols.forEach((c,t)=>{if(ok[t]){gmT.cur=t;gmKitAnswer(true,Q.q,100,true)}})}else{gmT.cur=0;gmKitAnswer(false,Q.q,0,true)}gmKitDirect=false;setTimeout(()=>{gmKitPop=pop},260);
    await wait(1.7);if(!live())return;st.classList.remove('rev');
    if(!any){gmQSay('لم يصب أحد','نقرأ الإجابة بهدوء');karts.forEach(k=>k.d.face('sad'));await wait(3.4);document.querySelectorAll('.gm-fb').forEach(e=>e.remove());if(!live())return}
    // الأهمّ في اللقطة: أكبر تقدّم، ثم من دارت سيارته
    const g=pos.map((p,t)=>p-old[t]),best=any?g.indexOf(Math.max(...g)):Math.max(0,use.indexOf(1)),spin=cols.map((c,t)=>!ok[t]&&use[t]);F=karts[best];const was=old.indexOf(Math.max(...old)),led=old.filter(x=>x===Math.max(...old)).length===1;
    await drive(old,{ok,spin,any,last});if(!live())return;
    const mx=Math.max(...pos),now=pos.indexOf(mx),one=pos.filter(x=>x===mx).length===1;
    if(!last&&one&&any&&(!led||now!==was)){big('الصدارة للفريق '+GM_TEAM_NAMES[now],'sm',cols[now],1700);gmSound('streak');await wait(1.3);if(!live())return}
    gmQPhase('idle');qi++;if(last)end();else ask()}
  const SETS=[['chase','corner','side'],['front','heli','driver'],['side','corner','chase'],['driver','front','heli']];
  async function drive(old,{ok,spin,any,last}){
    const from=leg,to=last?(Math.floor(leg/4)+1)*4:leg+1,m=to-from,s0=base,s1=STOP(to)+(last?15:0),d0=karts.map(k=>k.off),d1=disp(pos),N=any?6.4:4.2,DUR=(last?6.2+m*1.5:N),set=SETS[qi%4];corner=STOP(from);
    st.classList.add('cine');karts.forEach((k,t)=>{k.d.face('effort');k.cough=any&&!ok[t]&&!spin[t]?1:0});go('light');gmSound('tick');await wait(.75);W.light(from,'go');gmSound('whistle');crowd(any?.9:.4);await wait(.25);if(!live())return;
    const cut=(u,f)=>({u,f}),q=[cut(.0,()=>go('launch')),cut(.17,()=>{karts.forEach(k=>k.cough=0);go(any?set[0]:'heli')})];
    if(any){const i=spin.indexOf(1),b=karts.findIndex((k,t)=>ok[t]&&use[t]);if(!last||m<3)q.push(cut(.36,()=>go(set[1]==='corner'&&last?'heli':set[1])));
      q.push(cut(.46,()=>{if(b>=0){F=karts[b];go('chase');big('نيترو!','sm',cols[b],1300);gmSound('whoosh')}else if(i>=0){F=karts[i];go('front');big('دارت السيارة!','sm',cols[i],1400);gmSound('creak')}}));
      if(b>=0&&i>=0)q.push(cut(.62,()=>{F=karts[i];go('front');big('دارت السيارة!','sm',cols[i],1400);gmSound('creak')}));
      if(!last)q.push(cut(b>=0&&i>=0?.84:.72,()=>{F=karts[pos.indexOf(Math.max(...pos))];go(set[2])}))}
    else if(spin.includes(1))q.push(cut(.4,()=>{const i=spin.indexOf(1);F=karts[i];go('front');big('دارت السيارة!','sm',cols[i],1400);gmSound('creak')}));
    if(last)q.push(cut(.72,()=>{if(fin)return;F=karts[pos.indexOf(Math.max(...pos))];go('heli')}));
    const both=spin.includes(1)&&karts.some((k,t)=>ok[t]&&use[t]),w0=both?.6:.42;let fin=false,cr=false;if(last){leg=from}
    await tw(DUR,u=>{while(q.length&&u>=q[0].u)q.shift().f();if(!last&&u>.5)leg=from;base=s0+(s1-s0)*E(u,last?.14:.2);
      karts.forEach((k,t)=>{const ni=ok[t]&&use[t],a=ni?.46:spin[t]?w0:.3;k.off=d0[t]+(d1[t]-d0[t])*sm((u-a)/(ni?.2:.28));const wob=Math.sin(u*Math.PI)*(Math.sin(u*9+t*2.1)*.28);k.lag=wob+(any&&!ok[t]?-1.5*Math.sin(Math.min(1,u/.42)*Math.PI):0);k.boost=ni?sm((u-.44)/.04)*(1-sm((u-.7)/.06)):0;if(spin[t]){const e=Math.max(0,Math.min(1,(u-w0)/.24));k.yaw=e>=1?0:out(e)*Math.PI*4;k.side=Math.sin(e*Math.PI*3)*.25*(1-e)}});
      if(last){const L0=STOP(to)+2.6,l=lead();if(!fin&&l>L0-17){fin=true;leg=to;go('finish');crowd(1)}C.ts=!C.calm&&l>L0-4.5&&l<L0+1.4?.38:1;if(!cr&&l>L0-1.4){cr=true;gmSound('win');const mx=Math.max(...pos);confetti.burst({x:at(L0,0).x,y:3.5,z:at(L0,0).z,v:8,up:3,s:7,cols:[...cols.filter((c,t)=>pos[t]===mx),'#FFD24A','#FFFDF9']})}}});
    C.ts=1;leg=to;karts.forEach((k,t)=>{k.yaw=k.side=k.boost=k.lag=0;k.d.face(ok[t]?'laugh':'');if(ok[t])k.d.mood='cheer'});gmSound('cheer');crowd(any?.9:.3);if(!last){go('ask',.9);await wait(any?1.1:.5)}else await wait(1.2);st.classList.remove('cine')}
  function end(){
    if(!live())return;busy=true;done=true;document.querySelectorAll('.gm-fb').forEach(e=>e.remove());gmQEnd();st.classList.remove('cine');top.remove();ps.remove();cols.forEach((c,t)=>gmT.s[t]=pos[t]*100);
    const ord=cols.map((c,t)=>t).sort((a,b)=>pos[b]-pos[a]),rank=t=>pos.filter(p=>p>pos[t]).length,w=ord.filter(t=>rank(t)===0);parked=true;W.sun(7,-15);
    const xs=w.length>1?ord.map((t,i)=>(i-(n-1)/2)*1.75):[0,-1.85,1.85,-3.5],hs=[.95,.6,.35,0];ord.forEach((t,i)=>{const k=karts[t],h=hs[Math.min(3,rank(t))],x=7+xs[i],z=-15.4;if(h){const b=mesh(new T.CylinderGeometry(.82,.88,h,30),M('#FFF8EC'),x,h/2,z),r=mesh(new T.CylinderGeometry(.83,.83,.1,30),M(cols[t]),x,h-.05,z);b.receiveShadow=r.receiveShadow=true;pod.add(b,r)}
      k.car.remove(k.d.root);S.add(k.d.root);const d=k.d;d.root.scale.setScalar(1);d.root.position.set(x,h,z);d.root.rotation.set(0,0,0);d.mood=rank(t)?'clap':w.length===1?'cup':'joy';d.snap=1;d.face('laugh');if(!rank(t)&&w.length===1){star=d;cup.visible=true;d.helm.forEach(x=>x.visible=false)}
      k.car.rotation.set(0,0,0);k.car.position.y=0;k.wh.forEach(o=>o.g.rotation.y=0);k.fl.forEach(f=>f.visible=false);k.root.position.set(7+(i-(n-1)/2)*2.9,0,-18.3);k.root.rotation.y=(i-(n-1)/2)*-.16});pod.visible=true;
    go('end');crowd(1);confetti.burst({x:7,y:4.6,z:-14.6,v:7,up:3,s:7,cols:[...w.map(t=>cols[t]),'#FFD24A','#FFFDF9']});gmSound('cheer');
    const ms=gmKitMissed(),e=el('gm3-e');e.innerHTML=`<h2>${w.length>1?'تعادل الأبطال!':'فاز '+name(w[0])+'!'}</h2>`+ord.map(i=>`<div class="r" style="--c:${cols[i]}"><span>${GM_TEAM_NAMES[i]}<small>إجابات صحيحة: ${ar(right[i])}</small></span><b>${steps(pos[i])}</b></div>`).join('')+(ms.length?'<h3>نراجعها معاً</h3>'+ms.slice(0,4).map(q=>{const f=gmKitInfo(q)||{ans:''};return`<p>${escHtml(q)} <b>${escHtml(f.ans)}</b></p>`}).join(''):'<h3>كل الإجابات صحيحة، أحسنتم!</h3>')+`<div class="bt">${ms.length?'<button data-r="1">جولة التصحيح</button>':''}<button class="s" data-r="0">جولة جديدة</button></div>`;
    e.onclick=x=>{const b=x.target.closest('button');if(b)b.dataset.r==='1'?gmKitRetry():gmKitStart(gmRunRace)}}
  C.ticks.push(()=>{if(!busy&&!C.calm){if(gmQ.phase==='draw'&&C.shot==='ask')go('eyes',.3);else if(gmQ.phase!=='draw'&&C.shot==='eyes')go('ask',.5)}if(!busy)st.classList.toggle('ask',C.shot==='ask')});
  window.__g3={st:()=>({qi,pos:[...pos],right:[...right],pick:[...pick],strong:[...strong],busy,shot:C.shot,dpr:C.dpr,leg}),opts:()=>opts,R:C.R,go,rx:()=>karts.map(k=>k.s.toFixed(3)+k.yaw).join(),C,karts};
  karts.forEach(k=>k.ps=base);W.light(0,'red');go('fly');C.start();(async()=>{if(C.calm){go('ask');ask();return}st.classList.add('cine');crowd(.8);gmSound('cheer');C.later(900,()=>big('سباق الفرق','sm','#C23C3F',2600));await wait(5.1);st.classList.remove('cine');if(live())ask()})();
  return true};
