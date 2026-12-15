-- ٢ ديسمبر (مُطبَّق مباشرةً): منهج اللغة العربية «لغتي الجميلة» للصف الثامن، الفصل الأول.
-- كتاب الطالب ١٦٦ صفحة على R2: books/manual-ar8s1 (رقم الصفحة المطبوعة = الورقة + ١، فتُخزَّن page = المطبوعة − ١ مع offset ١).
-- دليل المعلم ١٩٠ صفحة: teacher-guides/manual-ar8s1 (offset ٢)، وكل الدروس الـ٢٨ مربوطة بصفحاتها في فهرسه.
insert into book_sources(grade,subject,semester,book_no,base_path,page_count,offset_pages) select '8','اللغة العربية','الفصل الأول',1,'books/manual-ar8s1',166,1 where not exists(select 1 from book_sources where grade='8' and subject='اللغة العربية' and semester='الفصل الأول' and book_no=1);
-- صفوف curriculum (٢٨ درساً في ٦ وحدات) وصفّ teacher_guides أُدخلت بالاستعلام المباشر الموثّق في سجلّ الجلسة.
