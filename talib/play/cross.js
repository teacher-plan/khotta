// اعبر الطريق: قفزةً قفزة بين سيارات الشارع وجذوع الوادي وجِمال السوق، وعند كل وادٍ كبير ثلاثة جسور لا يثبت منها إلا جسر الإجابة الصحيحة
(()=>{const A=ARC,{T,bend,box,sph,cyl,cap}=E3,INK=A.INK;let S,X,V=null;const TS=1.7,HT=.17,EDGE=3,memo={},once=(k,f)=>memo[k]||(memo[k]=f()),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const wheels=(xs,w)=>xs.flatMap(x=>[-1,1].flatMap(d=>[[cyl(.3,.3,.2,16),'#22262E',[x,.3,d*w],[1.571,0,0]],[cyl(.14,.14,.22,10),'#DCE3EC',[x,.3,d*w],[1.571,0,0]]]));
const lights=(x,w,y)=>[-1,1].flatMap(d=>[[box(.08,.18,.26,.03),'#FFF3B0',[x,y,d*w]],[box(.08,.16,.24,.03),'#FF4A4A',[-x,y,d*w]]]);
const eyes=(x,y,w)=>[-1,1].flatMap(d=>[[sph(.15,12,8),'#FFFFFF',[x,y,d*w],null,[.6,1,1]],[sph(.075,8,6),'#1A1420',[x+.07,y,d*w]]]);
const taxi=()=>[[box(2.5,.62,1.24,.2),'#FFFFFF',[0,.6,0]],[box(2.54,.24,1.28,.1),'#FF8A2B',[0,.55,0]],[box(1.4,.58,1.08,.2),'#8FC9EE',[-.12,1.12,0]],[box(1.3,.12,1.04,.05),'#FFFFFF',[-.12,1.42,0]],[box(.44,.2,.3,.06),'#FFC53D',[-.12,1.56,0]],...wheels([-.75,.78],.56),...lights(1.24,.42,.68)];
const pickup=c=>()=>[[box(2.9,.5,1.26,.14),c,[0,.62,0]],[box(1.05,.68,1.12,.18),'#8FC9EE',[.35,1.14,0]],[box(.95,.12,1.08,.05),c,[.35,1.47,0]],[box(1.3,.34,.12,.04),c,[-.78,.98,.57]],[box(1.3,.34,.12,.04),c,[-.78,.98,-.57]],[box(.12,.34,1.2,.04),c,[-1.4,.98,0]],...[-1.1,-.72,-.4].flatMap((x,i)=>[-.24,.24].map(z=>[sph(.23,12,8),i%2?'#4DBB5C':'#8A5A32',[x,1.05,z]])),...wheels([-.9,.9],.57),...lights(1.45,.42,.7)];
const bus=()=>[[box(4.5,1.5,1.36,.22),'#FFC21A',[0,1.12,0]],[box(4.54,.14,1.4,.04),'#22262E',[0,.86,0]],...[-1.6,-.85,-.1,.65].flatMap(x=>[-1,1].map(d=>[box(.58,.52,.08,.05),'#8FC9EE',[x,1.4,d*.67]])),[box(.08,.62,1.1,.05),'#8FC9EE',[2.24,1.38,0]],[box(4.1,.14,1.2,.06),'#FFFFFF',[0,1.9,0]],[box(.26,.3,.06,.03),'#FF4A4A',[-2.0,1.4,.7]],...wheels([-1.4,1.4],.62),...lights(2.25,.46,.6)];
const camel=()=>{const m=E3.make('camel').geometry.clone();m.scale(.74,.74,.74);return m;};
const trunk=l=>()=>[[cyl(.46,.46,l,16),'#A8703C',[0,-.36,0],[0,0,1.571]],...Array.from({length:Math.floor(l/.55)},(_,i)=>[cyl(.49,.49,.1,16),'#7E4F28',[-l/2+.32+i*.55,-.36,0],[0,0,1.571]]),[cyl(.36,.36,.04,16),'#E9C48C',[l/2+.01,-.36,0],[0,0,1.571]],[cyl(.36,.36,.04,16),'#E9C48C',[-l/2-.01,-.36,0],[0,0,1.571]]];
const boat=()=>[[box(3.3,.42,1.2,.2),'#2F8FEA',[0,-.3,0]],[box(3.36,.12,1.26,.05),'#FFFFFF',[0,-.12,0]],[box(3,.1,1.02,.04),'#C98B4E',[0,-.05,0]],[new T.ConeGeometry(.55,.7,16),'#2F8FEA',[1.9,-.28,0],[0,0,-1.571],[1,1,1]]];
const turtle=()=>[[sph(.72,20,12),'#3FA35B',[0,-.42,0],null,[1.05,.62,.95]],...[[0,0],[.36,.3],[-.36,.3],[.36,-.3],[-.36,-.3]].map(([x,z])=>[sph(.2,8,6),'#7FD08A',[x,-.08-Math.hypot(x,z)*.26,z],null,[1,.35,1]]),[sph(.25,14,10),'#9BDD8E',[.88,-.24,0]],[sph(.05,6,5),'#1A1420',[1.05,-.16,.13]],[sph(.05,6,5),'#1A1420',[1.05,-.16,-.13]],...[-1,1].flatMap(d=>[[sph(.26,10,8),'#9BDD8E',[.42,-.46,d*.72],null,[.7,.3,1.2]],[sph(.2,10,8),'#9BDD8E',[-.55,-.46,d*.62],null,[.7,.3,1.1]]])];
const stall=c=>()=>[[box(2.4,.9,1.2,.08),'#C98B4E',[0,.45,0]],...[-1.1,1.1].map(x=>[cyl(.06,.06,2.3,8),'#7A4A22',[x,1.15,.55]]),...[0,1,2,3,4,5].map(i=>[box(.44,.1,1.7,.03),i%2?'#FFFFFF':c,[-1.1+i*.44,2.25,.1],[.22,0,0]]),...[-.8,-.3,.2,.7].flatMap((x,i)=>[-.2,.25].map(z=>[sph(.2,10,8),['#FF7A2F','#E5484D','#FFC53D','#4DBB5C'][i],[x,1,z]]))];
const cp=(k,f)=>{const m=once(k,()=>{const g=f();const m=E3.mesh(g,0);m.geometry.keep=1;return m;});return m.clone();};
const icon=(i,on)=>once('ic'+i+on,()=>E3.toon({roughness:.4,map:E3.ctex(256,256,(x,w)=>{x.fillStyle=on?'#2EC27E':A.COL[i];x.fillRect(0,0,w,w);x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=12;x.beginPath();x.roundRect(16,16,224,224,34);x.stroke();x.fillStyle='#fff';x.beginPath();if(on){x.strokeStyle='#fff';x.lineWidth=30;x.lineCap=x.lineJoin='round';x.moveTo(72,132);x.lineTo(112,172);x.lineTo(186,88);x.stroke();return;}if(i===0)x.arc(128,128,62,0,7);else if(i===1){x.moveTo(128,62);x.lineTo(196,184);x.lineTo(60,184);}else x.roundRect(70,70,116,116,16);x.fill();})}));
/* ── المسار: صفوفٌ، z = -r*TS ── r شارع، w جذوع، t سلاحف، c جِمال، g يابسة، q وادي السؤال */
const ZONES=[['r','g','rr'],['ww','g','r'],['c','g','rr','c'],['tw','g','rr'],['rrr','g','wt','c']];
function course(){const R=[],Q=[],slow=A.G<5?.84:1;let lv=0;const add=(t,o)=>{const r={t,i:R.length,z:-R.length*TS,b:{},m:[],lv,...o};R.push(r);return r;};
  add('g',{free:1});add('g',{free:1});add('g',{free:1});
  const zones=[ZONES[0],...A.shuf(ZONES.slice(1,4)),ZONES[4]];
  S.qs.slice(0,5).forEach((q,n)=>{lv=n;zones[n].forEach(s=>{[...s].forEach(t=>add(t));});add('g',{free:1});add('g',{free:1});const a=add('q',{n}),b=add('q',{n,two:1}),cols=q.o.length===2?[2,-2]:[2,0,-2];Q.push({r:a.i,n,st:0,wr:0,br:cols.map((c,i)=>({c,i,z:(a.z+b.z)/2,y:0}))});add('g',{free:1,ck:1});});
  add('g',{free:1});add('g',{free:1,fin:1});for(let i=0;i<9;i++)add('g',{free:1,after:1});
  const L=54;R.forEach((r,i)=>{const pv=R[i-1];if(r.t==='g'&&!r.free&&pv&&pv.t!=='w'&&pv.t!=='t'){A.shuf([-3,-2,-1,0,1,2,3]).slice(0,2).forEach(c=>r.b[c]=pick(['bush','rock','crate']));}
    const same=pv&&pv.t===r.t,d=same?-Math.sign(pv.v||1):pick([-1,1]);let sp;
    if(r.t==='r'){r.v=d*rnd(2.7,3.7+r.lv*.42)*slow;sp=rnd(7.6,9.6)-r.lv*.25;}else if(r.t==='c'){r.v=d*rnd(1.3,1.9)*slow;sp=rnd(6.4,7.6);}else if(r.t==='w'){r.v=d*rnd(1.1,1.7)*slow;sp=rnd(5.6,6.4);}else if(r.t==='t'){r.v=d*rnd(.9,1.3)*slow;sp=5.9;}
    if(sp){const n=Math.round(L/sp);r.L=L;for(let j=0;j<n;j++){let k,l,h=0;if(r.t==='r'){[k,l]=pick([['taxi',2.5],['taxi',2.5],['pk1',2.9],['pk2',2.9],['bus',4.5]]);}else if(r.t==='c'){k='camel';l=2.3;}else if(r.t==='w'){[k,l]=pick([['tr3',3.6],['tr4',4.3],['boat',3.4]]);}else{k='turt';l=3.1;h=j%3===2;}r.m.push({k,l,x0:j*L/n+(r.t==='r'?rnd(-.7,.7):0),dv:h,ph:j});}}
    if(!r.after&&i>1&&!r.fin&&r.t!=='q'&&r.t!=='w'&&r.t!=='t'&&Math.random()<.55){const c=pick([-2,-1,0,1,2]);if(!r.b[c])r.star={c};}});
  return {R,Q};}
const MK={taxi,pk1:pickup('#E5484D'),pk2:pickup('#19B5A5'),bus,camel,tr3:trunk(3.6),tr4:trunk(4.3),boat};
function mover(m){if(m.k==='turt'){const g=new T.Group();[-1,0,1].forEach(i=>{const t=cp('turt',turtle);t.scale.setScalar(.72);t.position.x=i*1.08;g.add(t);});return g;}return cp(m.k,MK[m.k]);}
const GC=[['#8BDB76','#7CCF68'],['#F6DFA9','#EFD293']];
function track(L){if(V.tr){V.s.remove(V.tr);V.tr.traverse(o=>{if(o.geometry&&!o.geometry.keep)o.geometry.dispose();});}const s=V.tr=new T.Group();V.s.add(s);V.L=L;const K=[],K0=[],W=70,put=(k,x,z,sc,ry)=>{const m=E3.make(k);m.position.set(x,0,z);m.scale.setScalar(sc);m.rotation.y=ry||0;s.add(m);return m;};
  L.R.forEach((r,i)=>{const gz=GC[(r.lv+(r.ck?1:0))%2];
    if(r.t==='g'){K.push([box(W,1,TS,0),gz[i%2],[0,-.5,r.z]]);Object.entries(r.b).forEach(([c,k])=>{const m=put(k,c*TS,r.z,k==='crate'?.74:k==='bush'?.95:.78,i);m.position.y=k==='rock'?.1:0;});
      if(!r.fin&&!r.after)[-1,1].forEach(d=>{const q=(i*7+d*3+40)%5;if(q<2)put('palm',d*(EDGE*TS+2.5+(i%3)*1.1),r.z,.78,i*2);else if(q===2)put('bush',d*(EDGE*TS+1.9),r.z,1.2,i);});
      if(r.ck&&!r.fin)[-1,1].forEach(d=>{const m=cp('st'+(i%3),stall(['#E5484D','#2F8FEA','#19B5A5'][i%3]));m.position.set(d*(EDGE*TS+2.3),0,r.z);m.rotation.y=-d*.35;s.add(m);});}
    else if(r.t==='r'){K.push([box(W,1,TS,0),'#4A5568',[0,-.56,r.z]]);const up=L.R[i-1];if(up&&up.t==='r')for(let x=-16;x<=16;x+=2.6)K.push([box(1.2,.02,.12,0),'#F4F6FA',[x,-.045,r.z+TS/2]]);else K.push([box(W,.1,.16,0),'#FFFFFF',[0,-.08,r.z+TS/2-.09]]);}
    else if(r.t==='c')K.push([box(W,1,TS,0),'#E2AE68',[0,-.54,r.z]],...Array.from({length:14},(_,j)=>[sph(.13,6,5),'#CF9850',[-13+j*2+(i%2),-.05,r.z+Math.sin(j*3)*.5],null,[1.6,.25,1]]));
    r.m.forEach(m=>{m.g=mover(m);m.g.position.z=r.z;m.g.rotation.y=r.v<0?Math.PI:0;s.add(m.g);});
    if(r.star){const m=r.star.g=cp('str',()=>[[E3.starG(.36,.1),'#FFC21A']]);m.position.set(r.star.c*TS,.95,r.z);s.add(m);}});
  // حواف اليابسة عند الماء
  L.R.forEach((r,i)=>{const w=q=>q&&'wtq'.includes(q.t);if(!w(r)&&w(L.R[i+1]))K.push([box(W,.9,.16,0),'#C98B4E',[0,-.55,r.z-TS/2-.05]]);});
  s.add(E3.mesh(K,0,false));const wm=once('wat',()=>{V.wt=E3.ctex(256,64,(x,w,h)=>{x.fillStyle='#2BA8EC';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=4;x.lineCap='round';[[20,18,40],[120,40,56],[200,14,26],[70,54,24]].forEach(([a,b,c])=>{x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+c/2,b-7,a+c,b);x.stroke();});},12,1);return E3.toon({map:V.wt,roughness:.2});});
  L.R.forEach(r=>{if('wtq'.includes(r.t)){const m=new T.Mesh(once('wg',()=>{const g=new T.PlaneGeometry(W,TS);g.keep=1;return g;}),wm);m.rotation.x=-Math.PI/2;m.position.set(0,-.52,r.z);m.receiveShadow=true;s.add(m);}});
  L.Q.forEach(g=>g.br.forEach(b=>{const m=b.g=new T.Group();m.add(cp('brg',()=>[[box(1.5,.34,TS*2+.3,.1),'#E9C48C',[0,-.17,0]],...[-1,1].flatMap(d=>[[box(.16,.42,TS*2+.3,.05),'#C98B4E',[d*.72,.12,0]],...[-1.4,0,1.4].map(z=>[sph(.15,10,8),'#FFFFFF',[d*.72,.42,z]])]),...[-1,1].map(z=>[box(1.2,1,.3,.05),'#C98B4E',[0,-.7,z]])]));const t=new T.Mesh(once('bt',()=>{const q=new T.PlaneGeometry(1.24,1.24);q.keep=1;return q;}),icon(b.i,0));t.rotation.x=-Math.PI/2;t.position.set(0,.015,TS*.55);t.receiveShadow=true;b.t=t;const u=t.clone();u.position.z=-TS*.55;b.u=u;m.add(t,u);m.position.set(b.c*TS,0,b.z);s.add(m);}));
  // خط الوصول: بوابة الحصن
  const f=L.R.find(r=>r.fin),fz=f.z;const ck=new T.Mesh(new T.PlaneGeometry(EDGE*2*TS+TS,TS),once('ck',()=>E3.toon({map:E3.ctex(448,64,(x,w)=>{for(let i=0;i<14;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?INK:'#fff';x.fillRect(i*32,j*32,32,32);}})})));ck.rotation.x=-Math.PI/2;ck.position.set(0,.02,fz);ck.receiveShadow=true;s.add(ck);
  K0.push([box(W,1,30,0),GC[0][0],[0,-.52,TS/2+15]]);s.add(E3.mesh(K0,0,false));put('fort',0,fz-TS*5.6,1.1);[-5.4,5.4].forEach(x=>put('palm',x,fz-TS*3,1,x));[-1,1].forEach(d=>put('house',d*8,fz-TS*5,1.1));[-3.2,3.2,-6.6,6.6].forEach((x,i)=>put(i%2?'bush':'lamp',x,fz-TS*1.6,.8));}
function world(){const st=E3.stage(),s=st.s,cam=new T.PerspectiveCamera(40,1,.1,200);E3.sky('#8FD6FF','#D8F2FF');s.fog=new T.Fog('#CFEFFF',34,64);Object.assign(st.sun.shadow.camera,{left:-12,right:12,top:15,bottom:-12});const m=E3.hero(A.buddy());m.scale.setScalar(.8);s.add(m);
  const ringM=new T.Mesh(new T.TorusGeometry(.56,.065,8,30),E3.flat({color:'#FFFFFF'}));ringM.rotation.x=-Math.PI/2;s.add(ringM);const pg=sph(.17,8,6),pm=E3.toon({color:'#FFFFFF'}),pf=Array.from({length:14},()=>{const q=new T.Mesh(pg,pm);q.visible=false;s.add(q);return q;});
  return V={...st,cam,m,ringM,pf,pi:0};}
const puff=(x,z,n)=>{for(let i=0;i<n;i++){const m=V.pf[V.pi++%V.pf.length];m.visible=true;m.position.set(x+rnd(-.3,.3),.1,z+rnd(-.3,.3));m.userData={l:.4,x:rnd(-1.6,1.6),z:rnd(-1.6,1.6)};}};
/* ── القواعد ── */
const row=r=>V.L.R[r],mx=(r,m)=>{let x=(m.x0+r.v*X.t)%r.L;if(x<0)x+=r.L;return x-r.L/2;};
const dive=m=>{if(!m.dv)return 0;const t=(X.t+m.ph*1.7)%6;return t<3.6?0:t<4.4?.12*(t-3.6)/.8:t<5.4?1:0;};
const ride=(r,x)=>r.m.find(m=>Math.abs(mx(r,m)-x)<m.l/2+.22&&dive(m)<.9);
const col=x=>Math.max(-EDGE,Math.min(EDGE,Math.round(x/TS)));
function hop(dx,dr){const h=X.h;if(h.j||h.st||X.st!=='play')return false;const r=h.r+dr,R=row(r);h.ry=dx?dx*Math.PI/2:dr>0?Math.PI:0;let c=col(h.x)+dx,x=(!dx&&'wt'.includes(R?R.t:''))?h.x:c*TS;const on='wt'.includes(row(h.r).t);if(on&&dx)x=h.x+dx*TS;
  let ok=R&&r>=0&&Math.abs(x)<=EDGE*TS+.9&&!R.b[c];if(R&&!'wt'.includes(R.t)&&Math.abs(c)>EDGE)ok=false;
  if(ok&&R.t==='q'){const g=V.L.Q[R.n];ok=g.br.some(b=>b.c===c&&!b.dead)&&!(dx&&row(h.r).t==='q');}if(ok&&row(h.r).t==='q'&&dx)ok=false;
  if(!ok){h.bp=.16;A.snd('lane');return false;}
  h.j={t:0,x0:h.x,z0:h.z,x1:x,z1:R.z,r};h.on=null;A.snd('jump');return true;}
function land(){const h=X.h,j=h.j;h.j=null;h.x=j.x1;h.z=j.z1;h.r=j.r;h.y=0;h.sl=.14;const R=row(h.r);
  if('wt'.includes(R.t)){const m=ride(R,h.x);if(!m)return lose('water');h.on=m;h.ox=h.x-mx(R,m);}else{puff(h.x,h.z,3);if(R.t==='g')X.safe={r:h.r,x:h.x};}
  if(R.t==='q'){const g=V.L.Q[R.n],b=g.br.find(b=>b.c===col(h.x)),Q=S.qs[R.n];if(b.i===Q.a){if(g.st<2){g.st=2;b.t.material=b.u.material=icon(b.i,1);A.mark(Q,b.i);if(g.wr){S.done++;}else{A.answer(Q,true);if(S.lives<3){S.lives++;A.lives();}}bar();A.snd('ok');S.coins+=g.wr?2:10;A.coins();const q=E3.proj(V.cam,h.x,1,h.z);A.burst(q.x,q.y,26,['#FFC53D','#86E0A6','#fff'],300);A.pop(g.wr?'أحسنت':'إجابة صحيحة!',A.W/2,A.H*.44);const s=S;setTimeout(()=>{if(s===S)$('ask').hidden=true;},900);}}
    else{b.tm=.34;h.st='sink';h.tm=0;X.auto=null;X.nx=null;if(!g.wr){g.wr=1;A.mark(Q,b.i);S.first++;S.miss.set(Q.q,Q.o[Q.a]);}else A.mark(Q,b.i);A.snd('no');A.pop('ليس هذا الجسر',A.W/2,A.H*.44);X.sh=.3;}}
  if(R.star&&!R.star.got&&R.star.c===col(h.x)){R.star.got=1;R.star.g.visible=false;S.coins++;A.snd('coin',X.cb++);A.coins();}
  if(h.r>X.top){X.top=h.r;if(!X.tp&&h.r>1){X.tp=1;A.tip('');}}if(R.fin)win();}
function lose(k){const h=X.h;h.j=null;h.st=k;h.tm=0;h.on=null;X.auto=null;X.nx=null;S.lives--;A.lives();const q=E3.proj(V.cam,h.x,.5,h.z);if(k==='water'){A.snd('cut');A.burst(q.x,q.y,26,['#fff','#8CCBFF','#5CCBFF'],280);}else{A.snd('hit');A.burst(q.x,q.y,16,['#FFC53D','#fff','#FF7A2F'],280);X.sh=.4;}}
function back(){const h=X.h;if(S.lives<=0){h.st='out';S.score=S.coins;X.st='end';A.finish();return;}h.st=null;h.r=X.safe.r;h.x=X.safe.x;h.z=row(h.r).z;h.y=0;h.inv=1;h.ry=Math.PI;}
function win(){X.st='fin';X.auto=null;$('ask').hidden=true;S.coins+=S.lives*5;A.coins();S.score=S.coins;S.done=S.total;bar();A.pop('وصلت إلى الحصن!',A.W/2,A.H*.34);A.snd('win');A.finish();}
const bar=()=>$('prog').innerHTML=`<i style="width:${100*Math.min(1,X.top/(V.L.R.find(r=>r.fin).i))}%"></i>`;
function auto(){const h=X.h,a=X.auto,g=V.L.Q[a.g];if(g.st>1||h.r>=g.r+2){X.auto=null;return;}if(h.r<g.r-1)return hop(0,1);const d=g.br[a.i].c-col(h.x);if(h.r===g.r-1&&d)return hop(Math.sign(d),0);if(!hop(0,1))X.auto=null;}
A.add({id:'cross',name:'اعبر الطريق',unit:'نقطة',endWait:2600,about:'اعبر الشارع والوادي والسوق، والإجابة الصحيحة هي الجسر.',
  how:[['<path d="M18 30V7M8 16l10-10 10 10"/>','المس لتقفز للأمام'],['<path d="M4 18h28M10 11l-7 7 7 7M26 11l7 7-7 7"/>','اسحب لتغيّر اتجاهك'],['<path d="M4 26c4-12 24-12 28 0M4 26h28M11 19v7M18 17v9M25 19v7"/>','اختر جسر الإجابة']],
  bpm:()=>112,tune:[0,null,3,5,7,null,5,3,0,null,null,null,7,null,8,7,5,null,3,5,3,null,0,null,-2,null,0,null,null,null,null,null],
  extra:()=>X.st==='fin'?`<p>وصلت إلى الحصن ومعك <b>${['','قلب واحد','قلبان','٣ قلوب'][S.lives]}</b></p>`:'<p>كنت قريباً! انظر إلى الشارع قبل أن تقفز.</p>',
  init(s){S=s;S.qs=A.questions(5,3);for(let i=0;S.qs.length<5;i++)S.qs.push({...S.qs[i]});if(!V)world();X={t:rnd(0,20),st:'idle',top:0,sh:0,cb:0,q:-1,cx:0,cz:3,safe:{r:1,x:0},nx:null,auto:null,h:{r:1,x:0,y:0,z:-TS,ry:0,j:null,on:null,st:null,sl:0,bp:0,inv:0}};A.X=X;X.V=()=>V;X.fn={hop,mx,row,ride,dive,col};track(course());S.lives=3;this.size();},
  size(){if(V){V.cam.fov=A.W<A.H?Math.min(62,2*Math.atan(.367/Math.max(.42,A.W/A.H)*.68)*57.3):34;E3.fit(V.cam,0);}},
  begin(){X.st='play';X.h.ry=Math.PI;S.lives=3;A.lives();bar();A.tip('المس الشاشة لتقفز، واسحب يميناً أو يساراً','',4200);},
  input(k){if(X.st!=='play')return;X.auto=null;const m={up:[0,1],tap:[0,1],down:[0,-1],left:[-1,0],right:[1,0]}[k];if(!m)return;if(X.h.j||!hop(...m)&&!X.h.bp)X.nx=m;},
  step(dt){const h=X.h;X.t+=dt;h.inv=Math.max(0,h.inv-dt);h.bp=Math.max(0,h.bp-dt);
    V.L.Q.forEach(g=>g.br.forEach(b=>{if(b.tm>0){b.tm-=dt;b.g.position.x=b.c*TS+Math.sin(X.t*70)*.06;if(b.tm<=0){b.dead=1;b.vy=0;}}if(b.dead&&b.g.visible){b.vy-=16*dt;b.y+=b.vy*dt;b.g.position.y=b.y;b.g.rotation.z+=dt*.8;if(b.y<-5)b.g.visible=false;}}));
    if(h.st){h.tm+=dt;if(h.st==='sink'){if(h.tm>.34){h.y-=(h.tm-.34)*22*dt+dt*2;}if(h.tm>1.15){back();}}else if(h.st!=='out'&&h.tm>1)back();}
    else if(h.j){const j=h.j;j.t+=dt/HT;const k=Math.min(1,j.t);h.x=j.x0+(j.x1-j.x0)*k;h.z=j.z0+(j.z1-j.z0)*k;h.y=Math.sin(k*Math.PI)*.75;if(k>=1)land();}
    else if(h.on){const R=row(h.r);h.x=mx(R,h.on)+h.ox;if(dive(h.on)>=.9||Math.abs(h.x)>EDGE*TS+1.6)lose('water');}
    if(!h.st&&!h.inv&&X.st==='play')for(const r of[h.r,h.j?h.j.r:h.r]){const R=row(r);if((R.t==='r'||R.t==='c')&&Math.abs(h.z-R.z)<.72&&h.y<1){const m=R.m.find(m=>Math.abs(mx(R,m)-h.x)<m.l/2+.26);if(m){h.kv=R.v;lose('car');break;}}}
    if(X.st==='play'&&!h.j&&!h.st){if(X.auto)auto();else if(X.nx){const n=X.nx;X.nx=null;hop(...n);}}
    if(X.st==='play'){const gi=V.L.Q.findIndex(g=>h.r>=g.r-2&&h.r<=g.r+1&&g.st<2);if(gi!==X.q){X.q=gi;if(gi>=0){const g=V.L.Q[gi];A.ask(S.qs[gi],i=>{if(!g.br[i].dead&&g.st<2&&!X.h.st)X.auto={g:gi,i};});g.br.forEach(b=>{if(b.dead)$('os').children[b.i].classList.add('dim');});}else if(!V.L.Q.some(g=>g.st===2&&h.r===g.r))$('ask').hidden=true;}bar();}},
  draw(dt){dt=dt||0;const h=X.h,{cam,m,s}=V;bend.value.set(0,0);if(!S.run)X.t+=dt;X.sh=Math.max(0,X.sh-dt);if(V.wt)V.wt.offset.x=X.t*.02;
    V.L.R.forEach(r=>{const vis=Math.abs(r.z-h.z+4)<34;r.m.forEach(q=>{q.g.visible=vis;if(!vis)return;const x=mx(r,q);q.g.position.x=x;if(r.t==='r')q.g.position.y=Math.abs(Math.sin(X.t*9+q.ph))*.03-.05;else if(r.t==='c'){q.g.position.y=Math.abs(Math.sin(X.t*4+q.ph))*.09;q.g.rotation.z=Math.sin(X.t*4+q.ph)*.035;}else{const d=dive(q);q.dy=(q.dy||0)+((d>=.9?-1.1:-d*2)-(q.dy||0))*Math.min(1,dt*7);q.g.position.y=q.dy+Math.sin(X.t*2+q.ph)*.03+(d>0&&d<.9?Math.sin(X.t*30)*.03:0);}});if(r.star&&vis){r.star.g.rotation.set(-.75,Math.sin(X.t*2.4+r.i)*.7,0,'XYZ');r.star.g.position.y=.8+Math.sin(X.t*3+r.i)*.08;}});
    let d=h.ry-m.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(X.st==='fin'||X.st==='idle')d=Math.atan2(Math.sin(.25-m.rotation.y),Math.cos(.25-m.rotation.y));m.rotation.y+=d*Math.min(1,dt*18);h.sl=Math.max(0,h.sl-dt);const q=h.sl>0?1-Math.sin(h.sl/.14*3.14)*.2:h.j?1.08:1;m.scale.set(.8*(2-q),.8*q,.8*(2-q));let y=h.y+(h.on?(h.on.dy||0)*.6:0);m.rotation.z=0;m.rotation.x=0;
    let px=h.x,pz=h.z;if(h.st==='car'){const t=h.tm;y=Math.max(0,5.5*t-7*t*t);px=h.x+Math.sign(h.kv)*Math.min(1,t)*2.4;m.rotation.z=-Math.sign(h.kv)*Math.min(1,t)*6.28;}else if(h.st==='water')y=-h.tm*2.6;if(h.bp)pz+=Math.sin(h.bp/.16*3.14)*.12;
    m.position.set(px,y,pz);m.visible=!(h.inv>0&&Math.sin(X.t*40)>.4)&&!(h.st==='out')&&y>-2.4;m.act(X.st==='fin'?'cheer':h.st?'oops':h.j?'jump':'idle',X.t,dt||.016);V.ringM.visible=X.st==='play'&&!h.st;V.ringM.position.set(h.x,.05,h.z);
    V.pf.forEach(p=>{if(!p.visible)return;const u=p.userData;u.l-=dt;if(u.l<=0){p.visible=false;return;}p.position.x+=u.x*dt;p.position.z+=u.z*dt;p.position.y+=dt;p.scale.setScalar(.3+u.l*2);});
    const fin=X.st==='fin',idle=X.st==='idle',wd=A.W>A.H,k=Math.min(1,dt*(fin?2.5:6)+(dt?0:1));X.cx+=(h.x*(X.q>=0?.12:fin?1:.5)-X.cx)*k;X.cz+=(h.z-X.cz)*k;const D=fin?.6:idle?.62:1,sh=A.RM?0:Math.sin(X.t*80)*X.sh*.25;X.dz=(X.dz||D)+(D-(X.dz||D))*Math.min(1,dt*3);const z=X.dz;
    cam.position.set(X.cx+(fin?0:1.9)*z+sh,(fin?9:15)*z*(wd?.92:1),X.cz+(fin?14:wd?10.5:9.2)*z);cam.lookAt(X.cx+(fin?0:.1),z<.8?(fin?1.5:.9):0,X.cz-(fin?3.4:idle?.2:wd?2.6:3.3));cam.updateMatrixWorld();V.at(X.cx,0,X.cz-4);
    if(fin&&!A.RM&&Math.random()<dt*4)A.burst(A.W*rnd(.1,.9),A.H*rnd(.08,.4),20,['#FFC53D','#FF7A2F','#86E0A6','#8CCBFF','#D3C0FF'],260);E3.render(s,cam,S.run?dt:0);}
});})();
