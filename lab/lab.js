/* محرّك المختبر: خطوات الاستقصاء الأربع (أتوقّع، أجرّب، أسجّل، أستنتج) حول منضدة SVG واحدة.
   كل تجربةٍ تُسجَّل بـ LAB.add({...}) في ملف وحدتها، ولا شبكة ولا حفظ بيانات طلاب. */
const LAB=(()=>{
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const ar=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const el=(t,a={},...k)=>{const e=document.createElement(t);for(const x in a){if(x==='on')for(const v in a.on)e.addEventListener(v,a.on[v]);else if(x==='text')e.textContent=a.text;else if(a[x]!=null)e.setAttribute(x,a[x]);}e.append(...k);return e;};
const E=[];let cur=null,step=0,S={};
const STEPS=['أتوقّع','أجرّب','أسجّل','أستنتج'];

/* ── الرسم ── */
const s=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)if(k==='text')e.textContent=a.text;else if(a[k]!=null)e.setAttribute(k,a[k]);(p||$('svg')).append(e);return e;};
const D=Math.PI/180;
// انعكاس الأشعة: قطعٌ عاكسة وقطعٌ معتمة، ويُرجَع المسار نقاطاً
function trace(o,d,mirrors,walls,eye,max=8){
  const pts=[o];let seen=false,last=null;
  for(let n=0;n<max;n++){
    let best=null;
    const hit=(g,m)=>{const[ax,ay,bx,by]=g,ex=bx-ax,ey=by-ay,det=d[0]*ey-d[1]*ex;if(Math.abs(det)<1e-9)return;
      const t=((ax-o[0])*ey-(ay-o[1])*ex)/det,u=((ax-o[0])*d[1]-(ay-o[1])*d[0])/det;
      if(t>1e-4&&u>=0&&u<=1&&(!best||t<best.t))best={t,g,m};};
    mirrors.forEach(g=>g!==last&&hit(g,1));walls.forEach(g=>hit(g,0));
    if(eye){const vx=eye.x-o[0],vy=eye.y-o[1],t=vx*d[0]+vy*d[1],off=Math.abs(vx*d[1]-vy*d[0]);
      if(t>0&&off<=eye.r&&(!best||t<best.t)){pts.push([eye.x,eye.y]);seen=true;break;}}
    if(!best){pts.push([o[0]+d[0]*1600,o[1]+d[1]*1600]);break;}
    o=[o[0]+d[0]*best.t,o[1]+d[1]*best.t];pts.push(o);
    if(!best.m)break;
    const l=Math.hypot(best.g[2]-best.g[0],best.g[3]-best.g[1]),mx=(best.g[2]-best.g[0])/l,my=(best.g[3]-best.g[1])/l,k=2*(d[0]*mx+d[1]*my);
    d=[k*mx-d[0],k*my-d[1]];last=best.g;
  }
  return{pts,seen};
}
function ray(pts,p,on=true){
  const c=on?'#FFD27A':'#C9A86A';
  s('polyline',{points:pts.map(q=>q.join()).join(' '),fill:'none',stroke:c,'stroke-width':14,opacity:.16,'stroke-linejoin':'round'},p);
  s('polyline',{points:pts.map(q=>q.join()).join(' '),fill:'none',stroke:c,'stroke-width':4.5,'stroke-linejoin':'round'},p);
  for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<70)continue;
    const f=L>1200?.2:.55,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,g=Math.atan2(b[1]-a[1],b[0]-a[0])/D;
    s('path',{d:'M-13,-12 L13,0 L-13,12 Z',fill:c,transform:`translate(${x},${y}) rotate(${g})`},p);}
}
const seg=(x,y,deg,h)=>[x-Math.cos(deg*D)*h,y-Math.sin(deg*D)*h,x+Math.cos(deg*D)*h,y+Math.sin(deg*D)*h];
function mirror(g,back,p){ // back: جهة ظهر المرآة ±١
  const l=Math.hypot(g[2]-g[0],g[3]-g[1]),nx=-(g[3]-g[1])/l*back,ny=(g[2]-g[0])/l*back;
  s('line',{x1:g[0]+nx*7,y1:g[1]+ny*7,x2:g[2]+nx*7,y2:g[3]+ny*7,stroke:'#5C7F86','stroke-width':12,'stroke-linecap':'round'},p);
  s('line',{x1:g[0],y1:g[1],x2:g[2],y2:g[3],stroke:'#D8F3F8','stroke-width':6,'stroke-linecap':'round'},p);
}
function eye(x,y,flip,open=true,p){const g=s('g',{transform:`translate(${x},${y}) scale(${flip?-1:1},1)`},p);
  s('path',{d:'M-40,0 Q0,-38 40,0 Q0,38 -40,0 Z',fill:'#F7FBFA'},g);s('circle',{cx:-8,cy:0,r:18,fill:'#6B4A2F'},g);s('circle',{cx:-11,cy:0,r:9,fill:'#14110E'},g);s('circle',{cx:-15,cy:-5,r:3.4,fill:'#fff'},g);return g;}
function torch(x,y,deg,on,p){const g=s('g',{transform:`translate(${x},${y}) rotate(${deg})`},p);
  s('rect',{x:-128,y:-19,width:86,height:38,rx:9,fill:'#D9702B'},g);s('rect',{x:-100,y:-25,width:26,height:9,rx:4,fill:'#8E3F12'},g);
  s('path',{d:'M-46,-20 L-8,-33 L-8,33 L-46,20 Z',fill:'#37494B'},g);s('rect',{x:-10,y:-33,width:10,height:66,rx:4,fill:on?'#FFE9B8':'#6F8284'},g);return g;}
function coin(x,y,r,o=1,p){const g=s('g',{transform:`translate(${x},${y})`,opacity:o},p);s('circle',{r,fill:'#E3B23C'},g);s('circle',{r:r*.74,fill:'none',stroke:'#A87A17','stroke-width':r*.12},g);s('path',{d:`M0,${-r*.42} L${r*.36},0 L0,${r*.42} L${-r*.36},0 Z`,fill:'#A87A17'},g);return g;}
// سحبٌ بالإصبع أو الفأرة: fn تأخذ إحداثيات المنضدة
function drag(node,fn){node.classList.add('drag');node.addEventListener('pointerdown',e=>{e.preventDefault();const sv=$('svg');
  const mv=v=>{const m=sv.getScreenCTM().inverse();fn(v.clientX*m.a+m.e,v.clientY*m.d+m.f);};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);});}

/* ── الواجهة ── */
function draw(){const v=$('svg');v.replaceChildren();v.setAttribute('aria-label',cur.name);const r=cur.scene(S[cur.id].v)||{};$('say').textContent=r.say||'';$('say').className=r.yes?'yes':'';S[cur.id].r=r;}
function fit(){const v=$('svg'),b=v.getBoundingClientRect(),k=Math.max(1000/b.width,640/b.height);v.style.setProperty('--fs',Math.max(20,13*k)+'px');}
function ctl(c,box){const st=S[cur.id],v=st.v,set=x=>{v[c.k]=x;st.msg=null;draw();sync();};let sync=()=>{};
  const w=el('div',{class:'ctl'});
  if(c.t==='range'){const id='c-'+c.k,o=el('output',{for:id}),i=el('input',{type:'range',id,min:c.min,max:c.max,step:c.step||1,value:v[c.k],on:{input:e=>set(+e.target.value)}});
    sync=()=>{o.textContent=c.f?c.f(v[c.k]):ar(v[c.k]);i.value=v[c.k];i.setAttribute('aria-valuetext',o.textContent);};w.append(el('label',{for:id},c.l,o),i);}
  if(c.t==='pick'){const g=el('div',{class:'seg',role:'group','aria-label':c.l}),bs=c.o.map(([val,t])=>{const b=el('button',{type:'button',text:t,on:{click:()=>{set(val);if(c.re)body();}}});b._v=val;g.append(b);return b;});
    sync=()=>bs.forEach(b=>b.setAttribute('aria-pressed',b._v===v[c.k]));w.append(el('span',{class:'l',text:c.l}),g);}
  if(c.t==='num'){const b=el('b');sync=()=>b.textContent=v[c.k]==null?'؟':(c.f||ar)(v[c.k]);const go=d=>()=>set(Math.min(c.max,Math.max(c.min,(v[c.k]==null?c.from:v[c.k]+d))));
    w.append(el('span',{class:'l',text:c.l}),el('div',{class:'num'},el('button',{type:'button','aria-label':'زيادة',text:'+',on:{click:go(c.step||1)}}),b,el('button',{type:'button','aria-label':'نقص',text:'−',on:{click:go(-(c.step||1))}})));}
  if(c.t==='text'){const i=el('input',{class:'txt',maxlength:c.max,value:v[c.k],'aria-label':c.l,on:{input:e=>set(e.target.value)}});sync=()=>{if(i.value!==v[c.k])i.value=v[c.k];};w.append(el('span',{class:'l',text:c.l}),i);}
  sync();box.append(w);st.sync.push(()=>sync());
}
function record(){const st=S[cur.id],r=cur.row(st.v,st.r);
  if(r.err)st.msg=['no',r.err];
  else{const k=JSON.stringify(r.row),same=st.rows.some(x=>JSON.stringify(x)===k);if(!same)st.rows.push(r.row);st.msg=['ok',same?'هذه القراءة مسجّلة من قبل. غيّر شيئاً ثم سجّل.':'سُجّلت القراءة رقم '+ar(st.rows.length)+(st.rows.length<cur.min?'. غيّر وجرّب مرة أخرى.':'. يمكنك الآن أن تستنتج.')];if(!same&&cur.after)cur.after(st.v);}
  body();draw();}
function quiz(q,key,box){const st=S[cur.id];box.append(el('p',{class:'q',text:q.q}));const g=el('div',{class:'opts'});
  q.o.forEach((t,i)=>{const p=st.a[key];g.append(el('button',{type:'button',text:t,'aria-pressed':p===i,class:p==null?null:p===i?(i===q.a?'good':'bad'):null,on:{click:()=>{st.a[key]=i;body();}}}));});box.append(g);
  if(st.a[key]!=null){const ok=st.a[key]===q.a;box.append(el('p',{class:'why'},el('b',{class:ok?null:'no',text:ok?'صحيح. ':'راجع تجربتك. '}),ok?q.w:(q.h||'')));}
  box.append(el('div',{style:'height:20px'}));}
function body(){const b=$('body'),st=S[cur.id];const y=b.scrollTop;b.replaceChildren();st.sync=[];
  const head=()=>b.append(el('h2',{text:cur.name}),el('p',{class:'src',text:cur.act+'، كتاب الطالب صفحة '+ar(cur.page)}));
  const next=(t,i)=>el('button',{class:'go',type:'button',text:t,on:{click:()=>go(i)}});
  if(step===0){head();b.append(el('p',{class:'q',text:cur.guess.q}));const g=el('div',{class:'opts'});
    cur.guess.o.forEach((t,i)=>g.append(el('button',{type:'button',text:t,'aria-pressed':st.g===i,on:{click:()=>{st.g=i;body();}}})));b.append(g);
    if(st.g!=null)b.append(el('div',{style:'height:14px'}),next('أختبر توقّعي',1));
    b.append(el('h3',{text:'خطوات النشاط'}),el('ol',{class:'do'},...cur.todo.map(t=>el('li',{text:t}))),el('h3',{text:'ستحتاج إلى'}),el('p',{class:'tools',text:cur.need}));}
  if(step===1){cur.ctl.forEach(c=>(!c.when||c.when(st.v))&&ctl(c,b));
    b.append(el('button',{class:'go',type:'button',text:'سجّل القراءة',on:{click:record}}),el('p',{class:'note '+(st.msg?st.msg[0]:''),role:'status',text:st.msg?st.msg[1]:''}));
    if(st.rows.length>=cur.min)b.append(el('button',{class:'go alt',type:'button',text:'انتقل إلى الجدول',on:{click:()=>go(2)}}));}
  if(step===2){b.append(el('h2',{text:'جدول النتائج'}),el('p',{class:'src',text:cur.act}));
    if(!st.rows.length)b.append(el('p',{class:'empty',text:'لا قراءات بعد. جرّب ثم اضغط «سجّل القراءة».'}),next('إلى التجربة',1));
    else{const t=el('table',{},el('thead',{},el('tr',{},...cur.cols.map(c=>el('th',{scope:'col',text:c})))),el('tbody',{},...st.rows.map(r=>el('tr',{},...r.map(c=>el('td',{text:c}))))));b.append(t);
      if(cur.chart){b.append(el('h3',{text:cur.chart.t}));const c=cur.chart.f(st.rows),m=Math.max(1,...c.map(x=>x[1]));b.append(el('div',{class:'bars'},...c.map(([l,n])=>el('div',{},el('span',{text:l}),el('i',{style:`width:${n/m*100}%`}),el('b',{text:ar(n)})))));}
      b.append(el('div',{style:'height:18px'}),next('أستنتج',3),el('button',{class:'go alt',type:'button',text:'مسح الجدول',on:{click:()=>{st.rows=[];st.msg=null;body();}}}));}}
  if(step===3){b.append(el('h2',{text:'ماذا تستنتج؟'}));
    if(st.g!=null)b.append(el('p',{class:'guess',text:'كان توقّعك: '+cur.guess.o[st.g]+'. '+(st.g===cur.guess.a?'وتدعمه نتائج التجربة.':'قارنه بنتائجك في الجدول.')}));
    cur.quiz.forEach((q,i)=>quiz(q,'q'+i,b));
    if(cur.quiz.every((q,i)=>st.a['q'+i]===q.a))b.append(el('div',{class:'learn'},el('h3',{style:'margin-top:0',text:'ماذا تعلّمت؟'}),el('ul',{},...cur.learn.map(t=>el('li',{text:t})))));}
  b.scrollTop=y;[...$('steps').children].forEach((x,i)=>x.setAttribute('aria-selected',i===step));
}
function go(i){step=i;body();$('body').scrollTop=0;if(innerWidth<=860&&scrollY>$('stage').offsetTop)scrollTo({top:$('stage').offsetTop});}
function open(id){cur=E.find(e=>e.id===id)||E[0];S[cur.id]=S[cur.id]||{v:{...cur.init},rows:[],a:{},g:null,msg:null,sync:[]};step=0;
  history.replaceState(null,'','#'+cur.id);[...$('exps').children].forEach(b=>{const on=b.dataset.id===cur.id;b.setAttribute('aria-current',on);if(on)b.scrollIntoView({block:'nearest',inline:'center'});});draw();fit();body();}
return{
  add:e=>E.push(e),ar,s,D,trace,ray,seg,mirror,eye,torch,coin,drag,
  set(o){Object.assign(S[cur.id].v,o);S[cur.id].msg=null;draw();S[cur.id].sync.forEach(f=>f());},
  start({grade,unit}){
    $('crumb').textContent=grade+'، '+unit;
    E.forEach(e=>$('exps').append(el('button',{type:'button','data-id':e.id,on:{click:()=>open(e.id)}},el('i',{text:e.code}),e.tab)));
    STEPS.forEach((t,i)=>$('steps').append(el('button',{type:'button',role:'tab',text:t,on:{click:()=>go(i)}})));
    $('full').onclick=()=>{const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen)d.requestFullscreen().catch(()=>{});else document.body.classList.toggle('show');};
    document.addEventListener('fullscreenchange',()=>document.body.classList.toggle('show',!!document.fullscreenElement));
    addEventListener('resize',fit);new ResizeObserver(fit).observe($('svg'));
    open(location.hash.slice(1));addEventListener('hashchange',()=>open(location.hash.slice(1)));
  }};
})();
