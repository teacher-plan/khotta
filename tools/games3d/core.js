/* نواة ألعاب خُطّة ثلاثية الأبعاد: المسرح والكاميرا والحركة والصوت وتخفيف الرسوم، تشترك فيها كل الألعاب */
import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z),ar=n=>egToArabic(n),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out=t=>1-Math.pow(1-t,3);
export const CORE_CSS=`
.gm3{position:absolute;inset:0;overflow:hidden;background:#1B2450;font-family:'Baloo Bhaijaan 2',Tahoma,sans-serif;color:#38201A;direction:rtl}
.gm3 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.gm3 button{font-family:inherit;cursor:pointer;border:0}
.gm3-b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;color:#fff;font-weight:800;line-height:1.1;font-size:clamp(54px,11vw,190px);-webkit-text-stroke:clamp(8px,1.1vw,20px) var(--k,#38201A);paint-order:stroke fill;animation:gm3pop .5s cubic-bezier(.3,1.7,.5,1)}.gm3-b.sm{top:auto;bottom:9%;width:94%;transform:translate(-50%,0);font-size:clamp(28px,4.6vw,84px);-webkit-text-stroke-width:clamp(6px,.7vw,13px);animation:gm3up .4s}
@keyframes gm3pop{from{scale:.3;opacity:0}}@keyframes gm3up{from{translate:0 40px;opacity:0}}
.gm3:before,.gm3:after{content:'';position:absolute;z-index:2;inset-inline:0;height:0;background:#120C1E;transition:height .35s;pointer-events:none}.gm3:before{top:0}.gm3:after{bottom:0}.gm3.cine:before,.gm3.cine:after{height:7%}
.gm3-e{position:absolute;z-index:3;top:50%;right:3%;width:min(480px,94%);transform:translateY(-50%);max-height:94%;overflow:auto;opacity:.999;background:#FFF8EC;border-radius:40px;padding:22px 28px;animation:gm3up .6s}.gm3-e h2{margin:0 0 8px;font-size:clamp(28px,3.2vw,46px);line-height:1.25}.gm3-e .r{display:flex;align-items:center;gap:12px;background:var(--c);color:#fff;border-radius:20px;padding:5px 18px;margin-top:7px;font-size:22px;font-weight:700}.gm3-e .r b{margin-inline-start:auto;font-size:28px}
.gm3-e h3{margin:14px 0 2px;font-size:20px}.gm3-e p{margin:0;font-size:18px;line-height:1.45;font-weight:600}.gm3-e p b{color:#3F6B35}.gm3-e .bt{display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;position:sticky;bottom:-22px;background:#FFF8EC;padding:8px 0 22px;margin-bottom:-22px}.gm3-e .bt button{background:#38201A;color:#fff;border-radius:99px;min-height:54px;padding:0 24px;font-size:20px;font-weight:700}.gm3-e .bt .s{background:#F0DEC2;color:#38201A}
@media(max-aspect-ratio:1/1){.gm3-e{right:3%;top:auto;bottom:2%;transform:none;max-height:62%;padding:14px 18px 22px;border-radius:30px}.gm3-e .r{font-size:19px;padding:3px 14px;margin-top:5px;border-radius:16px}.gm3-e .r b{font-size:22px}.gm3-e .bt button{min-height:48px;font-size:18px;padding:0 18px}}
@media(prefers-reduced-motion:reduce){.gm3 *{animation:none!important}}`;

export function mount(css,S){
  const run=++gmRun3,body=document.getElementById('gm-stage-body'),stage=document.getElementById('gm-stage-bg'),C={run,S,calm:!!gmReduced(),clock:0,ts:1,shk:0,port:false,W:0,H:0,ticks:[]};
  let R;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){return null}
  stage.classList.add('gm-cx-on');let s=document.getElementById('gm3-css');if(!s){s=document.createElement('style');s.id='gm3-css';document.head.appendChild(s)}s.textContent=CORE_CSS+css;
  body.innerHTML='<div class="gm3"></div>';const st=C.st=body.firstChild;st.appendChild(R.domElement);
  C.el=(c,h='',p=st)=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;p.appendChild(e);return e};
  C.big=(t,c,k,ms)=>{const e=C.el('gm3-b '+(c||''),t);if(k)e.style.setProperty('--k',k);setTimeout(()=>e.remove(),ms||1500);return e};
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;C.R=R;C.dpr=Math.min(devicePixelRatio||1,1.75);R.setPixelRatio(C.dpr);
  const cam=C.cam=new T.PerspectiveCamera(36,1,.08,400);
  const size=()=>{const w=st.clientWidth,h=st.clientHeight;if(!w||w===C.W&&h===C.H)return;C.W=w;C.H=h;C.port=w/h<1;R.setSize(w,h,false);cam.aspect=w/h};
  let dead=false,jobs=[];C.kills=[];C.live=()=>!dead&&g3Live(run)&&st.isConnected;
  C.tw=(d,f)=>new Promise(r=>jobs.push({t:0,d,f,r}));C.wait=d=>C.tw(d,()=>{});C.later=(ms,f)=>setTimeout(()=>C.live()&&f(),ms);
  // لقطات الكاميرا: قطعٌ أو انتقالٌ ناعم
  C.SH={};let from=null,sb=0,sd=0,st0=0,cp=V(0,3,12),lk=V(0,1,0),cf=36;C.shot=null;
  C.go=(s,d=0)=>{if(C.calm)d=0;C.shot=s;st0=C.clock;sb=0;sd=d;from=[cp.clone(),lk.clone(),cf]};
  const camTick=dt=>{const g=C.SH[C.shot](C.calm?1:C.clock-st0);if(sd>0&&sb<1){sb=Math.min(1,sb+dt/sd);const k=ease(sb);cp.copy(from[0]).lerp(g[0],k);lk.copy(from[1]).lerp(g[1],k);cf=from[2]+(g[2]-from[2])*k}else{cp.copy(g[0]);lk.copy(g[1]);cf=g[2]}
    cam.position.copy(cp);if(C.shk>0&&!C.calm){C.shk-=dt;const a=Math.max(0,C.shk)*.22;cam.position.x+=(Math.random()-.5)*a;cam.position.y+=(Math.random()-.5)*a}cam.fov=cf;cam.lookAt(lk);cam.updateProjectionMatrix()};
  // همهمة الجمهور
  let hum=null;try{const A=new(window.AudioContext||webkitAudioContext)(),b=A.createBuffer(1,A.sampleRate*3,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.03*(Math.random()*2-1))/1.03;d[i]=l*3}const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=620;f.Q.value=.6;g.gain.value=0;s.connect(f).connect(g).connect(A.destination);s.start();hum={A,g}}catch(e){}
  C.u={time:{value:0},ex:{value:.15},side:{value:0}};let ex=.2,exT=.2;C.crowd=(v,side=0)=>{exT=v;C.u.side.value=side};
  let lt=performance.now(),fr=0,ft=0;size();
  const kill=()=>{dead=true;C.kills.forEach(f=>{try{f()}catch(e){}});try{S.traverse(o=>{o.geometry&&o.geometry.dispose()});R.dispose();R.forceContextLoss();hum&&hum.A.close()}catch(e){}};
  C.start=()=>requestAnimationFrame(function frame(now){
    if(!C.live()){kill();return}requestAnimationFrame(frame);size();
    const raw=Math.min(.25,(now-lt)/1000);lt=now;const held=gmQ.hush,dt=held?0:raw*C.ts;C.clock+=dt;
    // جهازٌ ضعيف: تقلّ الدقّة ثم الجمهور ثم الظلال
    if(!held&&document.visibilityState==='visible'){ft+=raw;if(++fr===45&&!window.__g3q){const f=ft/45;if(f>.03&&C.dpr>.6){C.dpr=Math.max(.6,C.dpr*.78);R.setPixelRatio(C.dpr);C.W=0}if(f>.04&&C.dpr<=.61&&C.thin)C.thin();if(f>.045&&R.shadowMap.enabled&&C.dpr<=.75){R.shadowMap.enabled=false;S.traverse(o=>{if(o.isDirectionalLight)o.castShadow=false;if(o.material)o.material.needsUpdate=true})}}if(fr>=45)fr=ft=0}
    const J=jobs;jobs=[];for(const j of J){j.t+=dt;const k=Math.min(1,j.t/j.d);j.f(k);if(k<1)jobs.push(j);else j.r()}
    ex+=((held?0:exT)-ex)*Math.min(1,raw*4);C.u.ex.value=ex;C.u.time.value+=dt;if(hum){hum.g.gain.value=gmMuted||held?0:.02+ex*.1;if(hum.A.state==='suspended')hum.A.resume().catch(()=>{})}
    C.ticks.forEach(f=>f(dt));camTick(dt);R.render(S,cam)});
  return C}

/* قطعٌ متطايرة: قصاصات احتفال أو طين أو غبار */
export function bits(S,n,geo,mat,o={}){
  const g=new T.InstancedMesh(geo,mat,n),P=[],col=new T.Color(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=V(0,0,0),s=V(1,1,1);g.frustumCulled=false;g.visible=false;let i0=0;for(let i=0;i<n;i++){g.setColorAt(i,col.set('#fff'));P[i]=null}S.add(g);const G=o.g||6.5,D=o.drag??1.9,floor=o.floor??.02;
  return{burst(b){g.visible=true;const k=Math.min(n,b.n||n);for(let j=0;j<k;j++){const i=i0++%n,a=Math.random()*7,sp=Math.random()*b.v;P[i]={x:b.x+(Math.random()-.5)*(b.sx??b.s??1),y:b.y,z:b.z+(Math.random()-.5)*(b.s??1),vx:Math.cos(a)*sp*.55+(b.vx||0),vy:(b.up??3)*(.4+Math.random()*.6)+sp*.7,vz:Math.sin(a)*sp*.55+(b.vz||0),r:Math.random()*6,w:3+Math.random()*7,k:(b.k||1)*(.5+Math.random()),t:0,l:b.life||9};g.setColorAt(i,col.set(b.cols[j%b.cols.length]))}g.instanceColor.needsUpdate=true},
    tick(dt){if(!g.visible)return;const dr=Math.exp(-dt*D);let any=false;for(let i=0;i<n;i++){const p=P[i];if(!p){m.makeScale(0,0,0);g.setMatrixAt(i,m);continue}any=true;p.t+=dt;p.vx*=dr;p.vz*=dr;p.vy=Math.max(-(o.term||9),p.vy*dr-G*dt);p.x+=p.vx*dt;p.y=Math.max(floor,p.y+p.vy*dt);p.z+=p.vz*dt;if(p.y>floor+.01)p.r+=p.w*dt;const f=Math.min(1,(p.l-p.t)*2)*p.k*(o.grow?1+p.t*2:1);if(p.t>=p.l){P[i]=null}m.compose(v.set(p.x,p.y,p.z),q.setFromEuler(e.set(p.y>floor+.01?p.r:Math.PI/2,p.r*.7,0)),s.setScalar(Math.max(0,f)));g.setMatrixAt(i,m)}g.instanceMatrix.needsUpdate=true;if(!any)g.visible=false}}}
export const cupMesh=(M,mesh)=>{const cup=new T.Group(),gold=M('#F2B632',{metalness:.55,roughness:.28,emissive:'#7A4A00',emissiveIntensity:.35});cup.add(mesh(new T.LatheGeometry([[0,0],[.17,0],[.17,.07],[.05,.12],[.045,.24],[.1,.3],[.2,.44],[.235,.66],[.215,.66],[.18,.46],[0,.34]].map(p=>new T.Vector2(...p)),28),gold));for(const s of[-1,1])cup.add(mesh(new T.TorusGeometry(.105,.022,8,18),gold,s*.255,.52));return cup};
export{T};
