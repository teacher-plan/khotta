// ابنِ القلعة: كل إجابةٍ صحيحة تمنح حجرين يُسقطهما الطالب في اللحظة المناسبة، فترتفع قلعته إلى السماء
(()=>{const A=ARC,{T,bend}=E3,INK=A.INK,{ramp}=A,B0=3.4,BH=.95,PER=2;let S,X,V=null;
function world(){const st=E3.stage(),s=st.s,cam=new T.PerspectiveCamera(40,1,.1,600);s.fog=new T.Fog('#FFF0CF',70,190);
  const tex=win=>E3.ctex(256,96,(x,w,h)=>{x.fillStyle='#F0D09A';x.fillRect(0,0,w,h);for(let r=0;r<2;r++)for(let i=-1;i<5;i++){x.fillStyle=['#F6DDB0','#EBC68A','#F1D3A0','#E6BC7C'][(i+r*3+5)%4];x.fillRect(i*60+(r?30:0)+3,r*48+3,54,42);}x.strokeStyle='#C99A5B';x.lineWidth=3;x.strokeRect(0,0,w,h);if(win)[.3,.7].forEach(a=>{const c=w*a;x.fillStyle=INK;x.beginPath();x.moveTo(c-15,h-12);x.lineTo(c-15,36);x.arc(c,36,15,Math.PI,0);x.lineTo(c+15,h-12);x.fill();x.fillStyle='#FFC53D';x.beginPath();x.moveTo(c-9,h-17);x.lineTo(c-9,37);x.arc(c,37,9,Math.PI,0);x.lineTo(c+9,h-17);x.fill();});});
  const side=[0,1].map(i=>E3.toon({map:tex(i)})),cap=E3.toon({color:'#F6DDB0'}),gold=E3.toon({color:'#FFD466'}),ub=new T.BoxGeometry(1,1,1),ol=E3.flat({color:'#8A5F2C',side:T.BackSide});
  const block=(w,d,win,q)=>{const m=new T.Mesh(ub,[side[win],side[win],q?gold:cap,cap,side[win],side[win]]);m.scale.set(w,BH,d);m.castShadow=m.receiveShadow=true;const o=new T.Mesh(ub,ol);o.scale.set(1+.07/w,1.05,1+.07/d);m.add(o);s.add(m);return m;};
  const g=new T.Mesh(new T.CircleGeometry(130,40),E3.toon({color:'#F1CC88'}));g.rotation.x=-Math.PI/2;g.receiveShadow=true;s.add(g);const sea=new T.Mesh(new T.CircleGeometry(16,40),E3.toon({color:'#5DB7EE'}));sea.rotation.x=-Math.PI/2;sea.position.set(-21,.03,-14);s.add(sea);
  s.add(E3.hills(105,30,30));
  const put=(k,x,z,r,q)=>{const m=E3.make(k);m.position.set(x,0,z);m.rotation.y=r;m.scale.setScalar(q||1);s.add(m);};
  [['house',-9,-3,.8],['house',7,-10,-.3],['fort',-6,-15,.5],['house',11,-4,-.8],['house',2,-17,.1],['palm',-6,3,1],['palm',-12,3,3],['palm',4,-7,4],['palm',-4,-8,5],['bush',-5,1.5,1],['camel',6.5,-4.5,2.6],['lamp',-3.4,-3.4,0],['lamp',3.4,-3.4,0],['lamp',-3.4,3.4,0],['house',16,-13,-.6],['house',-15,1,1.1],['palm',15,-3,2.2]].forEach(a=>put(...a));
  s.add(E3.mesh([[E3.box(5,1.1,5,.1),'#D9AC6C',[0,.55,0]],[E3.box(5.4,.3,5.4,.08),'#C99A5B',[0,.15,0]],...E3.arch(1,.5,0,.05,2.53,'#7A4A22'),[E3.box(.06,.5,1,0),'#7A4A22',[2.53,.3,0]],[E3.cyl(.5,.5,.06,20),'#7A4A22',[2.53,.55,0],[0,0,1.571]]],0));
  const cl=Array.from({length:22},(_,i)=>{const m=E3.make('cloud');m.castShadow=false;{const a=.7+Math.PI+Math.sin(i*2.4)*1.15,q=13+i%4*5;m.position.set(Math.sin(a)*q,9+i*1.7,Math.cos(a)*q);}m.scale.setScalar(.8+i%3*.35);s.add(m);return m;});
  const sp=new Float32Array(900);for(let i=0;i<300;i++){const a=i*2.4,y=Math.random()*150-10;sp.set([Math.cos(a)*150,y,Math.sin(a)*150],i*3);}const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(sp,3));const stars=new T.Points(pg,new T.PointsMaterial({color:'#FFFFFF',size:1,transparent:true,opacity:0,fog:false}));s.add(stars);
  const me=E3.hero(A.buddy());me.scale.setScalar(.95);s.add(me);
  const hook=E3.mesh([[E3.cyl(.035,.035,40,6),INK,[0,21.4,0]],[E3.sph(.2,12,8),'#FF7A2F',[0,1.4,0]]],0,false);s.add(hook);
  const fl=new T.Group();s.add(fl);const fm=E3.toon({map:E3.ctex(192,120,x=>{x.fillStyle='#fff';x.fillRect(0,0,192,40);x.fillStyle='#E5484D';x.fillRect(0,40,192,40);x.fillStyle='#2E8B57';x.fillRect(0,80,192,40);x.fillStyle='#E5484D';x.fillRect(0,0,50,120);}),side:T.DoubleSide}),fg=new T.PlaneGeometry(1.9,1.2,12,1);fg.translate(.95,0,0);const flag=new T.Mesh(fg,fm);
  return V={...st,cam,block,me,hook,fl,flag,fg,cl,stars};}
const top=()=>X.b[X.b.length-1]||{x:0,z:0,w:B0,d:B0},yOf=n=>1.1+n*BH; // سطح القلعة بعد n حجراً
const axis=()=>X.b.length%2?'z':'x',dim=()=>X.b.length%2?'d':'w';
function ask(){A.tip('');if(X.i>=S.qs.length){end();return;}X.st='ask';A.ask(S.qs[X.i],i=>pick(S.qs[X.i],i),1);}
function pick(Q,i){if(X.st!=='ask')return;const ok=i===Q.a;X.st='mark';A.mark(Q,i);A.answer(Q,ok);X.ok=ok;const s=S;
  if(ok){A.snd('ok');S.coins+=5;score();setTimeout(()=>{if(s!==S)return;$('ask').hidden=true;X.left=PER;swing();},750);}
  else{A.snd('no');X.sh=.5;setTimeout(()=>{if(s!==S)return;$('ask').hidden=true;X.i++;ask();},2500);}}
const score=()=>{S.score=X.b.length;A.coins();};
function swing(){const t=top();X.st='swing';X.m=V.block(t.w,t.d,X.b.length%3===2?1:0);X.p={x:t.x,z:t.z,y:yOf(X.b.length)+3.1};X.ct=Math.PI*(Math.random()<.5?.5:1.5);X.hop=0;X.from=V.me.position.clone();if(X.b.length<2)A.tip('المس الشاشة لتُسقط الحجر','',2400);}
function debris(x,y,z,w,d,vx,vz){const m=V.block(Math.max(.05,w),Math.max(.05,d),0);m.position.set(x,y,z);X.f.push({m,vx,vz,vy:0});}
function land(){const t=top(),a=axis(),k=dim(),dx=X.p[a]-t[a],w=t[k],ov=w-Math.abs(dx),y=yOf(X.b.length)+BH/2,sg=Math.sign(dx)||1,s=S;V.s.remove(X.m);X.sh=.2;
  const q=E3.proj(V.cam,t.x,y,t.z);
  if(ov<w*.16){A.snd('cut');debris(X.p.x,y,X.p.z,t.w,t.d,a==='x'?sg*3:0,a==='z'?sg*3:0);A.pop('سقط الحجر',A.W/2,A.H*.4);X.perf=0;X.miss=1;}
  else{X.miss=0;let b;if(Math.abs(dx)<=Math.max(.14,w*.055)){X.perf++;b={x:t.x,z:t.z,w:Math.min(B0,t.w+.16),d:Math.min(B0,t.d+.16),q:1};A.snd('perfect',X.perf);S.coins+=3+Math.min(X.perf,5);A.pop(X.perf>1?'متقن ×'+X.perf:'متقن!',A.W/2,A.H*.36);A.burst(q.x,q.y,26,['#FFC53D','#fff','#FF7A2F'],280);}
    else{b={x:t.x,z:t.z,w:t.w,d:t.d};b[a]=t[a]+dx/2;b[k]=ov;const c={x:b.x,z:b.z,w:b.w,d:b.d};c[a]=X.p[a]+sg*ov/2;c[k]=Math.abs(dx);debris(c.x,y,c.z,c.w,c.d,a==='x'?sg*2.4:0,a==='z'?sg*2.4:0);A.snd('drop');X.perf=0;S.coins+=1;}
    b.m=V.block(b.w,b.d,X.b.length%3===2?1:0,b.q);b.m.position.set(b.x,y,b.z);X.b.push(b);}
  X.m=null;X.st='wait';score();X.left--;setTimeout(()=>{if(s!==S)return;if(X.left>0)swing();else{X.i++;ask();}},X.left>0?520:750);}
function end(){X.st='end';X.tf=0;const t=top(),n=X.b.length,fl=V.fl;fl.clear();if(n){const m=E3.mesh(E3.cren(0,.17,0,t.w,t.d,Math.max(2,Math.round(Math.min(t.w,t.d)/.7)),'#F3D6A4'));fl.add(m);}fl.add(E3.mesh([[E3.cyl(.05,.05,4,8),INK,[-t.w*.32,2,-t.d*.32]],[E3.sph(.12,10,8),'#FFC53D',[-t.w*.32,4.05,-t.d*.32]]]));V.flag.position.set(-t.w*.32,.8,-t.d*.32);fl.add(V.flag);fl.position.set(t.x,yOf(n),t.z);fl.visible=true;A.finish();}
A.add({id:'tower',name:'ابنِ القلعة',unit:'حجراً',endWait:3600,about:'كل إجابة صحيحة تمنحك حجرين. أسقطهما في مكانهما لترتفع قلعتك.',
  how:[['<path d="M5 9h26v18H17l-6 5v-5H5zM13 18l4 4 7-8"/>','أجب عن السؤال'],['<path d="M18 4v18M18 22l-6-6M18 22l6-6M7 30h22"/>','المس لتُسقط الحجر'],['<path d="M8 32V14h20v18M8 14V8h5v3h3V8h4v3h3V8h5v6M18 32v-8"/>','كلما أتقنت ارتفعت']],
  bpm:()=>92+Math.min(30,X.b.length),
  init(s){S=s;S.qs=A.questions(8,4);if(S.qs.length<8)S.qs=S.qs.concat(A.questions(8,3).filter(q=>!S.qs.some(z=>z.q===q.q)).slice(0,8-S.qs.length));if(!V)world();
    if(X){X.b.forEach(b=>V.s.remove(b.m));X.f.forEach(p=>V.s.remove(p.m));if(X.m)V.s.remove(X.m);}V.fl.visible=false;X={b:[],f:[],m:null,i:0,left:0,st:'idle',t:0,cy:1.1,perf:0,sh:0,tf:0,an:.7,dist:20,look:1.4};A.X=X;V.me.position.set(0,1.1,0);this.size();},
  size(){if(V)E3.fit(V.cam,0);},
  begin(){ask();},
  input(k){if(X.st==='swing'&&X.hop>=1&&(k==='tap'||k==='down')){X.st='fall';X.vy=0;A.snd('lane');}},
  step(dt){const n=X.b.length;
    if(X.st==='swing'){X.hop=Math.min(1,X.hop+dt*2.6);const t=top();X.ct+=dt*(1.45+Math.min(1.5,n*.08))*(A.G<5?.72:1);X.p[axis()]=t[axis()]+Math.sin(X.ct)*(3.3);}
    if(X.st==='fall'){X.vy+=30*dt;X.p.y-=X.vy*dt;if(X.p.y<=yOf(n))land();}},
  draw(dt){dt=dt||0;X.t+=dt;X.sh=Math.max(0,X.sh-dt);const {cam,me,s}=V,n=X.b.length,t=top(),y=yOf(n);bend.value.set(0,0);
    X.f=X.f.filter(p=>{p.vy-=22*dt;p.m.position.x+=p.vx*dt;p.m.position.z+=p.vz*dt;p.m.position.y+=p.vy*dt;p.m.rotation.z-=p.vx*dt*.8;p.m.rotation.x+=p.vz*dt*.8;if(p.m.position.y<-3){s.remove(p.m);return false;}return true;});
    if(X.m)X.m.position.set(X.p.x,X.p.y+BH/2,X.p.z);V.hook.visible=!!X.m&&X.st==='swing';if(X.m)V.hook.position.set(X.p.x,X.p.y+BH,X.p.z);
    // البطل يركب الحجر ويهبط معه
    let act='idle',px=t.x,pz=t.z,py=y;if(X.st==='swing'){const h=X.hop,e=h*h*(3-2*h);px=X.from.x+(X.p.x-X.from.x)*e;pz=X.from.z+(X.p.z-X.from.z)*e;py=X.from.y+(X.p.y+BH-X.from.y)*e+Math.sin(h*3.14)*1.4;act=h<1?'jump':'ride';}else if(X.st==='fall'){px=X.p.x;pz=X.p.z;py=X.p.y+BH;act='jump';}else act=X.st==='ask'?'think':X.st==='mark'?(X.ok?'cheer':'oops'):X.st==='wait'?(X.miss?'oops':'cheer'):X.st==='end'?'cheer':'idle';
    const f=X.st==='swing'||X.st==='fall'?1:Math.min(1,dt*10);if(dt)me.position.set(me.position.x+(px-me.position.x)*f,me.position.y+(py-me.position.y)*f,me.position.z+(pz-me.position.z)*f);
    X.an+=((X.st==='end'?X.an+1:.7+Math.sin(X.t*.12)*.16)-X.an)*Math.min(1,dt*(X.st==='end'?.45:2));me.rotation.y=X.an;me.act(act,X.t,dt||.016);
    if(X.st==='end'){X.tf=Math.min(1,X.tf+dt*.55);V.flag.position.y=.8+2.6*X.tf;const p=V.fg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*3-X.t*6)*.13*p.getX(i));p.needsUpdate=true;if(!A.RM&&Math.random()<dt*3)A.burst(A.W*(.15+Math.random()*.7),A.H*(.1+Math.random()*.25),22,['#FFC53D','#FF7A2F','#86E0A6','#8CCBFF','#D3C0FF'],250);}
    X.cy+=(y-X.cy)*Math.min(1,dt*3);const al=Math.min(1,Math.max(0,(X.cy-2)/15)),idle=X.st==='idle',ds=idle?15:X.st==='end'?Math.max(20,y*2+9):20+(X.st==='swing'||X.st==='fall'?3:0),lk=X.st==='end'?y*.55+.4:X.cy+(X.st==='ask'||X.st==='mark'?.2:1);X.dist+=(ds-X.dist)*Math.min(1,dt*2.2);X.look+=(lk-X.look)*Math.min(1,dt*3+(dt?0:1));
    const sh=A.RM?0:X.sh,D=X.dist*(A.W/A.H>.8?.85:1);cam.position.set(Math.sin(X.an)*D,X.look+D*(X.st==='end'?.3:.36-al*.26)+Math.sin(X.t*85)*sh*.5,Math.cos(X.an)*D);cam.lookAt(0,X.look,0);cam.updateMatrixWorld();
    const h1=ramp(['#FFF0CF','#D6EEFF','#FFB98A','#5B4A93'],al);E3.sky(ramp(['#5DB7FF','#4F9DEB','#33539E','#121C48'],al),h1);s.fog.color.set(h1);V.stars.material.opacity=Math.max(0,al-.55)*2;V.cl.forEach((m,i)=>{m.position.x+=Math.sin(X.t*.2+i)*.004;m.visible=X.st!=='end'||m.position.x*Math.sin(X.an)+m.position.z*Math.cos(X.an)<-2;});
    V.at(0,X.cy,0);E3.render(s,cam,S.run?dt:0);}
});})();
