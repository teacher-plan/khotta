import{T,V,person,animate,build,GOAL,ZONES}from'./world.js';
const CSS=`
.gm3{position:absolute;inset:0;overflow:hidden;background:#1B2450;font-family:'Baloo Bhaijaan 2',Tahoma,sans-serif;color:#38201A;direction:rtl}
.gm3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.gm3 button{font-family:inherit;cursor:pointer;border:0}
.gm3-hud{position:absolute;top:12px;inset-inline:16px;display:flex;justify-content:center;gap:10px;flex-wrap:wrap;transition:opacity .3s}
.gm3-tm{background:var(--c);color:#fff;border-radius:24px;padding:4px 18px 5px;display:flex;align-items:center;gap:12px;font-size:clamp(17px,1.7vw,26px);font-weight:700;transition:transform .35s cubic-bezier(.3,1.6,.5,1);transform:scale(.88)}.gm3-tm.cur{transform:scale(1.04);box-shadow:0 0 0 5px #FFFDF9}
.gm3-tm b{font-size:1.65em;line-height:1.2;font-weight:800}.gm3-tm i{width:1em;height:1em;border-radius:50%;background:#FFD24A;box-shadow:0 0 0 3px #fff}.gm3-tm i.no{visibility:hidden}
.gm3-o{position:absolute;left:0;top:0;width:min(420px,19.5vw);min-height:clamp(62px,12.5vh,130px);border-radius:30px;background:var(--c);color:#fff;font-weight:800;font-size:clamp(22px,2.900vw,58px);line-height:1.15;padding:6px 14px;display:grid;place-items:center;opacity:0;transition:opacity .25s,background .3s;overflow-wrap:anywhere;box-shadow:0 7px 0 rgba(20,14,40,.32)}
.gm3-o.lg{font-size:clamp(16px,1.700vw,32px)}.gm3.ask .gm3-o{opacity:.95}.gm3-o.no{background:#8C8794;text-decoration:line-through;pointer-events:none}.gm3.ask .gm3-o.no{opacity:.55}.gm3:not(.ask) .gm3-o{pointer-events:none}.gm3-o:hover,.gm3-o:focus-visible{outline:5px solid #FFFDF9;outline-offset:0}
.gm3-q{position:absolute;bottom:16px;left:50%;width:min(1180px,calc(100% - 32px));transform:translate(-50%,130%);transition:transform .45s cubic-bezier(.3,1.2,.4,1);background:#FFF8EC;border-radius:34px;padding:12px 26px;display:flex;align-items:center;gap:20px;min-height:92px}.gm3.ask .gm3-q{transform:translate(-50%,0)}
.gm3-q p{flex:1;margin:0;text-align:center;font-weight:800;font-size:clamp(23px,3vw,54px);line-height:1.3;text-wrap:balance}.gm3-q p.lg{font-size:clamp(19px,2.100vw,36px)}
.gm3-g{flex:none;background:#F7D98B;color:#38201A;border-radius:24px;min-height:62px;padding:6px 18px;font-size:clamp(15px,1.300vw,22px);font-weight:800;line-height:1.25}.gm3-g small{display:block;font-size:.76em;font-weight:600}.gm3-g.on{background:#38201A;color:#FFD24A}
.gm3-b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;color:#fff;font-weight:800;line-height:1.1;font-size:clamp(54px,11vw,190px);-webkit-text-stroke:clamp(8px,1.100vw,20px) var(--k,#38201A);paint-order:stroke fill;animation:gm3pop .5s cubic-bezier(.3,1.7,.5,1)}.gm3-b.sm{top:auto;bottom:9%;transform:translate(-50%,0);font-size:clamp(28px,4.600vw,84px);-webkit-text-stroke-width:clamp(6px,.700vw,13px);animation:gm3up .4s}
@keyframes gm3pop{from{scale:.3;opacity:0}}@keyframes gm3up{from{translate:0 40px;opacity:0}}
.gm3-r{position:absolute;top:84px;right:22px;background:#C23C3F;color:#fff;border-radius:99px;padding:4px 22px;font-weight:800;font-size:clamp(18px,1.900vw,30px)}
.gm3:before,.gm3:after{content:'';position:absolute;z-index:2;inset-inline:0;height:0;background:#120C1E;transition:height .35s;pointer-events:none}.gm3:before{top:0}.gm3:after{bottom:0}.gm3.cine:before,.gm3.cine:after{height:7%}.gm3.cine .gm3-hud{opacity:0}
.gm3-e{position:absolute;z-index:3;top:50%;right:3%;width:min(480px,94%);transform:translateY(-50%);max-height:94%;overflow:auto;background:#FFF8EC;border-radius:40px;padding:22px 28px;animation:gm3up .6s}.gm3-e h2{margin:0 0 8px;font-size:clamp(28px,3.200vw,46px);line-height:1.25}.gm3-e .r{display:flex;align-items:center;gap:12px;background:var(--c);color:#fff;border-radius:20px;padding:5px 18px;margin-top:7px;font-size:22px;font-weight:700}.gm3-e .r b{margin-inline-start:auto;font-size:28px}
.gm3-e h3{margin:14px 0 2px;font-size:20px}.gm3-e p{margin:0;font-size:18px;line-height:1.45;font-weight:600}.gm3-e p b{color:#3F6B35}.gm3-e .bt{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.gm3-e .bt button{background:#38201A;color:#fff;border-radius:99px;min-height:54px;padding:0 24px;font-size:20px;font-weight:700}.gm3-e .bt .s{background:#F0DEC2;color:#38201A}
@media(max-aspect-ratio:1/1){.gm3-q{flex-direction:column;gap:6px;padding:10px 14px;border-radius:26px}.gm3-g{min-height:46px;width:100%}.gm3-g small{display:inline;margin-inline-start:8px}.gm3-o{width:41vw;border-radius:20px;min-height:54px}.gm3-tm{padding:2px 12px;gap:7px}.gm3-e{right:3%;top:auto;bottom:2%;transform:none;max-height:58%;padding:16px 18px;border-radius:30px}.gm3-r{top:120px}}
@media(prefers-reduced-motion:reduce){.gm3 *{animation:none!important}}`;
const ar=n=>egToArabic(n),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const SKIN=['#C68B59','#A86B3C','#D9A066','#8D5524'];

window.gmRunPenalty3D=function(qs){
  const run=++gmRun3;if(!gmT.on)gmKitReset(gmTeamsN);
  const body=document.getElementById('gm-stage-body'),stage=document.getElementById('gm-stage-bg'),n=gmT.n>=2?gmT.n:1,calm=!!gmReduced();
  let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){return false}
  stage.classList.add('gm-cx-on');
  if(!document.getElementById('gm3-css')){const s=document.createElement('style');s.id='gm3-css';s.textContent=CSS;document.head.appendChild(s)}
  body.innerHTML='<div class="gm3"></div>';const st=body.firstChild;st.appendChild(R.domElement);
  const el=(c,h='',p=st)=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;p.appendChild(e);return e};
  const hudEl=el('gm3-hud'),optB=el('gm3-os'),qEl=el('gm3-q');
  const cols=n>1?GM_TEAM_COLS.slice(0,n):['#E2574C'],name=t=>n>1?'الفريق '+GM_TEAM_NAMES[t]:'صفّكم';
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;let dpr=Math.min(devicePixelRatio||1,1.75);R.setPixelRatio(dpr);
  const W=build({cols:n>1?cols:['#E2574C','#E8B13F']}),cam=new T.PerspectiveCamera(36,1,.08,400),gen=g3Gender();
  const girl=i=>gen==='f'||(gen!=='m'&&i%2===1);
  // خمسة لاعبين لكل فريق
  const squads=cols.map((c,t)=>[0,1,2,3,4].map(i=>{const p=person({shirt:c,short:girl(i+t)?'#2B2A44':'#FFFDF9',sock:c,skin:SKIN[(i+t)%4],girl:girl(i+t),scarf:'#FFFDF9',num:ar([10,7,9,11,8][i])});W.S.add(p.root);p.root.visible=false;return p}));
  const kp=person({shirt:'#A9D53B',short:'#24314F',sock:'#A9D53B',skin:SKIN[0],girl:girl(2),scarf:'#24314F',gloves:true,shoe:'#E2574C'});W.S.add(kp.root);
  let W0=0,H0=0,port=false;const size=()=>{const w=st.clientWidth,h=st.clientHeight;if(!w||w===W0&&h===H0)return;W0=w;H0=h;port=w/h<1;R.setSize(w,h,false);cam.aspect=w/h};
  let clock=0,ts=1,dead=false,jobs=[],who=[],star=null,team=0,goals=cols.map(()=>0),gold=cols.map(()=>true),useG=false,qi=0,busy=true,opts=[];
  const live=()=>!dead&&g3Live(run)&&st.isConnected;
  const tw=(d,f)=>new Promise(r=>jobs.push({t:0,d,f,r})),wait=d=>tw(d,()=>{});
  /* ── الكاميرا: لقطاتٌ بأسمائها، قطعٌ أو انتقالٌ ناعم ── */
  const B=W.ball.position,ey=V(0,1,0);let shot=null,from=null,sb=0,sd=0,st0=0;const cp=V(0,2,9),clk=V(0,1,-8);let cf=36;
  const SH={
    ask:t=>[V(Math.sin(t*.35)*.22,2.35+Math.sin(t*.5)*.06,5),V(0,port?.9:1.28,GOAL.z),port?2*Math.atan(4.900/cam.aspect/13)*57.3:Math.max(33,2*Math.atan(8/cam.aspect/13)*57.3)],
    fly:t=>{const k=ease(Math.min(1,t/4.600)),a=2.5-k*2.5+.0;return[V(Math.sin(a)*(20-15.500*k)*1.0,14-11.500*k,-2+Math.cos(a)*(20-13*k)),V(0,1.3+1*(1-k),-3-4*k),50-14*k]},
    hero:t=>[V(B.x-.9+t*.32,1.05+t*.05,-2.35+t*.08),V(-1.42,1.12,2),port?50:33],
    keeper:t=>[V(1.7-t*.3,.75,GOAL.z+3.1),V(0,1.15,GOAL.z),port?54:36],
    low:t=>[V(1.05,.42,1.500-t*.12),V(-.35,.72,-.4),port?66:46],
    chase:t=>[V(B.x*.55+.15,Math.max(.7,B.y*.7+.55),B.z+2.700),V(B.x*.9,B.y*.92+.1,B.z-3),port?66:52],
    net:t=>[V(HX*.35,1.05,GOAL.z-3.300),V(HX*.62+(B.x-HX)*.2,B.y*.55+.75,GOAL.z+1.6),port?74:58],
    side:t=>[V((HX>0?1:-1)*5.700,1.500,GOAL.z+2.700-t*.35),V(HX*.55,.85,GOAL.z),port?66:46],
    joy:t=>{const a=-.45+t*.3,p=star.root.position;return[V(p.x+Math.sin(a)*3.100,1.05+t*.14,p.z+Math.cos(a)*3.100),V(p.x,1.12,p.z),port?56:44]},
    crowd:t=>[V(-6+t*1.6,3.6,-3),V(-15+t*2.2,6,-20),44],
    sad:t=>{const p=star.root.position;return[V(p.x+.75,.98,p.z-2.350+t*.1),V(p.x,reb0?1.0:1.32,p.z),port?56:46]},
    end:t=>[V(Math.sin(-.35+Math.sin(t*.22)*.55)*7.300,1.900+Math.sin(t*.3)*.35,2+Math.cos(-.35+Math.sin(t*.22)*.55)*7.300),V(port?0:2.050,port?.2:1.25,2),port?56:40]
  };let HX=0,reb0=false;
  const go=(s,d=0)=>{if(calm)d=0;shot=s;st0=clock;sb=0;sd=d;from=[cp.clone(),clk.clone(),cf]};
  const camTick=dt=>{const g=SH[shot](calm&&shot!=='chase'?1:clock-st0);if(sd>0&&sb<1){sb=Math.min(1,sb+dt/sd);const k=ease(sb);cp.copy(from[0]).lerp(g[0],k);clk.copy(from[1]).lerp(g[1],k);cf=from[2]+(g[2]-from[2])*k}else{cp.copy(g[0]);clk.copy(g[1]);cf=g[2]}
    cam.position.copy(cp);if(shk>0&&!calm){shk-=dt;cam.position.x+=(Math.random()-.5)*shk*.22;cam.position.y+=(Math.random()-.5)*shk*.22}cam.fov=cf;cam.lookAt(clk);cam.updateProjectionMatrix()};let shk=0;
  /* ── صوت الجمهور: همهمةٌ تعلو مع الحماس وتسكت مع «هدوء» ── */
  let hum=null;try{const A=new(window.AudioContext||webkitAudioContext)(),b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.03*(Math.random()*2-1))/1.03;d[i]=l*3}const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=620;f.Q.value=.6;g.gain.value=0;s.connect(f).connect(g).connect(A.destination);s.start();hum={A,g}}catch(e){}
  let ex=.2,exT=.2;const crowd=(v,side=0)=>{exT=v;W.u.side.value=side};
  const face=t=>n===2?(t===0?1:-1):0;
  const place=(p,x,z,ry,mood)=>{p.root.visible=true;p.root.position.set(x,0,z);p.root.rotation.set(0,ry,0);p.mood=mood;p.rate=14};
  const hide=()=>{squads.flat().forEach(p=>p.root.visible=false);who=[]};
  function hud(){hudEl.innerHTML=cols.map((c,t)=>`<div class="gm3-tm ${t===team&&!busy0?'cur':''}" style="--c:${n>1?c:'#C23C3F'}"><span>${n>1?GM_TEAM_NAMES[t]:'أهدافكم'}</span><b>${ar(goals[t])}</b><i class="${gold[t]?'':'no'}"></i></div>`).join('');gmHudSet('الركلة '+ar(Math.min(qi+1,qs.length))+' من '+ar(qs.length))}let busy0=true;
  const big=(t,c,k,ms)=>{const e=el('gm3-b '+(c||''),t);if(k)e.style.setProperty('--k',k);setTimeout(()=>e.remove(),ms||1500);return e};
  function reset(t){hide();team=t;gmT.cur=t;W.ballM.color.set('#fff');W.ballM.emissive.set('#000');B.set(0,.17,0);W.ball.rotation.set(0,0,0);W.trail.forEach(s=>s.material.opacity=0);
    const sq=squads[t];star=sq[qi%5];place(star,-1.42,2,Math.PI-.55,'bounce');who=sq;sq.filter(p=>p!==star).forEach((p,i)=>place(p,-4.700+i*3.100,8.200,Math.PI,'idle'));
    kp.root.position.set(0,0,GOAL.z+.35);kp.root.rotation.set(0,0,0);kp.mood='ready';kp.rate=14}
  async function ask(t,out0){
    document.querySelectorAll('.gm-fb').forEach(e=>e.remove());const Q=qs[qi];busy=true;busy0=false;reset(t);useG=false;hud();crowd(.22,face(t));
    if(qi||out0){go('hero');star.root.rotation.y=-Math.PI-.1;st.classList.add('cine');big(out0?'كرة مرتدّة: '+name(t):name(t),'sm',n>1?cols[t]:'#C23C3F',1500);gmSound('whoosh');await wait(1.55);st.classList.remove('cine')}
    star.root.rotation.y=Math.PI-.55;go('ask',.8);gmSound('whistle');setTimeout(()=>{if(shot==='ask')star.root.visible=false},700);
    optB.innerHTML='';opts=Q.c.map((c,i)=>{if(!c)return null;const b=document.createElement('button');b.className='gm3-o'+(String(c).length>11?' lg':'')+(out0&&out0.includes(i)?' no':'');b.dataset.i=i;b.style.setProperty('--c',['#D9434B','#2F6FE0','#C98308','#2E9159'][i%4]);b.textContent=c;b.onclick=()=>shoot(i,out0);optB.appendChild(b);return b});
    const g=gold[t]&&!out0;qEl.innerHTML=`<p class="${Q.q.length>52?'lg':''}">${escHtml(Q.q)}</p>`+(g?'<button class="gm3-g gm-q-free">الكرة الذهبية<small>الهدف بهدفين، مرة واحدة</small></button>':'');
    if(g)qEl.querySelector('.gm3-g').onclick=e=>{if(busy)return;useG=!useG;const b=e.currentTarget;b.classList.toggle('on',useG);b.setAttribute('aria-pressed',useG);W.ballM.color.set(useG?'#FFC933':'#fff');W.ballM.emissive.set(useG?'#6B4300':'#000');gmSound('chime')};
    await wait(.55);if(!live())return;st.classList.add('ask');busy=false;gmQTurn({quick:!!out0,help:false});g3OnKey(run,d=>{if(opts[d]&&!opts[d].classList.contains('no'))shoot(d,out0)})}
  const bez=(a,b,c,t)=>a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(b,2*t*(1-t)).addScaledVector(c,t*t);
  function fly(a,b,h,d,bend){const m=a.clone().lerp(b,.5);m.y=Math.max(a.y,b.y)+h;m.x+=bend;return tw(d,k=>{const o=B.clone();B.copy(bez(a,m,b,k));W.ball.rotation.x-=.5;W.ball.rotation.y+=bend*.2})}
  /* ارتماء الحارس: اليدان تصلان إلى الهدف المطلوب بالحساب */
  function dive(tx,ty,d){const s=tx>0?1:-1,a=ty>1.5?.82:1.32,dx=Math.sin(a)*s*1.72,dy=Math.cos(a)*1.72,ex2=tx-dx,ey2=Math.max(.12,ty-dy);kp.mood='dive';kp.rate=22;const x0=kp.root.position.x;return tw(d,k=>{const e=out(k);kp.root.position.x=x0+(ex2-x0)*e;kp.root.position.y=ey2*Math.sin(Math.min(1,k*1.05)*Math.PI/2);kp.root.rotation.z=-s*a*e})}
  const land=()=>{const y=kp.root.position.y,r=kp.root.rotation.z,s=r<0?-1:1;return tw(.4,k=>{kp.root.position.y=y+(.2-y)*k*k;kp.root.rotation.z=r+(s*1.5-r)*k})};
  async function shoot(i,out0){
    if(busy||!live())return;busy=true;const Q=qs[qi],ok=i===(Q.a||0),t=team,z=ZONES[i%4],gld=useG,last=qi===qs.length-1;HX=z[0];
    st.classList.remove('ask');st.classList.add('cine');gmQ.tok++;gmQPhase('busy');gmQSay(name(t),'لنرَ التسديدة…');crowd(.05);
    // الاقتراب
    star.root.visible=true;go('low',.35);star.mood='run';star.rate=20;const s0=star.root.position.clone();star.root.rotation.y=Math.PI-.62;
    await tw(.72,k=>star.root.position.lerpVectors(s0,V(-.3,0,.42),k));star.mood='wind';star.rate=30;star.root.rotation.y=Math.PI-.15;await wait(.17);star.mood='kick';star.rate=34;await wait(.07);gmSound('kick');shk=.25;
    const style=Math.floor(Math.random()*3),bend=[0,z[0]>0?1.500:-1.500,z[0]>0?-1.300:1.300][style],hgt=z[1]>1.5?.45:.12,tgt=V(z[0],z[1],GOAL.z-(ok?-.0:-.3)),A=B.clone(),D=last||gld?.95:.78;
    go('chase',.16);const kx=ok?-z[0]*.95:z[0],ky=ok?(z[1]>1.5?.9:2.2):z[1];if(last||gld)ts=.8;
    const dv=(async()=>{await wait(D*.42);await dive(kx,ky,D*.58)})();await fly(A,tgt,hgt,D,bend);await dv;ts=1;
    const fb=ok?null:[...(out0||[]),i],reb=!ok&&n>1&&!out0&&Q.c.filter(Boolean).length>2;
    // لا تظهر الإجابة الصحيحة ما دامت الكرة سترتدّ إلى الفريق التالي
    const pop=gmKitPop;gmKitPop=()=>{};gmKitDirect=true;const sk=gmKitAnswer(ok,reb?'':Q.q,100,true);gmKitDirect=false;gmKitPop=pop;if(reb){(gmT.stats[Q.q]||(gmT.stats[Q.q]={w:0,r:0})).w++;gmQSay('كرة مرتدّة!','الفرصة الآن: '+name((t+1)%n))}
    if(ok){
      goals[t]+=gld?2:1;if(gld)gold[t]=false;hud();gmSound('net');setTimeout(()=>live()&&gmSound('cheer'),120);if(sk)gmSound('streak');W.hit(z[0],z[1],1.05);shk=.35;crowd(1,face(t));big(gld?'هدفان!':'هدف!','',n>1?cols[t]:'#C23C3F',1150);
      const inNet=async()=>{const p=B.clone();await tw(.3,k=>{B.z=p.z-(1.25-(z[1]>1.5?.35:0))*out(k);B.y=p.y-.12*k});const q=B.clone();await tw(.55,k=>{B.y=q.y+(.17-q.y)*k*k;B.z=q.z+.35*k})};
      const net=inNet();land();star.mood='joy';await wait(.75);await net;
      // الإعادة البطيئة من خلف الشبكة
      if(!calm){const tag=el('gm3-r','إعادة');kp.root.position.set(0,0,GOAL.z+.35);kp.root.rotation.set(0,0,0);kp.mood='ready';kp.snap=1;W.nh=null;ts=.5;const S2=bez(A,(()=>{const m=A.clone().lerp(tgt,.5);m.y=Math.max(A.y,tgt.y)+hgt;m.x+=bend;return m})(),tgt,.42);B.copy(S2);go('net');
        const mid=A.clone().lerp(tgt,.5);mid.y=Math.max(A.y,tgt.y)+hgt;mid.x+=bend;const d2=dive(kx,ky,.5);await tw(.5,k=>{B.copy(bez(A,mid,tgt,.42+.58*k));W.ball.rotation.x-=.25});W.hit(z[0],z[1],1.05);gmSound('net');const nn=inNet();await d2;await wait(.35);await nn;ts=1;tag.remove()}
      // الاحتفال
      place(star,0,0,0,'plane');star.snap=1;kp.root.visible=true;who.filter(p=>p!==star).forEach((p,k)=>place(p,[-1.250,1.150,-2.300,2.200][k],-1.900-(k>1?.8:0),0,'joy'));go('joy');W.confetti({x:0,y:.6,z:-1,v:9,s:5,cols:[n>1?cols[t]:'#E2574C','#FFD24A','#FFFDF9']});await tw(1,k=>star.root.position.z=-2.800+k*2.800);star.mood='joy';await wait(1.250);
    }else{
      gmSound('catch');setTimeout(()=>live()&&gmSound('groan'),150);crowd(.12);big('صدّها الحارس!','sm','#38201A',1700);shk=.2;go('side',.25);const h=B.clone();land();await tw(.8,k=>{B.x=h.x+(h.x>0?1.200:-1.200)*k;B.z=h.z+2.300*k;B.y=Math.max(.17,h.y+1.100*k-3.300*k*k)});star.mood='sad';star.rate=8;star.root.position.set(-.3,0,.2);star.root.rotation.y=Math.PI;await wait(.35);reb0=reb;go('sad');who.filter(p=>p!==star).forEach((p,k)=>place(p,[-1.300,.75,-2.100,1.600][k]-.3,1.500+(k>1?.5:0),Math.PI,'clap'));await wait(reb?1.200:3.400)}
    st.classList.remove('cine');if(!live())return;gmQPhase('idle');
    // الكرة المرتدّة: الخطأ يفتح السؤال نفسه للفريق التالي، فيبقى الجميع منتبهاً
    if(reb){ask((t+1)%n,fb);return}
    qi++;if(qi>=qs.length)end();else ask(qi%n)}
  async function end(){
    busy=true;document.querySelectorAll('.gm-fb').forEach(e=>e.remove());gmQEnd();const mx=Math.max(...goals),win=goals.map((g,i)=>g===mx?i:-1).filter(i=>i>=0);goals.forEach((g,i)=>{gmT.s[i]=g*100});hide();hudEl.style.display='none';W.pod.visible=true;W.pod.position.set(0,0,2);W.ball.visible=false;kp.root.visible=false;
    const tm=win.flatMap(w=>squads[w].slice(0,win.length>2?2:win.length>1?3:5));tm.forEach((p,i)=>{const k=tm.length,a=(i-(k-1)/2);place(p,a*(k>5?.72:.86),2+Math.abs(a)*-.22+.55,0,i===Math.floor(k/2)&&win.length===1?'cup':['joy','clap'][i%2]);p.root.position.y=.34});
    if(win.length===1){W.cup.visible=true}star=tm[Math.floor(tm.length/2)];go('end');crowd(1,win.length===1?face(win[0]):0);gmSound('win');setTimeout(()=>live()&&gmSound('cheer'),300);W.confetti({x:0,y:4,z:2,v:8,s:9,cols:[...win.map(w=>cols[w]),'#FFD24A','#FFFDF9']});
    const ms=gmKitMissed(),e=el('gm3-e');e.innerHTML=`<h2>${n<2?'أهدافكم: '+ar(goals[0]):win.length>1?'تعادل الأبطال!':'فاز الفريق '+GM_TEAM_NAMES[win[0]]+'!'}</h2>`+(n>1?goals.map((g,i)=>[g,i]).sort((a,b)=>b[0]-a[0]).map(([g,i])=>`<div class="r" style="--c:${cols[i]}"><span>${GM_TEAM_NAMES[i]}</span><b>${ar(g)}</b></div>`).join(''):'')+(ms.length?'<h3>نراجعها معاً</h3>'+ms.slice(0,4).map(q=>{const f=gmKitInfo(q)||{ans:''};return`<p>${escHtml(q)} <b>${escHtml(f.ans)}</b></p>`}).join(''):'<h3>كل الإجابات صحيحة، أحسنتم!</h3>')+`<div class="bt">${ms.length?'<button data-r="1">جولة التصحيح</button>':''}<button class="s" data-r="0">جولة جديدة</button></div>`;
    e.onclick=x=>{const b=x.target.closest('button');if(b)b.dataset.r==='1'?gmKitRetry():gmKitStart(gmRunPenalty)}}
  /* ── حلقة الرسم: تخفّض الدقّة وحدها على الأجهزة الضعيفة ── */
  const pv=V(0,0,0);let lt=performance.now(),fr=0,ft=0;const wp=V(0,0,0);
  function frame(now){
    if(!live()){dead=true;try{R.dispose();R.forceContextLoss();hum&&hum.A.close()}catch(e){}return}requestAnimationFrame(frame);size();
    const raw=Math.min(.25,(now-lt)/1000);lt=now;const held=gmQ.hush,dt=held?0:raw*ts;clock+=dt;
    if(!held&&document.visibilityState==='visible'){ft+=raw;if(++fr===45&&!window.__g3q){const f=ft/45;if(f>.03&&dpr>.6){dpr=Math.max(.6,dpr*.78);R.setPixelRatio(dpr);W0=0}if(f>.04&&dpr<=.61)W.thin();if(f>.045&&R.shadowMap.enabled&&dpr<=.75){R.shadowMap.enabled=false;W.sun.castShadow=false;W.S.traverse(o=>{if(o.material)o.material.needsUpdate=true})}fr=ft=0}}
    // القرعة: الكاميرا تقترب من اللاعب ثم تعود
    if(!busy&&!calm){if(gmQ.phase==='draw'&&shot==='ask')go('keeper',.35);else if(gmQ.phase!=='draw'&&shot==='keeper')go('ask',.55)}st.classList.toggle('ask',!busy&&shot==='ask');
    const J=jobs;jobs=[];for(const j of J){j.t+=dt;const k=Math.min(1,j.t/j.d);j.f(k);if(k<1)jobs.push(j);else j.r()}
    ex+=((held?0:exT)-ex)*Math.min(1,raw*4);W.u.ex.value=ex;W.u.time.value+=dt;if(hum){hum.g.gain.value=gmMuted||held?0:.02+ex*.10;if(hum.A.state==='suspended')hum.A.resume().catch(()=>{})}
    who.concat(kp,W.pod.visible?squads.flat().filter(p=>p.root.visible):[]).forEach(p=>p.root.visible&&animate(p,clock,dt));W.netTick(dt);W.confTick(dt);
    if(W.cup.visible&&star){star.root.updateMatrixWorld(true);star.aL.e.localToWorld(pv.set(-.08,-.25,0));star.aR.e.localToWorld(wp.set(.08,-.25,0));W.cup.position.copy(pv).lerp(wp,.5);W.cup.rotation.y=clock*.6}
    // أثر الكرة
    const mv=pv.copy(B).distanceTo(lastB);lastB.copy(B);if(mv>.04){const s=W.trail.pop();W.trail.unshift(s);s.position.copy(B);s.material.opacity=.5;s.scale.setScalar(.55)}W.trail.forEach(s=>{s.material.opacity*=Math.exp(-dt*6);s.scale.multiplyScalar(Math.exp(-dt*2))});
    camTick(dt);R.render(W.S,cam);
    if(shot==='ask')opts.forEach((b,i)=>{if(!b)return;wp.set(ZONES[i][0]*(port?.92:.9),ZONES[i][1]*(port?1.12:.98)+(port?0:.05),GOAL.z).project(cam);b.style.transform=`translate(${(wp.x+1)/2*W0}px,${(1-wp.y)/2*H0}px) translate(-50%,-50%)`})
  }const lastB=B.clone();
  window.__g3={pos:()=>B.toArray().join()+star.lR.h.rotation.x,st:()=>({qi,team,goals:[...goals],busy,shot,dpr,ts}),shoot:i=>shoot(i),R,go,opts:()=>opts};
  size();hud();reset(0);kp.mood='ready';
  (async()=>{if(calm){go('ask');ask(0);return}go('fly');st.classList.add('cine');crowd(.7);gmSound('cheer');setTimeout(()=>live()&&big('ركلات الترجيح','sm','#C23C3F',2600),700);await wait(4.500);st.classList.remove('cine');ask(0)})();
  requestAnimationFrame(frame);return true};
