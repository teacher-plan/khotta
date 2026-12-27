// سباق الحواجز: ستة متسابقين فوق بحر مطرح، وبين الحواجز بلاطاتٌ لا يثبت منها إلا التي تحمل الإجابة الصحيحة
(()=>{const A=ARC,{T,bend,box,sph,cyl,cap}=E3,INK=A.INK,{c}=A;let S,X,V=null;const K={x:0,z:0,j:0};
const SP=6.9,JV=9.6,GR=27,LANE=4.3,COLS=[['#FF5A5F','#FFFFFF'],['#7A4FC2','#FFD25E'],['#19B5A5','#FFFFFF'],['#FF8A2B','#FFFFFF'],['#2F8FEA','#FFD25E'],['#F4609A','#FFFFFF']];
/* ── المضمار: قطعٌ من البداية (z=0) إلى الأمام (−z) ── */
function course(){const P=[],O=[],Q=[],C=[];let z=6,k=0;const pad=(x,zc,w,d,o)=>{const p={x,z:zc,w,d,y:0,x0:x,...o};P.push(p);return p;},
  run=(d,w,cp)=>{const zc=z-d/2;pad(0,zc,w||11,d,{c:k++});if(cp!==0)C.push({z:z-1.6});z-=d;return zc;},gap=g=>z-=g;
  const gate=()=>{const n=Q.length,d=5.6,e=z;gap(1.7);const zc=z-d/2;Q.push({z:e,zc,pads:[1,0,-1].map((x,i)=>pad(x*LANE,zc,3.7,d,{q:n,i})),st:0});z-=d;gap(1.7);};
  const hurd=(zc,xs)=>xs.forEach(x=>O.push({k:'hurd',x,z:zc,w:3}));
  run(19);O.length=0;hurd(-7,[-3.6,0,3.6]);gate();
  let q=run(20);O.push({k:'spin',x:0,z:q+3.2,r:4.9,v:1.5,a:0});O.push({k:'spin',x:0,z:q-6,r:4.9,v:-1.8,a:1});gate();
  run(7);[0,1,2].forEach(i=>{gap(1.5);pad(0,z-2,4.4,4,{mv:2.7,sp:1.1+i*.12,ph:i*2,c:k++});z-=4;});gap(1.5);q=run(9);hurd(q-1,[-3.6,3.6]);gate();
  q=run(24);[5.5,0,-5.5].forEach((o,i)=>O.push({k:'ham',x:0,z:q+o,sp:1.7+i*.15,ph:i*1.5}));gate();
  run(7);[0,1,2,3].forEach(i=>{gap(1.5);[-1,1].forEach(d=>pad(d*2.7+(i%2?.7:-.7),z-2.4,3.9,4.8,{fall:1,c:k}));k++;z-=4.8;});gap(1.5);q=run(12);O.push({k:'spin',x:0,z:q,r:4.9,v:2,a:0});gate();
  q=run(26);hurd(q+7,[-3.6,0,3.6]);O.push({k:'ham',x:0,z:q+2,sp:1.9,ph:0});const fin=q-6;return {P,O,Q,C,fin};}
/* ── العالم ── */
const icon=(i,on)=>E3.ctex(256,256,(x,w)=>{const col=A.COL[i];x.fillStyle=on?'#2EC27E':col;x.fillRect(0,0,w,w);x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=12;x.beginPath();x.roundRect(16,16,224,224,34);x.stroke();x.fillStyle='#fff';x.beginPath();if(on){x.strokeStyle='#fff';x.lineWidth=30;x.lineCap=x.lineJoin='round';x.moveTo(72,132);x.lineTo(112,172);x.lineTo(186,88);x.stroke();return;}if(i===0)x.arc(128,128,62,0,7);else if(i===1){x.moveTo(128,62);x.lineTo(196,184);x.lineTo(60,184);}else x.roundRect(70,70,116,116,16);x.fill();});
function dhow(){return [[(()=>{const g=new T.SphereGeometry(1,20,10,0,6.3,1.571,1.571);g.scale(3.4,1.3,1.15);return g;})(),'#8A5530',[0,1,0]],[box(6.6,.22,2.1,.1),'#C98B4E',[0,1.05,0]],[box(1.5,.9,1.6,.15),'#A86C3C',[-2.2,1.5,0]],[cyl(.1,.13,5.4,10),'#6B3E22',[.5,3.6,0]],[(()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(2.7,1.3,.2,4.4);s.lineTo(0,0);return new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false});})(),'#FFFFFF',[.65,1.5,0]],[(()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(-1.8,1,-.2,3.6);s.lineTo(0,0);return new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false});})(),'#FF5A5F',[.35,1.5,0]]];}
function world(){const st=E3.stage(),s=st.s,cam=new T.PerspectiveCamera(50,1,.1,500);s.fog=new T.Fog('#BFE8FF',60,175);E3.sky('#3FA4F5','#BFE8FF');const L=course();
  const sea=new T.Mesh(new T.PlaneGeometry(500,700),E3.toon({color:'#1FA2E8',roughness:.16}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-7,-150);s.add(sea);
  const hl=E3.hills(170,30,22);s.add(hl);
  const chk=(a,b,w,d)=>E3.toon({map:E3.ctex(128,128,(x,q)=>{x.fillStyle=a;x.fillRect(0,0,q,q);x.fillStyle=b;x.globalAlpha=.28;x.fillRect(0,0,64,64);x.fillRect(64,64,64,64);},w/4,d/4),roughness:.42});
  L.P.forEach(p=>{const [a,b]=COLS[(p.c||0)%COLS.length],g=new T.Group();p.g=g;
    if(p.q!=null){p.m0=E3.toon({map:icon(p.i,0),roughness:.4});p.m1=E3.toon({map:icon(p.i,1),roughness:.4});const m=new T.Mesh(box(p.w,.7,p.d,.18),E3.toon({color:A.COL[p.i]}));m.position.y=-.36;m.receiveShadow=m.castShadow=true;p.body=m;p.b0=m.material;const t=new T.Mesh(new T.PlaneGeometry(p.w-.5,p.w-.5),p.m0);t.rotation.x=-Math.PI/2;t.position.y=.012;t.receiveShadow=true;p.top=t;g.add(m,t);}
    else{const m=E3.mesh([[box(p.w,1,p.d,.22),a,[0,-.52,0]],[box(p.w+.25,.34,p.d+.25,.16),b,[0,-.98,0]]],0);g.add(m);if(!p.fall){const t=new T.Mesh(new T.PlaneGeometry(p.w-.7,p.d-.7),chk(a,'#fff',p.w,p.d));t.rotation.x=-Math.PI/2;t.position.y=.012;t.receiveShadow=true;g.add(t);}
      if(!p.mv&&!p.fall&&p.d>6)for(let i=0;i<Math.floor(p.d/2.6);i++)for(const d of[-1,1]){const q=new T.Mesh(V0.post,V0.pm[i%2]);q.position.set(d*(p.w/2-.16),.2,p.d/2-1.3-i*2.6);q.castShadow=true;g.add(q);}}
    g.position.set(p.x,p.y,p.z);s.add(g);});
  L.O.forEach(o=>{const g=o.g=new T.Group();if(o.k==='hurd')g.add(E3.mesh([[cyl(.14,.17,.95,12),'#FFFFFF',[-1.35,.47,0]],[cyl(.14,.17,.95,12),'#FFFFFF',[1.35,.47,0]],...[0,1,2,3,4].map(i=>[cyl(.17,.17,.56,14),i%2?'#FFFFFF':'#FF5A5F',[-1.12+i*.56,.66,0],[0,0,1.571]])],0));
    else if(o.k==='spin'){s.add(Object.assign(E3.mesh([[cyl(1,1.15,.5,24),'#12315C',[0,.2,0]],[cyl(.75,.75,.3,24),'#FFC53D',[0,.55,0]]],0),{}));s.children[s.children.length-1].position.set(o.x,0,o.z);const B=[];for(let i=0;i<10;i++)B.push([cyl(.27,.27,o.r*.2,14),i%2?'#FFFFFF':'#FF7A2F',[-o.r+o.r*.2*(i+.5),.62,0],[0,0,1.571]]);B.push([sph(.34),'#FF5A5F',[-o.r,.62,0]],[sph(.34),'#FF5A5F',[o.r,.62,0]]);g.add(E3.mesh(B,0));}
    else{const f=E3.mesh([[cyl(.26,.32,8.4,14),'#7A4FC2',[-6,3.6,0]],[cyl(.26,.32,8.4,14),'#7A4FC2',[6,3.6,0]],[cyl(.26,.26,12.3,14),'#FFC53D',[0,7.8,0],[0,0,1.571]]],0);f.position.z=o.z;s.add(f);o.f=f;g.add(E3.mesh([[cyl(.1,.1,5.4,8),'#12315C',[0,-2.9,0]],[sph(1.05,26,18),'#FF5A5F',[0,-6.3,0]],[new T.TorusGeometry(1.06,.13,8,30),'#FFFFFF',[0,-6.3,0],[1.571,0,0]]],0));}
    g.position.set(o.x,o.k==='ham'?7.8:0,o.z);s.add(g);});
  // خط النهاية والمنصّة
  const ck=new T.Mesh(new T.PlaneGeometry(10.4,2.4),E3.toon({map:E3.ctex(256,64,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#12315C':'#fff';x.fillRect(i*32,j*32,32,32);}})}));ck.rotation.x=-Math.PI/2;ck.position.set(0,.02,L.fin);s.add(ck);
  const drawB=(x,w,h)=>{x.fillStyle='#FFC53D';x.fillRect(0,0,w,h);x.fillStyle='#12315C';x.font='800 120px "Baloo Bhaijaan 2"';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText('خط النهاية',w/2,h/2+8);},ban=E3.ctex(1024,192,drawB);document.fonts.load('800 120px "Baloo Bhaijaan 2"','خط').then(()=>{drawB(ban.image.getContext('2d'),1024,192);ban.needsUpdate=true;});const bm=new T.Mesh(new T.PlaneGeometry(10.6,2),E3.toon({map:ban}));bm.position.set(0,6,L.fin+.36);s.add(bm);s.add(Object.assign(E3.mesh([[box(1.2,7.4,1.2,.2),'#FF5A5F',[-5.9,3.2,L.fin]],[box(1.2,7.4,1.2,.2),'#FF5A5F',[5.9,3.2,L.fin]],[box(12.6,2.4,.6,.2),'#FFC53D',[0,6,L.fin]]],0)));
  const ta=E3.mesh([[box(13,1.1,3,.25),'#FFFFFF',[0,-.5,9]]],0);s.add(ta);
  // مطرح: سفنٌ وقلاع على الصخور
  const end=L.fin,dh=E3.mesh(dhow(),0,false),D=[];for(let i=0;i<9;i++){const m=dh.clone(),d=i%2?1:-1;m.position.set(d*(17+i%3*9),-7,10-i*(-end+20)/8);m.rotation.y=i*1.3;m.scale.setScalar(1.25);s.add(m);D.push(m);}
  const isl=E3.mesh([[new T.IcosahedronGeometry(8,1),'#B98A5C',[0,-5,0],null,[1.3,.8,1]],[new T.IcosahedronGeometry(5,1),'#CFA06F',[6,-3.6,2],null,[1,.7,1]]],0,false);for(let i=0;i<6;i++){const d=i%2?1:-1,g=new T.Group();g.add(isl.clone());const f=E3.make(i%3===1?'house':'fort');f.position.y=1.1;f.scale.setScalar(1.15);g.add(f);[-5,5].forEach(x=>{const p=E3.make('palm');p.position.set(x,-.6,3);g.add(p);});g.position.set(d*(29+i%2*5),-4.4,-14-i*(-end)/6);g.rotation.y=-d*.6;s.add(g);}
  const bal=E3.mesh([[sph(1.6,20,16),'#FF7A2F',[0,0,0],null,[1,1.15,1]],...[0,1,2,3].map(i=>[new T.TorusGeometry(1.61,.1,6,30),'#FFFFFF',[0,0,0],[0,i*.785,0],[1,1.15,1]]),[box(.7,.5,.7,.1),'#8A5530',[0,-2.7,0]],[cyl(.02,.02,1.1,4),INK,[-.3,-2,.3]],[cyl(.02,.02,1.1,4),INK,[.3,-2,.3]]],0,false),B=[];for(let i=0;i<8;i++){const m=bal.clone();m.position.set((i%2?1:-1)*(12+i%3*6),5+i%4*2.4,-10-i*(-end)/8);s.add(m);B.push(m);}
  const cl=[];for(let i=0;i<14;i++){const m=E3.make('cloud');m.castShadow=false;m.position.set((i%2?1:-1)*(16+i%4*11),11+i%3*4,10-i*(-end+30)/13);m.scale.setScalar(1.6);s.add(m);cl.push(m);}
  const names=Object.keys(KH.BUD).filter(k=>k!==A.buddy()),sh=A.shuf(names).slice(0,5),R=[A.buddy(),...sh].map(k=>{const m=E3.hero(k);m.scale.setScalar(.92);s.add(m);return {k,m,n:(KH.BUD[k][0]||KH.BUD[k].n||KH.BUD[k])};});
  const ringM=new T.Mesh(new T.TorusGeometry(.62,.07,8,30),E3.flat({color:'#FFFFFF'}));ringM.rotation.x=-Math.PI/2;s.add(ringM);
  return V={...st,cam,L,R,D,B,cl,hl,ringM};}
const V0={get post(){return this._p||(this._p=new T.SphereGeometry(.24,12,10));},get pm(){return this._m||(this._m=['#FFC53D','#FFFFFF'].map(q=>E3.toon({color:q})));}};
/* ── الحركة: القواعد نفسها للطالب وللمنافسين ── */
const under=(a,z,m)=>{let b=null;for(const p of V.L.P){if(p.dead||p===a.no||Math.abs(a.x-p.x)>p.w/2+(m||.18)||Math.abs(z-p.z)>p.d/2+(m||.18))continue;b=p;break;}return b;};
function knock(a,vx,vz,vy,t){if(a.inv>0)return;a.vx=vx;a.vz=vz;a.vy=vy;a.on=null;a.st=t;a.inv=t+.7;if(!a.i){A.snd('hit');X.sh=.35;}}
function move(a,I,dt){if(a.fin&&a.done>1.2){I={x:0,z:0};}
  a.st=Math.max(0,a.st-dt);a.inv=Math.max(0,a.inv-dt);const cs=a.st>0?0:1,k=Math.min(1,dt*(a.on?13:4.5));if(cs){const l=Math.hypot(I.x,I.z),q=l>1?1/l:1;a.vx+=(I.x*q*a.sp-a.vx)*k;a.vz+=(I.z*q*a.sp-a.vz)*k;}else if(a.on){a.vx*=1-Math.min(1,dt*4);a.vz*=1-Math.min(1,dt*4);}
  a.co=a.on?.1:Math.max(0,(a.co||0)-dt);if(I.j&&a.co>0&&cs){a.vy=JV;a.on=null;a.co=0;if(!a.i)A.snd('jump');}
  if(a.on&&a.on.dx)a.x+=a.on.dx;a.x+=a.vx*dt;a.z+=a.vz*dt;a.vy-=GR*dt;const y0=a.y;a.y+=a.vy*dt;const p=under(a,a.z);
  if(p&&a.vy<=0&&y0>=-.45&&a.y<=0){if(!a.on&&a.vy<-7&&!a.i)A.snd('lane');a.y=0;a.vy=0;a.on=p;touch(a,p);}else if(!p||a.y>0)a.on=null;
  if(p&&a.y<-.1&&a.y>-1.2&&y0<-.3)a.z+=dt*7; // حافة: لا يدخل في جسم البلاطة
  V.L.O.forEach(o=>{if(a.inv>0||Math.abs(a.z-o.z)>6)return;if(o.k==='hurd'){if(Math.abs(a.z-o.z)<.42&&Math.abs(a.x-o.x)<o.w/2+.2&&a.y<.62)knock(a,0,5.5,4.5,.4);}
    else if(o.k==='spin'){const dx=a.x-o.x,dz=a.z-o.z,cx=Math.cos(o.a),sz=-Math.sin(o.a),al=dx*cx+dz*sz,pr=dx*-sz+dz*cx;if(Math.hypot(dx,dz)<1.35&&a.y<.9){const h=Math.hypot(dx,dz)||1;a.x=o.x+dx/h*1.36;a.z=o.z+dz/h*1.36;}else if(Math.abs(al)<o.r+.3&&Math.abs(pr)<.55&&a.y<.72){const w=-o.v*al;knock(a,-sz*w*.9-cx*0,cx*w*.9,6,.65);}}
    else{const bx=o.x+Math.sin(o.a)*6.3,by=7.8-Math.cos(o.a)*6.3;if(Math.hypot(a.x-bx,a.z-o.z,(a.y+.9)-by)<1.62)knock(a,Math.cos(o.a)*o.w*7||6,1.5,6,.75);}});
  if(a.y<-6.3)drown(a);
  if(!a.fin&&a.z<V.L.fin){a.fin=++X.fn;a.done=0;if(!a.i)win();}if(a.fin)a.done+=dt;}
function touch(a,p){if(p.fall&&!p.tm&&!p.dead){p.tm=1.15;}
  if(p.q==null)return;if(a.i){if(p.i!==S.qs[p.q].a){a.no=p;a.fg=p.q;a.on=null;a.st=.4;a.vx*=.2;a.vz*=.2;}return;} // المنافس لا يكشف الإجابة: يسقط وحده والبلاطة تبقى
  const g=V.L.Q[p.q],Q=S.qs[p.q],me=!a.i;if(p.i===Q.a){if(me&&g.st<2){g.st=2;const w=g.wr;A.mark(Q,p.i);if(w){S.done++;A.prog();}else A.answer(Q,true);A.snd('ok');S.coins+=w?2:10;A.coins();const q=E3.proj(V.cam,a.x,1,a.z);A.burst(q.x,q.y,26,['#FFC53D','#86E0A6','#fff'],300);A.pop(w?'أحسنت':'إجابة صحيحة!',A.W/2,A.H*.42);const s=S;setTimeout(()=>{if(s===S)$('ask').hidden=true;},900);}
    if(!p.good){p.good=1;p.top.material=p.m1;p.body.material=V0.gr||(V0.gr=E3.toon({color:'#2EC27E'}));}}
  else if(!p.tm){p.tm=.32;if(me&&!g.wr&&g.st<2){g.wr=1;const L=Q;A.mark(L,p.i);if(!L.done){L.done=1;S.first++;S.miss.set(Q.q,Q.o[Q.a]);}A.snd('no');A.pop('ليست هذه',A.W/2,A.H*.42);}}}
function drown(a){if(!a.i)X.auto=null;const q=E3.proj(V.cam,a.x,-6.5,a.z);if(!a.i){A.snd('cut');A.burst(q.x,Math.min(q.y,A.H-40),30,['#fff','#8CCBFF','#5CCBFF'],320);X.falls++;}let cp=V.L.C[0];for(const p of V.L.C)if(p.z>=a.best-.5)cp=p;if(a.i){a.fc=a.cz===cp.z?(a.fc||0)+1:1;a.cz=cp.z;if(a.fc>2){const n=V.L.C[V.L.C.indexOf(cp)+1];if(n){cp=n;a.best=n.z;}}} // لا يعلق منافسٌ في مكانه
  a.x=(a.i?a.i-3:0)*1.1;a.z=cp.z;a.y=3.2;a.vx=a.vz=a.vy=0;a.on=null;a.st=.45;a.inv=1.4;a.no=null;a.think=0;a.pick=null;}
/* ── عقل المنافسين (ويقود الطالبَ أيضاً إن لمس إجابةً من الأعلى) ── */
function brain(a,dt){const I={x:0,z:-1,j:0},g=V.L.Q.find(q=>a.z<q.z+2.2&&a.z>q.zc-2.6);let tx=a.lane*(1+Math.sin(a.z*.1+a.i)*.3);
  if(a.i&&a.fin){tx=(a.fin-3.5)*1.6;}
  if(g){if(a.pick==null||a.pg!==g){a.pg=g;const Q=S.qs[V.L.Q.indexOf(g)],known=g.pads.find(p=>p.good);a.think=known?.1:.8+Math.random()*3.2;a.pick=a.ai||a.fg===V.L.Q.indexOf(g)?Q.a:known||Math.random()<a.iq?Q.a:Math.floor(Math.random()*3);}
    if(!a.i&&X.auto){a.pick=X.auto.i;a.think=0;}if(a.think>0&&a.z>g.z&&a.z<g.z+1.3){a.think-=dt;I.z=0;}if(g.pads[a.pick].dead){a.pick=S.qs[V.L.Q.indexOf(g)].a;}tx=g.pads[a.pick].x+(a.i?(a.i-3)*.35:0);if(a.z>g.z&&a.z<g.z+1.5&&Math.abs(tx-a.x)>1.2)I.z=0;}else a.pick=null;
  if(a.on){const z1=a.z-1.05,cur=under(a,z1,0);if(!cur&&!a.fin){let n=null;for(const p of V.L.P)if(!p.dead&&p.z+p.d/2<a.z&&p.z+p.d/2>a.z-3.6&&(p.q==null||p.i===a.pick)&&(!n||Math.abs(p.x-a.x)<Math.abs(n.x-a.x)))n=p;if(n){const l=n.x-n.w/2+.7,h=n.x+n.w/2-.7;tx=Math.max(l,Math.min(h,tx));if(I.z){if(a.x>l-1.5&&a.x<h+1.5)I.j=1;else I.z=0;}}else I.z=0;}
    for(const o of V.L.O){const d=a.z-o.z;if(o.k==='hurd'&&d>0&&d<1.75&&Math.abs(a.x-o.x)<1.9){if(a.wis)I.j=1;}
      if(o.k==='spin'&&Math.abs(d)<5.6){const dx=a.x-o.x,dz=a.z-o.z,pr=dx*Math.sin(o.a)+dz*Math.cos(o.a),al=dx*Math.cos(o.a)-dz*Math.sin(o.a),cl=-o.v*al*0+(pr*(o.v*al)<0?1:0);if(Math.abs(pr)<1.7&&Math.abs(al)<o.r+.6&&(cl||Math.abs(pr)<1.2)&&a.wis)I.j=1;if(d>-1.6&&d<3)tx=(a.lane<0?-1:1)*2.6;}
      if(o.k==='ham'&&d>0&&d<3.4&&a.wis){const t=d/a.sp,f=Math.sin(o.ph+(X.t+t)*o.sp)*.95,bx=Math.sin(f)*6.3;if(Math.abs(bx-a.x)<2.3&&d>1.7)I.z=0;}}}
  I.x=Math.max(-1,Math.min(1,(tx-a.x)*1.6));return I;}
function win(){const a=X.a[0];X.st='fin';$('ask').hidden=true;A.pop(a.fin===1?'المركز الأول!':'وصلت!',A.W/2,A.H*.36);S.coins+=[30,20,15,10,6,3][a.fin-1];A.coins();S.score=S.coins;S.done=S.total;A.prog();X.rank=a.fin;$('pads').classList.add('off');A.finish();}
const rank=()=>{const a=X.a[0];return a.fin||1+X.a.filter(b=>b.i&&(b.fin||b.z<a.z)).length;};
/* ── أزرار اللمس: عصا التوجيه وزرّ القفز ── */
function pads(){let e=$('pads');if(e)return e;e=document.createElement('div');e.id='pads';e.className='pad';e.innerHTML='<div class="joy" id="joy"><i></i></div><button type="button" class="jp" id="jp" aria-label="اقفز"><svg viewBox="0 0 24 24"><path d="M12 20V5M5 11l7-7 7 7"/></svg></button>';document.body.append(e);document.body.classList.add('race');
  const j=$('joy'),n=j.firstChild;let id=null;const mv=ev=>{const r=j.getBoundingClientRect(),m=r.width/2;let x=(ev.clientX-r.left-m)/m*1.35,y=(ev.clientY-r.top-m)/m*1.35;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}K.x=l<.16?0:x;K.z=l<.16?0:y;n.style.transform=`translate(${x*m*.55}px,${y*m*.55}px)`;},up=ev=>{if(ev.pointerId!==id)return;id=null;K.x=K.z=0;n.style.transform='';};
  j.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();id=ev.pointerId;try{j.setPointerCapture(id);}catch(_){}mv(ev);});j.addEventListener('pointermove',ev=>ev.pointerId===id&&mv(ev));j.addEventListener('pointerup',up);j.addEventListener('pointercancel',up);
  const b=$('jp');b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();K.j=1;K.q=.14;b.classList.add('on');});['pointerup','pointercancel','pointerleave'].forEach(q=>b.addEventListener(q,()=>{K.j=0;b.classList.remove('on');}));
  const H={};const kb=(ev,d)=>{const k=ev.key;if(!/^(Arrow|[ wasdWASD]$)/.test(k)||(k===' '&&ev.target.closest('button,a')))return;if(X&&S&&S.run)ev.preventDefault();H[k.toLowerCase()]=d;const h=q=>H[q]?1:0;K.x=(h('arrowright')||h('d'))-(h('arrowleft')||h('a'));K.z=(h('arrowdown')||h('s'))-(h('arrowup')||h('w'));if(k===' '){K.j=d;if(d&&!ev.repeat)K.q=.14;}};addEventListener('keydown',ev=>kb(ev,1));addEventListener('keyup',ev=>kb(ev,0));return e;}
A.add({id:'race',name:'سباق الحواجز',unit:'نقطة',endWait:3200,about:'سابق خمسة منافسين، واقفز إلى البلاطة التي عليها الإجابة الصحيحة.',
  how:[['<circle cx="18" cy="18" r="13"/><circle cx="18" cy="18" r="5"/>','حرّك العصا لتركض'],['<path d="M18 30V7M8 16l10-10 10 10"/>','اقفز فوق الحواجز'],['<path d="M5 14h9v9H5zM22 14h9v9h-9zM7 28h22"/>','البلاطة الخاطئة تسقط']],
  bpm:()=>126,tune:[0,null,4,null,7,null,4,null,9,null,7,null,4,2,0,null,-3,null,0,null,2,null,4,null,7,null,4,null,2,null,null,null],
  extra:()=>`<p>وصلت في <b>المركز ${['الأول','الثاني','الثالث','الرابع','الخامس','السادس'][X.rank-1]}</b> من ٦</p>`,
  init(s){S=s;S.qs=A.questions(5,3);while(S.qs.length<5)S.qs.push({...S.qs[S.qs.length%Math.max(1,S.qs.length)]});if(!V)world();const L=V.L;L.P.forEach(p=>{p.dead=0;p.tm=0;p.y=0;p.dx=0;p.x=p.x0;p.g.visible=true;p.g.position.set(p.x,0,p.z);p.g.rotation.set(0,0,0);if(p.q!=null){p.good=0;p.top.material=p.m0;p.body.material=p.b0;p.no=S.qs[p.q].o.length<=p.i;if(p.no){p.dead=1;p.g.visible=false;}}});L.Q.forEach(q=>{q.st=0;q.wr=0;});
    X={t:0,st:'idle',sh:0,fn:0,falls:0,cx:0,cz:12,cy:7,q:-1,a:V.R.map((r,i)=>({i,m:r.m,x:(i?[-3.4,-1.7,1.7,3.4,4.6][i-1]:0),z:i>3?5:3.4,y:0,vx:0,vz:0,vy:0,on:null,st:0,inv:0,sp:i?5.35+i*.2:SP,lane:i?[-3.2,-1.5,1.6,3.3,-2.4][i-1]:.01,iq:.45+i*.1,wis:1,best:99,fin:0,done:0,ry:Math.PI}))};A.X=X;X.K=K;K.x=K.z=K.j=0;pads().classList.toggle('off',true);this.size();},
  size(){if(V){V.cam.fov=A.W<A.H?58:46;E3.fit(V.cam,0);}},
  begin(){X.st='play';$('pads').classList.remove('off');},input(){},
  step(dt){const L=V.L;X.t+=dt;L.P.forEach(p=>{p.dx=0;if(p.mv){const x=p.x0+Math.sin(X.t*p.sp+p.ph)*p.mv;p.dx=x-p.x;p.x=x;p.g.position.x=x;}if(p.tm>0&&!p.dead){p.tm-=dt;p.g.position.x=p.x+Math.sin(X.t*70)*.07;if(p.tm<=0){p.dead=1;p.vy=0;}}if(p.dead&&!p.no&&p.g.visible){p.vy-=22*dt;p.y+=p.vy*dt;p.g.position.y=p.y;p.g.rotation.x+=dt*.5;if(p.y<-12){p.g.visible=false;if(p.fall)p.back=1.6;}}if(p.back>0){p.back-=dt;if(p.back<=0){p.dead=0;p.tm=0;p.y=0;p.g.visible=true;p.g.position.set(p.x,0,p.z);p.g.rotation.x=0;}}});
    L.O.forEach(o=>{if(o.k==='spin'){o.a+=o.v*dt;o.g.rotation.y=o.a;}else if(o.k==='ham'){const w=o.ph+X.t*o.sp;o.a=Math.sin(w)*.95;o.w=Math.cos(w)*.95*o.sp;o.g.rotation.z=o.a;}});
    K.q=Math.max(0,(K.q||0)-dt);X.a.forEach(a=>{let I;if(!a.i&&!a.ai&&!X.auto)I={x:K.x,z:K.z,j:K.j&&K.q>0};else{I=brain(a,dt);if(!a.i&&X.auto){const g=L.Q[X.auto.g],p=g.pads[X.auto.i];if(a.on===p||p.dead||g.st>1)X.auto=null;}}if(X.st==='fin'&&!a.i)I=brain(Object.assign(a,{lane:0}),dt);move(a,I,dt);a.best=Math.min(a.best,a.on?a.z:a.best);
      for(const b of X.a)if(b.i>a.i){const dx=b.x-a.x,dz=b.z-a.z,h=Math.hypot(dx,dz);if(h<.8&&h>0&&Math.abs(a.y-b.y)<1){const q=(.8-h)/2/h;a.x-=dx*q;a.z-=dz*q;b.x+=dx*q;b.z+=dz*q;}}});
    const me=X.a[0],gi=L.Q.findIndex(q=>me.z<q.z+13&&me.z>q.zc-3.2&&q.st<2);if(gi!==X.q){X.q=gi;if(gi>=0){const g=L.Q[gi],Q=S.qs[gi];A.ask(Q,i=>{const p=g.pads[i];if(!p.dead&&g.st<2&&!g.wr||p.i===Q.a){X.auto={g:gi,i};me.pick=i;me.pg=g;me.think=0;}});}else if(X.st==='play')$('ask').hidden=true;}
    if(me.z<-24&&X.st==='play'&&!X.tp){X.tp=1;}const r=rank();if(r!==X.r){X.r=r;$('lives').hidden=false;$('lives').innerHTML='المركز '+ar(r);}},
  draw(dt){dt=dt||0;const {cam,s}=V,me=X.a[0];bend.value.set(0,0);if(!S.run)X.t+=dt*.6;if(X.st!=='play'&&!S.run&&X.fn)X.a.forEach(a=>{if(a.fin||1)move(a,brain(a,dt),dt);});
    X.a.forEach(a=>{const v=Math.hypot(a.vx,a.vz),w=a.fin&&a.done>1?Math.PI:v>.8?Math.atan2(a.vx,a.vz):a.ry;let d=w-a.ry;d=Math.atan2(Math.sin(d),Math.cos(d));a.ry+=d*Math.min(1,dt*11);a.m.position.set(a.x,a.y,a.z);a.m.rotation.y=a.ry;a.m.rotation.x=a.st>.1&&!a.on?Math.sin(X.t*9)*.5:0;a.m.visible=!(a.inv>0&&a.st<=0&&!a.fin&&Math.sin(X.t*40)>.4);a.m.act(a.fin&&a.done>1?'cheer':a.st>0?'oops':!a.on&&a.y>.05?'jump':v>.9?'run':X.st==='idle'?'cheer':'idle',X.t+a.i*.4,dt||.016);});
    V.ringM.position.set(me.x,(under(me,me.z)?0:-20)+.04,me.z);V.ringM.visible=X.st==='play';
    V.B.forEach((m,i)=>m.position.y+=Math.sin(X.t*.8+i)*.004);V.D.forEach((m,i)=>{m.rotation.z=Math.sin(X.t*.9+i)*.05;});V.hl.position.z=me.z;
    const idle=X.st==='idle',en=X.st==='fin',as=A.W/A.H,bk=as<.8?10.4:8.6,k=Math.min(1,dt*5+(dt?0:1)),gz=X.q>=0;X.sh=Math.max(0,X.sh-dt);
    const tx=idle?0:me.x*.62,ty=idle?3.3:en?4.2:gz?8.4:6.7,tz=idle?-6.6:en?Math.max(V.L.fin-15,me.z-9.5):me.z+bk;X.cx+=(tx-X.cx)*k;X.cy+=(ty-X.cy)*k;X.cz+=(tz-X.cz)*(Math.abs(tz-X.cz)>25?1:k);cam.position.set(X.cx+(A.RM?0:Math.sin(X.t*80)*X.sh*.25),X.cy,X.cz);cam.lookAt(idle?0:me.x*.72,idle?1.4:en?1.6:gz?-.6:.9,idle?3.5:en?me.z:me.z-(gz?4.4:4.8));cam.updateMatrixWorld();
    if(en&&!A.RM&&Math.random()<dt*4)A.burst(A.W*(.1+Math.random()*.8),A.H*(.08+Math.random()*.3),20,['#FFC53D','#FF7A2F','#86E0A6','#8CCBFF','#D3C0FF'],260);
    V.L.O.forEach(o=>{if(o.f)o.f.visible=o.g.visible=o.z<cam.position.z-4;});V.at(me.x*.4,0,me.z-4);E3.render(s,cam,S.run?dt:0);}
});})();
