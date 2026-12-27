// أيقونة خُطّة الطالب «المكعّبات الضاحكة» (اعتمدها الأستاذ عيسى ٢٧ ديسمبر): تركيب أيقونة المعلّم بألوانٍ مرحة.
// التشغيل: node tools/talib-identity/icon.cjs — يحتاج الإنترنت لخطّ Baloo Bhaijaan 2.
const {chromium}=require('playwright');
const N='#12315C',Y='#FFC53D',O='#FF7A2F',G='#35C48D',BL='#2E9BF0',R='#FF5C7A',P='#8B6BE8',W='#fff';
const star=(x,y,r,f)=>{let p='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.52:r;p+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1);}return `<path d="${p}Z" fill="${f}" stroke="${f}" stroke-width="${r*.3}" stroke-linejoin="round"/>`;};
const B=(x,y,w,h,f,t='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${f}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${h-9}" rx="20" fill="${f}"/>${t}`;
const smile=`<g transform="translate(122 94) scale(.95)" fill="${N}"><circle cx="-24" cy="-6" r="10"/><circle cx="24" cy="-6" r="10"/><circle cx="-20" cy="-10" r="3.6" fill="#fff"/><circle cx="28" cy="-10" r="3.6" fill="#fff"/><path d="M-17 11Q0 36 17 11Z" stroke="${N}" stroke-width="6" stroke-linejoin="round"/></g>`;
const wink='<g transform="translate(310 158) scale(1.05)" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M-34-4q10-14 20 0M14-4q10-14 20 0M-16 12q16 18 32 0"/></g>';
const T='font-family="\'Baloo Bhaijaan 2\'" font-weight="800" text-anchor="middle"';
const back=[150,205,260,315,370,425].map(r=>`<circle cx="256" cy="530" r="${r}" fill="none" stroke="#fff" stroke-width="7" opacity="${r>315?0:.38}"/>`).join('');
const dots=[[40,66,11,R],[472,60,9,BL],[474,204,12,G],[36,226,8,P],[52,440,10,BL],[462,446,10,R]].map(([x,y,r,c])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const art=B(76,50,92,92,G,smile)+B(76,150,92,52,O)+B(176,50,74,152,BL,star(213,122,22,W))+B(258,50,104,60,N)+B(258,118,104,84,R,wink)+B(370,50,66,100,W)+B(370,158,66,44,P)
 +`<text x="256" y="388" ${T} font-size="164" fill="${N}">خُطّة</text><rect x="176" y="412" width="160" height="58" rx="29" fill="${N}"/><text x="256" y="454" ${T} font-size="42" fill="#fff">الطالب</text>`;
(async()=>{const b=await chromium.launch(),O2=__dirname+'/../../talib/app/';
// k: تصغير المحتوى ليبقى داخل الدائرة الآمنة لأندرويد (mask)؛ r: استدارة الزوايا (آيفون يدوّرها بنفسه)
for(const [n,s,r,k] of [['icon-192',192,112,1],['icon-512',512,112,1],['mask-512',512,0,.76],['apple-180',180,0,.96]]){
 const p=await b.newPage({viewport:{width:s,height:s}});
 await p.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@800&display=block"><body style="margin:0;background:transparent"><svg width="${s}" height="${s}" viewBox="0 0 512 512" style="display:block"><clipPath id="c"><rect width="512" height="512" rx="${r}"/></clipPath><g clip-path="url(#c)"><rect width="512" height="512" fill="${Y}"/>${back}<g transform="translate(${256-256*k} ${256-258*k}) scale(${k})">${k<.9?'':dots}${art}</g></g></svg>`,{waitUntil:'networkidle'});
 if(!await p.evaluate(async()=>{await document.fonts.ready;return document.fonts.check("800 20px 'Baloo Bhaijaan 2'",'خ')&&[...document.fonts].some(f=>f.status==='loaded')}))throw Error('الخط لم يُحمَّل');
 await p.screenshot({path:O2+n+'.png',omitBackground:true});await p.close();}
await b.close();})();
