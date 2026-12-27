// يصدّر الشخصيات الثماني الجديدة (٢٧ ديسمبر). الهيكل = rig.js من «حارة الحسبة» + rig12.diff (لباس وملامح إضافية):
// sed "s/INK = '#4A2E1B'/INK = '#12315C'/" rig.js > r.js && patch r.js rig12.diff && node chars12.cjs r.js chars && python3 build.py
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent('<svg id="s" xmlns="http://www.w3.org/2000/svg"></svg>');await p.addScriptTag({path:process.argv[2]});
const out=await p.evaluate(()=>{const HS=window.HS,C=HS.CHAR,teen={majid:{B:266,hr:49},said:{B:244,hr:52},yousuf:{B:232,hr:53},azzan:{B:260,hr:50},shaikha:{B:256,hr:49},reem:{B:242,hr:50},aisha:{B:250,hr:50},hind:{B:232,hr:51}};
const N=Object.keys(teen);for(const k of N)C[k+'T']=Object.assign({},C[k],teen[k],{s:.86,wk:C[k].wk*.92});
const PO={wave:['excited','hip','wave',0],think:['thinking','down','chin',0],cheer:['laugh','up','up',26],oops:['neutral','open','present',0],calm:['neutral','down','down',0],show:['happy','down','present',0]};
const r={};for(const id of [...N,...N.map(k=>k+'T')])for(const k in PO){const s=document.getElementById('s');s.innerHTML='';const ch=HS.makeChar(id,s,{}),[e,l,ri,j]=PO[k];HS.setExpr(ch.st,e);HS.setPose(ch.st,'L',l);HS.setPose(ch.st,'R',ri);ch.st.jump=j;ch.st.x=0;ch.st.y=0;ch.st.vis=1;ch.blinks=[99,199];HS.draw(ch,1);
const g=s.firstElementChild,b=g.getBBox(),z=ch.c.s,bb=[b.x*z-18,b.y*z-6,b.width*z+36,b.height*z+10].map(v=>Math.round(v));
r[id+'-'+k]=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bb.join(' ')}">${s.innerHTML}</svg>`.replace(/(\d\.\d\d)\d+/g,'$1');}return r;});
for(const k in out)fs.writeFileSync(process.argv[3]+'/'+k+'.svg',out[k]);console.log(Object.keys(out).length);await b.close()})()
