import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:760,height:1100},deviceScaleFactor:3});
await p.goto('file://'+process.argv[2],{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
await p.addStyleTag({content:'.cov3{width:188mm!important;height:269mm!important}'});await p.locator('.cov3').screenshot({path:process.argv[3],type:'jpeg',quality:90});await b.close();
