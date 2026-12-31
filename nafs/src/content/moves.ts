/**
 * التمارين. كلها في البيت، بمجسّم متحرّك من TalktoFit 3D Exercises (public/moves).
 * id محفوظ في جلساته، فلا يُغيَّر. speed: سرعة الحركة عن أصلها.
 */
export interface Move {
  id: string;
  name: string;
  how: string;
  kind: 'pulse' | 'power' | 'stretch';
  clip: string;
  speed?: number;
  /** أوضح لحظة في الحركة (٠ إلى ١) للصورة الثابتة. */
  at?: number;
}
export const MOVES: Move[] = [
  { id: 'march', name: 'المشي في المكان', how: 'ارفع ركبة ثم الأخرى بهدوء، وحرّك ذراعيك معها.', kind: 'pulse', clip: 'high-knees-running', speed: 0.45, at: 0.75 },
  { id: 'run', name: 'الركض في المكان', how: 'ارفع ركبتيك أسرع، وانزل على مقدّمة قدمك بخفّة.', kind: 'pulse', clip: 'high-knees-running', at: 0 },
  { id: 'jacks', name: 'القفز مع فتح الذراعين', how: 'اقفز وافتح قدميك وارفع ذراعيك، ثم ارجع. ويمكنك أن تخطو جانبًا بلا قفز.', kind: 'pulse', clip: 'jumping-jack' },
  { id: 'boxing', name: 'ملاكمة الهواء', how: 'قف بثبات وركبتاك مثنيتان قليلًا. سدّد لكمة ثم الأخرى، وأرجع يدك إلى وجهك.', kind: 'pulse', clip: 'shadow-boxing' },
  { id: 'hops', name: 'قفزات خفيفة', how: 'اقفز على مقدّمة قدميك قفزات قصيرة سريعة، وركبتاك لينتان.', kind: 'pulse', clip: 'pogo-hops' },
  { id: 'skater', name: 'القفز الجانبي', how: 'اقفز إلى الجانب على ساق واحدة، ثم إلى الجانب الآخر. ابدأ بخطوة قصيرة.', kind: 'pulse', clip: 'skater-bound' },
  { id: 'climber', name: 'تبديل الركبتين', how: 'يداك على الأرض وجسمك مستقيم. قرّب ركبة إلى صدرك ثم بدّل.', kind: 'pulse', clip: 'mountain-climber', at: 0 },
  { id: 'jumpsquat', name: 'القرفصاء مع القفز', how: 'انزل كأنك تجلس، ثم اقفز لأعلى وانزل بهدوء على قدميك كاملتين.', kind: 'pulse', clip: 'jump-squats' },
  { id: 'thrust', name: 'النزول والرجوع بالقدمين', how: 'ضع يديك على الأرض، وأرجع قدميك للخلف، ثم قرّبهما وقف.', kind: 'pulse', clip: 'squat-thrusts' },
  { id: 'burpee', name: 'بيربي', how: 'انزل إلى وضع الضغط، ثم ارجع بقدميك واقفز. خذه على مهلك فهو متعب.', kind: 'pulse', clip: 'burpee' },
  { id: 'squat', name: 'القرفصاء', how: 'أنزل حوضك كأنك تجلس، وكعباك على الأرض وظهرك مستقيم، ثم قف.', kind: 'power', clip: 'bodyweight-squat' },
  { id: 'chair', name: 'الجلوس والقيام', how: 'اجلس على كرسي ثابت ببطء، ثم قم دون أن تدفع بيديك.', kind: 'power', clip: 'bodyweight-box-squat' },
  { id: 'calf', name: 'القرفصاء مع رفع الكعبين', how: 'انزل ثم قف، وفي آخر الوقوف ارتفع على مقدّمة قدميك.', kind: 'power', clip: 'squat-to-calf-raise' },
  { id: 'wallsit', name: 'الجلوس على الحائط', how: 'أسند ظهرك إلى الحائط وانزل حتى تستوي فخذاك، واثبت وتنفّس.', kind: 'power', clip: 'wall-sit' },
  { id: 'lunge', name: 'الاندفاع بالتبديل', how: 'أرجع ساقًا وانزل حتى تقترب ركبتها من الأرض، ثم قف وبدّل.', kind: 'power', clip: 'bodyweight-alternating-reverse-lunges', at: 0.25 },
  { id: 'sidelunge', name: 'الاندفاع الجانبي', how: 'اخطُ جانبًا واثنِ تلك الركبة والأخرى ممدودة، ثم ارجع وبدّل.', kind: 'power', clip: 'bodyweight-alternating-lateral-lunge', at: 0.25 },
  { id: 'stepup', name: 'صعود الدرجة', how: 'اصعد درجة ثابتة بقدمك كاملة، ثم انزل ببطء وبدّل.', kind: 'power', clip: 'bodyweight-step-up' },
  { id: 'wall', name: 'الضغط المرتفع', how: 'يداك على درجة أو طاولة ثابتة. انزل بصدرك إليها ثم ادفع. وكلما ارتفعت كان أسهل.', kind: 'power', clip: 'bodyweight-elevated-push-up' },
  { id: 'kneepush', name: 'الضغط على الركبتين', how: 'ركبتاك على الأرض وجسمك مستقيم منهما إلى رأسك. انزل بصدرك ثم ادفع.', kind: 'power', clip: 'bodyweight-knee-push-ups' },
  { id: 'pushup', name: 'الضغط', how: 'جسمك خطّ واحد. انزل بصدرك قريبًا من الأرض ثم ادفع.', kind: 'power', clip: 'push-up' },
  { id: 'pike', name: 'ضغط الكتفين', how: 'ارفع حوضك واجعل جسمك كالرقم ٨. أنزل رأسك نحو الأرض ثم ادفع.', kind: 'power', clip: 'pike-push-up' },
  { id: 'bridge', name: 'رفع الحوض', how: 'استلقِ واثنِ ركبتيك. ارفع حوضك واثبت لحظة، ثم أنزله ببطء.', kind: 'power', clip: 'glute-bridge' },
  { id: 'legside', name: 'رفع الساق جانبًا', how: 'استلقِ على جنبك وارفع ساقك العليا ببطء دون أن يميل جسمك. بدّل الجهة في المنتصف.', kind: 'power', clip: 'bodyweight-hip-abduction' },
  { id: 'superman', name: 'رفع الذراعين والساقين', how: 'استلقِ على بطنك، وارفع ذراعيك وساقيك قليلًا، واثبت لحظة ثم أنزلها.', kind: 'power', clip: 'supermans' },
  { id: 'birddog', name: 'مدّ الذراع والساق', how: 'على يديك وركبتيك، مدّ ذراعًا والساق المعاكسة لها، واثبت ثم بدّل.', kind: 'power', clip: 'bird-dog', at: 0.25 },
  { id: 'crunch', name: 'رفع الكتفين', how: 'استلقِ واثنِ ركبتيك. ارفع كتفيك قليلًا دون أن تشدّ رقبتك.', kind: 'power', clip: 'crunches' },
  { id: 'situp', name: 'الجلوس من الاستلقاء', how: 'استلقِ واثنِ ركبتيك، وارتفع حتى تجلس، ثم انزل ببطء.', kind: 'power', clip: 'sit-up' },
  { id: 'bicycle', name: 'الدراجة', how: 'استلقِ وقرّب ركبة من الكوع المعاكس لها، ثم بدّل كأنك تقود دراجة.', kind: 'power', clip: 'bicycle-crunches' },
  { id: 'deadbug', name: 'خفض الذراع والساق', how: 'استلقِ وارفع ذراعيك وركبتيك. أنزل ذراعًا والساق المعاكسة، وظهرك ملتصق بالأرض، ثم بدّل.', kind: 'power', clip: 'dead-bug', at: 0.25 },
  { id: 'legraise', name: 'رفع الساقين', how: 'استلقِ وارفع ساقيك معًا، ثم أنزلهما ببطء. اثنِ ركبتيك إن تعب ظهرك.', kind: 'power', clip: 'lying-straight-leg-raise' },
  { id: 'plank', name: 'الثبات على الساعدين', how: 'ساعداك على الأرض وجسمك خطّ واحد. اثبت وتنفّس ولا تحبس نفسك.', kind: 'power', clip: 'front-plank-on-elbows' },
  { id: 'sideplank', name: 'الثبات الجانبي', how: 'استند إلى ساعد واحد وارفع حوضك حتى يستقيم جسمك. بدّل الجهة في المنتصف.', kind: 'power', clip: 'elbow-side-plank' },
  { id: 'arms', name: 'دوائر الذراعين', how: 'افتح ذراعيك وارسم بهما دوائر إلى الأمام ثم إلى الخلف.', kind: 'stretch', clip: 'arm-circles-front-back', at: 0.25 },
  { id: 'side', name: 'تمديد الجانب', how: 'اجلس وارفع ذراعًا ومِل إلى الجهة الأخرى حتى تشعر بشدّ خفيف. بدّل في المنتصف.', kind: 'stretch', clip: 'pilates-mermaid' },
  { id: 'chest', name: 'فتح الصدر على الحائط', how: 'ضع ذراعك على الحائط وأدر صدرك بعيدًا عنه ببطء. بدّل في المنتصف.', kind: 'stretch', clip: 'standing-wall-shoulder-opening-stretch' },
  { id: 'fold', name: 'الانحناء ثم القرفصاء', how: 'انحنِ نحو قدميك، ثم انزل بحوضك وارفع صدرك، وارجع.', kind: 'stretch', clip: 'bodyweight-squat-to-stand' },
  { id: 'hinge', name: 'الانحناء من الحوض', how: 'أرجع حوضك للخلف وظهرك مستقيم حتى تشعر بشدّ خلف ساقيك، ثم قف.', kind: 'stretch', clip: 'hip-hinge-drill' },
  { id: 'seated', name: 'تمديد مقدّمة الورك', how: 'ركبة على الأرض والأخرى أمامك. تقدّم بجسمك ببطء وظهرك مستقيم. بدّل في المنتصف.', kind: 'stretch', clip: 'half-kneeling-hip-flexor-rock' },
  { id: 'knee', name: 'ضمّ الركبة إلى الصدر', how: 'قف وضمّ ركبة بيديك إلى صدرك، ثم أنزلها وبدّل. استند إلى الحائط إن احتجت.', kind: 'stretch', clip: 'walking-knee-hugs', at: 0.25 },
  { id: 'balance', name: 'التوازن على ساق', how: 'قف على ساق واحدة وذراعاك مفتوحتان، وانظر إلى نقطة ثابتة. بدّل في المنتصف.', kind: 'stretch', clip: 'single-leg-balance' },
  { id: 'child', name: 'تقويس الظهر', how: 'على يديك وركبتيك، قوّس ظهرك لأعلى ثم أرخِه لأسفل مع نفَسك.', kind: 'stretch', clip: 'cat-camel' },
  { id: 'thread', name: 'لفّ الظهر', how: 'على يديك وركبتيك، ضع يدًا على رأسك وأدر كوعك إلى أعلى ثم إلى أسفل. بدّل في المنتصف.', kind: 'stretch', clip: 'quadruped-thoracic-rotation' },
  { id: 'cobra', name: 'رفع الصدر', how: 'استلقِ على بطنك، وادفع بيديك حتى يرتفع صدرك وحوضك على الأرض، ثم انزل.', kind: 'stretch', clip: 'prone-press-up-spinal-extension' },
  { id: 'greatest', name: 'التمديد الشامل', how: 'اخطُ للأمام بجانب يدك، ثم أدر صدرك وارفع ذراعك. ارجع وبدّل.', kind: 'stretch', clip: 'worlds-greatest-stretch' },
];
export const MOVE_KINDS = [['pulse', 'تنشيط'], ['power', 'قوة'], ['stretch', 'إطالة']] as const;
export const moveOf = (id: string) => MOVES.find((m) => m.id === id);

export interface Session {
  id: string;
  title: string;
  about: string;
  moves: string[];
  work: number;
  rest: number;
  rounds: number;
}
export const SESSIONS: Session[] = [
  { id: 'five', title: 'خمس دقائق تحرّك', about: 'حين تريد أن تغيّر حالك بسرعة', moves: ['march', 'jacks', 'squat', 'wall', 'run', 'boxing', 'march', 'arms'], work: 30, rest: 8, rounds: 1 },
  { id: 'start', title: 'قوة البيت، بداية هادئة', about: 'لمن يبدأ أو يرجع بعد انقطاع', moves: ['march', 'chair', 'wall', 'bridge', 'legside', 'plank'], work: 30, rest: 20, rounds: 2 },
  { id: 'strong', title: 'قوة البيت، مستوى أعلى', about: 'للجسم كله، وفيه جهد', moves: ['jacks', 'squat', 'pushup', 'lunge', 'birddog', 'plank'], work: 40, rest: 20, rounds: 3 },
  { id: 'calm', title: 'إطالة قبل النوم', about: 'هادئة، بلا قفز', moves: ['child', 'thread', 'cobra', 'side', 'seated', 'knee'], work: 45, rest: 8, rounds: 1 },
];

export const ACTIVITIES = ['مشي', 'جري', 'نادٍ رياضي', 'كرة قدم', 'سباحة', 'دراجة'] as const;
export const CARE = 'توقّف إن شعرت بألم أو دوار أو ضيق في صدرك. وإن كانت عندك إصابة أو حالة صحية فاسأل طبيبك أولًا.';
