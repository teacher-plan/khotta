// يصدّر شخصيات الطالب SVG من هيكل «حارة الحسبة»: node chars.cjs <rig.js>
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.setContent('<svg id="s" xmlns="http://www.w3.org/2000/svg"></svg>');
await p.addScriptTag({content:fs.readFileSync(process.argv[2],'utf8').replace("INK = '#4A2E1B'","INK = '#12315C'")});
const out=await p.evaluate(()=>{const HS=window.HS,C=HS.CHAR;
 // نسخة الثانوي: الشخصية نفسها أطول ورأسها أصغر
 const teen={salem:{B:262,hr:50},maryam:{B:252,hr:50},hamad:{B:246,hr:53},noura:{B:240,hr:50}};
 for(const k in teen)C[k+'T']=Object.assign({},C[k],teen[k],{s:.86,wk:C[k].wk*.92});
 const PO={wave:['excited','hip','wave',0],think:['thinking','down','chin',0],cheer:['laugh','up','up',26],oops:['neutral','open','present',0],calm:['neutral','down','down',0],show:['happy','down','present',0]};
 const r={};for(const id of ['salem','maryam','hamad','noura','salemT','maryamT','hamadT','nouraT'])for(const k in PO){
  const s=document.getElementById('s');s.innerHTML='';const ch=HS.makeChar(id,s,{}),[e,l,ri,j]=PO[k];
  HS.setExpr(ch.st,e);HS.setPose(ch.st,'L',l);HS.setPose(ch.st,'R',ri);ch.st.jump=j;ch.st.x=0;ch.st.y=0;ch.st.vis=1;
  ch.blinks=[99,199];HS.draw(ch,1);const g=s.firstElementChild;const b=g.getBBox(),z=ch.c.s;
  const bb=[b.x*z-18,b.y*z-6,b.width*z+36,b.height*z+10].map(v=>Math.round(v));
  r[id+'-'+k]=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bb.join(' ')}">${s.innerHTML}</svg>`.replace(/(\d\.\d\d)\d+/g,'$1');}
 return r;});
for(const k in out)fs.writeFileSync(__dirname+'/chars/'+k+'.svg',out[k]);console.log(Object.keys(out).length,out['salem-wave'].length);await b.close()})()
