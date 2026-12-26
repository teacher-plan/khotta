const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const O=__dirname+'/../../talib/app/';
const G='<path d="M12 48c8-4 13 4 21 0s11 1 19-3" stroke="#FFC53D" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M41 11l11 10-18 20-13 4 3-14z" fill="#fff"/><path d="M41 11l11 10-6 6.5-11-10z" fill="#FF7A2F"/>';
for(const [n,s,r,k] of [['icon-192',192,14,.84],['icon-512',512,14,.84],['mask-512',512,0,.68],['apple-180',180,0,.8]]){
const p=await b.newPage({viewport:{width:s,height:s}});await p.setContent(`<body style="margin:0;background:transparent"><svg width="${s}" height="${s}" viewBox="0 0 64 64" style="display:block"><rect width="64" height="64" rx="${r}" fill="#12315C"/><g transform="translate(${32-32*k} ${32-30*k}) scale(${k})">${G}</g></svg>`);
await p.screenshot({path:O+n+'.png',omitBackground:true});}
await b.close();})();
