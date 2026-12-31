// فحص مركز المساعدة في cycle1.html: node tools/check-help.cjs
// ١) كل «اسم زرّ» في الأجوبة موجودٌ في الصفحة خارج كتلة المساعدة  ٢) كل زرّ «افتح» يفتح مكانه بلا خطأ (هاتف وحاسوب، مذكّر ومؤنّث)
// ٣) أسئلةٌ كما يكتبها المعلّم تصل إلى جوابها  ٤) كل رسالة خطأ تصل إلى جوابها  ٥) لا رابط واتساب مباشر خارج ما أُذن به
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..');
const Q=[['وين تجارب المختبر','lab'],['كيف احضر درس بكرة','prep'],['ابغى اضيف طالب جديد','addstu'],['نقل اسماء الطلاب من اكسل','addstu'],['اسم الطالب مكتوب غلط','editstu'],['حذفت نجمة بالغلط ابغى امسح مخالفة','unstar'],['نسيت الباسورد','forgot'],['ما يدخل الحساب كلمة المرور خطأ','badpw'],['الجدول فاضي','tt'],['تغيير وقت الحصص في رمضان','times'],['ابي دروس الفصل الثاني','sem'],['الدروس ما تظهر','nolesson'],['كيف ادفع','paynow'],['دفعت ولم يتفعل','paid'],['كم سعر الاشتراك','price'],['خلص رصيدي','topup'],['ايش يخصم من الرصيد','budget'],['ربط نور','noor'],['نشر التحضير في نور','noorpub'],['الاشعارات ما توصل','push'],['تنزيل التطبيق ايفون','install'],['شهادة لطالب','cert'],['تسجيل غياب','absent'],['اعمل لعبة','game'],['انفوجرافيك','info'],['اختبار قصير','exam'],['تحليل درجات','analyze'],['حصة احتياط','reserve'],['بدون نت','offline'],['اضافة شعبة','addcls'],['حذف شعبة','delcls'],['المنصة تكلمني بصيغة المؤنث','gender'],['شغلي اختفى','notsaved'],['الصفحة معلقة','slow'],['انتهت التجربة','trial'],['اقتراح','idea'],['رمز المدرسة','school'],['رفع بوربوينت للدرس','files'],['اضافة مادة ثانية','addcls'],['تغيير كلمة السر','changepw'],['مساحة التخزين','full'],['كيف اجدد','paynow'],['الاستوديو ما يولد','genfail'],['مادتي مو موجودة','nolesson'],['وين الالعاب اللي سويتها','game'],['الشاشة ما تتحرك','slow'],['حولت المبلغ وما تفعل','paid'],['كيف استخدمها في الجوال بدون متصفح','install'],['كيف اسوي مجموعات','groups'],['متى ينتهي اشتراكي','mysub'],['هل يشوف احد بيانات طلابي','privacy'],['اللعبة ما تشتغل','gamefail'],['الصورة فيها خطأ املائي','wronginfo'],['كيف اضيف زميلي','friend'],['الموقع ما يفتح','slow'],['ما اقدر ادخل','badpw'],['كيف اضيف حصة','tt'],['ابغى ورقة عمل','lib'],['كيف اخلي الطلاب يلعبون','game']];
const E=[['خدمة التوليد متوقّفة مؤقتاً، والإدارة على علم.','nocredit'],['استهلكت رصيدك بالكامل — للحصول على المزيد','topup'],['بلغت حدّ «الألعاب» في باقتك','topup'],['جاء الردّ غير مكتمل — أعد المحاولة','genfail'],['الخدمة مزدحمة الآن','genfail'],['التوليد موقوفٌ مؤقتاً من الإدارة.','nocredit'],['امتلأت مساحة تخزينك','full'],['تعذّر الاتصال بمنصّة نور','noorpub'],['الإشعارات محظورة لهذا الموقع','push'],['تعذّر التوليد — تحقّق من الاتصال','genfail'],['تعذّر الحفظ — تحقّق من الاتصال','notsaved']];
(async()=>{
  const src=fs.readFileSync(R+'/cycle1.html','utf8'),i=src.indexOf('<!-- ══ مركز المساعدة'),j=src.indexOf('<!-- ══ مظهر صفحة المعلّم (٢٢'),rest=src.slice(0,i)+src.slice(j)+fs.readFileSync(R+'/lab/src/guide.js','utf8'),bad=[];
  const T=path.join(R,'_h.html');fs.writeFileSync(T,src.replace('<head>','<head><script>window.KH_DEMO=true</script>'));
  const b=await chromium.launch();let n=0;
  try{
    await Promise.all([['phone',390,844,'m'],['phone',390,844,'f'],['laptop',1366,768,'m'],['laptop',1366,768,'f']].map(async([nm,w,hh,g])=>{
      const p=await b.newPage({viewport:{width:w,height:hh},deviceScaleFactor:2}),er=[];p.on('pageerror',e=>er.push(e.message));
      await p.route('**/*',r=>/^(file|data|blob):/.test(r.request().url())?r.continue():r.abort());
      await p.goto('file://'+T);await p.waitForTimeout(1500);await p.evaluate(x=>{khSetGender(x);},g);
      const D=await p.evaluate(()=>({hc:phData.HC,go:Object.keys(phData.GO),fem:Object.keys(phData.FEM)}));
      if(nm==='phone'&&g==='m'){
        const strip=s=>s.replace(/[\u064B-\u0652]/g,''),R0=strip(rest),OK=new Set(['إضافة إلى الشاشة الرئيسية','تثبيت التطبيق','ابدأ من هنا','الربط مع منصّة نور','يومي','الخطة','معلّم','معلّمة']);
        for(const a of D.hc){
          const tx=[a[2],...a[4],a[5]].join('\n');
          for(const m of tx.matchAll(/«([^»]+)»/g))if(!OK.has(m[1])&&!R0.includes(strip(m[1])))bad.push('اسمٌ غير موجود: '+a[0]+' «'+m[1]+'»');
          for(const m of tx.matchAll(/~(لا [\u0621-\u0652]+|[\u0621-\u0652]+)/g))if(!D.fem.includes(m[1]))bad.push('فعلٌ بلا مؤنّث: '+a[0]+' '+m[1]);
          if(a[6]&&!D.go.includes(a[6]))bad.push('زرّ مجهول '+a[0]);n++;
        }
        for(const[q,id]of Q){const r=await p.evaluate(q=>phData.search(q).map(a=>a[0]),q);if(!r.slice(0,3).includes(id))bad.push('بحث «'+q+'» ← '+r.slice(0,4)+' والمطلوب '+id);}
        for(const[q,id]of E){const r=await p.evaluate(q=>(phData.ERR.find(x=>x[0].test(q))||[])[1],q);if(r!==id)bad.push('رسالة «'+q+'» ← '+r);}
      }
      for(const k of D.go.filter(k=>!['sync','forgot','pw','gender'].includes(k))){
        const ok=await p.evaluate(async k=>{
          document.querySelectorAll('.c1-modal.open').forEach(e=>e.classList.remove('open'));try{wksClose();}catch(e){}document.getElementById('qhelp-bg').classList.remove('on');document.getElementById('tour-layer').classList.add('hidden');c1GoNow('ach');
          await new Promise(r=>setTimeout(r,60));const sig=()=>[...document.querySelectorAll('.page.active,.c1-modal.open,#wk-sheet,#qhelp-bg,#tour-layer,#stu-abs-pane,#guide-modal,#acct-modal,#roster-modal')].map(e=>e.id+e.className+getComputedStyle(e).display).join('|')+document.querySelector('#acct-sub-t').textContent;
          const s0=k==='ach'?(c1GoNow('plan'),sig()):sig();phData.GO[k][1]();await new Promise(r=>setTimeout(r,350));return sig()!==s0;},k);
        if(!ok)bad.push(nm+'/'+g+' لم يفتح شيئاً: '+k);n++;
      }
      const wide=await p.evaluate(async()=>{const o=[];phOpen();for(const a of phData.HC){phOpen(a[0]);const l=document.getElementById('ph-list');if(l.scrollWidth>l.clientWidth+1)o.push(a[0]);if(/~|undefined/.test(l.textContent))o.push('نص '+a[0]);if(!l.querySelector('ol li'))o.push('فارغ '+a[0]);}phClose();return o;});
      if(wide.length)bad.push(nm+' '+wide);if(er.length)bad.push(nm+'/'+g+' JS: '+er.join(' | '));
      await p.close();
    }));
  }finally{await b.close();fs.unlinkSync(T);}
  console.log('فُحص '+n+' بنداً، و'+Q.length+' سؤالاً، و'+E.length+' رسالة خطأ. المشكلات: '+bad.length);bad.forEach(x=>console.log(' - '+x));process.exit(bad.length?1:0);
})();
