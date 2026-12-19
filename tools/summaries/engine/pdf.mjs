import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs'; import path from 'path';
const C=JSON.parse(fs.readFileSync(path.join(process.env.WORK||'.','config.json'),'utf8'));
const [src,out,png]=process.argv.slice(2);
const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+src,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
await p.pdf({path:out,format:'A4',printBackground:true,margin:{top:'16mm',bottom:'20mm',left:'15mm',right:'15mm'},displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="width:100%;direction:rtl;display:flex;justify-content:space-between;padding:0 16mm 9mm;font-size:8px;font-family:Noto Sans Arabic,DejaVu Sans,sans-serif;color:#13232f"><span>إعداد: '+C.teacher+' — '+C.role+'</span><span class="pageNumber"></span><span>'+C.subject+' · '+C.grade+' · '+C.semester_short+'</span></div>'});
await b.close();
