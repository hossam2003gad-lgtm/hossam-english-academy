import type { Quiz } from '@/types/coach';

/**
 * Hossam's Comprehensive Arabic + English Interactive Quizzes.
 * Reframed completely around General English Mastery (pronunciation, tenses,
 * daily conversations, listening comprehension, prepositions, past storytelling,
 * shadowing fluency, and free AI speaking prompts).
 * Every question includes a clear Arabic explanation (`explanationAr`).
 */
export const QUIZZES: Quiz[] = [
  // =========================================================================
  // 1. DAY 1 — Breaking Silence, Pronunciation & Self-Introduction
  // =========================================================================
  {
    id: 'quiz-day1-foundations-pronunciation',
    titleAr: 'اختبار حسام — اليوم ١: كسر رهبة التحدث والنطق والتعارف الأول',
    titleEn: 'Day 1: Pronunciation, Listening & Natural Introductions',
    descriptionAr:
      'يقيس فهمك لتقنية Shadowing، تصحيح الأخطاء الأساسية عند التعريف بنفسك، وأهم عبارات البداية بثقة.',
    moduleTagAr: 'اليوم ١ · الانطلاقة والنطق',
    dayHint: 1,
    relatedResourceIds: [
      'res-zamerican-listening',
      'res-cozy-shadowing',
      'res-vanessa-intro',
    ],
    estMinutes: 14,
    passingScorePct: 70,
    questions: [
      {
        id: 'q1-1',
        type: 'mcq',
        promptAr: 'ما الطريقة الصحيحة لتطبيق تمرين التظليل الصوتي (Shadowing) مع فيديو English Cozy Chat؟',
        promptEn: 'What makes Shadowing Practice work best for building fluency?',
        options: [
          'Reading subtitles silently in your head only',
          'Speaking out loud right alongside the speaker, copying rhythm and stress',
          'Stopping to translate every word into Arabic before repeating',
          'Listening at 3x speed without speaking',
        ],
        correctIndex: 1,
        explanationAr:
          'سر الـ Shadowing هو النطق بصوت مسموع متزامن مع المتحدث وتقليد النبرة والإيقاع؛ هذا يمرّن عضلات اللسان والأذن معاً على الكلام الطبيعي.',
        hintAr: 'الكلمة المفتاحية: النطق بصوت مسموع متزامن.',
        difficulty: 'beginner',
        skillTag: 'shadowing-technique',
      },
      {
        id: 'q1-2',
        type: 'mcq',
        promptAr: 'كما تعلمنا مع Vanessa: أي جملة طبيعية ولطيفة لتقديم نفسك في لقاء أو دردشة جديدة؟',
        promptEn: 'Choose the most natural self-introduction:',
        options: [
          'I am Hossam, nice to meet you! I live in Cairo and I love learning new skills.',
          'My name Hossam. I living Cairo. Thank you finish.',
          'Hello sir, I am very age 25 and I like food.',
          'I have Hossam and I am from Arabic.',
        ],
        correctIndex: 0,
        explanationAr:
          'الجملة الأولى طبيعية ومكتملة الأركان: التحية (nice to meet you) + الاسم مع am + مكان السكن والاهتمام في المضارع البسيط.',
        difficulty: 'beginner',
        skillTag: 'self-intro',
      },
      {
        id: 'q1-3',
        type: 'fix',
        promptAr: 'صحح هذا الخطأ الشائع الذي يقع فيه كثير من المبتدئين عند ذكر الخبرة أو السنوات:',
        incorrectSentence: 'Hello, I am Hossam and I am two years experience in design.',
        acceptedAnswers: [
          'Hello, I am Hossam and I have two years of experience in design.',
          'Hello, I am Hossam, and I have two years of experience in design.',
          "Hello, I'm Hossam and I have two years of experience in design.",
          "Hello, I'm Hossam, and I have two years of experience in design.",
          'Hello, I am Hossam and I have two years experience in design.',
        ],
        modelCorrection:
          'Hello, I am Hossam and I have two years of experience in design.',
        explanationAr:
          'في الإنجليزية نمتلك الخبرة ولا نكونها! فنقول (I have two years of experience in ...) وليس (I am ...).',
        hintAr: 'استخدم الفعل have مع الخبرة.',
        difficulty: 'beginner',
        skillTag: 'have-vs-be',
      },
      {
        id: 'q1-4',
        type: 'fill',
        promptAr: 'أكمل العبارة الطبيعية للسؤال عن حال الشخص الآخر بعد التحية:',
        sentenceTemplate: 'Hi! It is great to ___ you. How is your day ___?',
        wordBank: ['meet', 'going', 'watching', 'doing', 'sleep', 'run'],
        acceptedAnswers: ['meet going'],
        correctAnswer: 'meet ... going',
        explanationAr:
          'التحية الطبيعية: (It is great to meet you) عند اللقاء الأول، وسؤال (How is your day going?) طريقة دافئة ومحبوبة في الحديث اليومي.',
        difficulty: 'beginner',
        skillTag: 'greetings',
      },
      {
        id: 'q1-5',
        type: 'mcq',
        promptAr: 'من كورس الاستماع (ZAmericanEnglish): لماذا لا نفهم أحياناً كلمات نعرفها مكتوبة عند سماعها بسرعة؟',
        promptEn: 'Why do familiar words sometimes sound unfamiliar in spoken English?',
        options: [
          'Speakers link words together (connected speech) and soften unstressed syllables.',
          'Spoken English uses completely different dictionary words.',
          'English speakers never pronounce vowels.',
          'Because you need to memorize 20,000 rare words first.',
        ],
        correctIndex: 0,
        explanationAr:
          'الربط الصوتي (Connected Speech) مثل ربط going to إلى gonna أو نطق did you بسرعة يغيّر شكل الكلمة سمعياً؛ لذا الاستماع المتكرر يحل هذه العقبة.',
        difficulty: 'elementary',
        skillTag: 'listening-basics',
      },
      {
        id: 'q1-6',
        type: 'interview_prompt',
        promptAr: 'تدريبك الأول يا حسام — قدّم نفسك بالإنجليزية في ٣ إلى ٤ جمل واضحة (اسمك، ما تفعله حالياً، واهتماماتك):',
        promptEn: 'Hi Hossam! Nice to meet you. Tell me a little about yourself.',
        framework: 'General',
        keyPointsAr: [
          'ابدأ بتحية لطيفة واسمك الواضح',
          'اذكر ما تدرسه أو تعمل به الآن بجملة سليمة',
          'أضف هواية أو هدفاً لتعلم الإنجليزية (مثل السفر أو التطوير)',
        ],
        rubricItemsAr: [
          'استخدمتُ I am مع الاسم/الصفة و I have مع الخبرة أو الاهتمامات',
          'نطقتُ الجمل بصوت مسموع وواضح',
          'أنهيتُ التقديم بسؤال لطيف مثل And what about you?',
        ],
        modelAnswerEn:
          'Hi! Nice to meet you too. My name is Hossam, and I am currently working on improving my English every day. In my free time, I enjoy reading tech articles and watching educational videos. What about you?',
        modelAnswerAr:
          'أهلاً! تشرفت بمعرفتك أيضاً. اسمي حسام، وأعمل حالياً على تطوير لغتي الإنجليزية يومياً. في وقت فراغي أستمتع بقراءة المقالات التقنية ومشاهدة الفيديوهات التعليمية. وماذا عنك؟',
        sampleKeywords: ['my name is hossam', 'currently', 'enjoy', 'english', 'what about you'],
        explanationAr:
          'إنهاء تعريفك بسؤال بسيط مثل (What about you?) يحوّل الكلام من إجابة جامدة إلى حوار حقيقي مريح.',
        difficulty: 'beginner',
        skillTag: 'hossam-intro',
      },
    ],
  },

  // =========================================================================
  // 2. DAY 2 — Building Sentences & The Three Main Tenses
  // =========================================================================
  {
    id: 'quiz-day2-tenses-sentence-building',
    titleAr: 'اختبار حسام — اليوم ٢: بناء الجملة السليمة والأزمنة الثلاثة',
    titleEn: 'Day 2: Sentence Structure & Present / Past / Future Tenses',
    descriptionAr:
      'يختبر التمييز بين المضارع البسيط والمستمر، الماضي والمستقبل، واستخدام Are you مقابل Do you من حلقات مراد.',
    moduleTagAr: 'اليوم ٢ · القواعد والأزمنة',
    dayHint: 2,
    relatedResourceIds: ['res-zamerican-grammar', 'res-murad-highyield'],
    estMinutes: 15,
    passingScorePct: 70,
    questions: [
      {
        id: 'q2-1',
        type: 'mcq',
        promptAr: 'من حلقة مراد (الفرق بين Are you و Do you): أي سؤال صحيح ١٠٠٪؟',
        promptEn: 'Which question is grammatically correct?',
        options: [
          'Are you work from home?',
          'Do you ready to start?',
          'Do you practice English every evening?',
          'Are you have a pen?',
        ],
        correctIndex: 2,
        explanationAr:
          'نستخدم Do you مع الفعل الأساسي في المصدر (Do you practice / Do you work / Do you have)، بينما نستخدم Are you مع الصفات والأسماء والأماكن (Are you ready / Are you at home).',
        difficulty: 'beginner',
        skillTag: 'are-you-vs-do-you',
      },
      {
        id: 'q2-2',
        type: 'mcq',
        promptAr: 'متى نستخدم المضارع المستمر (I am studying) بدلاً من المضارع البسيط (I study)؟',
        promptEn: 'Choose the right sentence for something happening these days / right now:',
        options: [
          'Right now, I practice with my AI tutor.',
          'Right now, I am practicing with my AI tutor.',
          'Right now, I practicing with my AI tutor.',
          'Right now, I am practice with my AI tutor.',
        ],
        correctIndex: 1,
        explanationAr:
          'المضارع المستمر (am/is/are + V-ing) يصف حدثاً يجري الآن أو هذه الأيام. لا تنس أبداً فعل الكينونة am/is/are قبل V-ing!',
        difficulty: 'beginner',
        skillTag: 'present-continuous',
      },
      {
        id: 'q2-3',
        type: 'fix',
        promptAr: 'صحح الخطأ في زمن الجملة التالية التي تجمع بين الحاضر والمستقبل:',
        incorrectSentence: 'Today I learn new words, and tomorrow I will practicing speaking.',
        acceptedAnswers: [
          'Today I am learning new words, and tomorrow I will practice speaking.',
          'Today I learn new words, and tomorrow I will practice speaking.',
          "Today I'm learning new words, and tomorrow I'll practice speaking.",
          "Today I am learning new words, and tomorrow I'll practice speaking.",
        ],
        modelCorrection:
          'Today I am learning new words, and tomorrow I will practice speaking.',
        explanationAr:
          'بعد will يأتي الفعل دائماً في المصدر بدون ing أو ed أو s! فنقول (I will practice) وليس (I will practicing).',
        hintAr: 'تذكر: will + الفعل المجرد.',
        difficulty: 'elementary',
        skillTag: 'future-will',
      },
      {
        id: 'q2-4',
        type: 'fill',
        promptAr: 'أكمل الجملة لتكوين نفي سليم في الماضي البسيط:',
        sentenceTemplate: 'Yesterday I ___ ___ to the gym because it was raining.',
        wordBank: ['did', 'not', 'go', 'went', 'was', 'going'],
        acceptedAnswers: ['did not go', "didn't go"],
        correctAnswer: 'did not go',
        explanationAr:
          'في النفي بالماضي نستخدم (did not / didn’t) ثم نُرجع الفعل لأصله المجرد (go) وليس went!',
        difficulty: 'beginner',
        skillTag: 'past-negative',
      },
      {
        id: 'q2-5',
        type: 'mcq',
        promptAr: 'أي جملة تتبع الترتيب الإنجليزي السليم للكلمات (فاعل + فعل + مفعول + مكان + زمان)؟',
        promptEn: 'Select the sentence with natural English word order:',
        options: [
          'I watched a helpful video at home yesterday.',
          'Yesterday at home watched I a helpful video.',
          'I a helpful video watched yesterday at home.',
          'Watched I at home a helpful video yesterday.',
        ],
        correctIndex: 0,
        explanationAr:
          'الترتيب الذهبي في الإنجليزية: الفاعل (I) → الفعل (watched) → المفعول (a helpful video) → المكان (at home) → الزمان (yesterday).',
        difficulty: 'beginner',
        skillTag: 'word-order',
      },
      {
        id: 'q2-6',
        type: 'interview_prompt',
        promptAr: 'تطبيق الأزمنة الثلاثة لحسام: اكتب ٣ جمل متصلة تصف بها: ١) ما تفعله اليوم، ٢) ما فعلته أمس، ٣) ما ستفعله غداً:',
        promptEn: 'Share one thing you did yesterday, one thing you are doing today, and one plan for tomorrow.',
        framework: 'Present-Past-Future',
        keyPointsAr: [
          'جملة ماضٍ بسيطة صحيحة الفعل (Yesterday I ...)',
          'جملة مضارع مستمر أو بسيط لحالتك اليوم (Today I am ...)',
          'جملة مستقبل بـ will أو going to لخطة الغد (Tomorrow I will ...)',
        ],
        rubricItemsAr: [
          'صرّفتُ فعل الماضي بشكل صحيح بدون خلط مع did',
          'وضعتُ am قبل V-ing في المضارع المستمر',
          'استخدمتُ الفعل المجرد بعد will في المستقبل',
        ],
        modelAnswerEn:
          'Yesterday, I watched two English lessons and wrote down new phrases. Today, I am practicing speaking out loud for twenty minutes. Tomorrow, I will have a conversation practice session with my AI tutor.',
        modelAnswerAr:
          'أمس شاهدتُ درسين بالإنجليزية ودونتُ عبارات جديدة. اليوم أتدرب على التحدث بصوت عالٍ لمدة عشرين دقيقة. غداً سأجري جلسة محادثة تدريبية مع معلمي الذكي.',
        sampleKeywords: ['yesterday', 'today', 'am', 'tomorrow', 'will'],
        explanationAr:
          'القدرة على التنقل السلس بين الماضي والحاضر والمستقبل تمنحك ٧٠٪ مما تحتاجه في أي محادثة يومية.',
        difficulty: 'elementary',
        skillTag: 'three-tenses',
      },
    ],
  },

  // =========================================================================
  // 3. DAY 3 — Everyday Conversations & Real-Life Dialogues
  // =========================================================================
  {
    id: 'quiz-day3-daily-conversations',
    titleAr: 'اختبار حسام — اليوم ٣: المحادثات اليومية والحوارات الحياتية',
    titleEn: 'Day 3: Everyday Conversations, Travel & Shopping Dialogues',
    descriptionAr:
      'يختبر عبارات المطار والسفر (ZAmericanEnglish)، التسوق والتعامل اليومي (Najim talks English)، والطلب بأدب.',
    moduleTagAr: 'اليوم ١٠ · المحادثات اليومية',
    dayHint: 10,
    relatedResourceIds: [
      'res-zamerican-conversation',
      'res-najim-shop',
      'res-najim-work',
    ],
    estMinutes: 14,
    passingScorePct: 70,
    questions: [
      {
        id: 'q3-1',
        type: 'mcq',
        promptAr: 'في المطار (حلقة ZAmericanEnglish ١): كيف تطلب من الموظف تسجيل حقيبتك والحصول على بطاقة الصعود؟',
        promptEn: 'What do you politely say at the airport check-in counter?',
        options: [
          'Give me the plane card quickly.',
          'Hello, I would like to check in for my flight and check this bag, please.',
          'Where do I drive the airplane?',
          'I want buy one ticket chair.',
        ],
        correctIndex: 1,
        explanationAr:
          'تعبير (I would like to check in ...) مهذب وعملي في كل المطارات والفنادق، و check a bag تعني تسليم الحقيبة للشحن.',
        difficulty: 'beginner',
        skillTag: 'airport-conversation',
      },
      {
        id: 'q3-2',
        type: 'mcq',
        promptAr: 'في حلقة ضابط الجوازات (ZAmericanEnglish ٣): سألك الضابط "What is the purpose of your visit?" — ما الرد الأوضح؟',
        promptEn: 'Choose the clearest reply to "What is the purpose of your visit?"',
        options: [
          'I am visiting for a training workshop and tourism for five days.',
          'My suitcase is black.',
          'Because the weather is sunny.',
          'I don’t know maybe yes.',
        ],
        correctIndex: 0,
        explanationAr:
          'في السفر نوضح الغرض (for tourism / for business / for study) متبوعاً بالمدة باستخدام for (وليس during).',
        difficulty: 'beginner',
        skillTag: 'travel-dialogue',
      },
      {
        id: 'q3-3',
        type: 'fill',
        promptAr: 'من حلقة الدكان والتسوق (Najim): أكمل السؤال المهذب عن السعر والمقاس:',
        sentenceTemplate: 'Excuse me, how ___ is this jacket, and do you have it in a ___ size?',
        wordBank: ['much', 'larger', 'many', 'tall', 'money'],
        acceptedAnswers: ['much larger'],
        correctAnswer: 'much ... larger',
        explanationAr:
          'للسؤال عن السعر نستخدم دائماً (How much is ...?) لأن النقود غير معدودة، ونستخدم larger size لمقاس أكبر.',
        difficulty: 'beginner',
        skillTag: 'shopping-english',
      },
      {
        id: 'q3-4',
        type: 'fix',
        promptAr: 'حسّن هذا الطلب المباشر في المقهى أو المحل ليصبح مهذباً وطبيعياً:',
        incorrectSentence: 'Give me one coffee and tell me what is the Wi-Fi password.',
        acceptedAnswers: [
          'Could I have a coffee, please, and could you tell me what the Wi-Fi password is?',
          'I would like a coffee, please. Could you tell me the Wi-Fi password?',
          'Can I get a coffee, please, and what is the Wi-Fi password?',
          'May I have a coffee, please, and could you share the Wi-Fi password?',
        ],
        modelCorrection:
          'Could I have a coffee, please, and could you tell me what the Wi-Fi password is?',
        explanationAr:
          'استخدام (Could I have ... please?) أو (I would like ...) بدلاً من الأمر (Give me) يحدث فرقاً ضخماً في اللباقة اليومية.',
        difficulty: 'elementary',
        skillTag: 'polite-requests',
      },
      {
        id: 'q3-5',
        type: 'mcq',
        promptAr: 'من حلقة Najim لمستوى B1/B2 (آداب التواصل): إذا احتجت لمقاطعة زميل بأدب لتطرح سؤالاً، ماذا تقول؟',
        promptEn: 'How do you politely interrupt or ask a quick question at work?',
        options: [
          'Stop talking and listen to me!',
          'Excuse me, do you have a quick minute? I have a brief question.',
          'Why are you always busy?',
          'Hey you, answer this now.',
        ],
        correctIndex: 1,
        explanationAr:
          'بدء الحديث بـ (Excuse me, do you have a quick minute?) يحترم وقت الشخص الآخر ويعطي انطباعاً احترافياً ولطيفاً.',
        difficulty: 'elementary',
        skillTag: 'etiquette',
      },
      {
        id: 'q3-6',
        type: 'interview_prompt',
        promptAr: 'تمثيل موقف لحسام: اكتب ٤ جمل قصيرة تشتري فيها تذكرة أو تطلب قهوة وتسأل عن المكان أو السعر بأسلوب مهذب:',
        promptEn: 'Good afternoon! Welcome to Blue Cup Cafe. What can I get for you today?',
        framework: 'General',
        keyPointsAr: [
          'تحية ورد لطيف (Good afternoon! Could I have ...)',
          'طلب محدد مع كلمة please',
          'سؤال إضافي مهذب عن السعر أو الواي فاي أو الجلوس',
        ],
        rubricItemsAr: [
          'تجنبتُ الأمر المباشر Give me واستخدمتُ Could I / I would like',
          'استخدمتُ How much للسعر بشكل صحيح',
        ],
        modelAnswerEn:
          'Good afternoon! I would like a medium black coffee, please. Also, how much is that chocolate croissant? By the way, could you share the Wi-Fi password with me? Thank you very much!',
        modelAnswerAr:
          'مساء الخير! أود الحصول على قهوة سوداء متوسطة الحجم من فضلك. وأيضاً، بكم قطعة الكرواسون بالشوكولاتة؟ وبالمناسبة، هل يمكنك مشاركة كلمة سر الواي فاي معي؟ شكراً جزيلاً!',
        sampleKeywords: ['would like', 'please', 'how much', 'could you', 'thank you'],
        explanationAr:
          'إتقان الطلب بلطف باللغة الإنجليزية يفتح لك كل مواقف الحياة اليومية بسهولة.',
        difficulty: 'beginner',
        skillTag: 'cafe-roleplay',
      },
    ],
  },

  // =========================================================================
  // 4. DAY 4 — Fast Listening & Natural Comprehension
  // =========================================================================
  {
    id: 'quiz-day4-listening-comprehension',
    titleAr: 'اختبار حسام — اليوم ٤: الاستماع السريع والفهم الطبيعي بدون ترجمة',
    titleEn: 'Day 4: Natural Listening, Connected Speech & Quick Replies',
    descriptionAr:
      'يختبر فهم التعبيرات الصوتية السريعة من BBC وتجميعة مراد، وكيفية طلب التوضيح إذا فاتتك كلمة.',
    moduleTagAr: 'اليوم ١٧ · الاستماع السريع',
    dayHint: 17,
    relatedResourceIds: [
      'res-bbc-confidence',
      'res-murad-conversations',
      'res-zamerican-listening',
    ],
    estMinutes: 14,
    passingScorePct: 70,
    questions: [
      {
        id: 'q4-1',
        type: 'mcq',
        promptAr: 'أثناء الاستماع في حوار سريع، فاتتك كلمة واحدة في المنتصف — ما أفضل استراتيجية للفهم؟',
        promptEn: 'When you miss one word while listening to a native speaker, you should:',
        options: [
          'Stop listening completely and worry about that single word',
          'Focus on the overall context and keywords around it to catch the main idea',
          'Ask them to spell every single word',
          'Pretend you understood and change the topic',
        ],
        correctIndex: 1,
        explanationAr:
          'التوقف الذهني عند كلمة واحدة يفقدك باقي الجملة. استمر في تتبع المعنى العام والكلمات المفتاحية وسيتضح السياق تلقائياً.',
        difficulty: 'elementary',
        skillTag: 'listening-strategy',
      },
      {
        id: 'q4-2',
        type: 'mcq',
        promptAr: 'تحدث المتحدث بسرعة ولم تلتقط السؤال جيداً — أي عبارة هي الألطف والأصح لطلب الإعادة؟',
        promptEn: 'Which phrase politely asks someone to repeat or slow down?',
        options: [
          'What?! Speak slowly!',
          'Sorry, I didn’t quite catch that. Could you repeat it a bit more slowly, please?',
          'No English!',
          'Repeat fast!',
        ],
        correctIndex: 1,
        explanationAr:
          'تعبير (I didn’t catch that / Could you say that again, please?) طبيعي جداً ويستخدمه حتى المتحدثون الأصليون عندما يكون الصوت غير واضح.',
        difficulty: 'beginner',
        skillTag: 'clarification',
      },
      {
        id: 'q4-3',
        type: 'fill',
        promptAr: 'أكمل العبارة السماعية الشائعة لتأكيد فهمك للفكرة الرئيسية:',
        sentenceTemplate: 'Just to ___ sure I understood, do you ___ the meeting is at 3 PM?',
        wordBank: ['make', 'mean', 'take', 'say', 'think'],
        acceptedAnswers: ['make mean'],
        correctAnswer: 'make ... mean',
        explanationAr:
          'العبارة (Just to make sure I understood, do you mean ...?) ممتازة لتأكيد الفهم دون حرج في المحادثات أو العمل.',
        difficulty: 'elementary',
        skillTag: 'confirming-understanding',
      },
      {
        id: 'q4-4',
        type: 'mcq',
        promptAr: 'في كلام المحادثات السريع (Connected Speech)، ماذا تعني عبارة "Couldja / Could you give me a hand?"',
        promptEn: 'What does "Could you give me a hand?" mean?',
        options: [
          'Can you help me with something?',
          'Can you shake my hand?',
          'Can you draw a picture of a hand?',
          'Can you give me your watch?',
        ],
        correctIndex: 0,
        explanationAr:
          'تعبير (give someone a hand) اصطلاح شائع جداً في الإنجليزية اليومية بمعنى "تقديم المساعدة".',
        difficulty: 'elementary',
        skillTag: 'daily-idioms',
      },
      {
        id: 'q4-5',
        type: 'fix',
        promptAr: 'صحح هذه الجملة الشائعة عند التحدث عن تحسين مهارة الاستماع:',
        incorrectSentence: 'I listen English podcasts every day for improve my hearing.',
        acceptedAnswers: [
          'I listen to English podcasts every day to improve my listening.',
          'I listen to English podcasts every day in order to improve my listening.',
          'I listen to English podcasts every day to improve my hearing.',
        ],
        modelCorrection:
          'I listen to English podcasts every day to improve my listening.',
        explanationAr:
          'لاحظ ثلاث نقاط: ١) الفعل listen يأخذ دائماً حرف الجر to (listen to). ٢) للغرض قبل الفعل نستخدم to + المصدر (to improve) وليس for. ٣) مهارة الاستماع تسمى listening.',
        hintAr: 'listen to + to improve + listening.',
        difficulty: 'elementary',
        skillTag: 'listen-to-fix',
      },
      {
        id: 'q4-6',
        type: 'interview_prompt',
        promptAr: 'تمرين التلخيص السريع: تخيل أن صديقك حكى لك عن يومه المزدحم ثم سألك عن يومك — اكتب رداً طبيعياً من ٤ جمل:',
        promptEn: 'Whew, today was super busy at work! How did your day go, Hossam?',
        framework: 'General',
        keyPointsAr: [
          'تعاطف سريع ولطيف (That sounds busy! / Hope you get some rest)',
          'تحدث عن يومك بالماضي أو الحاضر البسيط',
          'اختم بسؤال أو تعليق ودي',
        ],
        rubricItemsAr: [
          'رددتُ بعبارة طبيعية تفاعلية في أول جملة',
          'استخدمتُ أفعال زمن متسقة عند وصف يومي',
        ],
        modelAnswerEn:
          'That sounds like a long day! I hope you can get some rest tonight. My day was pretty productive—I spent the morning listening to BBC English and finished a practice quiz. What are you planning to do to relax this evening?',
        modelAnswerAr:
          'يبدو أنه كان يوماً طويلاً! أتمنى أن تحصل على بعض الراحة الليلة. يومي كان مثمراً جداً — قضيتُ الصباح في الاستماع إلى BBC وأنهيتُ اختباراً تدريبياً. ماذا تخطط أن تفعل للاسترخاء هذا المساء؟',
        sampleKeywords: ['sounds', 'hope', 'my day was', 'listening to', 'evening'],
        explanationAr:
          'المحادثة الناجحة تبدأ دائماً بالتفاعل مع ما قاله الطرف الآخر قبل الانتقال للحديث عن نفسك.',
        difficulty: 'elementary',
        skillTag: 'natural-listening-reply',
      },
    ],
  },

  // =========================================================================
  // 5. DAY 5 — Prepositions, Common Fixes & Past Storytelling
  // =========================================================================
  {
    id: 'quiz-day5-grammar-prepositions-past',
    titleAr: 'اختبار حسام — اليوم ٥: حروف الجر، الأخطاء الشائعة، وقصص الماضي',
    titleEn: 'Day 5: Prepositions, Common Errors & Past Simple Storytelling',
    descriptionAr:
      'يركز على درس حروف الجر ودرس الماضي مع مراد، وتصحيح أخطاء الترجمة الحرفية من العربية.',
    moduleTagAr: 'اليوم ٨ · القواعد والماضي',
    dayHint: 8,
    relatedResourceIds: [
      'res-murad-prepositions',
      'res-murad-past',
      'res-ahmad-yaghi-100h',
    ],
    estMinutes: 15,
    passingScorePct: 70,
    questions: [
      {
        id: 'q5-1',
        type: 'fill',
        promptAr: 'من درس حروف الجر (مراد ١٤): أكمل حروف الجر للوقت والمكان:',
        sentenceTemplate: 'Let us meet ___ Friday ___ 6:30 PM ___ the coffee shop.',
        wordBank: ['on', 'at', 'in', 'for', 'to', 'by'],
        acceptedAnswers: ['on at in', 'on at at'],
        correctAnswer: 'on ... at ... in',
        explanationAr:
          'أيام الأسبوع تأخذ on (on Friday)، الساعة الدقيقة تأخذ at (at 6:30 PM)، والمكان المغلق أو المدينة تأخذ in (in the coffee shop / in Cairo).',
        difficulty: 'beginner',
        skillTag: 'prepositions-time-place',
      },
      {
        id: 'q5-2',
        type: 'mcq',
        promptAr: 'اختر الجملة الخالية تماماً من أخطاء حروف الجر:',
        promptEn: 'Which sentence uses all prepositions correctly?',
        options: [
          'I am good in English and interested at programming.',
          'I am good at English, interested in technology, and proud of my progress.',
          'I married with my wife on 2021.',
          'I arrived to the station at morning.',
        ],
        correctIndex: 1,
        explanationAr:
          'التركيبات الثابتة: good at + interested in + proud of! أما في الخيارات الخاطئة: married بدون with، والسنوات تأخذ in 2021، و arrived at/in وليس to، و in the morning.',
        difficulty: 'elementary',
        skillTag: 'fixed-prepositions',
      },
      {
        id: 'q5-3',
        type: 'mcq',
        promptAr: 'ما التصريف الماضي الصحيح لهذه الأفعال الشاذة المهمة في الحكي (go, buy, see, tell)؟',
        promptEn: 'Yesterday, I ___ to the bookstore, ___ a notebook, ___ a friend, and ___ him about my plan.',
        options: [
          'goed / buyed / saw / telled',
          'went / bought / saw / told',
          'went / bought / seed / told',
          'go / buy / saw / tell',
        ],
        correctIndex: 1,
        explanationAr:
          'التصريف الثاني الصحيح: go → went، buy → bought، see → saw، tell → told.',
        difficulty: 'beginner',
        skillTag: 'irregular-verbs',
      },
      {
        id: 'q5-4',
        type: 'fix',
        promptAr: 'صحح هذا الخطأ المترجم حرفياً من العربية في زمن الماضي:',
        incorrectSentence: 'Last month I was travel to Alexandria and I didn’t stayed long.',
        acceptedAnswers: [
          'Last month I traveled to Alexandria and I didn’t stay long.',
          'Last month I travelled to Alexandria and I didn’t stay long.',
          'Last month, I traveled to Alexandria and I didn’t stay long.',
          'Last month, I travelled to Alexandria and I didn’t stay long.',
          'Last month I traveled to Alexandria and I did not stay long.',
        ],
        modelCorrection:
          'Last month, I traveled to Alexandria and I didn’t stay long.',
        explanationAr:
          'لا نضع was قبل الفعل الماضي في المبني للمعلوم (I traveled وليس I was travel)، وبعد didn’t يعود الفعل للمصدر (stay وليس stayed).',
        hintAr: 'احذف was، وأعد stayed للمصدر.',
        difficulty: 'elementary',
        skillTag: 'past-fix',
      },
      {
        id: 'q5-5',
        type: 'mcq',
        promptAr: 'أي أداة ربط ممتازة لإضافة النتيجة عند سرد قصة في الماضي؟',
        promptEn: 'I practiced speaking every evening; ___, my confidence grew fast.',
        options: ['as a result', 'yesterday', 'although', 'before'],
        correctIndex: 0,
        explanationAr:
          'تعبير (as a result) يربط السبب بالنتيجة بسلاسة: "تدربتُ كل مساء؛ ونتيجةً لذلك نمت ثقتي بسرعة".',
        difficulty: 'elementary',
        skillTag: 'story-connectors',
      },
      {
        id: 'q5-6',
        type: 'interview_prompt',
        promptAr: 'قصة حسام بالماضي: احكِ في ٤ إلى ٥ جمل عن يوم جميل أو موقف نجاح عشته في الشهر الماضي:',
        promptEn: 'Tell me a short story about something enjoyable or proud you did recently.',
        framework: 'STAR',
        keyPointsAr: [
          'حدد الزمان (Last week / A few days ago)',
          'استخدم ٣ أفعال ماضٍ صحيحة على الأقل',
          'استخدم حرف جر واحد للوقت أو المكان بدقة (in / on / at)',
        ],
        rubricItemsAr: [
          'تجنبتُ وضع was قبل الفعل الأساسي',
          'استخدمتُ حروف الجر بدقة مع الأيام والأماكن',
          'رتبتُ القصة ببداية ووسط ونهاية واضحة',
        ],
        modelAnswerEn:
          'Two weeks ago, I decided to organize a weekend study plan with my friend. We met at a quiet library on Saturday morning and practiced English dialogues for two hours. At first I felt shy, but after thirty minutes we spoke smoothly. As a result, we both felt much more confident.',
        modelAnswerAr:
          'قبل أسبوعين قررتُ تنظيم خطة مذاكرة لعطلة نهاية الأسبوع مع صديقي. التقينا في مكتبة هادئة صباح السبت وتدربنا على حوارات إنجليزية لساعتين. في البداية شعرتُ بالخجل، لكن بعد ثلاثين دقيقة تحدثنا بسلاسة. ونتيجة لذلك شعرنا كلانا بثقة أكبر بكثير.',
        sampleKeywords: ['ago', 'met', 'at', 'on', 'as a result'],
        explanationAr:
          'سرد قصة قصيرة من ٤ جمل بثقة هو أقوى تمرين عملي لتثبيت الماضي البسيط في الذاكرة.',
        difficulty: 'elementary',
        skillTag: 'past-storytelling',
      },
    ],
  },

  // =========================================================================
  // 6. Shadowing Fluency & Polite Daily Situations
  // =========================================================================
  {
    id: 'quiz-day6-shadowing-fluency',
    titleAr: 'اختبار حسام — التظليل الصوتي والطلاقة في المواقف اليومية',
    titleEn: 'Shadowing Fluency & Real-Life Polite English',
    descriptionAr:
      'يغطي التظليل الصوتي (Shadowing)، أدوات الربط الطبيعية، صيغة الأسئلة المهذبة غير المباشرة، وعبارات المواقف العملية.',
    moduleTagAr: 'الأسبوع ٢–٤ · الطلاقة والتظليل',
    dayHint: 12,
    relatedResourceIds: [
      'res-cozy-shadowing',
      'res-vanessa-speakwithme',
      'res-bbc-confidence',
      'res-murad-conversations',
    ],
    estMinutes: 15,
    passingScorePct: 75,
    questions: [
      {
        id: 'q6-1',
        type: 'mcq',
        promptAr: 'في بودكاست Mia: ما القاعدة الذهبية التي تجعل كلامك قوياً ومفهوماً في مستوى B1؟',
        promptEn: 'What is Mia’s golden rule for strong spoken English at B1?',
        options: [
          'Use rare vocabulary even if you hesitate every two words',
          'Use short, clear, well-structured sentences with a concrete example',
          'Speak as fast as possible with zero pauses',
          'Memorize long paragraphs word for word',
        ],
        correctIndex: 1,
        explanationAr:
          'الوضوح والبنية المرتبة بجمل قصيرة تتفوق دائماً على التعقيد الذي يوقعك في الأخطاء أو التلعثم.',
        difficulty: 'elementary',
        skillTag: 'clarity-rule',
      },
      {
        id: 'q6-2',
        type: 'mcq',
        promptAr: 'توقفت ثانية لترتب أفكارك أثناء حوار جاد — أي عبارة تبدو أنيقة وطبيعية؟',
        promptEn: 'Which phrase smoothly buys a moment to think while speaking?',
        options: [
          'Wait, my brain stopped!',
          'That is a very interesting point—let me think for a second.',
          'Nothing to say.',
          'Skip me please.',
        ],
        correctIndex: 1,
        explanationAr:
          'عبارة (That’s an interesting point — let me think for a second) تحفظ هدوءك واحترافيتك بدلاً من التمتمة.',
        difficulty: 'beginner',
        skillTag: 'thinking-time',
      },
      {
        id: 'q6-3',
        type: 'fill',
        promptAr: 'أكمل هذه العبارة لربط فكرتين متقابلتين بذكاء (مثل: ما زلت أتعلم، ولكنني أتقدم بسرعة):',
        sentenceTemplate: 'I am still improving my vocabulary; ___, I communicate clearly every ___.',
        wordBank: ['however', 'day', 'yesterday', 'because', 'never'],
        acceptedAnswers: ['however day'],
        correctAnswer: 'however ... day',
        explanationAr:
          'تُستخدم however بمعنى "ومع ذلك / لكن" للربط الأنيق بين التحدي والإيجابية.',
        difficulty: 'elementary',
        skillTag: 'fluency-connectors',
      },
      {
        id: 'q6-4',
        type: 'fix',
        promptAr: 'صحح هذا الخطأ الشائع مع الفعل مركب المعنى (look forward to):',
        incorrectSentence: 'I look forward to speak with you again next week.',
        acceptedAnswers: [
          'I look forward to speaking with you again next week.',
          'I am looking forward to speaking with you again next week.',
          'I look forward to talking with you again next week.',
        ],
        modelCorrection: 'I look forward to speaking with you again next week.',
        explanationAr:
          'انتبه: في تعبير look forward to تأتي to كحرف جر، لذلك يليها الفعل + ing (speaking / meeting / hearing) وليس المصدر!',
        hintAr: 'look forward to + V-ing.',
        difficulty: 'intermediate',
        skillTag: 'look-forward-to',
      },
      {
        id: 'q6-5',
        type: 'mcq',
        promptAr: 'كيف تصف نقطة تطوير في لغتك أو عملك بأسلوب إيجابي ناضج كما تعلمت من Vanessa و Lucy؟',
        promptEn: 'Choose the most confident and growth-minded answer:',
        options: [
          'My English is awful and I will never speak well.',
          'Sometimes I speak too fast when excited, so I am practicing slowing down to stay clear.',
          'I have zero things to improve.',
          'I hate talking to people.',
        ],
        correctIndex: 1,
        explanationAr:
          'الجمع بين الوعي بموضع التحسن (Sometimes I ...) والخطوة العملية التي تقوم بها الآن (so I am practicing ...) يعكس ثقة ونضجاً عالياً.',
        difficulty: 'elementary',
        skillTag: 'growth-mindset',
      },
      {
        id: 'q6-6',
        type: 'interview_prompt',
        promptAr: 'تطبيق معادلة Lucy (الحاضر - الماضي - المستقبل): تحدث عن رحلتك مع الإنجليزية وأهدافك العملية القادمة:',
        promptEn: 'Tell me about your current focus, what you practiced recently, and your goal for the next few months.',
        framework: 'Present-Past-Future',
        keyPointsAr: [
          'Present: ما تركز عليه الآن (Currently, I am ...)',
          'Past: خطوة أو عادة بنيتها هذا الأسبوع (Over the past week, I ...)',
          'Future: هدفك العملي أو الشخصي القادم (Next, I hope to ...)',
        ],
        rubricItemsAr: [
          'استخدمتُ جمل ربط سلسة مثل However أو As a result',
          'حافظتُ على جمل قصيرة واضحة بدون إطالة مربكة',
        ],
        modelAnswerEn:
          'Currently, I am focusing on building real-life English fluency for everyday conversations and work. Over the past week, I practiced listening and shadowing every day, which helped me speak with less hesitation. Next, I aim to hold full ten-minute conversations comfortably with native and international speakers.',
        modelAnswerAr:
          'حالياً أركز على بناء طلاقة حقيقية في الإنجليزية للمحادثات اليومية والعمل. خلال الأسبوع الماضي تدربتُ على الاستماع والتظليل الصوتي يومياً، مما ساعدني على التحدث بتردد أقل. وفي المرحلة القادمة أهدف إلى إجراء محادثات كاملة لعشر دقائق بأريحية.',
        sampleKeywords: ['currently', 'past week', 'practiced', 'next', 'aim to'],
        explanationAr:
          'هذه الفقرة تجمع كل مهارات الأسبوع في إجابة جاهزة تفتخر بنطقها.',
        difficulty: 'intermediate',
        skillTag: 'ppf-fluency',
      },
    ],
  },

  // =========================================================================
  // 7. DAY 7 — Comprehensive Review & AI Free Speaking Check
  // =========================================================================
  {
    id: 'quiz-day7-comprehensive-ai-review',
    titleAr: 'اختبار حسام — اليوم ٧: التقييم الشامل وممارسة المحادثة الحرة',
    titleEn: 'Day 7: Comprehensive Weekly Review & Free Speaking',
    descriptionAr:
      'اختبار شامل يجمع القواعد الحاسمة، الاستماع، المواقف، والمحادثة الحرة مع توجيه لتكملتها في المعلم الذكي AI.',
    moduleTagAr: 'اليوم ٢٨ · التقييم الختامي',
    dayHint: 28,
    relatedResourceIds: ['res-vanessa-speakwithme', 'res-bbc-confidence', 'res-murad-conversations'],
    estMinutes: 15,
    passingScorePct: 75,
    questions: [
      {
        id: 'q7-1',
        type: 'mcq',
        promptAr: 'اختبار التراكيب الذهبية: أي جملة من الآتي سليمة ١٠٠٪ بدون أي خطأ؟',
        promptEn: 'Find the 100% error-free sentence:',
        options: [
          'I am interesting in learning English for travel.',
          'I have been work here since two years.',
          'I am passionate about learning English, and I practice every day.',
          'She don’t likes coffee at morning.',
        ],
        correctIndex: 2,
        explanationAr:
          'الجملة الثالثة صحيحة تماماً (passionate about + V-ing). أما الأولى فالصحيح interested in، والثانية I have worked here for two years، والرابعة She doesn’t like coffee in the morning.',
        difficulty: 'elementary',
        skillTag: 'comprehensive-grammar',
      },
      {
        id: 'q7-2',
        type: 'fix',
        promptAr: 'صحح الأخطاء الثلاثة في هذه الجملة المجمعة:',
        incorrectSentence: 'Yesterday I didn’t went outside because I was study for my English test.',
        acceptedAnswers: [
          'Yesterday I didn’t go outside because I was studying for my English test.',
          'Yesterday I did not go outside because I was studying for my English test.',
          'Yesterday, I didn’t go outside because I was studying for my English test.',
          'Yesterday, I did not go outside because I was studying for my English test.',
          'Yesterday, I didn’t go outside because I studied for my English test.',
        ],
        modelCorrection:
          'Yesterday, I didn’t go outside because I was studying for my English test.',
        explanationAr:
          'بعد didn’t يرجع الفعل للمصدر (go)، وبعد was نستخدم الفعل مع ing لوصف الاستمرار في الماضي (was studying) أو الماضي البسيط مباشرة (studied).',
        difficulty: 'elementary',
        skillTag: 'mixed-past-fix',
      },
      {
        id: 'q7-3',
        type: 'fill',
        promptAr: 'أكمل هذه العبارة المهذبة لإظهار تقديرك وختام حوار رائع:',
        sentenceTemplate: 'Thank you so ___ for your time today. It was a ___ talking with you!',
        wordBank: ['much', 'pleasure', 'many', 'problem', 'fast'],
        acceptedAnswers: ['much pleasure'],
        correctAnswer: 'much ... pleasure',
        explanationAr:
          'تعبير (Thank you so much for your time. It was a pleasure talking with you!) يترك أثراً راقياً ودافئاً في أي محادثة.',
        difficulty: 'beginner',
        skillTag: 'polite-closing',
      },
      {
        id: 'q7-4',
        type: 'mcq',
        promptAr: 'أثناء حديثك الحر مع متحدث إنجليزي أو مع المعلم الذكي AI، ما الأهم عند نسيان كلمة محددة؟',
        promptEn: 'What is the smartest habit if you forget one English word mid-sentence?',
        options: [
          'Stop talking completely and switch back to Arabic',
          'Describe the idea using simpler words you already know (paraphrasing)',
          'Say "error" and restart from the beginning',
          'Remain silent for 30 seconds',
        ],
        correctIndex: 1,
        explanationAr:
          'مهارة الشرح بكلمات أبسط (Paraphrasing) هي علامة المتحدث الذكي: مثلاً بدل نسيان كلمة commuter قل "someone who travels to work every day".',
        difficulty: 'intermediate',
        skillTag: 'communication-strategy',
      },
      {
        id: 'q7-5',
        type: 'interview_prompt',
        promptAr: 'التحدي الحر لحسام: اكتب رسالة مفتوحة باللغة الإنجليزية (٥ جمل) عن هواية تحبها أو مدينة تحلم بزيارتها، ثم انسخها لتناقشها مع المعلم الذكي AI:',
        promptEn: 'What hobby or destination excites you most, and why?',
        framework: 'General',
        keyPointsAr: [
          'ابدأ بجملة واضحة تعبّر عن اهتمامك (I really enjoy / I would love to visit)',
          'اذكر سببين بسيطين بـ because أو since',
          'اختم بسؤال لتفتح حواراً مع الطرف الآخر',
        ],
        rubricItemsAr: [
          'كتبتُ جملاً كاملة سليمة الترتيب',
          'وظّفتُ حروف الجر والأزمنة بدقة',
          'انهيتُ برسالة مشجعة للحوار',
        ],
        modelAnswerEn:
          'I really enjoy exploring new technologies and learning practical skills online. Recently, I started practicing English every day because I want to connect with people around the world and read resources freely. I would also love to visit Istanbul one day to experience its history and food. Have you ever been there?',
        modelAnswerAr:
          'أستمتع حقاً باستكشاف التقنيات الجديدة وتعلم المهارات العملية عبر الإنترنت. مؤخراً بدأتُ ممارسة الإنجليزية يومياً لأنني أريد التواصل مع الناس حول العالم وقراءة المصادر بحرية. كما أحب زيارة إسطنبول يوماً ما لتجربة تاريخها وطعامها. هل زرتها من قبل؟',
        sampleKeywords: ['enjoy', 'because', 'would love to', 'recently', 'have you'],
        explanationAr:
          'ممتاز يا حسام! بعد إنهاء هذا الاختبار افتح تبويب "المعلم الذكي AI" وخض محادثة حرة كاملة بالصوت والكتابة.',
        difficulty: 'elementary',
        skillTag: 'free-conversation',
      },
    ],
  },

  // =========================================================================
  // 8. MURAD LEVEL 2 CHECKPOINT (Full Playlist & High-Yield Rescue)
  // =========================================================================
  {
    id: 'quiz-murad-l2-checkpoint',
    titleAr: 'تقييم مسار مراد المستوى ٢: المحادثة، الأزمنة، وحروف الجر',
    titleEn: 'Murad Level 2 Grammar & Speaking Checkpoint',
    descriptionAr:
      'مخصص لحلقات مراد المستوى الثاني (بدءاً من الحلقة ٣ التي توقف عندها حسام): المحادثة، المضارع المستمر، حروف الجر، الماضي، Are you vs Do you، والمستقبل.',
    moduleTagAr: 'الأسبوع ٢ · مسار مراد ٢',
    dayHint: 14,
    relatedResourceIds: [
      'res-murad-highyield',
      'res-murad-l2-full',
      'res-murad-prepositions',
      'res-murad-past',
      'res-murad-conversations',
    ],
    estMinutes: 14,
    passingScorePct: 70,
    questions: [
      {
        id: 'qm-1',
        type: 'mcq',
        promptAr: 'من حلقة مراد ١٩: أي سؤال صحيح للاستفسار عن عمل صديقك؟',
        promptEn: 'Choose the right question:',
        options: [
          'Are you work on weekends?',
          'Do you work on weekends?',
          'Do you working on weekends?',
          'Are you have weekends off?',
        ],
        correctIndex: 1,
        explanationAr:
          'مع الفعل الأساسي work نستخدم Do you في السؤال، أما Are you فتستخدم مع الصفات أو V-ing مثل Are you working today?',
        difficulty: 'beginner',
        skillTag: 'are-you-vs-do-you',
      },
      {
        id: 'qm-2',
        type: 'mcq',
        promptAr: 'من حلقة مراد ٦ (المضارع المستمر): كيف تصف ما تدرسه هذه الفترة؟',
        promptEn: 'These days, I ___ English with Murad and ZAmericanEnglish.',
        options: ['am learning', 'learning', 'was learn', 'learns'],
        correctIndex: 0,
        explanationAr:
          'نستخدم (am + V-ing) للتعبير عن مشروع أو تعلم مستمر هذه الأيام.',
        difficulty: 'beginner',
        skillTag: 'present-continuous',
      },
      {
        id: 'qm-3',
        type: 'fill',
        promptAr: 'من حلقة مراد ١٤ (حروف الجر): أكمل الجملة:',
        sentenceTemplate: 'My English lesson starts ___ 8:00 PM ___ Monday ___ my room.',
        wordBank: ['at', 'on', 'in', 'to', 'by', 'for'],
        acceptedAnswers: ['at on in'],
        correctAnswer: 'at ... on ... in',
        explanationAr:
          'الساعة تأخذ at، اليوم يأخذ on، والمكان يأخذ in.',
        difficulty: 'beginner',
        skillTag: 'prepositions',
      },
      {
        id: 'qm-4',
        type: 'fix',
        promptAr: 'من حلقة مراد ١٣ (الماضي): صحح الفعلين في هذه الجملة:',
        incorrectSentence: 'Yesterday I meet my cousin and we drink coffee together.',
        acceptedAnswers: [
          'Yesterday I met my cousin and we drank coffee together.',
          'Yesterday, I met my cousin and we drank coffee together.',
        ],
        modelCorrection: 'Yesterday, I met my cousin and we drank coffee together.',
        explanationAr:
          'في الماضي البسيط: meet تصبح met، و drink تصبح drank.',
        difficulty: 'beginner',
        skillTag: 'past-simple',
      },
      {
        id: 'qm-5',
        type: 'mcq',
        promptAr: 'من حلقة مراد ٢٠ (المستقبل I’ll / I won’t): كيف تعبر عن قرار سريع اتخذته الآن؟',
        promptEn: 'Oh, it is cold outside! I ___ a jacket.',
        options: ["'ll wear", 'wearing', 'will wore', 'am wear'],
        correctIndex: 0,
        explanationAr:
          'للقرار اللحظي نستخدم (I’ll + الفعل المجرد) بدون to أو تصريف ماضٍ.',
        difficulty: 'beginner',
        skillTag: 'future-will',
      },
      {
        id: 'qm-6',
        type: 'interview_prompt',
        promptAr: 'تطبيق حلقة ٣٢ من مراد: قدّم نفسك بالإنجليزية مستعملاً جملة مضارع، جملة ماضٍ، وجملة مستقبل:',
        promptEn: 'Give a 3-sentence introduction covering your present, past, and future.',
        framework: 'Present-Past-Future',
        keyPointsAr: [
          'جملة مضارع (I am learning / I work)',
          'جملة ماضٍ (Last year I ...)',
          'جملة مستقبل (Soon I’ll ...)',
        ],
        rubricItemsAr: [
          'استخدمتُ الأزمنة الثلاثة دون خلط',
          'ضبطتُ حروف الجر بدقة',
        ],
        modelAnswerEn:
          'Hi, I am Hossam and right now I am practicing English every day. Last month, I started watching Level 2 lessons and taking notes. Soon, I’ll speak comfortably in daily conversations and at work.',
        modelAnswerAr:
          'مرحباً، أنا حسام وحالياً أتدرب على الإنجليزية كل يوم. في الشهر الماضي بدأتُ مشاهدة دروس المستوى الثاني وتدوين الملاحظات. قريباً سأتحدث بأريحية في المحادثات اليومية وفي العمل.',
        sampleKeywords: ['right now', 'last month', 'started', "i'll"],
        explanationAr:
          'أحسنت يا حسام! دمج القواعد البسيطة مع الكلام المباشر هو سر الثقة.',
        difficulty: 'elementary',
        skillTag: 'murad-integration',
      },
    ],
  },

  // =========================================================================
  // 9. ZAMERICANENGLISH CONVERSATION & LISTENING CHECKPOINT
  // =========================================================================
  {
    id: 'quiz-zamerican-conversation-travel',
    titleAr: 'تقييم مسار ZAmericanEnglish: الاستماع السريع ومحادثات المطار والحياة',
    titleEn: 'ZAmericanEnglish Listening & Everyday Conversation Checkpoint',
    descriptionAr:
      'يغطي كورس تقوية الاستماع ومحادثات المطار والطائرة والجوازات والتسوق من المستوى الأول.',
    moduleTagAr: 'الأسبوع ٤ · ZAmerican سفر ومواقف',
    dayHint: 26,
    relatedResourceIds: ['res-zamerican-listening', 'res-zamerican-conversation'],
    estMinutes: 13,
    passingScorePct: 70,
    questions: [
      {
        id: 'qz-1',
        type: 'mcq',
        promptAr: 'في الطائرة (الحلقة ٢): ماذا تطلب إذا أردت مقعداً بجانب النافذة؟',
        promptEn: 'Could I have a ___ seat, please?',
        options: ['window', 'door', 'kitchen', 'floor'],
        correctIndex: 0,
        explanationAr:
          'مقعد النافذة هو window seat، ومقعد الممر هو aisle seat (حرف s لا يُنطق).',
        difficulty: 'beginner',
        skillTag: 'travel-vocab',
      },
      {
        id: 'qz-2',
        type: 'fill',
        promptAr: 'من حلقة ضابط الجوازات (الحلقة ٣): أكمل الجملة للحديث عن مدة الإقامة:',
        sentenceTemplate: 'I am staying here ___ ten days ___ visit my family.',
        wordBank: ['for', 'to', 'during', 'at', 'by'],
        acceptedAnswers: ['for to'],
        correctAnswer: 'for ... to',
        explanationAr:
          'مع المدة الزمنية نستخدم for (for ten days)، ولتوضيح الغرض قبل الفعل نستخدم to + المصدر (to visit).',
        difficulty: 'beginner',
        skillTag: 'for-vs-during',
      },
      {
        id: 'qz-3',
        type: 'mcq',
        promptAr: 'من حلقة استقبال الشخص من المطار (الحلقة ٤): كيف تسأل ضيفاً وصل للتو بلطف؟',
        promptEn: 'Which greeting sounds friendly and natural?',
        options: [
          'How was your flight? Let me help you with your bag.',
          'Why did the plane come now?',
          'Carry your things quickly.',
          'Give me your ticket.',
        ],
        correctIndex: 0,
        explanationAr:
          'السؤال عن الرحلة (How was your flight?) وعرض المساعدة عبارة استقبال طبيعية ومحبوبة.',
        difficulty: 'beginner',
        skillTag: 'greetings',
      },
      {
        id: 'qz-4',
        type: 'fix',
        promptAr: 'صحح الخطأ في هذه الجملة عن التسوق (الحلقة ٥-٦):',
        incorrectSentence: 'How many does this blue shirt cost?',
        acceptedAnswers: [
          'How much does this blue shirt cost?',
          'How much is this blue shirt?',
        ],
        modelCorrection: 'How much does this blue shirt cost?',
        explanationAr:
          'نستخدم How much للسؤال عن السعر والتكلفة دائماً، وليس How many.',
        difficulty: 'beginner',
        skillTag: 'how-much',
      },
      {
        id: 'qz-5',
        type: 'interview_prompt',
        promptAr: 'محادثة سفر سريعة: أجب عن سؤال موظف الجوازات بوضوح (الغرض من الزيارة + المدة + مكان الإقامة):',
        promptEn: 'Welcome! What is the purpose of your visit, and how long will you stay?',
        framework: 'General',
        keyPointsAr: [
          'حدد الغرض (tourism / business / visiting friends)',
          'اذكر المدة مع for',
          'اذكر اسم الفندق أو المدينة',
        ],
        rubricItemsAr: [
          'استخدمتُ for مع المدة وليس during',
          'كانت الإجابة قصيرة وواضحة',
        ],
        modelAnswerEn:
          'Thank you! I am visiting for tourism and to attend a short tech event. I will stay for one week at a hotel downtown, and my return ticket is next Friday.',
        modelAnswerAr:
          'شكراً لك! أزور المدينة للسياحة ولحضور فعالية تقنية قصيرة. سأقيم لمدة أسبوع واحد في فندق بوسط المدينة، وتذكرة عودتي يوم الجمعة القادم.',
        sampleKeywords: ['for', 'to attend', 'stay', 'week', 'return'],
        explanationAr:
          'إجابة مباشرة ومرتبة تعطيك ثقة فورية عند أي نقطة سفر أو استقبال.',
        difficulty: 'beginner',
        skillTag: 'passport-roleplay',
      },
    ],
  },

  // =========================================================================
  // 10. AHMAD YAGHI 100-HOUR COURSE CHECKPOINT (Targeted Chunks)
  // =========================================================================
  {
    id: 'quiz-ahmad-yaghi-checkpoint',
    titleAr: 'تقييم مقاطع كورس الـ ١٠٠ ساعة (أحمد ياغي): التأسيس، المفردات، وتحليل الجملة',
    titleEn: 'Ahmad Yaghi 100h Course Checkpoint',
    descriptionAr:
      'يقيس استيعابك لمقاطع التأسيس، تحليل الجملة، وماراثون الكلمات والجمل اليومية في فيديو الـ ١٠٠ ساعة.',
    moduleTagAr: 'الأسبوع ٣ · أحمد ياغي',
    dayHint: 21,
    relatedResourceIds: ['res-ahmad-yaghi-100h'],
    estMinutes: 12,
    passingScorePct: 70,
    questions: [
      {
        id: 'qay-1',
        type: 'fix',
        promptAr: 'من مقطع تحليل الجملة: أعد ترتيب هذه الجملة بوضع ظرف التكرار في موضعه الصحيح:',
        incorrectSentence: 'Usually I drink tea before I start my English practice.',
        acceptedAnswers: [
          'I usually drink tea before I start my English practice.',
          'I usually drink tea before starting my English practice.',
        ],
        modelCorrection: 'I usually drink tea before I start my English practice.',
        explanationAr:
          'ظروف التكرار (usually, always, often) تأتي في الإنجليزية بين الفاعل والفعل الأساسي (I usually drink) وليس في بداية الجملة كالعربية.',
        hintAr: 'ضع usually بعد I مباشرة.',
        difficulty: 'elementary',
        skillTag: 'adverb-placement',
      },
      {
        id: 'qay-2',
        type: 'fill',
        promptAr: 'من ماراثون الـ ١٠٠٠ جملة: أكمل الفعل المناسب للتعبير عن الاعتياد والالتزام:',
        sentenceTemplate: 'I want to ___ my English skills so I can ___ naturally with everyone.',
        wordBank: ['improve', 'communicate', 'sleep', 'forget', 'break'],
        acceptedAnswers: ['improve communicate'],
        correctAnswer: 'improve ... communicate',
        explanationAr:
          'نقول (improve skills) بمعنى تطوير المهارات، و(communicate naturally) بمعنى التواصل بطبيعية.',
        difficulty: 'beginner',
        skillTag: 'collocations',
      },
      {
        id: 'qay-3',
        type: 'mcq',
        promptAr: 'اختر الجملة السليمة من تراكيب مستوى A2–B1:',
        promptEn: 'Which sentence is grammatically accurate?',
        options: [
          'I want learn English fast for travel.',
          'I want to learn English steadily so I can travel with confidence.',
          'I wanting to learn English.',
          'Me want learn English.',
        ],
        correctIndex: 1,
        explanationAr:
          'بعد want نضع دائماً (to + الفعل المجرد): want to learn، وبعد can يأتي الفعل المجرد (travel).',
        difficulty: 'beginner',
        skillTag: 'infinitive',
      },
      {
        id: 'qay-4',
        type: 'mcq',
        promptAr: 'كيف تستفيد بأقصى درجة من كورس الـ ١٠٠ ساعة لأحمد ياغي في خطتك الحالية؟',
        promptEn: 'What is the smartest way to study a 100-hour mega video?',
        options: [
          'Watch only targeted 50-minute speaking/sentence-analysis chunks and practice out loud',
          'Try to watch 20 hours in one night without taking notes',
          'Skip speaking sections and watch only the intro',
          'Never repeat sentences out loud',
        ],
        correctIndex: 0,
        explanationAr:
          'استخدام المقاطع الزمنية المحددة (50–60 دقيقة) مع التطبيق المنطوق يضاعف الفائدة دون إرهاق.',
        difficulty: 'beginner',
        skillTag: 'study-strategy',
      },
      {
        id: 'qay-5',
        type: 'interview_prompt',
        promptAr: 'تطبيق عملي: صف روتينك اليومي المثالي في ٤ جمل باستخدام ظرف تكرار (always/usually) وترتيب جملة سليم:',
        promptEn: 'Describe your daily routine in 4 clear sentences.',
        framework: 'General',
        keyPointsAr: [
          'ضع ظرف التكرار بعد الفاعل مباشرة',
          'رتب الروتين زمنياً (صباحاً، ظهراً، مساءً)',
          'اذكر نشاطك في تعلم الإنجليزية كجزء من يومك',
        ],
        rubricItemsAr: [
          'تجنبتُ الترجمة الحرفية في ترتيب الجملة',
          'استخدمتُ المضارع البسيط بدقة للروتين',
        ],
        modelAnswerEn:
          'I usually wake up at seven and make a cup of coffee. In the morning, I check my tasks and focus on my main work. In the evening, I always spend time practicing English and chatting with my AI tutor. Before sleeping, I read a few pages to relax.',
        modelAnswerAr:
          'عادةً أستيقظ في السابعة وأعد فنجان قهوة. في الصباح أراجع مهامي وأركز على عملي الأساسي. وفي المساء أقضي دائماً وقتاً في ممارسة الإنجليزية والدردشة مع معلمي الذكي. وقبل النوم أقرأ بضع صفحات للاسترخاء.',
        sampleKeywords: ['usually', 'in the morning', 'always', 'english', 'before'],
        explanationAr:
          'ترتيب الجمل اليومية بوضوح يجعل التعبير عن نفسك تلقائياً دون تفكير زائد.',
        difficulty: 'elementary',
        skillTag: 'daily-routine',
      },
    ],
  },

  // =========================================================================
  // 11. WEEK 1 CHECKPOINT — Phonetics, Minimal Pairs & Silent Letters
  // =========================================================================
  {
    id: 'quiz-phonetics-mastery',
    titleAr: 'اختبار الأسبوع ١ — إتقان الصوتيات ومخارج الحروف (P/B و TH والربط)',
    titleEn: 'Week 1 Phonetics & Minimal Pairs Mastery',
    descriptionAr:
      'يقيس قدرتك على التمييز السمعي بين P/B و TH الخفيفة والمجهورة واختيار النطق الصحيح لنهايات -ed.',
    moduleTagAr: 'اليوم ٧ · تقييم الصوتيات',
    dayHint: 7,
    relatedResourceIds: ['res-zamerican-phonetics', 'res-bbc-tim-pronunciation'],
    estMinutes: 12,
    passingScorePct: 75,
    questions: [
      {
        id: 'qph-1',
        type: 'mcq',
        promptAr: 'ما الفرق الأساسي عند نطق /p/ في park مقارنة بـ /b/ في bark؟',
        promptEn: 'What makes /p/ sound different from /b/?',
        options: [
          '/p/ has a strong burst of air (aspiration) without throat vibration',
          '/p/ and /b/ sound completely identical in English',
          '/p/ is pronounced from the nose',
          '/b/ pushes twice as much air as /p/',
        ],
        correctIndex: 0,
        explanationAr:
          'حرف P في بداية الكلمة يخرج بدفعة هواء واضحة تحرك ورقة أمام الفم ولا تهز الأحبال الصوتية، بعكس B.',
        difficulty: 'beginner',
        skillTag: 'phonetics-p-b',
      },
      {
        id: 'qph-2',
        type: 'mcq',
        promptAr: 'أي كلمة تحتوي على حرف صامت (Silent Letter) لا يُنطق إطلاقاً؟',
        promptEn: 'Which word contains a silent letter?',
        options: ['know', 'table', 'student', 'morning'],
        correctIndex: 0,
        explanationAr:
          'حرف K قبل N في أول الكلمة لا يُنطق (know / knife / knee) — وكذلك L في walk و talk.',
        difficulty: 'beginner',
        skillTag: 'silent-letters',
      },
      {
        id: 'qph-3',
        type: 'fill',
        promptAr: 'أكمل الجملة باختيار الكلمة المناسبة للتمييز بين /ɪ/ القصيرة و /iː/ الطويلة:',
        sentenceTemplate: 'I ___ in Alexandria, and tomorrow I will ___ early for my trip.',
        wordBank: ['live', 'leave', 'sleep', 'ship'],
        acceptedAnswers: ['live leave'],
        correctAnswer: 'live ... leave',
        explanationAr:
          'live (يعيش) بكسرة قصيرة خفيفة، بينما leave (يغادر) بمد طويل واضح يشبه الياء الممدودة.',
        difficulty: 'elementary',
        skillTag: 'minimal-pairs',
      },
      {
        id: 'qph-4',
        type: 'fix',
        promptAr: 'صحح الكلمة الخاطئة شائعاً في استخدام حرفي الجر مع هذا التركيب الصوتي الشائع:',
        incorrectSentence: 'Thank you for listen to my pronunciation carefully.',
        acceptedAnswers: [
          'Thank you for listening to my pronunciation carefully.',
          'Thank you for listening carefully to my pronunciation.',
        ],
        modelCorrection: 'Thank you for listening to my pronunciation carefully.',
        explanationAr:
          'بعد حرف الجر for يأخذ الفعل صيغة الاسم بإضافة ing دائماً: Thank you for listening.',
        difficulty: 'elementary',
        skillTag: 'gerund-after-for',
      },
    ],
  },

  // =========================================================================
  // 12. WEEK 3 — BBC 6 Minute English Listening & Opinion Connectors
  // =========================================================================
  {
    id: 'quiz-bbc-listening-connectors',
    titleAr: 'اختبار الأسبوع ٣ — الاستماع الواقعي (BBC 6 Minute) وأدوات الربط',
    titleEn: 'Week 3: Natural Listening & Expressing Opinions',
    descriptionAr:
      'يركز على عبارات التعبير عن الرأي، أدوات الربط مثل However و On the other hand، والتمييز بين Will و Going to.',
    moduleTagAr: 'اليوم ١٨ · BBC والاستماع',
    dayHint: 18,
    relatedResourceIds: ['res-bbc-6min-english', 'res-bbc-confidence'],
    estMinutes: 12,
    passingScorePct: 75,
    questions: [
      {
        id: 'qbbc-1',
        type: 'mcq',
        promptAr: 'عندما تريد التعبير عن رأي مخالف بأدب أثناء نقاش مع صديق، ماذا تقول؟',
        promptEn: 'How can you introduce an opposing point naturally and politely?',
        options: [
          'You are completely wrong!',
          'That is an interesting point; however, I see it a bit differently.',
          'No! Listen only me.',
          'I not agree with any word.',
        ],
        correctIndex: 1,
        explanationAr:
          'عبارة (That is an interesting point; however, ...) تُظهر ثقة واحتراماً ولغة B1 متماسكة.',
        difficulty: 'elementary',
        skillTag: 'polite-opinion',
      },
      {
        id: 'qbbc-2',
        type: 'fill',
        promptAr: 'أكمل العبارة الطبيعية لخطة قمت بالإعداد لها مسبقاً:',
        sentenceTemplate: 'I ___ going to practice BBC listening every night because I ___ to reach B1.',
        wordBank: ['am', 'want', 'is', 'will', 'wants'],
        acceptedAnswers: ['am want'],
        correctAnswer: 'am ... want',
        explanationAr:
          'للخطة المسبقة نستخدم (am going to + المصدر)، وبعدها I want to بدون أي فعل مساعد زائد.',
        difficulty: 'beginner',
        skillTag: 'future-plans',
      },
      {
        id: 'qbbc-3',
        type: 'fix',
        promptAr: 'صحح خطأ تكوين الرأي الشائع عند كثير من المتعلمين:',
        incorrectSentence: 'In my opinion, I think learning English everyday is much useful.',
        acceptedAnswers: [
          'In my opinion, learning English every day is very useful.',
          'I think learning English every day is very useful.',
          'In my opinion, learning English every day is really useful.',
        ],
        modelCorrection: 'In my opinion, learning English every day is very useful.',
        explanationAr:
          'لا نجمع (In my opinion) مع (I think) معاً في نفس البداية، ونستخدم (every day) منفصلة بمعنى كل يوم، و(very useful) وليس much useful.',
        difficulty: 'elementary',
        skillTag: 'opinion-grammar',
      },
      {
        id: 'qbbc-4',
        type: 'interview_prompt',
        promptAr: 'تطبيق محادثة حرة: اكتب ٣ جمل عن موضوع تفضل مناقشته مع صديق مستخدماً In my opinion و However:',
        promptEn: 'Share a balanced opinion on any everyday topic in 3 sentences.',
        framework: 'General',
        keyPointsAr: [
          'ابدأ رأيك بعبارة In my opinion أو To be honest',
          'أضف فكرة مقابلة بكلمة However',
          'اختر أمثلة يومية بسيطة وواضحة',
        ],
        rubricItemsAr: [
          'استخدمتُ أداة ربط صحيحة',
          'لم أجمع In my opinion مع I think',
        ],
        modelAnswerEn:
          'In my opinion, practicing English for twenty minutes every morning beats cramming once a week. It keeps new words fresh in your mind. However, finding a quiet moment takes real discipline.',
        modelAnswerAr:
          'في رأيي، ممارسة الإنجليزية عشرين دقيقة كل صباح أفضل من الحشو مرة أسبوعياً؛ فهي تبقي الكلمات حاضرة في ذهنك، ومع ذلك يحتاج إيجاد وقت هادئ إلى التزام حقيقي.',
        sampleKeywords: ['in my opinion', 'however', 'because', 'practice'],
        explanationAr:
          'الجمع بين الفكرة والسبب والجانب الآخر هو جوهر الكلام الواثق في مستوى B1.',
        difficulty: 'elementary',
        skillTag: 'opinion-paragraph',
      },
    ],
  },

  // =========================================================================
  // 13. WEEK 4 — Present Perfect vs Past Simple & Fluency Graduation
  // =========================================================================
  {
    id: 'quiz-present-perfect-fluency',
    titleAr: 'اختبار الأسبوع ٤ — خبرات الحياة (Present Perfect) والطلاقة النهائية',
    titleEn: 'Week 4: Present Perfect Fluency & Life Experiences',
    descriptionAr:
      'يميز بدقة بين الخبرات العامة (I have done) والأحداث المحددة بالزمن (I did yesterday) لبناء طلاقة B1–B2.',
    moduleTagAr: 'اليوم ٢٣ · إتقان B1',
    dayHint: 23,
    relatedResourceIds: ['res-vanessa-speakwithme', 'res-najim-work'],
    estMinutes: 14,
    passingScorePct: 75,
    questions: [
      {
        id: 'qpp-1',
        type: 'mcq',
        promptAr: 'أي جملة صحيحة عند التحدث عن خبرة عامة بدون ذكر وقت محدد؟',
        promptEn: 'Choose the correct sentence for a life experience (no specific time):',
        options: [
          'I have never visited London, but I would love to go.',
          'I never have visit London yet.',
          'I have visited London yesterday night.',
          'Yesterday I have seen a great movie.',
        ],
        correctIndex: 0,
        explanationAr:
          'نستخدم Present Perfect (have + التصريف الثالث) للتجارب العامة مثل never/ever، بينما نستخدم الماضي البسيط مع وجود وقت محدد مثل yesterday.',
        difficulty: 'elementary',
        skillTag: 'present-perfect-vs-past',
      },
      {
        id: 'qpp-2',
        type: 'fix',
        promptAr: 'صحح الزمن في هذه الجملة التي تحتوي على وقت منتهٍ محدد (last week):',
        incorrectSentence: 'I have finished two new English lessons last week.',
        acceptedAnswers: [
          'I finished two new English lessons last week.',
          'I completed two new English lessons last week.',
        ],
        modelCorrection: 'I finished two new English lessons last week.',
        explanationAr:
          'بمجرد وجود وقت منتهٍ مثل last week أو yesterday نستخدم الماضي البسيط (finished) وليس have finished.',
        difficulty: 'elementary',
        skillTag: 'past-time-marker',
      },
      {
        id: 'qpp-3',
        type: 'fill',
        promptAr: 'أكمل العبارة الطبيعية لبدء الحديث عن المدة حتى الآن:',
        sentenceTemplate: 'I have ___ practicing speaking with my AI tutor ___ three weeks.',
        wordBank: ['been', 'for', 'since', 'being', 'from'],
        acceptedAnswers: ['been for'],
        correctAnswer: 'been ... for',
        explanationAr:
          'للحدث المستمر من الماضي حتى الآن نستخدم (have been + V-ing)، ومع المدة (three weeks) نضع for.',
        difficulty: 'intermediate',
        skillTag: 'present-perfect-continuous',
      },
      {
        id: 'qpp-4',
        type: 'interview_prompt',
        promptAr: 'مهمة التحدث الختامية: صف ٣ أشياء حققتها هذا الشهر باستخدام Present Perfect ثم اذكر تفصيلاً زمنياً بالماضي البسيط:',
        promptEn: 'Share 2 accomplishments using Present Perfect + 1 specific past detail.',
        framework: 'General',
        keyPointsAr: [
          'استخدم I have learned / I have practiced للنتائج حتى الآن',
          'أضف تفصيلاً واحداً بوقت محدد بالماضي البسيط مثل Yesterday أو Last week',
          'انطق الإجابة كاملة بصوت مسموع عبر الميكروفون أو AI',
        ],
        rubricItemsAr: [
          'فرّقتُ بدقة بين Present Perfect و Past Simple',
          'صغتُ جملة إيجابية واضحة ومشجعة عن تقدمي',
        ],
        modelAnswerEn:
          'I have improved my pronunciation a lot this month, and I have practiced real conversations every single week. Last week, I had my first smooth five-minute English chat without translating in my head!',
        modelAnswerAr:
          'لقد حسّنتُ نطقي كثيراً هذا الشهر ومارست محادثات حقيقية كل أسبوع. وفي الأسبوع الماضي أجريت أول دردشة سلسة لخمس دقائق بدون ترجمة ذهنية!',
        sampleKeywords: ['have', 'last week', 'improved', 'practiced'],
        explanationAr:
          'الجمع السليم بين الزمنين يمنح حديثك دقة ومصداقية طبيعية.',
        difficulty: 'intermediate',
        skillTag: 'b1-storytelling',
      },
    ],
  },
];

export function getQuizById(quizId: string): Quiz | undefined {
  return QUIZZES.find((q) => q.id === quizId);
}

export function getQuizzesForDay(dayIndex: number): Quiz[] {
  return QUIZZES.filter((q) => q.dayHint === dayIndex);
}

export function getQuizzesForResource(resourceId: string): Quiz[] {
  return QUIZZES.filter((q) => q.relatedResourceIds?.includes(resourceId));
}
