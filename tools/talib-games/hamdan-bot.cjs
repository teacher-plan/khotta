// للتشغيل: خادم محلي على 8811 من جذر المستودع، ثم node tools/talib-games/hamdan-bot.cjs [س,ص لرمزٍ معيّن]
// يبحث عن طريقٍ كامل من البداية إلى الصارية بفيزياء اللعبة نفسها وخصومها، بلا أي إصابة
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const x=await b.newContext({viewport:{width:844,height:390}});await x.addInitScript(()=>{localStorage.talib_lab='1';localStorage.talib_grade=4;localStorage.talib_buddy='majid';localStorage.talib_mute='1'});const p=await x.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,300)));await p.goto('http://localhost:8811/talib/play/go.html#/9354/hamdan');await p.waitForSelector('#go');await p.waitForTimeout(700);
const goal=(process.argv[2]||'204,0').split(',').map(Number);
const r=await p.evaluate(async([gx,gy])=>{window.requestAnimationFrame=()=>0;const G=ARC.cur(),X=ARC.X;ARC.burst=()=>{};E3.proj=()=>({x:0,y:0});const S=ARC.S;S.run=true;ARC.snd=()=>{};
const N=['x','y','vx','vy','face','on','co','buf','w','bn','kb','inv','sc','ct'],K=X.K;X.zone=9;
const save=()=>({n:N.map(k=>X[k]),r:X.ride?X.ride.i:-1,m:X.mv.map(m=>[m.px,m.py]),f:X.fo.map(e=>[e.x,e.y,e.d,e.ph,e.dead,e.vy]),d:X.dr.map(d=>d.open),u:X.bl.map(b=>b.used),j:K.j}),load=q=>{N.forEach((k,i)=>X[k]=q.n[i]);X.ride=q.r<0?null:X.mv[q.r];X.mv.forEach((m,i)=>[m.px,m.py]=q.m[i]);X.fo.forEach((e,i)=>[e.x,e.y,e.d,e.ph,e.dead,e.vy]=q.f[i]);X.dr.forEach((d,i)=>d.open=q.d[i]);X.bl.forEach((b,i)=>b.used=q.u[i]);K.j=q.j;X.st='play';X.it=null;S.lives=3;};
X.w=0;let F=[{q:save(),p:null,a:-1,x:X.x}],seen=new Set(),best=F[0],T0=Date.now(),end=null;
const acts=[[0,1,0],[0,1,1],[0,0,0],[0,0,1],[1,0,1],[1,0,0]];
while(F.length&&Date.now()-T0<50000&&!end){ // أفضلية الأبعد
  let bi=0;for(let i=1;i<F.length;i++)if(F[i].s>F[bi].s)bi=i;const c=F[bi];F[bi]=F[F.length-1];F.pop();
  for(let a=0;a<6;a++){load(c.q);const [l,r,j]=acts[a];K.l=l;K.r=r;if(j&&!K.j){K.j=1;X.buf=.14;}else K.j=j;let bad=0,win=0;
    for(let t=0;t<12&&!bad&&!win;t++){const lv=S.lives;G.tick(.008);if(X.st==='ask'){if(X.ask.d){X.ask.d.open=1;X.st='play';document.getElementById('ask').hidden=true;K.l=l;K.r=r;K.j=j;}else bad=1;}else if(X.st!=='play'&&X.st!=='flag')bad=1;if(S.lives<lv||X.inv>0||X.kb>0)bad=1;if(gy?Math.abs(X.x-gx)<.9&&Math.abs(X.y+.7-gy)<1:X.st==='flag')win=1;}
    if(bad)continue;const k=[Math.round(X.x*3),Math.round(X.y*2),Math.round(X.vy/6),X.on?1:0,K.j,Math.round(X.w*1.2)%7].join();if(!win&&seen.has(k))continue;seen.add(k);const n={q:save(),p:c,a,d:(c.d||0)+1};n.x=X.x;n.s=(gy?-Math.abs(X.x-gx)*1-(X.x>gx-5?Math.abs(X.y-gy)*.6:0):X.x)-n.d*.12;if(X.x>best.x)best=n;if(win){end=n;break;}F.push(n);}
  if(F.length>60000)F=F.sort((a,b)=>b.s-a.s).slice(0,20000);}
const P=[];for(let n=end||best;n&&n.a>=0;n=n.p)P.unshift(n.a);return {ok:!!end,x:(end||best).x,y:(end||best).q.n[1],sec:P.length*.096,P,seen:seen.size,ms:Date.now()-T0};},goal);
const {P,...o}=r;console.log(JSON.stringify(o));await b.close()})()
