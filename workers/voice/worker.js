// صوت سلسلة يوتيوب (شاكر المصري، +10% / -2Hz) لـ«خُطّة الطالب»
// يستقبل POST {text} مع الترويسة x-key ويعيد mp3. يستدعيه فقط الإجراء tts في دالة talib.
const C={"_CS64_ADJUSTMENT0": 4076407578, "_CS64_ADJUSTMENT1": 186253312, "_CS64_COEFFICIENTS": [[3895366065, 3005677776], [1155409094, 2296378653], [1005282748, 693190712], [3365689651, 3005795295], [2367603217, 3557143765], [827258325, 652566332], [3911487921, 1618477510], [4037392853, 2192753147], [101076211, 4199654362], [3665427040, 545047652], [3201434976, 1010595059], [2314848760, 3536931681], [905590982, 3137643201], [3410617286, 3311559015]], "_CS64_FACTOR": 2190031155, "_SHA256_ADJUSTMENT": 3386640039, "_SHA256_BLOCK_CONSTANTS": [1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 3386640039, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298], "_SHA256_INITIAL": [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225], "_SHA256_ROUND_CONSTANTS": [1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993, 2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987, 1925078388, 2162078206, 2614888103, 3248222580, 3835390401, 4022224774, 264347078, 604807628, 770255983, 1249150122, 1555081692, 1996064986, 2554220882, 2821834349, 2952996808, 3210313671, 3336571891, 3584528711, 113926993, 338241895, 666307205, 773529912, 1294757372, 1396182291, 1695183700, 1986661051, 2177026350, 2456956037, 2730485921, 2820302411, 3259730800, 3345764771, 3516065817, 3600352804, 4094571909, 275423344, 430227734, 506948616, 659060556, 883997877, 958139571, 1322822218, 1537002063, 1747873779, 1955562222, 2024104815, 2227730452, 2361852424, 2428436474, 2756734187, 3204031479, 3329325298], "_SHA256_SCHEDULE": [3945054110, 358115615, 2696978146, 217723578, 2787307148, 3520959633, 3235718560, 4192668342, 4039316851, 1884868174, 1904797190, 15051571, 3529027680, 1920361828], "_SHA256_SIGMA0_ADJUSTMENT": 94112640, "_SHA256_SIGMA1_ADJUSTMENT": 758464, "_SHA256_STATE": [4255104674, 2435071207, 3192492180, 3442351626, 1811967817, 79508907, 4272990180, 66059218]};

const M=x=>x>>>0,rotr=(x,n)=>((x>>>n)|(x<<(32-n)))>>>0,rol16=x=>((x<<16)|(x>>>16))>>>0;
const s0=v=>((v>>>7)^(v<<25)^(v>>>18)^(v<<14)^(v>>>3))>>>0,s1=v=>((v>>>17)^(v<<15)^(v>>>19)^(v<<13)^(v>>>10))>>>0;
function rounds(st,W,first){let [a,b,c,d,e,f,g,h]=st;const K=first===14?C._SHA256_BLOCK_CONSTANTS:C._SHA256_ROUND_CONSTANTS;
 for(let i=first;i<64;i++){const t1=M(h+(rotr(e,6)^rotr(e,11)^rotr(e,25))+((g^(e&(f^g)))>>>0)+K[i]+W[i]);
  const t2=M(((rotr(a,2)^rotr(a,13)^rotr(a,22))>>>0)+(((a&b)|(c&(a|b)))>>>0));h=g;g=f;f=e;e=M(d+t1);d=c;c=b;b=a;a=M(t1+t2);}
 return [a,b,c,d,e,f,g,h];}
function expand(W,from=16){for(let i=from;i<64;i++)W.push(M(s1(W[i-2])+W[i-7]+s0(W[i-15])+W[i-16]));}
function init(d7){const W=Array(14).fill(0);W.push(((d7[0]<<16)|(d7[1]<<8)|d7[2])>>>0);W.push(((d7[3]<<24)|(d7[4]<<16)|(d7[5]<<8)|d7[6])>>>0);
 for(let i=16;i<30;i++){let v=C._SHA256_SCHEDULE[i-16];
  if(i-2>=14)v+=i===16?((s1(W[i-2])^C._SHA256_SIGMA1_ADJUSTMENT)>>>0):s1(W[i-2]);
  if(i-7>=14)v+=W[i-7];
  if(i-15>=14)v+=i===29?((s0(W[i-15])^C._SHA256_SIGMA0_ADJUSTMENT)>>>0):s0(W[i-15]);
  W.push(M(v));}
 W.push(M(s1(W[28])+W[23]+s0(W[15])+W[14]+C._SHA256_ADJUSTMENT-C._SHA256_ROUND_CONSTANTS[14]));
 expand(W,31);const w=rounds(C._SHA256_STATE,W,14);return C._SHA256_INITIAL.map((x,i)=>M(x+w[i]));}
function digest(data){const len=57+data.length;const padLen=((55-len)%64+64)%64;
 const p=new Uint8Array(data.length-7+1+padLen+8);p.set(data.subarray(7));p[data.length-7]=0x80;
 const dv=new DataView(p.buffer);dv.setBigUint64(p.length-8,BigInt(len*8));
 let st=init(data.subarray(0,7));
 for(let o=0;o<p.length;o+=64){const W=[];for(let k=0;k<16;k++)W.push(dv.getUint32(o+k*4));expand(W);const w=rounds(st,W,0);st=st.map((x,i)=>M(x+w[i]));}
 const out=new Uint8Array(32),ov=new DataView(out.buffer);st.forEach((x,i)=>ov.setUint32(i*4,x));return out;}
function cs64(data,dg){const dv=new DataView(dg.buffer);let ka=dv.getUint32(0,true)|1,kb=dv.getUint32(4,true)|1;ka>>>=0;kb>>>=0;
 const fac=[M(Math.imul(ka,C._CS64_FACTOR)),M(Math.imul(kb,C._CS64_FACTOR))];
 const terms=C._CS64_COEFFICIENTS.map(([co],i)=>M(Math.imul(co,fac[i%2]))),offs=C._CS64_COEFFICIENTS.map(([,of])=>of>>>0);
 const raw=new Uint8Array(1+data.length);raw.set(data,1);let n=Math.ceil(raw.length/4);const pb=new Uint8Array(n*4);pb.set(raw);
 const pv=new DataView(pb.buffer);const words=[];for(let k=0;k<n;k++)words.push(pv.getUint32(k*4,true));if(words.length%2)words.push(0);
 words.forEach((w,i)=>{let term=M(Math.imul(w,i%2===0?ka:kb)),off=M(Math.imul(rol16(w),i%2===0?0xEF0569FB:0xC31713DB));
  if(i===0){term=M(term+Math.imul(C._CS64_ADJUSTMENT0,fac[0]));off=M(off+C._CS64_ADJUSTMENT1);}terms.push(term);offs.push(off);});
 let sa=0,sl=0,st=0,acc=0;
 for(let i=0;i<terms.length;i+=2){const x=terms[i],y=terms[i+1];
  let t=rol16(M(offs[i]+x)),q=M(Math.imul(t,0x76F50F34));sa=M(sa+M(Math.imul(rol16(q),0xC3EFEA97)+q));
  t=rol16(M(offs[i+1]+y));q=M(Math.imul(t,0x1881CE3C));sl=M(Math.imul(rol16(q),0x35BD1EC9)+q);sa=M(sa+sl);
  st=M(Math.imul(st,ka)+x);st=M(Math.imul(rol16(st),0xCF98B111));st=M(Math.imul(rol16(st),0x87085B9F));st=M(Math.imul(rol16(st),0x12CEB96D));st=M(Math.imul(rol16(st),0x257E1D83));
  acc=M(acc+st);t=M(Math.imul(st,kb)+y);t=M(Math.imul(rol16(t),0xA27416F5));t=M(Math.imul(rol16(t),0xD38396FF));
  st=M(Math.imul(rol16(M(Math.imul(rol16(t),0x7C932B89))),0xBFA49F69));acc=M(acc+st);}
 return [M(sl^st),M(sa^acc)];}
const hex=u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
function secMsGec(unix){let t=BigInt(Math.floor(unix))+11644473600n;t-=t%300n;t*=10000000n;
 const data=new TextEncoder().encode(t.toString()+'6A5AA1D4EAFF4E9FB37E23D68491D6F4');
 const dg=digest(data);const [a,b]=cs64(data,dg);const o=new Uint8Array(8),ov=new DataView(o.buffer);ov.setUint32(0,a,true);ov.setUint32(4,b,true);
 return hex(o)+'-'+hex(dg);}

const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const rid=()=>crypto.randomUUID().replace(/-/g,'');
async function speak(text,voice,rate,pitch){
  const url=`https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=6A5AA1D4EAFF4E9FB37E23D68491D6F4&ConnectionId=${rid()}&Sec-MS-GEC=${secMsGec(Date.now()/1000)}&Sec-MS-GEC-Version=2-143.0.3650.75`;
  const muid=rid().toUpperCase();
  const r=await fetch(url,{headers:{Upgrade:'websocket','User-Agent':UA,Origin:'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',Pragma:'no-cache','Cache-Control':'no-cache','Accept-Language':'en-US,en;q=0.9',Cookie:`muid=${muid};`}});
  const ws=r.webSocket;if(!ws)throw new Error('handshake '+r.status);
  ws.accept();
  const chunks=[];
  const done=new Promise((res,rej)=>{
    const to=setTimeout(()=>rej(new Error('timeout')),30000);
    ws.addEventListener('message',ev=>{
      if(typeof ev.data==='string'){if(ev.data.includes('Path:turn.end')){clearTimeout(to);res();}}
      else chunks.push(ev.data);  // ArrayBuffer أو Blob؛ يُقرأ بالترتيب بعد انتهاء الدور
    });
    ws.addEventListener('close',()=>{clearTimeout(to);res();});
    ws.addEventListener('error',()=>{clearTimeout(to);rej(new Error('ws error'));});
  });
  const ts=new Date().toString();
  ws.send(`X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`);
  ws.send(`X-RequestId:${rid()}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='${voice}'><prosody pitch='${pitch}' rate='${rate}' volume='+0%'>${esc(text)}</prosody></voice></speak>`);
  await done;try{ws.close();}catch(_){}
  const parts=[];for(const c of chunks){const u=new Uint8Array(c instanceof ArrayBuffer?c:await c.arrayBuffer());const hl=(u[0]<<8)|u[1];
    if(new TextDecoder().decode(u.subarray(2,2+hl)).includes('Path:audio'))parts.push(u.subarray(2+hl));}
  chunks.length=0;chunks.push(...parts);
  const n=chunks.reduce((a,c)=>a+c.length,0);if(!n)throw new Error('no audio');
  const out=new Uint8Array(n);let o=0;for(const c of chunks){out.set(c,o);o+=c.length;}return out;
}
export default{async fetch(req,env){
  if(req.method!=='POST')return new Response('ok');
  if(!env.VOICE_KEY||req.headers.get('x-key')!==env.VOICE_KEY)return new Response('forbidden',{status:403});
  let b;try{b=await req.json();}catch(_){return new Response('bad json',{status:400});}
  const text=String(b.text||'').slice(0,2500);if(!text.trim())return new Response('empty',{status:400});
  const voice=/^[a-zA-Z-]{5,40}Neural$/.test(b.voice||'')?b.voice:'ar-EG-ShakirNeural';
  const rate=/^[+-]\d{1,2}%$/.test(b.rate||'')?b.rate:'+10%',pitch=/^[+-]\d{1,2}Hz$/.test(b.pitch||'')?b.pitch:'-2Hz';
  for(let k=0;k<3;k++){try{const a=await speak(text,voice,rate,pitch);return new Response(a,{headers:{'content-type':'audio/mpeg'}});}catch(e){if(k===2)return new Response('tts failed: '+e.message,{status:502});await new Promise(r=>setTimeout(r,600*(k+1)));}}
}};
