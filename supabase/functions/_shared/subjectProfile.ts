// ملفّ المادة: تعليماتٌ خاصة تُلحق بتعليمات النظام حسب المادة.
// اللغة الإنجليزية: كل التعليمات الأصلية مكتوبة بالعربية وتطلب ناتجاً عربياً، فكان التحضير
// واللعبة والإنفوجرافيك للإنجليزية يخرج بالعربية. هنا تعليماتٌ إنجليزية تُضاف في آخر النظام
// وتتقدّم صراحةً على قواعد اللغة والأرقام السابقة.

import { inIslamicScope, islamicRules, isIslamicSubject } from "./islamicProfile.ts";
import { inArabicScope, arabicRules } from "./arabicProfile.ts";
import { inMathScope, mathRules } from "./mathProfile.ts";

export function isEnglishSubject(subject: string): boolean {
  return /إنجليزي|انجليزي|الإنكليزي|english/i.test(String(subject || ""));
}

export type ContentTask = "plan" | "game" | "infographic" | "mindmap" | "exam" | "summary" | "chat" | "extract" | "sheet";

// مستوى الإنجليزية لكل صف (٢٤ ديسمبر): من أدلة المعلّم الرسمية. الصفوف ٩–١٢ لا يذكر دليلها مستوى CEFR،
// فتُترك صفحات الدرس هي الحَكَم ولا يُخترع لها مستوى.
const TT = "«Team Together Oman» (Pearson, customised for Oman: Class Book + Activity Book + Teacher's Book)";
type Eng = { series: string; level: string; exams?: string };
const ENG: Record<number, Eng> = {
  1: { series: TT, level: "GSE 10–22, CEFR Pre-A1" },
  2: { series: TT, level: "GSE 17–29, CEFR Pre-A1 to A1" },
  3: { series: TT, level: "GSE 20–32, CEFR A1" },
  4: { series: TT, level: "GSE 24–39, CEFR A1 to A2" },
  5: { series: TT, level: "GSE 30–41, CEFR A2 to A2+", exams: "A1 Movers, A2 Flyers" },
  6: { series: TT, level: "GSE 33–42, CEFR A2 to B1", exams: "A2 Flyers, A2 Key for Schools" },
  7: { series: TT, level: "GSE 34–44, CEFR A2+ to B1", exams: "A2 Flyers, A2 Key for Schools, B1 Preliminary for Schools" },
  8: { series: TT, level: "GSE 41–50, CEFR A2+ to B1", exams: "B1 Preliminary for Schools" },
  9: { series: "«English for Me»", level: "" }, 10: { series: "«English for Me»", level: "" },
  11: { series: "«Engage with English»", level: "" }, 12: { series: "«Engage with English»", level: "" },
};
const gradeOf = (g?: string | number): number => parseInt(String(g ?? "")) || 0;
function style(g: number): string {
  if (!g) return "Match the language level of the lesson pages provided.";
  const age = `about ${g + 6} years old`;
  if (g <= 2) return `Learners are ${age} and are only starting to read and write in English: single words and very short patterns, pictures, listening, pointing, songs and movement. No long reading or writing.`;
  if (g <= 4) return `Learners are ${age}: short simple sentences and high-frequency words, with pictures and models to follow.`;
  if (g <= 8) return `Learners are ${age}: clear sentences and short paragraphs at the level above; do not make tasks babyish or harder than the book.`;
  return `Learners are teenagers, ${age}: mature tone and topics, connected texts and paragraph or longer writing as the lesson asks; never childish language, songs or picture-matching games unless the lesson pages contain them.`;
}

const common = (g: number): string => {
  const e = ENG[g];
  return [
    "### SUBJECT OVERRIDE — ENGLISH LANGUAGE (these rules take precedence over ANY earlier rule about language, script or numerals)",
    `The subject is English as a second language in Omani state schools${g ? `, Grade ${g}` : ""}${e ? `, taught with ${e.series}` : ""}.`,
    e && e.level ? `Official level of this grade's course (Teacher's Book): ${e.level}. Do not go below or above it.`
      : "Take the language level from the lesson pages provided (length of texts, grammar, vocabulary). Do not state or invent a CEFR level.",
    style(g),
    "Write ALL lesson content in clear, correct English exactly as the book uses it: target words, phrases, grammar patterns, instructions, questions, answers, examples, dialogues. Never translate the lesson content into Arabic.",
    "Arabic is allowed ONLY for short glosses of new words (e.g. a vocabulary item's meaning) or a brief note to the teacher where a field explicitly asks for a translation. Keep JSON keys exactly as given.",
    "Use Western digits 0-9 everywhere (not Arabic-Indic digits). Left-to-right English text.",
    "Stay strictly inside the lesson's actual content from the book pages / teacher's guide provided: its vocabulary set, grammar structure, characters, texts, audio track numbers, and activities. Do not introduce vocabulary or grammar from other units.",
  ].join("\n");
};

// نوع الدرس من اسمه في المنهج (Lesson 1: Vocabulary …، Story، Grammar …)
const TYPES_1_8 = [
  "Lesson types in Team Together (detect from the lesson title and pages):",
  "- Vocabulary: present new words with pictures/flashcards and audio (Listen, point and repeat), drill (choral → individual), TPR, then controlled practice and a chant or song.",
  "- Story (Discovery Team): before-you-read prediction, Watch or listen and read, comprehension, act out the story; the story recycles the unit vocabulary and introduces the grammar.",
  "- Grammar: 'Look back!' noticing from the story, the grammar box, controlled practice (choose/complete/match), then freer speaking practice using the structure.",
  "- Vocabulary and Grammar: second word set + second structure, song, personalised speaking.",
  "- Culture + Project: read about cultures around the world and Oman, Find out more video, then a collaborative project with presentation.",
  "- English in action: a functional dialogue (e.g. describing people, asking for a price), pronunciation focus, role-play.",
  "- Skills: Reading (text type, before you read, comprehension, sub-skill tip) / Listening, Speaking and Writing (listening task, speaking task, process writing with a model and a tip).",
  "- Review: recycle unit vocabulary and grammar, self-assessment.",
  "- Get ready for…: exam-style practice of the Cambridge exam part named on the page itself, with an exam tip. Never name another exam.",
  "- Graded reader: extensive reading — before you read, listen and read, after-you-read tasks, values discussion.",
].join("\n");
const TYPES_9_10 = [
  "Lesson types in English for Me (detect from the lesson title and pages): a topic unit built from tasks; Reading and Understanding; Grammar and Vocabulary; Listening and Speaking; Writing; Project.",
  "- Reading: pre-reading question, reading for gist then for detail, vocabulary in context, response to the text. - Grammar and Vocabulary: notice the form in the text, rule, controlled then freer practice. - Listening and Speaking: task before listening, listen for gist/detail, pair or group speaking. - Writing: model text, planning, drafting, checking. - Project: roles, stages and presentation as in the book.",
].join("\n");
const TYPES_11_12 = [
  "Lesson types in Engage with English (detect from the lesson title and pages): Themes made of Units that develop reading, listening, speaking, writing, grammar and vocabulary for study and work.",
  "- Work from the text or task on the page: activate knowledge, gist, detail and inference, language focus from the text, then an extended speaking or writing outcome of the type the lesson asks for.",
].join("\n");
const lessonTypes = (g: number) => (g > 10 ? TYPES_11_12 : g > 8 ? TYPES_9_10 : TYPES_1_8) +
  "\nPlan the lesson in a communicative sequence: Warm-up → Presentation → Practice → Production → Wrap-up, about 40 minutes, with classroom language the teacher actually says in English.";

const taskRules = (g: number): Record<ContentTask, string> => ({
  plan: [
    lessonTypes(g),
    "Fill every field of the JSON in English: outcomes as 'I can …' statements (level = Bloom level in English, e.g. Remember, Understand, Apply, Analyse, Create), strategies, resources (flashcards, audio track numbers, Class Book page, Activity Book page), concepts (target vocabulary and structures), warmup and procedures with the teacher's exact words in English in quotation marks, formative, summative questions with model answers, homework (usually the Activity Book page), tip.",
    "vocabulary: en = the English word/phrase from the lesson, ar = its short Arabic meaning.",
    "misconceptions: typical errors of Arabic-speaking learners for this lesson (pronunciation, spelling, word order, grammar) with a practical fix.",
  ].join("\n"),
  game: [
    "Write every question, option, answer, hint and feedback in English, at the level of this grade, using ONLY the lesson's target vocabulary and structures (e.g. spelling, matching words to meanings, choosing the correct form of the grammar structure, completing sentences from the story).",
    "No Arabic text in the game content except, if a field explicitly asks for it, a short Arabic gloss.",
  ].join("\n"),
  infographic: [
    "All text that appears in the infographic (titles, labels, examples, captions) must be in English, short and suitable for the learners' age, showing the lesson's target words and the grammar pattern with example sentences. Any text drawn in the image must be English with correct spelling.",
  ].join("\n"),
  mindmap: "All node labels in English: the lesson's topic in the centre, branches for vocabulary groups, the grammar structure with an example sentence, the story/text, and the skill of the lesson.",
  exam: `Write all questions, options, instructions and answers in English, at the level of this grade and with the task types the book itself uses (${g && g <= 4 ? "look and match, read and circle, complete the word or sentence, very short writing" : g > 8 ? "reading comprehension, grammar and vocabulary in context, paragraph or longer writing" : "read and circle, match, complete the sentences, short reading, short writing"}). Test only the target vocabulary and structures of the selected lessons.`,
  summary: "Write the summary in English. Quote the exact target words, phrases, grammar examples, story lines, audio track numbers and activity instructions as printed in the book. Do not translate.",
  chat: "When the teacher asks for student-facing material for this English lesson, produce it in English; explanations addressed to the teacher may be in Arabic.",
  extract: "This is an English textbook/teacher's book: keep all extracted lesson content (vocabulary, structures, examples, activity instructions, objectives) in English exactly as printed.",
  sheet: "Write the student summary in English at the level of this grade: target words with meanings, the grammar pattern with an example, and the main idea of the text.",
});

// قواعد المصدر لكل مادةٍ عربية التعليمات: الآيات والأحاديث لا تُكتب من ذاكرة النموذج
const SOURCE_RULES = [
  "قواعد النصوص الشرعية (إلزامية، تتقدّم على ما قبلها):",
  "- لا تكتب آيةً إلا إن وردت بنصّها في مصدر الدرس المرفق، ولا حديثاً إلا إن ورد فيه، وانقل عزوه (السورة والآية، أو راوي الحديث) كما ورد.",
  "- ضع الآية دائماً بين ﴿ ﴾، ولا تضع بينهما غير القرآن. الحديث بين « » ولا يُسبق بـ«قال تعالى».",
  "- لا تغيّر كلمةً أو حرفاً في آيةٍ أو حديث لأي غرض: لا في عبارة خاطئة، ولا بديلٍ في اختيار من متعدد، ولا سؤال «صوّب الخطأ».",
  "- إن احتجت إلى آيةٍ لم ترد في المصدر فاذكر السورة ورقمها دون النصّ، أو أحِل إلى كتاب الطالب.",
].join("\n");
export const sourceRules = (subject: string): string => (isEnglishSubject(subject) ? "" : SOURCE_RULES);

// لا مصدر للدرس (لا مستخلص ولا صفحات): إطارٌ عام من العنوان وحده، بلا ادّعاء ما في الكتاب
export const NO_SOURCE = [
  "تنبيه حاسم: لم تتوفّر صفحات هذا الدرس من الكتاب. لا تخمّن محتواه ولا تدّعِ أنك تعرفه.",
  "ابنِ إطاراً عاماً من عنوان الدرس وحده بمعارف ثابتة لا خلاف فيها ومناسبة للصف. لا تذكر رقم صفحة أو تمرين أو نشاط، ولا اسم شخصية أو قصة أو نصّ على أنه في الكتاب، ولا تاريخاً أو إحصاءً.",
  "لا تكتب نصّ أي آيةٍ أو حديث أو بيت شعر. وحيث يلزم نصّ الدرس أو أمثلته أو تمارينه اكتب: «من كتاب الطالب».",
].join("\n");

export function subjectRules(subject: string, task: ContentTask, grade?: string | number): string {
  if (!isEnglishSubject(subject)) return "";
  const g = gradeOf(grade);
  return `${common(g)}\n${taskRules(g)[task]}`;
}

// ملفّ المادة (المرحلة الثانية): الإسلامية ٥–٩ والعربية والرياضيات ٥–١٢. ما لا ملفّ له يعيد فراغاً
export function profileRules(subject: string, task: ContentTask, grade?: string | number, lesson?: string, unit?: string): string {
  if (inIslamicScope(subject, grade)) return islamicRules(task, grade, lesson);
  if (inArabicScope(subject, grade)) return arabicRules(task, grade, lesson, unit);
  if (inMathScope(subject, grade)) return mathRules(task, grade, lesson, unit);
  return "";
}

// تعليمات المادة كاملةً: الإنجليزية، أو ملفّ المادة ومعه قواعد النصوص الشرعية دائماً
export const allRules = (subject: string, task: ContentTask, grade?: string | number, lesson?: string, unit?: string): string =>
  subjectRules(subject, task, grade) || [profileRules(subject, task, grade, lesson, unit), sourceRules(subject)].filter(Boolean).join("\n\n");

// يُلحق تعليمات المادة في آخر تعليمات النظام (فتتقدّم على ما قبلها)
export function withSubject(system: string, subject: string, task: ContentTask, grade?: string | number, lesson?: string, unit?: string): string {
  return `${system}\n\n${allRules(subject, task, grade, lesson, unit)}`;
}

// ما لا يُرسم في صور التربية الإسلامية، لكل الصفوف
export const drawRules = (subject: string): string => isIslamicSubject(subject)
  ? "لا ترسم النبي ﷺ ولا أحداً من الأنبياء عليهم السلام أو الصحابة رضي الله عنهم أو الملائكة، ولا ظلاً أو هيئةً تدل عليهم: استعمل الأماكن والأدوات والخرائط والزخارف." : "";

// اسم المنهج في تعليمات النظام: الرياضيات والعلوم وحدها على سلسلة كامبردج، وما عداها منهجٌ عُماني (كانت العبارة لكل المواد)
export const curriculumName = (subject: string): string =>
  /رياضيات|^\s*(ال)?علوم\s*$|فيزياء|كيمياء|أحياء|احياء/.test(String(subject || "")) ? "منهج كامبردج" : "المنهج العُماني المعتمد";

// نسخ الدرس (اختبار/ألعاب/تحضير/ملخّص) تأخذ ملفّ المادة إن كان لها ملفّ، وإلا بقيت على مهمة النقل كما كانت
export const versionTask = (kind: string, subject: string, grade?: string | number): ContentTask =>
  inIslamicScope(subject, grade) || inArabicScope(subject, grade) || inMathScope(subject, grade)
    ? (({ exam: "exam", games: "game", prep: "plan", summary: "sheet" } as Record<string, ContentTask>)[kind] || "extract") : "extract";
