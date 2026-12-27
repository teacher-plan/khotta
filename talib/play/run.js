// طريق البطل: جريٌ في ثلاثة مسارات، ونجومٌ وحواجز، ثم بوابات الإجابة
(()=>{const A=ARC,{T,bend}=E3,INK=A.INK,{ramp}=A,FAR=80,LN=2.15;let S,X,V=null;
const lx=i=>X.n===2?(i?-1:1):1-i; // الإجابة الأولى يمين الشاشة
function world(){ // يُبنى مرة واحدة
  const st=E3.stage(),s=st.s,cam=new T.PerspectiveCamera(62,1,.1,400);s.fog=new T.Fog('#FFF0CF',38,FAR);
  const rt=E3.ctex(512,512,(x,w,h)=>{x.fillStyle='#64789B';x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<260;i++)x.fillRect(Math.random()*w,Math.random()*h,4,3);x.fillStyle='#fff';[.345,.655].forEach(a=>x.fillRect(w*a-5,0,10,h*.5));[[0,'#E5484D'],[.5,'#fff']].forEach(([a,k])=>{x.fillStyle=k;x.fillRect(0,h*a,22,h/2);x.fillRect(w-22,h*a,22,h/2);});},1,24);
  const pl=(w,l,n)=>{const g=new T.PlaneGeometry(w,l,1,n);g.rotateX(-Math.PI/2);g.translate(0,0,-l/2+14);return g;};
  const road=new T.Mesh(pl(7,110,60),E3.toon({map:rt}));road.receiveShadow=true;road.position.y=.02;
  const gt=E3.ctex(256,256,(x)=>{x.fillStyle='#F4D59B';x.fillRect(0,0,256,256);x.fillStyle='#ECC684';x.fillRect(0,0,256,128);x.fillStyle='rgba(150,100,50,.18)';for(let i=0;i<60;i++){x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,5,2,0,0,7);x.fill();}},12,16);
  const gr=new T.Mesh(pl(120,110,60),E3.toon({map:gt}));gr.receiveShadow=true;s.add(gr,road);
  const hl=E3.hills(120,26,34);s.add(hl);
  const pool={},use=k=>{const p=pool[k]=pool[k]||{i:0,a:[]};let m=p.a[p.i];if(!m){m=MK[k]();s.add(m);p.a.push(m);}p.i++;m.visible=true;return m;},flush=()=>Object.values(pool).forEach(p=>{for(let i=p.i;i<p.a.length;i++)p.a[i].visible=false;p.i=0;});
  const sg=E3.starG(.42,.12),sm=E3.mesh([[sg,'#FFC53D']],.035);
  const gate=i=>()=>{const k=A.COL[i],g=new T.Group(),sh=new T.Shape();sh.moveTo(-1.02,0);sh.lineTo(-1.02,2.5);sh.absarc(0,2.5,1.02,Math.PI,0,true);sh.lineTo(1.02,0);sh.lineTo(.74,0);sh.lineTo(.74,2.4);sh.absarc(0,2.4,.74,0,Math.PI,false);sh.lineTo(-.74,0);
    const ex=new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:16});g.add(E3.mesh([[ex,k,[0,0,-.25]]],.035));
    const sy=[()=>E3.cyl(.34,.34,.16,24),()=>E3.cyl(.42,.42,.16,3),()=>E3.box(.56,.56,.16,.04)][i]();g.add(E3.mesh([[E3.cyl(.62,.62,.2,28),k,[0,3.75,0],[1.571,0,0]],[sy,'#FFFFFF',[0,3.75,.12],i<2?[1.571,0,0]:null]],.035));
    const cm=E3.flat({color:k,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}),cu=new T.Mesh(new T.PlaneGeometry(1.5,2.4),cm);cu.position.y=1.2;const cc=new T.Mesh(new T.CircleGeometry(.75,20,0,Math.PI),cm);cc.position.y=2.4;g.add(cu,cc);g.cm=cm;return g;};
  const fin=()=>{const g=new T.Group();g.add(E3.mesh([[E3.cyl(.25,.3,5,12),'#FFC53D',[-3.9,2.5,0]],[E3.cyl(.25,.3,5,12),'#FFC53D',[3.9,2.5,0]],...Array.from({length:32},(_,i)=>[E3.box(.52,.52,.24,0),(i%16+(i>15?1:0))%2?INK:'#FFFFFF',[-3.9+.26+(i%16)*.5,4.5+(i>15?.52:0),0]])],0));return g;};
  const MK={star:()=>{const g=new T.Group();g.add(sm.clone());return g;},hurd:()=>E3.make('hurd',.03),crate:()=>E3.make('crate',.03),g0:gate(0),g1:gate(1),g2:gate(2),fin};['palm','fort','house','bush','rock','camel','lamp','cloud'].forEach(k=>MK[k]=()=>E3.make(k));
  const me=E3.hero(A.buddy());s.add(me);const sun=new T.Mesh(new T.CircleGeometry(9,32),new T.MeshBasicMaterial({color:'#FFE066',fog:false}));sun.position.set(28,26,-118);s.add(sun);
  return V={...st,cam,rt,gt,road,gr,use,flush,me,sun,hl};}
const pt=(l,y,z)=>E3.proj(V.cam,l*LN,y,-(z||0));
function lineOf(kind){const z=X.end,l=[-1,0,1][Math.floor(Math.random()*3)];
  if(kind==='stars')for(let i=0;i<6;i++)X.ob.push({k:'star',l,z:z+i*2.2});
  else{const jump=Math.random()<.5;X.ob.push({k:jump?'hurd':'crate',l,z:z+4});if(jump)[-1,0,1].forEach(q=>q!==l&&Math.random()<.75&&X.ob.push({k:'hurd',l:q,z:z+4}));else if(Math.random()<.5)X.ob.push({k:'crate',l:l?0:1,z:z+4});
    const free=[-1,0,1].find(q=>!X.ob.some(o=>o.l===q&&o.z===z+4));if(jump)[0,1,2].forEach(i=>X.ob.push({k:'star',l,z:z+2+i*2,h:[1.5,2.3,1.5][i]}));else if(free!=null)[0,1,2].forEach(i=>X.ob.push({k:'star',l:free,z:z+2+i*2.2}));}
  X.end=z+17;}
function free(){X.st='free';X.end=24;const n=X.i?2:3;lineOf('stars');for(let i=0;i<n;i++)lineOf(i%2?'stars':'ob');X.ob.push({k:'mark',l:0,z:X.end-7});}
function askQ(){const Q=S.qs[X.i];X.Q=Q;X.n=Q.o.length;X.st='ask';if(X.n===2&&!X.lane)X.lane=1;
  const t=(5+(Q.q.length+Q.o.join('').length)/15)*(A.G<5?1.3:1);X.gz=X.v*Math.min(14,t);A.ask(Q,i=>go(lx(i)));hi();if(X.i<1)A.tip('اعبر البوابة التي لونها لون الإجابة','',2600);
  for(let i=0;i<4;i++)X.ob.push({k:'star',l:X.n===2?1:0,z:20+i*2.4});}
const hi=()=>X.st==='ask'&&A.on([0,1,2].slice(0,X.n).findIndex(i=>lx(i)===X.lane));
function go(l){if(X.st==='oops')return;l=Math.max(-1,Math.min(1,l));if(l===X.lane)return;X.lane=l;A.snd('lane');hi();}
function pass(){const Q=X.Q,i=[0,1,2].findIndex(k=>k<X.n&&lx(k)===X.lane),ok=i===Q.a,p=pt(X.lane,1.3);A.mark(Q,i);A.answer(Q,ok);
  if(ok){X.combo++;const g=5+Math.min(X.combo,5);S.coins+=g;S.score=S.coins;A.coins();A.snd('ok');A.pop('+'+g,p.x,p.y-90);A.burst(p.x,p.y,34,['#FFC53D','#FF7A2F','#86E0A6','#fff'],380);X.boost=1.3;A.tip(X.combo>2?ar(X.combo)+' إجابات متتالية!':'أحسنت','y',1200);X.wait=.9;X.st='pass';}
  else{X.combo=0;S.lives--;A.lives();A.snd('no');X.shake=.4;X.st='oops';X.wait=2.7;A.tip('الصواب: <b>'+A.f(Q.o[Q.a])+'</b>','n',2700);}}
function nextQ(){$('ask').hidden=true;X.Q=null;X.i++;if(S.lives<=0){X.st='lost';A.finish();return;}if(X.i>=S.qs.length){X.st='fin';X.gz=X.v*2.6;X.n=0;return;}free();}
A.add({id:'run',name:'طريق البطل',unit:'نجمة',endWait:1900,about:'اجرِ واجمع النجوم، واعبر بوابة الإجابة الصحيحة.',
  how:[['<path d="M6 18h24M6 18l7-7M6 18l7 7M30 18l-7-7M30 18l-7 7"/>','اسحب لتغيّر مسارك'],['<path d="M18 30V6M18 6l-8 8M18 6l8 8"/>','اسحب لأعلى لتقفز'],['<path d="M6 30V16a12 12 0 0 1 24 0v14M14 22l4 4 6-8"/>','ادخل بوابة الإجابة']],
  bpm:()=>104+X.i*3,
  init(s){S=s;S.lives=3;S.qs=A.questions(8,3);if(!V)world();const K=['palm','palm','fort','house','bush','palm','rock','camel','lamp','house'];X={K,i:0,lane:0,px:0,j:0,vj:0,v:A.G<5?11:13,ob:[],end:26,st:'idle',t:0,d:0,cv:0,combo:0,boost:0,shake:0,hurt:0,side:[],n:3,sc:0,fov:62,ry:0};A.X=X;
    for(let z=0,i=0;z<FAR+8;z+=5,i++)for(const l of[-1,1])X.side.push(this.prop({z:z+(l>0?2.5:0),l}));this.size();},
  prop(o){o.k=X.K[Math.floor(Math.random()*10)];const big=o.k==='fort'?6:o.k==='house'||o.k==='camel'?3:0;o.x=o.l*(4.9+big+Math.random()*(big?3:5));if(o.k==='lamp')o.x=o.l*4.2;o.r=o.k==='palm'||o.k==='bush'||o.k==='rock'?Math.random()*6:o.k==='camel'?(o.l>0?-.6:2.6):-o.l*.5;o.s=o.k==='lamp'?1:.85+Math.random()*.4;return o;},
  size(){if(V)E3.fit(V.cam,.09);},
  begin(){free();},
  input(k,x){if(['fin','oops','end','lost'].includes(X.st))return;const q=X.n===2&&X.st==='ask'?2:1,mx=pt(X.px,1).x;if(k==='left')go(X.lane-q);else if(k==='right')go(X.lane+q);else if(k==='up'||(k==='tap'&&Math.abs(x-mx)<A.W*.15)){if(!X.j&&!X.vj){X.vj=8.6;A.snd('jump');}}else if(k==='tap')go(X.lane+(x>mx?q:-q));},
  step(dt){X.boost=Math.max(0,X.boost-dt);X.hurt=Math.max(0,X.hurt-dt);
    const v=(X.st==='oops'?0:X.v+X.i*.35)*(X.boost>0?1.65:1)*(X.hurt>.7?.35:1),dz=v*dt;X.d+=dz;this.move(dt,dz);
    if(X.vj||X.j){X.vj-=23*dt;X.j+=X.vj*dt;if(X.j<=0){X.j=0;X.vj=0;}}
    X.ob=X.ob.filter(o=>{const a=o.z;o.z-=dz;
      if(a>0&&o.z<=0&&o.k==='mark'){askQ();return false;}
      if(o.k==='star'&&o.z<.7&&o.z>-1&&Math.abs(o.l-X.px)<.5&&Math.abs((o.h||.9)-(X.j+1))<1.05){S.coins++;S.score=S.coins;A.coins();A.snd('coin',X.sc=X.ct>0?X.sc+1:0);X.ct=.7;const p=pt(o.l,X.j+1.2);A.burst(p.x,p.y,5,['#FFC53D','#fff'],150);return false;}
      if((o.k==='hurd'||o.k==='crate')&&a>0&&o.z<=0&&Math.abs(o.l-X.px)<.55&&(o.k==='crate'||X.j<.8)){X.hurt=1;X.shake=.25;const n=Math.min(3,S.coins),p=pt(o.l,1);S.coins-=n;S.score=S.coins;A.coins();A.snd('hit');A.burst(p.x,p.y,n*3+4,['#FFC53D','#D99A55'],300);if(n)A.pop('-'+n,p.x,p.y-80);return o.k==='hurd';}
      return o.z>-8;});X.ct=(X.ct||0)-dt;
    if(['ask','pass','oops'].includes(X.st)){X.gz-=dz;if(X.st==='ask'&&X.gz<=0)pass();}
    if(X.st==='pass'||X.st==='oops'){X.wait-=dt;if(X.wait<=0)nextQ();}
    if(X.st==='fin'){X.gz-=dz;if(X.gz<=0){X.st='end';S.score=S.coins;A.finish();}}},
  move(dt,dz){const px=X.px;X.px+=(X.lane-X.px)*Math.min(1,dt*13);X.tilt=Math.max(-.3,Math.min(.3,(X.px-px)/Math.max(dt,.001)*.03));X.side.forEach(o=>{o.z-=dz;if(o.z<-12){o.z+=FAR+20;this.prop(o);}});},
  draw(dt){dt=dt||0;X.t+=dt;X.shake=Math.max(0,X.shake-dt);const {cam,me,s}=V,day=S.total?Math.min(1,S.done/S.total):0,done=X.st==='end'||X.st==='lost';
    if(!S.run&&!done&&X.st==='idle'){}else if(done)this.move(dt,0);
    const h1=ramp(['#FFF0CF','#FFE9BE','#FFC98A','#8A78B8'],day);E3.sky(ramp(['#5DB7FF','#4DA8F5','#F08A5E','#24356F'],day),h1);s.fog.color.set(h1);V.sun.material.color.set(ramp(['#FFE066','#FFE066','#FF7A2F','#FFF6D8'],day));V.sun.position.y=26-Math.sin(day*3)*10;V.hem.intensity=1.9-day*.55;V.sun.color;V.hl.material.color.set(ramp(['#FFFFFF','#FFFFFF','#FFC7B0','#7C70B0'],day));
    X.cv+=((Math.sin(X.d*.012)*.0021)-X.cv)*Math.min(1,dt*2+.02);bend.value.set(A.RM?0:X.cv,-.0013);V.rt.offset.y=X.d*24/110;V.gt.offset.y=X.d*16/110;
    X.side.forEach(o=>{const m=V.use(o.k);m.position.set(o.x,0,-o.z);m.rotation.y=o.r;m.scale.setScalar(o.s);});
    for(let i=0;i<5;i++){const m=V.use('cloud');m.position.set((i-2)*22+Math.sin(X.t*.05+i)*4,24+i%3*5,-68-i%2*8);m.scale.setScalar(2.2);}
    X.ob.forEach(o=>{if(o.k==='mark'||o.z>FAR)return;const m=V.use(o.k);m.position.set(o.l*LN,o.k==='star'?(o.h||.9)+Math.sin(X.t*3+o.z)*.06:0,-o.z);if(o.k==='star')m.rotation.y=X.t*3+o.z*.2;});
    if(X.Q&&X.gz<FAR)for(let i=0;i<X.n;i++){const m=V.use('g'+i),bad=(X.st==='oops'||X.st==='pass')&&i!==X.Q.a;m.position.set(lx(i)*LN,0,-X.gz);const q=X.st==='oops'&&!bad?1.08+Math.sin(X.t*8)*.05:bad?.8:1;m.scale.setScalar(q);m.cm.opacity=bad?.1:.42+Math.sin(X.t*4)*.08;}
    if(X.st==='fin'||done&&X.st==='end'){const m=V.use('fin');m.position.set(0,0,-Math.max(-1.5,X.gz));}
    V.flush();
    const want=done||X.st==='idle'?0:Math.PI;X.ry+=(want-X.ry)*Math.min(1,dt*7);me.position.set(X.px*LN,X.j,0);me.rotation.set(0,X.ry,X.ry>1.5?X.tilt*-1:0);me.visible=!(X.hurt>0&&Math.floor(X.t*14)%2);
    me.act(X.st==='end'?'cheer':X.st==='lost'||X.st==='oops'?'oops':X.st==='idle'?'idle':X.j>0?'jump':'run',X.t,dt||.016);
    const near=done||X.st==='idle',sh=A.RM?0:X.shake;X.fov+=((X.boost>0&&!A.RM?74:62)-X.fov)*Math.min(1,dt*5);cam.fov=X.fov;const k=Math.min(1,dt*(near?2.5:7)+(dt?0:1)),to=near?[X.px*LN*.8,2.5,6.6,1.5]:[X.px*LN*.72,4.7,8.2,1.2];X.c=X.c||to.slice();to.forEach((q,i)=>X.c[i]+=(q-X.c[i])*k);
    cam.position.set(X.c[0]+Math.sin(X.t*80)*sh*.5,X.c[1]+Math.cos(X.t*70)*sh*.35,X.c[2]);cam.lookAt(X.c[0]*.9,X.c[3],near?0:-7);cam.updateProjectionMatrix();cam.updateMatrixWorld();V.hl.position.set(cam.position.x*.8,0,0);V.at(X.px*LN*.5,0,-5);E3.render(s,cam,S.run?dt:0);
    if(X.boost>0&&!A.RM){const c=A.c;c.strokeStyle='rgba(255,255,255,.7)';c.lineCap='round';for(let i=0;i<16;i++){const a=i*.39+.1,r=(X.t*2.2+i*.37)%1,R=A.H*(.28+r*.45);c.lineWidth=2+r*4;c.beginPath();c.moveTo(A.W/2+Math.cos(a)*R,A.H*.5+Math.sin(a)*R);c.lineTo(A.W/2+Math.cos(a)*(R+60*r+14),A.H*.5+Math.sin(a)*(R+60*r+14));c.stroke();}}}
});})();
