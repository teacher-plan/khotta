-- حذف توقّعات الاختبار بعد إلغاء رقم الهاتف.
delete from public.final_predictions where name in ('اختبار ولي','اختبار معلم');
