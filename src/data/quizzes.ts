import type {
  CefrLevel,
  McqQuestion,
  Quiz,
  QuizQuestion,
} from '@/types/coach';

/**
 * Hossam's Comprehensive Arabic + English Interactive Quizzes (A0 From Zero -> B1).
 * Covers Alphabet A-Z, Numbers/Colors/Polite Phrases, Pronouns & Verb to Be,
 * pronunciation, tenses, daily conversations, listening comprehension, prepositions,
 * past storytelling, shadowing fluency, and free AI speaking prompts.
 * Every question includes a clear Arabic explanation (`explanationAr`).
 */
export const QUIZZES: Quiz[] = [
  // =========================================================================
  // 0A. DAY 1 (A0) — Alphabet A–Z, Vowels/Consonants & First Greetings
  // =========================================================================
  {
    id: 'quiz-a0-alphabet-greetings',
    titleAr: 'اختبار A0 (اليوم ١) — الحروف الإنجليزية A–Z، الأصوات الأساسية، وأول تحية',
    titleEn: 'Day 1 (A0): Alphabet A–Z, Vowels & First Greetings',
    descriptionAr:
      'يختبر تمييزك للحروف المتحركة (Vowels) والساكنة، نطق P/B الصحيح، وكتابة جملة الترحيب وتقديم الاسم دون أخطاء.',
    moduleTagAr: 'اليوم ١ · A0 من الصفر',
    dayHint: 1,
    relatedResourceIds: [
      'res-zamerican-letters',
      'res-zamerican-phonetics',
      'res-rachel-alphabet',
    ],
    estMinutes: 10,
    passingScorePct: 70,
    questions: [
      {
        id: 'qa0-1-1',
        type: 'mcq',
        promptAr: 'كم عدد الحروف المتحركة الأساسية (Vowels) في اللغة الإنجليزية، وما هي؟',
        promptEn: 'Which set contains all 5 basic English vowels?',
        options: [
          'A, E, I, O, U',
          'B, C, D, F, G',
          'A, B, C, X, Z',
          'M, N, P, R, S',
        ],
        correctIndex: 0,
        explanationAr:
          'الأبجدية الإنجليزية ٢٦ حرفاً: ٥ حروف متحركة أساسية (A, E, I, O, U) و٢١ حرفاً ساكناً (Consonants).',
        hintEn: 'English has 26 letters: 5 vowels that open vowel sounds (A, E, I, O, U) and 21 consonants.',
        difficulty: 'beginner',
        skillTag: 'a0-vowels',
      },
      {
        id: 'qa0-1-2',
        type: 'mcq',
        promptAr: 'ما الفرق عند نطق حرف P في كلمة Pen مقارنة بحرف B في كلمة Book؟',
        promptEn: 'How do you pronounce /p/ in "Pen" correctly?',
        options: [
          'With a clear puff of air from the lips (no throat vibration)',
          'Exactly the same as a voiced /b/ with zero puff of air',
          'From the nose like the letter M',
          'As a silent letter',
        ],
        correctIndex: 0,
        explanationAr:
          'حرف P يخرج بنفخة هواء واضحة من الشفتين (/p/) دون اهتزاز الحبال الصوتية، بعكس حرف B (/b/).',
        hintEn: 'Unvoiced /p/ pushes a burst of air through your closed lips; voiced /b/ vibrates your throat.',
        difficulty: 'beginner',
        skillTag: 'a0-p-b',
      },
      {
        id: 'qa0-1-3',
        type: 'fill',
        promptAr: 'أكمل أول تحية إنجليزية وتقديم اسمك بشكل سليم:',
        promptEn: 'Complete this basic English greeting and self-introduction:',
        sentenceTemplate: 'Hello! My ___ is Hossam. Nice to ___ you!',
        wordBank: ['name', 'meet', 'book', 'pen', 'are'],
        acceptedAnswers: ['name meet'],
        correctAnswer: 'name ... meet',
        explanationAr:
          'الصيغة الأساسية للتعريف: (Hello! My name is ...) ثم (Nice to meet you!) بمعنى تشرفت بلقائك.',
        hintEn: 'Use "name" after "My", and "meet" in the polite phrase "Nice to meet you!".',
        difficulty: 'beginner',
        skillTag: 'a0-first-greeting',
      },
      {
        id: 'qa0-1-4',
        type: 'fix',
        promptAr: 'صحح هذا الخطأ الشائع في اليوم الأول عند تقديم اسمك (تم حذف الفعل المساعد):',
        promptEn: 'Fix this missing-verb mistake when introducing your name:',
        incorrectSentence: 'Hello, my name Hossam.',
        acceptedAnswers: [
          'Hello, my name is Hossam.',
          'Hello! My name is Hossam.',
          "Hello, my name's Hossam.",
        ],
        modelCorrection: 'Hello, my name is Hossam.',
        explanationAr:
          'لا توجد جملة إنجليزية بدون فعل! نضع دائماً is بعد My name فنقول (My name is Hossam).',
        hintAr: 'أضف is قبل Hossam.',
        hintEn: 'Every English sentence needs a verb. Add "is" right after "my name".',
        difficulty: 'beginner',
        skillTag: 'a0-name-is',
      },
      {
        id: 'qa0-1-5',
        type: 'interview_prompt',
        promptAr: 'أول جملة تكتبها وتنطقها في مسار A0: ألقِ التحية واذكر اسمك وتمنَّ يوماً جميلاً:',
        promptEn: 'Good morning! What is your name?',
        framework: 'General',
        keyPointsAr: [
          'ابدأ بتحية (Good morning / Hello)',
          'اذكر اسمك بجملة كاملة تحتوي على is أو am',
          'أضف عبارة لطيفة (Nice to meet you)',
        ],
        rubricItemsAr: [
          'استخدمتُ My name is أو I am بشكل سليم',
          'نطقتُ الجملة بصوت مسموع وواضح',
        ],
        modelAnswerEn: 'Good morning! My name is Hossam. Nice to meet you!',
        modelAnswerAr: 'صباح الخير! اسمي حسام. تشرفت بلقائك!',
        sampleKeywords: ['hello', 'good morning', 'name is', 'hossam', 'meet you'],
        explanationAr:
          'رائع! هذه أول خطوة حقيقية من الصفر لبناء ثقتك في التحدث والكتابة.',
        hintEn: 'Start with a warm greeting ("Good morning!"), add "My name is..." or "I am...", and close with "Nice to meet you!".',
        difficulty: 'beginner',
        skillTag: 'a0-greeting-speaking',
      },
    ],
  },

  // =========================================================================
  // 0B. DAY 2 (A0) — Numbers 1–20, Colors & Polite Requests
  // =========================================================================
  {
    id: 'quiz-a0-numbers-polite',
    titleAr: 'اختبار A0 (اليوم ٢) — الأرقام ١–٢٠، الألوان، وعبارات اللطف والاعتذار',
    titleEn: 'Day 2 (A0): Numbers 1–20, Colors & Polite Phrases',
    descriptionAr:
      'يتأكد من إتقان الأرقام الأساسية، الألوان الشائعة، واستخدام Please / Thank you / Excuse me / Sorry في المواقف اليومية.',
    moduleTagAr: 'اليوم ٢ · A0 الأرقام واللطف',
    dayHint: 2,
    relatedResourceIds: [
      'res-taleek-a0-foundations',
      'res-zamerican-letters',
      'res-rachel-greetings',
    ],
    estMinutes: 10,
    passingScorePct: 70,
    questions: [
      {
        id: 'qa0-2-1',
        type: 'mcq',
        promptAr: 'ما الكلمة الصحيحة للرقم ١٥ (15) بالإنجليزية؟',
        promptEn: 'Choose the correct spelling for number 15:',
        options: ['Fifteen', 'Fifty', 'Fiveteen', 'Five'],
        correctIndex: 0,
        explanationAr:
          'انتبه: 15 هي Fifteen (مشددة في المقطع الثاني)، بينما 50 هي Fifty، ولا توجد كلمة Fiveteen.',
        hintEn: 'Numbers 13-19 end in "-teen" — watch the spelling change from "five" to "fif-" in 15.',
        difficulty: 'beginner',
        skillTag: 'a0-numbers',
      },
      {
        id: 'qa0-2-2',
        type: 'mcq',
        promptAr: 'تريد أن تلفت انتباه شخص بأدب لتسأله سؤالاً أو تمرّ — ماذا تقول أولاً؟',
        promptEn: 'What do you say politely to get someone’s attention?',
        options: ['Excuse me', 'Go away', 'My bad name', 'Zero'],
        correctIndex: 0,
        explanationAr:
          'نقول (Excuse me) للفت الانتباه أو الاستئذان بأدب، بينما (I am sorry) عند الاعتذار عن خطأ.',
        hintEn: 'Use "Excuse me" BEFORE interrupting or asking a question; save "Sorry" for apologizing afterward.',
        difficulty: 'beginner',
        skillTag: 'a0-polite',
      },
      {
        id: 'qa0-2-3',
        type: 'fill',
        promptAr: 'أكمل هذه العبارة اليومية لطلب كوب ماء وشكر الشخص بلطف:',
        promptEn: 'Complete this polite everyday request for water and thank the speaker:',
        sentenceTemplate: 'A glass of water, ___. ___ you very much!',
        wordBank: ['please', 'Thank', 'blue', 'twelve', 'sorry'],
        acceptedAnswers: ['please Thank'],
        correctAnswer: 'please ... Thank',
        explanationAr:
          'نستخدم (please) في نهاية الطلب بمعنى "من فضلك"، و(Thank you very much) للشكر.',
        hintEn: 'Place "please" at the end of the request and start gratitude with "Thank".',
        difficulty: 'beginner',
        skillTag: 'a0-please-thank',
      },
      {
        id: 'qa0-2-4',
        type: 'fix',
        promptAr: 'صحح ترتيب الصفة والاسم في هذه الجملة (في الإنجليزية الصفة تأتي قبل الاسم):',
        promptEn: 'Fix the word order between the adjective and the noun:',
        incorrectSentence: 'I have a pen blue.',
        acceptedAnswers: ['I have a blue pen.', 'I have one blue pen.'],
        modelCorrection: 'I have a blue pen.',
        explanationAr:
          'بعكس العربية ("قلم أزرق")، تأتي الصفة أو اللون قبل الاسم في الإنجليزية دائماً: (a blue pen).',
        hintAr: 'ضع blue قبل pen.',
        hintEn: 'In English, color adjectives always go BEFORE the noun: "a blue pen".',
        difficulty: 'beginner',
        skillTag: 'a0-colors-order',
      },
      {
        id: 'qa0-2-5',
        type: 'interview_prompt',
        promptAr: 'طبّق ما تعلمته: اكتب جملتين فيهما لون أو رقم وكلمة لطف (please أو thank you):',
        promptEn: 'Can I help you today?',
        framework: 'General',
        keyPointsAr: [
          'استخدم كلمة لطف (Excuse me / please / thank you)',
          'أدخل لوناً أو رقماً (مثل two / blue / coffee)',
        ],
        rubricItemsAr: [
          'وضعتُ اللون قبل الاسم إن ذكرتُ صفة',
          'استخدمتُ please أو thank you بشكل سليم',
        ],
        modelAnswerEn: 'Yes, please! Two cups of tea and a blue notebook, thank you.',
        modelAnswerAr: 'نعم من فضلك! كوبان من الشاي ودفتر أزرق، شكراً لك.',
        sampleKeywords: ['please', 'thank you', 'two', 'blue'],
        explanationAr:
          'الجمع بين الكلمات البسيطة وعبارات اللطف يجعلك قادراً على التواصل منذ الأيام الأولى.',
        hintEn: 'Use polite "please" and "thank you", and place any color adjective BEFORE the noun ("blue notebook").',
        difficulty: 'beginner',
        skillTag: 'a0-polite-practice',
      },
    ],
  },

  // =========================================================================
  // 0C. DAY 3 (A0) — Subject Pronouns, Verb to Be & Basic Articles
  // =========================================================================
  {
    id: 'quiz-a0-pronouns-to-be',
    titleAr: 'اختبار A0 (اليوم ٣) — ضمائر الفاعل، فعل الكينونة (am / is / are)، و a / an',
    titleEn: 'Day 3 (A0): Subject Pronouns, Verb to Be & a / an',
    descriptionAr:
      'يختبر اختيار الضمير الصحيح، ربط I مع am و He/She/It مع is و You/We/They مع are، وأداتي a و an.',
    moduleTagAr: 'اليوم ٣ · A0 الضمائر و Be',
    dayHint: 3,
    relatedResourceIds: [
      'res-zamerican-reading',
      'res-taleek-a0-foundations',
      'res-vanessa-beginner',
    ],
    estMinutes: 11,
    passingScorePct: 70,
    questions: [
      {
        id: 'qa0-3-1',
        type: 'mcq',
        promptAr: 'أي جملة تستخدم فعل الكينونة (Verb to Be) بشكل صحيح ١٠٠٪؟',
        promptEn: 'Choose the grammatically correct sentence:',
        options: [
          'She is a teacher, and they are students.',
          'She are a teacher, and they is students.',
          'I is happy, and you am ready.',
          'We is friends from Egypt.',
        ],
        correctIndex: 0,
        explanationAr:
          'القاعدة الذهبية: I -> am | He, She, It -> is | You, We, They -> are.',
        hintEn: 'Match singular "She" with "is", and plural "they" with "are".',
        difficulty: 'beginner',
        skillTag: 'a0-verb-to-be',
      },
      {
        id: 'qa0-3-2',
        type: 'mcq',
        promptAr: 'أي أداة نستخدمها قبل كلمة apple (التي تبدأ بصوت متحرك)؟',
        promptEn: 'I eat ___ apple every morning.',
        options: ['an', 'a', 'are', 'am'],
        correctIndex: 0,
        explanationAr:
          'نستخدم (an) قبل المفرد المعدود الذي يبدأ بصوت متحرك (an apple, an orange, an idea)، و(a) قبل الساكن (a book, a pen).',
        hintEn: '"Apple" starts with a vowel sound, so choose the indefinite article with "-n".',
        difficulty: 'beginner',
        skillTag: 'a0-articles-a-an',
      },
      {
        id: 'qa0-3-3',
        type: 'fill',
        promptAr: 'أكمل الجملة باختيار الضمير وفعل الكينونة الصحيحين:',
        promptEn: 'Complete the sentence with the matching English subject pronouns:',
        sentenceTemplate: '___ am Hossam, and ___ are my good friend.',
        wordBank: ['I', 'you', 'he', 'is', 'am'],
        acceptedAnswers: ['I you'],
        correctAnswer: 'I ... you',
        explanationAr:
          'الضمير (I) يأخذ دائماً (am)، والضمير (you) يأخذ دائماً (are).',
        hintEn: '"am" pairs only with "I"; "are" pairs with "you", "we", or "they".',
        difficulty: 'beginner',
        skillTag: 'a0-pronouns',
      },
      {
        id: 'qa0-3-4',
        type: 'fix',
        promptAr: 'صحح أخطاء فعل الكينونة في هذه الجملة المبتدئة:',
        promptEn: 'Fix the two Verb "to be" mistakes in this sentence:',
        incorrectSentence: 'He are from Cairo and I is a student.',
        acceptedAnswers: [
          'He is from Cairo and I am a student.',
          'He is from Cairo, and I am a student.',
        ],
        modelCorrection: 'He is from Cairo and I am a student.',
        explanationAr:
          'مع He نستخدم is (وليس are)، ومع I نستخدم am (وليس is).',
        hintAr: 'He is ... and I am ...',
        hintEn: 'Singular "He" always takes "is", and "I" always takes "am".',
        difficulty: 'beginner',
        skillTag: 'a0-be-fix',
      },
      {
        id: 'qa0-3-5',
        type: 'interview_prompt',
        promptAr: 'تطبيق A0 الختامي لليوم ٣: اكتب ٣ جمل قصيرة تصف فيها نفسك وصديقك باستخدام am و is و are:',
        promptEn: 'Tell me about yourself and a friend using am, is, and are.',
        framework: 'General',
        keyPointsAr: [
          'جملة تبدأ بـ I am',
          'جملة عن صديق بـ He is أو She is',
          'جملة جمع بـ We are',
        ],
        rubricItemsAr: [
          'تطابق كل ضمير مع فعل الكينونة الصحيح',
          'استخدمتُ a أو an قبل الاسم المفرد',
        ],
        modelAnswerEn: 'I am Hossam and I am from Egypt. My friend is Ali and he is a designer. We are ready to learn English!',
        modelAnswerAr: 'أنا حسام وأنا من مصر. صديقي علي وهو مصمم. نحن مستعدون لتعلم الإنجليزية!',
        sampleKeywords: ['i am', 'is', 'we are'],
        explanationAr:
          'أحسنت! بإتقانك للضمائر و Verb to Be أنت جاهز تماماً للانتقال من الصفر A0 إلى مستوى A1.',
        hintEn: 'Write three complete sentences using "I am...", "He/She is...", and "We are...".',
        difficulty: 'beginner',
        skillTag: 'a0-be-speaking',
      },
    ],
  },

  // =========================================================================
  // 1. DAY 4 (A0->A1) — Breaking Silence, Pronunciation & Self-Introduction
  // =========================================================================
  {
    id: 'quiz-day1-foundations-pronunciation',
    titleAr: 'اختبار حسام — اليوم ٤ (A1): كسر رهبة التحدث والنطق والتعارف الأول',
    titleEn: 'Day 4 (A1): Pronunciation, Listening & Natural Introductions',
    descriptionAr:
      'يقيس فهمك لتقنية Shadowing، تصحيح الأخطاء الأساسية عند التعريف بنفسك، وأهم عبارات البداية بثقة.',
    moduleTagAr: 'اليوم ٤ · التأسيس والنطق',
    dayHint: 4,
    relatedResourceIds: [
      'res-zamerican-letters',
      'res-zamerican-phonetics',
      'res-zamerican-listening',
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
        hintEn: 'Shadowing trains mouth muscles and listening together by speaking aloud in sync with the audio.',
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
        hintEn: 'Pick the sentence that keeps "am/is", uses base Present Simple verbs, and greets naturally.',
        difficulty: 'beginner',
        skillTag: 'self-intro',
      },
      {
        id: 'q1-3',
        type: 'fix',
        promptAr: 'صحح هذا الخطأ الشائع الذي يقع فيه كثير من المبتدئين عند ذكر الخبرة أو السنوات:',
        promptEn: 'Fix this common beginner mistake when talking about years of experience:',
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
        hintEn: 'In English, you "have" years of experience (not "am" years experience).',
        difficulty: 'beginner',
        skillTag: 'have-vs-be',
      },
      {
        id: 'q1-4',
        type: 'fill',
        promptAr: 'أكمل العبارة الطبيعية للسؤال عن حال الشخص الآخر بعد التحية:',
        promptEn: 'Complete this natural English greeting and follow-up question:',
        sentenceTemplate: 'Hi! It is great to ___ you. How is your day ___?',
        wordBank: ['meet', 'going', 'watching', 'doing', 'sleep', 'run'],
        acceptedAnswers: ['meet going'],
        correctAnswer: 'meet ... going',
        explanationAr:
          'التحية الطبيعية: (It is great to meet you) عند اللقاء الأول، وسؤال (How is your day going?) طريقة دافئة ومحبوبة في الحديث اليومي.',
        hintEn: 'Say "great to meet you" for first meetings and "How is your day going?".',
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
        hintEn: 'Native speakers blend ending consonants into the next vowel ("connected speech") and soften weak syllables.',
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
        hintEn: 'Share your name with "My name is...", what you are currently practicing, an interest, and finish with a return question.',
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
        hintEn: 'Use "Do you..." with action verbs like "practice", and keep the verb in its base form.',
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
        hintEn: '"Right now" calls for Present Continuous: am/is/are + verb-ing.',
        difficulty: 'beginner',
        skillTag: 'present-continuous',
      },
      {
        id: 'q2-3',
        type: 'fix',
        promptAr: 'صحح الخطأ في زمن الجملة التالية التي تجمع بين الحاضر والمستقبل:',
        promptEn: 'Fix the future tense verb error in this sentence:',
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
        hintEn: 'Modal verbs like "will" are always followed by the base verb without "-ing".',
        difficulty: 'elementary',
        skillTag: 'future-will',
      },
      {
        id: 'q2-4',
        type: 'fill',
        promptAr: 'أكمل الجملة لتكوين نفي سليم في الماضي البسيط:',
        promptEn: 'Complete the negative Past Simple sentence properly:',
        sentenceTemplate: 'Yesterday I ___ ___ to the gym because it was raining.',
        wordBank: ['did', 'not', 'go', 'went', 'was', 'going'],
        acceptedAnswers: ['did not go', "didn't go"],
        correctAnswer: 'did not go',
        explanationAr:
          'في النفي بالماضي نستخدم (did not / didn’t) ثم نُرجع الفعل لأصله المجرد (go) وليس went!',
        hintEn: 'Use "did not" + base verb "go" (never "went" after "did").',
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
        hintEn: 'Follow natural English order: Subject -> Verb -> Object -> Place -> Time.',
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
        hintEn: 'Use Past Simple V2 for yesterday, Present Continuous/Simple for today, and "will" or "going to" + base verb for tomorrow.',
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
        hintEn: 'Replace blunt commands with polite "I would like to check in..." + "please".',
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
        hintEn: 'State your clear purpose ("for tourism / training") plus total length of stay using "for" (not "during").',
        difficulty: 'beginner',
        skillTag: 'travel-dialogue',
      },
      {
        id: 'q3-3',
        type: 'fill',
        promptAr: 'من حلقة الدكان والتسوق (Najim): أكمل السؤال المهذب عن السعر والمقاس:',
        promptEn: 'Complete this polite shopping question about price and size:',
        sentenceTemplate: 'Excuse me, how ___ is this jacket, and do you have it in a ___ size?',
        wordBank: ['much', 'larger', 'many', 'tall', 'money'],
        acceptedAnswers: ['much larger'],
        correctAnswer: 'much ... larger',
        explanationAr:
          'للسؤال عن السعر نستخدم دائماً (How much is ...?) لأن النقود غير معدودة، ونستخدم larger size لمقاس أكبر.',
        hintEn: 'Ask about money/prices with "How much" (never "How many") and request a bigger fit with "larger".',
        difficulty: 'beginner',
        skillTag: 'shopping-english',
      },
      {
        id: 'q3-4',
        type: 'fix',
        promptAr: 'حسّن هذا الطلب المباشر في المقهى أو المحل ليصبح مهذباً وطبيعياً:',
        promptEn: 'Rewrite this direct command into a polite everyday English request:',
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
        hintEn: 'Soften "Give me..." into "Could I have..., please?" and place "is" at the end of indirect questions.',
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
        hintEn: 'Open politely by checking whether your colleague has a moment ("Excuse me, do you have a quick minute?").',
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
        hintEn: 'Greet back, order politely with "I would like..." or "Could I have...", and ask one price or Wi-Fi question.',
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
        hintEn: 'Stay calm and track the main subject, verb, and context rather than freezing on a single unknown word.',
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
        hintEn: 'Apologize briefly ("Sorry, I didn’t quite catch that") and ask politely with "Could you..., please?".',
        difficulty: 'beginner',
        skillTag: 'clarification',
      },
      {
        id: 'q4-3',
        type: 'fill',
        promptAr: 'أكمل العبارة السماعية الشائعة لتأكيد فهمك للفكرة الرئيسية:',
        promptEn: 'Complete this common spoken phrase to confirm you understood correctly:',
        sentenceTemplate: 'Just to ___ sure I understood, do you ___ the meeting is at 3 PM?',
        wordBank: ['make', 'mean', 'take', 'say', 'think'],
        acceptedAnswers: ['make mean'],
        correctAnswer: 'make ... mean',
        explanationAr:
          'العبارة (Just to make sure I understood, do you mean ...?) ممتازة لتأكيد الفهم دون حرج في المحادثات أو العمل.',
        hintEn: 'Use the collocation "make sure" + "do you mean...?".',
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
        hintEn: '"Give someone a hand" is a common everyday idiom meaning to help someone.',
        difficulty: 'elementary',
        skillTag: 'daily-idioms',
      },
      {
        id: 'q4-5',
        type: 'fix',
        promptAr: 'صحح هذه الجملة الشائعة عند التحدث عن تحسين مهارة الاستماع:',
        promptEn: 'Fix the preposition and purpose phrase in this speaking habit sentence:',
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
        hintEn: 'Say "listen to", then "to improve" for purpose, and "my listening" for the skill.',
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
        hintEn: 'React warmly to your friend’s busy day first, describe your own day clearly, and close with a friendly question.',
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
        promptEn: 'Fill in the correct prepositions of day, exact time, and place:',
        sentenceTemplate: 'Let us meet ___ Friday ___ 6:30 PM ___ the coffee shop.',
        wordBank: ['on', 'at', 'in', 'for', 'to', 'by'],
        acceptedAnswers: ['on at in', 'on at at'],
        correctAnswer: 'on ... at ... in',
        explanationAr:
          'أيام الأسبوع تأخذ on (on Friday)، الساعة الدقيقة تأخذ at (at 6:30 PM)، والمكان المغلق أو المدينة تأخذ in (in the coffee shop / in Cairo).',
        hintEn: '"on" for days, "at" for exact clock times, "in" for enclosed places.',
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
        hintEn: 'Lock in the fixed pairs: "good at", "interested in", and "proud of".',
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
        hintEn: 'Check all four irregular Past Simple V2 forms: go -> went, buy -> bought, see -> saw, tell -> told.',
        difficulty: 'beginner',
        skillTag: 'irregular-verbs',
      },
      {
        id: 'q5-4',
        type: 'fix',
        promptAr: 'صحح هذا الخطأ المترجم حرفياً من العربية في زمن الماضي:',
        promptEn: 'Fix both Past Simple mistakes in this sentence:',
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
        hintEn: 'Use Past Simple "traveled" (never "was travel"), and base verb "stay" after "didn’t".',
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
        hintEn: 'Choose the transition phrase that introduces an effect or outcome ("as a result").',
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
        hintEn: 'Anchor the story time ("Two weeks ago"), use three clear Past Simple verbs, check in/on/at, and close with a result.',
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
        hintEn: 'Short, clear, well-structured sentences with one concrete example always beat complicated memorized lines.',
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
        hintEn: 'Buy thinking time gracefully with a calm bridging comment ("That is a very interesting point...").',
        difficulty: 'beginner',
        skillTag: 'thinking-time',
      },
      {
        id: 'q6-3',
        type: 'fill',
        promptAr: 'أكمل هذه العبارة لربط فكرتين متقابلتين بذكاء (مثل: ما زلت أتعلم، ولكنني أتقدم بسرعة):',
        promptEn: 'Complete the sentence with a natural contrast connector and time word:',
        sentenceTemplate: 'I am still improving my vocabulary; ___, I communicate clearly every ___.',
        wordBank: ['however', 'day', 'yesterday', 'because', 'never'],
        acceptedAnswers: ['however day'],
        correctAnswer: 'however ... day',
        explanationAr:
          'تُستخدم however بمعنى "ومع ذلك / لكن" للربط الأنيق بين التحدي والإيجابية.',
        hintEn: 'Use "however" to contrast an ongoing challenge with daily success ("every day").',
        difficulty: 'elementary',
        skillTag: 'fluency-connectors',
      },
      {
        id: 'q6-4',
        type: 'fix',
        promptAr: 'صحح هذا الخطأ الشائع مع الفعل مركب المعنى (look forward to):',
        promptEn: 'Fix the verb form after "look forward to":',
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
        hintEn: 'In "look forward to", "to" is a preposition — so it takes a gerund (-ing): "speaking".',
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
        hintEn: 'Pair honest self-awareness ("Sometimes I...") with an active improvement step ("so I am practicing...").',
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
        hintEn: 'Structure your answer in three steps: Present focus ("Currently..."), Past action ("Over the past week..."), Future goal ("Next...").',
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
        hintEn: 'Check fixed prepositions ("passionate about + -ing") and routine Present Simple ("practice every day").',
        difficulty: 'elementary',
        skillTag: 'comprehensive-grammar',
      },
      {
        id: 'q7-2',
        type: 'fix',
        promptAr: 'صحح الأخطاء الثلاثة في هذه الجملة المجمعة:',
        promptEn: 'Fix the Past Simple & Past Continuous verb mistakes in this sentence:',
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
        hintEn: 'After "didn’t" use base verb "go"; after "was" use "-ing" ("was studying").',
        difficulty: 'elementary',
        skillTag: 'mixed-past-fix',
      },
      {
        id: 'q7-3',
        type: 'fill',
        promptAr: 'أكمل هذه العبارة المهذبة لإظهار تقديرك وختام حوار رائع:',
        promptEn: 'Complete this polite closing expression to show appreciation:',
        sentenceTemplate: 'Thank you so ___ for your time today. It was a ___ talking with you!',
        wordBank: ['much', 'pleasure', 'many', 'problem', 'fast'],
        acceptedAnswers: ['much pleasure'],
        correctAnswer: 'much ... pleasure',
        explanationAr:
          'تعبير (Thank you so much for your time. It was a pleasure talking with you!) يترك أثراً راقياً ودافئاً في أي محادثة.',
        hintEn: 'Say "Thank you so much" and "It was a pleasure talking with you".',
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
        hintEn: 'Keep the conversation flowing by describing the concept in simpler words you already know (paraphrasing).',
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
        hintEn: 'Open with an interest ("I really enjoy..."), give two reasons with "because", and end with a question back.',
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
        hintEn: 'Because "work" is an action verb, form a Present Simple question with "Do you work...?".',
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
        hintEn: '"These days" describes an ongoing current project -> Present Continuous ("am learning").',
        difficulty: 'beginner',
        skillTag: 'present-continuous',
      },
      {
        id: 'qm-3',
        type: 'fill',
        promptAr: 'من حلقة مراد ١٤ (حروف الجر): أكمل الجملة:',
        promptEn: 'Fill in the prepositions for clock time, weekday, and room location:',
        sentenceTemplate: 'My English lesson starts ___ 8:00 PM ___ Monday ___ my room.',
        wordBank: ['at', 'on', 'in', 'to', 'by', 'for'],
        acceptedAnswers: ['at on in'],
        correctAnswer: 'at ... on ... in',
        explanationAr:
          'الساعة تأخذ at، اليوم يأخذ on، والمكان يأخذ in.',
        hintEn: 'Clock times take "at", weekdays take "on", and rooms/buildings take "in".',
        difficulty: 'beginner',
        skillTag: 'prepositions',
      },
      {
        id: 'qm-4',
        type: 'fix',
        promptAr: 'من حلقة مراد ١٣ (الماضي): صحح الفعلين في هذه الجملة:',
        promptEn: 'Fix both irregular Past Simple verbs in this sentence:',
        incorrectSentence: 'Yesterday I meet my cousin and we drink coffee together.',
        acceptedAnswers: [
          'Yesterday I met my cousin and we drank coffee together.',
          'Yesterday, I met my cousin and we drank coffee together.',
        ],
        modelCorrection: 'Yesterday, I met my cousin and we drank coffee together.',
        explanationAr:
          'في الماضي البسيط: meet تصبح met، و drink تصبح drank.',
        hintEn: '"Yesterday" requires Past Simple: "meet" becomes "met" and "drink" becomes "drank".',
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
        hintEn: 'Spontaneous decisions made right now at the moment of speaking use "\'ll + base verb".',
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
        hintEn: 'Combine one Present Continuous action ("right now"), one Past Simple step ("last month"), and one "\'ll" future goal.',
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
        hintEn: 'Common airplane seats are "window seat" (by the glass) and "aisle seat" (by the walkway).',
        difficulty: 'beginner',
        skillTag: 'travel-vocab',
      },
      {
        id: 'qz-2',
        type: 'fill',
        promptAr: 'من حلقة ضابط الجوازات (الحلقة ٣): أكمل الجملة للحديث عن مدة الإقامة:',
        promptEn: 'Complete this travel sentence describing stay duration and purpose:',
        sentenceTemplate: 'I am staying here ___ ten days ___ visit my family.',
        wordBank: ['for', 'to', 'during', 'at', 'by'],
        acceptedAnswers: ['for to'],
        correctAnswer: 'for ... to',
        explanationAr:
          'مع المدة الزمنية نستخدم for (for ten days)، ولتوضيح الغرض قبل الفعل نستخدم to + المصدر (to visit).',
        hintEn: 'Use "for" before a length of time (ten days) and "to" before a purpose verb (visit).',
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
        hintEn: 'Welcome a traveler warmly by asking about their flight and offering help with luggage.',
        difficulty: 'beginner',
        skillTag: 'greetings',
      },
      {
        id: 'qz-4',
        type: 'fix',
        promptAr: 'صحح الخطأ في هذه الجملة عن التسوق (الحلقة ٥-٦):',
        promptEn: 'Fix the price question word in this shopping sentence:',
        incorrectSentence: 'How many does this blue shirt cost?',
        acceptedAnswers: [
          'How much does this blue shirt cost?',
          'How much is this blue shirt?',
        ],
        modelCorrection: 'How much does this blue shirt cost?',
        explanationAr:
          'نستخدم How much للسؤال عن السعر والتكلفة دائماً، وليس How many.',
        hintEn: 'Always ask about prices and money with "How much" (not "How many").',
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
        hintEn: 'State your reason ("for tourism / tech event"), stay duration with "for", and accommodation/return plan clearly.',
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
        promptEn: 'Move the frequency adverb to its most natural English position:',
        incorrectSentence: 'Usually I drink tea before I start my English practice.',
        acceptedAnswers: [
          'I usually drink tea before I start my English practice.',
          'I usually drink tea before starting my English practice.',
        ],
        modelCorrection: 'I usually drink tea before I start my English practice.',
        explanationAr:
          'ظروف التكرار (usually, always, often) تأتي في الإنجليزية بين الفاعل والفعل الأساسي (I usually drink) وليس في بداية الجملة كالعربية.',
        hintAr: 'ضع usually بعد I مباشرة.',
        hintEn: 'Place frequency adverbs ("usually", "always") between the subject "I" and main verb "drink".',
        difficulty: 'elementary',
        skillTag: 'adverb-placement',
      },
      {
        id: 'qay-2',
        type: 'fill',
        promptAr: 'من ماراثون الـ ١٠٠٠ جملة: أكمل الفعل المناسب للتعبير عن الاعتياد والالتزام:',
        promptEn: 'Fill in the two natural English action verbs:',
        sentenceTemplate: 'I want to ___ my English skills so I can ___ naturally with everyone.',
        wordBank: ['improve', 'communicate', 'sleep', 'forget', 'break'],
        acceptedAnswers: ['improve communicate'],
        correctAnswer: 'improve ... communicate',
        explanationAr:
          'نقول (improve skills) بمعنى تطوير المهارات، و(communicate naturally) بمعنى التواصل بطبيعية.',
        hintEn: 'Use "improve" with skills and "communicate" when talking naturally with people.',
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
        hintEn: 'Follow "want" with "to + base verb" ("want to learn"), and follow "can" with base verb "travel".',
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
        hintEn: 'Break a mega course into focused 50-minute active speaking chunks instead of passive marathon watching.',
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
        hintEn: 'Place frequency adverbs ("usually", "always") between subject and verb, and order your routine chronologically.',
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
        hintEn: 'Place a tissue in front of your mouth: /p/ pushes a crisp burst of air; /b/ vibrates your throat instead.',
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
        hintEn: 'Watch for silent initial "k" right before "n" (e.g., "know", "knife", "knee").',
        difficulty: 'beginner',
        skillTag: 'silent-letters',
      },
      {
        id: 'qph-3',
        type: 'fill',
        promptAr: 'أكمل الجملة باختيار الكلمة المناسبة للتمييز بين /ɪ/ القصيرة و /iː/ الطويلة:',
        promptEn: 'Choose the right minimal-pair words ("live" vs "leave") for each blank:',
        sentenceTemplate: 'I ___ in Alexandria, and tomorrow I will ___ early for my trip.',
        wordBank: ['live', 'leave', 'sleep', 'ship'],
        acceptedAnswers: ['live leave'],
        correctAnswer: 'live ... leave',
        explanationAr:
          'live (يعيش) بكسرة قصيرة خفيفة، بينما leave (يغادر) بمد طويل واضح يشبه الياء الممدودة.',
        hintEn: 'Short /ɪ/ "live" means reside in a city; long /iː/ "leave" means depart on a trip.',
        difficulty: 'elementary',
        skillTag: 'minimal-pairs',
      },
      {
        id: 'qph-4',
        type: 'fix',
        promptAr: 'صحح الكلمة الخاطئة شائعاً في استخدام حرفي الجر مع هذا التركيب الصوتي الشائع:',
        promptEn: 'Fix the verb form right after the preposition "for":',
        incorrectSentence: 'Thank you for listen to my pronunciation carefully.',
        acceptedAnswers: [
          'Thank you for listening to my pronunciation carefully.',
          'Thank you for listening carefully to my pronunciation.',
        ],
        modelCorrection: 'Thank you for listening to my pronunciation carefully.',
        explanationAr:
          'بعد حرف الجر for يأخذ الفعل صيغة الاسم بإضافة ing دائماً: Thank you for listening.',
        hintEn: 'After prepositions like "for", verbs take the "-ing" gerund form: "listening".',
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
        hintEn: 'Acknowledge the other view politely first, then bridge smoothly with "; however,".',
        difficulty: 'elementary',
        skillTag: 'polite-opinion',
      },
      {
        id: 'qbbc-2',
        type: 'fill',
        promptAr: 'أكمل العبارة الطبيعية لخطة قمت بالإعداد لها مسبقاً:',
        promptEn: 'Complete this natural sentence expressing a planned habit and goal:',
        sentenceTemplate: 'I ___ going to practice BBC listening every night because I ___ to reach B1.',
        wordBank: ['am', 'want', 'is', 'will', 'wants'],
        acceptedAnswers: ['am want'],
        correctAnswer: 'am ... want',
        explanationAr:
          'للخطة المسبقة نستخدم (am going to + المصدر)، وبعدها I want to بدون أي فعل مساعد زائد.',
        hintEn: '"I" takes "am" before "going to", and "I want to" takes the base form "want".',
        difficulty: 'beginner',
        skillTag: 'future-plans',
      },
      {
        id: 'qbbc-3',
        type: 'fix',
        promptAr: 'صحح خطأ تكوين الرأي الشائع عند كثير من المتعلمين:',
        promptEn: 'Fix the double opinion phrase, adverb spacing, and intensifier:',
        incorrectSentence: 'In my opinion, I think learning English everyday is much useful.',
        acceptedAnswers: [
          'In my opinion, learning English every day is very useful.',
          'I think learning English every day is very useful.',
          'In my opinion, learning English every day is really useful.',
        ],
        modelCorrection: 'In my opinion, learning English every day is very useful.',
        explanationAr:
          'لا نجمع (In my opinion) مع (I think) معاً في نفس البداية، ونستخدم (every day) منفصلة بمعنى كل يوم، و(very useful) وليس much useful.',
        hintEn: 'Use either "In my opinion" OR "I think" (never both), write two words "every day", and say "very useful".',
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
        hintEn: 'Open with "In my opinion," (without "I think"), support it, and add one balanced contrast with "However,".',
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
        hintEn: 'Open life experiences with no finished timestamp use Present Perfect ("have never visited").',
        difficulty: 'elementary',
        skillTag: 'present-perfect-vs-past',
      },
      {
        id: 'qpp-2',
        type: 'fix',
        promptAr: 'صحح الزمن في هذه الجملة التي تحتوي على وقت منتهٍ محدد (last week):',
        promptEn: 'Fix the tense to match the finished past time phrase ("last week"):',
        incorrectSentence: 'I have finished two new English lessons last week.',
        acceptedAnswers: [
          'I finished two new English lessons last week.',
          'I completed two new English lessons last week.',
        ],
        modelCorrection: 'I finished two new English lessons last week.',
        explanationAr:
          'بمجرد وجود وقت منتهٍ مثل last week أو yesterday نستخدم الماضي البسيط (finished) وليس have finished.',
        hintEn: 'Specific finished time markers like "last week" take Past Simple ("finished"), not Present Perfect.',
        difficulty: 'elementary',
        skillTag: 'past-time-marker',
      },
      {
        id: 'qpp-3',
        type: 'fill',
        promptAr: 'أكمل العبارة الطبيعية لبدء الحديث عن المدة حتى الآن:',
        promptEn: 'Complete this Present Perfect Continuous sentence with its duration preposition:',
        sentenceTemplate: 'I have ___ practicing speaking with my AI tutor ___ three weeks.',
        wordBank: ['been', 'for', 'since', 'being', 'from'],
        acceptedAnswers: ['been for'],
        correctAnswer: 'been ... for',
        explanationAr:
          'للحدث المستمر من الماضي حتى الآن نستخدم (have been + V-ing)، ومع المدة (three weeks) نضع for.',
        hintEn: 'Use "have been + -ing", and pair duration ("three weeks") with "for".',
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
        hintEn: 'Use "I have + V3" for open monthly accomplishments, and switch to Past Simple V2 for "Last week...".',
        difficulty: 'intermediate',
        skillTag: 'b1-storytelling',
      },
    ],
  },

  // =========================================================================
  // 14. WORK & PERCENTAGES — Numbers, Ratios & Metrics in English
  // =========================================================================
  {
    id: 'quiz-work-percentages-numbers',
    titleAr: 'اختبار عملي: النسب المئوية (%)، الكسور العشرية، ونسب المخاطرة',
    titleEn: 'Percentages, Decimals, Ratios & Change Metrics in English',
    descriptionAr:
      'يختبر إتقانك لقراءة وكتابة النسب المئوية الدقيقة (0.25%، 12.5%، -4.2%)، ونقاط الأساس، والتعبير عن الصعود والهبوط في تقارير الشغل.',
    moduleTagAr: 'شغلي والنسب % · التداول والـ AI والـ SLA',
    dayHint: 22,
    relatedResourceIds: ['res-work-percentages-english', 'res-work-numbers-lucy'],
    estMinutes: 10,
    passingScorePct: 70,
    questions: [
      {
        id: 'qwp-1',
        type: 'mcq',
        promptAr: 'كيف تقرأ النسبة 0.25% قراءة إنجليزية صحيحة وواضحة في الشغل؟',
        promptEn: 'How do you read 0.25% correctly in professional English?',
        options: [
          'zero point two five percent',
          'zero twenty-five percent',
          'two five point zero percents',
          'nought and twenty-five percentage',
        ],
        correctIndex: 0,
        explanationAr:
          'بعد الفاصلة العشرية (point) نقرأ كل رقم منفرداً: zero point two five، وكلمة percent لا تُجمع بـ s.',
        hintEn: 'Read decimals digit-by-digit after "point" ("zero point two five"), and never add "-s" to "percent".',
        difficulty: 'beginner',
        skillTag: 'percentages-decimals',
      },
      {
        id: 'qwp-2',
        type: 'mcq',
        promptAr: 'أي جملة تصف انخفاض التراجع (Drawdown) بمقدار ١٫٥ نقطة مئوية بدقة؟',
        promptEn: 'Choose the accurate sentence for a drawdown decrease of 1.5 percentage points:',
        options: [
          'Max drawdown dropped by 1.5% compared to last week.',
          'Max drawdown dropped at 1.5 percents to last week.',
          'Max drawdown fell to down 1.5 percentage.',
          'Max drawdown down 1.5% since than last week.',
        ],
        correctIndex: 0,
        explanationAr:
          'عند التعبير عن مقدار الزيادة أو النقص نستخدم حرف الجر by: dropped by 1.5% (انخفض بمقدار ١٫٥٪).',
        hintEn: 'When expressing the amount of a change, use "dropped by X%".',
        difficulty: 'elementary',
        skillTag: 'percentage-change-prepositions',
      },
      {
        id: 'qwp-3',
        type: 'fix',
        promptAr: 'صحح الخطأ الشائع في جمع كلمة percent وحرف الجر في الجملة التالية:',
        promptEn: 'Fix the plural "-s" on "percent" and the extra preposition before "this month":',
        incorrectSentence: 'Our API uptime reached 99.95 percents on this month.',
        acceptedAnswers: [
          'Our API uptime reached 99.95 percent this month.',
          'Our API uptime reached 99.95% this month.',
          'Our API uptime reached 99.95 percent in this month.',
        ],
        modelCorrection: 'Our API uptime reached 99.95 percent this month.',
        explanationAr:
          'كلمة percent لا تأخذ s الجمع أبداً، ولا نضع on قبل this month.',
        hintEn: '"percent" is never pluralized as "percents", and do not put "on" before "this month".',
        difficulty: 'beginner',
        skillTag: 'percent-grammar',
      },
      {
        id: 'qwp-4',
        type: 'fill',
        promptAr: 'أكمل العبارة الصحيحة لذكر نسبة مخاطرة ١٪ ونسبة عائد إلى مخاطرة ١:٣:',
        promptEn: 'Complete this risk-management statement accurately:',
        sentenceTemplate: 'I risk only 1% per trade ___ target a 1:3 ___ ratio.',
        wordBank: ['and', 'risk-to-reward', 'or', 'slippage', 'to'],
        acceptedAnswers: ['and risk-to-reward'],
        correctAnswer: 'and ... risk-to-reward',
        explanationAr:
          'العبارة القياسية في التداول: I risk 1% per trade and target a 1:3 risk-to-reward ratio.',
        hintEn: 'Join the two actions with "and", and use "risk-to-reward" before "ratio".',
        difficulty: 'elementary',
        skillTag: 'trading-ratios',
      },
      {
        id: 'qwp-5',
        type: 'mcq',
        promptAr: 'ماذا تعني عبارة "Latency decreased by 40%, from 500ms to 300ms"؟',
        promptEn: 'What does "Latency decreased by 40%, from 500ms to 300ms" mean?',
        options: [
          'Response time dropped by 40%, improving from 500 milliseconds to 300 milliseconds',
          'Response time increased by 40% above the allowed SLA limit',
          'The server dropped 40% of packets at the firewall',
          'Frontend error rate jumped to 400%',
        ],
        correctIndex: 0,
        explanationAr:
          'decreased by X% تعني انخفض بمقدار X%، و from ... to توضح القيمة قبل وبعد التحسين.',
        hintEn: '"decreased by" means dropped down, and "from 500ms to 300ms" confirms the lower faster number.',
        difficulty: 'elementary',
        skillTag: 'tech-metrics',
      },
      {
        id: 'qwp-6',
        type: 'interview_prompt',
        promptAr: 'اكتب تقريراً قصيراً من جملتين بالإنجليزية تستخدم فيه نسبتين مئويتين مختلفتين (مثلاً نسبة ربح/تراجع أو نسبة نجاح اختبارات أو وقت تشغيل سيرفر):',
        promptEn: 'Write 2 concise work sentences using at least two real percentage expressions.',
        framework: 'General',
        keyPointsAr: [
          'استخدم نسبة عشرية مثل 2.5% أو 99.9% أو 0.5%',
          'اذكر فعل تغير دقيق مثل increased by / dropped by / reached',
          'تجنب وضع s في كلمة percent',
        ],
        rubricItemsAr: [
          'استخدمت نسبتين مئويتين بشكل سليم نحوياً',
          'جملتَي واضحتان وتصلحان لرسالة شغل أو توثيق فني',
        ],
        modelAnswerEn:
          'Our backtest achieved a 64.5% win rate while keeping max drawdown below 5%. After optimizing the Python API, server latency dropped by 35% and uptime reached 99.9%.',
        modelAnswerAr:
          'حقق اختبارنا التاريخي نسبة ربح 64.5% مع إبقاء أقصى تراجع دون 5%. وبعد تحسين Python API انخفض تأخير السيرفر بنسبة 35% ووصل وقت التشغيل إلى 99.9%.',
        sampleKeywords: ['percent', '%', 'rate', 'by', 'reached'],
        explanationAr:
          'الجمع بين النسبة الدقيقة (99.9%) وفعل التغيير (dropped by 35%) يجعلك تتحدث بلغة المهندسين والمحللين.',
        hintEn: 'Use real metrics ("64.5%", "by 35%", "99.9%") with action verbs ("reached", "dropped by") and singular "percent".',
        difficulty: 'intermediate',
        skillTag: 'work-percentage-writing',
      },
    ],
  },

  // =========================================================================
  // 15. WORK DOMAINS — Trading (XAUUSD), AI/LLMs, Programming & Networking
  // =========================================================================
  {
    id: 'quiz-work-domains-terminology',
    titleAr: 'اختبار شغلي التخصصي: التداول، الذكاء الاصطناعي، البرمجة، والشبكات',
    titleEn: 'Domain English: Trading, AI/LLMs, Coding & Networking',
    descriptionAr:
      'يغطي أهم المصطلحات العملية في عمل حسام اليومي: XAUUSD و SMC والـ Backtesting والـ Prompts والتوكنز و FastAPI/React و Docker/Nginx/Cloudflare.',
    moduleTagAr: 'شغلي اليومي · 4 مجالات عملية',
    dayHint: 25,
    relatedResourceIds: [
      'res-work-trading-english',
      'res-work-ai-tech-english',
      'res-work-dev-networking-english',
      'res-work-networking-terms',
    ],
    estMinutes: 12,
    passingScorePct: 70,
    questions: [
      {
        id: 'qwd-1',
        type: 'mcq',
        promptAr: 'في تداول الذهب XAUUSD، ماذا يعني مصطلح "Liquidity Sweep"؟',
        promptEn: 'In XAUUSD trading, what does "Liquidity Sweep" refer to?',
        options: [
          'A false breakout above/below a swing point to trigger stop losses before reversing',
          'Closing the gold market on Friday with zero spread',
          'Converting USD into EUR through the central bank',
          'Raising account leverage to maximum during CPI news',
        ],
        correctIndex: 0,
        explanationAr:
          'Liquidity sweep يعني سحب السيولة المتجمعة خلف القمم/القيعان (أوامر الوقف) ثم الانطلاق في الاتجاه الحقيقي.',
        hintEn: 'Smart Money grabs clustered Stop-Loss orders beyond a key high/low before moving the real direction.',
        difficulty: 'elementary',
        skillTag: 'trading-smc',
      },
      {
        id: 'qwd-2',
        type: 'mcq',
        promptAr: 'في أنظمة الذكاء الاصطناعي، ماذا تعني كلمة "Hallucination"؟',
        promptEn: 'What does "Hallucination" mean when working with an LLM?',
        options: [
          'The model invents a confident-sounding fact, API, or output that is actually false',
          'Increasing GPU inference speed automatically by 100%',
          'Compressing static files before uploading them to PostgreSQL',
          'Passing all automated unit tests with zero warnings',
        ],
        correctIndex: 0,
        explanationAr:
          'Model hallucination معناها أن النموذج يؤلف حقيقة أو اسم دالة غير موجود بثقة ظاهرية، لذا نقللها بـ RAG وخفض الـ Temperature.',
        hintEn: 'It describes fabricated or factually inaccurate responses written fluently by an LLM.',
        difficulty: 'elementary',
        skillTag: 'ai-llm-terms',
      },
      {
        id: 'qwd-3',
        type: 'mcq',
        promptAr: 'عند ظهور رمز الحالة HTTP 502 Bad Gateway خلف Nginx، ما السبب الأكثر احتمالاً؟',
        promptEn: 'When Nginx returns 502 Bad Gateway, what usually happened?',
        options: [
          'The reverse proxy received an invalid response or no reply from the upstream backend/Docker service',
          'The browser password typed by the user was too short',
          'The local laptop SSD ran out of space for PNG screenshots',
          'Arabic RTL direction was enabled inside the HTML document',
        ],
        correctIndex: 0,
        explanationAr:
          'HTTP 502 يعني أن البروكسي العكسي (مثل Nginx أو Cloudflare) وصل لكن الخادم الخلفي (FastAPI/Docker) متوقف أو رد برد غير صالح.',
        hintEn: 'A 502 status points to an upstream gateway failure between Nginx/Cloudflare and your backend app.',
        difficulty: 'elementary',
        skillTag: 'networking-http',
      },
      {
        id: 'qwd-4',
        type: 'fill',
        promptAr: 'أكمل القاعدة الأمنية في برمجة Supabase و FastAPI:',
        promptEn: 'Complete this security best-practice rule for Supabase and FastAPI:',
        sentenceTemplate: 'Always enable Row-Level ___ on user tables and store API keys in ___ variables.',
        wordBank: ['Security', 'environment', 'Latency', 'Slippage', 'packet'],
        acceptedAnswers: ['Security environment'],
        correctAnswer: 'Security ... environment',
        explanationAr:
          'المصطلحان الأساسيان: Row-Level Security (RLS) و environment variables (.env).',
        hintEn: 'RLS stands for "Row-Level Security", and secrets belong in "environment" variables.',
        difficulty: 'elementary',
        skillTag: 'programming-security',
      },
      {
        id: 'qwd-5',
        type: 'fix',
        promptAr: 'صحح الكلمة التقنية غير الدقيقة في وصف اختبار الاستراتيجية:',
        promptEn: 'Fix the article + gerund phrasing ("a backtesting") in this trading sentence:',
        incorrectSentence: 'Before live trading, we run a backtesting on historical XAUUSD data to prevent overfitting.',
        acceptedAnswers: [
          'Before live trading, we run a backtest on historical XAUUSD data to prevent overfitting.',
          'Before live trading, we run backtesting on historical XAUUSD data to prevent overfitting.',
        ],
        modelCorrection:
          'Before live trading, we run a backtest on historical XAUUSD data to prevent overfitting.',
        explanationAr:
          'نقول run a backtest (اسم مفرد مع أداة a) أو run backtesting (بدون a).',
        hintEn: 'Use either "run a backtest" (singular noun) or "run backtesting" (uncountable noun without "a").',
        difficulty: 'intermediate',
        skillTag: 'trading-quant-grammar',
      },
      {
        id: 'qwd-6',
        type: 'interview_prompt',
        promptAr: 'اشرح في ٢–٣ جمل بالإنجليزية أحد مشاريعك أو روتين شغلك (في التداول، الـ AI، البرمجة، أو السيرفرات) باستخدام مصطلحات إنجليزية حقيقية:',
        promptEn: 'Describe one part of your real work workflow in 2-3 clear English sentences.',
        framework: 'General',
        keyPointsAr: [
          'اذكر المجال بوضوح (Trading / AI / FastAPI / React / Docker / Cloudflare)',
          'استخدم نسبة مئوية أو مقياس أداء واحد على الأقل',
          'اكتب جملاً قصيرة وواضحة بدون حشو',
        ],
        rubricItemsAr: [
          'تضمنت الإجابة مصطلحين تقنيين أو تداوليين صحيحين على الأقل',
          'الزمن والصياغة الإنجليزية واضحة وقابلة للنطق المباشر',
        ],
        modelAnswerEn:
          'I build full-stack web apps with React, TypeScript, and Python FastAPI, deployed on a Linux VPS behind Nginx and Cloudflare with 99.9% uptime. I also backtest XAUUSD strategies while keeping risk per trade at 1%.',
        modelAnswerAr:
          'أبني تطبيقات ويب متكاملة بـ React و TypeScript و Python FastAPI، منشورة على خادم Linux VPS خلف Nginx و Cloudflare بوقت تشغيل 99.9%. كما أختبر استراتيجيات الذهب XAUUSD مع حصر المخاطرة في 1% لكل صفقة.',
        sampleKeywords: ['python', 'api', 'react', 'docker', 'vps', 'xauusd', 'risk', 'uptime', '%'],
        explanationAr:
          'هذه الفقرة تمنحك جاهزية فورية لتقديم نفسك وشغلك لأي عميل أو مقابلة تقنية أو شريك عمل.',
        hintEn: 'Name your real stack or domain (FastAPI, Docker, Nginx, XAUUSD), include one metric/percentage, and use clean Present/Past verbs.',
        difficulty: 'intermediate',
        skillTag: 'work-portfolio-summary',
      },
    ],
  },
];

export interface PeriodicCheckpointQuiz extends Quiz {
  checkpointNumber: 1 | 2 | 3 | 4;
  afterLessonOrder: 3 | 6 | 9 | 12;
  coveredLessonOrders: number[];
  coveredLessonIds: string[];
  cefrLevel: CefrLevel;
  spiralFocusEn: string[];
  spiralFocusAr: string[];
}

export interface CapstoneRubricCriterion {
  id: string;
  criterionEn: string;
  criterionAr: string;
  weightPct: number;
}

export interface CapstoneLevelExam {
  id: string;
  levelGroup: 'A0' | 'A1' | 'A2-B1';
  levelLabel: 'A0' | 'A1' | 'A2/B1';
  titleEn: string;
  titleAr: string;
  descriptionAr: string;
  coveredLessonOrders: number[];
  coveredLessonIds: string[];
  estMinutes: number;
  passingScorePct: 75;
  listeningComprehension: {
    titleEn: string;
    titleAr: string;
    speakerAccent: 'en-US' | 'en-GB';
    playbackNoteEn: string;
    audioScriptEn: string;
    weightPct: number;
    questions: McqQuestion[];
  };
  readingComprehension: {
    titleEn: string;
    titleAr: string;
    passageTitleEn: string;
    passageEn: string;
    wordCount: number;
    weightPct: number;
    questions: McqQuestion[];
  };
  oralDiscussionRubric: {
    titleEn: string;
    titleAr: string;
    promptEn: string;
    promptAr: string;
    targetDurationSec: number;
    minTurnsRequired: number;
    weightPct: number;
    followUpProbesEn: string[];
    rubricCriteria: CapstoneRubricCriterion[];
    modelResponseEn: string;
    passingRubricScorePct: 75;
  };
  cumulativeWrittenExam: {
    titleEn: string;
    titleAr: string;
    instructionsEn: string;
    weightPct: number;
    questions: QuizQuestion[];
  };
}

/**
 * 4 Cumulative Periodic Spiral Checkpoints unlocked after Lessons 3, 6, 9, and 12.
 * Each checkpoint revisits earlier material alongside the newest lessons (100% English prompts + hints).
 */
export const PERIODIC_CHECKPOINT_QUIZZES: PeriodicCheckpointQuiz[] = [
  {
    id: 'checkpoint-lessons-1-3',
    checkpointNumber: 1,
    afterLessonOrder: 3,
    coveredLessonOrders: [1, 2, 3],
    coveredLessonIds: [
      'lesson-1-alphabet-greetings',
      'lesson-2-numbers-polite',
      'lesson-3-pronouns-to-be',
    ],
    cefrLevel: 'A0',
    titleAr: 'نقطة التحقق التراكمية ١ (بعد الدرس ٣) — التأسيس من الصفر وبناء الجملة',
    titleEn: 'Periodic Checkpoint 1 (Lessons 1–3): Sounds, Politeness & Verb to Be',
    descriptionAr:
      'اختبار تراكمي بعد إتمام الدروس ١–٣ يدمج الحروف والأرقام والألوان واللطف مع ضمائر الفاعل وفعل الكينونة.',
    moduleTagAr: 'نقطة تحقق ١ · الدروس ١–٣',
    dayHint: 3,
    estMinutes: 12,
    passingScorePct: 75,
    spiralFocusEn: [
      '5 vowels + /p/ vs /b/ aspiration',
      'Numbers 1-20 & color-before-noun order',
      'Subject pronouns + am / is / are agreement',
    ],
    spiralFocusAr: [
      'الحروف المتحركة ونطق P مقابل B',
      'الأرقام ١–٢٠ وتقديم اللون قبل الاسم',
      'ضمائر الفاعل مع am / is / are',
    ],
    questions: [
      {
        id: 'cp1-1',
        type: 'mcq',
        promptAr: 'أي جملة تقدم فيها نفسك بأسلوب إنجليزي سليم ١٠٠٪؟',
        promptEn: 'Choose the complete, error-free English self-introduction:',
        options: [
          'Good morning! My name is Hossam, and I am ready.',
          'Good morning! My name Hossam, and I ready.',
          'Good morning! I is Hossam, and my name are ready.',
          'Morning! Me name Hossam.',
        ],
        correctIndex: 0,
        explanationAr:
          'الجملة الأولى كاملة الأركان لأنها تحتوي فعل الكينونة is بعد My name و am بعد I.',
        hintEn: 'Every English clause needs a verb: look for both "is" after "my name" and "am" after "I".',
        difficulty: 'beginner',
        skillTag: 'cp1-be-intro',
      },
      {
        id: 'cp1-2',
        type: 'mcq',
        promptAr: 'أي عبارة تطلب بها دفترين أزرقين وأنت تبدأ بلباقة؟',
        promptEn: 'Select the polite request with the right number and color word order:',
        options: [
          'Excuse me, two blue notebooks, please.',
          'Sorry, notebooks blue two.',
          'Excuse me, blue two notebook, please.',
          'Give me two notebooks blue.',
        ],
        correctIndex: 0,
        explanationAr:
          'نبدأ بـ Excuse me للاستئذان، ونرتب الرقم ثم اللون ثم الاسم الجمع (two blue notebooks) مع please.',
        hintEn: 'Put "Excuse me" first, then Number -> Color -> Plural Noun, and end with "please".',
        difficulty: 'beginner',
        skillTag: 'cp1-adjective-order',
      },
      {
        id: 'cp1-3',
        type: 'mcq',
        promptAr: 'ما الفرق الصوتي الدقيق بين /p/ في "pen" و /b/ في "book"؟',
        promptEn: 'How does initial /p/ in "pen" differ from /b/ in "book"?',
        options: [
          '/p/ releases a clear puff of air with zero throat vibration.',
          '/p/ and /b/ are identical sounds in English.',
          '/p/ vibrates your throat more strongly than /b/.',
          '/p/ is silent at the beginning of words.',
        ],
        correctIndex: 0,
        explanationAr:
          'حرف P يخرج بدفعة هواء قوية بدون اهتزاز الحبال الصوتية، بعكس B المجهور.',
        hintEn: 'Hold a thin paper in front of your mouth: aspirated /p/ pushes air; voiced /b/ vibrates your throat.',
        difficulty: 'beginner',
        skillTag: 'cp1-phonetics-pb',
      },
      {
        id: 'cp1-4',
        type: 'fill',
        promptAr: 'أكمل هذه الجملة التراكمية باستخدام الضمير وفعل الكينونة المناسبين:',
        promptEn: 'Complete the sentence with the matching forms of "to be":',
        sentenceTemplate: 'She ___ my sister, and they ___ from Cairo.',
        wordBank: ['is', 'are', 'am', 'be', 'not'],
        acceptedAnswers: ['is are'],
        correctAnswer: 'is ... are',
        explanationAr:
          'المفرد المؤنث She يأخذ is، والجمع they يأخذ are.',
        hintEn: '"She" pairs with singular "is"; plural "they" pairs with "are".',
        difficulty: 'beginner',
        skillTag: 'cp1-pronouns-be',
      },
      {
        id: 'cp1-5',
        type: 'fix',
        promptAr: 'صحح الخطأين في هذه الجملة التي تجمع الأرقام والألوان وفعل الكينونة:',
        promptEn: 'Fix the number spelling and "to be" error in this sentence:',
        incorrectSentence: 'We is fiveteen students with pens blue.',
        acceptedAnswers: [
          'We are fifteen students with blue pens.',
          'We are 15 students with blue pens.',
        ],
        modelCorrection: 'We are fifteen students with blue pens.',
        explanationAr:
          'We تأخذ are، والرقم ١٥ يُكتب fifteen، واللون يسبق الاسم (blue pens).',
        hintEn: 'Change "is" to "are", spell 15 as "fifteen", and put "blue" before "pens".',
        difficulty: 'beginner',
        skillTag: 'cp1-mixed-fix',
      },
      {
        id: 'cp1-6',
        type: 'interview_prompt',
        promptAr: 'مهمة شفهية وكتابية (الدروس ١–٣): قدّم نفسك وصديقك في ٣ جمل مترابطة تشمل تحية ولوناً أو رقماً:',
        promptEn: 'Greet your teacher, introduce yourself and a friend using am/is/are, and include one number or color.',
        framework: 'General',
        keyPointsAr: [
          'تحية لبقة مع My name is أو I am',
          'جملة عن صديق باستخدام He is أو She is',
          'رقم أو لون قبل الاسم بشكل صحيح',
        ],
        rubricItemsAr: [
          'استخدمتُ am و is و are في مواضعها الدقيقة',
          'وضعتُ اللون أو الرقم قبل الاسم',
        ],
        modelAnswerEn:
          'Good morning! My name is Hossam, and I am ready to learn. My friend is Ali, and he has three blue notebooks. We are excited to practice!',
        modelAnswerAr:
          'صباح الخير! اسمي حسام وأنا مستعد للتعلم. صديقي هو علي ولديه ثلاثة دفاتر زرقاء. نحن متحمسون للتدرب!',
        sampleKeywords: ['my name is', 'is', 'we are', 'three', 'blue'],
        explanationAr:
          'جمع التحية والضمائر واللطف والأرقام في ٣ جمل يثبّت أساس A0 بالكامل.',
        hintEn: 'Write 3 sentences: 1) greeting + "My name is...", 2) "He/She is...", 3) "We are..." with a number or color.',
        difficulty: 'beginner',
        skillTag: 'cp1-production',
      },
    ],
  },
  {
    id: 'checkpoint-lessons-1-6',
    checkpointNumber: 2,
    afterLessonOrder: 6,
    coveredLessonOrders: [1, 2, 3, 4, 5, 6],
    coveredLessonIds: [
      'lesson-1-alphabet-greetings',
      'lesson-2-numbers-polite',
      'lesson-3-pronouns-to-be',
      'lesson-4-articles-objects',
      'lesson-5-present-questions',
      'lesson-6-prepositions-rescue',
    ],
    cefrLevel: 'A1',
    titleAr: 'نقطة التحقق التراكمية ٢ (بعد الدرس ٦) — الأدوات، المضارع البسيط، وحروف الجر',
    titleEn: 'Periodic Checkpoint 2 (Lessons 1–6): Articles, Present Simple & Prepositions',
    descriptionAr:
      'اختبار لولبي يجمع الدروس ١–٦: أدوات a/an/the، التفريق بين Do/Does و Are، هرم حروف الجر، مع مراجعة أفعال الكينونة والألوان.',
    moduleTagAr: 'نقطة تحقق ٢ · الدروس ١–٦',
    dayHint: 6,
    estMinutes: 14,
    passingScorePct: 75,
    spiralFocusEn: [
      'Spiral review: Verb to Be & polite adjective order',
      'Sound-based articles (a/an/the) & silent-h "an hour"',
      'Present Simple routines (Do/Does vs Am/Is/Are)',
      'Prepositions pyramid (at/on/in, for/since, good at / interested in)',
    ],
    spiralFocusAr: [
      'مراجعة لولبية لأفعال الكينونة وترتيب الصفات',
      'أدوات النكرة والتعريف حسب الصوت (an hour / a university)',
      'المضارع البسيط والفرق بين Do/Does و Are',
      'هرم حروف الجر والتراكيب الثابتة',
    ],
    questions: [
      {
        id: 'cp2-1',
        type: 'mcq',
        promptAr: 'أي عبارة تستخدم أدوات التنكير والتعريف حسب الصوت الأول بشكل سليم ١٠٠٪؟',
        promptEn: 'Which phrase chooses "a" and "an" accurately by opening sound?',
        options: [
          'an hour of study at a university with a blue pen',
          'a hour of study at an university with a pen blue',
          'an university with an hour and a apple',
          'a orange and an green notebook',
        ],
        correctIndex: 0,
        explanationAr:
          'كلمة hour تبدأ بصوت متحرك (h صامت) فتأخذ an، بينما university تبدأ بصوت الساكن y فتأخذ a، واللون يسبق الاسم (a blue pen).',
        hintEn: 'Trust the SPOKEN opening sound: silent-h "hour" opens with a vowel sound ("an"), while "university" opens with consonant /y/ ("a").',
        difficulty: 'elementary',
        skillTag: 'cp2-articles-spiral',
      },
      {
        id: 'cp2-2',
        type: 'mcq',
        promptAr: 'اختر السؤال الصحيح الذي يجمع سؤال الفعل (Do/Does) مع سؤال الحالة (Are):',
        promptEn: 'Which question pair distinguishes action verbs from adjectives accurately?',
        options: [
          'Do you study Python every day, and are you ready for a review?',
          'Are you study Python every day, and do you ready for a review?',
          'Does you study Python, and is you ready?',
          'Do you studying Python, and are you have time?',
        ],
        correctIndex: 0,
        explanationAr:
          'مع فعل الحركة study نسأل بـ Do you، ومع الصفة ready نسأل بـ Are you.',
        hintEn: 'Use "Do you" + base action verb ("study"), and "Are you" + adjective ("ready").',
        difficulty: 'elementary',
        skillTag: 'cp2-do-vs-are',
      },
      {
        id: 'cp2-3',
        type: 'mcq',
        promptAr: 'أي جملة تستخدم حروف الجر الثابتة وهرم الوقت بدقة تامة؟',
        promptEn: 'Choose the sentence with zero preposition mistakes:',
        options: [
          'I am good at coding, interested in AI, and study at 8 AM on Monday.',
          'I am good in coding, interested on AI, and study on 8 AM in Monday.',
          'I am good at coding in the morning since two years.',
          'They is interested in English at Monday in home.',
        ],
        correctIndex: 0,
        explanationAr:
          'التركيبات الصحيحة هي: good at و interested in، ومع الساعة at 8 AM، ومع اليوم on Monday.',
        hintEn: 'Lock in: "good AT", "interested IN", "AT" for clock times, and "ON" for weekdays.',
        difficulty: 'elementary',
        skillTag: 'cp2-prepositions',
      },
      {
        id: 'cp2-4',
        type: 'fill',
        promptAr: 'أكمل هذه الجملة التراكمية باستخدام حرف الجر الصحيح للمدة وظرف التكرار:',
        promptEn: 'Complete the sentence with the right duration preposition and frequency adverb:',
        sentenceTemplate: 'I ___ practice English ___ an hour in the morning.',
        wordBank: ['usually', 'for', 'since', 'are', 'an'],
        acceptedAnswers: ['usually for'],
        correctAnswer: 'usually ... for',
        explanationAr:
          'ظرف التكرار usually يسبق الفعل (I usually practice)، ولمدة الساعة نستخدم for (for an hour).',
        hintEn: 'Place "usually" between "I" and "practice", and use "for" before a length of time ("an hour").',
        difficulty: 'elementary',
        skillTag: 'cp2-adverb-for',
      },
      {
        id: 'cp2-5',
        type: 'fix',
        promptAr: 'صحح الأخطاء الثلاثة في هذه الجملة المجمعة من الدروس ١–٦:',
        promptEn: 'Fix the verb agreement, preposition, and "for/since" mistakes in this sentence:',
        incorrectSentence: 'Are she work here since three years, and is she good in math?',
        acceptedAnswers: [
          'Does she work here, has she been here for three years, and is she good at math?',
          'Does she work here for three years, and is she good at math?',
          'Has she worked here for three years, and is she good at math?',
        ],
        modelCorrection: 'Does she work here for three years, and is she good at math?',
        explanationAr:
          'مع فعل العمل work نسأل بـ Does she work (لا Are she work)، ومع المدة المحسوبة نستخدم for three years، ومع المهارة good at.',
        hintEn: 'Replace "Are" before action verb "work" with "Does", use "for" with "three years", and say "good at".',
        difficulty: 'intermediate',
        skillTag: 'cp2-cumulative-fix',
      },
      {
        id: 'cp2-6',
        type: 'interview_prompt',
        promptAr: 'مهمة تراكمية (الدروس ١–٦): عرّف بنفسك، اذكر مهارة تجيدها واهتماماً لك، وحدد موعد دراستك المعتاد بـ at و on و in:',
        promptEn: 'Introduce yourself, state one strength ("good at") and interest ("interested in"), and explain when you usually study.',
        framework: 'General',
        keyPointsAr: [
          'جملة تقديم بـ I am أو My name is',
          'استخدام good at و interested in بدقة',
          'ذكر روتين بـ usually وحروف جر الوقت at / on / in',
        ],
        rubricItemsAr: [
          'لم أستخدم good in أو interested on',
          'ضبطتُ أداة النكرة a / an قبل الأسماء المفردة',
        ],
        modelAnswerEn:
          'Hello! My name is Hossam, and I am a software developer from Egypt. I am good at Python and interested in AI. I usually study English for an hour at eight o’clock in the evening, especially on Mondays.',
        modelAnswerAr:
          'مرحباً! اسمي حسام وأنا مطور برمجيات من مصر. أنا ماهر في بايثون ومهتم بالذكاء الاصطناعي. عادةً أدرس الإنجليزية لمدة ساعة الساعة الثامنة مساءً، وخاصة أيام الاثنين.',
        sampleKeywords: ['my name is', 'good at', 'interested in', 'usually', 'for an hour'],
        explanationAr:
          'قدرتك على دمج التعريف والمهارة والروتين وحروف الجر بلا أخطاء تنقلك بقوة لمرحلة A1-A2.',
        hintEn: 'Include "My name is...", "good at...", "interested in...", "usually...", and accurate at/on/in time phrases.',
        difficulty: 'elementary',
        skillTag: 'cp2-production',
      },
    ],
  },
  {
    id: 'checkpoint-lessons-1-9',
    checkpointNumber: 3,
    afterLessonOrder: 9,
    coveredLessonOrders: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    coveredLessonIds: [
      'lesson-1-alphabet-greetings',
      'lesson-2-numbers-polite',
      'lesson-3-pronouns-to-be',
      'lesson-4-articles-objects',
      'lesson-5-present-questions',
      'lesson-6-prepositions-rescue',
      'lesson-7-listening-family-city',
      'lesson-8-past-simple',
      'lesson-9-daily-errands',
    ],
    cefrLevel: 'A2',
    titleAr: 'نقطة التحقق التراكمية ٣ (بعد الدرس ٩) — الوصف، الماضي البسيط، والمشاوير المهذبة',
    titleEn: 'Periodic Checkpoint 3 (Lessons 1–9): Past Stories, City Life & Polite Errands',
    descriptionAr:
      'تقييم لولبي شامل بعد الدرس ٩ يجمع There is/are، والماضي البسيط مع الأفعال الشاذة، والأسئلة المهذبة غير المباشرة، مع استرجاع حروف الجر والأدوات.',
    moduleTagAr: 'نقطة تحقق ٣ · الدروس ١–٩',
    dayHint: 14,
    estMinutes: 15,
    passingScorePct: 75,
    spiralFocusEn: [
      'There is / There are vs false "In my city have..."',
      'Past Simple irregular verbs & didn’t + V1 reset',
      'Indirect polite questions ("Could you tell me where ... is?")',
      'Spiral review: a/an, at/on/in, Do/Does vs Are',
    ],
    spiralFocusAr: [
      'There is / There are بدل have الخاطئة',
      'الماضي البسيط والأفعال الشاذة والمصدر بعد didn’t',
      'ترتيب السؤال المهذب غير المباشر',
      'استرجاع الأدوات وحروف الجر والأسئلة',
    ],
    questions: [
      {
        id: 'cp3-1',
        type: 'mcq',
        promptAr: 'أي جملة تصف حيّك السكني والذهاب إلى مقهى أمس بدون أي خطأ؟',
        promptEn: 'Choose the sentence that combines place existence and Past Simple accurately:',
        options: [
          'There are two cafés in my neighborhood, and yesterday I went there with a friend.',
          'In my neighborhood have two cafés, and yesterday I was go there.',
          'There is two cafés in my neighborhood, and yesterday I didn’t went.',
          'My neighborhood are two cafés, and I goed yesterday.',
        ],
        correctIndex: 0,
        explanationAr:
          'الجمع two cafés يأخذ There are، والماضي الشاذ من go هو went.',
        hintEn: 'Use "There are" for plural cafés and irregular V2 "went" for "yesterday".',
        difficulty: 'elementary',
        skillTag: 'cp3-there-past',
      },
      {
        id: 'cp3-2',
        type: 'mcq',
        promptAr: 'اختر الجملة التي تستخدم السؤال المهذب غير المباشر وصيغة الطلب الصحيحة:',
        promptEn: 'Which café request and indirect question uses natural English order?',
        options: [
          'Could I have a tea, please? Also, could you tell me where the exit is?',
          'Give me a tea, please! Tell me where is the exit?',
          'Could I having a tea, and how many is it?',
          'I would like tea, and do you know where are the restroom?',
        ],
        correctIndex: 0,
        explanationAr:
          'نطلب بلطف بـ Could I have... please?، وفي السؤال غير المباشر نضع is بعد الفاعل في النهاية (where the exit is).',
        hintEn: 'Use "Could I have..., please?" and place "is" at the end of "could you tell me where the exit is?".',
        difficulty: 'elementary',
        skillTag: 'cp3-polite-indirect',
      },
      {
        id: 'cp3-3',
        type: 'mcq',
        promptAr: 'متى تُنطق نهاية الماضي -ed كمقطع إضافي /ɪd/؟',
        promptEn: 'In which Past Simple verb is "-ed" pronounced as an extra /ɪd/ syllable?',
        options: ['decided', 'worked', 'checked', 'practiced'],
        correctIndex: 0,
        explanationAr:
          'ننطق المقطع الإضافي /ɪd/ فقط إذا انتهى أصل الفعل بصوت /t/ أو /d/ مثل decide -> decided؛ أما worked و checked و practiced فتُلفظ /t/ خفيفة.',
        hintEn: 'Check the final consonant sound of the base verb: only verbs ending in /t/ or /d/ add /ɪd/.',
        difficulty: 'elementary',
        skillTag: 'cp3-ed-pronunciation',
      },
      {
        id: 'cp3-4',
        type: 'fill',
        promptAr: 'أكمل الحوار التراكمي بالماضي البسيط وحرف الجر والسعر:',
        promptEn: 'Complete the past-errand sentence with base verb and price question word:',
        sentenceTemplate: 'Yesterday I did not ___ the blue jacket because I did not ask how ___ it cost.',
        wordBank: ['buy', 'much', 'bought', 'many', 'at'],
        acceptedAnswers: ['buy much'],
        correctAnswer: 'buy ... much',
        explanationAr:
          'بعد did not يعود الفعل للمصدر (buy لا bought)، وللسعر نستخدم how much.',
        hintEn: '"did not" requires base verb "buy", and prices always take "how much".',
        difficulty: 'elementary',
        skillTag: 'cp3-past-price',
      },
      {
        id: 'cp3-5',
        type: 'fix',
        promptAr: 'صحح الأخطاء الثلاثة في هذه الجملة من دروس ١–٩:',
        promptEn: 'Fix the existence phrase, Past Simple verb, and indirect question order:',
        incorrectSentence: 'In my city have an old library, so yesterday I didn’t stayed home and asked where is it.',
        acceptedAnswers: [
          'There is an old library in my city, so yesterday I didn’t stay home and asked where it is.',
          'My city has an old library, so yesterday I didn’t stay home and asked where it is.',
        ],
        modelCorrection:
          'There is an old library in my city, so yesterday I didn’t stay home and asked where it is.',
        explanationAr:
          'نبدأ بـ There is an old library، وبعد didn’t يعود الفعل للمصدر stay، وفي السؤال غير المباشر نضع is في الآخر (where it is).',
        hintEn: 'Replace "In my city have" with "There is", change "didn’t stayed" to "didn’t stay", and put "is" after "it".',
        difficulty: 'intermediate',
        skillTag: 'cp3-cumulative-fix',
      },
      {
        id: 'cp3-6',
        type: 'interview_prompt',
        promptAr: 'مهمة تراكمية (الدروس ١–٩): احكِ في ٣–٤ جمل عن مشوار قمت به أمس إلى مقهى أو متجر في حيك:',
        promptEn: 'Describe an errand you ran yesterday in your neighborhood using "There is/are", Past Simple, and one polite question.',
        framework: 'General',
        keyPointsAr: [
          'وصف مكان في الحي بـ There is / There are',
          'فعلان بالماضي البسيط (أو صيغة didn’t + مصدر)',
          'طلب مهذب أو سؤال غير مباشر',
        ],
        rubricItemsAr: [
          'تجنبتُ In my city have و didn’t + V2',
          'ضبطتُ حروف الجر in / on / at',
        ],
        modelAnswerEn:
          'There is a quiet café near my neighborhood, so yesterday I went there at five o’clock. I ordered a medium coffee and asked politely, "Could you tell me what the Wi-Fi password is?" I didn’t stay too late because I practiced English at home.',
        modelAnswerAr:
          'يوجد مقهى هادئ قرب حيي، لذا ذهبتُ إليه أمس الساعة الخامسة. طلبت قهوة متوسطة وسألت بأدب عن كلمة سر الواي فاي. لم أبقَ متأخراً لأنني تدربت على الإنجليزية في البيت.',
        sampleKeywords: ['there is', 'yesterday', 'went', 'could you tell me', 'didn’t'],
        explanationAr:
          'دمج الوصف المكاني مع القصة الماضية والطلب اللطيف يؤهلك تماماً لمستوى A2.',
        hintEn: 'Include "There is/are...", at least two Past Simple verbs, "didn’t + base verb", and one polite question.',
        difficulty: 'elementary',
        skillTag: 'cp3-production',
      },
    ],
  },
  {
    id: 'checkpoint-lessons-1-12',
    checkpointNumber: 4,
    afterLessonOrder: 12,
    coveredLessonOrders: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    coveredLessonIds: [
      'lesson-1-alphabet-greetings',
      'lesson-2-numbers-polite',
      'lesson-3-pronouns-to-be',
      'lesson-4-articles-objects',
      'lesson-5-present-questions',
      'lesson-6-prepositions-rescue',
      'lesson-7-listening-family-city',
      'lesson-8-past-simple',
      'lesson-9-daily-errands',
      'lesson-10-future-plans',
      'lesson-11-opinions-connectors',
      'lesson-12-present-perfect-fluency',
    ],
    cefrLevel: 'B1',
    titleAr: 'نقطة التحقق التراكمية ٤ (بعد الدرس ١٢) — مراجعة المنهج الكامل حتى طلاقة B1',
    titleEn: 'Periodic Checkpoint 4 (Lessons 1–12): Full Curriculum Spiral Review (A0–B1)',
    descriptionAr:
      'الاختبار التراكمي النهائي بعد الدرس ١٢: يربط المستقبل (will vs going to)، الرأي وأدوات الربط، والمضارع التام مقابل الماضي البسيط مع أساسيات الدروس ١–٩.',
    moduleTagAr: 'نقطة تحقق ٤ · الدروس ١–١٢',
    dayHint: 26,
    estMinutes: 16,
    passingScorePct: 75,
    spiralFocusEn: [
      'Future distinction (going to vs will) + look forward to + V-ing',
      'B1 Connectors (Although / However / Because — single bridge rule)',
      'Present Perfect (have/has + V3) vs Past Simple finished timestamps',
      'Spiral review: prepositions, articles, polite questions, collocations',
    ],
    spiralFocusAr: [
      'المستقبل المخطط واللحظي و look forward to + V-ing',
      'الروابط المنطقية بدون جمع although و but',
      'المضارع التام مقابل الماضي البسيط و make progress',
      'مراجعة لولبية لحروف الجر والأدوات والأسئلة المهذبة',
    ],
    questions: [
      {
        id: 'cp4-1',
        type: 'mcq',
        promptAr: 'أي جملة تفرّق بدقة بين الخطة المسبقة والقرار اللحظي وتتبع look forward to بشكل صحيح؟',
        promptEn: 'Select the sentence with 100% accurate future forms and gerund usage:',
        options: [
          'Next week I am going to deploy the update, and right now I will check the logs — looking forward to hearing your feedback!',
          'Next week I will going to deploy the update, and I look forward to hear from you.',
          'Tomorrow I am going to check it yesterday, and I will studying later.',
          'Right now I going to fix it, and I am looking forward to test.',
        ],
        correctIndex: 0,
        explanationAr:
          'الخطة المسبقة (Next week) تأخذ am going to + المصدر، والقرار اللحظي (right now) يأخذ will + المصدر، وبعد look forward to يأتي الفعل + ing (hearing).',
        hintEn: 'Planned next week -> "am going to"; right now -> "will"; "looking forward to" -> "-ing".',
        difficulty: 'intermediate',
        skillTag: 'cp4-future-gerund',
      },
      {
        id: 'cp4-2',
        type: 'mcq',
        promptAr: 'أي جملة B1 تربط التناقض بدون تكرار أداتي ربط في نفس الجملة؟',
        promptEn: 'Choose the B1 opinion sentence with clean contrast grammar:',
        options: [
          'In my opinion, although fast native speech feels challenging, consistent listening makes it clear.',
          'In my opinion, I think although fast speech feels hard, but listening helps.',
          'Because I practiced every day, so my speaking improved fast.',
          'Although the server was slow; however, we didn’t fix it yesterday.',
        ],
        correctIndex: 0,
        explanationAr:
          'لا نجمع In my opinion مع I think، ولا نجمع although مع but، ولا because مع so.',
        hintEn: 'Never pair "Although... but", "Because... so", or "In my opinion, I think...".',
        difficulty: 'intermediate',
        skillTag: 'cp4-connectors',
      },
      {
        id: 'cp4-3',
        type: 'mcq',
        promptAr: 'أي جملة تجمع المضارع التام للإنجاز المفتوح مع الماضي البسيط للتوقيت المحدد بدقة؟',
        promptEn: 'Which sentence pairs Present Perfect and Past Simple accurately?',
        options: [
          'I have made steady progress this month, and yesterday I finished a full XAUUSD backtest.',
          'I have took steady progress this month, and yesterday I have finished a backtest.',
          'Last week I have practiced English for an hour and made good in it.',
          'I have been practice English since three weeks.',
        ],
        correctIndex: 0,
        explanationAr:
          'الإنجاز حتى الآن يستخدم Present Perfect (have made progress)، ومع وجود yesterday نتحول للماضي البسيط (finished).',
        hintEn: 'Use "have made progress" for open monthly achievements, and Past Simple ("finished") with "yesterday".',
        difficulty: 'intermediate',
        skillTag: 'cp4-perfect-vs-past',
      },
      {
        id: 'cp4-4',
        type: 'fill',
        promptAr: 'أكمل العبارة التراكمية التي تجمع المضارع التام المستمر وحرف جر المدة:',
        promptEn: 'Complete the sentence with the right Present Perfect Continuous words:',
        sentenceTemplate: 'I have ___ building FastAPI services ___ three years, and I am proud of my progress.',
        wordBank: ['been', 'for', 'since', 'being', 'at'],
        acceptedAnswers: ['been for'],
        correctAnswer: 'been ... for',
        explanationAr:
          'صيغة المضارع التام المستمر: have been + V-ing، ومع المدة المحسوبة three years نستخدم for.',
        hintEn: 'Use "been" after "have" before "-ing", and pair duration ("three years") with "for".',
        difficulty: 'intermediate',
        skillTag: 'cp4-perfect-continuous',
      },
      {
        id: 'cp4-5',
        type: 'fix',
        promptAr: 'صحح الأخطاء الأربعة الشائعة في هذه الفقرة المجمعة (الروابط + الأزمنة + القوالب):',
        promptEn: 'Fix the connector, tense, and collocation errors in this sentence:',
        incorrectSentence: 'Although I have watched two videos yesterday, but I didn’t took progress yet.',
        acceptedAnswers: [
          'Although I watched two videos yesterday, I haven’t made progress yet.',
          'Although I watched two videos yesterday, I have not made progress yet.',
          'I watched two videos yesterday; however, I haven’t made progress yet.',
        ],
        modelCorrection: 'Although I watched two videos yesterday, I haven’t made progress yet.',
        explanationAr:
          '١) نحذف but بعد Although، ٢) مع yesterday نستخدم watched لا have watched، ٣) يحرز تقدماً هي make progress (V3: made)، ٤) مع yet نستخدم المضارع التام المنفي haven’t made.',
        hintEn: 'Remove "but" after "Although", switch "have watched" to Past Simple "watched" for "yesterday", and use "haven’t made progress yet".',
        difficulty: 'intermediate',
        skillTag: 'cp4-master-fix',
      },
      {
        id: 'cp4-6',
        type: 'interview_prompt',
        promptAr: 'التحدي التراكمي الشامل (الدروس ١–١٢): اكتب فقرة متماسكة من ٤ جمل تربط خبرتك حتى الآن (Present Perfect)، وتفصيلاً محدداً بالماضي، ورأياً بـ In my opinion/However، وخطتك بـ going to:',
        promptEn: 'Write a cohesive 4-sentence B1 summary combining Present Perfect progress, one finished past detail, an opinion with a connector, and a future goal.',
        framework: 'Present-Past-Future',
        keyPointsAr: [
          'جملة مضارع تام (I have made progress / I have learned)',
          'جملة ماضٍ بسيط بوقت محدد (Last week / Yesterday)',
          'رأي مع رابط واحد سليم (In my opinion / However / Although)',
          'خطة مستقبلية بـ am going to',
        ],
        rubricItemsAr: [
          'خالية من أخطاء حروف الجر و will going to و Although... but',
          'استخدمتُ make progress وليس take progress',
        ],
        modelAnswerEn:
          'Over the past month, I have made real progress in speaking English clearly. Yesterday, I practiced a tech roleplay for an hour and didn’t hesitate when answering follow-up questions. In my opinion, daily active recall works best; however, it requires steady discipline. Next week, I am going to start full B2 discussions!',
        modelAnswerAr:
          'خلال الشهر الماضي أحرزتُ تقدماً حقيقياً في التحدث بالإنجليزية بوضوح. أمس تدربتُ على تمثيل مقابلة تقنية لمدة ساعة ولم أتردد عند الإجابة عن أسئلة المتابعة. في رأيي، الاسترجاع النشط اليومي هو الأفضل؛ ومع ذلك يتطلب التزاماً ثابتاً. الأسبوع القادم سأبدأ نقاشات مستوى B2 الكاملة!',
        sampleKeywords: ['have made', 'yesterday', 'in my opinion', 'however', 'going to'],
        explanationAr:
          'هذه الفقرة تثبت انتقالك العملي من الصفر إلى طلاقة B1 المنظمة.',
        hintEn: 'Cover all 4 parts smoothly: 1) "I have made...", 2) "Yesterday I...", 3) "In my opinion...; however,...", 4) "Next week I am going to...".',
        difficulty: 'intermediate',
        skillTag: 'cp4-graduation-production',
      },
    ],
  },
];

/**
 * 3 Comprehensive Level Capstone Exams (A0, A1, A2/B1), passing score >= 75%.
 * Every exam includes 4 explicit sections:
 * 1) Listening Comprehension
 * 2) Reading Passage & Questions
 * 3) AI Oral Discussion Prompt Rubric
 * 4) Cumulative Written Exam
 */
export const CAPSTONE_LEVEL_EXAMS: CapstoneLevelExam[] = [
  // =========================================================================
  // CAPSTONE 1: LEVEL A0 (Lessons 1–4)
  // =========================================================================
  {
    id: 'capstone-a0',
    levelGroup: 'A0',
    levelLabel: 'A0',
    titleEn: 'A0 Foundation Capstone Exam (Lessons 1–4)',
    titleAr: 'الاختبار الشامل لمستوى A0 (الدروس ١–٤): التأسيس من الصفر',
    descriptionAr:
      'يقيّم جاهزيتك الكاملة للانتقال من A0 إلى A1 عبر 4 أقسام: الاستماع، القراءة، التحدث مع المعلم الذكي، والاختبار الكتابي التراكمي (نسبة النجاح 75%).',
    coveredLessonOrders: [1, 2, 3, 4],
    coveredLessonIds: [
      'lesson-1-alphabet-greetings',
      'lesson-2-numbers-polite',
      'lesson-3-pronouns-to-be',
      'lesson-4-articles-objects',
    ],
    estMinutes: 25,
    passingScorePct: 75,
    listeningComprehension: {
      titleEn: 'Section 1: Listening Comprehension (Morning Check-In)',
      titleAr: 'القسم ١: فهم الاستماع (حوار تعارف صباحي)',
      speakerAccent: 'en-US',
      playbackNoteEn: 'Play the audio twice at normal speed (or 0.7x once first), then answer all 3 questions.',
      audioScriptEn:
        'Good morning! My name is Maya, and I am an English teacher from Boston. Today I have fifteen blue pens, an umbrella, and a green notebook on my desk. My brother Omar is here too, and we are ready to start in an hour!',
      weightPct: 25,
      questions: [
        {
          id: 'cap-a0-l1',
          type: 'mcq',
          promptAr: 'ما وظيفة مايا في المقطع المسموع؟',
          promptEn: 'Who is Maya according to the audio script?',
          options: [
            'An English teacher from Boston',
            'A student looking for fifteen books',
            'A café cashier from Cairo',
            'Omar’s neighbor',
          ],
          correctIndex: 0,
          explanationAr:
            'قالت مايا بوضوح: My name is Maya, and I am an English teacher from Boston.',
          hintEn: 'Listen closely to what Maya states right after "My name is Maya, and I am...".',
          difficulty: 'beginner',
          skillTag: 'a0-listening-role',
        },
        {
          id: 'cap-a0-l2',
          type: 'mcq',
          promptAr: 'كم قلماً أزرق على مكتب مايا؟',
          promptEn: 'How many blue pens are on Maya’s desk?',
          options: ['15 (fifteen)', '50 (fifty)', '5 (five)', '14 (fourteen)'],
          correctIndex: 0,
          explanationAr:
            'ذكرت مايا: Today I have fifteen blue pens — لاحظ التشديد على مقطع -teen في ١٥.',
          hintEn: 'Listen carefully for the -TEEN ending rather than -TY.',
          difficulty: 'beginner',
          skillTag: 'a0-listening-numbers',
        },
        {
          id: 'cap-a0-l3',
          type: 'mcq',
          promptAr: 'بعد كم من الوقت سيبدأون؟',
          promptEn: 'When are Maya and Omar ready to start?',
          options: [
            'In an hour',
            'At fifteen o’clock',
            'In three days',
            'At night',
          ],
          correctIndex: 0,
          explanationAr:
            'ختمت المقطع بعبارة: we are ready to start in an hour (خلال ساعة).',
          hintEn: 'Listen to the silent-h time phrase in the final sentence.',
          difficulty: 'beginner',
          skillTag: 'a0-listening-time',
        },
      ],
    },
    readingComprehension: {
      titleEn: 'Section 2: Reading Passage & Comprehension (Hossam’s Study Desk)',
      titleAr: 'القسم ٢: القراءة والفهم (مكتب حسام الدراسي)',
      passageTitleEn: 'A Calm Morning at Hossam’s Desk',
      passageEn:
        'Hello! My name is Hossam, and I am from Egypt. Every morning, I prepare my desk for an hour of English practice. On the table, I have a black laptop, an apple, two blue pens, and three green notebooks. My friend Karim is in the room with me. He is not tired today, and we are excited to learn new sounds like /p/ and /th/.',
      wordCount: 64,
      weightPct: 25,
      questions: [
        {
          id: 'cap-a0-r1',
          type: 'mcq',
          promptAr: 'لماذا جاءت أداة an قبل كلمة hour في النص؟',
          promptEn: 'Why does the passage say "an hour" instead of "a hour"?',
          options: [
            'Because "h" in "hour" is silent, so the word starts with a vowel sound',
            'Because "hour" is a plural noun',
            'Because "hour" is a color adjective',
            'Because "an" is used before every time word',
          ],
          correctIndex: 0,
          explanationAr:
            'حرف h في hour صامت، فتبدأ الكلمة بصوت متحرك وتأخذ دائماً أداة an.',
          hintEn: 'Think about the opening SPOKEN sound of "hour".',
          difficulty: 'beginner',
          skillTag: 'a0-reading-articles',
        },
        {
          id: 'cap-a0-r2',
          type: 'mcq',
          promptAr: 'أي أغراض يملكها حسام على مكتبه وفقاً للنص؟',
          promptEn: 'Which items are on Hossam’s table according to the passage?',
          options: [
            'A black laptop, an apple, two blue pens, and three green notebooks',
            'Fifteen black laptops and one red umbrella',
            'Only a white book and a key',
            'Three apples and two orange pens',
          ],
          correctIndex: 0,
          explanationAr:
            'الفقرة تذكر بدقة: a black laptop, an apple, two blue pens, and three green notebooks.',
          hintEn: 'Match the exact number + color + noun combinations from sentence 3.',
          difficulty: 'beginner',
          skillTag: 'a0-reading-detail',
        },
        {
          id: 'cap-a0-r3',
          type: 'mcq',
          promptAr: 'كيف يصف النص حالة كريم وحسام اليوم؟',
          promptEn: 'How are Hossam and Karim feeling today?',
          options: [
            'Karim is not tired, and they are excited to learn.',
            'Karim is very tired and wants to sleep.',
            'They are angry about the homework.',
            'Karim is not in the room.',
          ],
          correctIndex: 0,
          explanationAr:
            'يقول النص: He is not tired today, and we are excited to learn.',
          hintEn: 'Check the last two sentences describing Karim and "we".',
          difficulty: 'beginner',
          skillTag: 'a0-reading-inference',
        },
      ],
    },
    oralDiscussionRubric: {
      titleEn: 'Section 3: AI Oral Discussion Prompt & Rubric',
      titleAr: 'القسم ٣: اختبار المحادثة الشفهية والتقييم بالذكاء الاصطناعي',
      promptEn:
        'Imagine greeting an English tutor on a video call for the very first time. Greet them politely, introduce yourself and one friend/teammate using "am / is / are", describe 2 objects on your desk using "a / an / colors", and close politely.',
      promptAr:
        'تخيّل أنك تقابل معلمك لأول مرة في مكالمة فيديو: ألقِ التحية بأدب، وعرّف بنفسك وبصديق باستخدام am/is/are، وصف غرضين على مكتبك بألوانهما وأدواتهما، واختم بلطف.',
      targetDurationSec: 45,
      minTurnsRequired: 2,
      weightPct: 25,
      followUpProbesEn: [
        'Nice to meet you, Hossam! What objects are on your desk right now?',
        'How many notebooks or pens do you have today, and what color are they?',
      ],
      rubricCriteria: [
        {
          id: 'a0-rubric-1',
          criterionEn: 'Uses complete greeting + "My name is..." / "I am..." without dropping "to be"',
          criterionAr: 'إلقاء تحية سليمة وذكر الاسم مع فعل الكينونة am أو is دون حذفه',
          weightPct: 30,
        },
        {
          id: 'a0-rubric-2',
          criterionEn: 'Matches am / is / are accurately across I, he/she, and we/they',
          criterionAr: 'مطابقة الضمائر السبعة مع am / is / are بدقة',
          weightPct: 25,
        },
        {
          id: 'a0-rubric-3',
          criterionEn: 'Uses "a / an / the" and number + color + noun order cleanly',
          criterionAr: 'اختيار a/an بشكل سليم وتقديم الرقم واللون قبل الاسم',
          weightPct: 25,
        },
        {
          id: 'a0-rubric-4',
          criterionEn: 'Includes polite words ("please", "thank you", or "nice to meet you") with clear /p/ & /θ/',
          criterionAr: 'استخدام عبارات اللطف ووضوح نطق /p/ و /θ/',
          weightPct: 20,
        },
      ],
      modelResponseEn:
        'Good morning! My name is Hossam, and I am happy to meet you. My friend is Ali, and we are ready to practice English. On my desk, I have a black laptop, an apple, and two blue pens. Thank you for helping me!',
      passingRubricScorePct: 75,
    },
    cumulativeWrittenExam: {
      titleEn: 'Section 4: Cumulative A0 Written Exam',
      titleAr: 'القسم ٤: الاختبار الكتابي التراكمي لمستوى A0',
      instructionsEn: 'Answer all 6 questions carefully without Arabic assistance unless you open a hint.',
      weightPct: 25,
      questions: [
        {
          id: 'cap-a0-w1',
          type: 'mcq',
          promptAr: 'أي كلمة تبدأ بحرف ساكن في النطق وتأخذ أداة a وليس an؟',
          promptEn: 'Which singular noun takes "a" rather than "an"?',
          options: ['university', 'umbrella', 'hour', 'apple'],
          correctIndex: 0,
          explanationAr:
            'كلمة university تبدأ بصوت الساكن /j/ ("يو") فتأخذ a university، أما umbrella و hour و apple فتبدأ بأصوات متحركة وتأخذ an.',
          hintEn: 'Listen to the FIRST sound of each word aloud — which one begins with a "yoo" consonant sound?',
          difficulty: 'beginner',
          skillTag: 'a0-cap-articles',
        },
        {
          id: 'cap-a0-w2',
          type: 'mcq',
          promptAr: 'أي جملة تستخدم الضمائر وفعل الكينونة في السؤال والنفي بدقة؟',
          promptEn: 'Choose the sentence with accurate "to be" negative and question forms:',
          options: [
            'Are they ready? No, they are not ready yet.',
            'Is they ready? No, they not ready.',
            'Are he ready? No, he aren’t.',
            'Am they ready? No, I isn’t.',
          ],
          correctIndex: 0,
          explanationAr:
            'الجمع they يأخذ Are في السؤال (Are they...?) و are not في النفي.',
          hintEn: 'Match plural "they" with "are" in both the question and negative reply.',
          difficulty: 'beginner',
          skillTag: 'a0-cap-be',
        },
        {
          id: 'cap-a0-w3',
          type: 'fill',
          promptAr: 'أكمل هذه العبارة المهذبة لطلب كوب ماء:',
          promptEn: 'Complete the polite request with the missing attention opener and courtesy word:',
          sentenceTemplate: '___ me, could I have one glass of water, ___?',
          wordBank: ['Excuse', 'please', 'Sorry', 'thank', 'blue'],
          acceptedAnswers: ['Excuse please'],
          correctAnswer: 'Excuse ... please',
          explanationAr:
            'نبدأ بلفت الانتباه (Excuse me) ونختم الطلب بكلمة اللطف (please).',
          hintEn: 'Use "Excuse" before "me" to start politely, and end with "please".',
          difficulty: 'beginner',
          skillTag: 'a0-cap-polite',
        },
        {
          id: 'cap-a0-w4',
          type: 'fix',
          promptAr: 'صحح الأخطاء الثلاثة في هذه الجملة المبتدئة:',
          promptEn: 'Fix the missing verb, article, and color-order errors:',
          incorrectSentence: 'My name Hossam and I have a orange pen red.',
          acceptedAnswers: [
            'My name is Hossam and I have an orange and red pen.',
            'My name is Hossam and I have a red pen and an orange.',
            'My name is Hossam, and I have an orange and red pen.',
          ],
          modelCorrection: 'My name is Hossam and I have a red pen and an orange.',
          explanationAr:
            'يجب وجود is بعد My name، ووضع اللون قبل الاسم (red pen)، ووضع an قبل كلمة orange.',
          hintEn: 'Add "is" after "My name", put colors before nouns, and pair vowel-start "orange" with "an".',
          difficulty: 'beginner',
          skillTag: 'a0-cap-fix',
        },
        {
          id: 'cap-a0-w5',
          type: 'mcq',
          promptAr: 'أي كلمة تحوي صوت الثاء الخفيف /θ/ (وليس الذال /ð/)؟',
          promptEn: 'Which word starts with the voiceless /θ/ sound (tongue between teeth, no throat vibration)?',
          options: ['three', 'they', 'this', 'brother'],
          correctIndex: 0,
          explanationAr:
            'كلمة three (وكذلك thank, think) تبدأ بالثاء الخفيفة /θ/، أما they و this و brother فتستخدم الذال المجهورة /ð/.',
          hintEn: 'Compare "three" (voiceless puff) with voiced "they / this / brother".',
          difficulty: 'beginner',
          skillTag: 'a0-cap-th',
        },
        {
          id: 'cap-a0-w6',
          type: 'interview_prompt',
          promptAr: 'اكتب ٣ جمل كاملة تعرف فيها نفسك وتصف حقيبتك بألوان وأرقام وأدوات a/an صحيحة:',
          promptEn: 'Write 3 complete sentences introducing yourself and listing 2-3 items in your bag using a/an, colors, and numbers.',
          framework: 'General',
          keyPointsAr: [
            'تحية واسم مع is أو am',
            'أداتا a و an في موضعهما الصحيح',
            'رقم ولون قبل الاسم',
          ],
          rubricItemsAr: [
            'خالية من حذف am/is/are',
            'الصفات والألوان قبل الأسماء',
          ],
          modelAnswerEn:
            'Hello! My name is Hossam and I am a student from Egypt. In my bag, I have a black notebook, an umbrella, and two blue pens. Nice to meet you!',
          modelAnswerAr:
            'مرحباً! اسمي حسام وأنا طالب من مصر. في حقيبتي لدي دفتر أسود ومظلة وقلمان أزرقان. تشرفت بلقائك!',
          sampleKeywords: ['my name is', 'i am', 'a', 'an', 'two'],
          explanationAr:
            'إتقان هذه العناصر يضمن عبور مستوى A0 بثقة تامة.',
          hintEn: 'Include "My name is / I am", one "a + noun", one "an + vowel noun", and a number + color + plural noun.',
          difficulty: 'beginner',
          skillTag: 'a0-cap-writing',
        },
      ],
    },
  },

  // =========================================================================
  // CAPSTONE 2: LEVEL A1 (Lessons 5–7)
  // =========================================================================
  {
    id: 'capstone-a1',
    levelGroup: 'A1',
    levelLabel: 'A1',
    titleEn: 'A1 Core Fluency Capstone Exam (Lessons 5–7)',
    titleAr: 'الاختبار الشامل لمستوى A1 (الدروس ٥–٧): المضارع البسيط، حروف الجر، والاستماع',
    descriptionAr:
      'يقيس تمكنك الكامل من مستوى A1 (المضارع البسيط والأسئلة بـ Do/Does، هرم حروف الجر، There is/are والاستماع) عبر 4 أقسام متكاملة (النجاح >= 75%).',
    coveredLessonOrders: [5, 6, 7],
    coveredLessonIds: [
      'lesson-5-present-questions',
      'lesson-6-prepositions-rescue',
      'lesson-7-listening-family-city',
    ],
    estMinutes: 28,
    passingScorePct: 75,
    listeningComprehension: {
      titleEn: 'Section 1: Listening Comprehension (Daily Study & Neighborhood Call)',
      titleAr: 'القسم ١: فهم الاستماع (مكالمة عن الروتين والحي السكني)',
      speakerAccent: 'en-GB',
      playbackNoteEn: 'Listen to the routine and neighborhood update carefully without translating word-by-word.',
      audioScriptEn:
        'Hi! I live in a quiet neighborhood in Alexandria with my family. There are two small parks near my apartment, and there is a great café on the corner. I usually wake up at seven in the morning and study Python for an hour. On Saturdays, my brother and I meet at nine o’clock to practice speaking English. He is very good at pronunciation and interested in AI tools!',
      weightPct: 25,
      questions: [
        {
          id: 'cap-a1-l1',
          type: 'mcq',
          promptAr: 'ماذا يوجد قرب شقة المتحدث وفقاً للنص المسموع؟',
          promptEn: 'What exists near the speaker’s apartment?',
          options: [
            'Two small parks and a great café on the corner',
            'A noisy airport and three large malls',
            'Five libraries and a university',
            'Only one hospital',
          ],
          correctIndex: 0,
          explanationAr:
            'قال المتحدث: There are two small parks near my apartment, and there is a great café on the corner.',
          hintEn: 'Listen for the two "There are / There is" sentences right after "Alexandria".',
          difficulty: 'elementary',
          skillTag: 'a1-listening-places',
        },
        {
          id: 'cap-a1-l2',
          type: 'mcq',
          promptAr: 'في أي وقت يستيقظ المتحدث عادةً، وماذا يدرس؟',
          promptEn: 'When does the speaker usually wake up, and what does he study?',
          options: [
            'At 7:00 AM, and he studies Python for an hour',
            'At 9:00 AM, and he studies math for two hours',
            'At 8:00 PM, and he watches football',
            'At 6:00 AM on Sundays only',
          ],
          correctIndex: 0,
          explanationAr:
            'سمعنا: I usually wake up at seven in the morning and study Python for an hour.',
          hintEn: 'Catch the clock time after "wake up" and the language he studies.',
          difficulty: 'elementary',
          skillTag: 'a1-listening-routine',
        },
        {
          id: 'cap-a1-l3',
          type: 'mcq',
          promptAr: 'بمَ يتميز أخو المتحدث وبمَ يهتم؟',
          promptEn: 'What is the speaker’s brother good at and interested in?',
          options: [
            'Good at pronunciation and interested in AI tools',
            'Good at cooking and interested in music',
            'Good at swimming and interested in travel',
            'Good at driving and interested in movies',
          ],
          correctIndex: 0,
          explanationAr:
            'الجملة الأخيرة: He is very good at pronunciation and interested in AI tools!',
          hintEn: 'Listen to the final sentence featuring "good at" and "interested in".',
          difficulty: 'elementary',
          skillTag: 'a1-listening-collocations',
        },
      ],
    },
    readingComprehension: {
      titleEn: 'Section 2: Reading Passage & Comprehension (Remote Morning Schedule)',
      titleAr: 'القسم ٢: القراءة والفهم (الروتين الصباحي للعمل عن بُعد)',
      passageTitleEn: 'Hossam’s Remote Morning Workflow',
      passageEn:
        'Hossam lives in Cairo and has worked as a developer for three years, since 2023. He usually starts his morning at 8:30 AM in his home office. There is a fast Linux workstation on his desk, and there are two monitors for testing APIs and XAUUSD charts. Does Hossam work all day without breaks? No, he doesn’t! Every afternoon at two o’clock, he walks to a quiet café nearby for twenty minutes. He is good at staying consistent and interested in speaking English smoothly on international calls.',
      wordCount: 91,
      weightPct: 25,
      questions: [
        {
          id: 'cap-a1-r1',
          type: 'mcq',
          promptAr: 'منذ متى يعمل حسام كمطور برمجيات؟',
          promptEn: 'How long has Hossam worked as a developer according to the text?',
          options: [
            'For three years, since 2023',
            'For twenty minutes since 8:30 AM',
            'For five months in Alexandria',
            'Since last Saturday only',
          ],
          correctIndex: 0,
          explanationAr:
            'النص يذكر بوضوح: has worked as a developer for three years, since 2023.',
          hintEn: 'Check the first sentence combining "for" and "since".',
          difficulty: 'elementary',
          skillTag: 'a1-reading-duration',
        },
        {
          id: 'cap-a1-r2',
          type: 'mcq',
          promptAr: 'ماذا يفعل حسام كل ظهر الساعة الثانية؟',
          promptEn: 'What does Hossam do every afternoon at 2:00 PM?',
          options: [
            'He walks to a quiet café nearby for twenty minutes',
            'He sleeps for two hours at home',
            'He skips lunch and writes documentation until midnight',
            'He travels to another city',
          ],
          correctIndex: 0,
          explanationAr:
            'تقول الفقرة: Every afternoon at two o’clock, he walks to a quiet café nearby for twenty minutes.',
          hintEn: 'Look for the sentence starting with "Every afternoon at two o’clock".',
          difficulty: 'elementary',
          skillTag: 'a1-reading-habit',
        },
        {
          id: 'cap-a1-r3',
          type: 'mcq',
          promptAr: 'لماذا استُخدمت "Does Hossam work..." في النص بدلاً من "Is Hossam work..."؟',
          promptEn: 'Why does the passage ask "Does Hossam work..." instead of "Is Hossam work..."?',
          options: [
            'Because "work" is an action verb in Present Simple with singular "Hossam"',
            'Because "work" is an adjective',
            'Because questions never use "is" in English',
            'Because Hossam is plural',
          ],
          correctIndex: 0,
          explanationAr:
            'في المضارع البسيط نستخدم Does مع المفرد الغائب عند وجود فعل حركة مثل work.',
          hintEn: 'Remember the Lesson 5 rule separating action questions (Do/Does) from state questions (Am/Is/Are).',
          difficulty: 'elementary',
          skillTag: 'a1-reading-grammar',
        },
      ],
    },
    oralDiscussionRubric: {
      titleEn: 'Section 3: AI Oral Discussion Prompt & Rubric',
      titleAr: 'القسم ٣: اختبار المحادثة الشفهية والتقييم بالذكاء الاصطناعي',
      promptEn:
        'Describe your daily routine, your neighborhood, and your main technical/personal strengths in 4-5 clear sentences, and ask your conversation partner two follow-up questions (one with "Do/Does" and one with "Are/Is").',
      promptAr:
        'صف روتينك اليومي وحيّك السكني ومهاراتك في ٤–٥ جمل واضحة، ثم وجّه لمعلمك سؤالين: الأول بـ Do/Does والثاني بـ Are/Is.',
      targetDurationSec: 60,
      minTurnsRequired: 3,
      weightPct: 25,
      followUpProbesEn: [
        'Interesting! What time do you usually start and finish your evening study?',
        'Are there quiet places near your house where you like to read or relax?',
      ],
      rubricCriteria: [
        {
          id: 'a1-rubric-1',
          criterionEn: 'Uses Present Simple habits accurately (adverb placement + -s for he/she/it)',
          criterionAr: 'توظيف المضارع البسيط وظروف التكرار و s الغائب بدقة',
          weightPct: 25,
        },
        {
          id: 'a1-rubric-2',
          criterionEn: 'Correctly separates action questions (Do/Does) from state questions (Are/Is)',
          criterionAr: 'التفريق التام بين سؤال الفعل Do/Does وسؤال الصفة/المكان Are/Is',
          weightPct: 25,
        },
        {
          id: 'a1-rubric-3',
          criterionEn: 'Applies AT/ON/IN, FOR/SINCE, and fixed pairs ("good at", "interested in") accurately',
          criterionAr: 'ضبط حروف الجر AT/ON/IN و FOR/SINCE والتراكيب الثابتة',
          weightPct: 25,
        },
        {
          id: 'a1-rubric-4',
          criterionEn: 'Uses "There is / There are" instead of "In my city have" + clear /v/ vs /f/',
          criterionAr: 'استخدام There is/are لوصف المكان ووضوح نطق /v/ و /f/',
          weightPct: 25,
        },
      ],
      modelResponseEn:
        'I live in Cairo in a friendly neighborhood. There are nice cafés nearby, and there is a calm park near my house. I usually practice English at nine o’clock in the evening, and I am good at Python and interested in AI. Do you practice speaking every day? Are you free for a quick chat tomorrow?',
      passingRubricScorePct: 75,
    },
    cumulativeWrittenExam: {
      titleEn: 'Section 4: Cumulative A1 Written Exam',
      titleAr: 'القسم ٤: الاختبار الكتابي التراكمي لمستوى A1',
      instructionsEn: 'Complete all 6 written tasks covering Lessons 5–7 and foundational spiral rules.',
      weightPct: 25,
      questions: [
        {
          id: 'cap-a1-w1',
          type: 'mcq',
          promptAr: 'أي جملة تصف العادة اليومية والوقت بشكل صحيح؟',
          promptEn: 'Choose the sentence with accurate adverb position and time prepositions:',
          options: [
            'She usually practices speaking at 7 PM on Mondays.',
            'Usually she practice speaking on 7 PM at Mondays.',
            'She practices usually speaking in 7 PM on Monday.',
            'She do usually practice at Monday.',
          ],
          correctIndex: 0,
          explanationAr:
            'ظرف التكرار usually يأتي قبل الفعل (She usually practices) مع إضافة s للمفرد الغائب، والساعة تأخذ at، واليوم يأخذ on.',
          hintEn: 'Place "usually" between "She" and "practices" (with -s), use "at" for 7 PM, and "on" for Mondays.',
          difficulty: 'elementary',
          skillTag: 'a1-cap-routine-prep',
        },
        {
          id: 'cap-a1-w2',
          type: 'mcq',
          promptAr: 'اختر الجملة الخالية من أخطاء "live vs leave" و "There is/are":',
          promptEn: 'Select the error-free sentence about where someone lives:',
          options: [
            'I live in a calm neighborhood, and there are three libraries nearby.',
            'I leave in a calm neighborhood, and have three libraries nearby.',
            'I live at a calm neighborhood, and there is three libraries.',
            'In my neighborhood have three libraries where I leave.',
          ],
          correctIndex: 0,
          explanationAr:
            'يعيش = live، المدينة/الحي يأخذ in، والجمع three libraries يأخذ There are.',
          hintEn: 'Choose short-"i" "live" (reside) + "in" + plural "there are".',
          difficulty: 'elementary',
          skillTag: 'a1-cap-live-there',
        },
        {
          id: 'cap-a1-w3',
          type: 'fill',
          promptAr: 'أكمل السؤالين بالتفريق الصحيح بين الفعل والصفة:',
          promptEn: 'Fill in the two question starters accurately:',
          sentenceTemplate: '___ your brother work in tech, and ___ he happy with his team?',
          wordBank: ['Does', 'is', 'Is', 'does', 'are'],
          acceptedAnswers: ['Does is'],
          correctAnswer: 'Does ... is',
          explanationAr:
            'مع الفعل work نستخدم Does (ويبقى الفعل مصدراً)، ومع الصفة happy نستخدم is.',
          hintEn: 'First blank introduces action verb "work" (singular "your brother"); second blank pairs with adjective "happy".',
          difficulty: 'elementary',
          skillTag: 'a1-cap-does-is',
        },
        {
          id: 'cap-a1-w4',
          type: 'fix',
          promptAr: 'صحح الأخطاء الثلاثة في هذه الجملة (حروف الجر و There are):',
          promptEn: 'Fix the preposition, duration, and existence errors in this sentence:',
          incorrectSentence: 'I am good in English since two years, and in my city have many parks.',
          acceptedAnswers: [
            'I am good at English for two years, and there are many parks in my city.',
            'I have been good at English for two years, and there are many parks in my city.',
          ],
          modelCorrection:
            'I am good at English for two years, and there are many parks in my city.',
          explanationAr:
            'نصحح good in إلى good at، و since two years إلى for two years، و in my city have إلى there are ... in my city.',
          hintEn: 'Fix: "good at", "for two years", and "there are many parks in my city".',
          difficulty: 'elementary',
          skillTag: 'a1-cap-fix',
        },
        {
          id: 'cap-a1-w5',
          type: 'mcq',
          promptAr: 'ما الكلمة التي تبدأ بصوت V مهتز (/v/) لا F (/f/)؟',
          promptEn: 'Which word starts with a voiced /v/ sound (vibrating lower lip)?',
          options: ['voice', 'fast', 'five', 'friend'],
          correctIndex: 0,
          explanationAr:
            'كلمة voice تبدأ بالـ /v/ المجهور؛ أما fast و friend و بداية five فتبدأ بـ /f/.',
          hintEn: 'Put two fingers lightly on your throat — voiced /v/ makes your vocal cords buzz from the very first sound.',
          difficulty: 'beginner',
          skillTag: 'a1-cap-vf',
        },
        {
          id: 'cap-a1-w6',
          type: 'interview_prompt',
          promptAr: 'اكتب فقرة من ٣–٤ جمل تصف فيها حيك السكني ومواعيد مذاكرتك باستخدام There is/are و good at / interested in:',
          promptEn: 'Write 3-4 clear sentences describing your neighborhood, your weekly study schedule (at/on/in), and one thing you are good at or interested in.',
          framework: 'General',
          keyPointsAr: [
            'استخدم There is أو There are لوصف الحي',
            'استخدم usually مع روتين المضارع البسيط',
            'اذكر حروف الجر at / on / in و good at / interested in',
          ],
          rubricItemsAr: [
            'لا توجد أخطاء في حروف الجر الثابتة',
            'ترتيب الكلمات وظرف التكرار سليم',
          ],
          modelAnswerEn:
            'I live in a calm neighborhood where there are nice parks and quiet cafés. I usually practice speaking at 8 PM on weekdays because I am interested in fluent communication. I am also good at writing Python scripts for my projects.',
          modelAnswerAr:
            'أعيش في حي هادئ توجد فيه حدائق لطيفة ومقاهٍ هادئة. عادةً أتدرب على التحدث الساعة ٨ مساءً في أيام الأسبوع لأنني مهتم بالتواصل الطلق، وأنا أيضاً بارع في كتابة سكربتات بايثون لمشاريعي.',
          sampleKeywords: ['there are', 'usually', 'at', 'on', 'interested in', 'good at'],
          explanationAr:
            'أداء ممتاز يجمع كل قواعد ومفردات مستوى A1 بوضوح وتلقائية.',
          hintEn: 'Include "There is/are...", "usually...", exact time/day prepositions, and "good at / interested in".',
          difficulty: 'elementary',
          skillTag: 'a1-cap-writing',
        },
      ],
    },
  },

  // =========================================================================
  // CAPSTONE 3: LEVEL A2 / B1 (Lessons 8–12)
  // =========================================================================
  {
    id: 'capstone-a2-b1',
    levelGroup: 'A2-B1',
    levelLabel: 'A2/B1',
    titleEn: 'A2/B1 Fluency Graduation Capstone Exam (Lessons 8–12)',
    titleAr: 'الاختبار الشامل لتخرج مستوى A2/B1 (الدروس ٨–١٢): الطلاقة المتكاملة',
    descriptionAr:
      'اختبار التخرج الأكبر لمستوى A2/B1: يجمع الماضي البسيط والمواقف اليومية والمستقبل وأدوات الربط والمضارع التام وسيناريوهات الشغل (النسبة المطلوبة 75%).',
    coveredLessonOrders: [8, 9, 10, 11, 12],
    coveredLessonIds: [
      'lesson-8-past-simple',
      'lesson-9-daily-errands',
      'lesson-10-future-plans',
      'lesson-11-opinions-connectors',
      'lesson-12-present-perfect-fluency',
    ],
    estMinutes: 35,
    passingScorePct: 75,
    listeningComprehension: {
      titleEn: 'Section 1: Listening Comprehension (Engineering Retrospective & Gold Strategy Update)',
      titleAr: 'القسم ١: فهم الاستماع (تحديث مشروع هندسي وتداول الذهب)',
      speakerAccent: 'en-US',
      playbackNoteEn: 'Listen once at natural speed (0.95x) and capture exact tenses, percentages, and decisions.',
      audioScriptEn:
        'Over the past month, our engineering and trading automation workflow has made real progress. Last Tuesday, an unexpected 502 Bad Gateway alert appeared behind Nginx; however, I checked the Docker logs right away and didn’t reboot the server. Instead, I fixed one upstream port setting, and uptime returned to 99.9 percent. Although manual checks take discipline, in my opinion automated tests prevent costly mistakes. Next week, we are going to validate a new XAUUSD liquidity-sweep rule while keeping risk at one percent per trade. Oh, and if anyone needs the CSV report now, I will export it right away!',
      weightPct: 25,
      questions: [
        {
          id: 'cap-b1-l1',
          type: 'mcq',
          promptAr: 'كيف تعامل المتحدث مع تنبيه 502 Bad Gateway يوم الثلاثاء الماضي؟',
          promptEn: 'How did the speaker resolve last Tuesday’s 502 alert?',
          options: [
            'Checked Docker logs, did not reboot the server, and fixed an upstream port setting',
            'Rebuilt the entire Linux server from scratch',
            'Ignored the alert until uptime dropped to 50 percent',
            'Turned off Nginx permanently',
          ],
          correctIndex: 0,
          explanationAr:
            'قال المتحدث: I checked the Docker logs right away and didn’t reboot the server. Instead, I fixed one upstream port setting.',
          hintEn: 'Catch what the speaker did AND what they "didn’t" do when Nginx returned 502.',
          difficulty: 'intermediate',
          skillTag: 'b1-listening-incident',
        },
        {
          id: 'cap-b1-l2',
          type: 'mcq',
          promptAr: 'ما خطة الأسبوع القادم لصفقات XAUUSD ونسبة المخاطرة؟',
          promptEn: 'What is the planned XAUUSD validation goal for next week?',
          options: [
            'Test a liquidity-sweep rule while keeping risk at 1% per trade',
            'Increase risk per trade to 15% during news',
            'Stop backtesting completely',
            'Trade only on Fridays with 50% drawdown',
          ],
          correctIndex: 0,
          explanationAr:
            'سمعنا بوضوح: Next week, we are going to validate a new XAUUSD liquidity-sweep rule while keeping risk at one percent per trade.',
          hintEn: 'Listen for the "are going to..." sentence mentioning XAUUSD and risk percentage.',
          difficulty: 'intermediate',
          skillTag: 'b1-listening-plan',
        },
        {
          id: 'cap-b1-l3',
          type: 'mcq',
          promptAr: 'أي جزء في التسجيل يُعد قراراً لحظياً فورياً باستخدام "will"؟',
          promptEn: 'Which action in the audio is a spontaneous "will" offer made right now?',
          options: [
            'Exporting the CSV report right away if anyone needs it',
            'Validating the XAUUSD rule next week',
            'Checking Docker logs last Tuesday',
            'Making progress over the past month',
          ],
          correctIndex: 0,
          explanationAr:
            'في الجملة الأخيرة قال: if anyone needs the CSV report now, I will export it right away!',
          hintEn: 'Look for "right away" + "I will..." in the final sentence.',
          difficulty: 'intermediate',
          skillTag: 'b1-listening-will',
        },
      ],
    },
    readingComprehension: {
      titleEn: 'Section 2: Reading Passage & Comprehension (From Zero to Confident B1 Communication)',
      titleAr: 'القسم ٢: القراءة والفهم (من الصفر إلى تواصل B1 واثق في الحياة والعمل)',
      passageTitleEn: 'Why Consistency Beats Memorizing Rare Words',
      passageEn:
        'Many learners believe they need thousands of rare words before holding an English conversation. In reality, researchers have noticed that mastering core grammar structures and polite conversational moves matters far more. Last year, Hossam started reviewing real dialogues for just twenty-five minutes a day. At first, fast native speech sounded confusing; however, he didn’t quit when he missed a word. Instead, he practiced paraphrasing ideas and asking indirect polite questions like, "Could you tell me how much this costs?" Recently, he has noticed that he speaks without translating every sentence in Arabic first. Although reaching full B2 fluency will still take steady effort, he is looking forward to leading international technical discussions with calm confidence.',
      wordCount: 118,
      weightPct: 25,
      questions: [
        {
          id: 'cap-b1-r1',
          type: 'mcq',
          promptAr: 'وفقاً للنص، ما الذي يفوق حفظ الكلمات النادرة في الأهمية؟',
          promptEn: 'According to the passage, what matters more than memorizing thousands of rare words?',
          options: [
            'Mastering core grammar structures and polite conversational moves',
            'Watching 10-hour videos silently without speaking',
            'Translating every sentence word for word into Arabic',
            'Avoiding conversations until reaching C2',
          ],
          correctIndex: 0,
          explanationAr:
            'تذكر الجملة الثانية: mastering core grammar structures and polite conversational moves matters far more.',
          hintEn: 'Read sentence 2 carefully for the main contrast against rare vocabulary.',
          difficulty: 'intermediate',
          skillTag: 'b1-reading-main-idea',
        },
        {
          id: 'cap-b1-r2',
          type: 'mcq',
          promptAr: 'ما الأسلوب الذي ساعد حسام عندما فاتته كلمة أو أراد الاستمرار في الحوار؟',
          promptEn: 'Which strategies helped Hossam keep conversations flowing?',
          options: [
            'Paraphrasing ideas and asking indirect polite questions',
            'Stopping completely whenever he missed one word',
            'Giving direct commands like "Give me coffee"',
            'Ignoring listening practice altogether',
          ],
          correctIndex: 0,
          explanationAr:
            'يذكر النص: he practiced paraphrasing ideas and asking indirect polite questions.',
          hintEn: 'Check the middle of the passage right after "didn’t quit".',
          difficulty: 'elementary',
          skillTag: 'b1-reading-strategy',
        },
        {
          id: 'cap-b1-r3',
          type: 'mcq',
          promptAr: 'ما الدليل النحوي على سبب استخدام "Recently, he has noticed" في النص؟',
          promptEn: 'Why does the author use Present Perfect in "Recently, he has noticed..."?',
          options: [
            'Because "recently" describes an ongoing change connected to the present moment',
            'Because "recently" is a closed timestamp like "last Tuesday"',
            'Because "noticed" has no Past Simple form',
            'Because "he" always requires "have" instead of "has"',
          ],
          correctIndex: 0,
          explanationAr:
            'كلمة recently تربط التغير الحادث باللحظة الراهنة (بدون تاريخ منتهٍ مغلق)، لذا نستخدم Present Perfect.',
          hintEn: 'Compare open time marker "recently" with finished timestamps like "last year".',
          difficulty: 'intermediate',
          skillTag: 'b1-reading-grammar',
        },
      ],
    },
    oralDiscussionRubric: {
      titleEn: 'Section 3: AI Oral Discussion Prompt & B1 Graduation Rubric',
      titleAr: 'القسم ٣: اختبار المناقشة الشفهية والتقييم التخرجي بالذكاء الاصطناعي',
      promptEn:
        'Hold a 3-turn B1 discussion with your AI Examiner: 1) Summarize your English & technical progress using Present Perfect ("I have..."), 2) Share one specific past story or solved challenge ("Last week/Yesterday I..."), 3) Give a balanced opinion using "In my opinion" + "however/although", and 4) Ask one polite indirect or return question.',
      promptAr:
        'أجرِ حوار تخرج من ٣ أدوار مع المعلم الذكي: ١) لخّص إنجازاتك بالمضارع التام، ٢) احكِ موقفاً محدداً بالماضي البسيط، ٣) عبّر عن رأي متوازن بـ however/although، ٤) اختم بسؤال لبق.',
      targetDurationSec: 90,
      minTurnsRequired: 3,
      weightPct: 25,
      followUpProbesEn: [
        'That is awesome progress! Tell me one specific bug, trade, or study challenge you solved last week.',
        'In your opinion, what habit makes the biggest difference when learning fast — and how do you handle setbacks?',
        'What are you going to achieve next month, and what question do you have for me?',
      ],
      rubricCriteria: [
        {
          id: 'b1-rubric-1',
          criterionEn: 'Cleanly switches between Present Perfect (open achievements) and Past Simple (finished timestamps)',
          criterionAr: 'الفصل الدقيق بين المضارع التام للإنجازات والماضي البسيط للأحداث المحددة زمنياً',
          weightPct: 25,
        },
        {
          id: 'b1-rubric-2',
          criterionEn: 'Links reasons/results/contrasts with ONE valid connector ("Although..., ..." or "; however,") without "Although... but"',
          criterionAr: 'استخدام الروابط المنطقية (because / although / however) بدون جمع although و but',
          weightPct: 25,
        },
        {
          id: 'b1-rubric-3',
          criterionEn: 'Separates "going to" plans from "will" instant replies and applies indirect question order',
          criterionAr: 'التفريق بين going to و will وضبط ترتيب السؤال غير المباشر',
          weightPct: 25,
        },
        {
          id: 'b1-rubric-4',
          criterionEn: 'Uses natural fillers, active listening, collocations ("make progress"), and clean Arabic-contrast pronunciation',
          criterionAr: 'استخدام عبارات التمهّل والتفاعل و make progress ونطق الحروف الفارقة بوضوح',
          weightPct: 25,
        },
      ],
      modelResponseEn:
        'Over the past month, I have made real progress in speaking English comfortably. Last week, I fixed a Docker proxy issue without restarting the server; as a result, uptime stayed at 99.9 percent. In my opinion, daily speaking practice builds confidence fastest; however, you also need strong listening habits. Next month, I am going to practice B2 roleplays — could you tell me which topic you recommend starting with?',
      passingRubricScorePct: 75,
    },
    cumulativeWrittenExam: {
      titleEn: 'Section 4: Cumulative A2/B1 Written Exam',
      titleAr: 'القسم ٤: الاختبار الكتابي الشامل لمستوى A2/B1',
      instructionsEn: 'Complete all 6 cumulative B1 questions covering grammar, error repair, and technical/real-life writing.',
      weightPct: 25,
      questions: [
        {
          id: 'cap-b1-w1',
          type: 'mcq',
          promptAr: 'اختر الجملة التي تطبق أزمنة الماضي والمضارع التام والروابط بدقة كاملة:',
          promptEn: 'Which B1 sentence is 100% grammatically accurate?',
          options: [
            'Although our API was slow last week, we fixed the bottleneck and have made steady progress since then.',
            'Although our API was slow last week, but we have fixed it yesterday.',
            'I have took good progress last week because I will going to practice.',
            'In my opinion, I think we didn’t went offline yesterday.',
          ],
          correctIndex: 0,
          explanationAr:
            'الجملة الأولى تطبق: Although بدون but، والماضي البسيط مع last week، والمضارع التام have made progress مع since then.',
          hintEn: 'Check three rules at once: no "but" after "Although", Past Simple for "last week", and "made progress" with "since then".',
          difficulty: 'intermediate',
          skillTag: 'b1-cap-integration',
        },
        {
          id: 'cap-b1-w2',
          type: 'mcq',
          promptAr: 'أي جملة تستخدم السؤال غير المباشر والمستقبل و look forward to بشكل سليم؟',
          promptEn: 'Choose the sentence with accurate indirect word order and "look forward to":',
          options: [
            'Could you tell me when the briefing starts? I look forward to joining on time.',
            'Could you tell me when does the briefing starts? I look forward to join.',
            'Tell me where is the meeting room and I will going to come.',
            'I am looking forward to see you at Monday.',
          ],
          correctIndex: 0,
          explanationAr:
            'في السؤال غير المباشر نلغي does ونحفظ الترتيب الخبري (when the briefing starts)، وبعد look forward to نضع -ing (joining).',
          hintEn: 'Indirect questions drop "do/does" and keep subject before verb; "look forward to" always takes "-ing".',
          difficulty: 'intermediate',
          skillTag: 'b1-cap-indirect-gerund',
        },
        {
          id: 'cap-b1-w3',
          type: 'fill',
          promptAr: 'أكمل هذه العبارة العملية في التداول والنسب المئوية بدون أخطاء:',
          promptEn: 'Complete this risk & contrast statement accurately:',
          sentenceTemplate: 'Max drawdown dropped ___ 2.5 percent; ___, we will verify more trades next week.',
          wordBank: ['by', 'however', 'at', 'although', 'percents'],
          acceptedAnswers: ['by however'],
          correctAnswer: 'by ... however',
          explanationAr:
            'لمقدار الانخفاض نستخدم dropped by X percent، وللاستدراك بين جملتين نضع ; however,.',
          hintEn: 'Use "by" for the size of a percentage drop, and "; however," to contrast two independent clauses.',
          difficulty: 'intermediate',
          skillTag: 'b1-cap-metrics-connector',
        },
        {
          id: 'cap-b1-w4',
          type: 'fix',
          promptAr: 'صحح الأخطاء الأربعة في هذه الجملة (المستقبل + النسب + الماضي + الروابط):',
          promptEn: 'Fix the double future, plural "percents", negative past, and connector errors:',
          incorrectSentence: 'Although uptime reached 99.9 percents yesterday, but I will going to say we didn’t finished yet.',
          acceptedAnswers: [
            'Although uptime reached 99.9 percent yesterday, I am going to say we haven’t finished yet.',
            'Although uptime reached 99.9% yesterday, I am going to say we haven’t finished yet.',
            'Uptime reached 99.9 percent yesterday; however, I am going to say we haven’t finished yet.',
          ],
          modelCorrection:
            'Although uptime reached 99.9 percent yesterday, I am going to say we haven’t finished yet.',
          explanationAr:
            '١) percent لا تُجمع، ٢) نحذف but بعد Although، ٣) نختار am going to لا will going to، ٤) مع yet نستخدم haven’t finished (أو didn’t finish للمصدر).',
          hintEn: 'Fix "percents" -> "percent", drop "but" after "Although", change "will going to" -> "am going to", and use "haven’t finished yet".',
          difficulty: 'intermediate',
          skillTag: 'b1-cap-master-fix',
        },
        {
          id: 'cap-b1-w5',
          type: 'mcq',
          promptAr: 'أي جملة تستخدم زمني الماضي والتام وحروف الجر بدون أي لبس؟',
          promptEn: 'Which sentence uses "for", "since", and Present Perfect vs Past Simple properly?',
          options: [
            'I have lived in Cairo for five years, and last month I visited Alexandria.',
            'I live in Cairo since five years, and last month I have visited Alexandria.',
            'I am living in Cairo for 2021, and yesterday I didn’t went out.',
            'I have visited Alexandria last month for three days.',
          ],
          correctIndex: 0,
          explanationAr:
            'مع المدة (five years) نستخدم for والمضارع التام، ومع الوقت المحدد المنتهي (last month) نستخدم الماضي البسيط visited.',
          hintEn: 'Pair duration ("five years") with Present Perfect + "for", and finished "last month" with Past Simple.',
          difficulty: 'intermediate',
          skillTag: 'b1-cap-tense-split',
        },
        {
          id: 'cap-b1-w6',
          type: 'interview_prompt',
          promptAr: 'مهمة الكتابة الختامية لتخرج B1: اكتب فقرة من ٤–٥ جمل تلخص فيها مشروعاً أو تطوراً شخصياً مستخدماً: ١) Present Perfect، ٢) ماضٍ بسيط، ٣) رابط منطقي سليم، ٤) نسبة مئوية، ٥) خطة بـ going to:',
          promptEn: 'Write a 4-5 sentence B1 capstone paragraph combining Present Perfect, Past Simple, one clean connector, one real percentage, and one "going to" next goal.',
          framework: 'Present-Past-Future',
          keyPointsAr: [
            'إنجاز حتى الآن بـ have/has + V3 أو make progress',
            'تفصيل بوقت محدد بالماضي البسيط (Last week / Yesterday)',
            'أداة ربط دقيقة (Although / However / Because)',
            'نسبة مئوية صحيحة (percent أو %) وخطة بـ going to',
          ],
          rubricItemsAr: [
            'تحقق جميع الأزمنة والروابط بلا أخطاء شائعة',
            'الأسلوب طبيعي ومناسب لبيئة العمل والمحادثة اليومية',
          ],
          modelAnswerEn:
            'Over the past month, I have made major progress in both my English fluency and backend systems. Last week, I optimized our FastAPI endpoint; as a result, server latency dropped by 35 percent while uptime stayed at 99.9 percent. Although balancing study and engineering takes real discipline, daily short sessions keep me moving forward. Next month, I am going to practice full B2 discussions and backtest new XAUUSD rules!',
          modelAnswerAr:
            'خلال الشهر الماضي أحرزتُ تقدماً كبيراً في طلاقتي بالإنجليزية وأنظمة الخلفية. الأسبوع الماضي حسّنتُ مسار FastAPI؛ ونتيجة لذلك انخفض التأخير بنسبة ٣٥٪ مع بقاء وقت التشغيل ٩٩٫٩٪. ورغم أن الموازنة بين الدراسة والهندسة تتطلب انضباطاً حقيقياً، فإن الجلسات اليومية القصيرة تحافظ على تقدمي. الشهر القادم سأتدرب على نقاشات B2 الكاملة وأختبر قواعد جديدة لـ XAUUSD!',
          sampleKeywords: ['have made', 'last week', 'percent', 'although', 'going to'],
          explanationAr:
            'هذا النموذج يعكس نضجاً لغوياً وتقنياً يؤهلك باقتدار لاجتياز مستوى A2/B1!',
          hintEn: 'Include 5 elements cleanly: "have + V3", "Last week + V2", "Although/However", a "percent" metric, and "am going to".',
          difficulty: 'intermediate',
          skillTag: 'b1-cap-writing',
        },
      ],
    },
  },
];

export function getQuizById(quizId: string): Quiz | undefined {
  return (
    QUIZZES.find((q) => q.id === quizId) ??
    PERIODIC_CHECKPOINT_QUIZZES.find((q) => q.id === quizId)
  );
}

export function getQuizzesForDay(dayIndex: number): Quiz[] {
  return QUIZZES.filter((q) => q.dayHint === dayIndex);
}

export function getQuizzesForResource(resourceId: string): Quiz[] {
  return QUIZZES.filter((q) => q.relatedResourceIds?.includes(resourceId));
}

export function getPeriodicCheckpointById(
  checkpointId: string,
): PeriodicCheckpointQuiz | undefined {
  return PERIODIC_CHECKPOINT_QUIZZES.find((cp) => cp.id === checkpointId);
}

export function getPeriodicCheckpointAfterLesson(
  orderIndex: number,
): PeriodicCheckpointQuiz | undefined {
  return PERIODIC_CHECKPOINT_QUIZZES.find(
    (cp) => cp.afterLessonOrder === orderIndex,
  );
}

export function getCapstoneExamById(
  examId: string,
): CapstoneLevelExam | undefined {
  return CAPSTONE_LEVEL_EXAMS.find((exam) => exam.id === examId);
}

export function getCapstoneExamByLevel(
  level: 'A0' | 'A1' | 'A2-B1' | 'A2/B1',
): CapstoneLevelExam | undefined {
  const normalized = level === 'A2/B1' ? 'A2-B1' : level;
  return CAPSTONE_LEVEL_EXAMS.find((exam) => exam.levelGroup === normalized);
}
