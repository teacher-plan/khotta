// عدّاد الزيارات (١٩ ديسمبر): صفٌّ في page_views لكل فتحٍ للصفحة في الجلسة، بلا أي بيانات شخصية.
// يقرؤه المشرف وحده في لوحة الإدارة (تحليلات المنصّة).
window.khPV=function(page){
  try{
    const k='kh_pv_'+page;
    if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');
  }catch(_){}
  const K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1rZHNubmZra2R3ZGt5d253bmpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwMDk0MDgsImV4cCI6MjA5NDU4NTQwOH0.girscgcDBxUi2O1kWjD5Q_Uc-6bJZEtuAa_tpZlazQo';
  try{fetch('https://mkdsnnfkkdwdkywnwnjh.supabase.co/rest/v1/page_views',{method:'POST',keepalive:true,
    headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K,Prefer:'return=minimal'},
    body:JSON.stringify({page})}).catch(()=>{});}catch(_){}
};
