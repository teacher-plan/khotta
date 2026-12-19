// عدّاد الزيارات (١٩ ديسمبر): صفٌّ في page_views لكل فتحٍ للصفحة في الجلسة، بلا أي بيانات شخصية.
// ref = رمزٌ عشوائي لكل جهاز (لا اسم ولا بريد) لمعرفة عدد مرات دخول كل طالب.
// يقرؤه المشرف وحده في لوحة الإدارة (تحليلات المنصّة).
window.khPV=function(page){
  if(location.hostname!=='talib.khotati.com')return;   // نسخ التجربة والمعاينة لا تُعدّ
  try{
    const k='kh_pv_'+page;
    if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');
  }catch(_){}
  let v='';
  try{v=localStorage.getItem('kh_vid')||'';if(!v){v=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem('kh_vid',v);}}catch(_){}
  const K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1rZHNubmZra2R3ZGt5d253bmpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMDk0MDgsImV4cCI6MjA5NDU4NTQwOH0.girscgcDBxUi2O1kWjD5Q_Uc-6bJZEtuAa_tpZlazQo';
  try{fetch('https://mkdsnnfkkdwdkywnwnjh.supabase.co/rest/v1/page_views',{method:'POST',keepalive:true,
    headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K,Prefer:'return=minimal'},
    body:JSON.stringify(v?{page,ref:'v:'+v}:{page})}).catch(()=>{});}catch(_){}
};
