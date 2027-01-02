"""كتب الفصل الثاني ٢٠٢٧/٢٠٢٦ الجديدة أو الناقصة (٢ يناير ٢٠٢٧) من بوابة المناهج الرسمية ict.moe.gov.om.
الفهارس وصفحات بداية كل درس في الكتاب والدليل قُرئت من صور الصفحات يدوياً (لا نموذج مدفوع).
يحدّث plan.json وguides.json ويكتب الهجرتين:  python3 new2027.py <curriculum.sql> <guides.sql>
offset: صفحة PDF = المطبوعة + offset − 1. وصفحات الدليل هنا صفحات PDF (offset_pages=1)."""
import json, hashlib, os, sys
H = os.path.dirname(os.path.abspath(__file__)); SEM = "الفصل الثاني"
B = "https://ict.moe.gov.om/book/PDF/{g}/{f}/files/downloads/{f}.pdf"; T = "https://ict.moe.gov.om/TeacherBook/PDF/{g}/{f}/{f}.pdf"
q = lambda s: "'" + str(s).replace("'", "''") + "'"
h = lambda g, n: hashlib.md5(f"{g}|{n}|{SEM}|2027".encode()).hexdigest()[:10]
D = "عالمي الرقمي"; E = "العلوم البيئية"
# الوحدات: (الاسم، [(الدرس، صفحة الكتاب المطبوعة، صفحة الدليل PDF، صفحة كتاب النشاط أو None)])
NEW = {
 "information_technology-1": (1, D, "cls1_IT_p2", 3, None, 0, "cls1_TB_IT_P2", [
  ("لنفكّر", [("1.1 اتّباع التعليمات",16,25,None),("1.2 تنفيذ مهمّة بسيطة",24,32,None),("1.3 استكشاف الأخطاء",32,36,None),("1.4 تنفيذ مهمّة معقّدة",38,41,None)]),
  ("هيّا نبرمج", [("2.1 اتّباع القواعد",50,49,None),("2.2 البرمجة في تطبيق ScratchJr",56,56,None),("2.3 لنتدرّب على تطبيق ScratchJr",68,61,None),("2.4 التعامل مع الخلفيّة",72,68,None),("2.5 لنتدرّب على التعامل مع الخلفيّة",76,72,None),("2.6 تدوير الكائن",80,79,None),("2.7 لنتدرّب على التدوير",84,83,None),("2.8 التحكّم بالسرعة",88,90,None),("2.9 لنتدرّب على التحكّم بالسرعة",94,93,None),("2.10 المشروع",97,99,None)])]),
 "information_technology-2": (2, D, "cls2_IT_p2", 0, None, 0, "cls2_TB_IT_P2", [
  ("هيّا نبرمج", [("1.1 كيفيّة البرمجة",18,24,None),("1.2 التحكّم في الوقت",22,30,None),("1.3 حلّ المشكلات",26,35,None),("1.4 طرق تشغيل البرنامج",30,41,None),("1.5 لنتدرّب على طرق تشغيل البرنامج",34,46,None),("1.6 الرسوم المتحرّكة",37,53,None),("1.7 لنتدرّب على الرسوم المتحرّكة",45,58,None),("1.8 التعامل مع الصفحات",52,69,None),("1.9 الأنماط",57,74,None),("1.10 التكرار",64,81,None),("1.11 لنتدرّب على التكرار",69,86,None),("1.12 التحكّم في ظهور كائن",73,93,None),("1.13 لنتدرّب على التحكّم في ظهور الكائن",78,98,None),("1.14 المشروع",82,106,None)])]),
 # الطبعة الجديدة دمجت دروس «لنتدرّب» في ما قبلها؛ والدليل المنشور (٢٠٢٤) يغطّيها بالترتيب نفسه
 "information_technology-3": (3, D, "cls3_IT_P2", 3, None, 0, "cls3_TB_IT_p2", [
  ("هيّا نبرمج", [("1.1 التعامل مع الخوارزميات",16,23,None),("1.2 البرمجة في Scratch",22,29,None),("1.3 تصحيح الأخطاء",34,35,None),("1.4 الدوران",39,41,None),("1.5 التكرارات",50,51,None),("1.6 الرسم في Scratch",62,64,None),("1.7 المشروع",74,78,None)]),
  ("هيّا نصمّم", [("2.1 الأشكال وطرق عرضها",82,84,None),("2.2 تحرير الكائنات ثلاثيّة الأبعاد",92,92,None),("2.3 الرسم الحرّ ثلاثيّ الأبعاد",104,106,None)])]),
 "information_technology-4": (4, D, "cls4_IT_P2", 3, None, 0, "cls4_TB_IT_p2", [
  ("هيّا نبرمج", [("1.1 كيفيّة البرمجة",18,24,None),("1.2 تحرير مظاهر الكائنات",26,30,None),("1.3 مبدأ عمل البرمجة",37,35,None),("1.4 إنشاء الرسوم المتحرّكة",54,55,None),("1.5 إنشاء لعبة",69,69,None),("1.6 المشروع",85,89,None)]),
  ("لنتعامل مع البيانات", [("2.1 الجداول الحسابيّة",94,97,None),("2.2 تنظيم البيانات",101,104,None),("2.3 العمليّات الحسابيّة",111,117,None)])]),
 "environmental_science-12": (12, E, "cls12_SciStd_P2", 2, "cls12_SciAct_P2", 3, "cls12_TB_SciEnv_P2", [
  ("النظم البيئية", [("5-1 النظم البيئية والمناطق الأحيائية",20,48,25),("5-2 الشعاب المرجانية الاستوائية",31,56,30),("5-3 الشاطئ الصخري",40,61,34),("5-4 الشاطئ الرملي",43,67,34),("5-5 غابة القرم",47,72,37)]),
  ("مصايد الأسماك من أجل المستقبل", [("6-1 الحاجة إلى مصايد أسماك مستدامة",62,120,67),("6-2 استراتيجيات رئيسية لاستدامة مصايد الأسماك",71,129,71),("6-3 تربية الأحياء المائية البحرية",93,136,79)]),
  ("التأثيرات البشرية على النظم البيئية البحرية", [("7-1 التأثيرات البيئية للأنشطة البشرية",128,194,None),("7-2 البلاستيك في المحيط",149,204,107),("7-3 تحمّض المحيطات",153,210,112)]),
  ("الحفاظ على التنوع البيولوجي والنظم البيئية", [("8-1 إدارة التنوع البيولوجي",168,238,127),("8-2 الحفاظ على النظم البيئية البحرية",175,248,131)])]),
}
ACT12 = [13,17,20,24,27,34,39,41,43,49,52,57,60,67,69,70,73,81,89,92,99,104]   # النشاط للرياضيات المتقدمة ١٢ بترتيب دروسها الـ٢٢

plan = json.load(open(H + "/plan.json")); guides = json.load(open(H + "/guides.json")); byid = {p["id"]: p for p in plan}
S = ["-- كتب الفصل الثاني ٢٠٢٧/٢٠٢٦ الجديدة والناقصة (مولّدة من tools/curriculum/s2/new2027.py؛ الفهارس مقروءة يدوياً). متعادلة.", "begin;"]
G = ["-- ربط دروس الكتب الجديدة بصفحات دليل المعلّم (صفحات PDF، مقروءة يدوياً بلا رصيد). بعد استيراد الأدلة. متعادلة.", "begin;"]
for sid, (g, n, f, off, af, aoff, tf, units) in NEW.items():
    k = h(g, n); books = [dict(book_no=1, url=B.format(g=g, f=f), base=f"books/s2-{k}-b1", role="student", offset=off, printed=True)]
    if af: books.append(dict(book_no=2, url=B.format(g=g, f=af), base=f"books/s2-{k}-ab", role="activity", offset=aoff, printed=True))
    e = dict(id=sid, grade=g, subject=n, books=books, missing_source=None, lessons_without_book=0, batch="2027")
    if sid in byid: byid[sid].clear(); byid[sid].update(e)
    else: plan.append(e)
    guides[sid] = dict(url=T.format(g=g, f=tf), title="ict.moe.gov.om TeacherBook")
    w = f"semester={q(SEM)} and grade={g} and subject={q(n)}"
    S.append(f"delete from public.curriculum where {w};"); i = 0; rows = []; toc = []
    for u, ls in units:
        for l, p, gp, a in ls:
            i += 1; rows.append(f"({q(SEM)},{g},{q(n)},{q(u)},{q(l)},{i},{p},1)")
            if a: rows.append(f"({q(SEM)},{g},{q(n)},{q(u)},{q(l)},{1000+i},{a},2)")
            toc.append(f"({i},{gp})")
    S.append("insert into public.curriculum (semester,grade,subject,unit,lesson,sort,page,book_no) values\n " + ",\n ".join(rows) + ";")
    G.append("update public.teacher_guides tg set status='indexed', updated_at=now(), toc=(select jsonb_agg(jsonb_build_object('guide_unit',c.unit,'guide_lesson',c.lesson,'guide_page',m.p,'matched_curriculum_id',c.id,'confidence','manual') order by c.sort)\n"
             f"  from public.curriculum c join (values {','.join(toc)}) m(s,p) on m.s=c.sort where c.{w.replace(' and ', ' and c.')})\n where tg.{w.replace(' and ', ' and tg.')};")
# ديني حياتي ٣: نُشر الجزء الأول — يصير الكتاب ١، والجزء الثاني الكتاب ٢ (كانت دروس الجزء الأول تفتح صفحات الثاني)
p = byid["islamic-3"]
if len(p["books"]) == 1:
    p["books"] = [dict(book_no=1, url=B.format(g=3, f="cls3_S2_P1_Islamic"), base="books/s2-0d1deb9f2d-p1", role="student", offset=2, printed=True), {**p["books"][0], "book_no": 2}]
    p.update(missing_source=None, lessons_without_book=0)
S.append(f"update public.curriculum set book_no=2 where semester={q(SEM)} and grade=3 and subject='ديني حياتي' and sort between 13 and 24 and lesson ~ '^[34]-';")
p = byid["math-12p"]
if len(p["books"]) == 1:
    p["books"].append(dict(book_no=2, url=B.format(g=12, f="cls12_MathAdvanceWB_P2"), base="books/s2-f414a573ac-ab", role="activity", offset=0, printed=True))
w = f"semester={q(SEM)} and grade=12 and subject='الرياضيات المتقدمة'"
S.append(f"delete from public.curriculum where {w} and book_no=2;\ninsert into public.curriculum (semester,grade,subject,unit,lesson,sort,page,book_no)\n select c.semester,c.grade,c.subject,c.unit,c.lesson,1000+c.sort,m.p,2 from public.curriculum c join (values "
         + ",".join(f"({i},{a})" for i, a in enumerate(ACT12, 1)) + f") m(s,p) on m.s=c.sort where c.{w.replace(' and ', ' and c.')} and c.book_no=1;")
# فحصٌ ذاتي: يفشل التطبيق كلّه إن نقص درسٌ أو كتابٌ أو ربطُ دليل
exp=[(g,n,sum(len(l) for _,l in u),books_of) for sid,(g,n,f,o,af,ao,tf,u) in NEW.items() for books_of in [1+bool(af)]]
G.append("do $$ declare r record; c int; begin\n for r in select * from (values "+",".join(f"({g},{q(n)},{k},{b})" for g,n,k,b in exp)+") v(g,s,k,b) loop\n"
 "  select count(*) into c from public.curriculum where semester='"+SEM+"' and grade=r.g and subject=r.s and book_no=1; if c<>r.k then raise exception 'lessons % % = %',r.g,r.s,c; end if;\n"
 "  select count(*) into c from public.book_sources where semester='"+SEM+"' and grade=r.g::text and subject=r.s and page_count>50; if c<>r.b then raise exception 'books % % = %',r.g,r.s,c; end if;\n"
 "  select coalesce(sum(jsonb_array_length(toc)),0) into c from public.teacher_guides where semester='"+SEM+"' and grade=r.g and subject=r.s and status='indexed'; if c<>r.k then raise exception 'guide % % = %',r.g,r.s,c; end if;\n end loop;\n"
 "  select count(*) into c from public.curriculum where semester='"+SEM+"' and grade=3 and subject='ديني حياتي' and book_no=2; if c<>12 then raise exception 'islamic3 b2 = %',c; end if;\n"
 "  select count(*) into c from public.curriculum where semester='"+SEM+"' and grade=12 and subject='الرياضيات المتقدمة' and book_no=2; if c<>22 then raise exception 'math12p ab = %',c; end if;\nend $$;")
# الإنجليزية ٦–٨: طبعة ٢٠٢٧ بدل التجريبية (الوحدات والدروس وأرقام الصفحات نفسها، فلا يتغيّر curriculum). الصف ٥ نصّه مطابق فلم يُستبدل.
for g, cb, co, ab, ao in ((6, "cls2B_CB", 1, "cls6B_WB", 2), (7, "cls7_7B_CB", 2, "cls7_7B_Act", 2), (8, "cls8_8B_CB", 2, "cls8_8B_Act", 2)):
    k = h(g, "اللغة الإنجليزية"); p = byid[f"english-{g}"]
    p["books"] = [dict(book_no=1, url=B.format(g=g, f=cb), base=f"books/s2-{k}-b1", role="student", offset=co, printed=True),
                  dict(book_no=2, url=B.format(g=g, f=ab), base=f"books/s2-{k}-ab", role="activity", offset=ao, printed=True)]
S.append("commit;"); G.append("commit;")
open(sys.argv[1], "w").write("\n".join(S) + "\n"); open(sys.argv[2], "w").write("\n".join(G) + "\n")
json.dump(plan, open(H + "/plan.json", "w"), ensure_ascii=False, indent=1); json.dump(guides, open(H + "/guides.json", "w"), ensure_ascii=False, indent=1)
