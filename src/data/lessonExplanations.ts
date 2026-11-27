export interface LessonPedagogicalGuide {
  whyItMattersAr: string;
  simpleBreakdownAr: string[];
  pronunciationSecretAr: string;
  whyItMattersEn?: string;
  simpleBreakdownEn?: string[];
  pronunciationSecretEn?: string;
  commonTrapEn?: string;
  memoryHookEn?: string;
}

export interface CheckpointStudyGuide {
  checkpointId: string;
  titleEn: string;
  titleAr: string;
  coveredLessonRange: string;
  keyTakeawaysEn: string[];
  keyTakeawaysAr: string[];
  mistakeWatchlistEn: string[];
}

export const LESSON_PEDAGOGICAL_GUIDES: Record<string, LessonPedagogicalGuide> = {
  'lesson-1-alphabet-greetings': {
    whyItMattersAr:
      'هذه أول لبنة حقيقية: التمييز بين اسم الحرف وصوته يمنع أخطاء القراءة لاحقاً، والتحية السليمة بـ My name is تعطي انطباعاً واثقاً من أول ثانيتين.',
    simpleBreakdownAr: [
      '١. ٢٦ حرفاً = ٥ متحركة (A, E, I, O, U) + ٢١ ساكناً — الحرف المتحرك هو الذي يفتح أو يمد الكلمة.',
      '٢. تحية طبيعية قصيرة: Hello / Good morning ثم عرّف اسمك: My name is Hossam.',
      '٣. قاعدة ذهبية: الإنجليزية لا تقبل جملة اسمية بلا فعل — ضع is دائماً (My name is، وليس My name).',
    ],
    pronunciationSecretAr:
      'أخرج هواءً خفيفاً من بين الأسنان في H مثل (هـ) هادئة، وامدد صوت ay في Name لتُسمع نيم بوضوح بدون شدّة.',
    whyItMattersEn:
      'Separating letter names from spoken sounds prevents reading errors, and introducing yourself with "My name is..." builds immediate clarity in the first two seconds.',
    simpleBreakdownEn: [
      '1. 26 letters = 5 vowels (A, E, I, O, U) + 21 consonants — vowels open and carry the syllable.',
      '2. Start naturally with "Hello" or "Good morning", then say "My name is Hossam."',
      '3. Golden rule: Every English sentence needs a verb — always include "is" ("My name is", never "My name Hossam").',
    ],
    pronunciationSecretEn:
      'Aspirate /p/ in "pen" with a sharp puff of air from closed lips so it stays distinct from voiced /b/ in "book".',
    commonTrapEn: 'Dropping "is" in "My name Hossam" because Arabic nominal sentences have no present "to be".',
    memoryHookEn: 'Name = Vowel + "is" bridge ("My name IS Hossam").',
  },
  'lesson-2-numbers-polite': {
    whyItMattersAr:
      'الأرقام واللطف هي أساس التعامل اليومي وقراءة النسب المئوية في شغلك لاحقاً؛ نطق teen بشكل مختلف عن ty يمنع التباس 15 و 50 في الأرقام والنسب.',
    simpleBreakdownAr: [
      '١. ١٣–١٩ تنتهي بـ TEEN (الضغط على آخر الكلمة: fif-TEEN)، والعشرات بـ TY (الضغط في البداية: FIF-ty).',
      '٢. Excuse me لطلب الانتباه بأدب قبل السؤال، بينما Sorry للاعتذار بعد موقف.',
      '٣. أضف كلمة Please في بداية أو نهاية أي طلب ليبدو راقياً ومريحاً للأذن.',
    ],
    pronunciationSecretAr:
      'في Thank you و Three أخرج طرف اللسان بلطف ليلامس الأسنان العليا لتنطق (ث) صحيحة لا (س).',
    whyItMattersEn:
      'Clear numbers and polite openers handle cafés, meetings, and exact percentages later; stressing -TEEN vs -TY avoids confusing 15 and 50.',
    simpleBreakdownEn: [
      '1. Numbers 13-19 stress the ending (-TEEN: fif-TEEN); tens stress the start (FIF-ty).',
      '2. Use "Excuse me" to get attention politely before asking; use "Sorry" to apologize afterward.',
      '3. Place color or size adjectives BEFORE the noun ("two blue pens", never "pens blue").',
    ],
    pronunciationSecretEn:
      'Rest the tip of your tongue gently between your front teeth for voiceless /θ/ in "thank" and "three" — never turn it into /s/ or /t/.',
    commonTrapEn: 'Putting color adjectives after nouns ("pen blue") or replacing "Excuse me" with "Sorry" to call a waiter.',
    memoryHookEn: 'Excuse me = BEFORE you interrupt; Sorry = AFTER a mistake; Color BEFORE Noun.',
  },
  'lesson-3-pronouns-to-be': {
    whyItMattersAr:
      '٩٠٪ من أخطاء المبتدئين العرب تأتي من ترجمة "أنا سعيد" إلى I happy بحذف الفعل؛ إتقان am / is / are يحل هذه المشكلة إلى الأبد.',
    simpleBreakdownAr: [
      '١. I تأخذ am دائماً (I’m)، و المفرد (He / She / It) يأخذ is، و الجمع و You يأخذان are.',
      '٢. في النفي نضع not مباشرة بعد am / is / are: I’m not / He isn’t / We aren’t.',
      '٣. في السؤال البسيط نعكس أول كلمتين فقط: You are ready ← Are you ready?',
    ],
    pronunciationSecretAr:
      'في الكلام السريع نختصر I am إلى I’m (آيم) و He is إلى He’s (هيز) ليكون نطقك طبيعياً وسلساً.',
    whyItMattersEn:
      'Most beginner errors come from dropping am/is/are before adjectives or nouns; locking in the 7 pronouns + Be fixes sentence structure permanently.',
    simpleBreakdownEn: [
      '1. Pair I -> am, singular He/She/It -> is, and You/We/They -> are.',
      '2. Make negatives by placing "not" right after Be: I am not, He is not (isn’t), We are not (aren’t).',
      '3. Form yes/no questions by flipping the first two words: "You are ready" -> "Are you ready?"',
    ],
    pronunciationSecretEn:
      'Blend contractions smoothly in speech ("I’m", "He’s", "We’re") and buzz the voiced /ð/ in "they" with vocal-cord vibration.',
    commonTrapEn: 'Saying "He happy" or "We is students" instead of matching "He is" and "We are".',
    memoryHookEn: 'One = is, Me = am, Many or You = are.',
  },
  'lesson-4-articles-objects': {
    whyItMattersAr:
      'لا يُترك الاسم المفرد المعدود في الإنجليزية بلا أداة؛ إتقان قاعدة الصوت في a و an يزيل فوراً أحد أكثر الأخطاء وضوحاً في الكتابة والمحادثة.',
    simpleBreakdownAr: [
      '١. a قبل الصوت الساكن (a pen, a university)، و an قبل الصوت المتحرك (an apple, an hour).',
      '٢. العبرة بالصوت الذي تسمعه لا شكل الحرف المكتوب (h في hour صامت ← an hour).',
      '٣. the للمحدد المعروف للطرفين (the phone on the desk)، ومع الجمع نكتفي بـ s ولا نضع a/an.',
    ],
    pronunciationSecretAr:
      'تُلفظ the عادةً (ذا) قبل السواكن، وتتحول إلى (ذي) قبل الصوت المتحرك لتسهيل الربط مثل the apple (ذي آپل).',
    whyItMattersEn:
      'Singular countable nouns in English cannot stand bare without an article or determiner; following the opening SOUND rule eliminates classic a/an slips.',
    simpleBreakdownEn: [
      '1. Use "a" before a consonant sound (a book, a university) and "an" before a vowel sound (an apple, an hour).',
      '2. Trust the first SPOKEN sound, not only the written letter (silent "h" in "hour" -> "an hour").',
      '3. Use "the" for a specific item both speakers know; never use "a/an" before plural nouns.',
    ],
    pronunciationSecretEn:
      'Pronounce "the" as /ðə/ before consonants ("the desk") and /ðiː/ before vowel sounds ("the apple") for natural linking.',
    commonTrapEn: 'Writing "a apple", "an university", or leaving a singular countable noun bare ("I have pen").',
    memoryHookEn: 'Sound rules a/an: if your throat opens on a vowel sound, add "n" -> an!',
  },
  'lesson-5-present-questions': {
    whyItMattersAr:
      'أكبر نقلة في مستوى A1 هي التفريق الفوري بين سؤال الفعل (Do you work?) وسؤال الصفة/المكان (Are you ready?).',
    simpleBreakdownAr: [
      '١. المضارع البسيط يصف الروتين والحقائق؛ أضف s مع he / she / it في الإثبات فقط.',
      '٢. إذا كان في السؤال فعل حركة نستخدم Do / Does ويعود الفعل لأصله (Does he work?).',
      '٣. إذا لا يوجد فعل حركة (صفة أو وظيفة أو مكان) نستخدم Am / Is / Are.',
    ],
    pronunciationSecretAr:
      'تُنطق Does مثل (دَز) بـ z خفيفة، وفي الحديث السريع تندمج Do you معاً لتقترب من (دُيو).',
    whyItMattersEn:
      'Mastering Present Simple habits and immediately distinguishing action questions ("Do you work?") from state questions ("Are you ready?") unlocks A1 fluency.',
    simpleBreakdownEn: [
      '1. Present Simple expresses daily routines and facts; add -s/-es only with he/she/it in affirmative statements.',
      '2. Action verb question -> start with Do / Does and keep the main verb in base form ("Does she study?").',
      '3. Adjective, noun, or location question -> start with Am / Is / Are ("Are you ready?").',
    ],
    pronunciationSecretEn:
      'Place your top teeth lightly on your bottom lip for /v/ in "every" and "live" — avoid turning /v/ into /f/.',
    commonTrapEn: 'Mixing "Are" with action verbs ("Are you speak English?") or forgetting base form after "Does" ("Does she works?").',
    memoryHookEn: 'Action -> Do/Does + Base Verb; Description/Place -> Am/Is/Are.',
  },
  'lesson-6-prepositions-rescue': {
    whyItMattersAr:
      'ترجمة حروف الجر حرفياً من العربية ("جيد في = good in") خطأ شائع؛ حفظها كقوالب جاهزة يرفع دقة كلامك بسرعة.',
    simpleBreakdownAr: [
      '١. هرم الزمن: AT للساعة (at 9)، و ON لليوم والتاريخ (on Monday)، و IN للشهر وفترة اليوم (in the morning).',
      '٢. المدة مقابل نقطة البداية: for للمدة المحسوبة (for 2 years) و since لبداية التاريخ (since 2024).',
      '٣. تركيبات تحفظ كما هي: good at (ماهر في)، interested in (مهتم بـ)، on time (في الموعد).',
    ],
    pronunciationSecretAr:
      'حروف الجر القصيرة مثل at و in و for تُنطق خفيفة غير مشددة داخل الجملة بينما يرتفع الصوت على الكلمة الأهم بعدها.',
    whyItMattersEn:
      'Literal Arabic translation causes errors like "good in" or "at Monday"; learning the AT-ON-IN time pyramid and fixed collocations boosts accuracy fast.',
    simpleBreakdownEn: [
      '1. Time Pyramid: AT for exact clock times (at 9 AM), ON for days/dates (on Monday), IN for months/years/parts of day (in the morning).',
      '2. Use "for" with total duration (for two years) and "since" with a starting point (since 2024).',
      '3. Lock in fixed pairs as single chunks: "good at", "interested in", "proud of", "on time".',
    ],
    pronunciationSecretEn:
      'Keep unstressed prepositions ("at", "in", "for") light and quick while stressing the content noun right after them.',
    commonTrapEn: 'Saying "good in English" instead of "good at English", or "on the morning" instead of "in the morning".',
    memoryHookEn: 'AT point -> ON day -> IN container (month/city/morning).',
  },
  'lesson-7-listening-family-city': {
    whyItMattersAr:
      'وصف بيتك ومدينتك بطريقة طبيعية يعوّد عقلك على التفكير بالإنجليزية بدل ترجمة "يوجد في مدينتي" إلى have الخاطئة.',
    simpleBreakdownAr: [
      '١. لوجود شيء واحد: There is + مفرد، وللجمع: There are + جمع.',
      '٢. في الاستماع التقط أولاً: الفاعل + الفعل + الكلمة المفتاحية، ولا تتوقف عند كلمة فاتتك.',
      '٣. لا تقل My city have أبداً — استبدلها فوراً بـ My city has أو There are ... in my city.',
    ],
    pronunciationSecretAr:
      'كثيراً ما تختصر There are في الكلام الطبيعي إلى (ذيرار) موصولة بسلاسة دون فصل قاسٍ.',
    whyItMattersEn:
      'Describing places with "There is / There are" breaks the Arabic habit of saying "In my city have", while keyword listening trains natural comprehension.',
    simpleBreakdownEn: [
      '1. Use "There is" + singular/uncountable noun, and "There are" + plural noun.',
      '2. Never write "In my city have..." — say "There are many cafés in my city."',
      '3. When listening at natural speed, catch the main subject + verb + context instead of panicking over one missed word.',
    ],
    pronunciationSecretEn:
      'Link "There are" smoothly (/ðerɑːr/) and keep /v/ voiced in "live" (short /ɪ/) vs long /iː/ in "leave".',
    commonTrapEn: 'Using "have" after a place phrase ("In my neighborhood have a park") instead of "There is a park".',
    memoryHookEn: 'Existence in a place = There is (1) / There are (2+).',
  },
  'lesson-8-past-simple': {
    whyItMattersAr:
      'القدرة على حكي ما فعلته أمس في العمل أو الدراسة تجعلك تروي قصصاً وتجارب حقيقية بدون تردد.',
    simpleBreakdownAr: [
      '١. الإثبات فقط يأخذ التصريف الثاني: watched (منتظم) أو went / saw / had (شاذ).',
      '٢. النفي والسؤال يستخدمان didn’t / Did ويُسحَب الزمن من الفعل فيعود للمصدر (didn’t go).',
      '٣. اربط الأحداث زمنياً بـ Yesterday و First و Then لتبدو القصة متماسكة.',
    ],
    pronunciationSecretAr:
      'انتبه لنهاية -ed: بعد صوت t/d تُنطق (إد) مثل decided، وبعد p/k/s تُنطق (ت) خفيفة مثل practiced.',
    whyItMattersEn:
      'Past Simple lets you tell stories about yesterday, resolved bugs, or past projects cleanly by mastering irregular verbs and the "did / didn’t + base verb" rule.',
    simpleBreakdownEn: [
      '1. Use V2 (regular -ed or irregular went/saw/had) ONLY in affirmative Past Simple sentences.',
      '2. In negatives and questions, "did / didn’t" carries the past tense so the main verb returns to base form ("didn’t go").',
      '3. Sequence your story clearly with "Yesterday", "First", "Then", and "As a result".',
    ],
    pronunciationSecretEn:
      'Pronounce -ed as /t/ after voiceless sounds ("worked", "practiced"), /d/ after voiced sounds ("played"), and /ɪd/ only after /t/ or /d/ ("decided").',
    commonTrapEn: 'Double-marking the past tense ("I didn’t went" or "I was traveled") instead of "I didn’t go" / "I traveled".',
    memoryHookEn: 'DID is the past magnet: once "did" or "didn’t" appears, it pulls "-ed" off the main verb!',
  },
  'lesson-9-daily-errands': {
    whyItMattersAr:
      'أسلوب الطلب اللطيف يحوّل لغتك من جمل جافة ومباشرة إلى تواصل إنساني مريح في أي مقهى أو متجر أو اجتماع.',
    simpleBreakdownAr: [
      '١. استبدل Give me بـ Could I have ..., please? أو I’d like ....',
      '٢. للسؤال عن السعر: How much is it? — ولطلب المقاس: Do you have this in medium?',
      '٣. السؤال المهذب الطويل (Could you tell me where ... is?) يضع is في آخر الجملة!',
    ],
    pronunciationSecretAr:
      'اجعل نبرة السؤال المهذب ترفع الصوت قليلاً في النهاية على كلمة please ليشعر المستمع باللطف.',
    whyItMattersEn:
      'Polite request frames turn blunt commands into warm, natural English in cafés, shops, airports, and client calls.',
    simpleBreakdownEn: [
      '1. Replace blunt imperatives ("Give me") with "Could I have..., please?" or "I would like...".',
      '2. Ask prices with "How much is this?" (never "How many") and sizes with "Do you have this in medium?"',
      '3. Embedded polite questions keep statement word order at the end: "Could you tell me where the exit IS?"',
    ],
    pronunciationSecretEn:
      'Soften "Could you" naturally and lift intonation slightly on "please" to sound warm and approachable.',
    commonTrapEn: 'Saying "Could you tell me where IS the exit?" instead of putting "is" at the end.',
    memoryHookEn: 'Polite outer frame ("Could you tell me...") -> calm statement order inside ("where the exit is").',
  },
  'lesson-10-future-plans': {
    whyItMattersAr:
      'التمييز بين الخطة المرتب لها مسبقاً والقرار السريع الآن يضبط خططك الأسبوعية وتوقعاتك في الشغل بوضوح.',
    simpleBreakdownAr: [
      '١. am/is/are going to = خطة قررتها قبل لحظة الكلام (I am going to travel).',
      '٢. will = قرار لحظي الآن، أو وعد، أو توقع عام (I will send it right now).',
      '٣. قاعدة صارمة: ممنوع تماماً وضع will و going to معاً في نفس الفعل.',
    ],
    pronunciationSecretAr:
      'في المحادثة السريعة تُسمع going to غالباً بصيغة (گانا) ولكن اكتبها كاملة going to دائماً.',
    whyItMattersEn:
      'Distinguishing prior plans ("going to") from instant decisions or promises ("will") brings precision to scheduling and daily work standups.',
    simpleBreakdownEn: [
      '1. Use "am/is/are + going to + base verb" for plans and intentions decided before speaking.',
      '2. Use "will + base verb" for spontaneous decisions right now, offers, and promises ("I’ll check it now").',
      '3. Never combine "will" and "going to" together, and always follow "look forward to" with V-ing.',
    ],
    pronunciationSecretEn:
      'Remember that spoken "gonna" stands for "going to" AND still requires "am/is/are" in front ("I’m gonna practice").',
    commonTrapEn: 'Writing "I will going to..." or "I look forward to meet you" instead of "I am going to..." / "to meeting you".',
    memoryHookEn: 'Planned earlier -> Be going to; Decided right now -> Will.',
  },
  'lesson-11-opinions-connectors': {
    whyItMattersAr:
      'الانتقال إلى B1 يعني ربط جملتين بفكرة ذكية (سبب/نتيجة/تناقض) بدل تكرار and في كل جملة.',
    simpleBreakdownAr: [
      '١. للرأي الشخصي: In my opinion, ... أو Actually, I think ....',
      '٢. للسبب والنتيجة: because (لأن) و so / therefore (لذلك).',
      '٣. للتناقض: اختر أداة واحدة فقط — إما Although في البداية أو however/but في الوسط، ولا تجمعهما!',
    ],
    pronunciationSecretAr:
      'توقف وقفة قصيرة جداً (نصف ثانية) بعد In my opinion و However لترتيب إيقاع جملتك وإبراز ثقتك.',
    whyItMattersEn:
      'Reaching B1 means linking ideas logically with cause, result, and contrast connectors rather than chaining every clause with "and".',
    simpleBreakdownEn: [
      '1. Open opinions cleanly with "In my opinion," OR "I think..." (never both together).',
      '2. Express cause with "because" and result with "so / therefore / as a result".',
      '3. Use ONE contrast marker per relationship — either "Although..." OR "...but/however", never both.',
    ],
    pronunciationSecretEn:
      'Pause briefly after transition markers like "However," and "Actually," to give your speech confident B1 rhythm.',
    commonTrapEn: 'Double-marking contrast ("Although it was hard, but I finished") or stacking "In my opinion, I think...".',
    memoryHookEn: 'One bridge per two clauses: Although X, Y — OR — X; however, Y.',
  },
  'lesson-12-present-perfect-fluency': {
    whyItMattersAr:
      'هذا زمن الإنجازات والخبرات: كيف تحكي عمّا تعلمته وحققته حتى الآن وتربطه بخطوتك التالية بطلاقة B1.',
    simpleBreakdownAr: [
      '١. صيغة المضارع التام: have/has + التصريف الثالث V3 (I have learned / She has made).',
      '٢. نستخدمه لتجربة دون وقت ماضٍ محدد، أو مع already / yet / recently / since / for.',
      '٣. بمجرد ذكر yesterday أو last week ننتقل فوراً إلى الماضي البسيط (I watched yesterday).',
    ],
    pronunciationSecretAr:
      'اختصر I have إلى I’ve (آيڤ) لتندمج بسلاسة مع التصريف الثالث مثل I’ve made great progress.',
    whyItMattersEn:
      'Present Perfect connects past achievements and life experiences to the present moment, separating unfinished/unspecified experience from finished past timestamps.',
    simpleBreakdownEn: [
      '1. Form Present Perfect with "have / has + V3" (I have made, She has improved).',
      '2. Use it for experiences without a finished date, or with already, yet, recently, since, and for.',
      '3. As soon as you add a finished past time marker (yesterday, last week, in 2024), switch to Past Simple.',
    ],
    pronunciationSecretEn:
      'Contract "I have" to "I’ve" (/aɪv/) with a clear voiced /v/ sound before the past participle.',
    commonTrapEn: 'Using Present Perfect with finished time words ("I have watched it yesterday") or saying "take progress" instead of "make progress".',
    memoryHookEn: 'Open timeline up to NOW -> have/has + V3; Closed past timestamp -> V2.',
  },
};

export const CHECKPOINT_STUDY_SUMMARIES: CheckpointStudyGuide[] = [
  {
    checkpointId: 'checkpoint-lessons-1-3',
    titleEn: 'Spiral Checkpoint 1: Zero-to-Sentence Foundations (Lessons 1-3)',
    titleAr: 'نقطة التحقق التراكمية ١: التأسيس من الصفر وبناء الجملة (الدروس ١–٣)',
    coveredLessonRange: 'Lessons 1-3 (A0)',
    keyTakeawaysEn: [
      'Always include a form of "to be" (am/is/are) when naming yourself, describing feelings, or stating jobs.',
      'Place color and size adjectives BEFORE nouns ("two blue pens").',
      'Use "Excuse me" before asking and "Sorry" after a mistake.',
    ],
    keyTakeawaysAr: [
      'لا تترك جملة إنجليزية بدون فعل — استخدم am / is / are دائماً.',
      'الصفة واللون يسبقان الاسم في الإنجليزية.',
      'فرّق بين Excuse me للاستئذان و Sorry للاعتذار.',
    ],
    mistakeWatchlistEn: ['My name Hossam', 'a pen blue', 'He are ready', 'Fiveteen'],
  },
  {
    checkpointId: 'checkpoint-lessons-1-6',
    titleEn: 'Spiral Checkpoint 2: Articles, Present Simple & Prepositions (Lessons 1-6)',
    titleAr: 'نقطة التحقق التراكمية ٢: الأدوات، المضارع البسيط، وحروف الجر (الدروس ١–٦)',
    coveredLessonRange: 'Lessons 1-6 (A0-A1)',
    keyTakeawaysEn: [
      'Choose a vs an by opening spoken sound ("an hour", "a university").',
      'Use Do/Does for action questions and Am/Is/Are for adjectives/places.',
      'Lock in AT (time), ON (day), IN (month/city/morning) + good at / interested in.',
    ],
    keyTakeawaysAr: [
      'اختيار a/an يعتمد على الصوت الأول للكلمة وليس الحرف.',
      'فعل حركة ← Do/Does | صفة أو مكان ← Am/Is/Are.',
      'هرم حروف الجر: at للساعة، on لليوم، in للشهر والفترة.',
    ],
    mistakeWatchlistEn: ['Are you speak English?', 'a hour', 'good in English', 'since two years'],
  },
  {
    checkpointId: 'checkpoint-lessons-1-9',
    titleEn: 'Spiral Checkpoint 3: Storytelling & Everyday Errands (Lessons 1-9)',
    titleAr: 'نقطة التحقق التراكمية ٣: الوصف، الماضي البسيط، والمواقف اليومية (الدروس ١–٩)',
    coveredLessonRange: 'Lessons 1-9 (A0-A2)',
    keyTakeawaysEn: [
      'Describe places with "There is / There are" instead of "In my city have".',
      'Return verbs to base form after "did / didn’t" ("didn’t go", never "didn’t went").',
      'Keep statement order inside indirect polite questions ("Could you tell me where the exit is?").',
    ],
    keyTakeawaysAr: [
      'لوصف ما يوجد بمكان نستخدم There is / There are لا have.',
      'بعد did/didn’t يعود الفعل للمصدر دائماً.',
      'في السؤال المهذب الطويل تأتي is في النهاية.',
    ],
    mistakeWatchlistEn: ['In my city have...', 'I didn’t went', 'Give me coffee', 'How many does it cost?'],
  },
  {
    checkpointId: 'checkpoint-lessons-1-12',
    titleEn: 'Spiral Checkpoint 4: Full B1 Readiness & Fluency Integration (Lessons 1-12)',
    titleAr: 'نقطة التحقق التراكمية ٤: مراجعة الطلاقة الكاملة B1 (الدروس ١–١٢)',
    coveredLessonRange: 'Lessons 1-12 (A0-B1)',
    keyTakeawaysEn: [
      'Separate planned "going to" from instant "will", and never combine them.',
      'Use one contrast marker ("Although..., ..." OR "...; however, ...") without "Although... but".',
      'Use Present Perfect (have/has + V3) for open experiences and Past Simple for finished timestamps.',
    ],
    keyTakeawaysAr: [
      'فرّق بين going to للخطة المسبقة و will للقرار اللحظي.',
      'لا تجمع although و but في نفس الجملة.',
      'المضارع التام للخبرات المفتوحة، والماضي البسيط مع yesterday و last week.',
    ],
    mistakeWatchlistEn: ['I will going to', 'Although..., but...', 'I have watched it yesterday', 'take progress'],
  },
];

export function getLessonPedagogicalGuide(lessonId: string): LessonPedagogicalGuide | undefined {
  return LESSON_PEDAGOGICAL_GUIDES[lessonId];
}
