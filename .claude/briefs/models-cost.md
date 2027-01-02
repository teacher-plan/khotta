# موجز محادثة «دراسة النماذج وتكلفة المعلّم»

**النطاق:** دراسة وتوصية فقط. لا تعدّل دوال ولا هجرات ولا `ai_settings` ولا صفحات، وما يعتمده الأستاذ عيسى تنفّذه «خطة 1».
**الفرع:** `claude/models-cost`. **الطلب:** ٢ يناير ٢٠٢٧. النتيجة للأستاذ عيسى في صفحة خاصة (رابطها في مركز خُطّة).

## الثوابت
- الميزانية الحالية لكل معلّم وأسعار الاشتراكات لا تُمسّ.
- لا رصيد مدفوع قبل إذنه الصريح مع العدد والتكلفة.
- لا أرقام مبيعات ولا هوامش ولا بيانات معلّمين هنا (المستودع عام).

## الحالة (٢ يناير ٢٠٢٧)
- تمّ: جرد المواضع، والأسعار من الصفحات الرسمية، ونموذج التكلفة التقديري، والتوصيات.
- **لم يُقَس:** الاستعمال الفعلي وتكلفة كل ميزة من `ai_cost_log`، والقيم الحيّة في `ai_settings`. المطلوب من الأستاذ عيسى صورة صفحة «حدود الباقات» بلا أسماء.
- لم تُجرَ أي تجربة توليد.

## ثغرات في حساب الميزانية (للإصلاح في «خطة 1» بعد موافقته)
1. `_shared/quota.ts` (`takeQuota`): يجلب صفوف `cost_usd` ويجمعها في الدالة، وSupabase تعيد ١٠٠٠ صفّ على الأكثر (مذكور في `manager.html` عند `admFetchAll`). بعد ألف نداء يتجمّد المجموع فلا يعمل السقف. الحلّ: مجموع في القاعدة بدالة SQL، كما في `get_my_ai_budget`.
2. العلّة نفسها في `budget-alert-check/index.ts`، وهي أشدّ: يجلب صفوف كل المعلّمين معاً، فتنبيه ٨٠٪ يُحسب من أول ألف صفّ للمنصّة.
3. `book-extract` و`lesson-exam` و`lesson-verify` تُسجَّل بـ `user_id` أول معلّم (`lessonExtract.ts` و`lessonSource.ts`) فتُخصم من ميزانيته، ولوحة الإدارة تقول إنها لا تُحسب عليه. الحلّ: `user_id = null`، مع التأكد أن تقارير التكلفة تشمله.
4. «توسعة الرصيد» تكتب `user_storage_limits.extra_budget_usd`، ولا يقرؤه `takeQuota` ولا `get_my_ai_budget`.
5. نداءات مدفوعة لا تُسجَّل: محاولات الصورة التي تردّ ٢٠٠ بلا صورة (حتى ثلاث في `generate-infographic`)، والخطة واللعبة ذات الناتج غير الصالح، و`guideContextFor`، و`extract-lessons`، و`segment-book`، و`index-teacher-guide`، و`generate-lesson-prep-guided`. وإعادة التحضير بالنموذج السريع تُسجَّل باسم النموذج الأول.

## الجرد
«الحيّ» = المذكور في مخطط العمل، ولم يُتحقّق من القاعدة. الأحجام تقديرية بالرموز (داخل / خارج مع التفكير).

| الدالة | الإعداد | الافتراضي في الكود (والحيّ) | الأحجام | الحفظ |
|---|---|---|---|---|
| `generate-lesson-plan` | `model_plan` ← `ai_model` | 3.5-flash-lite (deepseek-chat)؛ الإعادة 3.5-flash-lite | 8400 / 2400، سقف 16000 | كل مرة |
| `generate-game-content` | `model_game` ← `ai_model` | 3.5-flash-lite (deepseek-chat) | 6400 / 1500، سقف 14000 | كل مرة |
| `generate-infographic` | `model_infographic` ← `slide_model` ← `info_model` | **2.5-flash-image** (3.1-flash-image)، 1K | 6000 / 800 + 1120 صورة | كل مرة؛ التجهيز السريع يعيد صورة مشتركة بعد اكتمال عدد النسخ |
| `generate-infographic` (طبقي وخرائط) | نفسه + نصّ 3.5-flash-lite | تجريبي لحسابات محددة | | الخلفية تُحفظ |
| `generate-chat` قصير | `model_chat` ← `chat_model` ← `ai_model` | 2.5-flash-lite | 4400 / 400، سقف 1100 | كل مرة |
| `generate-chat` طويل | `model_chat_pro` | 3.5-flash-lite | 4400 / 1500، سقف 2600 | كل مرة |
| `generate-chat` بصورة | `model_chat_vision` ← `vision_model` | 3.5-flash-lite | 3900 / 900، سقف 1400 | كل مرة |
| `generate-chat` رسم | `model_chat_image` ← `model_infographic` | 3.1-flash-image، **2K** | 800 / 800 + 1680 صورة | كل مرة |
| `exam-khotta` | `model_exam_khotta` | 3.1-pro-preview، وحتى نداءين | 29000 / 13000، سقف 20000 | كل مرة |
| `bookExtract` | `model_book_extract` | 3.1-pro-preview | 17000 / 8500، سقف 32000 | مرة للمنصّة |
| `deriveVersion` و`verifySeeds` | `model_src_*` ← `model_lesson_versions`؛ `model_lesson_verify` | 3.8-flash | 7200 / 8600، ثم 4000 / 6000 | مرة للمنصّة |
| `generate-mindmap` | `model_mindmap` ← `model_summary` | 3.5-flash-lite | 6800 / 3000 | مرة للمنصّة |
| `summarize-lesson-pages` | `model_summary` | من المستخلص بلا نداء، وإلا 3.5-flash-lite | سقف 1200 | من المستخلص |
| `c1-insights`، `c1-noor` | `model_insights` ← `model_chat` | 3.5-flash-lite | 8800 / 1300، 3600 / 1400 | كل مرة |
| `extract-roster`، `c1-school-timing`، `c1-school-logo` | `model_roster` | 3.5-flash-lite | 1900 / 1500 | كل مرة؛ الأخيرتان بلا فحص رصيد (لمدير المدرسة) |
| `platform-help`، `landing-copilot` | `model_platform_help`، `model_landing_copilot` | 3.5-flash-lite | 8800 / 280، 2800 / 220 | على المنصّة، سقف يومي ٥٠٠ و٢٠٠ |
| `ops-analyze`، `ops-copilot`، `ops-actions` | ثابت في الكود | deepseek-chat | سقف 600–1200 | على المنصّة |
| `talib` | `model_talib`، `model_talib_v2` | 3.8-flash، opus-5.5 | | موقوف؛ الشرح مرة للمنصّة |
| `talib` صوت | `talib_tts_provider` | Edge مجاني، وElevenLabs احتياطي | | يُحفظ |
| `exam-bank-ingest`، `segment-book`، `extract-lessons`، `index-teacher-guide` | | 3.8-flash أو 3.5-flash-lite | | للمشرف، والعمل يدوي |
| `generate-exam`، `generate-exam-vision`، `generate-lesson-prep-guided` | | | | لا تستدعيها `cycle1.html` |

**الاحتياطي العام** في `_shared/ai.ts`: 3.5-flash-lite للنص و3.1-flash-image للصور، عند توقف النموذج أو استمرار عطل 5xx. الميزانية قبل كل نداء، وحدود الميزات في `plan_feature_limits` (فارغ = بلا حدّ).

## التوصيات
- **يُجرَّب ثم يُبدَّل بالإعداد وحده:** الصور إلى `google/gemini-nano-banana-3`، والاختبار (ثم القراءة ونسخ الدرس) إلى `google/gemini-helium`. يُحدَّث معهما `PFL_IMG_MODELS` و`PFL_PRICE` في `manager.html`.
- **يبقى:** كل مهام النص الرخيصة. ولـ `deepseek-chat` بديل يُجرَّب خوف التوقف: `claude-haiku-5.5` أو `deepseek-v4.1-flash-1214`.
- **يبقى التجهيز اليدوي** للدروس: أكبر توفير.

## مواعيد
- ١ يناير ٢٠٢٧: تضاعف سعر Gemini 3.8 Flash عند Google بعد انتهاء سعر الإطلاق.
- ١٥ مارس ٢٠٢٧: توقف `gemini-2.5-flash-image`، وهو افتراضي `generate-infographic` إن فرغت الإعدادات، وخيار في `manager.html`.

## المعلّق
موافقة الأستاذ عيسى على إصلاح الثغرات وعلى التجارب، وأرقام الاستعمال الفعلية.
