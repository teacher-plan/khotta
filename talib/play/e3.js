// عالم الألعاب ثلاثي الأبعاد: الإضاءة والمواد والشخصيات والمباني، مبنيّة كلها بالكود من ألوان الهوية
const E3=(()=>{const T=THREE,INK='#12315C',GLOSS=window.GAME_STYLE==='gloss'; // gloss: بلاستيك لامع بلا خطوط
const R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,alpha:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const bend={value:new T.Vector2(0,0)};
const gm=new T.DataTexture(new Uint8Array([140,205,255]),3,1,T.RedFormat);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
// الأفق المنحني: تهبط الأشياء البعيدة وتميل مع الطريق
const curve=(m,o)=>{m.onBeforeCompile=s=>{s.uniforms.uB=bend;s.vertexShader='uniform vec2 uB;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{float q=min(0.,mvPosition.z+9.);mvPosition.xy+=uB*q*q;gl_Position=projectionMatrix*mvPosition;}');if(o)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*'+o.toFixed(3)+';');};m.customProgramCacheKey=()=>'b'+(o||0);return m;};
const toon=o=>curve(GLOSS?new T.MeshStandardMaterial({roughness:.36,metalness:0,...o}):new T.MeshToonMaterial({gradientMap:gm,...o})),flat=o=>curve(new T.MeshBasicMaterial(o));
const VC=toon({vertexColors:true}),line=w=>GLOSS?new T.MeshBasicMaterial({visible:false}):curve(new T.MeshBasicMaterial({color:INK,side:T.BackSide}),w),LN={};
// قطعة: [شكل، لون، موضع، دوران، تحجيم] ← تُدمج القطع في مجسّم واحد
function kit(L){return T.mergeGeometries(L.map(([g,col,p,r,s])=>{g=g.index?g.toNonIndexed():g.clone();if(s)g.scale(...(Array.isArray(s)?s:[s,s,s]));if(r){g.rotateX(r[0]);g.rotateZ(r[2]);g.rotateY(r[1]);}if(p)g.translate(...p);g.deleteAttribute('uv');const k=new T.Color(col),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g;}));}
function mesh(L,ol,sh=true){const g=Array.isArray(L)?kit(L):L,m=new T.Mesh(g,VC);m.castShadow=sh;m.receiveShadow=true;if(ol&&!GLOSS){const o=new T.Mesh(g,LN[ol]=LN[ol]||line(ol));m.add(o);}return m;}
const box=(w,h,d,r)=>r===0?new T.BoxGeometry(w,h,d):new T.RoundedBoxGeometry(w,h,d,2,r||Math.min(w,h,d)*.14),sph=(r,a,b)=>new T.SphereGeometry(r,a||20,b||14),cyl=(a,b,h,n)=>new T.CylinderGeometry(a,b,h,n||16),cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);
const ctex=(w,h,d,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;d(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;if(rx)t.repeat.set(rx,ry);t.anisotropy=8;return t;};
/* ── الرفاق ── */
const LOOK={salem:{sk:'#C98E62',g:'#FFFFFF',cap:'#FFFFFF',band:'#C7372F',d1:'#2A3A7C',d2:'#E5605A'},hamad:{sk:'#B07848',g:'#DDBB8A',cap:'#FBF6E6',band:'#2E8B57',d1:'#E5A92B',d2:'#2E8B57'},noura:{sk:'#D39A6A',g:'#F2B33D',hj:'#F27B5E'},maryam:{sk:'#D39A6A',g:'#1F9090',hj:'#FFFFFF',gl:1},
 majid:{sk:'#8A5736',g:'#FFFFFF',ms:'#2F9E8F',band:'#2F9E8F',d1:'#FFE08A'},azzan:{sk:'#A86F47',g:'#F7EFDD',ms:'#B23A48',band:'#B23A48',d1:'#F7DDA0',kh:1},
 said:{sk:'#DDB08A',g:'#A9D3F0',cap:'#FFFFFF',band:'#2470B8',d1:'#2470B8',d2:'#F2B33D',gl:'#12315C'},yousuf:{sk:'#C08457',g:'#C9B6E8',cap:'#FBF6FF',band:'#6A4BB8',d1:'#E2618B',d2:'#6A4BB8',aid:1},
 shaikha:{sk:'#B57A50',g:'#7A4FC2',hj:'#E9DBFF',em:'#FFD25E'},reem:{sk:'#E0B792',g:'#F0769A',hj:'#23427A',em:'#FFFFFF'},aisha:{sk:'#85512F',g:'#3FA35B',hj:'#FFD25E',em:'#C7372F'},hind:{sk:'#C99064',g:'#2F6FC4',hj:'#BFE9F5',em:'#BFE9F5',gl:'#C7372F'}};
function hero(name){const L=LOOK[name],G=new T.Group(),b=new T.Group();G.add(b);const O=.022;
  const lath=p=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),24),P=[];
  P.push([lath([[.001,.27],[.45,.27],[.47,.32],[.41,.7],[.33,1.08],[.24,1.24],[.12,1.3],[.001,1.31]]),L.g]);
  if(!L.hj)P.push([box(.035,.3,.03),L.band,[0,1.08,.325],[-.12,0,0]],[sph(.035,8,6),L.band,[0,.92,.36]]);
  if(L.em){P.push([new T.CylinderGeometry(.462,.475,.07,28,1,true),L.em,[0,.4,0]]);for(let i=0;i<4;i++)P.push([box(.09,.09,.03),L.em,[0,1.06-i*.14,.335+i*.028],[-.16,0,.785]]);}
  if(L.kh)P.push([new T.CylinderGeometry(.405,.425,.07,28,1,true),'#8A5A32',[0,.74,0]],[box(.09,.2,.05),'#C9CFD8',[0,.84,.42]],[box(.1,.16,.05),'#DDE2EA',[.02,.68,.44]],[box(.14,.09,.05),'#DDE2EA',[.07,.59,.45],[0,0,-.4]]);
  const body=mesh(P,O);b.add(body);
  const bag=mesh([[box(.56,.6,.26,.1),'#FF7A2F',[0,.92,-.38]],[box(.38,.26,.1,.04),'#FFC53D',[0,.8,-.52]],[cyl(.05,.05,.16),'#FF7A2F',[0,1.24,-.38],[0,0,1.57]]],O);b.add(bag);
  const h=new T.Group();h.position.y=1.62;b.add(h);const H=[[sph(.37),L.sk]];
  if(L.hj){H.push([sph(.43),L.hj,[0,.03,-.09]],[lath([[.001,-.42],[.46,-.42],[.44,-.3],[.34,-.12],[.3,0]]),L.hj,[0,-.03,-.03]],[new T.TorusGeometry(.33,.055,10,28),L.hj,[0,0,.12]]);}
  else H.push([sph(.09,12,8),L.sk,[-.37,-.02,0]],[sph(.09,12,8),L.sk,[.37,-.02,0]],[new T.SphereGeometry(.385,20,12,0,6.3,1.1,.75),'#2A1C16',[0,0,-.03]]);
  if(L.aid)H.push([sph(.045,8,6),'#FF7A2F',[-.43,.04,-.03]]);
  h.add(mesh(H,O));
  if(L.ms){const t=ctex(64,128,(x,w,q)=>{x.fillStyle=L.ms;x.fillRect(0,0,w,q);x.fillStyle=L.d1;[22,56,90].forEach(y=>x.fillRect(0,y,w,9));}),k=new T.Mesh(new T.CylinderGeometry(.37,.415,.27,28,1,true),toon({map:t}));k.position.y=.25;k.rotation.z=.05;k.castShadow=true;h.add(k);
    h.add(mesh([[new T.SphereGeometry(.37,24,8,0,6.3,0,1.57),L.ms,[0,.38,0],null,[1,.3,1]],[box(.2,.13,.07,.03),L.ms,[.4,.36,.04],[0,0,-.5]]],O*.6));const ol=new T.Mesh(new T.CylinderGeometry(.37,.415,.27,28,1,true),line(O));ol.position.y=.25;ol.rotation.z=.05;h.add(ol);}
  if(L.cap){const t=ctex(512,96,(x,w,q)=>{x.fillStyle=L.cap;x.fillRect(0,0,w,q);x.fillStyle=L.band;x.fillRect(0,q-20,w,20);for(let i=0;i<20;i++){const a=i*w/20+13;x.fillStyle=L.d1;x.beginPath();x.arc(a,56,6,0,7);x.fill();x.fillStyle=L.d2;x.beginPath();x.moveTo(a-8,34);x.lineTo(a,18);x.lineTo(a+8,34);x.fill();}});
    const k=new T.Mesh(new T.CylinderGeometry(.35,.392,.27,28,1,true),toon({map:t}));k.position.y=.24;k.castShadow=true;h.add(k);const tp=mesh([[new T.SphereGeometry(.35,24,8,0,6.3,0,1.57),L.cap,[0,.373,0],null,[1,.24,1]]],0);h.add(tp);const ol=new T.Mesh(new T.CylinderGeometry(.35,.392,.27,28,1,true),line(O));ol.position.y=.24;h.add(ol);}
  const GL=L.gl===1?'#1A1420':L.gl,F=[];[-1,1].forEach(d=>{F.push([sph(.085,14,10),'#FFFFFF',[d*.135,.03,.325],null,[1,1.15,.5]],[sph(.045,10,8),'#1A1420',[d*.13,.025,.37],null,[1,1.1,.5]],[sph(.014,6,5),'#FFFFFF',[d*.13+.018,.05,.392]],[cap(.016,.1),'#2A1C16',[d*.14,.155,.335],[0,0,1.57+d*.12]],[sph(.05,8,6),'#E88A72',[d*.23,-.1,.27],null,[1,.6,.4]]);if(L.gl)F.push([new T.TorusGeometry(.112,.014,8,24),GL,[d*.135,.03,.375]]);});
  if(L.gl)F.push([box(.06,.014,.014,0),GL,[0,.04,.385]]);h.add(mesh(F,0,false));
  const mouth=mesh([[new T.CircleGeometry(.1,18,Math.PI,Math.PI),'#7A1E1E',[0,-.1,.372]],[new T.PlaneGeometry(.15,.03),'#FFFFFF',[0,-.118,.374]]],0,false);h.add(mouth);
  const arm=[-1,1].map(d=>{const a=new T.Group();a.position.set(d*.3,1.15,0);a.add(mesh([[cap(.088,.34),L.g,[0,-.22,0]],[sph(.09,12,8),L.sk,[0,-.47,0]]],O));b.add(a);return a;});
  const leg=[-1,1].map(d=>{const a=new T.Group();a.position.set(d*.16,.42,0);a.add(mesh([[cyl(.08,.075,.3,10),L.sk,[0,-.15,0]],[box(.2,.13,.32,.06),'#6B3E22',[0,-.34,.05]]],O));b.add(a);return a;});
  const lerp=(o,k,v,f)=>o[k]+=(v-o[k])*f;
  // الحركات: run, jump, cheer, oops, idle, ride
  G.act=(k,t,dt)=>{const f=Math.min(1,dt*14),s=Math.sin(t*12.5),c=Math.cos(t*12.5);let y=0,ax=[0,0],az=[.22,.22],lg=[0,0],tl=0,hx=0,hz=0;
    if(k==='run'){lg=[s*.95,-s*.95];ax=[-s*1.05,s*1.05];y=Math.abs(c)*.1;tl=.14;}else if(k==='jump'){lg=[-.8,.55];ax=[-.5,-.5];az=[1.9,1.9];tl=.1;}
    else if(k==='cheer'){const j=Math.abs(Math.sin(t*7));y=j*.35;az=[2.65+s*.12,2.65-s*.12];lg=[-.2*j,.2*j];}else if(k==='oops'){az=[.5,.5];ax=[-.3,-.3];hx=.35;hz=Math.sin(t*9)*.14;}
    else if(k==='think'){ax=[-2.1,0];az=[-.3,.2];hz=.12;y=Math.sin(t*2)*.012;}else if(k==='ride'){az=[1.4+s*.1,1.4-s*.1];hz=Math.sin(t*3)*.08;}else{az=[.24,.24];y=Math.sin(t*2.4)*.015;hz=Math.sin(t*1.3)*.05;}
    b.position.y=y;lerp(b.rotation,'x',tl,f);const q=k==='run'?1:f;[0,1].forEach(i=>{const d=i?1:-1;lerp(arm[i].rotation,'x',ax[i],q);lerp(arm[i].rotation,'z',d*az[i],f);lerp(leg[i].rotation,'x',lg[i],q);});lerp(h.rotation,'x',hx,f);lerp(h.rotation,'z',hz,f);mouth.scale.y+=((k==='oops'?-.45:k==='think'?.25:1)-mouth.scale.y)*f;};
  return G;}
/* ── المشهد ── */
const LEAF=(()=>{const g=new T.ConeGeometry(.34,2.3,5,5);g.scale(1,1,.16);g.translate(0,1.15,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)+y*y*.27);p.setY(i,y*(1-y*.1));}g.computeVertexNormals();return g;})();
const starG=(r,d)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.13,bevelThickness:r*.13,bevelSegments:2});g.translate(0,0,-d/2);return g;};
const SAND='#EFCB8B',W1='#F3D6A4',W2='#E4BA7E';
const cren=(x,y,z,w,d,n,col)=>{const L=[];for(let i=0;i<n;i++)for(const k of[-1,1]){L.push([box(w/n*.55,.34,.22,0),col,[x-w/2+w/n*(i+.5),y,z+k*(d/2-.11)]],[box(.22,.34,d/n*.55,0),col,[x+k*(w/2-.11),y,z-d/2+d/n*(i+.5)]]);}return L;};
const ring=(x,y,z,r,n,col)=>Array.from({length:n},(_,i)=>{const a=i*6.283/n;return [box(.34,.36,.24,0),col,[x+Math.sin(a)*(r-.12),y,z+Math.cos(a)*(r-.12)],[0,a,0]];});
const arch=(w,h,x,y,z,col)=>[[box(w,h,.06,0),col,[x,y+h/2,z]],[cyl(w/2,w/2,.06,20),col,[x,y+h,z],[1.571,0,0]]];
const PROP={
  palm:()=>{const L=[];let x=0,y=0;for(let i=0;i<8;i++){L.push([cyl(.16,.24,.62,8),i%2?'#A8703C':'#935F30',[x,y+.3,0],[0,0,-i*.035]]);y+=.56;x+=i*.035;}for(let i=0;i<9;i++)L.push([LEAF,i%2?'#2FA36B':'#48C486',[x,y+.02,0],[.72+(i%3)*.12,i*.698,0]]);for(let i=0;i<5;i++)L.push([sph(.14,8,6),'#C2500F',[x+Math.cos(i*1.256)*.27,y-.22,Math.sin(i*1.256)*.27]]);return L;},
  fort:()=>[[box(5.4,3.2,3.6,0),W2,[1.4,1.6,0]],...cren(1.4,3.36,0,5.4,3.6,6,W2),[cyl(1.55,1.75,5.4,20),W1,[-2,2.7,.7]],[cyl(1.7,1.7,.3,20),W2,[-2,5.35,.7]],...ring(-2,5.66,.7,1.7,11,W1),...arch(1.1,1.2,1.7,0,1.82,'#7A4A22'),...arch(.36,.5,0,1.9,1.82,INK),...arch(.36,.5,3.4,1.9,1.82,INK),...arch(.4,.6,-2,3.2,2.36,INK),...arch(.4,.6,-2,1.3,2.42,INK),[cyl(.05,.05,2.2,6),INK,[-2,6.6,.7]],[box(1.1,.62,.05,0),'#E5484D',[-1.42,7.3,.7]],[box(1.1,.2,.06,0),'#FFFFFF',[-1.42,7.5,.7]],[box(1.1,.2,.06,0),'#2E8B57',[-1.42,7.08,.7]]],
  house:()=>[[box(3.4,2.4,2.8,0),'#FFFFFF',[0,1.2,0]],[box(3.7,.26,3.1,0),'#8CCBFF',[0,2.5,0]],[box(1.5,1.1,1.4,0),'#F6F1E7',[.7,3.1,-.3]],[box(1.7,.18,1.6,0),'#8CCBFF',[.7,3.7,-.3]],...arch(.8,1,0,0,1.42,'#C2500F'),...arch(.5,.55,-1.1,1,1.42,'#5AAEF5'),...arch(.5,.55,1.1,1,1.42,'#5AAEF5')],
  bush:()=>[[new T.IcosahedronGeometry(.6,1),'#48C486',[0,.4,0]],[new T.IcosahedronGeometry(.45,1),'#2FA36B',[.6,.3,.15]],[new T.IcosahedronGeometry(.4,1),'#5FD79A',[-.55,.27,.1]]],
  rock:()=>[[new T.IcosahedronGeometry(.8,0),'#C79A6B',[0,.35,0],[.4,.3,0]],[new T.IcosahedronGeometry(.5,0),'#B48557',[.85,.2,.2]]],
  camel:()=>[[cap(.55,1),'#D9A768',[0,1.75,0],[0,0,1.571]],[sph(.5),'#D9A768',[0,2.25,0],null,[1,.9,.8]],[cap(.2,.9),'#D9A768',[1.25,2.2,0],[0,0,-.5]],[cap(.22,.3),'#D9A768',[1.72,2.86,0],[0,0,1.3]],...[[-.6,-.25],[-.6,.25],[.6,-.25],[.6,.25]].map(([a,b])=>[cyl(.14,.1,1.4,8),'#C89252',[a,.7,b]]),[box(.95,.12,1.16),'#E5484D',[0,2.1,0]],[sph(.045,6,5),'#1A1420',[1.75,2.98,.2]]],
  lamp:()=>[[cyl(.07,.1,3,8),INK,[0,1.5,0]],[box(.5,.6,.5),'#FFC53D',[0,3.2,0]],[new T.ConeGeometry(.45,.4,4),INK,[0,3.65,0],[0,.785,0]]],
  cloud:()=>[[sph(1.1,14,10),'#FFFFFF',[0,0,0]],[sph(.8,12,8),'#FFFFFF',[1.15,-.15,0]],[sph(.7,12,8),'#FFFFFF',[-1.1,-.2,.1]],[sph(.55,12,8),'#FFFFFF',[1.9,-.35,0]]],
  hurd:()=>[[box(.2,1,.2),'#FFFFFF',[-.75,.5,0]],[box(.2,1,.2),'#FFFFFF',[.75,.5,0]],[box(1.9,.42,.22,.08),'#E5484D',[0,.82,0]],...[-.6,0,.6].map(x=>[box(.28,.43,.235,.02),'#FFFFFF',[x,.82,0]])],
  crate:()=>[[box(1.6,1.6,1.6,.1),'#D99A55',[0,.8,0]],...[-1,1].flatMap(d=>[[box(1.66,.2,.1,.03),'#B9773A',[0,.8+d*.65,.8]],[box(.2,1.5,.1,.03),'#B9773A',[d*.7,.8,.8]]]),[box(1.8,.18,.08,.03),'#B9773A',[0,.8,.8],[0,0,.785]]],
};
const proto={},make=(k,o)=>{if(!proto[k])proto[k]=mesh(PROP[k](),o||0);const m=proto[k].clone();return m;};
function hills(r,n,h){const L=[];for(let i=0;i<n;i++){const a=i/n*6.283+Math.sin(i*7)*.05,q=h*(.6+.5*Math.abs(Math.sin(i*2.7)));L.push([new T.ConeGeometry(r*.24,q,5,1),i%2?'#B79AC9':'#A588BE',[Math.sin(a)*r,q/2-2,Math.cos(a)*r],[0,i,0]]);}return new T.Mesh(kit(L),new T.MeshBasicMaterial({vertexColors:true,fog:false}));}
// إضاءةٌ وشمسٌ وظلال تتبع مركز اللعب
function stage(){const s=new T.Scene(),hem=new T.HemisphereLight('#FFFFFF','#E9C48C',1.9),sun=new T.DirectionalLight('#FFF3D6',2.4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const c=sun.shadow.camera;c.left=c.bottom=-13;c.right=c.top=13;c.near=1;c.far=60;sun.shadow.normalBias=.04;s.add(hem,sun,sun.target);if(GLOSS){const pm=new T.PMREMGenerator(R);s.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;s.environmentIntensity=.3;hem.intensity=.8;hem.groundColor.set('#D9A05C');sun.intensity=2.35;sun.shadow.radius=5;}return {s,hem,sun,at:(x,y,z)=>{sun.position.set(x+9,y+17,z+9);sun.target.position.set(x,y,z);}};}
const v=new T.Vector3(),proj=(cam,x,y,z)=>{v.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);const q=Math.min(0,v.z+9);v.x+=bend.value.x*q*q;v.y+=bend.value.y*q*q;v.applyMatrix4(cam.projectionMatrix);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight};};
let dpr=Math.min(1.75,devicePixelRatio||1),ac=0,an=0;
const fit=(cam,sh)=>{const W=innerWidth,H=innerHeight;R.setPixelRatio(dpr);R.setSize(W,H,false);cam.aspect=W/H;cam.setViewOffset(W,H,0,-H*(sh||0),W,H);cam.updateProjectionMatrix();};
// إن تعثّر الهاتف خُفّفت الدقّة ثم الظلال
const render=(s,cam,dt)=>{R.render(s,cam);if(dt>0&&!E3.hq){ac+=dt;if(++an===70){if(ac/an>.027){if(dpr>1){dpr=Math.max(1,dpr-.4);R.setPixelRatio(dpr);R.setSize(innerWidth,innerHeight,false);}else if(R.shadowMap.enabled){R.shadowMap.enabled=false;s.traverse(o=>{if(o.material)o.material.needsUpdate=true;});}}ac=an=0;}}};
const sky=(a,b)=>$('gl').style.background=`linear-gradient(${a} 0%,${b} 48%)`;
return {T,R,bend,toon,flat,VC,mesh,kit,box,sph,cyl,cap,ctex,hero,make,starG,hills,stage,proj,fit,render,sky,cren,arch,W1,W2};
})();
