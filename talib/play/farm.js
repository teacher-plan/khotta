// مزرعتي العُمانية: الطالب يزرع محاصيل الولايات، وكل إجابةٍ صحيحة تسقي نبتة، والزرع ينمو أيضاً وهو غائب
(()=>{const A=ARC,{T,bend,box,sph,cyl,cap}=E3,INK=A.INK,{c}=A;let S,X,V=null;
const GP=3.15,HOURS=8,WATER=.34; // ثلاث إجاباتٍ تكفي للحصاد، أو ثماني ساعات غياب
const CROP={date:{n:'نخيل نزوى',v:12,p:0},banana:{n:'موز صلالة',v:20,p:40},rose:{n:'ورد الجبل الأخضر',v:32,p:90},luban:{n:'لبان ظفار',v:50,p:160}},KEYS=Object.keys(CROP);
const OPEN=[4,3,5],PRICE={7:20,1:40,6:60,8:80,0:110,2:140};
const GOAL=[[2,'camel','الجمل'],[5,'house','بيت المزرعة'],[9,'fort','حصن المزرعة']];
const now=()=>Date.now()+(X&&X.skip||0);
/* ── النباتات: ساقٌ وأوراق، ثم الثمر قطعةٌ وحدها تظهر عند النضج ── */
const leaf=(l,w,b)=>{const g=new T.SphereGeometry(1,10,8);g.scale(w,l/2,.05);g.translate(0,l/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)+y*y*b+Math.abs(p.getX(i))*.25);}g.computeVertexNormals();return g;};
const PLANT={
  date:()=>{const L=[],F=[];let y=0;for(let i=0;i<5;i++){L.push([cyl(.2,.27,.34,10),i%2?'#B87A42':'#9A6233',[0,y+.17,0]]);y+=.3;}const lf=leaf(1.55,.2,.42);for(let i=0;i<10;i++)L.push([lf,i%2?'#27A567':'#46C986',[0,y,0],[.62+(i%2)*.42,i*.628,0]]);
    for(let i=0;i<5;i++){const a=i*1.257+.3;for(let k=0;k<7;k++)F.push([sph(.085,8,6),k%3?'#D9601A':'#F28A2E',[Math.sin(a)*(.4+(k%2)*.1),y-.12-k*.075,Math.cos(a)*(.4+(k%3)*.05)]]);}return [L,F];},
  banana:()=>{const L=[[cyl(.17,.27,1.25,12),'#8FCB5B',[0,.62,0]],[cyl(.2,.28,.5,12),'#76B548',[0,.25,0]]],F=[],lf=leaf(1.5,.34,.38);for(let i=0;i<7;i++)L.push([lf,i%2?'#3DBB55':'#63D66B',[0,1.18,0],[.45+(i%3)*.26,i*.898,0]]);
    const bn=new T.TorusGeometry(.2,.062,8,10,2.1);for(let r=0;r<3;r++)for(let i=0;i<6;i++)F.push([bn,i%2?'#FFD22E':'#FFC107',[Math.sin(i*1.047)*.1+.1,.98-r*.2,Math.cos(i*1.047)*.1+.4],[0,i*1.047,-1]]);return [L,F];},
  rose:()=>{const L=[[new T.IcosahedronGeometry(.62,2),'#2FA35B',[0,.55,0],null,[1.05,.9,1.05]],[new T.IcosahedronGeometry(.42,2),'#46BF72',[.42,.42,.28]],[new T.IcosahedronGeometry(.4,2),'#3BB267',[-.44,.4,.2]],[new T.IcosahedronGeometry(.4,2),'#2FA35B',[.05,.42,-.42]]],F=[];
    [[0,1.12,.12],[.42,.86,.42],[-.4,.9,.38],[.02,.72,.7],[-.72,.55,.42],[.76,.56,.44],[.4,1,-.2],[-.42,.98,-.2],[.38,.45,.74],[-.34,.45,.7]].forEach(([x,y,z],i)=>{const q=i%3?'#F4609A':'#FF8DB8',m=[x,y,z];F.push([sph(.15,12,8),q,m,null,[1,.8,1]]);for(let k=0;k<5;k++)F.push([sph(.085,8,6),i%3?'#FF8DB8':'#FFB3D0',[x+Math.sin(k*1.257)*.12,y+.02,z+Math.cos(k*1.257)*.12]]);F.push([sph(.05,6,5),'#FFE08A',[x,y+.11,z+.04]]);});return [L,F];},
  luban:()=>{const w='#C58F62',L=[[cyl(.13,.26,.7,10),w,[0,.35,0]]],F=[];[[.5,0],[-.5,2.1],[.55,4.2],[.3,1.1],[.35,3.2]].forEach(([t,a],i)=>{const s=Math.abs(t),x=Math.sin(a)*s,z=Math.cos(a)*s;L.push([cyl(.06,.11,.95,8),i%2?'#B47C50':w,[x*.62,1.02,z*.62],[Math.cos(a)*s,0,-Math.sin(a)*s]]);for(let k=0;k<5;k++)L.push([new T.IcosahedronGeometry(.2+.05*(k%2),1),k%2?'#6CC68A':'#4FAE72',[x*1.12+Math.sin(k*1.3)*.24,1.48+(k%3)*.13,z*1.12+Math.cos(k*1.3)*.24]]);});
    for(let i=0;i<12;i++){const a=i*2.4;F.push([sph(.09+.03*(i%2),10,8),i%3?'#FFD98A':'#FFF0BF',[Math.sin(a)*(.24+i*.024),.42+i*.085,Math.cos(a)*(.24+i*.024)],null,[1,1.35,1]]);}return [L,F];}};
const goldKit=L=>L.map(q=>[q[0],'#FFC21A',...q.slice(2)]);
function world(){const st=E3.stage(),s=st.s,cam=new T.PerspectiveCamera(32,1,.1,400);s.fog=new T.Fog('#CFEFFF',60,150);E3.sky('#4DB2FF','#CDEFFF');
  const add=(m,x,y,z,r,q)=>{m.position.set(x,y,z);if(r)m.rotation.y=r;if(q)m.scale.setScalar(q);s.add(m);return m;};
  // جزيرة المزرعة كلعبةٍ على الطاولة: رملٌ ثم عشب
  const sea=new T.Mesh(new T.CircleGeometry(160,48),E3.toon({color:'#3FB4F2',roughness:.18}));sea.rotation.x=-Math.PI/2;sea.position.y=-1.5;sea.receiveShadow=true;s.add(sea);
  s.add(E3.mesh([[box(19,1.5,25,.7),'#F2C879',[0,-1.05,-1.5]],[box(16.6,.8,22.6,.36),'#4FB848',[0,-.38,-1.5]]],0,false));s.add(E3.mesh([[box(11,.2,11,.09),'#EFCF93',[0,-.02,0]]],0,false));
  const tuft=E3.mesh([[new T.ConeGeometry(.09,.4,5),'#7ADB5E',[-.12,.2,0],[0,0,.3]],[new T.ConeGeometry(.09,.5,5),'#63C94F',[0,.25,0]],[new T.ConeGeometry(.09,.38,5),'#7ADB5E',[.12,.19,0],[0,0,-.3]]],0),flw=['#FFFFFF','#FFD22E','#FF8DB8'].map(q=>E3.mesh([[cyl(.025,.025,.3,5),'#3A9A45',[0,.15,0]],...[0,1,2,3,4].map(i=>[sph(.075,6,5),q,[Math.sin(i*1.257)*.1,.32,Math.cos(i*1.257)*.1]]),[sph(.06,6,5),'#F28A2E',[0,.34,0]]],0));for(let i=0;i<46;i++){const a=i*2.399,q=7+((i*37)%50)/50*4.2,x=Math.sin(a)*q*.82,z=Math.cos(a)*q-1.5;if(Math.abs(x)>7.7||Math.abs(z+1.5)>10.8||(Math.abs(x)<6.8&&Math.abs(z)<6.8))continue;const m=(i%3?tuft:flw[i%9/3|0]).clone();m.position.set(x,0,z);m.scale.setScalar(1+i%3*.3);s.add(m);}
  s.add(E3.hills(88,20,24));
  // الأحواض
  const soil=E3.mesh([[box(2.7,.5,2.7,.2),'#C98B4E',[0,.05,0]],[box(2.36,.36,2.36,.14),'#7A4A2A',[0,.18,0]],...[-.72,-.24,.24,.72].map(z=>[cap(.13,1.72),'#8D5834',[0,.36,z],[0,0,1.571]])],0),lock=E3.mesh([[box(2.7,.34,2.7,.16),'#A7DB7E',[0,-.02,0]],[box(2.2,.3,2.2,.14),'#8CCB66',[0,.03,0]]],0);
  const plots=Array.from({length:9},(_,i)=>{const x=(i%3-1)*GP,z=(Math.floor(i/3)-1)*GP,a=add(soil.clone(),x,0,z),b=add(lock.clone(),x,0,z);return {x,z,a,b};});
  // الفلج يحيط بالمزرعة
  const W='#4CC3FF',B='#E9CFA0';[[0,-6,13,1.1],[0,6,13,1.1],[-6,0,1.1,11],[6,0,1.1,11]].forEach(([x,z,w,d])=>{s.add(E3.mesh([[box(w,.34,d,.1),B,[x,.06,z]]],0));});
  const wm=E3.toon({color:W,roughness:.12});[[0,-6,12.5,.6],[0,6,12.5,.6],[-6,0,.6,12.2],[6,0,.6,12.2]].forEach(([x,z,w,d])=>{const m=new T.Mesh(box(w,.1,d,0),wm);m.position.set(x,.235,z);m.receiveShadow=true;s.add(m);});
  const spark=E3.mesh([[box(.34,.02,.07,0),'#FFFFFF']],0,false),fl=Array.from({length:14},()=>{const m=spark.clone();s.add(m);return m;});
  // ما حولها
  [['palm',-7.4,-8.6,1,1],['palm',7.6,-7.6,3,1.1],['palm',-7.3,3.4,2,.9],['palm',7.4,4.6,5,.95],['palm',-3.2,-11,4,.9],['bush',7.1,-2,0,1],['bush',-7.2,-2.6,2,1],['bush',4.6,7.7,1,1],['rock',-7.2,7.3,1,.8],['bush',-3.4,7.9,3,.8]].forEach(([k,x,z,r,q])=>add(E3.make(k),x,0,z,r,q));
  const fence=E3.mesh([[box(.22,1,.22,.08),'#FFFFFF',[-.9,.5,0]],[box(1.9,.18,.12,.05),'#FFFFFF',[0,.72,0]],[box(1.9,.18,.12,.05),'#FFFFFF',[0,.38,0]]],0);for(let i=0;i<8;i++)if(i!==3&&i!==4)add(fence.clone(),(i-3.5)*1.9,0,9.2);for(let i=0;i<10;i++)[-1,1].forEach(d=>add(fence.clone(),d*8,0,8.3-i*1.9,1.571));
  const prize={camel:add(E3.make('camel'),7,0,1.4,-2.2,.62),house:add(E3.make('house'),-4.9,0,-9.4,.3,.95),fort:add(E3.make('fort'),2.6,0,-10,-.12,.72)};
  const cl=Array.from({length:7},(_,i)=>{const m=E3.make('cloud');m.castShadow=false;return add(m,(i-3)*9,11+i%3*2.4,-34-i%2*8,0,1.3);});
  // عيّنات النبات، وصورها لبطاقات البذور
  const P={},ic={},sc=new T.Scene(),ca=new T.PerspectiveCamera(30,1,.1,50);sc.environment=s.environment;sc.environmentIntensity=.35;const l=new T.DirectionalLight('#FFF3D6',2.6),hh=new T.HemisphereLight('#FFFFFF','#E9C48C',1.4);l.position.set(3,6,5);sc.add(l,hh);
  E3.R.setPixelRatio(1);E3.R.setSize(220,220,false);KEYS.forEach(k=>{const [a,f]=PLANT[k](),m=E3.mesh(a,0),fr=E3.mesh(f,0),go=E3.mesh(goldKit(f),0);P[k]={m,fr,go};const g=new T.Group();g.add(m.clone(),fr.clone());sc.add(g);const hi=k==='rose'?.62:k==='luban'?.98:1.15;ca.position.set(0,hi+1.5,k==='rose'?4.3:6.5);ca.lookAt(0,hi-.05,0);E3.R.render(sc,ca);ic[k]=E3.R.domElement.toDataURL('image/png');sc.remove(g);});
  const me=E3.hero(A.buddy());me.scale.setScalar(1.05);s.add(me);const can=E3.mesh([[cyl(.24,.28,.4,16),'#2F8FEA',[0,0,0]],[cyl(.05,.08,.5,10),'#2F8FEA',[0,.08,.4],[1,0,0]],[cyl(.13,.06,.1,12),'#FFC53D',[0,.24,.64],[1,0,0]],[new T.TorusGeometry(.2,.04,8,16,3.3),'#FFC53D',[0,.16,-.05],[0,1.571,0]]],0);s.add(can);
  const dg=sph(.075,8,6),dm=E3.toon({color:'#5CCBFF',roughness:.08}),dr=Array.from({length:26},()=>{const m=new T.Mesh(dg,dm);m.visible=false;s.add(m);return m;});
  const sel=new T.Mesh(new T.TorusGeometry(1.75,.09,8,40),E3.flat({color:'#FFFFFF'}));sel.rotation.x=-Math.PI/2;s.add(sel);
  A.cam=cam;return V={...st,cam,plots,P,ic,me,can,dr,fl,prize,cl,sel};}
/* ── الحفظ ── */
const save=()=>{S.score=X.harv;ls.set('talib_farm',JSON.stringify({c:S.coins,o:X.open,u:X.un,h:X.harv,p:X.p.map(q=>q&&{k:q.k,g:+q.g.toFixed(3),t:q.t,s:q.s,m:q.m})}));};
const grown=q=>Math.min(1,q.g+Math.max(0,now()-q.t)/36e5/HOURS);
const settle=q=>{q.g=grown(q);q.t=now();};
function show(i){const q=X.p[i],o=V.plots[i],op=X.open.includes(i);o.a.visible=op;o.b.visible=!op;if(o.g){V.s.remove(o.g);o.g=null;}if(q){const P=V.P[q.k],g=o.g=new T.Group();g.add(P.m.clone());o.f=(q.m?P.fr:P.go).clone();g.add(o.f);g.position.set(o.x,.34,o.z);V.s.add(g);o.k=o.k||.01;o.fk=0;}else o.k=.01;}
const next=()=>GOAL.find(g=>g[0]>X.harv);
function goals(first){GOAL.forEach(([n,k])=>{const on=X.harv>=n,m=V.prize[k];if(on&&!m.visible&&!first){m.userData.pop=.01;A.snd('win');}m.visible=on;});const g=next(),b=g?(GOAL[GOAL.indexOf(g)-1]||[0])[0]:0;S.done=g?X.harv-b:1;S.total=g?g[0]-b:1;A.prog();}
const say=(t,k,ms)=>A.tip(t,k,ms||2600);
function question(){if(!X.qs.length)X.qs=A.shuf(A.questions(24,4));return X.qs.shift();}
/* ── اختيار البذرة ── */
function seeds(i){X.st='seed';X.sel=i;A.tip('');const e=X.el;e.hidden=false;e.innerHTML='<b>ماذا تزرع؟</b><div>'+KEYS.map(k=>{const q=CROP[k],u=X.un.includes(k);return `<button type="button" data-k="${k}" class="${u?'':'lk'}${!u&&S.coins<q.p?' no':''}"><img src="${V.ic[k]}" alt="">${q.n}<small>${u?'الحصاد '+ar(q.v):'افتحه بـ '+ar(q.p)}</small></button>`;}).join('')+'</div>';
  e.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k,q=CROP[k];if(!X.un.includes(k)){if(S.coins<q.p){A.snd('no');b.classList.remove('sk');void b.offsetWidth;b.classList.add('sk');return;}S.coins-=q.p;A.coins();X.un.push(k);A.snd('win');}
    e.hidden=true;X.st='idle';X.p[i]={k,g:.06,t:now(),s:0,m:0};V.plots[i].k=.01;show(i);save();A.snd('drop');dust(i,'#8D5834');say('المس النبتة لتسقيها بإجابتك');});}
function dust(i,col){const o=V.plots[i],q=E3.proj(V.cam,o.x,.6,o.z);A.burst(q.x,q.y,16,[col,'#6FCB55','#FFC53D'],190);}
function water(i){const Q=question();X.st='go';X.sel=i;X.Q=Q;A.tip('');setTimeout(()=>{if(X.st!=='go')return;X.st='ask';A.ask(Q,k=>pick(k),1);},520);}
function pick(k){if(X.st!=='ask')return;const Q=X.Q,i=X.sel,q=X.p[i],ok=k===Q.a,o=V.plots[i];X.st='mark';X.ok=ok;A.mark(Q,k);if(!Q.again){S.first++;if(ok)S.right++;}
  if(ok){A.snd('ok');setTimeout(()=>{$('ask').hidden=true;X.st='water';X.wt=0;for(let n=0;n<7;n++)A.tone(900+Math.random()*700,n*.09,.07,.05,'sine');},620);
    setTimeout(()=>{settle(q);q.g=Math.min(1,q.g+WATER);q.s++;o.bump=1;save();const p=E3.proj(V.cam,o.x,2.2,o.z);A.burst(p.x,p.y,18,['#5CCBFF','#fff','#8CF0A8'],230);A.snd('perfect',q.s);const rp=q.g>=1;A.pop(rp?'نضج!':'نمت!',p.x,p.y-30);X.st='idle';X.sel=-1;say(rp?'المس النبتة لتحصدها':q.s===1?'إجابتان وتنضج، أو تنمو وحدها وأنت غائب':'بقي القليل','',2600);},1650);}
  else{A.snd('no');q.m=1;const p=A.shuf(Q.o);X.qs.splice(3,0,{...Q,o:Q.tf?Q.o:p,a:Q.tf?Q.a:p.indexOf(Q.o[Q.a]),again:1});show(i);setTimeout(()=>{$('ask').hidden=true;X.st='idle';X.sel=-1;save();say('لا بأس، نبتتك بخير. الصحيح: '+A.f(Q.o[Q.a]),'n',3200);},2100);}}
function harvest(i){const q=X.p[i],o=V.plots[i],gd=!q.m&&q.s>=2,v=CROP[q.k].v*(gd?2:1),p=E3.proj(V.cam,o.x,1.9,o.z);S.coins+=v;A.coins();X.harv++;X.p[i]=null;A.snd('coin',6);A.snd('perfect',3);A.burst(p.x,p.y,34,q.k==='rose'?['#FF8DB8','#F4609A','#FFE08A']:['#FFC53D','#FF7A2F','#fff'],330);A.pop((gd?'ذهبي! +':'+')+v,p.x,p.y-20);show(i);X.cheer=1.4;const g=next();goals();save();
  const hit=GOAL.find(z=>z[0]===X.harv);say(hit?'وصل '+hit[2]+' إلى مزرعتك!':g?`${g[0]-X.harv===1?'بقي حصاد واحد':g[0]-X.harv===2?'بقي حصادان':'بقي '+ar(g[0]-X.harv)+' محاصيل'} ليصل ${g[2]}`:'مزرعتك من أجمل المزارع!',hit?'y':'',3000);}
function buy(i){const p=PRICE[i];if(S.coins<p){A.snd('no');say(`هذا الحوض بـ ${ar(p)} عملة. احصد أكثر لتفتحه`);return;}S.coins-=p;A.coins();X.open.push(i);show(i);A.snd('win');dust(i,'#C98B4E');save();say('حوض جديد! المسه لتزرع');}
/* ── علامات فوق الأحواض ── */
function badge(x,y,k,t,b){const r=k==='lock'?22:23;y+=Math.sin(X.t*3+x)*2.5;c.save();c.translate(x,y);if(b)c.scale(1+Math.sin(X.t*6)*.07,1+Math.sin(X.t*6)*.07);c.fillStyle=k==='ripe'?'#FFC53D':k==='drop'?'#fff':k==='add'?'#fff':'#12315C';c.strokeStyle=INK;c.lineWidth=3;c.beginPath();if(k==='lock')c.roundRect(-32,-16,64,32,16);else c.arc(0,0,r,0,7);c.fill();c.stroke();
  if(k==='drop'){c.fillStyle='#2F9BEA';c.beginPath();c.moveTo(0,-13);c.bezierCurveTo(5,-5,10,0,10,5);c.arc(0,5,10,0,Math.PI);c.bezierCurveTo(-10,0,-5,-5,0,-13);c.fill();c.strokeStyle='#2EB872';c.lineWidth=5;c.beginPath();c.arc(0,0,r,-1.571,-1.571+6.283*t);c.stroke();}
  else if(k==='add'){c.strokeStyle='#2EA35F';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-9,0);c.lineTo(9,0);c.moveTo(0,-9);c.lineTo(0,9);c.stroke();}
  else if(k==='ripe'){c.fillStyle=INK;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?6:13;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.fill();}
  else{c.fillStyle='#FFC53D';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?4.5:9;c.lineTo(17+Math.cos(a)*q,Math.sin(a)*q);}c.fill();c.fillStyle='#fff';c.font='800 18px "Baloo Bhaijaan 2"';c.textAlign='center';c.textBaseline='middle';c.fillText(ar(t),-9,2);}
  c.restore();}
A.add({id:'farm',free:1,name:'مزرعتي العُمانية',unit:'حصاداً',about:'ازرع محاصيل ولايات عُمان، واسقها بإجاباتك، وكبّر مزرعتك.',
  how:[['<path d="M18 32V16M18 18c-8 0-11-4-11-10 8 0 11 4 11 10zM18 22c7 0 10-3 10-9-7 0-10 3-10 9z"/>','اختر بذرة وازرعها'],['<path d="M18 4c6 8 10 12 10 18a10 10 0 0 1-20 0c0-6 4-10 10-18z"/>','أجب لتسقيها'],['<path d="M6 16h24l-3 14H9zM12 16l3-9M24 16l-3-9"/>','احصد وافتح الجديد']],
  bpm:()=>84,tune:[7,null,null,4,5,null,2,null,0,null,2,4,5,null,null,null,9,null,7,null,5,4,2,null,4,null,2,0,-5,null,null,null],
  init(s){S=s;if(!V)world();const d=ls.j('talib_farm',{});X={t:0,st:'idle',sel:-1,p:Array.from({length:9},(_,i)=>(d.p||[])[i]||null),open:d.o||OPEN.slice(),un:d.u||['date'],harv:d.h||0,skip:X?X.skip:0,qs:[],cx:0,cz:0,ds:1,cheer:0,el:null};A.X=X;S.coins=d.c||0;S.score=X.harv;
    let e=$('seed');if(!e){e=document.createElement('div');e.id='seed';document.body.append(e);}e.hidden=true;X.el=e;V.me.position.set(0,.02,7.3);V.plots.forEach((_,i)=>show(i));goals(1);this.size();},
  size(){if(V)E3.fit(V.cam,.02);},
  begin(){const r=X.p.filter(q=>q&&grown(q)>=1).length,n=X.p.filter(Boolean).length;say(r?'نضج محصولك وأنت غائب! المسه لتحصده':n?'أهلاً بعودتك. المس نبتة لتسقيها':'المس حوضاً لتزرع أول بذرة',r?'y':'',4200);},
  day(){X.skip+=24*36e5;V.plots.forEach(o=>o.bump=1);A.snd('win');say('مرّ يوم كامل، ونضج زرعك!','y');},
  input(k,x,y){if(k!=='tap')return;if(X.st==='seed'){X.el.hidden=true;X.st='idle';X.sel=-1;return;}if(X.st!=='idle')return;let b=-1,bd=1e9;V.plots.forEach((o,i)=>{const q=E3.proj(V.cam,o.x,.5,o.z),d=Math.hypot(q.x-x,(q.y-y)*1.1);if(d<bd){bd=d;b=i;}});if(bd>A.W*.17+10)return;
    if(!X.open.includes(b))return buy(b);X.sel=b;const q=X.p[b];if(!q)return seeds(b);if(grown(q)>=1){X.sel=-1;return harvest(b);}water(b);},
  step(){},
  draw(dt){dt=dt||0;X.t+=dt;const {cam,me,s,can}=V,foc=X.st==='go'||X.st==='ask'||X.st==='mark'||X.st==='water',o=V.plots[Math.max(0,X.sel)],k=Math.min(1,dt*4+(dt?0:1));bend.value.set(0,0);
    X.cx+=((foc?o.x:0)-X.cx)*k;X.cz+=((foc?o.z:.2)-X.cz)*k;const as=A.W/A.H,full=Math.max(24,15.4/as);X.ds+=((foc?(as<.8?18:12):full)-X.ds)*(X.ds===1?1:k);
    cam.position.set(X.cx,X.ds*.66,X.cz+X.ds*.76);cam.lookAt(X.cx,foc?.9:0,X.cz-(foc?.2:1.6));cam.updateMatrixWorld();
    // البطل: يمشي إلى الحوض ويسقي
    const tx=foc?o.x-1.35:0,tz=foc?o.z+1.35:7.3,dx=tx-me.position.x,dz=tz-me.position.z,D=Math.hypot(dx,dz),mv=D>.08;if(mv&&dt){const v=Math.min(D,9*dt);me.position.x+=dx/D*v;me.position.z+=dz/D*v;}X.cheer=Math.max(0,X.cheer-dt);
    const ry=mv?Math.atan2(dx,dz):foc?(X.st==='water'?2.3:.75):0;let dr=ry-me.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));me.rotation.y+=dr*Math.min(1,dt*10+(dt?0:1));me.act(mv?'run':X.st==='ask'?'think':X.st==='mark'?(X.ok?'cheer':'oops'):X.cheer?'cheer':'idle',X.t,dt||.016);
    const w=X.st==='water';can.visible=w;if(w){X.wt+=dt;can.position.set(o.x-.95,2.15+Math.sin(X.t*9)*.05,o.z+.85);can.rotation.set(0,2.3,0);can.rotateX(.55);}
    V.dr.forEach((m,i)=>{const a=w?((X.wt*1.7+i/26)%1):0;m.visible=w&&X.wt>.12&&X.wt*1.7>i/26;if(m.visible)m.position.set(o.x-.5+a*.5+Math.sin(i*9)*.3,2.1-a*a*1.8,o.z+.45-a*.4+Math.cos(i*7)*.3);});
    V.sel.visible=X.sel>=0&&!foc;if(X.sel>=0)V.sel.position.set(o.x,.42+Math.sin(X.t*5)*.05,o.z);
    V.fl.forEach((m,i)=>{const L=48,a=(X.t*1.3+i*L/14)%L;let x,z,r=0;if(a<12){x=-6+a;z=-6;}else if(a<24){x=6;z=-6+a-12;r=1.571;}else if(a<36){x=6-(a-24);z=6;}else{x=-6;z=6-(a-36);r=1.571;}m.position.set(x,.3,z);m.rotation.y=r;});
    V.cl.forEach((m,i)=>m.position.x+=dt*(.25+i*.03)*(m.position.x>32?-240:1));Object.values(V.prize).forEach(m=>{const q=m.userData;q.b=q.b||m.scale.x;if(q.pop){q.pop=Math.min(1,q.pop+dt*1.6);const e=q.pop;m.scale.setScalar(q.b*(1-Math.pow(1-e,3))*(1+Math.sin(e*3.14)*.25));}});
    V.plots.forEach((o,i)=>{const q=X.p[i];if(q){const g=grown(q),t=.36+.72*g;o.k+=(t-o.k)*Math.min(1,dt*5);o.bump=Math.max(0,(o.bump||0)-dt*1.4);const b=o.bump||0;o.g.scale.set(o.k*(1+Math.sin(b*12)*b*.16),o.k*(1-Math.sin(b*12)*b*.2),o.k*(1+Math.sin(b*12)*b*.16));o.g.rotation.z=Math.sin(X.t*1.6+i)*.025;o.fk+=((g>=1?1:0)-o.fk)*Math.min(1,dt*6);o.f.visible=o.fk>.03;o.f.scale.setScalar(Math.max(.01,.6+.4*o.fk));
        if(X.st==='idle'&&S.run){const p=E3.proj(cam,o.x,.6+o.k*(q.k==='rose'?1.35:2.3),o.z);badge(p.x,p.y-14,g>=1?'ripe':'drop',g,g>=1);}}
      else if(X.st==='idle'&&S.run){const p=E3.proj(cam,o.x,.4,o.z+(X.open.includes(i)?0:.75));X.open.includes(i)?badge(p.x,p.y,'add',0,!X.harv):badge(p.x,p.y,'lock',PRICE[i]);}});
    V.at(X.cx*.6,0,X.cz*.6);E3.render(s,cam,S.run?dt:0);}
});})();
