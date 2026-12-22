/* المنضدة الحرة: أدواتٌ تُسحب وتُدار، والضوء يُحسب لحظياً من مواضعها.
   عنصر المنضدة: {t:نوع, x, y, a:زاوية, pin:ثابت الموضع, aim:[x,y] يدور حول نقطة} */
(()=>{const{s,D,ar,ray,mirror,torch,coin,eye}=LAB;
const PANEL={mirror:{n:'مرآة',k:1},metal:{n:'صينية معدنية',k:.6,c:'#AEB9BC'},wood:{n:'لوح خشب',k:0,c:'#A8764A'},paper:{n:'ورقة بيضاء',k:0,c:'#FAFBFA'}};
const OBJ={coin:'قطعة نقود',star:'نجمة',boat:'قارب'};
const NAME={torch:'مصباح',eye:'عين',head:'زميلك',prot:'منقلة',...OBJ,...Object.fromEntries(Object.entries(PANEL).map(([k,v])=>[k,v.n]))};
const half=i=>i.h||70, gm=i=>{const c=Math.cos(i.a*D)*half(i),q=Math.sin(i.a*D)*half(i);return[i.x-c,i.y-q,i.x+c,i.y+q];};
const isEye=i=>i.t==='eye'||i.t==='head', isObj=i=>i.t in OBJ, R=26;

// شعاعٌ واحد: ينعكس عن المرايا (من وجهها) ويتوقف عند غيرها
function shoot(o,d,items,walls,skip){
  const pts=[o],hits=[];let k=1,last=null,end=null;
  for(let n=0;n<10;n++){let b=null;
    const seg=(g,it)=>{const ex=g[2]-g[0],ey=g[3]-g[1],det=d[0]*ey-d[1]*ex;if(Math.abs(det)<1e-9)return;
      const t=((g[0]-o[0])*ey-(g[1]-o[1])*ex)/det,u=((g[0]-o[0])*d[1]-(g[1]-o[1])*d[0])/det;if(t>1e-3&&u>=0&&u<=1&&(!b||t<b.t))b={t,g,it};};
    walls.forEach(g=>seg(g,null));
    items.forEach(it=>{if(it===last)return;if(PANEL[it.t])seg(gm(it),it);
      else if(it!==skip&&(isObj(it)||isEye(it))){const vx=it.x-o[0],vy=it.y-o[1],p=vx*d[0]+vy*d[1],q=Math.abs(vx*d[1]-vy*d[0]),r=it.t==='head'?52:R;if(p>0&&q<r){const t=p-Math.sqrt(r*r-q*q);if(t>1e-3&&(!b||t<b.t))b={t,it,q};}}});
    if(!b){pts.push([o[0]+d[0]*2400,o[1]+d[1]*2400]);break;}
    o=[o[0]+d[0]*b.t,o[1]+d[1]*b.t];pts.push(o);
    if(!b.g||!b.it){end={it:b.it,d,q:b.q};break;}
    const m=[Math.cos(b.it.a*D),Math.sin(b.it.a*D)],front=d[0]*m[1]-d[1]*m[0]<0,kk=PANEL[b.it.t].k;
    if(!kk||(b.it.t==='mirror'&&!front)){end={it:b.it,d,q:0};break;}
    const dot=d[0]*m[0]+d[1]*m[1];hits.push({p:o,ang:Math.acos(Math.min(1,Math.abs(dot)))/D,m,d0:d,it:b.it});
    d=[2*dot*m[0]-d[0],2*dot*m[1]-d[1]];hits[hits.length-1].d1=d;k*=kk;last=b.it;
  }
  return{pts,hits,end,k};
}
// هل تصل صورة الجسم إلى العين؟ نجرّب كل اتجاهٍ ونأخذ أقلّها انعكاساً وأقربها إلى مركز العين
function sight(ob,e,items,walls){let best=null;const f=[Math.cos(e.a*D),Math.sin(e.a*D)];
  const test=g=>{const d=[Math.cos(g*D),Math.sin(g*D)],r=shoot([ob.x+d[0]*R,ob.y+d[1]*R],d,items,walls,ob);
    if(r.end&&r.end.it===e&&-(r.end.d[0]*f[0]+r.end.d[1]*f[1])>.34){const c=r.hits.length*1000+r.end.q;if(!best||c<best.c)best={...r,c};}};
  for(let g=0;g<360;g+=.4)test(g);return best;}

function icon(t,x,y,k,flip,p,o=1){const g=s('g',{transform:`translate(${x},${y}) scale(${flip?-k:k},${k})`,opacity:o},p);
  if(t==='coin')coin(0,0,26,1,g);
  if(t==='star'){s('rect',{x:-26,y:-26,width:52,height:52,rx:5,fill:'#FFD84D'},g);s('path',{d:'M0,-18 l5,12 13,1 -10,9 3,13 -11,-7 -11,7 3,-13 -10,-9 13,-1 z',fill:'#8A5A00'},g);}
  if(t==='boat'){s('path',{d:'M-34,12 H34 L22,30 H-22 Z',fill:'#C48E5B'},g);s('path',{d:'M-3,-34 V10 M2,-30 L30,6 H2 Z',fill:'#F4F7F6',stroke:'#F4F7F6','stroke-width':3},g);}
  return g;}
function drawItem(it,p,lit,on){
  if(it.t==='torch')torch(it.x,it.y,it.a,on,p);
  else if(it.t==='mirror')mirror(gm(it),1,p);
  else if(PANEL[it.t]){const g=gm(it);s('line',{x1:g[0],y1:g[1],x2:g[2],y2:g[3],stroke:PANEL[it.t].c,'stroke-width':14,'stroke-linecap':'round'},p);}
  else if(isObj(it))icon(it.t,it.x,it.y,1,false,p,lit?1:.22);
  else if(it.t==='eye')eye(it.x,it.y,false,true,p).setAttribute('transform',`translate(${it.x},${it.y}) rotate(${it.a+180}) scale(.95)`);
  else if(it.t==='head'){const g=s('g',{transform:`translate(${it.x},${it.y}) rotate(${it.a+180})`},p);s('ellipse',{rx:46,ry:104,cx:14,fill:'#EAF1F0'},g);s('path',{d:'M-46,-15 l-17,15 17,15 z',fill:'#D8A27A'},g);s('circle',{r:50,fill:'#D8A27A'},g);s('circle',{cx:7,r:44,fill:'#1C7A6E'},g);s('circle',{cx:7,r:29,fill:'none',stroke:'#F4F7F6','stroke-width':5,'stroke-dasharray':'9 8'},g);}
}
function prot(it,p){const r=230,g=s('g',{transform:`translate(${it.x},${it.y}) rotate(${it.a})`},p);s('path',{d:`M${-r},0 A${r},${r} 0 0 1 ${r},0 Z`,fill:'#2B6B66',opacity:.42,stroke:'#8FC0BA','stroke-width':2},g);
  for(let t=5;t<180;t+=5){const c=Math.cos(t*D),q=-Math.sin(t*D),m=t%10===0;s('line',{x1:c*r,y1:q*r,x2:c*(r-(m?20:11)),y2:q*(r-(m?20:11)),stroke:'#B5DAD5','stroke-width':m?3:2},g);if(t%30===0||(m&&innerWidth>860))s('text',{x:c*(r-42),y:q*(r-42)+7,text:ar(t>90?180-t:t),style:innerWidth>860?'font-size:18px':null},g);}}

LAB.bench=v=>{const I=v.items,W=v.walls||[],[w,h]=v.box=v.free?LAB.size():[1000,640];s('g');
  if(v.back)v.back();
  I.filter(i=>i.t==='prot').forEach(i=>node(i,g=>prot(i,g)));
  W.forEach(g=>g[4]||s('line',{x1:g[0],y1:g[1],x2:g[2],y2:g[3],stroke:'#CF9D69','stroke-width':14,'stroke-linecap':'round'}));
  const lit=new Set(v.room?I.filter(isObj):[]),beams=[];let first=null;
  if(v.on)I.filter(i=>i.t==='torch').forEach(tc=>{const d0=[Math.cos(tc.a*D),Math.sin(tc.a*D)];(v.wide?[-12,-8,-4,0,4,8,12]:[0]).forEach(x=>{const a=(tc.a+x)*D,r=shoot([tc.x+d0[0]*4,tc.y+d0[1]*4],[Math.cos(a),Math.sin(a)],I,W);beams.push(r);if(!x&&!first)first=r;if(r.end&&r.end.it&&isObj(r.end.it))lit.add(r.end.it);});});
  const L=s('g',{opacity:v.wide?.62:1});beams.forEach(b=>{ray(b.pts,L,true,v.wide);if(b.end&&b.end.it&&PANEL[b.end.it.t]){const[x,y]=b.pts[b.pts.length-1];for(let q=0;q<5;q++){const a=Math.atan2(-b.end.d[1],-b.end.d[0])+(q-2)*.55;s('line',{x1:x,y1:y,x2:x+Math.cos(a)*30,y2:y+Math.sin(a)*30,stroke:'#FFD27A','stroke-width':2.5,opacity:.55},L);}}});
  const seen=[];I.filter(isEye).forEach(e=>I.filter(isObj).forEach(o=>{if(!lit.has(o))return;const r=sight(o,e,I,W);if(r)seen.push({o,e,r,n:r.hits.length});}));
  seen.forEach(q=>ray(q.r.pts,null,true,false,'#8FE0C0'));
  I.filter(i=>i.t!=='prot').forEach(i=>node(i,g=>drawItem(i,g,lit.has(i),v.on)));
  if(v.angles)beams.filter(b=>b===first).forEach(b=>b.hits.forEach(H=>[[-H.d0[0],-H.d0[1]],H.d1].forEach(q=>{const sg=q[0]*H.m[0]+q[1]*H.m[1]>=0?1:-1,x=q[0]+H.m[0]*sg,y=q[1]+H.m[1]*sg,l=Math.hypot(x,y)||1;s('text',{x:H.p[0]+x/l*92,y:H.p[1]+y/l*92+7,text:ar(Math.round(H.ang))+'°',style:'font-weight:700;fill:#FFE2A6'});})));
  if(I.some(isEye)){const x=v.free?w-84:v.lens?v.lens[0]:900,y=v.free?84:v.lens?v.lens[1]:92;s('circle',{cx:x,cy:y,r:62,fill:'#061413',stroke:'#8FE0C0','stroke-width':4});
    const u=[...new Map(seen.map(q=>[q.o.t,q])).values()].slice(0,3);u.forEach((q,i)=>icon(q.o.t,x+(i-(u.length-1)/2)*38,y,u.length>1?.62:1.15,q.n%2===1));s('text',{x,y:y+92,text:'ترى العين'});}
  const sel=I[v.sel];if(sel&&!sel.aim){const rr=sel.t==='prot'?258:half(sel)*(PANEL[sel.t]?1:0)+(sel.t==='torch'?-150:58)*(sel.t==='torch'?-1:1),a=(sel.a+(sel.t==='torch'?180:0))*D;
    if(!isObj(sel)){const x=sel.x+Math.cos(a)*rr,y=sel.y+Math.sin(a)*rr;s('line',{x1:sel.x,y1:sel.y,x2:x,y2:y,stroke:'#fff','stroke-width':2,'stroke-dasharray':'5 7',opacity:.55});
      const g=s('g',{transform:`translate(${x},${y})`});s('circle',{r:46,fill:'transparent'},g);s('circle',{r:23,fill:'#fff'},g);s('path',{d:'M9,-6 A11,11 0 1 0 10,5 M10,-13 V-5 H2',fill:'none',stroke:'#0B5C56','stroke-width':3.6,'stroke-linecap':'round'},g);
      LAB.drag(g,(px,py)=>{const q=Math.atan2(py-sel.y,px-sel.x)/D+(sel.t==='torch'?180:0);sel.a=((Math.round(q/v.snap)*v.snap)%360+360)%360;LAB.set({});});}}
  function node(i,fn){const n=I.indexOf(i),g=s('g',{tabindex:0,role:'button','aria-label':NAME[i.t]+(i.pin?'':'، اسحبها أو استعمل الأسهم')});fn(g);
    if(i.t!=='prot')s('circle',{cx:i.x-(i.t==='torch'?Math.cos(i.a*D)*64:0),cy:i.y-(i.t==='torch'?Math.sin(i.a*D)*64:0),r:i.t==='torch'?70:50,fill:'transparent'},g);
    let off=null;const put=(x,y)=>{if(i.aim){const q=Math.atan2(i.aim[1]-y,i.aim[0]-x)/D;const e=Math.round(Math.min(80,Math.max(15,q))/5)*5;i.a=e;i.x=i.aim[0]-Math.cos(e*D)*i.r;i.y=i.aim[1]-Math.sin(e*D)*i.r;}
      else if(!i.pin){i.x=Math.min(w-30,Math.max(30,x));i.y=Math.min(h-30,Math.max(30,y));}LAB.set({});};
    LAB.drag(g,(x,y)=>{off=off||[i.x-x,i.y-y];i.aim?put(x,y):put(x+off[0],y+off[1]);},()=>{v.sel=n;LAB.set({});});
    g.addEventListener('keydown',e=>{const m={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(!m)return;e.preventDefault();v.sel=n;if(i.aim)put(i.x+m[0]*3,i.y+m[1]*3);else put(i.x+m[0],i.y+m[1]);LAB.focus(n);});g.dataset.n=n;}
  return{seen,lit,first,I};
};
LAB.tools={PANEL,OBJ,NAME,icon,drawItem};
})();
