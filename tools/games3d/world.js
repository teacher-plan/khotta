import * as T from 'three';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.78},o));
const L=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o));
export const GOAL={w:8,h:3.2,z:-8,d:1.9};
export const ZONES=[[2.35,2.38],[-2.35,2.38],[2.35,.82],[-2.35,.82]];
const cap=(r,l)=>new T.CapsuleGeometry(r,l,6,14);
function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;return o}
function numTex(n,col){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=col;x.font='800 104px "Baloo Bhaijaan 2",Tahoma';x.textAlign='center';x.textBaseline='middle';x.fillText(n,64,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}

/* لاعبٌ بمفاصل حقيقية: ورك وركبة وكتف ومرفق ورأس */
export function person(o){
  const root=new T.Group(),skin=M(o.skin),shirt=M(o.shirt),short=M(o.short||'#FFFDF9'),shoe=M(o.shoe||'#38201A'),girl=o.girl;
  const hip=new T.Group();hip.position.y=.62;root.add(hip);
  const chest=new T.Group();hip.add(chest);
  chest.add(mesh(cap(.2,.24),shirt,0,.27));
  hip.add(mesh(cap(.185,.05),short,0,.04));
  if(o.num){const d=new T.Mesh(new T.CylinderGeometry(.208,.208,.3,12,1,true,Math.PI-.75,1.5),new T.MeshBasicMaterial({map:numTex(o.num,o.numCol||'#FFFDF9'),transparent:true}));d.position.y=.29;chest.add(d)}
  const head=new T.Group();head.position.y=.72;chest.add(head);
  head.add(mesh(new T.SphereGeometry(.25,26,20),skin));
  const eye=new T.MeshBasicMaterial({color:'#2A1710'}),lids=[],brows=[];
  for(const s of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.036,10,8),eye);e.position.set(s*.092,.025,.232);e.scale.set(1,1.25,.5);head.add(e);lids.push(e);
    const w=new T.Mesh(new T.SphereGeometry(.012,6,6),new T.MeshBasicMaterial({color:'#fff'}));w.position.set(s*.092+.012,.045,.252);head.add(w);
    const b=new T.Mesh(new T.CapsuleGeometry(.0095,.05,3,6),eye);b.position.set(s*.095,.102,.222);b.rotation.z=Math.PI/2+s*.16;head.add(b);brows.push([b,s])}
  const smile=new T.Mesh(new T.TorusGeometry(.055,.0105,6,14,Math.PI),eye);smile.position.set(0,-.07,.234);smile.rotation.z=Math.PI;head.add(smile);
  const open=new T.Group();open.position.set(0,-.085,.226);open.rotation.x=.3;const om=new T.Mesh(new T.SphereGeometry(.062,14,10),new T.MeshBasicMaterial({color:'#5A1F1B'}));om.scale.set(1,.72,.35);const te=new T.Mesh(new T.CapsuleGeometry(.012,.062,3,6),new T.MeshBasicMaterial({color:'#fff'}));te.rotation.z=Math.PI/2;te.position.set(0,.024,.019);open.add(om,te);open.visible=false;head.add(open);
  // تعبير الوجه: ابتسامة، أو جهدٌ بفمٍ مفتوح وحاجبين معقودين، أو أسفٌ خفيف
  const face=f=>{const e=f==='effort',l=f==='laugh';smile.visible=!e&&!l;open.visible=e||l;om.scale.set(e?1:1.1,e?.55:.95,.35);smile.rotation.z=f==='sad'?0:Math.PI;smile.position.y=f==='sad'?-.12:-.07;brows.forEach(([b,s])=>{b.rotation.z=Math.PI/2+s*(e?.34:l?-.2:f==='sad'?-.3:-.04);b.position.y=e?.088:l?.115:.102})};
  head.add(mesh(new T.SphereGeometry(.03,8,8),skin,0,-.022,.25));
  if(girl){const h=M(o.scarf||o.shirt);const k=mesh(new T.SphereGeometry(.285,26,20,Math.PI/2+.86,Math.PI*2-1.72),h,0,.012,-.018);head.add(k);
    const rim=mesh(new T.TorusGeometry(.212,.04,10,26),h,0,.005,.15);rim.scale.set(1,1.1,.8);head.add(rim);
    head.add(mesh(new T.CylinderGeometry(.13,.235,.19,18),h,0,-.275,-.01))}
  else{const hm=M('#24140E',{roughness:.95});const h=mesh(new T.SphereGeometry(.268,24,16,0,Math.PI*2,0,1.42),hm,0,.02,-.025);h.rotation.x=-.32;head.add(h);
    for(const s of[-1,1])head.add(mesh(new T.SphereGeometry(.05,10,8),skin,s*.25,0,0))}
  const arm=s=>{const a=new T.Group();a.position.set(s*.225,.42,0);chest.add(a);a.add(mesh(cap(.066,.17),shirt,0,-.11));
    const f=new T.Group();f.position.y=-.235;a.add(f);f.add(mesh(cap(.056,.15),girl||o.gloves?shirt:skin,0,-.09));f.add(mesh(new T.SphereGeometry(o.gloves?.115:.07,12,10),o.gloves?M('#FFFDF9'):skin,0,-.225));return{s:a,e:f}};
  const leg=s=>{const a=new T.Group();a.position.set(s*.1,0,0);hip.add(a);a.add(mesh(cap(.088,.17),short,0,-.13));
    const k=new T.Group();k.position.y=-.29;a.add(k);k.add(mesh(cap(.066,.18),girl?short:o.sock?M(o.sock):skin,0,-.11));
    const b=mesh(cap(.072,.1),shoe,0,-.265,.045);b.rotation.x=Math.PI/2;k.add(b);return{h:a,k}};
  return{root,hip,chest,head,aL:arm(1),aR:arm(-1),lL:leg(1),lR:leg(-1),lids,face,mats:[skin,shirt,short,shoe],seed:Math.random()*9,mood:'idle',t0:0};
}
/* أوضاع الجسم: كل وضعٍ دالةٌ في الزمن، والانتقال بينها ناعم */
const J=p=>[p.hip,p.chest,p.head,p.aL.s,p.aL.e,p.aR.s,p.aR.e,p.lL.h,p.lL.k,p.lR.h,p.lR.k];
const POSE={
  idle(t){const b=Math.sin(t*2.4);return[[0,0,0],[.04+b*.015,0,0],[-.04,Math.sin(t*.7)*.12,0],[b*.05,0,.16],[-.25,0,0],[-b*.05,0,-.16],[-.25,0,0],[0,0,.05],[.05,0,0],[0,0,-.05],[.05,0,0],Math.abs(b)*.012]},
  bounce(t){const b=Math.abs(Math.sin(t*5));return[[.06,0,0],[.12,0,0],[-.1,0,0],[-.35-b*.2,0,.3],[-1.3,0,0],[-.35-b*.2,0,-.3],[-1.3,0,0],[-.28+b*.1,0,.09],[.5-b*.25,0,0],[-.28+b*.1,0,-.09],[.5-b*.25,0,0],b*.09-.03]},
  run(t){const s=Math.sin(t*13),c=Math.cos(t*13);return[[.16,s*.12,0],[.1,-s*.2,0],[-.18,s*.1,0],[-s*1.05,0,.12],[-1.35,0,0],[s*1.05,0,-.12],[-1.35,0,0],[s*1.05,0,0],[.5+Math.max(0,c)*1.1,0,0],[-s*1.05,0,0],[.5+Math.max(0,-c)*1.1,0,0],Math.abs(c)*.07]},
  wind(){return[[-.12,-.35,0],[-.12,.3,0],[.16,0,0],[-.9,0,.7],[-.4,0,0],[.8,0,-.7],[-.4,0,0],[-.22,0,0],[.25,0,0],[1.1,0,0],[1.35,0,0],0]},
  kick(){return[[-.16,.4,0],[.26,-.35,0],[-.1,0,0],[.85,0,.8],[-.3,0,0],[-1,0,-.8],[-.3,0,0],[.12,0,0],[.12,0,0],[-1.55,0,0],[.06,0,0],.04]},
  ready(t){const b=Math.sin(t*3.2);return[[.22,0,b*.05],[.2,0,-b*.05],[-.34,0,0],[-.5,0,.95+b*.06],[-.75,0,0],[-.5,0,-.95+b*.06],[-.75,0,0],[-.62,0,.3],[.95,0,0],[-.62,0,-.3],[.95,0,0],-.1+Math.abs(b)*.03]},
  dive(){return[[0,0,0],[-.12,0,0],[-.1,0,0],[-.12,0,2.95],[-.05,0,0],[-.12,0,-2.95],[-.05,0,0],[.35,0,.12],[.55,0,0],[-.45,0,-.1],[.85,0,0],0]},
  joy(t){const b=Math.abs(Math.sin(t*6));return[[-.04,Math.sin(t*3)*.25,0],[-.08,0,0],[-.2,0,Math.sin(t*6)*.08],[-.15,0,2.55+b*.25],[-.35,0,0],[-.15,0,-2.55-b*.25],[-.35,0,0],[-.5*b,0,.12],[.9*b,0,0],[-.2*b,0,-.12],[.6*b,0,0],b*.36]},
  plane(t){const s=Math.sin(t*12),c=Math.cos(t*12);return[[.2,0,Math.sin(t*3)*.22],[.05,0,0],[-.2,0,0],[0,0,1.5],[-.05,0,0],[0,0,-1.5],[-.05,0,0],[s*.95,0,0],[.5+Math.max(0,c),0,0],[-s*.95,0,0],[.5+Math.max(0,-c),0,0],Math.abs(c)*.07]},
  clap(t){const c=Math.sin(t*11)*.17;return[[0,0,0],[.02,0,0],[-.08,Math.sin(t*2)*.1,0],[-1.25,-.38-c,0],[-.75,0,0],[-1.25,.38+c,0],[-.75,0,0],[0,0,.05],[.04,0,0],[0,0,-.05],[.04,0,0],Math.abs(Math.sin(t*5.5))*.05]},
  sad(t){return[[.05,0,0],[.22,0,0],[.42,Math.sin(t*1.6)*.12,0],[-2.05,-.45,.2],[-2,0,0],[-2.05,.45,-.2],[-2,0,0],[0,0,.06],[.06,0,0],[0,0,-.06],[.06,0,0],0]},
  cup(t){const b=Math.sin(t*4);return[[-.05,b*.12,0],[-.1,0,0],[-.25,0,0],[-2.75,-.2,.05],[-.25,0,0],[-2.75,.2,-.05],[-.25,0,0],[0,0,.1],[.05,0,0],[0,0,-.1],[.05,0,0],Math.abs(b)*.05]}
};
export{POSE,M,L,mesh,cap,ring,sweep};
export function animate(p,t,dt){
  const P=POSE[p.mood](t+p.seed),js=J(p),k=p.snap?1:1-Math.exp(-dt*(p.rate||14));p.snap=0;
  js.forEach((j,i)=>{const r=P[i];j.rotation.x+=(r[0]-j.rotation.x)*k;j.rotation.y+=(r[1]-j.rotation.y)*k;j.rotation.z+=(r[2]-j.rotation.z)*k});
  p.hip.position.y+=(.62+P[11]-p.hip.position.y)*k;
  const bl=((t+p.seed*3)%3.7)<.12?.12:1.25;p.lids.forEach(e=>e.scale.y=bl);
}

/* مسارٌ مستطيل بزوايا دائرية تُبنى عليه المدرّجات واللوحات والجمهور */
function ring(hw,hd,r,n=120){const P=[],per=[];const seg=(x,z,nx,nz)=>P.push({x,z,nx,nz});
  const cs=[[hw-r,hd-r,0],[-(hw-r),hd-r,1],[-(hw-r),-(hd-r),2],[hw-r,-(hd-r),3]];
  cs.forEach(([cx,cz,q],i)=>{for(let k=0;k<=10;k++){const a=(q+k/10)*Math.PI/2;seg(cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a))}});
  P.push(P[0]);return P}
function sweep(path,prof,mat,uv){const v=[],u=[];let d=0;
  for(let i=0;i<path.length-1;i++){const a=path[i],b=path[i+1],l=Math.hypot(a.x-b.x,a.z-b.z);
    for(let k=0;k<prof.length-1;k++){const p=(s,q)=>[s.x+s.nx*q[0],q[1],s.z+s.nz*q[0]],A=p(a,prof[k]),B=p(b,prof[k]),C=p(b,prof[k+1]),D=p(a,prof[k+1]);
      v.push(...A,...B,...C,...A,...C,...D);const s0=d/(uv||1),s1=(d+l)/(uv||1);u.push(s0,0,s1,0,s1,1,s0,0,s1,1,s0,1)}d+=l}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();const m=new T.Mesh(g,mat);return m}

export function build(o){
  const S=new T.Scene(),W={S,u:{time:{value:0},ex:{value:.15},side:{value:0}}};
  S.fog=new T.Fog('#4B5C97',46,130);
  // سماء الغروب
  const sky=new T.Mesh(new T.SphereGeometry(170,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}void main(){float y=p.y;vec3 a=vec3(.96,.62,.36),b=vec3(.62,.36,.52),c=vec3(.16,.2,.44),d=vec3(.05,.08,.23);vec3 k=mix(a,b,smoothstep(.0,.16,y));k=mix(k,c,smoothstep(.12,.36,y));k=mix(k,d,smoothstep(.3,.9,y));vec2 g=floor(vec2(atan(p.z,p.x)*70.,y*90.));k+=step(.992,h(g))*smoothstep(.25,.5,y)*.7;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}));S.add(sky);
  S.add(new T.HemisphereLight('#D5E2FF','#5F7F4B',1.75));
  const sun=new T.DirectionalLight('#FFE9C9',2.5);sun.position.set(-9,17,9);sun.target.position.set(0,0,-3);S.add(sun,sun.target);W.sun=sun;
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:4,far:45});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;
  const rim=new T.DirectionalLight('#8FB4FF',1);rim.position.set(8,9,-16);S.add(rim);
  // العشب
  const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d'),sz=56,px=1024/sz,X=v=>(v+sz/2)*px;
  for(let i=0;i<14;i++){x.fillStyle=i%2?'#5FAE4E':'#54A045';x.fillRect(0,i*1024/14,1024,1024/14+1)}
  for(let i=0;i<26000;i++){x.fillStyle=Math.random()<.5?'rgba(255,255,200,.05)':'rgba(10,50,10,.06)';x.fillRect(Math.random()*1024,Math.random()*1024,1.500,3)}
  x.strokeStyle='#F6FBEF';x.lineWidth=.13*px;const R=(a,b,w,h)=>x.strokeRect(X(a),X(b),w*px,h*px);R(-17,-8,34,34);R(-10,-8,20,11);R(-6.2,-8,12.4,4.200);x.beginPath();x.arc(X(0),X(0),4.600,.72,Math.PI-.72);x.stroke();x.fillStyle='#F6FBEF';x.beginPath();x.arc(X(0),X(0),.13*px,0,7);x.fill();x.beginPath();x.arc(X(0),X(18),5*px,0,7);x.stroke();
  const gt=new T.CanvasTexture(c);gt.colorSpace=T.SRGBColorSpace;gt.anisotropy=8;
  const gr=new T.Mesh(new T.PlaneGeometry(sz,sz),L('#fff',{map:gt}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;S.add(gr);
  const ap=new T.Mesh(new T.PlaneGeometry(190,190),L('#7A4A3A'));ap.rotation.x=-Math.PI/2;ap.position.y=-.05;S.add(ap);
  // المدرّجات
  const off=2,G=new T.Group();G.position.z=5;S.add(G);const path=ring(21,21,9),rows=11,prof=[[off,0],[off,1.500]];
  for(let i=0;i<rows;i++){prof.push([off+(i+1)*1.05,1.5+i*.62],[off+(i+1)*1.05,1.5+(i+1)*.62])}prof.push([off+rows*1.05+3,1.5+rows*.62],[off+rows*1.05+3,0]);
  G.add(sweep(path,prof,L('#5D6FA6',{side:T.DoubleSide})));
  G.add(sweep(path,[[off+rows*1.05+3,13.2],[off+rows*1.05-3.500,14.2],[off+rows*1.05-3.500,14.7],[off+rows*1.05+3,14]],new T.MeshBasicMaterial({color:'#8E9BC9',side:T.DoubleSide})));
  G.add(sweep(path,[[off+rows*1.05-3.600,14.15],[off+rows*1.05-3.600,14.55]],new T.MeshBasicMaterial({color:'#FFF1C9',side:T.DoubleSide,fog:false})));
  // لوحات الإعلان
  const ac=document.createElement('canvas');ac.width=2048;ac.height=128;const a=ac.getContext('2d');['#C23C3F','#E8B13F','#6E9763','#DB7A45'].forEach((k,i)=>{a.fillStyle=k;a.fillRect(i*512,0,512,128);a.fillStyle=i===1?'#38201A':'#FFFDF9';a.font='800 74px "Baloo Bhaijaan 2",Tahoma';a.textAlign='center';a.textBaseline='middle';a.direction='rtl';a.fillText(['منصّة خُطّة','فكّر ثم سدّد','معاً نتعلّم','العب بذكاء'][i],i*512+256,70)});
  const at=new T.CanvasTexture(ac);at.colorSpace=T.SRGBColorSpace;at.wrapS=T.RepeatWrapping;at.anisotropy=8;
  const ads=sweep(path.map(p=>({...p})),[[.2,.02],[.2,1.12]],new T.MeshBasicMaterial({map:at,side:T.BackSide,color:'#E6E6E6'}),18);G.add(ads);
  { // تُقلب الكتابة لتُقرأ من داخل الملعب
    const u=ads.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i));ads.material.side=T.DoubleSide}
  // الجمهور: نسخٌ مكرّرة يحرّكها المعالج الرسومي وحده
  const pts=[];for(let r=0;r<rows;r++){let acc=0;const d=off+r*1.05+.5,y=1.5+r*.62;for(let i=0;i<path.length-1;i++){const p=path[i],q=path[i+1],ax=p.x+p.nx*d,az=p.z+p.nz*d,bx=q.x+q.nx*d,bz=q.z+q.nz*d,l=Math.hypot(ax-bx,az-bz);while(acc<l){const f=acc/l;if(Math.random()<.93)pts.push([ax+(bx-ax)*f,y,az+(bz-az)*f,p.nx,p.nz]);acc+=.98}acc-=l}}
  for(let i=pts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pts[i],pts[j]]=[pts[j],pts[i]]}
  const N=pts.length,bg=new T.CapsuleGeometry(.24,.42,2,6),hg=new T.SphereGeometry(.2,7,6),bm=L('#fff'),hm=L('#fff');
  const wob=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:W.u.time,uE:W.u.ex,uS:W.u.side});s.vertexShader='uniform float uT,uE,uS;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 ip=vec3(instanceMatrix[3]);float sd=fract(sin(dot(ip.xz,vec2(12.98,78.23)))*4375.5);float who=uS==0.?1.:smoothstep(-2.,2.,ip.x*uS);float e=mix(.1,uE,who);transformed.y+=abs(sin(uT*(4.5+sd*3.)+sd*6.3))*e*.75;transformed.x+=sin(uT*2.+sd*9.)*.05*e;')}};wob(bm);wob(hm);
  const bI=new T.InstancedMesh(bg,bm,N),hI=new T.InstancedMesh(hg,hm,N),m4=new T.Matrix4(),col=new T.Color(),sk=['#C68B59','#A86B3C','#D9A066','#8D5524'];
  const cols=o.cols,neu=['#FFFDF9','#F5DFB4','#E9C9A4'];
  pts.forEach((p,i)=>{m4.makeTranslation(p[0],p[1]+.42,p[2]);bI.setMatrixAt(i,m4);const side=cols.length===2?(p[0]>0?cols[0]:cols[1]):cols[i*7%cols.length];bI.setColorAt(i,col.set(Math.random()<.62?side:neu[i%3]));
    m4.makeTranslation(p[0],p[1]+1.05,p[2]);hI.setMatrixAt(i,m4);hI.setColorAt(i,col.set(Math.random()<.35?neu[i%2]:sk[i%4]))});G.add(bI,hI);W.N=N;W.thin=()=>{const k=Math.max(500,Math.floor(bI.count*.6));bI.count=hI.count=k};bI.frustumCulled=hI.frustumCulled=false;
  // أبراج الإنارة
  const gc=document.createElement('canvas');gc.width=gc.height=128;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(64,64,2,64,64,64);gg.addColorStop(0,'#fff');gg.addColorStop(.18,'rgba(255,244,214,.85)');gg.addColorStop(.5,'rgba(255,226,160,.2)');gg.addColorStop(1,'rgba(255,220,150,0)');gx.fillStyle=gg;gx.fillRect(0,0,128,128);const gl=new T.CanvasTexture(gc);W.glow=gl;
  for(const[sx,sz2]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const t=new T.Group();t.position.set(sx*27,0,5+sz2*27);const pole=new T.Mesh(new T.CylinderGeometry(.35,.55,24,8),L('#C9D0E4'));pole.position.y=12;t.add(pole);const pan=new T.Mesh(new T.BoxGeometry(6,3.4,.5),new T.MeshBasicMaterial({color:'#FFF6DC',fog:false}));pan.position.y=25;t.add(pan);t.lookAt(0,0,5);S.add(t);
    const s=new T.Sprite(new T.SpriteMaterial({map:gl,blending:T.AdditiveBlending,depthWrite:false,fog:false,opacity:.9}));s.scale.set(19,19,1);s.position.set(sx*26.5,25,5+sz2*26.5);S.add(s)}
  // المرمى والشبكة المرنة
  const post=M('#FFFFFF',{roughness:.35}),{w,h,z,d}=GOAL,pr=.075;
  const bar=(ax,ay,az,bx,by,bz,r=pr)=>{const A=V(ax,ay,az),B=V(bx,by,bz),m=mesh(new T.CylinderGeometry(r,r,A.distanceTo(B),12),post);m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize());S.add(m)};
  bar(-w/2,0,z,-w/2,h,z);bar(w/2,0,z,w/2,h,z);bar(-w/2-pr,h,z,w/2+pr,h,z);for(const s of[-1,1]){bar(s*w/2,h,z,s*w/2,h,z-.8,.04);bar(s*w/2,h,z-.8,s*w/2,0,z-d,.04)}bar(-w/2,0,z-d,w/2,0,z-d,.04);
  const nx=40,ny=16,base=[],id=[],net=new T.BufferGeometry();
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const f=j/ny;base.push((i/nx-.5)*w,f*h,z-d+(d-.8)*f)}
  const at2=(i,j)=>j*(nx+1)+i;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){if(i<nx)id.push(at2(i,j),at2(i+1,j));if(j<ny)id.push(at2(i,j),at2(i,j+1))}
  net.setAttribute('position',new T.Float32BufferAttribute(base.slice(),3));net.setIndex(id);const nm=new T.LineBasicMaterial({color:'#FFFFFF',transparent:true,opacity:.62});const nl=new T.LineSegments(net,nm);nl.frustumCulled=false;S.add(nl);
  const sd=[];for(const s of[-1,1])for(let k=0;k<=8;k++){const f=k/8,zb=z-d+(d-.8)*f;sd.push(s*w/2,f*h,z,s*w/2,f*h,zb);sd.push(s*w/2,0,z-d*f,s*w/2,h*Math.min(1,(1-f)*d/(d-.8)),z-d*f)}for(let k=0;k<=nx;k++){const q=(k/nx-.5)*w;sd.push(q,h,z,q,h,z-.8)}for(let k=1;k<4;k++)sd.push(-w/2,h,z-.2*k,w/2,h,z-.2*k);
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sd,3));S.add(new T.LineSegments(sg,nm));
  W.hit=(x0,y0,f)=>{W.nt=0;W.nh=[x0,y0,f]};
  W.netTick=dt=>{if(!W.nh)return;W.nt+=dt;const[a0,b0,f]=W.nh,t=W.nt,am=f*Math.exp(-t*2.6)*Math.cos(t*9),p=net.attributes.position;for(let i=0;i<p.count;i++){const X0=base[i*3],Y0=base[i*3+1],r=((X0-a0)**2+(Y0-b0)**2),e=Math.min(1,(w/2-Math.abs(X0))*2)*Math.min(1,Y0*3+.2);p.setZ(i,base[i*3+2]-am*Math.exp(-r*.55)*e-Math.sin(t*14-Math.sqrt(r)*3)*.05*Math.exp(-t*2)*e)}p.needsUpdate=true;if(t>3)W.nh=null};
  // الكرة: خماسيات حقيقية بالحساب
  const bc=document.createElement('canvas');bc.width=512;bc.height=256;const b=bc.getContext('2d'),im=b.createImageData(512,256),ph=(1+Math.sqrt(5))/2,dirs=[];for(const s of[-1,1])for(const q of[-1,1]){dirs.push([0,s,q*ph],[s,q*ph,0],[q*ph,0,s])}const ln=Math.hypot(1,ph);
  for(let j=0;j<256;j++)for(let i=0;i<512;i++){const th=j/256*Math.PI,f=i/512*Math.PI*2,vx=-Math.cos(f)*Math.sin(th),vy=Math.cos(th),vz=Math.sin(f)*Math.sin(th);let m1=0,m2=0;for(const D of dirs){const q=(vx*D[0]+vy*D[1]+vz*D[2])/ln;if(q>m1){m2=m1;m1=q}else if(q>m2)m2=q}const k=m1>.94?40:m1-m2<.012?150:250,q=(j*512+i)*4;im.data[q]=k;im.data[q+1]=k;im.data[q+2]=k===40?52:k;im.data[q+3]=255}b.putImageData(im,0,0);const bt=new T.CanvasTexture(bc);bt.colorSpace=T.SRGBColorSpace;
  W.ballM=M('#fff',{map:bt,roughness:.4});W.ball=mesh(new T.SphereGeometry(.17,28,20),W.ballM,0,.17,0);S.add(W.ball);
  // أثر الكرة
  W.trail=[];for(let i=0;i<14;i++){const s=new T.Sprite(new T.SpriteMaterial({map:gl,color:'#FFF3D0',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));S.add(s);W.trail.push(s)}
  // القصاصات
  const cn=420,cg=new T.InstancedMesh(new T.PlaneGeometry(.075,.12),new T.MeshBasicMaterial({side:T.DoubleSide}),cn),cp=[];cg.frustumCulled=false;cg.visible=false;S.add(cg);for(let i=0;i<cn;i++)cg.setColorAt(i,col.set('#fff'));
  W.confetti=(o2)=>{cg.visible=true;W.ct=0;for(let i=0;i<cn;i++){const a=Math.random()*7,sp=2+Math.random()*o2.v;cp[i]={x:o2.x+(Math.random()-.5)*(o2.s||1),y:o2.y,z:o2.z+(Math.random()-.5)*(o2.s||1),vx:Math.cos(a)*sp*.55,vy:3+Math.random()*o2.v,vz:Math.sin(a)*sp*.55,r:Math.random()*6,s:3+Math.random()*7};cg.setColorAt(i,col.set(o2.cols[i%o2.cols.length]))}cg.instanceColor.needsUpdate=true};
  const eu=new T.Euler(),qt=new T.Quaternion(),one=V(1,1,1),pv=V(0,0,0);
  W.confTick=dt=>{if(!cg.visible)return;W.ct+=dt;const dr=Math.exp(-dt*1.9);for(let i=0;i<cn;i++){const p=cp[i];p.vx*=dr;p.vz*=dr;p.vy=Math.max(-1.5,p.vy*dr-6.500*dt);p.x+=p.vx*dt+Math.sin(W.ct*3+i)*.008;p.y=Math.max(.02,p.y+p.vy*dt);p.z+=p.vz*dt;if(p.y>.03)p.r+=p.s*dt;m4.compose(pv.set(p.x,p.y,p.z),qt.setFromEuler(eu.set(p.y>.03?p.r:Math.PI/2,p.r*.7,0)),one);cg.setMatrixAt(i,m4)}cg.instanceMatrix.needsUpdate=true;if(W.ct>9)cg.visible=false};
  // الكأس ومنصّته
  const cup=new T.Group(),gold=M('#F2B632',{metalness:.55,roughness:.28,emissive:'#7A4A00',emissiveIntensity:.35});cup.add(mesh(new T.LatheGeometry([[.0,0],[.17,0],[.17,.07],[.05,.12],[.045,.24],[.1,.3],[.2,.44],[.235,.66],[.215,.66],[.18,.46],[0,.34]].map(p=>new T.Vector2(...p)),28),gold));for(const s of[-1,1]){const t=mesh(new T.TorusGeometry(.105,.022,8,18),gold,s*.255,.52);cup.add(t)}cup.visible=false;S.add(cup);W.cup=cup;
  const pod=new T.Group();const pd=mesh(new T.CylinderGeometry(2.7,2.9,.34,40),M('#F5DFB4'),0,.17);pd.receiveShadow=true;pod.add(pd);const p2=mesh(new T.CylinderGeometry(2.72,2.72,.09,40),M('#C23C3F'),0,.3);pod.add(p2);pod.visible=false;S.add(pod);W.pod=pod;
  return W}
export{T};
