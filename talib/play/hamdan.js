// سوبر حمدان: قفزٌ ومغامرة في ولايات عُمان، تُلعب والهاتف بالعرض. الرسوم والمراحل والصوت من تصميمنا بالكامل.
(()=>{const A=ARC,{T,box,sph,cyl,cap,mesh,arch,make}=E3,INK=A.INK,{ramp}=A,PI=Math.PI;let S,X,V=null,L=STAGES.ibra,H,B;
const HW=.32,rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647;})(),pick=a=>a[Math.floor(rnd()*a.length)];
const MUD=['#E3B985','#D9AC76','#EBC797','#CF9F6A'],WOOD='#8A5530',WD='#6B3E22',DK='#4A2C1C';
/* ── المباني: طين المنزفة ونوافذها المقوّسة وأخشابها البارزة ── */
// ما خلف الطريق أفتح وأبرد لوناً، فيبرز البطل ومنصّاته
const far=(a,k,to)=>{const t=new T.Color(to||'#BFD9EE');return a.map(q=>{q=q.slice();q[1]='#'+new T.Color(q[1]).lerp(t,k).getHexString();return q;});};
function house(x,y,z,w,fl,o){const P=[],c=o.c||pick(MUD),d=2.6,fh=2.5;P.push([box(w,fl*fh,d,0),c,[x,y+fl*fh/2,z]]);
  for(let f=0;f<fl;f++){const n=Math.max(1,Math.floor(w/1.5));for(let i=0;i<n;i++){const wx=x-w/2+w/n*(i+.5),wy=y+f*fh+.95,zf=z+d/2;if(!f&&i===(n>>1)){P.push([box(1.02,1.75,.12,0),'#C48F5B',[wx,y+.87,zf]],...arch(.74,1.25,wx,y,zf+.05,WOOD),[box(.05,1.5,.04,0),DK,[wx,y+.75,zf+.1]],...[.4,.8,1.2].map(q=>[box(.62,.05,.04,0),'#C99A3B',[wx,y+q,zf+.1]]));continue;}
      P.push(...arch(.56,.62,wx,wy,zf,'#C48F5B'),...arch(.42,.55,wx,wy+.05,zf+.02,DK));if(rnd()<.55)P.push([box(.04,.72,.03,0),WOOD,[wx,wy+.42,zf+.07]],[box(.42,.04,.03,0),WOOD,[wx,wy+.35,zf+.07]]);}
    for(let i=0;i<w*1.6;i++)P.push([cyl(.06,.06,.34,6),WD,[x-w/2+.3+i/1.6,y+(f+1)*fh-.2,z+d/2+.1],[1.571,0,0]]);
    for(let i=0;i<4;i++)P.push([box(.4+rnd()*.4,.13,.05,0),rnd()<.5?'#CFA069':'#F2D3A6',[x+(rnd()-.5)*(w-.9),y+f*fh+.4+rnd()*1.8,z+d/2+.005]]);}
  const top=y+fl*fh;if(o.ruin){let q=0;for(let i=0;i<w/.7;i++){q=Math.max(0,Math.min(1.6,q+(rnd()-.45)*1.1));P.push([box(.72,.3+q,d*.4,0),c,[x-w/2+.35+i*.7,top+(.3+q)/2,z-.2]]);}}
  else for(let i=0;i<w/.62;i++)P.push([box(.36,.42,.3,.05),c,[x-w/2+.3+i*.62,top+.2,z+d/2-.16]]);
  return P;}
function tower(x,y,z,r,h){const P=[[cyl(r*.86,r,h,22),MUD[2],[x,y+h/2,z]],[cyl(r*.98,r*.94,.36,22),MUD[1],[x,y+h-.1,z]]];for(let i=0;i<11;i++){const a=i*6.283/11;P.push([box(r*.32,.5,.24,.04),MUD[2],[x+Math.sin(a)*r*.88,y+h+.3,z+Math.cos(a)*r*.88],[0,a,0]]);}
  [[-.35,.78],[.3,.78],[0,.45],[-.45,.25]].forEach(([a,q])=>P.push([box(.2,.62,.16,0),DK,[x+Math.sin(a)*r*.9,y+h*q,z+Math.cos(a)*r*(.98-q*.1)],[0,a,0]]));return P;}
// بيتٌ من بيوت الله على سفح الجبل: خلفية المشهد الأخير، بلا لعبٍ عليه
function mosque(x,y,z){const w='#FBF3E2';return [[box(6,2.6,3.4,0),w,[x,y+1.3,z]],[box(6.3,.24,3.7,0),'#E9DABD',[x,y+2.66,z]],...Array.from({length:11},(_,i)=>[box(.3,.4,.2,.05),w,[x-2.9+i*.58,y+2.95,z+1.7]]),...[-1.9,0,1.9].flatMap(d=>[...arch(1.15,1.05,x+d,y,z+1.7,'#E2CDA3'),...arch(.85,.95,x+d,y,z+1.74,d?'#8A6A48':WOOD)]),[cyl(.62,.7,.7,16),w,[x+2,y+3.1,z-.4]],[new T.SphereGeometry(.62,18,10,0,6.3,0,1.57),w,[x+2,y+3.45,z-.4],null,[1,1.25,1]],[box(3,.22,2,0),'#D9BE8E',[x-1,y-.1,z+3]]];}
function stall(x,y,z,k){const P=[],c=[['#E5484D','#FFF6E6'],['#6A45CC','#FFE29B'],['#14804F','#FFF6E6']][k%3];for(const q of[-1.35,1.35])for(const r of[-.75,.75])P.push([cyl(.07,.07,2.3+(r<0?.3:0),8),WD,[x+q,y+1.15,z+r]]);
  P.push([box(2.9,.9,1,.05),'#B9773A',[x,y+.45,z-.15]],[box(3.05,.12,1.2,.03),'#D99A55',[x,y+.95,z-.15]]);for(let i=0;i<5;i++)P.push([box(.42,.44,.05,.02),c[i%2],[x-1.16+i*.58,y+.68,z+.47]]);
  if(k%3===0)for(let i=0;i<4;i++)P.push([cyl(.3,.22,.26,12),'#E0B26A',[x-1.05+i*.7,y+1.14,z-.05]],[sph(.25,10,8),['#8A2F1D','#F2B33D','#6FA23A','#C2500F'][i],[x-1.05+i*.7,y+1.24,z-.05],null,[1,.55,1]]);
  if(k%3===1)for(let i=0;i<7;i++)P.push([cyl(.13,.13,.95,10),['#E5484D','#FFC53D','#1F9090','#F0769A','#2F6FC4','#7A4FC2','#48C486'][i],[x-1.05+i*.35,y+1.14,z-.15],[1.571,0,0]]);
  if(k%3===2)for(let i=0;i<4;i++)P.push([cyl(.2,.24,.4,12),'#C9693B',[x-1.05+i*.7,y+1.2,z-.1]],[sph(.24,12,8),'#D67B49',[x-1.05+i*.7,y+1.3,z-.1]],[cyl(.12,.1,.2,10),'#C9693B',[x-1.05+i*.7,y+1.56,z-.1]]);
  return P;}
/* ── الكائنات ── */
const sn=k=>['#FFFFFF','#F5EBD8'][k%2];
function scorp(){const g=new T.Group(),c='#8E3B2E',d='#B5523F';g.b=mesh([[sph(.4,16,12),c,[0,.34,0],null,[1.15,.72,.95]],[sph(.27,14,10),d,[.42,.36,0],null,[1,.8,1.1]],...[-1,1].flatMap(q=>[[cap(.07,.3),c,[.62,.3,q*.32],[0,q*-.5,1.57]],[sph(.17,10,8),d,[.88,.32,q*.36],null,[1.2,.75,.8]],...[-.3,0,.28].map(x=>[cap(.045,.26),DK,[x,.16,q*.42],[q*.7,0,0]])])],.03);
  const t=[];for(let i=0;i<5;i++){const a=2.7-i*.58;t.push([sph(.17-i*.014,12,8),i%2?d:c,[-.32+Math.cos(a)*.42,.62+Math.sin(a)*.5+i*.05,0]]);}t.push([new T.ConeGeometry(.09,.28,8),INK,[.18,.98,0],[0,0,-2.1]]);g.tl=mesh(t,.03);
  g.e=mesh([...[-1,1].flatMap(q=>[[sph(.12,12,10),'#FFFFFF',[.56,.54,q*.15]],[sph(.06,8,6),'#1A1420',[.655,.54,q*.16]],[box(.05,.05,.2,0),DK,[.6,.67,q*.15],[q*-.35,0,-.1]]])],0,false);g.add(g.b,g.tl,g.e);return g;}
function wasp(){const g=new T.Group();g.add(mesh([[sph(.36,16,12),'#FFC53D',[0,0,0],null,[1.2,.9,.95]],...[-.22,.06].map(x=>[new T.CylinderGeometry(x<0?.29:.355,x<0?.29:.355,.12,18),INK,[x,0,0],[0,0,1.571],[1,.93,1]]),[sph(.25,14,10),'#FFC53D',[.42,.08,0]],[new T.ConeGeometry(.08,.25,8),INK,[-.52,0,0],[0,0,1.571]]],.03));
  g.add(mesh([-1,1].flatMap(q=>[[sph(.1,10,8),'#FFFFFF',[.57,.15,q*.13]],[sph(.05,8,6),'#1A1420',[.65,.15,q*.14]],[box(.05,.05,.18,0),INK,[.6,.27,q*.13],[q*-.35,0,-.1]]]),0,false));
  const w=E3.flat({color:'#FFFFFF',transparent:true,opacity:.75,side:T.DoubleSide});g.w=[-1,1].map(q=>{const m=new T.Mesh(new T.CircleGeometry(.3,16),w);m.scale.set(.7,1.2,1);m.geometry.translate&&(m.position.set(-.02,.32,q*.12));m.q=q;g.add(m);return m;});return g;}
function horse(){const g=new T.Group(),c='#7A4527',m='#2A1A14',b=new T.Group();g.add(b);b.add(mesh([[cap(.46,1.05),c,[0,1.5,0],[0,0,1.571]],[cap(.27,.8),c,[.95,2.05,0],[0,0,-.6]],[cap(.2,.42),c,[1.45,2.5,0],[0,0,1.15]],[sph(.14,10,8),'#4A2A1A',[1.72,2.36,0]],...[-1,1].flatMap(q=>[[new T.ConeGeometry(.08,.24,6),c,[1.2,2.84,q*.11]],[sph(.045,8,6),'#120C0A',[1.42,2.6,q*.18]]]),...Array.from({length:6},(_,i)=>[sph(.15,8,6),m,[1.16-i*.13,2.72-i*.17,0],null,[1,1.2,.6]]),
    [box(.95,.13,1.06,.05),'#E5484D',[-.05,1.93,0]],[box(1,.6,.07,.03),'#E5484D',[-.05,1.62,.5]],[box(1.02,.1,.09,.02),'#FFC53D',[-.05,1.36,.5]],...[-.4,-.15,.1,.32].map(x=>[sph(.06,8,6),'#FFC53D',[x,1.26,.52]]),[box(.5,.16,.55,.07),WD,[-.05,2.04,0]],[cyl(.025,.025,.9,6),'#FFC53D',[1.05,2.2,.24],[0,0,-1.1]]],.03));
  const tl=mesh([[cap(.13,.75),m,[-.28,-.38,0],[0,0,-.45]]],.03);tl.position.set(-.85,1.75,0);b.add(tl);const lg=[[.55,.22],[.55,-.22],[-.55,.22],[-.55,-.22]].map(([x,z])=>{const q=new T.Group();q.position.set(x,1.3,z);q.add(mesh([[cyl(.16,.1,.75,10),c,[0,-.35,0]],[cyl(.09,.09,.5,10),'#F3E5D2',[0,-.92,0]],[cyl(.12,.14,.16,10),INK,[0,-1.2,0]]],.03));b.add(q);return q;});
  g.act=(t,run)=>{const w=run?13:2;b.position.y=run?Math.abs(Math.sin(t*w))*.18:0;b.rotation.z=run?Math.sin(t*w)*.06:0;tl.rotation.z=-(run?.7:.1)+Math.sin(t*3)*.12;lg.forEach((l,i)=>l.rotation.z=run?Math.sin(t*w+(i>1?1.9:0)+(i%2)*.5)*.85:0);};return g;}
/* ── بناء المرحلة ── */
const N=()=>L.end+2;
function build(){H=Array(N()).fill(null);L.ground.forEach(([a,b,h])=>{for(let x=a;x<=b;x++)H[x]=h;});}
const zoneOf=x=>{let z=0;L.zones.forEach((q,i)=>{if(x>=q[0])z=i;});return z;};
function world(){
  build();const st=E3.stage(),s=st.s,cam=new T.PerspectiveCamera(36,1,1,220);s.fog=new T.Fog('#FFF0CF',36,125);st.sun.shadow.mapSize.set(1536,1536);
  const CH={},put=(x,a)=>{const k=Math.floor(x/18);(CH[k]=CH[k]||[]).push(...a);};
  // الأرض: قشرةٌ علوية بلون المنطقة، وطبقات تحتها فيها حجارة
  const CAP=['#F6D79D','#7CC96B','#F2C98A','#F6D79D'],CP2=['#E9BE7A','#4FA654','#E0AE68','#E9BE7A'];
  L.ground.forEach(([a,b,h])=>{const w=b-a+1,x=a+w/2,z=zoneOf(a),big=h>=7;if(big){const m=MUD[1];put(x,[[box(w,h+12,3.2,0),m,[x,h/2-6,-.4]]]);for(let y=1;y<h;y+=1.5)put(x,[[box(w+.1,.12,3.3,0),'#C48F5B',[x,y,-.4]]]);for(let i=0;i<w;i++)put(x,[[box(.42,.5,.3,.05),MUD[2],[a+.5+i,h-.02,-1.85]],...arch(.4,.55,a+.5+i,h-2.6,1.22,DK)]);put(x,[[box(w+.3,.34,3.6,.08),MUD[2],[x,h-.17,-.4]]]);return;}
    put(x,[[box(w,h+12,3.4,0),'#C98F58',[x,h/2-6.1,-.5]],[box(w,.9,3.46,0),'#DCA76C',[x,h-.75,-.5]],[box(w+.16,.42,3.7,.12),CAP[z],[x,h-.21,-.5]]]);
    for(let i=0;i<w;i++){const q=a+i+.5;put(x,[[sph(.32,10,8),CP2[z],[q,h-.42,1.3],null,[1.5,.62+rnd()*.35,.3]]]);for(let j=0;j<2;j++)if(rnd()<.75)put(x,[[new T.IcosahedronGeometry(.13+rnd()*.2,0),pick(['#B5794A','#E2B680','#A66A3E']),[q+(rnd()-.5)*.6,h-1.6-rnd()*4.6,1.2],[rnd()*3,rnd()*3,0],[1.3,.8,.35]]]);}
    if(z===1)for(let i=0;i<w;i++)if(rnd()<.6)put(x,[[new T.ConeGeometry(.07,.42,5),'#3E9A4C',[a+rnd()*w,h+.17,-.9-rnd()]],[new T.ConeGeometry(.07,.34,5),'#5DBB58',[a+rnd()*w,h+.14,1.05]]]);});
  // أرض الخلفية المتصلة، وجدار الفجوات
  L.zones.forEach(([a],z)=>{const b=z<3?L.zones[z+1][0]:L.end+40,a0=z?a:-30;put((a0+b)/2,[]);for(let x=a0;x<b;x+=18){const w=Math.min(18,b-x);put(Math.max(0,x),[[box(w,14,26,0),CP2[z],[x+w/2,-5.35,-15.3]],[box(w,12,.1,0),'#8F5C38',[x+w/2,-5,-2.2]]]);}});
  // المنطقة ١: بيوت المنزفة
  for(let x=-8;x<49;){const w=2.6+rnd()*2.4,f=pick([1,2,2,3]);if(Math.abs(x+w/2-47)>3.6)put(Math.max(0,x),far(house(x+w/2,1.6,-4.6-rnd()*.8,w,f,{ruin:rnd()<.45}),.16));if(rnd()<.8)put(Math.max(0,x),far(house(x+w/2+1,1.6,-9.5-rnd()*2,3+rnd()*2,f+1,{ruin:rnd()<.5,c:'#D8B184'}),.36));x+=w+(rnd()<.3?1.5:.15);}
  put(5,far(tower(-3,1.6,-13,2.4,9),.4));put(33,far(tower(30,1.6,-14,2.2,9),.4));
  // الجبال: طبقتان
  const mt=(z,n,h,c1,c2,y)=>{const P=[];for(let i=0;i<n;i++){const x=-40+i*(L.end+90)/n+rnd()*4,q=h*(.55+rnd()*.6);P.push([new T.ConeGeometry(q*.95,q,6,2),i%2?c1:c2,[x,y+q/2-1,z-rnd()*8],[0,rnd()*3,0],[1.25,1,.55]]);}const m=mesh(P,0,false);m.receiveShadow=false;s.add(m);return m;};mt(-36,44,7.5,'#B49BC0','#A48AB4',0);mt(-62,32,13,'#9FB0DC','#8FA2D2',-2);
  // المنطقة ٢: نخيل وساقية الفلج
  for(let i=0;i<24;i++){const x=50+i*2.15+rnd(),m=make('palm');m.position.set(x,1.5,-3.6-rnd()*8);m.rotation.y=rnd()*6;m.scale.setScalar(.95+rnd()*.55);s.add(m);if(i%3===0){const b=make('bush');b.position.set(x+.8,1.6,-3);s.add(b);}}
  put(75,[[box(52,.5,.18,0),'#D8C3A0',[76,1.85,-2.9]],[box(52,.5,.18,0),'#D8C3A0',[76,1.85,-4.1]]]);
  const wt=E3.ctex(256,128,(x,w,q)=>{x.fillStyle='#3FB4E6';x.fillRect(0,0,w,q);x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=4;x.lineCap='round';[[20,30,60],[130,50,80],[40,84,50],[170,104,60]].forEach(([a,b,c])=>{x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+c/2,b-12,a+c,b);x.stroke();});});
  const wm=E3.toon({map:wt}),fal=new T.Mesh(new T.PlaneGeometry(52,1.1),wm);fal.rotation.x=-PI/2;fal.position.set(76,2,-3.5);s.add(fal);
  L.water.forEach(([a,b])=>{const w=b-a+1,g=new T.BoxGeometry(w,11,3.1),m=new T.Mesh(g,E3.toon({color:'#2F9FD6',transparent:true,opacity:.93}));m.position.set(a+w/2,-4.4,-.5);const t=new T.Mesh(new T.PlaneGeometry(w,3.1),wm);t.rotation.x=-PI/2;t.position.set(a+w/2,1.12,-.5);s.add(m,t);});
  // المنطقة ٣: السوق ودكاكينه وبائعاته
  const vend=['shaikha','aisha','noura','reem'].filter(k=>k!==A.buddy()).slice(0,3),VN=[];
  L.plats.filter(p=>p[3]==='awn').forEach(([a,b,y],i)=>{const x=(a+b)/2;put(x,stall(x,2,-1.9,i));const v=E3.hero(vend[i]);v.scale.setScalar(.8);v.position.set(x+.1,2,-2.9);s.add(v);VN.push(v);});
  for(let x=101;x<150;x+=4.6){const w=3.8;if(Math.abs(x+2-148)<3.4)continue;put(x,far(house(x+w/2,1.6,-6.8,w,pick([1,2]),{c:pick(['#F7E7C8','#F3D9B0','#F6C9A8','#DDE8F5'])}),.2));}
  {const P=[];for(let x=101;x<146;x+=.9){const y=9+Math.abs((x-101)%7.2-3.6)*.35;P.push([new T.ConeGeometry(.24,.5,3),['#E5484D','#FFC53D','#1F9090','#6A45CC','#48C486'][Math.floor(x*3)%5],[x,y,-3.8],[0,0,PI]],[box(.95,.03,.03,0),INK,[x+.45,y+.26,-3.8]]);}put(120,P);}
  [[102.6,'#C9693B'],[113.4,'#C9693B'],[136.8,'#D99A55']].forEach(([x,c])=>put(x,[[sph(.42,14,10),c,[x,2.45,-1.4]],[cyl(.2,.26,.34,12),c,[x,2.95,-1.4]],[cyl(.26,.2,.1,12),INK,[x,3.12,-1.4]]]));
  // المنطقة ٤: الأبراج والجبل ومسجد العقبة
  [[153,-6,2,9],[164.5,-7,2.6,13],[179,-6.5,2.1,10],[187,-10,2.6,14]].forEach(([x,z,r,h])=>put(x,far(tower(x,1.4,z,r,h*.8),.14)));for(let i=0;i<14;i++){const m=make(i%4===3?'rock':'palm');m.position.set(152+i*4.4,1.6,-4.5-rnd()*6);m.rotation.y=rnd()*6;m.scale.setScalar(.8+rnd()*.5);s.add(m);}
  {const P=[];for(let i=0;i<26;i++){const q=3+rnd()*5;P.push([new T.IcosahedronGeometry(q,0),pick(['#B98660','#C6956C','#A8764F']),[193+rnd()*34,rnd()*2+Math.max(0,6-Math.abs(i%13-6)*.9),-21-rnd()*8],[rnd()*3,rnd()*3,0],[1.2,1,.7]]);}put(206,P);put(206,[[box(11,.6,6,.1),'#D3A877',[208,3.7,-15]],[box(9,4,5,0),'#B98660',[208,1.6,-16]],...mosque(208,4,-15.6)]);for(let i=0;i<5;i++)put(206,[[box(2.4,.5,.8,0),'#E3BD88',[208,3.5-i*.48,-11.7+i*.7]]]);}
  Object.values(CH).forEach(a=>{if(a.length)s.add(mesh(a,0));});
  // السحب والشمس
  const cl=Array.from({length:16},(_,i)=>{const m=make('cloud');m.position.set(-10+i*16+rnd()*6,14+rnd()*8,-26-rnd()*12);m.scale.setScalar(1.3+rnd()*.8);m.traverse(o=>{o.castShadow=false;});s.add(m);return m;});
  const sun=new T.Mesh(new T.CircleGeometry(4.2,40),new T.MeshBasicMaterial({color:'#FFE066',fog:false}));s.add(sun);
  // الصناديق
  const PX={b:()=>mesh([[box(.98,.98,1.1,.07),'#D59A5E'],...[[-.24,.26],[.26,.26],[0,-.24]].map(([x,y])=>[box(.42,.38,.06,.03),'#E8B57B',[x,y,.55]])],.025),c:()=>qb('#FFC53D','#FF9F1C'),d:()=>qb('#FFC53D','#FF9F1C'),q:()=>qb('#7A4FC2','#5B34A3','؟')};
  const face=(ch,bg,fg)=>{const t=E3.ctex(128,128,(x,w)=>{x.fillStyle=bg;x.fillRect(0,0,w,w);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';if(ch==='*'){x.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?19:42;x.lineTo(64+Math.cos(a)*r,66+Math.sin(a)*r);}x.fill();}else{x.font="800 104px 'Baloo Bhaijaan 2',sans-serif";x.fillText(ch,64,72);}});return E3.toon({map:t});};
  const qb=(c,d,ch)=>{const g=new T.Group();g.add(mesh([[box(1,1,1.1,.12),c],...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,y])=>[sph(.055,8,6),d,[x*.38,y*.38,.55]])],.03));const p=new T.Mesh(new T.PlaneGeometry(.66,.66),face(ch||'*',c,ch?'#FFFFFF':'#C2500F'));p.position.z=.565;g.add(p);return g;};
  const used=()=>mesh([[box(.98,.98,1.08,.1),'#9A7B5E']],.025);
  const BL=L.blocks.map(([x,y,k])=>{const g=new T.Group(),m=PX[k]();g.add(m);const u=used();u.visible=false;g.add(u);g.position.set(x+.5,y+.5,0);s.add(g);return {x,y,k,g,m,u};});
  // المنصّات
  const leafG=new T.ConeGeometry(.32,1.7,5,1);L.plats.forEach(([a,b,y,k])=>{const w=b-a,x=(a+b)/2;let m;
    if(k==='roof')m=mesh([[box(w,.22,1.7,.05),'#B9773A',[0,-.11,0]],...Array.from({length:Math.round(w/.5)},(_,i)=>[cyl(.08,.08,1.9,8),WD,[-w/2+.3+i*.5,-.3,0],[1.571,0,0]]),...[-1,1].map(q=>[box(.14,.9,.14,0),WD,[q*(w/2-.2),-.7,-.8],[-.5,0,0]])],.025);
    else if(k==='leaf')m=mesh([...Array.from({length:9},(_,i)=>[leafG,i%2?'#2FA36B':'#48C486',[-w/2+.2+i*(w-.4)/8,-.16,i%2*.5-.2],[1.45,0,(i-4)*.05],[1,1,.4]]),[box(w-.3,.16,.9,.06),'#3E9A4C',[0,-.1,0]],[cyl(.17,.24,y-1.6,10),'#935F30',[.2,-(y-1.6)/2-.15,-.5]],...Array.from({length:Math.floor((y-2)/.6)},(_,i)=>[cyl(.27,.2,.12,8),'#A8703C',[.2,-.5-i*.6,-.5]]),...[-.35,0,.35].map(q=>[sph(.13,8,6),'#C2500F',[q,-.42,.3]])],.025);
    else m=mesh([...Array.from({length:6},(_,i)=>[box(w/6+.01,.14,2,.03),i%2?'#FFF6E6':['#E5484D','#6A45CC','#14804F'][Math.round(a)%3],[-w/2+w/12+i*w/6,-.07,-.6],[.12,0,0]]),...Array.from({length:6},(_,i)=>[sph(w/12,10,8),i%2?'#FFF6E6':['#E5484D','#6A45CC','#14804F'][Math.round(a)%3],[-w/2+w/12+i*w/6,-.22,.4],null,[1,.8,.2]])],.025);
    m.position.set(x,y,0);s.add(m);if(k==='awn')BN.push({m,a});});
  const MV=L.movers.map(o=>{const m=o.k==='raft'?mesh([...[-.55,-.18,.18,.55].map(z=>[cap(.2,o.w-.4),z>0?'#A8703C':'#935F30',[0,-.2,z],[0,0,1.571]]),...[-.7,.7].map(x=>[box(.14,.1,1.5,.03),'#E8D3A8',[x,-.02,0]])],.03):mesh([[cyl(o.w/2,o.w/2-.28,.62,20),'#DDB063',[0,-.31,0]],[cyl(o.w/2+.05,o.w/2+.05,.12,20),'#E5484D',[0,-.06,0]],...[-.35,-.5].map((y,i)=>[cyl(o.w/2-.08-i*.06,o.w/2-.1-i*.06,.07,20),i?'#14804F':'#E5484D',[0,y,0]]),...[-1,1].map(q=>[cyl(.035,.035,16,6),'#E8D3A8',[q*(o.w/2-.08),8,-.1]])],.03);s.add(m);return m;});
  // أبواب المنزفة المنقوشة
  const DR=L.doors.map(([x])=>{const h=H[x],g=new T.Group(),c=MUD[2];g.add(mesh([[box(1.1,8.4,1.4,0),c,[-1.75,4.2,-2]],[box(1.1,8.4,1.4,0),c,[1.75,4.2,-2]],[box(4.6,4.4,1.5,0),c,[0,6.2,-2]],[box(2.6,3.6,2.4,.1),MUD[0],[0,5.6,-.1]],[box(2.9,.3,2.7,.06),MUD[2],[0,3.95,-.1]],[box(2.9,.3,2.7,.06),MUD[2],[0,7.4,-.1]],...Array.from({length:5},(_,i)=>[box(.4,.5,.4,.05),MUD[2],[-1.16+i*.58,7.75,.9]]),...arch(.7,.9,0,4.7,1.12,DK),[box(2.6,.1,.1,0),'#C48F5B',[0,4.35,1.14]],[box(2.4,3.8,.1,0),'#7A4A2A',[0,1.9,-1.9]]],.03));
    const d=new T.Group();d.add(mesh([[box(1.9,3.7,.34,.05),WOOD,[0,1.85,0]],[box(.08,3.6,.1,0),DK,[0,1.85,.18]],...[-1,1].flatMap(q=>[0,1,2].map(i=>[box(.68,.95,.08,.03),'#A86C3E',[q*.47,.7+i*1.16,.18]])),...[-1,1].flatMap(q=>Array.from({length:3},(_,i)=>[new T.TorusGeometry(.2,.035,6,18),'#C99A3B',[q*.47,.7+i*1.16,.23]])),...[-1,1].flatMap(q=>Array.from({length:7},(_,i)=>[sph(.05,8,6),'#FFC53D',[q*.88,.3+i*.52,.2]]))],.03));
    const p=new T.Mesh(new T.CircleGeometry(.44,28),face('؟','#7A4FC2','#FFFFFF'));p.position.set(0,2.1,.32);const r=mesh([[new T.TorusGeometry(.45,.07,8,28),'#FFC53D']],.02);r.position.copy(p.position);d.add(p,r);d.position.z=.1;g.add(d);g.position.set(x+.5,h,0);s.add(g);return {x,h,g,d};});
  const cg=new T.CylinderGeometry(.3,.3,.09,22);cg.rotateX(PI/2);const cm=mesh([[cg,'#FFC53D'],[new T.TorusGeometry(.27,.045,8,22),'#FF9F1C'],[E3.starG(.15,.03),'#FFF1C9',[0,0,.06]],[E3.starG(.15,.03),'#FFF1C9',[0,0,-.06]]],.025);
  const CN=L.coins.map(([x,y])=>{const m=new T.Group();m.add(cm.clone());m.position.set(x,y,0);s.add(m);return m;});
  const mg=new T.CylinderGeometry(.6,.6,.14,30);mg.rotateX(PI/2);const mm=mesh([[mg,'#DDE5EE'],[new T.TorusGeometry(.56,.08,8,30),'#A9B7C9'],[E3.starG(.34,.06),'#FFC53D',[0,0,.09]],[E3.starG(.34,.06),'#FFC53D',[0,0,-.09]]],.035),MD=L.medals.map(([x,y])=>{const m=new T.Group();m.add(mm.clone());m.position.set(x,y,0);s.add(m);return m;});
  const FO=L.foes.map(([k,x,a,b])=>{const g=k==='sc'?scorp():wasp();s.add(g);return {k,x,a,b,g};});
  // الجوائز: حلوى عُمانية (سوبر) وتمر (قلب)
  const HW2=mesh([[cyl(.42,.32,.3,18),'#C99A3B',[0,.15,0]],[sph(.38,16,10),'#8A2F1D',[0,.32,0],null,[1,.55,1]],...Array.from({length:5},(_,i)=>[sph(.06,6,5),'#F7E7C8',[Math.cos(i*1.257)*.2,.5,Math.sin(i*1.257)*.2]])],.03),DT=mesh([[cap(.16,.24),'#8A2F1D',[-.16,.32,0],[0,0,.35]],[cap(.16,.24),'#A33A22',[.16,.32,.05],[0,0,-.35]],[cap(.03,.3),'#48C486',[0,.68,0]]],.03);HW2.visible=DT.visible=false;s.add(HW2,DT);
  // العلم فوق الصارية
  const F=L.flag+.5,ft=E3.ctex(384,256,(x,w,q)=>{x.fillStyle='#fff';x.fillRect(0,0,w,q);x.fillStyle='#D71A28';x.fillRect(0,q/3,w,q/3);x.fillRect(0,0,w*.27,q);x.fillStyle='#0A8A3F';x.fillRect(w*.27,q*2/3,w,q/3);x.strokeStyle='#fff';x.lineWidth=6;x.lineCap='round';[[34,24,70,66],[70,24,34,66]].forEach(([a,b,c,d])=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();});x.beginPath();x.moveTo(52,26);x.quadraticCurveTo(50,56,62,70);x.stroke();}),fg=new T.PlaneGeometry(2.4,1.6,12,1);fg.translate(1.2,0,0);const fl=new T.Mesh(fg,E3.toon({map:ft,side:T.DoubleSide}));fl.position.set(F+.08,4,0);fl.castShadow=true;s.add(fl);
  s.add(mesh([[cyl(.09,.11,5.8,12),'#F1F5FA',[F,4.9,0]],[sph(.2,12,10),'#FFC53D',[F,7.9,0]],[box(1.4,.5,1.4,.08),MUD[2],[F,2.2,0]],[box(1,.4,1,.06),MUD[1],[F,2.6,0]]],.03));
  const hr=horse();s.add(hr);const bl=new T.Mesh(new T.CircleGeometry(.42,22),new T.MeshBasicMaterial({color:'#5A3418',transparent:true,opacity:.35,depthWrite:false}));bl.rotation.x=-PI/2;s.add(bl);
  const me=E3.hero(A.buddy());s.add(me);const au=new T.Mesh(new T.TorusGeometry(1,.06,6,32),new T.MeshBasicMaterial({color:'#FFE066',transparent:true,opacity:.6,depthWrite:false}));au.visible=false;s.add(au);
  return V={...st,cam,wt,cl,sundisc:sun,BL,MV,DR,CN,MD,FO,HW2,DT,fl,hr,bl,me,au,VN,F};}
const BN=[];
/* ── التحكّم: لمسٌ بإصبعين معاً، ولوحة المفاتيح ── */
const K={l:0,r:0,j:0};let pad=null;
function controls(){if(pad)return;pad=document.createElement('div');pad.className='pad';pad.innerHTML=`<div class="dp" aria-hidden="true"><i class="l"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></i><i class="r"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></i></div><button type="button" class="jp" aria-label="اقفز"><svg viewBox="0 0 24 24"><path d="M12 19V6M6 11l6-6 6 6"/></svg></button>`;document.body.append(pad);
  const dp=pad.querySelector('.dp'),jp=pad.querySelector('.jp'),[l,r]=dp.children;let id=null;
  const set=e=>{const b=dp.getBoundingClientRect(),m=e.clientX-(b.left+b.width/2);K.l=m<0?1:0;K.r=m>=0?1:0;sh();},sh=()=>{l.classList.toggle('on',!!K.l);r.classList.toggle('on',!!K.r);};
  dp.onpointerdown=e=>{e.preventDefault();id=e.pointerId;dp.setPointerCapture(id);set(e);};dp.onpointermove=e=>{if(e.pointerId===id)set(e);};dp.onpointerup=dp.onpointercancel=e=>{if(e.pointerId===id){id=null;K.l=K.r=0;sh();}};
  const dn=e=>{e.preventDefault();press();jp.classList.add('on');},up=()=>{K.j=0;jp.classList.remove('on');};jp.onpointerdown=e=>{jp.setPointerCapture(e.pointerId);dn(e);};jp.onpointerup=jp.onpointercancel=up;
  // لمس أعلى الشاشة قفزٌ أيضاً
  addEventListener('pointerdown',e=>{if(S&&S.run&&X&&X.st==='play'&&e.target.closest&&!e.target.closest('.hud,.pad,.over,.ask'))press();});addEventListener('pointerup',e=>{if(e.target.closest&&!e.target.closest('.pad'))K.j=0;});
  addEventListener('contextmenu',e=>e.preventDefault());
  const M={ArrowLeft:'l',ArrowRight:'r',a:'l',d:'r',ArrowUp:'j',' ':'j',w:'j'};addEventListener('keydown',e=>{const k=M[e.key];if(!k||!S||!S.run||e.target.closest('.over'))return;if(k==='j'&&e.key===' '&&e.target.closest('.o'))return;e.preventDefault();if(e.repeat)return;if(k==='j')press();else K[k]=1;});addEventListener('keyup',e=>{const k=M[e.key];if(k)K[k]=0;});addEventListener('blur',()=>{K.l=K.r=K.j=0;sh();});}
const press=()=>{K.j=1;if(X)X.buf=.14;};
/* ── بالعرض: قفل الاتجاه حيث يسمح الهاتف (أندرويد)، وإلا نطلب تدويره وتقف اللعبة ── */
let rot=null,okp=0;const upr=()=>innerHeight>innerWidth&&!okp&&matchMedia('(pointer:coarse)').matches;
function turn(){if(!rot){rot=document.createElement('div');rot.className='rot';rot.innerHTML='<svg viewBox="0 0 120 120"><rect x="38" y="14" width="44" height="80" rx="9"/><path d="M54 84h12"/></svg><b>أدر هاتفك بالعرض</b><small>إن لم تدر الشاشة، فعّل «التدوير التلقائي» في هاتفك.</small><button type="button">العب والهاتف واقف</button>';rot.querySelector('button').onclick=()=>{okp=1;turn();};document.body.append(rot);}
  rot.hidden=!upr();if(!rot.hidden)K.l=K.r=K.j=0;}
addEventListener('click',async e=>{if(!e.target.closest||!e.target.closest('.ham #go')||!matchMedia('(pointer:coarse)').matches)return;try{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)await d.requestFullscreen();await screen.orientation.lock('landscape');}catch(_){}},true);
/* ── التصادم ── */
const blk=(x,y)=>B[x+','+y];
function solid(px,py){const x=Math.floor(px),y=Math.floor(py);if(x<0||x>=L.end)return 1;const h=H[x];if(h!=null&&y<h)return 1;if(blk(x,y))return 2;const d=X.dr.find(q=>q.x===x&&!q.open);if(d&&y>=d.h)return 3;return 0;}
const pt=(x,y)=>E3.proj(V.cam,x,y,0);
const coin=(n,x,y,pp)=>{S.coins+=n;S.score=S.coins;A.coins();if(pp){const p=pt(x,y);A.pop('+'+n,p.x,p.y-20);}};
function bump(b){if(b.used&&b.k!=='b')return;b.t=.2;const p=pt(b.x+.5,b.y+.5);
  // من يقف على الصندوق يُصاب
  X.fo.forEach(e=>{if(!e.dead&&e.k==='sc'&&Math.abs(e.x-b.x-.5)<.8&&Math.abs(e.y-b.y-1)<.3)kill(e);});
  if(b.k==='b'){if(X.sup){delete B[b.x+','+b.y];b.gone=1;A.snd('drop');A.burst(p.x,p.y,16,['#D59A5E','#E8B57B','#B9773A'],300);coin(1,b.x,b.y);}else A.snd('lane');return;}
  b.used=1;
  if(b.k==='c'){A.snd('coin',2);coin(3,b.x+.5,b.y+1.4,1);A.burst(p.x,p.y-40,10,['#FFC53D','#fff'],220);X.fly.push({x:b.x+.5,y:b.y+1,v:9});}
  else if(b.k==='d')item('d',b);else ask({b});}
const item=(k,b)=>{A.snd('perfect',2);X.it={k,x:b.x+.5,y:b.y,ty:b.y+1,t:0,v:k==='h'?1.6:0};};
function kill(e){e.dead=.7;e.vy=7;A.snd('drop');const p=pt(e.x,e.y+.4);A.burst(p.x,p.y,12,['#fff','#FFC53D','#FF7A2F'],240);coin(2,e.x,e.y+1,1);}
function hurt(fall){if(X.inv>0&&!fall)return;if(X.sup&&!fall){X.sup=0;X.inv=1.8;A.snd('hit');A.tip('ذهبت قوة سوبر','n',1200);return;}
  S.lives--;A.lives();A.snd(fall?'no':'hit');X.shake=.3;X.sup=0;try{navigator.vibrate&&navigator.vibrate(40);}catch(_){}
  if(S.lives<=0){X.st='lost';X.wait=.9;X.vy=11;return;}X.inv=2;if(fall){X.x=X.safe[0];X.y=X.safe[1]+.02;X.vx=X.vy=0;X.st='back';X.wait=.55;}else{X.vy=9;X.vx=-X.face*5;X.kb=.25;}}
/* ── الأسئلة: عند الأبواب وفي صناديق «؟» ── */
function ask(o){const Q=X.q.shift()||A.questions(1,3)[0];X.st='ask';X.ask=o;X.Q=Q;K.l=K.r=K.j=0;X.vx=0;pad.classList.add('off');A.snd('go');A.ask(Q,i=>{if(X.st!=='ask')return;const ok=i===Q.a;A.mark(Q,i);const n=S.qs.length;S.lives+=9;A.answer(Q,ok);S.lives-=9;S.qs.length=n;X.st='ans';X.ok=ok;X.wait=ok?1:2.6;prog();
    if(ok){A.snd('ok');A.burst(A.W/2,A.H*.4,34,['#FFC53D','#FF7A2F','#86E0A6','#fff'],380);A.tip('أحسنت','y',900);}
    else{A.snd('no');A.tip('الصواب: <b>'+A.f(Q.o[Q.a])+'</b>','n',2500);if(!Q.again){const p=Q.o.slice(1).concat(Q.o[0]),z=Q.tf?Q.o:p;X.q.splice(1,0,{...Q,o:z,a:z.indexOf(Q.o[Q.a]),again:1});}}});}
function answered(){$('ask').hidden=true;pad.classList.remove('off');X.st='play';const {b,d}=X.ask;if(d){d.open=1;d.t=0;A.snd('cut');if(X.ok)coin(10,d.x+.5,d.h+3,1);}else if(X.ok)item('h',b);X.Q=null;}
const prog=()=>$('prog').innerHTML=`<i style="width:${Math.min(100,100*X.x/L.flag)}%"></i>`;
const TUNE=(()=>{const a=3,b=5,c=6.5,d=8,e=10,f=12,g=13.5,h=15,_=null;return [a,_,c,d,e,_,e,_, f,_,e,d,c,_,_,_, d,_,d,e,f,_,e,_, d,c,b,_,a,_,_,_, e,_,e,f,h,_,g,_, f,_,e,f,g,_,_,_, h,g,f,e,f,_,d,_, e,d,c,b,a,_,_,_];})();
const zoneTip=n=>{const e=document.createElement('div');e.className='zn';e.textContent=n;document.body.append(e);setTimeout(()=>e.remove(),2600);};
A.add({id:'hamdan',name:'سوبر حمدان',unit:'عملة',endWait:300,get about(){return 'سوبر '+KH.BUD[A.buddy()][0]+' في ولاية إبراء. اجمع العملات، وافتح الأبواب بإجاباتك.';},
  how:[['<path d="M12 10l-7 8 7 8M24 10l7 8-7 8"/>','تحرّك'],['<path d="M18 30V7M9 15l9-9 9 9"/>','اقفز، وأطِل الضغط لتعلو'],['<path d="M18 5v14M12 14l6 6 6-6M8 29q10-8 20 0"/>','اقفز فوق العقرب']],
  bpm:()=>112,tune:TUNE,extra:()=>`<p>رموز إبراء: <b>${ar(X.md.filter(m=>m.got).length)} من ٣</b></p>`,
  init(s){S=s;document.body.classList.add('ham');S.lives=3;S.qs=A.questions(9,3);if(!V)world();controls();pad.classList.remove('off');E3.bend.value.set(0,0);
    B={};X={st:'play',K,x:3,y:2,vx:0,vy:0,face:1,on:1,co:0,buf:0,t:0,inv:0,sup:0,kb:0,ry:.5,cx:5,cy:2,safe:[3,2],q:S.qs.slice(),zone:-1,shake:0,wait:0,fly:[],it:null,sq:0,max:3,
      bl:V.BL.map(b=>({...b,t:0,used:0})),dr:V.DR.map(d=>({...d,open:0,t:0})),co_:V.CN.map(m=>({m,got:0})),md:V.MD.map(m=>({m,got:0})),fo:V.FO.map(e=>({...e,x0:e.a,y:e.k==='sc'?0:0,d:1,dead:0,ph:e.x})),mv:L.movers.map((o,i)=>({...o,i,px:o.x,py:o.y})),hx:V.F+4.6,sc:0,ct:0};
    X.bl.forEach(b=>B[b.x+','+b.y]=b);X.fo.forEach(e=>{e.y=e.k==='sc'?H[Math.floor(e.x)]:(H[Math.floor(e.x)]||2)+2.2;e.by=e.y;});A.X=X;this.size();},
  size(){if(!V)return;E3.fit(V.cam,0);const a=A.W/A.H;V.vh=Math.max(9.6,Math.min(19,8.9/a));turn();},
  begin(){K.l=K.r=K.j=0;X.zone=-1;},input(){},
  step(dt){if(rot&&!rot.hidden)return;X.inv=Math.max(0,X.inv-dt);X.shake=Math.max(0,X.shake-dt);X.wait-=dt;
    if(X.st==='ans'){if(X.wait<=0)answered();return;}if(X.st==='ask')return;if(X.st==='back'){if(X.wait<=0)X.st='play';return;}
    if(X.st==='lost'){X.vy-=40*dt;X.y+=X.vy*dt;if(X.wait<=0){S.total=99;A.finish();}return;}
    if(X.st==='flag'){this.fin(dt);return;}
    const n=Math.max(1,Math.ceil(dt/.0085));for(let i=0;i<n&&X.st==='play';i++)this.tick(dt/n);
    const z=zoneOf(X.x);if(z>X.zone){X.zone=z;zoneTip(L.zones[z][1]);}prog();},
  tick(dt){X.w=(X.w||0)+dt;const h=X.sup?1.75:1.42,f=1;
    // المتحرّكات
    X.mv.forEach(m=>{const q=(1-Math.cos(X.w/m.t*6.283))/2,nx=m.x+(m.dx||0)*q,ny=m.y+(m.dy||0)*q;m.ox=nx-m.px;m.oy=ny-m.py;m.px=nx;m.py=ny;if(X.ride===m){const g=X.x+m.ox;if(!solid(g+HW*Math.sign(m.ox),X.y+.5))X.x=g;X.y=ny;}});
    const dir=X.kb>0?0:K.r-K.l;X.kb-=dt;if(dir)X.face=dir;const mx=6*f,ac=X.on?46:32;
    if(X.kb<=0){if(dir)X.vx+=Math.sign(dir*mx-X.vx)*Math.min(ac*dt,Math.abs(dir*mx-X.vx));else X.vx-=Math.sign(X.vx)*Math.min((X.on?42:16)*dt,Math.abs(X.vx));}
    X.co=X.on?.1:X.co-dt;X.buf-=dt;if(X.buf>0&&X.co>0){X.vy=18.6;X.buf=0;X.co=0;X.on=0;X.ride=null;X.sq=-.18;A.snd('jump');}
    if(!K.j&&X.vy>8&&!X.bn)X.vy=8;if(X.vy<=0)X.bn=0;X.vy=Math.max(-21,X.vy-(X.vy>0?41:54)*dt);
    // أفقياً
    const nx=X.x+X.vx*dt,sg=Math.sign(X.vx);if(sg){const e=nx+sg*HW;let c=0;for(const q of[.06,h*.5,h-.06]){const v=solid(e,X.y+q);if(v){c=Math.max(c,v);}}
      if(c){X.x=sg>0?Math.floor(e)-HW-.001:Math.floor(e)+1+HW+.001;X.vx=0;if(c===3&&X.on){const d=X.dr.find(q=>q.x===Math.floor(e)&&!q.open);if(d){ask({d});return;}}}else X.x=nx;}
    // رأسياً
    const oy=X.y,ny=X.y+X.vy*dt,was=X.on;X.on=0;X.ride=null;
    if(X.vy>0){const t=ny+h,hit=[0,-.26,.26].map(q=>[q,solid(X.x+q,t)]).filter(q=>q[1]);if(hit.length){X.y=Math.floor(t)-h-.001;X.vy=-1;const q=hit.find(q=>q[1]===2);if(q){const b=blk(Math.floor(X.x+q[0]),Math.floor(t));b&&bump(b);}}else X.y=ny;}
    else{let l=null;if(solid(X.x-.27,ny)||solid(X.x+.27,ny))l=Math.floor(ny)+1;
      if(l==null||l-oy>.3){l=null;for(const p of L.plats)if(X.x>p[0]-.2&&X.x<p[1]+.2&&oy>=p[2]-.02&&ny<=p[2]){if(p[3]==='awn'){X.y=p[2];X.vy=24;X.bn=1;X.sq=-.3;const b=BN.find(q=>q.a===p[0]);b&&(b.t=.4);A.snd('jump');return;}l=p[2];}
        for(const m of X.mv)if(X.x>m.px-m.w/2-.2&&X.x<m.px+m.w/2+.2&&oy>=m.py-Math.max(.05,Math.abs(m.oy)+.03)&&ny<=m.py+.02){l=m.py;X.ride=m;}}
      if(l!=null){X.y=l;if(!was&&X.vy<-9){X.sq=.2;const p=pt(X.x,X.y);A.burst(p.x,p.y,5,['#F6E3BE','#E9C98F'],90);}X.vy=X.ride?0:-1;X.on=1;}else X.y=ny;}
    if(X.on&&!X.ride){const c=Math.floor(X.x);if(H[c]===X.y&&H[c-1]!=null&&H[c+1]!=null&&!X.fo.some(e=>!e.dead&&Math.abs(e.x-X.x)<2))X.safe=[c+.5,X.y];}
    if(X.y<-3.2){const p=pt(X.x,1);A.burst(p.x,p.y,14,['#8CCBFF','#fff'],260);hurt(1);return;}
    // العملات والرموز
    X.ct-=dt;const cy=X.y+h*.5;X.co_.forEach((c,i)=>{if(c.got)return;const [x,y]=L.coins[i];if(Math.abs(x-X.x)<.62&&Math.abs(y-cy)<h*.5+.3){c.got=1;X.sc=X.ct>0?X.sc+1:0;X.ct=.6;A.snd('coin',X.sc);coin(1);const p=pt(x,y);A.burst(p.x,p.y,5,['#FFC53D','#fff'],150);}});
    X.md.forEach((c,i)=>{if(c.got)return;const [x,y]=L.medals[i];if(Math.abs(x-X.x)<.95&&Math.abs(y-cy)<h*.5+.6){c.got=1;A.snd('win');coin(10);const p=pt(x,y);A.burst(p.x,p.y,30,['#FFC53D','#DDE5EE','#fff'],340);A.tip('رمز من رموز إبراء: '+ar(X.md.filter(m=>m.got).length)+' من ٣','y',1600);}});
    if(X.it&&X.it.t>.45&&Math.abs(X.it.x-X.x)<.75&&Math.abs(X.it.y+.4-cy)<h*.5+.45){const k=X.it.k,p=pt(X.x,X.y+1);X.it=null;A.snd('ok');A.burst(p.x,p.y,24,['#FFE066','#FF7A2F','#fff'],320);if(k==='h'){X.sup=1;A.tip('حلوى عُمانية! صرت سوبر','y',1600);}else if(S.lives<3){S.lives++;A.lives();A.tip('تمر! عاد لك قلب','y',1400);}else{coin(5,X.x,X.y+1.5,1);}}
    if(X.it){const o=X.it;o.t+=dt;if(o.t<.45)o.y=o.ty-1+o.t/.45;else if(o.v){const e=o.x+Math.sign(o.v)*.35;if(solid(e,o.y+.2))o.v=-o.v;else o.x+=o.v*dt;if(!solid(o.x,o.y-.05)){o.vy=(o.vy||0)-34*dt;o.y+=o.vy*dt;if(solid(o.x,o.y)){o.y=Math.floor(o.y)+1;o.vy=0;}}if(o.y<-5)X.it=null;}}
    // الخصوم
    X.fo.forEach(e=>{if(e.dead){e.dead-=dt;e.vy-=30*dt;e.y+=e.vy*dt;return;}if(Math.abs(e.x-X.x)>13)return;e.ph+=dt;if(e.k==='sc'){e.x+=e.d*1.5*dt;if(e.x>e.b)e.d=-1;if(e.x<e.a)e.d=1;}else{e.y=e.by+Math.sin(e.ph*1.9)*e.a;e.d=X.x>e.x?1:-1;}
      const w=e.k==='sc'?.72:.62,eh=.8,b=e.k==='sc'?e.y:e.y-.38;if(Math.abs(e.x-X.x)<w&&X.y<b+eh&&X.y+h>b){if(X.vy<0&&X.y>b+.28){X.y=b+eh;X.vy=K.j?16.5:11;X.bn=K.j?0:1;X.sq=-.15;kill(e);}else hurt();}});
    if(X.x>V.F-.45){X.st='flag';X.fs=0;X.fy=Math.min(6.6,X.y);coin(Math.max(2,Math.round((X.y-2)*3)),X.x,X.y+1.5,1);A.snd('win');K.l=K.r=K.j=0;pad.classList.add('off');}},
  // ينزل على الصارية، ويرتفع العلم، ثم يركب الخيل
  fin(dt){X.fs+=dt;const t=X.fs;if(t<1){X.x=V.F-.42;X.y=Math.max(2.8,X.fy-(X.fy-2.8)*t);X.vx=0;X.on=0;}else if(t<2.1){if(X.fw!==1){X.fw=1;A.burst(A.W/2,A.H*.3,50,['#D71A28','#fff','#0A8A3F','#FFC53D'],420);}X.on=1;X.y=2.8;}
    else if(!X.up){X.y=Math.max(2,X.y-6*dt);X.vx=5;X.x+=5*dt;X.on=1;if(X.x>X.hx-.9){X.up=1;X.jt=0;A.snd('jump');}}
    else if(X.jt<.45){X.jt+=dt;const q=Math.min(1,X.jt/.45);X.x+=(X.hx-.1-X.x)*q;X.y=2+q*1.55+Math.sin(q*PI)*1.1;X.on=0;}else{X.go=(X.go||0)+dt;X.hx+=Math.min(9,X.go*9)*dt;X.x=X.hx-.1;X.y=3.55;if(X.go>1.7){X.st='end';S.total=S.done;A.finish();}}},
  draw(dt){dt=dt||0;X.t+=dt;const {cam,me,s}=V,t=X.t,day=Math.min(1,X.cx/L.flag),end=X.st==='flag'||X.st==='end';
    // الوقت يمضي مع الطريق: صباحٌ، فضحى، فغروبٌ ذهبي
    const sk=['#4FB0FF','#46A6F7','#5AAEF0','#F39A5B'],hz=['#FFEFCB','#DFF3FF','#FFE9C2','#FFD08A'];const h1=ramp(hz,day);document.getElementById('gl').style.background=`linear-gradient(${ramp(sk,day)} 0%,${h1} 62%)`;s.fog.color.set(h1);V.hem.intensity=1.9-day*.25;V.sun.color.set(ramp(['#FFF3D6','#FFFFFF','#FFF3D6','#FFC98A'],day));
    // الكاميرا
    const sp=X.st==='end'?0:1,tx=Math.max(4.1,Math.min(end?V.F+3.4:L.flag+2,X.x+(end?0:X.face*1.3))),fy=X.on||X.st!=='play'?X.y:X.y<X.cy?X.y:Math.max(X.cy,X.y-3.2);if(sp){X.cx+=(tx-X.cx)*Math.min(1,dt*4.2);X.cy+=(Math.max(1.4,end?2.6:fy)-X.cy)*Math.min(1,dt*(X.y<X.cy?6:3.4));}
    const vh=V.vh,D=vh/2/Math.tan(cam.fov*PI/360),q=A.RM?0:X.shake;cam.position.set(X.cx+Math.sin(t*80)*q*.5,X.cy+5.2+Math.cos(t*70)*q*.4,D);cam.lookAt(cam.position.x,X.cy+vh*.115+(end?.6:0),0);cam.updateMatrixWorld();V.at(X.cx,X.cy,0);
    V.sundisc.position.set(X.cx+2.4,X.cy+15-day*7,-70);V.sundisc.material.color.set(ramp(['#FFF0A8','#FFF6CF','#FFE58A','#FFB347'],day));V.wt.offset.x=-t*.12;V.cl.forEach((m,i)=>{m.position.x+=dt*.18;if(m.position.x>L.end+20)m.position.x=-20;});
    // الصناديق والأبواب والمتحرّكات
    X.bl.forEach(b=>{b.t=Math.max(0,b.t-dt);b.g.visible=!b.gone;b.g.position.y=b.y+.5+Math.sin(b.t/.2*PI)*.35;const u=b.used&&b.k!=='b';b.m.visible=!u;b.u.visible=!!u;if(b.k!=='b'&&!u)b.m.scale.setScalar(1+Math.max(0,Math.sin(t*3+b.x))*.04);});
    X.dr.forEach(d=>{if(d.open)d.t=Math.min(1,d.t+dt*1.5);d.d.position.y=(d.t*d.t*(3-2*d.t))*3.55;});BN.forEach(b=>{b.t=Math.max(0,(b.t||0)-dt);b.m.scale.y=1-Math.sin(b.t/.4*PI*2)*.5*(b.t/.4);});
    V.MV.forEach((m,i)=>m.position.set(X.mv[i].px,X.mv[i].py,0));
    X.co_.forEach((c,i)=>{c.m.visible=!c.got;c.m.rotation.y=t*3+i*.35;});X.md.forEach((c,i)=>{c.m.visible=!c.got;c.m.rotation.y=t*1.6;c.m.position.y=L.medals[i][1]+Math.sin(t*2)*.12;});
    V.HW2.visible=!!X.it&&X.it.k==='h';V.DT.visible=!!X.it&&X.it.k==='d';if(X.it){const m=X.it.k==='h'?V.HW2:V.DT;m.position.set(X.it.x,X.it.y+(X.it.v?0:Math.sin(t*4)*.05),.1);m.rotation.y=t*1.5;}
    X.fo.forEach(e=>{const g=e.g;g.visible=!(e.dead<0);if(!g.visible)return;if(e.dead&&e.dead<=.01){g.visible=false;return;}g.position.set(e.x,e.y+(e.dead?.3:0),0);const w=e.d>0?-.45:PI+.45;g.rotation.y=w;g.rotation.x=e.dead?PI:0;g.scale.setScalar(.92);if(e.k==='sc'&&!e.dead){g.b.position.y=Math.abs(Math.sin(t*9+e.x0))*.05;g.tl.rotation.z=Math.sin(t*4)*.12;}else if(g.w)g.w.forEach(m=>m.rotation.x=m.q*(.7+Math.sin(t*60)*.6));});
    X.fo.forEach(e=>{if(e.dead<0)e.g.visible=false;});
    // العلم
    const p=V.fl.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*2.6-t*5)*.14*p.getX(i)/2);p.needsUpdate=true;V.fl.position.y=(X.fw||X.st==='end'?Math.min(6.95,V.fl.position.y+dt*7):X.st==='flag'?V.fl.position.y:3.9);
    V.hr.position.set(X.hx,2,0);V.hr.act(t,(X.go||0)>0);V.VN.forEach((v,i)=>{v.rotation.y=Math.max(-.7,Math.min(.7,(X.x-v.position.x)*.2));v.act(Math.abs(X.x-v.position.x)<2.5?'cheer':'idle',t+i,dt||.016);});
    // البطل
    X.sq+=(0-X.sq)*Math.min(1,dt*9);const mv=Math.abs(X.vx)>.6,sc=(X.sup?.88:.72);X.sz=(X.sz||.72)+(sc-(X.sz||.72))*Math.min(1,dt*8);
    const wr=X.st==='end'||X.go||X.up?1.35:X.st==='ask'||X.st==='ans'||(!S.run&&X.st==='play')?.25:X.face*1.12;X.ry+=(wr-X.ry)*Math.min(1,dt*13);me.position.set(X.x,X.y,0);me.rotation.set(0,X.ry,0);me.scale.set(X.sz*(1+X.sq*.5),X.sz*(1-X.sq),X.sz*(1+X.sq*.5));me.visible=!(X.inv>0&&X.st!=='flag'&&Math.floor(t*14)%2);
    me.act(X.up?'ride':X.st==='lost'?'oops':X.st==='ask'?'think':X.st==='ans'?(X.ok?'cheer':'oops'):X.st==='flag'&&X.fs<1?'jump':X.fw&&X.fs<2.1?'cheer':!X.on?'jump':mv?'run':'idle',t,dt||.016);
    V.au.visible=!!X.sup;if(X.sup){V.au.position.set(X.x,X.y+.8,-.6);V.au.scale.setScalar(1+Math.sin(t*6)*.08);}
    let gy=-9;for(const q of[-.2,.2]){const c=Math.floor(X.x+q);if(H[c]!=null&&H[c]<=X.y+.1)gy=Math.max(gy,H[c]);X.bl.forEach(b=>{if(!b.gone&&b.x===c&&b.y+1<=X.y+.1)gy=Math.max(gy,b.y+1);});}L.plats.forEach(p=>{if(X.x>p[0]&&X.x<p[1]&&p[2]<=X.y+.1)gy=Math.max(gy,p[2]);});V.bl.visible=gy>-9&&!X.up;V.bl.position.set(X.x,gy+.03,0);V.bl.scale.setScalar(Math.max(.4,1-(X.y-gy)*.1));
    // عملاتٌ تقفز من الصندوق
    E3.render(s,cam,S.run?dt:0);}
});})();
