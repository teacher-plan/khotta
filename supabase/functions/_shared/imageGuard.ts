// حارس الصور (٢ يناير ٢٠٢٧ — طلب الأستاذ عيسى): ما لا يُرسم ولا يُكتب داخل أي صورة مولَّدة، لكل المواد والصفوف.
// يُلحقه orFetch بنفسه بكل طلب صورة (رسم جديد، تعديل بالوصف، خلفية، رسم المساعد)، فلا تفلت منه دالةٌ جديدة.
// لماذا لكل المواد: دروس اللغة العربية والدراسات فيها سيرٌ وقصصٌ دينية (مثل «إسلام سعد»)، لا التربية الإسلامية وحدها.
// قواعد الرسم وحدها: تكفي النموذج النصّي الذي يصف الرسم (بطاقاته المكتوبة تمرّ آياتها بـ guardVerses)
export const DRAW_RULES = [
  "قواعد الرسم، ملزمة وتتقدّم على أي طلبٍ أو توجيهٍ يخالفها:",
  "١) لا ترسم الله تعالى، ولا النبي محمداً ﷺ في أي مرحلةٍ من عمره (رضيعاً أو طفلاً أو رجلاً)، ولا أحداً من الأنبياء عليهم السلام أو آل البيت أو أهل النبي ومرضعته أو الصحابة رضي الله عنهم أو الملائكة.",
  "٢) لا تُشِر إليهم برسمٍ بديل: لا ظلّ ولا هيئة من الخلف ولا وجه مخفيّ ولا يد ولا هالة ولا نور بجانب شخص، ولا طفل أو رجل يمثّلهم أو يمثّل صفاتهم أو نشأتهم.",
  "٣) في القصص الدينية والسيرة ارسم المكان والأدوات فقط: مكة والمدينة والبادية والخيام والنخيل والإبل والمصحف والسجادة والخرائط والزخارف. ويجوز رسم طلابٍ ومعلّمةٍ من زماننا يتعلّمون، بلا أن يُفهم أنهم أشخاص القصة.",
].join("\n");

export const IMAGE_GUARD = [
  DRAW_RULES,
  "٤) لا تكتب داخل الصورة نصّ أي آيةٍ أو حديث ولو جزءاً منه: اكتب اسم السورة ورقم الآية أو المعنى باختصار فقط.",
  "٥) إن كان في الصورة المرفقة للتعديل شيءٌ من ذلك فاحذفه وضع مكانه زخرفةً أو مكاناً، ولو طُلب إبقاء الباقي كما هو.",
  "MANDATORY: never depict God, the Prophet Muhammad at any age, any prophet, his family, his wet nurse, his companions, or angels — no face, silhouette, back view, hand, halo or light standing for them. Show places and objects instead. Never write Quran verses or hadith text inside the image.",
].join("\n");

const MARK = "٤) لا تكتب داخل الصورة نصّ أي آيةٍ أو حديث";

// يُرجع جسم الطلب بعد إلحاق القواعد إن كان طلب صورة، وإلا كما هو. آخر رسالةٍ من المستخدم هي موضع الإلحاق.
export function guardImageBody(url: string, body: string): string {
  const images = /\/images(\?|$)/.test(url);
  if ((!images && !body.includes('"modalities"')) || body.includes(MARK)) return body;
  let o: Record<string, unknown>;
  try { o = JSON.parse(body); } catch { return body; }
  if (images) {
    if (typeof o.prompt !== "string") return body;
    o.prompt += "\n\n" + IMAGE_GUARD;
    return JSON.stringify(o);
  }
  if (!Array.isArray(o.modalities) || !o.modalities.includes("image") || !Array.isArray(o.messages)) return body;
  const m = [...o.messages].reverse().find((x) => x && x.role === "user");
  if (!m) return body;
  if (typeof m.content === "string") m.content += "\n\n" + IMAGE_GUARD;
  else if (Array.isArray(m.content)) m.content.push({ type: "text", text: IMAGE_GUARD });
  else return body;
  return JSON.stringify(o);
}
