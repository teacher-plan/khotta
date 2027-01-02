// هوية «خُطّة الطالب» المشتركة (٢٥ ديسمبر): رسوم المواد وألوانها، والرفيق، والوضع الليلي، ووقت الراحة، وشريط التنقّل.
// ملفٌّ مولَّد: عدّل tools/talib-identity/ ثم شغّل build.py. تحمّله الرئيسية وفهرس الاختبارات وكل صفحة اختبار (عبر exam.js).
(function(){
if(window.KH)return;
const BASE=new URL('.',document.currentScript.src).href;
const ART={"math":["#8CCBFF","<path d=\"M14 84V20l64 64z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 68V54l14 14z\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"70\" cy=\"32\" r=\"18\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M70 32V14a18 18 0 0 1 18 18z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الرياضيات"],"mathb":["#8CCBFF","<rect x=\"22\" y=\"10\" width=\"56\" height=\"80\" rx=\"9\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"32\" y=\"20\" width=\"36\" height=\"16\" rx=\"3\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 50h6M37 47v6M58 50h8M34 66l6 6M40 66l-6 6\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M58 66h8M58 73h8\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الرياضيات الأساسية"],"matha":["#6FB4FA","<path d=\"M16 10v74h74\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M22 74C34 74 36 24 50 24s16 50 38 50\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 24v50\" fill=\"none\" stroke-dasharray=\"1 8\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"24\" r=\"7\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"80\" cy=\"71\" r=\"6\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الرياضيات المتقدمة"],"sci":["#86E0A6","<path d=\"M38 12h24M42 12v26L20 78a8 8 0 0 0 7 12h46a8 8 0 0 0 7-12L58 38V12\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M31 60h38l11 18a8 8 0 0 1-7 12H27a8 8 0 0 1-7-12z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"46\" cy=\"75\" r=\"4\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"69\" r=\"3\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"82\" cy=\"26\" r=\"6\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","العلوم"],"phy":["#CDB9FF","<ellipse cx=\"50\" cy=\"50\" rx=\"40\" ry=\"15\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"50\" rx=\"40\" ry=\"15\" transform=\"rotate(60 50 50)\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><ellipse cx=\"50\" cy=\"50\" rx=\"40\" ry=\"15\" transform=\"rotate(120 50 50)\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"50\" r=\"9\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"89\" cy=\"50\" r=\"5\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"31\" cy=\"17\" r=\"5\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الفيزياء"],"chem":["#FFB678","<path d=\"M50 16l30 17v34L50 84 20 67V33z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 27l19 11M69 62L50 73M30 60V40\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"16\" r=\"8\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"20\" cy=\"67\" r=\"8\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"80\" cy=\"67\" r=\"8\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الكيمياء"],"bio":["#A5E57F","<path d=\"M34 10c0 22 32 22 32 42S34 70 34 92\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M66 10c0 22-32 22-32 42s32 18 32 40\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M38 18h24M42 26h16M38 44h24M38 58h24M42 76h16M38 84h24\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"34\" cy=\"10\" r=\"6\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"66\" cy=\"10\" r=\"6\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"34\" cy=\"92\" r=\"6\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"66\" cy=\"92\" r=\"6\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الأحياء"],"env":["#7FD9B4","<path d=\"M50 88V46\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 56C50 34 34 26 14 26c0 20 14 32 36 30z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 46c0-20 14-32 36-32 0 22-14 34-36 32z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 88h52\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M78 58c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","العلوم البيئية"],"ar":["#FFA58F","<path d=\"M50 30C38 20 24 20 10 22v56c14-2 28-2 40 8 12-10 26-10 40-8V22c-14-2-28-2-40 8z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 30v56M20 38c8-1 14 0 20 3M20 52c8-1 14 0 20 3\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M60 74l4-14 18-26 8 6-18 26z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","اللغة العربية"],"love":["#FFA58F","<rect x=\"8\" y=\"46\" width=\"40\" height=\"40\" rx=\"6\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"52\" y=\"46\" width=\"40\" height=\"40\" rx=\"6\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"30\" y=\"8\" width=\"40\" height=\"40\" rx=\"6\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 18v20\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M18 64c0 12 20 12 20 0\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"28\" cy=\"79\" r=\"1.5\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M62 64c0 12 20 12 20 0\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"67\" cy=\"56\" r=\"1.5\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"76\" cy=\"56\" r=\"1.5\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","أحب لغتي"],"en":["#D3C0FF","<path d=\"M12 18h76v48H48L30 84V66H12z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M26 56l10-27 10 27M30 47h13\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"64\" cy=\"48\" r=\"8\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M73 38v18\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","اللغة الإنجليزية"],"isl":["#C5DE78","<path d=\"M18 90V56c0-18 22-22 32-38 10 16 32 20 32 38v34z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M40 90V70a10 10 0 0 1 20 0v20z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 18v-8M10 90h80\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M82 10a10 10 0 1 0 8 14 9 9 0 0 1-8-14z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","التربية الإسلامية"],"dini":["#C5DE78","<path d=\"M50 6v10\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 28l16-12 16 12z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 28h32l8 44H26z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 40c7 8 8 11 8 15a8 8 0 0 1-16 0c0-4 1-7 8-15z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 72h52l-6 14H30z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","ديني حياتي"],"civ":["#B9E3C6","<path d=\"M50 8l12 18 21-5-5 21 18 12-18 12 5 21-21-5-12 14-12-14-21 5 5-21L4 54l18-12-5-21 21 5z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 32l6 12 14 0-8 11 6 13-14-4-10 8-2-14-12-7 12-6z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"54\" r=\"5\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الحضارة الإسلامية"],"soc":["#7CDCD0","<circle cx=\"50\" cy=\"44\" r=\"32\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 20c10-4 18 2 14 10s-16 4-23 14c-3-8 1-18 9-24z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M56 75c-5-12 2-20 13-18 5 0 8-3 11-6 0 12-11 24-24 24z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 76v14M32 90h36\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M86 18a44 44 0 0 1 2 48\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M56 26a9 9 0 1 1 18 0c0 7-9 16-9 16s-9-9-9-16z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الدراسات الاجتماعية"],"geo":["#7CDCD0","<circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 16v6M50 78v6M16 50h6M78 50h6\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M66 34L56 56 44 44z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M34 66l10-22 12 12z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الجغرافيا"],"hist":["#E9CDA0","<path d=\"M26 14h52a9 9 0 0 1 0 18h-6v46a10 10 0 0 1-10 10H18a9 9 0 0 0 9-9V24a10 10 0 0 0-10-10z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M72 32H62a9 9 0 0 1 0-18\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M38 44h22M38 56h22M38 68h12\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"82\" cy=\"74\" r=\"11\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M82 68v7l4 3\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","التاريخ"],"geoe":["#8FD8E8","<path d=\"M8 62h84l-10 26H20z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"24\" y=\"40\" width=\"22\" height=\"22\" rx=\"3\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"48\" y=\"40\" width=\"22\" height=\"22\" rx=\"3\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"36\" y=\"18\" width=\"22\" height=\"22\" rx=\"3\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M80 62V34h8\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M10 94c8-5 14 5 22 0s14 5 22 0 14 5 22 0 10 3 14 0\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الجغرافيا الاقتصادية"],"geot":["#8FD8E8","<g transform=\"rotate(-38 50 40)\"><rect x=\"38\" y=\"28\" width=\"24\" height=\"24\" rx=\"4\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"8\" y=\"32\" width=\"22\" height=\"16\" rx=\"2\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"70\" y=\"32\" width=\"22\" height=\"16\" rx=\"2\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 40h8M62 40h8M50 52v8\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M40 62a10 10 0 0 1 20 0z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g><path d=\"M66 70c6 0 10-4 10-10M70 84c12 0 20-8 20-20\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الجغرافيا والتقنيات الحديثة"],"watan":["#F6B7A6","<path d=\"M12 90V44h10v8h10v-8h10v8h16v-8h10v8h10v-8h10v46z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M42 90V74a8 8 0 0 1 16 0v16z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 44V10\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 10c10-5 14 5 26 0v16c-12 5-16-5-26 0z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M24 64v6M76 64v6\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","هذا وطني"],"huw":["#F6B7A6","<rect x=\"10\" y=\"22\" width=\"80\" height=\"58\" rx=\"9\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"34\" cy=\"44\" r=\"9\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M20 68c2-14 26-14 28 0z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M60 42h18M60 54h18M60 66h10\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الهوية والمواطنة"],"world":["#9BD4FF","<circle cx=\"50\" cy=\"54\" r=\"28\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M22 54h56M50 26c12 12 12 44 0 56M50 26c-12 12-12 44 0 56\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M8 26l24-10-6 20-6-6z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M76 10a7 7 0 1 1 12 6c-2 4-6 8-6 8s-6-6-6-14z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","العالم من حولي"],"ict":["#A9C7F5","<rect x=\"16\" y=\"18\" width=\"68\" height=\"48\" rx=\"6\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M6 82h88l-8-14H14z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M38 34l-9 8 9 8M62 34l9 8-9 8M54 30l-8 24\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","تقنية المعلومات"],"digi":["#A9C7F5","<rect x=\"20\" y=\"8\" width=\"60\" height=\"84\" rx=\"10\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><rect x=\"29\" y=\"20\" width=\"42\" height=\"46\" rx=\"3\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"79\" r=\"4\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M42 34l18 9-18 10z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","عالمي الرقمي"],"life":["#FFD0E2","<path d=\"M50 84C22 66 12 50 14 36c2-18 26-22 36-4 10-18 34-14 36 4 2 14-8 30-36 48z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 50h10l6-14 8 26 6-12h12\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"84\" cy=\"18\" r=\"7\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","المهارات الحياتية"],"mus":["#E3C4F4","<g transform=\"rotate(38 50 50)\"><path d=\"M46 8h8v34h-8z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M50 40c18 0 24 14 24 28S62 94 50 94 26 82 26 68s6-28 24-28z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"50\" cy=\"64\" r=\"8\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M42 82h16M44 14h-6M56 14h6M44 22h-6M56 22h6\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/></g>","المهارات الموسيقية"],"sport":["#FFCE8A","<circle cx=\"48\" cy=\"54\" r=\"34\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M48 40l13 10-5 15H40l-5-15z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M48 40V21M61 50l19-6M56 65l11 17M40 65L29 82M35 50l-19-6\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M84 8v14M77 15h14\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الرياضة المدرسية"],"art":["#FFC0D0","<path d=\"M48 16c26 0 42 14 42 32 0 14-12 16-22 14-10-1-14 5-10 12 4 8-2 14-12 14C22 88 8 70 8 52s16-36 40-36z\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"30\" cy=\"42\" r=\"6\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"48\" cy=\"32\" r=\"6\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"68\" cy=\"38\" r=\"6\" fill=\"#8CCBFF\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"26\" cy=\"62\" r=\"6\" fill=\"#86E0A6\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","الفنون التشكيلية"],"career":["#C9D6E8","<path d=\"M46 92V16\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M46 20h34l10 9-10 9H46z\" fill=\"#FF7A2F\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M46 46H18L8 55l10 9h28z\" fill=\"#FFC53D\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><circle cx=\"46\" cy=\"12\" r=\"5\" fill=\"#fff\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M30 92h32\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/><path d=\"M58 72l5 5 10-11\" fill=\"none\" stroke=\"#12315C\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"/>","مسارك المهني"]};
ART.fr=['#A9C7F5',ART.en[1],'اللغة الفرنسية'];ART.de=['#FFD98A',ART.en[1],'اللغة الألمانية'];
const RX=[[/متقدمة/,'matha'],[/أساسية/,'mathb'],[/رياضيات/,'math'],[/أحب لغتي/,'love'],[/العربية/,'ar'],[/الإنجليزية/,'en'],[/الفرنسية/,'fr'],[/الألمانية/,'de'],[/الفيزياء/,'phy'],[/الكيمياء/,'chem'],[/الأحياء/,'bio'],
  [/البيئية/,'env'],[/الحضارة/,'civ'],[/الإسلامية/,'isl'],[/ديني/,'dini'],[/الاقتصادية/,'geoe'],[/التقنيات الحديثة/,'geot'],[/الجغرافيا/,'geo'],[/التاريخ/,'hist'],[/وطني/,'watan'],[/الهوية/,'huw'],
  [/الاجتماعية/,'soc'],[/من حولي/,'world'],[/تقنية/,'ict'],[/الرقمي/,'digi'],[/الحياتية/,'life'],[/الموسيقية/,'mus'],[/الرياضة/,'sport'],[/التشكيلية/,'art'],[/المهني/,'career'],[/العلوم/,'sci']];
// رمز المادة في روابط الاختبارات ← رمز الرسمة
const EXK={arb:'ar',eng:'en',ens:'en',wat:'watan'};
const KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1rZHNubmZra2R3ZGt5d253bmpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMDk0MDgsImV4cCI6MjA5NDU4NTQwOH0.girscgcDBxUi2O1kWjD5Q_Uc-6bJZEtuAa_tpZlazQo';
const get=k=>{try{return localStorage.getItem(k);}catch(_){return null;}},set=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
const key=n=>{const m=RX.find(r=>r[0].test(n||''));return m?m[1]:'love';};
const art=(k,c)=>`<svg class="${c||'kart'}" viewBox="0 0 100 100" aria-hidden="true">${(ART[k]||ART.love)[1]}</svg>`;
const color=k=>(ART[k]||ART.love)[0];
const I={fire:'M12 3c1 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.2-3.8 2.3-5 .3 1.6 1 2.3 1.8 2.6C10.2 8.5 10.5 5.5 12 3z',home:'M4 11l8-7 8 7v9H4z',exam:'M6 3h9l4 4v14H6zM9 12l2 2 4-4M9 18h6',ask:'M4 5h16v11h-8l-4 4v-4H4zM8 10.5h8',go:'M15 6l-6 6 6 6',back:'M9 6l6 6-6 6',moon:'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',sun:'M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',play:'M16 5L5 12l11 7z',plan:'M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4M8.5 15l2.3 2.2 4.7-4.4',game:'M7.5 8h9a5 5 0 0 1 4.8 6.4l-.6 2a2.2 2.2 0 0 1-3.7.9L15 15.5H9l-2 1.8a2.2 2.2 0 0 1-3.7-.9l-.6-2A5 5 0 0 1 7.5 8zM8 10.5v3M6.5 12h3M16 11.9v.2',sum:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3.5',print:'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',snd:'M4 10v4h4l5 4V6L8 10zM16.5 9.5a4 4 0 0 1 0 5',mute:'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4',share:'M12 15V4M8 7.5L12 3.5l4 4M7 11H5v9.5h14V11h-2',plus:'M5 4h14v16H5zM12 8.5v7M8.5 12h7',dots:'M12 4.6a.7.7 0 1 0 .01 0M12 11.3a.7.7 0 1 0 .01 0M12 18a.7.7 0 1 0 .01 0',check:'M5 12.5l4.5 4.5L19 7.5',phone:'M7.5 3h9v18h-9zM11 18h2M12 7v6M9.7 11l2.3 2.3 2.3-2.3',save:'M12 4v10M8 10.5l4 4 4-4M5 19.5h14',cam:'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 1 0 7a3.5 3.5 0 1 1 0-7'};
const ic=k=>`<svg class="ki" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const LOGO='<svg class="klg" viewBox="0 0 64 64" aria-hidden="true"><rect x="2" y="2" width="60" height="60" rx="18" fill="#12315C"/><path d="M12 48c8-4 13 4 21 0s11 1 19-3" stroke="#FFC53D" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M41 11l11 10-18 20-13 4 3-14z" fill="#fff"/><path d="M41 11l11 10-6 6.5-11-10z" fill="#FF7A2F"/></svg>';

/* ── الوضع الليلي ── */
const root=document.documentElement;
function theme(v){if(v){set('talib_theme',v);root.dataset.theme=v;}return root.dataset.theme||'light';}
root.dataset.theme=get('talib_theme')==='dark'?'dark':'light';

/* ── الشخصيات الاثنتا عشرة (٢٧ ديسمبر). نسخة الثانوي (T) للصفوف ١٠–١٢ ── */
const BUD={salem:['سالم','#FFC53D','يحبّ المسائل الصعبة'],maryam:['مريم','#8CCBFF','ترتّب أفكارها قبل الحلّ'],majid:['ماجد','#BDEFD0','يقود فريقه ويساعد زملاءه'],shaikha:['شيخة','#FFD9A8','تخطّط ليومها من الصباح'],
  said:['سعيد','#FFC4B4','يقرأ كل ما يقع في يده'],reem:['ريم','#C9E7FF','تحبّ القصص والحروف'],hamad:['حمد','#86E0A6','يتعلّم باللعب والحركة'],noura:['نورة','#D3C0FF','ترسم ما تفهمه'],
  azzan:['عزّان','#FFE29B','يحبّ التاريخ والحكايات'],aisha:['عائشة','#FFB9CC','تحاول حتى تصل'],yousuf:['يوسف','#B9EDE6','يسأل حتى يفهم'],hind:['هند','#FFD98A','تكتشف شيئاً جديداً كل يوم']};
const buddy=()=>get('talib_buddy');            // اسم الرفيق، أو null لمن لم يختر بعد (none من نسخة سابقة: يُسأل من جديد)
const src=(b,pose,g)=>BASE+'chars/'+b+(+g>=10?'T':'')+'-'+pose+'.svg';
const img=(pose,cls,g)=>{const b=buddy();return BUD[b]?`<img class="kbud ${cls||''}" src="${src(b,pose,g||get('talib_grade'))}" alt="" aria-hidden="true">`:'';};
function layer(html,label){const d=document.createElement('div');d.className='klay';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',label);d.innerHTML=html;document.body.appendChild(d);root.style.overflow='hidden';d.done=()=>{d.remove();root.style.overflow='';};return d;}
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// لوح الشخصيات الاثنتي عشرة، وتحته صفة الشخصية المختارة
const grid=(g)=>`<div class="kcp" role="radiogroup" aria-label="الشخصيات">${Object.entries(BUD).map(([k,[n,c]])=>`<button type="button" role="radio" data-b="${k}" style="background:${c}"><span><img src="${src(k,'calm',g)}" alt=""></span><b>${n}</b></button>`).join('')}</div><p class="ktr" aria-live="polite"></p>`;
function pickIn(d,cur,on){const up=()=>{d.querySelectorAll('[data-b]').forEach(b=>b.setAttribute('aria-checked',b.dataset.b===cur));d.querySelector('.ktr').textContent=cur?BUD[cur][0]+' '+BUD[cur][2]+'.':'';on(cur);};
  d.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{cur=b.dataset.b;up();});up();}
const setBud=k=>{set('talib_buddy',k);if(BUD[k])['wave','cheer','think','oops','show'].forEach(p=>{new Image().src=src(k,p,get('talib_grade'));});};   // تُحمَّل وضعياتها مسبقاً (وتُحفظ بلا إنترنت)
function chooseBuddy(cb){
  let cur=BUD[buddy()]?buddy():'';
  const d=layer(`<div class="ktop"><h1>اختر شخصيتك</h1></div>${grid(get('talib_grade'))}<div class="kact"><button type="button" class="kb1" data-x="ok">هذه شخصيتي</button></div>`,'اختيار الشخصية');
  pickIn(d,cur,k=>{cur=k;d.querySelector('.kb1').disabled=!k;});
  d.querySelector('[data-x=ok]').onclick=()=>{setBud(cur);d.done();if(cb)cb();};
}

/* ── التسجيل أول الدخول (٢٧ ديسمبر): الاسم، ثم الصف، ثم الشخصية ──
   الاسم يُحفظ في talib_set.name (الاسم نفسه الذي يناديه به المعلّم)، ويصل مع الصف إلى الإدارة وحدها (talib_register).
   talib_me: '1' سجّل اسمه بعد أن قرأ ذلك، '0' حذف اسمه من عندنا فلا يُرسل عنه شيء حتى يسجّل ثانية. رمز التسجيل talib_rid منفصل عن رمز الزيارات عمداً.
   يُجدَّد مرة كل شهر ما دام الطالب يدخل، فيُحذف من عندنا من غاب سنة. */
const NRX=/^[\p{L}\p{M}][\p{L}\p{M} ]{0,18}[\p{L}\p{M}]$/u;
const tidy=n=>String(n||'').replace(/[\u0640\u200e\u200f]/g,'').replace(/\s+/g,' ').trim().slice(0,20);
const lset=()=>{try{return JSON.parse(get('talib_set')||'{}')||{};}catch(_){return {};}};
const nick=n=>{if(n!==undefined){const s=lset();s.name=n;set('talib_set',JSON.stringify(s));}return lset().name||'';};
const SB='https://mkdsnnfkkdwdkywnwnjh.supabase.co/rest/v1/';
let syn=0;
async function sync(){
  if(location.hostname!=='talib.khotati.com'||syn||navigator.onLine===false)return;
  const n=get('talib_me')==='1'&&NRX.test(nick())?nick():'',g=+get('talib_grade')||0,k=n&&g?n+'|'+g+'|'+new Date().toISOString().slice(0,7):'',old=get('talib_me_s')||'';
  if(k===old||(!k&&!old))return;
  let r=get('talib_rid');if(!r){r=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>(x%36).toString(36)).join('')+Date.now().toString(36);set('talib_rid',r);}
  syn=1;try{const q=await fetch(SB+'rpc/talib_register',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY},body:JSON.stringify({p_ref:r,p_name:n||null,p_grade:g||null})});
    if(q.ok&&await q.json()===true)set('talib_me_s',k);}catch(_){}syn=0;
}
const GR=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
// التسجيل إلزامي (٢٧ ديسمبر — طلب الأستاذ عيسى): لا تخطّي للاسم ولا للشخصية، من أي صفحة دخل الطالب.
// من نقصه شيء (تخطّى سابقاً مثلاً) يُسأل عن الناقص وحده. ومتصفّح لا يحفظ شيئاً لا يُسأل، وإلا تكرّر السؤال في كل صفحة.
const okName=()=>get('talib_me')==='1'&&NRX.test(nick()),keeps=()=>{set('talib_t','1');const k=get('talib_t')==='1';try{localStorage.removeItem('talib_t');}catch(_){}return k;};
const unreg=()=>window===top&&!(okName()&&+get('talib_grade')&&BUD[buddy()])&&keeps();
function join(cb){
  const had=+get('talib_grade')||0;let g=had,cur=BUD[buddy()]?buddy():'',nm=nick(),i=0;
  const st=[okName()?'':'n',had?'':'g',BUD[buddy()]?'':'b','h'].filter(Boolean),d=layer('','التسجيل');d.classList.add('kj');
  const bg=[...document.body.children].filter(x=>x!==d&&!x.inert);bg.forEach(x=>x.inert=true);
  const bar=()=>`<div class="kjt">${i?'<button type="button" class="kbk" data-x="back" aria-label="رجوع">'+ic('back')+'</button>':'<span></span>'}<div class="kdt" role="img" aria-label="الخطوة ${ar(i+1)} من ${ar(st.length-1)}">${st.slice(0,-1).map((_,j)=>`<i${j===i?' class="on"':''}></i>`).join('')}</div><span></span></div>`;
  const go=k=>{i+=k;show();};
  function show(){
    const s=st[i];d.dataset.s=s;d.scrollTop=0;
    if(s==='n'){
      d.innerHTML=bar()+`<form class="kjb"><div class="k3" aria-hidden="true">${['maryam','salem','shaikha'].map((b,j)=>`<img src="${src(b,j===1?'wave':'calm',g)}" alt="">`).join('')}</div><h1>أهلاً بك! ما اسمك؟</h1><p>لنناديك به في دروسك.</p><label class="ksr" for="kn">اسمك الأول</label><input id="kn" maxlength="20" autocomplete="given-name" enterkeyhint="next" placeholder="اسمك الأول" value="${esc(nm)}"><p class="ker" role="alert"></p><p class="kpv">يصل اسمك وصفّك إلى إدارة خُطّة فقط، ولا يراهما غيرها. الاسم الأول يكفي.</p><div class="kact"><button class="kb1">التالي</button></div></form>`;
      const f=d.querySelector('form'),e=d.querySelector('#kn');
      f.onsubmit=ev=>{ev.preventDefault();const v=tidy(e.value);if(!NRX.test(v)){d.querySelector('.ker').textContent=v?'اكتب اسمك بالحروف فقط.':'اكتب اسمك لتبدأ.';e.focus();return;}nm=v;nick(v);set('talib_me','1');go(1);};
    }else if(s==='g'){
      d.innerHTML=bar()+`<div class="kjb"><h1>في أي صف أنت${get('talib_me')==='1'?' يا '+esc(nm):''}؟</h1><p>لنعرض لك دروس صفّك.</p><div class="kgr">${GR.map((n,j)=>`<button type="button" data-g="${j+1}" aria-label="الصف ${n}"${g===j+1?' aria-pressed="true"':''}>${ar(j+1)}</button>`).join('')}</div></div>`;
      d.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{g=+b.dataset.g;set('talib_grade',g);go(1);});
    }else if(s==='b'){
      d.innerHTML=bar()+`<div class="kjb"><h1>اختر شخصيتك</h1>${grid(g)}<div class="kact"><button type="button" class="kb1" data-x="ok">هذه شخصيتي</button></div></div>`;
      pickIn(d,cur,k=>{cur=k;d.querySelector('.kb1').disabled=!k;});
      d.querySelector('[data-x=ok]').onclick=()=>{setBud(cur);go(1);};
    }else{
      const n=get('talib_me')==='1'?nick():'',b=BUD[buddy()];
      d.style.setProperty('--h',b?b[1]:'#86E0A6');
      d.innerHTML=`<div class="kjb khl">${img('cheer','',g)}<h1>${n?'أهلاً يا '+esc(n)+'!':'أهلاً بك!'}</h1><p>${b?b[0]+' معك في كل درس.':'كل شيء جاهز لك.'}</p><div class="kact"><button type="button" class="kb1" data-x="end">ابدأ</button></div></div>`;
      d.querySelector('[data-x=end]').onclick=()=>{bg.forEach(x=>x.inert=false);d.done();if(cb)cb(g);};sync();
    }
    const bk=d.querySelector('[data-x=back]');if(bk)bk.onclick=()=>go(-1);
    const h=d.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
  }
  show();
}

/* ── الألعاب «قريباً» (٢٧ ديسمبر — طلب الأستاذ عيسى): تظهر باهتة ولا تُفتح، وكل ضغطة تُعدّ (talib-go:games).
   للفتح لاحقاً: GAMES=true. للتجربة على غير الموقع الحقيقي: localStorage.talib_lab='1' ── */
const GAMES=false,games=()=>GAMES||(location.hostname!=='talib.khotati.com'&&get('talib_lab')==='1');
let toT;
function gameSoon(){
  if(location.hostname==='talib.khotati.com')hit('talib-go:games');
  let t=document.querySelector('.kto');if(!t){t=document.createElement('div');t.className='kto';t.setAttribute('role','status');document.body.append(t);}
  t.textContent='الألعاب قريباً! نجهّز لك شيئاً ممتعاً.';t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(toT);toT=setTimeout(()=>t.classList.remove('on'),2600);
}

/* ── وقت الراحة: بعد ٤٠ دقيقة نشطة، ويُعرض فقط عند نهاية درس أو اختبار أو في الرئيسية (لا يقطع عملاً بدأه الطالب) ── */
const MAX=40,GAP=10*60000;
const T=()=>{try{const t=JSON.parse(get('talib_study')||'');if(Date.now()-t.at<GAP)return t;}catch(_){}return {m:0,at:Date.now()};};
setInterval(()=>{if(document.hidden)return;const t=T();set('talib_study',JSON.stringify({m:t.m+.5,at:Date.now()}));},30000);
function rest(){
  if(T().m<MAX||document.querySelector('.klay'))return false;
  const m=Math.round(T().m),reset=()=>set('talib_study',JSON.stringify({m:0,at:Date.now()}));let iv;
  const d=layer(`<div class="krest">${img('calm')}<h1>وقت استراحة قصيرة</h1><p>درست نحو ${ar(m)} دقيقة. اشرب ماءً وحرّك جسمك، وتقدّمك محفوظ في مكانه.</p></div><div class="kact"><button type="button" class="kb2" data-x="go">أكمل الآن</button><button type="button" class="kb1" data-x="r">خمس دقائق</button></div>`,'وقت استراحة');
  d.classList.add('kr');
  const end=()=>{clearInterval(iv);reset();d.done();};
  d.querySelector('[data-x=go]').onclick=end;
  d.querySelector('[data-x=r]').onclick=e=>{e.target.hidden=true;const t0=Date.now(),h=d.querySelector('h1'),p=d.querySelector('p');
    const f=()=>{const l=Math.max(0,300-Math.floor((Date.now()-t0)/1000));h.textContent=l?ar(Math.floor(l/60)+':'+String(l%60).padStart(2,'0')):'أهلاً بعودتك';p.textContent=l?'أبعد عينيك عن الشاشة قليلاً.':'متى كنت مستعداً نكمل.';if(!l){clearInterval(iv);d.querySelector('[data-x=go]').textContent='نكمل';}};
    f();iv=setInterval(f,1000);};
  return true;
}
const ar=s=>String(s).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);

/* ── شريط التنقّل ── */
function tabs(on){
  const n=document.createElement('nav');n.className='ktab';n.setAttribute('aria-label','التنقّل');const g=get('talib_grade');
  // on: 0 الرئيسية، 1 الاختبارات، 2 خطّتي، 3 ألعابي (أو ملخّصاتي ما دامت الألعاب مغلقة). الصفوف ١–٤ بلا اختبارات فتأخذ مكانها
  n.innerHTML=[['home','الرئيسية',BASE],...(g&&+g<5?[games()?['game','ألعابي',BASE+'play/',3]:['sum','ملخّصاتي',BASE+'sums/',3]]:[['exam','الاختبارات',BASE+'exams/'+(g?'#'+g:''),1],['plan','خطّتي',BASE+'plan/',2]])]/* «اسأل» عاد «قريباً» (٢ يناير): ['ask','اسأل',BASE+'#/new',9] */.map(([k,t,h,i=0])=>`<a href="${h}"${i===on?' aria-current="page"':''}>${ic(k)}<span>${t}</span></a>`).join('');
  document.body.appendChild(n);return n;
}

/* ── التطبيق: أيقونة على الهاتف، وحفظ الصف كاملاً للعمل بلا إنترنت (sw.js) ── */
let ask=null;const appCbs=[];
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;appCbs.forEach(f=>f());});
addEventListener('appinstalled',()=>{ask=null;set('talib_app','done');appCbs.forEach(f=>f());});
const h1=document.head;for(const [r,h] of [['manifest','manifest.json?v=2'],['apple-touch-icon','app/apple-180.png?v=2'],['icon','app/icon-192.png?v=2']])if(!h1.querySelector(`link[rel="${r}"]`)){const l=document.createElement('link');l.rel=r;l.href=BASE+h;h1.appendChild(l);}
/* ── عدّاد الدخول (٢٦ ديسمبر): صفٌّ في page_views لكل دخولٍ إلى الموقع من أي صفحة، بلا اسم ولا بيانات شخصية.
   الدخول الجديد = أول فتح، أو عودةٌ بعد ٣٠ دقيقة من آخر استعمال. kh_vid رمز الجهاز العشوائي نفسه في pv.js ── */
function hit(page){
  let v=get('kh_vid');if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);set('kh_vid',v);}
  try{fetch(SB+'page_views',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY,Prefer:'return=minimal'},body:JSON.stringify({page,ref:'v:'+v})}).catch(()=>{});}catch(_){}
}
function visit(){
  if(location.hostname!=='talib.khotati.com'||document.visibilityState==='hidden')return;   // نسخ التجربة والمعاينة لا تُعدّ
  const now=Date.now(),last=+get('talib_seen')||0;
  if(now-last<18e5&&now>=last){set('talib_seen',now);return;}
  if(navigator.onLine===false)return;
  set('talib_seen',now);
  hit('talib-visit');
}
/* ── كم طالباً يؤدّي اختباراً الآن (٢٧ ديسمبر) ──
   doing() صحيحة والطالب داخل الأسئلة وقد لمس الصفحة خلال ٥ دقائق: عندها فقط يُحسب. غير ذلك قراءةٌ بلا عدّ.
   العدد حقيقي دائماً: دون ٥ يُعرض عدد اليوم، ودونه لا يُعرض شيء. */
let liveEl=null,touched=Date.now();
addEventListener('pointerdown',()=>{touched=Date.now();},{passive:true});addEventListener('keydown',()=>{touched=Date.now();});
const stu=n=>n%100>=3&&n%100<=10?'طلاب':n%100>=11?'طالباً':'طالب';
// «لست وحدك»: ثلاثة من أصدقاء خُطّة يطلّون من أسفل الشريط، ورفيق الطالب أوّلهم
let liveD=null;
const pals=()=>{const g=get('talib_grade'),me=buddy()||'salem';return [me,...['maryam','salem','noura','hamad'].filter(b=>b!==me)].slice(0,3).map((b,i)=>`<img src="${src(b,i===1?'cheer':'wave',g)}" alt="" style="--i:${i}">`).join('');};
const liveTx=d=>d.now>=5?`<i aria-hidden="true"></i><b>${ar(d.now)}</b> ${stu(d.now)} يؤدّون اختباراً الآن`:`<b>${ar(d.today)}</b> ${stu(d.today)} أدّوا اختباراً اليوم`;
const liveBox=(d,c)=>{const e=document.createElement('div');e.className='klive '+(c||'');e.innerHTML=`<div class="kin"><div class="ktx"><strong>لست وحدك!</strong><span>${liveTx(d)}</span></div><div class="kpl" aria-hidden="true">${pals()}</div></div>`;return e;};
function liveShow(d){
  liveD=d.now>=5||d.today>=5?d:null;
  if(!liveD){if(liveEl)liveEl.hidden=true;return;}
  if(!liveEl){liveEl=liveBox(d);document.body.prepend(liveEl);}
  else liveEl.querySelector('.ktx span').innerHTML=liveTx(d);
  liveEl.hidden=false;
}
// تحيّة قصيرة لحظة بدء الاختبار: تنزل من الأعلى وتختفي وحدها، ولا تمنع اللمس
function liveHi(){if(!liveD||liveD.now<5)return;const e=liveBox(liveD,'khi');e.querySelector('strong').textContent='بالتوفيق، لست وحدك!';document.body.append(e);setTimeout(()=>e.remove(),3400);}
function live(doing,shown){
  if(location.hostname!=='talib.khotati.com')return;
  const f=async()=>{
    if(document.hidden||navigator.onLine===false)return;
    const on=doing&&doing()&&Date.now()-touched<3e5,see=!shown||shown();
    if(!on&&!see)return;
    let v=get('kh_vid');if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);set('kh_vid',v);}
    try{const r=await fetch('https://mkdsnnfkkdwdkywnwnjh.supabase.co/rest/v1/rpc/talib_live_count',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY},body:JSON.stringify(on?{p_ref:v}:{})});
      if(r.ok&&see)liveShow(await r.json());}catch(_){}
  };
  f();setInterval(f,60000);document.addEventListener('visibilitychange',f);return f;
}
/* ── تحدّي اليوم (٢٧ ديسمبر): نتيجة كل يوم في الجهاز {التاريخ: عدد الصحيح}، والسلسلة تُحسب منها فلا تُحفظ وحدها. اليوم بتوقيت مسقط ── */
const dkey=n=>new Date(Date.now()+144e5-(n||0)*864e5).toISOString().slice(0,10);
const dlog=()=>{try{return JSON.parse(get('talib_daily')||'{}')||{};}catch(_){return {};}};
function daily(){const d=dlog();let n=0,i=d[dkey()]!=null?0:1;while(d[dkey(i)]!=null){n++;i++;}return {today:d[dkey()],streak:n,week:[6,5,4,3,2,1,0].map(k=>[dkey(k),d[dkey(k)]])};}
function dailyDone(sc){const d=dlog();if(d[dkey()]==null)d[dkey()]=sc;const k=Object.keys(d).sort().slice(-400);set('talib_daily',JSON.stringify(Object.fromEntries(k.map(x=>[x,d[x]]))));return daily();}
const days=n=>n===1?'يوم واحد':n===2?'يومان متتاليان':ar(n)+(n<11?' أيام متتالية':' يوماً متتالياً');
/* ── بطاقة النتيجة للمشاركة: card.js يُحمَّل عند الطلب فقط ── */
let cjs;const card=o=>{cjs=cjs||new Promise((ok,no)=>{const c=document.createElement('script');c.src=BASE+'card.js?v=1';c.onload=ok;c.onerror=()=>{cjs=null;no();};document.head.append(c);});return cjs.then(()=>window.KHCard(o));};
visit();setTimeout(sync,1500);document.addEventListener('visibilitychange',visit);addEventListener('pointerdown',visit,{passive:true});

if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>navigator.serviceWorker.register(BASE+'sw.js?v=1',{scope:BASE}).catch(()=>{}));
const UA=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1);
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
async function install(){
  if(ask){const a=ask;ask=null;a.prompt();const r=await a.userChoice.catch(()=>({}));if(r.outcome==='accepted')set('talib_app','done');appCbs.forEach(f=>f());return;}
  const st=ios?[['share','اضغط زر المشاركة','في شريط متصفّح سفاري'],['plus','اختر «إضافة إلى الشاشة الرئيسية»','مرّر القائمة إلى أسفل إن لم تظهر'],['check','اضغط «إضافة»','ثم افتح الأيقونة واختر صفّك']]
    :[['dots','افتح قائمة المتصفّح','النقاط الثلاث في أعلى الشاشة'],['plus','اختر «تثبيت التطبيق»','أو «إضافة إلى الشاشة الرئيسية»'],['check','أكّد التثبيت','وتظهر الأيقونة بين تطبيقاتك']];
  const d=layer(`<div class="ktop"><img class="kapi" src="${BASE}app/icon-192.png?v=2" alt=""><h1>ثبّت خُطّة الطالب</h1><p>ثلاث خطوات فقط.</p></div><ol class="kst">${st.map(([i,a,b],n)=>`<li>${ic(i)}<span><b>${a}</b><small>${b}</small></span></li>`).join('')}</ol><p class="kno">فتحت الرابط من واتساب ولم تجد الخيار؟ افتحه في ${ios?'سفاري':'كروم'} أولاً.</p><div class="kact"><button type="button" class="kb1">فهمت</button></div>`,'خطوات التثبيت');
  d.querySelector('button').onclick=()=>d.done();
}
// الحفظ يمرّ على sw.js: كل طلبٍ ناجح يُحفظ هناك، فالنجاح هنا يعني أنه محفوظ
const jget=async u=>{const r=await fetch(BASE+u);if(!r.ok)throw 0;return r.json();};
async function need(g){const [o,l]=await Promise.all([jget('offline.json?v=1'),jget('learn/index.json')]),e=o[g]||{b:0,f:[]},m=l.filter(x=>x.g===+g);
  return {f:[...e.f,...(+g>=5?['exams/daily.html','exams/daily/'+g+'-1.json','exams/daily/'+g+'-2.json','card.js?v=1']:[]),...m.map(x=>'learn/'+x.id+'.json')],b:e.b+m.length*6000,x:e.f.filter(x=>/\.html$/.test(x)).length,l:m.length};}
async function saveGrade(g,tick){
  if(!('serviceWorker' in navigator))throw 0;
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)await new Promise((ok,no)=>{navigator.serviceWorker.addEventListener('controllerchange',ok,{once:true});setTimeout(no,8000);});
  const N=await need(g),q=N.f.slice();let n=0,bad=0;
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  const go=async()=>{while(q.length&&bad<4){const u=q.shift();try{const r=await fetch(BASE+u);if(!r.ok)throw 0;await r.arrayBuffer();}catch(_){bad++;}tick(++n/N.f.length);}};
  await Promise.all([go(),go(),go(),go(),go(),go()]);
  if(bad)throw 0;
  set('talib_saved',JSON.stringify({g:+g,n:N.f.length,at:Date.now()}));return N;
}
const app={isApp,ios,install,need,save:saveGrade,can:()=>!isApp()&&get('talib_app')!=='done',on:f=>appCbs.push(f)};

const css=document.createElement('style');css.textContent=`:root{--c:#FFC53D;--kbg:#fff;--kink:#12315C;--kmu:#55688A;--kso:#F1F5FA;--kln:#DCE5F0;--ktop:#FFC53D;--ktt:#12315C}
:root[data-theme=dark]{--kbg:#0E1B2E;--kink:#F1F5FA;--kmu:#A5B6CC;--kso:#1A2B43;--kln:#2C405C;--ktop:#1A2B43;--ktt:#FFC53D}
.ki{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round;flex:none}
.klg{width:42px;height:42px;flex:none}[data-theme=dark] .klg rect{fill:#2F4E7C}
.ktab{position:fixed;inset:auto 0 0;z-index:8;display:flex;justify-content:center;gap:0;background:var(--kbg);border-top:1.5px solid var(--kln);padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px))}
.ktab a{flex:1;max-width:190px;display:grid;justify-items:center;gap:1px;text-decoration:none;color:var(--kmu);font-weight:700;font-size:13.5px;border-radius:14px}
.ktab .ki{box-sizing:content-box;padding:3px 15px;border-radius:15px}
.ktab [aria-current]{color:var(--kink);font-weight:800}.ktab [aria-current] .ki{background:#FFC53D;color:#12315C}
.klay{position:fixed;inset:0;z-index:50;overflow:auto;background:var(--kbg);color:var(--kink);display:flex;flex-direction:column;font-family:'Baloo Bhaijaan 2',system-ui,sans-serif}
.klay h1{font-family:inherit;font-weight:800;margin:0;font-size:32px;line-height:1.35}.klay p{margin:4px 0 0;font-size:17px;line-height:1.6}
.ktop{background:var(--ktop);color:var(--ktt);padding:calc(24px + env(safe-area-inset-top,0px)) 20px 20px;border-radius:0 0 32px 32px;text-align:center}
.kact{position:sticky;bottom:0;display:flex;gap:10px;padding:12px 18px calc(18px + env(safe-area-inset-bottom,0px));width:100%;max-width:560px;margin:0 auto;box-sizing:border-box;background:var(--kbg)}
.kb1,.kb2{min-height:56px;border-radius:20px;border:0;font:800 18px 'Baloo Bhaijaan 2',sans-serif;cursor:pointer;padding:0 20px}
.kb1{flex:1;background:#FF7A2F;color:#2B1200}.kb2{background:var(--kso);color:var(--kink)}.kb1[hidden]{display:none}.kb1[hidden]{display:none}
.kr,.kr .kact{background:#D3C0FF;color:#12315C}.kr .kb2{background:#fff;color:#12315C;flex:1}
.krest{margin:auto;text-align:center;padding:30px 28px;max-width:460px}.krest .kbud{height:min(38vh,320px);display:block;margin:0 auto 18px}.krest p{font-size:19px}
.klay button:focus-visible,.ktab a:focus-visible{outline:3px solid #12315C;outline-offset:3px}
[data-theme=dark] .ktab a:focus-visible{outline-color:#FFC53D}

.kapi{width:84px;height:84px;display:block;margin:0 auto 8px;border-radius:22px}
.kst{list-style:none;margin:auto;padding:18px;width:100%;max-width:520px;box-sizing:border-box;display:grid;gap:12px}
.kst li{display:flex;align-items:center;gap:14px;background:var(--kso);border-radius:24px;padding:14px 16px}
.kst .ki{box-sizing:content-box;background:#FFC53D;color:#12315C;border-radius:16px;padding:11px}
.kst b{display:block;font-size:18px;line-height:1.45}.kst small{font-size:15px;color:var(--kmu)}
.klay .kno{padding:0 22px;text-align:center;color:var(--kmu);font-size:15px}

.klive{display:grid;grid-template-rows:1fr;background:#12315C;color:#fff;font-family:'Baloo Bhaijaan 2',system-ui,sans-serif;animation:kopen .45s cubic-bezier(.2,.8,.2,1) both}.klive[hidden]{display:none}
.kin{overflow:hidden;min-height:0;display:flex;align-items:flex-end;justify-content:space-between;gap:6px;width:100%;max-width:720px;margin:0 auto;padding:env(safe-area-inset-top,0px) 18px 0;box-sizing:border-box}
.ktx{align-self:center;padding:11px 0}.ktx strong{display:block;font-size:21px;font-weight:800;line-height:1.35}
.ktx span{display:block;font-size:15.5px;font-weight:600;line-height:1.6}.ktx b{font-weight:800;font-size:17px;color:#FFC53D}
.ktx i{display:inline-block;width:9px;height:9px;margin:0 4px 1px 9px;border-radius:50%;background:#5BE08F;animation:klive 1.8s ease-out infinite}
.kpl{display:flex;flex:none;height:76px;overflow:hidden;padding-inline-start:4px}
.kpl img{width:58px;height:auto;align-self:flex-start;margin-top:8px;margin-inline-start:-19px;animation:kpeek .55s cubic-bezier(.3,1.5,.5,1) calc(.25s + var(--i)*.13s) both}.kpl img:first-child{margin-inline-start:0;position:relative;z-index:1}
.khi{position:fixed;z-index:60;inset:0 0 auto;pointer-events:none;border-radius:0 0 26px 26px;overflow:hidden;box-shadow:0 10px 30px rgba(18,49,92,.3);animation:khi 3.4s both}
@keyframes kopen{from{grid-template-rows:0fr}}
@keyframes kpeek{from{transform:translateY(80px)}}
@keyframes khi{0%{transform:translateY(-115%);animation-timing-function:cubic-bezier(.2,.9,.3,1)}11%,88%{transform:none;animation-timing-function:ease-in}100%{transform:translateY(-115%)}}
@keyframes klive{from{box-shadow:0 0 0 0 rgba(91,224,143,.65)}to{box-shadow:0 0 0 9px rgba(91,224,143,0)}}
@media (max-width:359px){.kpl img:nth-child(3){display:none}}
@media (prefers-reduced-motion:reduce){.klive,.klive *{animation:none!important}}@media print{.klive{display:none}}

.kcd{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(18px + env(safe-area-inset-top,0px)) 18px 8px}.kcd img{width:auto;max-width:100%;max-height:min(66vh,620px);border-radius:26px;box-shadow:0 14px 40px rgba(18,49,92,.28);animation:kcin .5s cubic-bezier(.3,1.4,.5,1) both}
.kcd p{color:var(--kmu);text-align:center;margin:0}.klay .klk{border:0;background:none;color:inherit;font:700 16px 'Baloo Bhaijaan 2',sans-serif;text-decoration:underline;min-height:44px;cursor:pointer}
@keyframes kcin{from{transform:scale(.8) rotate(-4deg);opacity:0}}@media (prefers-reduced-motion:reduce){.kcd img{animation:none}}
.kcp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:16px 18px 4px;width:100%;max-width:520px;margin:0 auto;box-sizing:border-box}
@media(min-width:760px){.kcp{max-width:860px;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}}
.kcp button{border:0;border-radius:24px;padding:8px 4px 6px;color:#12315C;font:inherit;cursor:pointer;text-align:center;min-width:0}
.kcp span{display:block;height:clamp(76px,12.2vh,108px);overflow:hidden}.kcp img{height:235%;width:100%;object-fit:contain;object-position:50% 0;display:block}
.kcp b{display:block;font-size:18px;line-height:1.4}.kcp [aria-checked=true]{box-shadow:0 0 0 3px var(--kbg),0 0 0 7px var(--kink)}
.klay p.ktr{text-align:center;min-height:28px;margin:8px 18px 0;font-weight:700}.kb1:disabled{opacity:.45}
.kj{--kbg:#FFC53D;--kink:#12315C;--kso:#fff;background:var(--kbg)}.kj[data-s=g]{--kbg:#8CCBFF}.kj[data-s=b]{--kbg:#FFF1D0}.kj[data-s=h]{--kbg:var(--h)}
.kjt{display:grid;grid-template-columns:84px 1fr 84px;align-items:center;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 0;min-height:52px}
.kbk{border:0;background:none;color:#12315C;font:700 17px 'Baloo Bhaijaan 2',sans-serif;min-height:48px;cursor:pointer;padding:0 8px;justify-self:start}
.kdt{display:flex;gap:7px;justify-content:center}.kdt i{width:9px;height:9px;border-radius:9px;background:rgba(18,49,92,.28);transition:width .2s}.kdt .on{width:32px;background:#12315C}
.kjb{flex:1;display:flex;flex-direction:column;width:100%;max-width:560px;margin:0 auto;padding:10px 20px 0;box-sizing:border-box}.kjb h1:focus{outline:0}.kjb .kact{margin:auto -18px 0;width:auto}
.kj[data-s=b] .kjb{padding-inline:4px}.kj[data-s=b] h1{text-align:center;font-size:30px}.kj[data-s=b] .kact{margin-inline:0}@media(min-width:760px){.kj[data-s=b] .kjb{max-width:880px}}
.kj .kb1{background:#12315C;color:#fff;font-size:20px;min-height:60px;border-radius:24px}
.k3{display:flex;justify-content:center;align-items:flex-end;height:min(28vh,240px);margin:4px 0 14px}.k3 img{height:86%;margin:0 -6px}.k3 img:nth-child(2){height:100%}
.kjb input{font:700 24px 'Baloo Bhaijaan 2',sans-serif;height:64px;border:3px solid transparent;border-radius:22px;padding:0 20px;background:#fff;color:#12315C;margin-top:16px;width:100%;box-sizing:border-box}.kjb input:focus{outline:0;border-color:#12315C}.kjb input::placeholder{color:#6B7C98;font-weight:600}
.klay p.ker{color:#8E1F0B;font-weight:700;min-height:0}.klay p.kpv{font-size:15.5px;margin:6px 0 16px}.ksr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.kgr{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:22px 0 24px}.kgr button{border:0;border-radius:24px;background:#fff;color:#12315C;font:800 34px 'Baloo Bhaijaan 2',sans-serif;min-height:clamp(76px,12vh,104px);cursor:pointer}.kgr button:active,.kgr [aria-pressed=true]{background:#12315C;color:#fff}
.khl{text-align:center;padding-top:calc(24px + env(safe-area-inset-top,0px))}.khl .kbud{height:min(52vh,430px);margin:auto auto 8px;display:block;animation:kjp .7s cubic-bezier(.3,1.6,.5,1) both}.khl h1{font-size:38px}.khl p{font-size:20px}.khl .kact{width:auto}
@keyframes kjp{from{transform:translateY(60px) scale(.8);opacity:0}}
.kto{pointer-events:none;position:fixed;z-index:70;inset-inline:16px;bottom:calc(92px + env(safe-area-inset-bottom,0px));margin:0 auto;max-width:380px;background:#12315C;color:#fff;border-radius:22px;padding:14px 18px;text-align:center;font:700 17px/1.5 'Baloo Bhaijaan 2',sans-serif;opacity:0;visibility:hidden;transform:translateY(16px);transition:.25s}.kto.on{opacity:1;visibility:visible;transform:none}
@media(prefers-reduced-motion:reduce){.khl .kbud{animation:none}.kto{transition:none}}`;document.head.appendChild(css);
window.KH={unreg,BASE,ART,EXK,BUD,LOGO,key,art,color,ic,theme,buddy,img,chooseBuddy,join,nick,sync,tidy,NRX,games,gameSoon,app,rest,tabs,live,liveShow,liveHi,daily,dailyDone,dkey,days,card,layer,ar,name:k=>(ART[k]||[])[2]||k};
// الرئيسية تفتح التسجيل بنفسها (KH.own)، وبقية الصفحات من هنا ثم تُعاد لتعرض اسمه وصفّه
const gate=()=>{if(!KH.own&&unreg())join(()=>location.reload());};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',gate):gate();
})();
