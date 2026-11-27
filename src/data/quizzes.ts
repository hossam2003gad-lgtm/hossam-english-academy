import type { Quiz } from '@/types/coach';

/**
 * Comprehensive Arabic + English interactive quizzes tied to every day, module,
 * and YouTube playlist slice (Murad Level 2, ZAmericanEnglish, Ahmad Yaghi 100h,
 * and the 7-day Interview Readiness Track).
 * Every question includes a detailed Arabic explanation (`explanationAr`).
 */
export const QUIZZES: Quiz[] = [
  // =========================================================================
  // 1. DAY 1 — Tenses & Prepositions Rescue + Interview Foundations
  // =========================================================================
  {
    id: 'quiz-day1-interview-foundations',
    titleAr: 'اختبار اليوم ١: أساسيات المقابلة وإنقاذ الأزمنة وحروف الجر',
    titleEn: 'Day 1: Interview Foundations & Grammar Rescue',
    descriptionAr:
      'يختبر أهم حروف الجر التي تتكرر في المقابلات، والفرق بين I have و I am، وبداية التعريف المهني.',
    moduleTagAr: 'اليوم ١ · إنقاذ القواعد',
    dayHint: 1,
    relatedResourceIds: [
      'res-clinic-basics',
      'res-dalilk-guide',
      'res-taleek-interview',
      'res-murad-highyield',
    ],
    estMinutes: 15,
    passingScorePct: 70,
    questions: [
      {
        id: 'q1-1',
        type: 'mcq',
        promptAr: 'اختر حرف الجر الصحيح للتعبير عن مهارتك في العمل الجماعي:',
        promptEn: 'I am very good ___ working in a team.',
        options: ['in', 'at', 'on', 'for'],
        correctIndex: 1,
        explanationAr:
          'نستخدم دائماً (good at + اسم أو فعل ينتهي بـ ing) للتعبير عن المهارة والإجادة. أمثلة صحيحة: good at problem-solving، good at communicating.',
        hintAr: 'الصفة good تأخذ نفس حرف الجر مع المهارات مثل good at English.',
        difficulty: 'beginner',
        skillTag: 'prepositions',
      },
      {
        id: 'q1-2',
        type: 'mcq',
        promptAr: 'ما هي الجملة الصحيحة لذكر مدة خبرتك للمحاور؟',
        promptEn: 'Choose the natural sentence for experience:',
        options: [
          'I am three years experience in sales.',
          'I have three years of experience in sales.',
          'I having three years experience on sales.',
          'I am work in sales since three years.',
        ],
        correctIndex: 1,
        explanationAr:
          'في الإنجليزية نمتلك الخبرة ولا نكونها! لذلك نقول (I have three years of experience in ...) وليس (I am ...). كما نستخدم حرف الجر in مع المجال.',
        hintAr: 'تذكر قاعدة: الخبرة تُملك بالفعل have.',
        difficulty: 'beginner',
        skillTag: 'verb-have-vs-be',
      },
      {
        id: 'q1-3',
        type: 'mcq',
        promptAr: 'أي حرف جر يكمل جملة الاهتمام بالوظيفة بشكل صحيح؟',
        promptEn: 'I am really interested ___ this role because it matches my skills.',
        options: ['at', 'to', 'in', 'with'],
        correctIndex: 2,
        explanationAr:
          'الصفة interested تتبع دائماً بحرف الجر in (interested in + اسم أو V-ing). أما responsible فتأخذ for، وexcited تأخذ about.',
        difficulty: 'beginner',
        skillTag: 'prepositions',
      },
      {
        id: 'q1-4',
        type: 'fix',
        promptAr: 'صحح الخطأ الشائع في هذه الجملة التي قد تقال في بداية المقابلة:',
        incorrectSentence: 'I am graduated in 2022 and I very excited to be here.',
        acceptedAnswers: [
          'I graduated in 2022 and I am very excited to be here.',
          'I graduated in 2022 and I am very excited to be here',
          "I graduated in 2022, and I'm very excited to be here.",
          "I graduated in 2022 and I'm very excited to be here.",
          "I graduated in 2022 and I'm very excited to be here",
        ],
        modelCorrection: 'I graduated in 2022 and I am very excited to be here.',
        explanationAr:
          'خطآن متكرران: ١) لا نقول I am graduated بل الفعل الماضي مباشرة (I graduated in 2022). ٢) يجب وضع فعل الكينونة am قبل الصفة excited فنقول (I am very excited).',
        hintAr: 'تخرجت = فعل ماضٍ بدون am، ومتحمس = صفة تحتاج am.',
        difficulty: 'elementary',
        skillTag: 'grammar-fix',
      },
      {
        id: 'q1-5',
        type: 'fill',
        promptAr: 'أكمل الجملة لتوضيح مسؤولياتك الحالية باستخدام الكلمات المناسبة:',
        sentenceTemplate: 'In my current role, I am ___ ___ customer support and daily reports.',
        wordBank: ['responsible', 'for', 'good', 'of', 'interested', 'in'],
        acceptedAnswers: ['responsible for'],
        correctAnswer: 'responsible for',
        explanationAr:
          'العبارة المهنية الأهم لوصف مهامك هي (I am responsible for ...) وتُتبع بالاسم أو بفعل ينتهي بـ ing مثل: responsible for managing client accounts.',
        hintAr: 'بمعنى: مسؤول عن.',
        difficulty: 'beginner',
        skillTag: 'prepositions',
      },
      {
        id: 'q1-6',
        type: 'mcq',
        promptAr: 'عند سؤال المحاور عن مقر عملك السابق، أي جملة هي الأدق؟',
        promptEn: 'Choose the correct sentence:',
        options: [
          'I worked for a logistics company in Cairo.',
          'I worked on a logistics company at Cairo.',
          'I was work to a logistics company in Cairo.',
          'I working for a logistics company in Cairo.',
        ],
        correctIndex: 0,
        explanationAr:
          'للحديث عن جهة العمل نستخدم worked for (أو worked at) قبل اسم الشركة، ونستخدم in قبل أسماء المدن والدول مثل in Cairo.',
        difficulty: 'beginner',
        skillTag: 'tenses-and-prepositions',
      },
      {
        id: 'q1-7',
        type: 'interview_prompt',
        promptAr: 'تدريب شفهي وكتابي: افتتح المقابلة بتحية مهذبة ثم اذكر اسمك، تخصصك أو مجال عملك، وسبب حماسك للفرصة في ٣ جمل.',
        promptEn: 'Good morning! Thank you for inviting me. Could you briefly introduce yourself?',
        framework: 'General',
        keyPointsAr: [
          'تحية مهذبة وشكر سريع على الفرصة',
          'ذكر الاسم والمجال أو الخبرة باستخدام I have ... years of experience / I graduated in ...',
          'ربط الحماس بالوظيفة بعبارة I am interested in ...',
        ],
        rubricItemsAr: [
          'استخدمتُ تحية واضحة وشكرتُ المحاور على وقته',
          'تجنبتُ خطأ I am experience واستخدمتُ I have',
          'استخدمتُ حرف جر صحيح مع interested in أو good at',
        ],
        modelAnswerEn:
          'Good morning, and thank you so much for having me today. My name is Omar, and I have two years of experience in customer operations. I am really interested in this role because I am good at solving client problems quickly and working closely with a team.',
        modelAnswerAr:
          'صباح الخير، وشكراً جزيلاً على استضافتي اليوم. اسمي عمر، ولدي سنتان من الخبرة في عمليات خدمة العملاء. أنا مهتم جداً بهذه الوظيفة لأنني أجيد حل مشكلات العملاء بسرعة والعمل بانسجام مع الفريق.',
        sampleKeywords: ['thank you', 'my name', 'experience', 'interested in', 'good at'],
        explanationAr:
          'الانطباع الأول يتكون في أول ٢٠ ثانية: تحية هادئة، شكر بسيط، واسم واضح مع رابط مباشر بين خبرتك والوظيفة.',
        difficulty: 'beginner',
        skillTag: 'opening-greeting',
      },
    ],
  },

  // =========================================================================
  // 2. DAY 2 — Self-Introduction & Strengths / Weaknesses
  // =========================================================================
  {
    id: 'quiz-day2-self-intro-strengths',
    titleAr: 'اختبار اليوم ٢: التعريف الشخصي الاحترافي ونقاط القوة والضعف',
    titleEn: 'Day 2: Tell Me About Yourself & Strengths/Weaknesses',
    descriptionAr:
      'يتحقق من إتقانك لمعادلة الحاضر-الماضي-المستقبل في سؤال Tell me about yourself وتقديم نقطة الضعف بذكاء.',
    moduleTagAr: 'اليوم ٢ · التعريف الشخصي',
    dayHint: 2,
    relatedResourceIds: [
      'res-sondos-interview',
      'res-vanessa-intro',
      'res-lucy-about-yourself',
    ],
    estMinutes: 15,
    passingScorePct: 70,
    questions: [
      {
        id: 'q2-1',
        type: 'mcq',
        promptAr: 'ما هو الترتيب الذهبي الأفضل للإجابة على "Tell me about yourself" كما شرحت Lucy؟',
        promptEn: 'Which structure creates the strongest Tell Me About Yourself answer?',
        options: [
          'Childhood story → Favorite hobbies → Family details',
          'Present role/focus → Past relevant experience → Future goal with this company',
          'Listing every single job since high school in 5 minutes',
          'Reading your CV word for word from top to bottom',
        ],
        correctIndex: 1,
        explanationAr:
          'معادلة الحاضر-الماضي-المستقبل (Present-Past-Future) هي الأنجح: ابدأ بوضعك الحالي ومهارتك الأساسية، ثم أشر لخبرة أو إنجاز سابق، واختم بربط ذلك بطموحك في هذه الوظيفة خلال ٦٠ ثانية.',
        difficulty: 'elementary',
        skillTag: 'self-intro',
      },
      {
        id: 'q2-2',
        type: 'mcq',
        promptAr: 'أي إجابة تُعد الأذكى عند سؤالك: "What is your greatest weakness?"',
        promptEn: 'Which answer handles a weakness professionally?',
        options: [
          'I have no weaknesses at all; I am perfect.',
          'I am always late to work because traffic is bad.',
          'I used to spend too much time perfecting small details, so I now set strict time limits for each task.',
          'I hate working with other people and prefer to stay alone.',
        ],
        correctIndex: 2,
        explanationAr:
          'الاعتراف بنقطة ضعف حقيقية لكن غير قاتلة للوظيفة، مع توضيح الخطوات العملية التي اتخذتها لتحسينها (so I now ...)، يثبت وعيك الذاتي وقدرتك على التطور.',
        difficulty: 'elementary',
        skillTag: 'weaknesses',
      },
      {
        id: 'q2-3',
        type: 'fill',
        promptAr: 'أكمل هذه الجملة القوية لوصف نقطة قوتك في التعلم السريع والاعتمادية:',
        sentenceTemplate: 'My biggest strength is that I am ___ and a ___ learner.',
        wordBank: ['reliable', 'fast', 'lazy', 'nervous', 'late', 'slow'],
        acceptedAnswers: ['reliable fast', 'reliable, fast'],
        correctAnswer: 'reliable ... fast',
        explanationAr:
          'كلمتا reliable (شخص يُعتمد عليه) و fast learner (سريع التعلم) من أقوى الصفات الإيجابية في مقابلات المبتدئين والمستوى المتوسط.',
        hintAr: 'كلمتان إيجابيتان تعنيان: موثوق به + سريع.',
        difficulty: 'beginner',
        skillTag: 'strengths-vocab',
      },
      {
        id: 'q2-4',
        type: 'fix',
        promptAr: 'صحح الأخطاء اللغوية في هذه المحاولة للتعريف بالنفس:',
        incorrectSentence: 'Currently I working as an assistant and I am look for a new challenge.',
        acceptedAnswers: [
          'Currently I am working as an assistant and I am looking for a new challenge.',
          'Currently, I am working as an assistant and I am looking for a new challenge.',
          "Currently I'm working as an assistant and I'm looking for a new challenge.",
          "Currently, I'm working as an assistant and I'm looking for a new challenge.",
          'Currently I work as an assistant and I am looking for a new challenge.',
          'Currently, I work as an assistant and I am looking for a new challenge.',
        ],
        modelCorrection:
          'Currently, I am working as an assistant and I am looking for a new challenge.',
        explanationAr:
          'المضارع المستمر يتطلب وجود am/is/are قبل الفعل + ing: لذلك نقول (I am working / I work) وليس (I working)، ونقول (I am looking for) وليس (I am look for).',
        difficulty: 'elementary',
        skillTag: 'present-continuous',
      },
      {
        id: 'q2-5',
        type: 'mcq',
        promptAr: 'ما معنى الصفة المهنية "detail-oriented" عند استخدامها كنقطة قوة؟',
        promptEn: 'If a candidate is detail-oriented, they:',
        options: [
          'Ignore deadlines completely',
          'Pay close attention to accuracy and small details',
          'Only want to talk about salary',
          'Avoid asking questions',
        ],
        correctIndex: 1,
        explanationAr:
          'تعني detail-oriented أنك تهتم بالدقة والتفاصيل الصغيرة وتتجنب الأخطاء الإهمالية، وهي صفة مطلوبة جداً في معظم الوظائف.',
        difficulty: 'elementary',
        skillTag: 'vocabulary',
      },
      {
        id: 'q2-6',
        type: 'fill',
        promptAr: 'رتب أو أكمل جملة الختام المستقبلية في إجابة التعريف بالنفس:',
        sentenceTemplate: 'Now I am ___ ___ grow my skills and contribute to your team.',
        wordBank: ['eager', 'to', 'afraid', 'from', 'stop', 'at'],
        acceptedAnswers: ['eager to'],
        correctAnswer: 'eager to',
        explanationAr:
          'تعبير (I am eager to + الفعل في المصدر) يعني "متشوق وحريص على" وهو أسلوب احترافي لختم إجابة Tell me about yourself.',
        difficulty: 'elementary',
        skillTag: 'future-goals',
      },
      {
        id: 'q2-7',
        type: 'interview_prompt',
        promptAr: 'السؤال الأهم في كل مقابلة — اكتب أو انطق إجابتك الكاملة بمعادلة الحاضر-الماضي-المستقبل (٤ إلى ٦ جمل):',
        promptEn: 'Tell me about yourself.',
        framework: 'Present-Past-Future',
        keyPointsAr: [
          'الحاضر (Present): وضعك الحالي أو تخصصك ومهارتك الأقوى',
          'الماضي (Past): خبرة أو مشروع سابق أو تدريب حققت فيه نتيجة',
          'المستقبل (Future): لماذا اخترت هذه الفرصة وكيف ستفيد الفريق',
        ],
        rubricItemsAr: [
          'بدأتُ بوصفي الحالي بوضوح دون تشتيت شخصي غير مرتبط بالعمل',
          'ذكرتُ خبرة أو إنجازاً حقيقياً من الماضي',
          'ربطتُ مستقبلي بهذه الوظيفة أو الفرصة في الجملة الأخيرة',
          'حافظتُ على الإجابة مختصرة وواضحة (حوالي ٤٥-٦٠ ثانية)',
        ],
        modelAnswerEn:
          'Currently, I am an IT support specialist with two years of experience helping teams solve daily technical issues. Previously, I worked at a local service center where I reduced ticket response time and trained two new team members. Now, I am excited to bring my communication and problem-solving skills to a growing company like yours.',
        modelAnswerAr:
          'حالياً أعمل أخصائي دعم تقني بخبرة سنتين في مساعدة الفرق على حل المشكلات اليومية. سابقاً عملت في مركز خدمات محلي حيث قللت وقت الاستجابة للطلبات ودرّبت عضوين جديدين. الآن أنا متحمس لنقل مهاراتي في التواصل وحل المشكلات إلى شركة نامية مثل شركتكم.',
        sampleKeywords: ['currently', 'experience', 'previously', 'worked', 'excited to'],
        explanationAr:
          'عندما تتدرب على هذا القالب الثلاثي (Present → Past → Future)، لن تتجمد أبداً في بداية أي مقابلة.',
        difficulty: 'elementary',
        skillTag: 'tell-me-about-yourself',
      },
    ],
  },

  // =========================================================================
  // 3. DAY 3 — Past Simple Storytelling & Top 10 Questions
  // =========================================================================
  {
    id: 'quiz-day3-past-storytelling-top10',
    titleAr: 'اختبار اليوم ٣: سرد الإنجازات بالماضي البسيط وأشهر ١٠ أسئلة',
    titleEn: 'Day 3: Past Simple Storytelling & Top 10 Interview Qs',
    descriptionAr:
      'يركز على أفعال الماضي البسيط الصحيحة، أسلوب STAR لقصص الإنجاز، والإجابة عن لماذا نختارك.',
    moduleTagAr: 'اليوم ٣ · قصص الماضي و Top 10',
    dayHint: 3,
    relatedResourceIds: [
      'res-vanessa-top10',
      'res-bbc-confidence',
      'res-bbc-at-work',
      'res-murad-highyield',
    ],
    estMinutes: 16,
    passingScorePct: 70,
    questions: [
      {
        id: 'q3-1',
        type: 'mcq',
        promptAr: 'ما التصريف الماضي الصحيح للأفعال الثلاثة (lead, build, teach) عند سرد إنجازاتك؟',
        promptEn: 'Last year, I ___ a small project, ___ a new workflow, and ___ two interns.',
        options: [
          'leaded / builded / teached',
          'led / built / taught',
          'lead / built / teach',
          'led / build / taughted',
        ],
        correctIndex: 1,
        explanationAr:
          'هذه الأفعال الثلاثة شاذة ومهمة جداً في المقابلات: lead → led (قدتُ)، build → built (بنيتُ)، teach → taught (علّمتُ). تجنب إضافة -ed لها!',
        difficulty: 'elementary',
        skillTag: 'irregular-past-verbs',
      },
      {
        id: 'q3-2',
        type: 'fix',
        promptAr: 'صحح الخطأ في زمن الماضي داخل هذه القصة المهنية:',
        incorrectSentence: 'At first I did not knew how to use the software, so I learn it quickly.',
        acceptedAnswers: [
          'At first I did not know how to use the software, so I learned it quickly.',
          "At first I didn't know how to use the software, so I learned it quickly.",
          'At first, I did not know how to use the software, so I learned it quickly.',
          "At first, I didn't know how to use the software, so I learned it quickly.",
          'At first I did not know how to use the software, so I learnt it quickly.',
          "At first I didn't know how to use the software, so I learnt it quickly.",
        ],
        modelCorrection:
          "At first, I didn't know how to use the software, so I learned it quickly.",
        explanationAr:
          'قاعدة ذهبية في الماضي البسيط: بعد did not / didn’t يعود الفعل للمصدر (know وليس knew). أما الجملة الثانية فتصف حدثاً منتهياً في الماضي فنستخدم learned.',
        hintAr: 'بعد didn’t يأتي الفعل في المصدر، والفعل الثاني ماضٍ منتهٍ.',
        difficulty: 'elementary',
        skillTag: 'past-simple-negative',
      },
      {
        id: 'q3-3',
        type: 'mcq',
        promptAr: 'ماذا يمثل الحرفان A و R في طريقة STAR لسرد مواقف المقابلة؟',
        promptEn: 'In the STAR interview method, A and R stand for:',
        options: [
          'Age and Resume',
          'Action (what you did) and Result (the outcome)',
          'Advice and Reason',
          'Answer and Repeat',
        ],
        correctIndex: 1,
        explanationAr:
          'اختصار STAR يعني: Situation (الموقف)، Task (المهمة)، Action (الإجراء الذي قمت به أنت)، Result (النتيجة الإيجابية). المحاور يبحث تحديداً عن Action و Result.',
        difficulty: 'beginner',
        skillTag: 'star-method',
      },
      {
        id: 'q3-4',
        type: 'fill',
        promptAr: 'أكمل جزء النتيجة (Result) في قصة STAR بالماضي البسيط:',
        sentenceTemplate: 'As a ___, our team ___ delivery delays by 20%.',
        wordBank: ['result', 'reduced', 'reduce', 'problem', 'making', 'cause'],
        acceptedAnswers: ['result reduced'],
        correctAnswer: 'result ... reduced',
        explanationAr:
          'العبارة (As a result, ...) تنقل المحاور بسلاسة إلى النتيجة، والفعل (reduced) في الماضي البسيط يوضح الأثر الملموس بالأرقام.',
        difficulty: 'elementary',
        skillTag: 'star-connectors',
      },
      {
        id: 'q3-5',
        type: 'mcq',
        promptAr: 'أي إجابة هي الأفضل لسؤال: "Why did you leave your last job?"',
        promptEn: 'Choose the most professional answer:',
        options: [
          'My manager was terrible and everyone was lazy.',
          'I learned a lot there, and now I am looking for a role with more growth and responsibility.',
          'Because I got bored after two weeks.',
          'I do not want to talk about my previous company.',
        ],
        correctIndex: 1,
        explanationAr:
          'القاعدة الذهبية: لا تذم مديرك أو شركتك السابقة أبداً! اشكر ما تعلمته هناك، ثم وجّه التركيز نحو المستقبل والنمو المهني في المكان الجديد.',
        difficulty: 'elementary',
        skillTag: 'top10-questions',
      },
      {
        id: 'q3-6',
        type: 'mcq',
        promptAr: 'ما الجملة الأفضل للإجابة عن "Why should we hire you?"',
        promptEn: 'Which response gives concrete value to the employer?',
        options: [
          'Because I really need the money right now.',
          'Because you need someone, and I am free.',
          'Because I bring hands-on organization skills, fast learning, and a proven track record of meeting deadlines.',
          'Because my friend told me this job is easy.',
        ],
        correctIndex: 2,
        explanationAr:
          'الشركة توظفك لتحل لها مشكلة أو تضيف قيمة. اذكر ٢-٣ مهارات ملموسة ترتبط مباشرة باحتياجات الوظيفة.',
        difficulty: 'elementary',
        skillTag: 'why-hire-you',
      },
      {
        id: 'q3-7',
        type: 'interview_prompt',
        promptAr: 'اكتب أو انطق قصة قصيرة بأسلوب STAR عن مشكلة واجهتها وحللتها بنجاح في العمل أو الدراسة:',
        promptEn: 'Tell me about a time you solved a difficult problem or handled a tight deadline.',
        framework: 'STAR',
        keyPointsAr: [
          'S/T: ما كان الموقف أو التحدي بإيجاز في جملة واحدة؟',
          'A: ما الخطوات الفعلية التي قمت بها بالماضي البسيط (I organized / I contacted / I created)؟',
          'R: ما النتيجة النهائية بوضوح (As a result, we finished on time / improved ...)؟',
        ],
        rubricItemsAr: [
          'استخدمتُ أفعال الماضي البسيط بدقة',
          'ركّزتُ على ما فعلته أنا (I) لا فقط ما فعله الجميع',
          'أنهيتُ القصة بنتيجة واضحة ومفيدة',
        ],
        modelAnswerEn:
          'Last year, our team had to deliver a client report in just one day instead of three. My task was to collect data from four departments quickly. I created a shared checklist, followed up with each colleague by phone, and organized the slides myself. As a result, we submitted the report two hours before the deadline and the client praised our clarity.',
        modelAnswerAr:
          'في العام الماضي اضطر فريقنا لتسليم تقرير عميل خلال يوم واحد بدلاً من ثلاثة أيام. كانت مهمتي جمع البيانات من أربعة أقسام بسرعة. أنشأت قائمة تحقق مشتركة، وتابعت مع كل زميل هاتفياً، ورتبت الشرائح بنفسي. ونتيجة لذلك سلّمنا التقرير قبل الموعد بساعتين وأشاد العميل بوضوحه.',
        sampleKeywords: ['last', 'task', 'created', 'as a result', 'deadline'],
        explanationAr:
          'وجود قصة STAR جاهزة ينقذك في ٥ أسئلة مختلفة: العمل تحت ضغط، حل المشكلات، روح الفريق، وتنظيم الوقت.',
        difficulty: 'intermediate',
        skillTag: 'star-storytelling',
      },
    ],
  },

  // =========================================================================
  // 4. DAY 4 — Shadowing, Fluency & Confidence
  // =========================================================================
  {
    id: 'quiz-day4-shadowing-pronunciation',
    titleAr: 'اختبار اليوم ٤: الطلاقة، التظليل الصوتي، وكسر التردد',
    titleEn: 'Day 4: Shadowing, Fluency & Natural Connectors',
    descriptionAr:
      'يختبر استخدام عبارات الانتقال الطبيعية لتفادي الصمت المحرج، ونبرة الصوت الواثقة أثناء المقابلة.',
    moduleTagAr: 'اليوم ٤ · الطلاقة والـ Shadowing',
    dayHint: 4,
    relatedResourceIds: [
      'res-cozy-shadowing',
      'res-marina-shadowing',
      'res-zamerican-listening',
    ],
    estMinutes: 12,
    passingScorePct: 70,
    questions: [
      {
        id: 'q4-1',
        type: 'mcq',
        promptAr: 'ما أفضل طريقة لاستخدام تقنية التظليل الصوتي (Shadowing) في تحسين طلاقة المقابلة؟',
        promptEn: 'What makes Shadowing Practice most effective?',
        options: [
          'Reading silently without moving your lips',
          'Repeating out loud right after or alongside the speaker, copying rhythm and stress',
          'Translating every single word into Arabic before speaking',
          'Listening at 3x speed while sleeping',
        ],
        correctIndex: 1,
        explanationAr:
          'جوهر Shadowing هو النطق بصوت مسموع متزامن مع المتحدث وتقليد النبرة والتوقفات، مما يدرب عضلات الفم والأذن معاً.',
        difficulty: 'beginner',
        skillTag: 'shadowing-technique',
      },
      {
        id: 'q4-2',
        type: 'mcq',
        promptAr: 'احتجتَ ٣ ثوانٍ لترتيب أفكارك قبل الإجابة؛ أي عبارة تبدو احترافية وطبيعية أكثر من قول "Ehhh..."؟',
        promptEn: 'Which phrase naturally buys thinking time in an interview?',
        options: [
          'Wait, stop, I forgot everything.',
          'That is a great question. Let me think for a second.',
          'No comment.',
          'Ask me something easier please.',
        ],
        correctIndex: 1,
        explanationAr:
          'قول (That’s a great question. Let me think for a second.) يعطي انطباعاً بالهدوء والذكاء، ويمنحك وقتاً مريحاً لتبدأ بجملة منظمة.',
        difficulty: 'beginner',
        skillTag: 'fluency-fillers',
      },
      {
        id: 'q4-3',
        type: 'fill',
        promptAr: 'أكمل عبارة الربط التي تضيف بها مثالاً عملياً لإثبات كلامك:',
        sentenceTemplate: 'To give you a concrete ___, I trained three new staff members.',
        wordBank: ['example', 'mistake', 'salary', 'question', 'reason'],
        acceptedAnswers: ['example'],
        correctAnswer: 'example',
        explanationAr:
          'عبارة (To give you a concrete example, ...) تنقل إجابتك من مجرد كلام نظري عام إلى دليل عملي يقتنع به المحاور فوراً.',
        difficulty: 'elementary',
        skillTag: 'connectors',
      },
      {
        id: 'q4-4',
        type: 'fix',
        promptAr: 'اجعل هذه الجملة المتقطعة سليمة وطبيعية لإجابة سؤال العمل الجماعي:',
        incorrectSentence: 'Yes I like team work very much because team make work easy.',
        acceptedAnswers: [
          'Yes, I enjoy teamwork very much because working together makes tasks easier.',
          'Yes, I like teamwork very much because a team makes the work easier.',
          'I really enjoy teamwork because collaborating makes our work much easier.',
          'Yes, I like teamwork very much because teamwork makes work easier.',
        ],
        modelCorrection:
          'Yes, I enjoy teamwork very much because working together makes the job easier.',
        explanationAr:
          'كلمة teamwork اسم لا يُجمع ويأخذ فعل المفرد (makes)، كما أن تحويل الجملة من مجرد yes قصيرة إلى جملة متصلة يرفع تقييم الطلاقة.',
        difficulty: 'elementary',
        skillTag: 'fluency-upgrade',
      },
      {
        id: 'q4-5',
        type: 'mcq',
        promptAr: 'أي أداة ربط تستخدمها لتوضيح أنك مستعد لتعلم مهارة جديدة في الوظيفة؟',
        promptEn: 'I haven’t used this tool yet; ___, I pick up new software very quickly.',
        options: ['however', 'because', 'yesterday', 'during'],
        correctIndex: 0,
        explanationAr:
          'نستخدم (however) للربط الذكي بين نقص بسيط وميزة قوية: "لم أستخدم هذه الأداة بعد؛ ولكنني أتعلم البرامج الجديدة بسرعة".',
        difficulty: 'elementary',
        skillTag: 'connectors',
      },
      {
        id: 'q4-6',
        type: 'interview_prompt',
        promptAr: 'تمرين النبرة والطلاقة: أجب عن سؤال العمل ضمن فريق باستخدام عبارة ربط واحدة على الأقل ومثال قصير:',
        promptEn: 'Do you prefer working alone or in a team?',
        framework: 'General',
        keyPointsAr: [
          'تجنب الإجابة بكلمة "Team" فقط',
          'أظهر مرونة: تجيد العمل الجماعي وتستطيع التركيز الفردي عند الحاجة',
          'استخدم أداة ربط مثل To give you an example أو However',
        ],
        rubricItemsAr: [
          'أجبتُ بجمل كاملة وليس كلمة واحدة',
          'وضّحتُ قدرتي على التعاون والعمل المستقل معاً',
          'استخدمتُ عبارة ربط طبيعية لرفع سلاسة الكلام',
        ],
        modelAnswerEn:
          'I enjoy both, depending on the task. I love working in a team because sharing ideas leads to better solutions. To give you an example, in my last project we divided tasks clearly and finished ahead of schedule. At the same time, I am also comfortable working independently when deep focus is needed.',
        modelAnswerAr:
          'أستمتع بكليهما حسب طبيعة المهمة. أحب العمل ضمن فريق لأن تبادل الأفكار يؤدي إلى حلول أفضل؛ فعلى سبيل المثال في مشروعي الأخير وزعنا المهام بوضوح وأنهينا العمل قبل الموعد. وفي الوقت نفسه أعمل بكفاءة بشكل مستقل عندما يتطلب الأمر تركيزاً عميقاً.',
        sampleKeywords: ['team', 'example', 'independently', 'because', 'both'],
        explanationAr:
          'المرونة بين العمل الجماعي والعمل المستقل هي الإجابة المفضلة لدى مسؤولي التوظيف.',
        difficulty: 'elementary',
        skillTag: 'teamwork-fluency',
      },
    ],
  },

  // =========================================================================
  // 5. DAY 5 — Surprise Questions & Emergency Phrases
  // =========================================================================
  {
    id: 'quiz-day5-surprise-questions',
    titleAr: 'اختبار اليوم ٥: الأسئلة المفاجئة وعبارات الطوارئ اللغوية',
    titleEn: 'Day 5: Surprise Questions & Emergency Phrases',
    descriptionAr:
      'يدربك على طلب إعادة السؤال بأدب، التعامل مع الأسئلة الحساسة مثل الراتب، وطرح أسئلة ذكية في نهاية المقابلة.',
    moduleTagAr: 'اليوم ٥ · أسئلة مفاجئة وطوارئ',
    dayHint: 5,
    relatedResourceIds: ['res-talkenglish-full', 'res-vanessa-top10'],
    estMinutes: 14,
    passingScorePct: 70,
    questions: [
      {
        id: 'q5-1',
        type: 'mcq',
        promptAr: 'تحدث المحاور بسرعة ولم تفهم السؤال جيداً — ما العبارة الأكثر احترافية؟',
        promptEn: 'What should you say if you didn’t understand the interviewer’s question?',
        options: [
          'What? Say again!',
          'I don’t understand English well.',
          'Excuse me, could you please rephrase or repeat that question?',
          'Just smile and answer a completely different question.',
        ],
        correctIndex: 2,
        explanationAr:
          'طلب إعادة الصياغة أو التكرار بأدب (Excuse me, could you please rephrase/repeat that?) تصرف احترافي تماماً ولا يخصم من تقييمك، بعكس الإجابة على سؤال آخر!',
        difficulty: 'beginner',
        skillTag: 'emergency-phrases',
      },
      {
        id: 'q5-2',
        type: 'mcq',
        promptAr: 'سألك المحاور عن أداة أو مهارة لم تستخدمها من قبل — ما الرد الأفضل؟',
        promptEn: 'How do you handle a skill you do not have yet?',
        options: [
          'Lie and say you are an expert in it.',
          'Say "No, I have no idea" and stay silent.',
          'Be honest that you haven’t used it yet, mention a similar tool you know, and show readiness to learn it fast.',
          'Change the subject immediately.',
        ],
        correctIndex: 2,
        explanationAr:
          'الصدق + إظهار القابلية السريعة للتعلم + ربطها بأداة مشابهة (I haven’t used X yet, but I have experience with Y and I learn new tools quickly) يكسبك ثقة المحاور.',
        difficulty: 'elementary',
        skillTag: 'handling-gaps',
      },
      {
        id: 'q5-3',
        type: 'fill',
        promptAr: 'أكمل هذه الإجابة الدبلوماسية عند سؤالك عن الراتب المتوقع:',
        sentenceTemplate: 'I am ___ on salary and open to discussing a fair package ___ on the role.',
        wordBank: ['flexible', 'based', 'angry', 'closed', 'under', 'only'],
        acceptedAnswers: ['flexible based'],
        correctAnswer: 'flexible ... based',
        explanationAr:
          'تعبير (I am flexible and open to a fair package based on the role responsibilities) يحميك من إعطاء رقم خاطئ مبكراً مع إظهار المرونة.',
        difficulty: 'intermediate',
        skillTag: 'salary-diplomacy',
      },
      {
        id: 'q5-4',
        type: 'fix',
        promptAr: 'حسّن هذه الجملة المباشرة جداً إلى عبارة مهذبة لطرح سؤال في نهاية المقابلة:',
        incorrectSentence: 'Tell me what is my salary and when is holidays.',
        acceptedAnswers: [
          'Could you tell me more about the next steps in the hiring process?',
          'Could you please share more details about the role and team culture?',
          'Could you tell me about the compensation package and working schedule?',
          'May I ask about the typical day in this role and the next steps?',
        ],
        modelCorrection:
          'Could you tell me more about the typical day in this role and the next steps in the process?',
        explanationAr:
          'في المقابلة الأولى، ابدأ بأسئلة تظهر اهتمامك بطبيعة العمل والنجاح فيه (Could you tell me about ... / May I ask ...) بدلاً من الأمر المباشر Tell me.',
        difficulty: 'elementary',
        skillTag: 'closing-questions',
      },
      {
        id: 'q5-5',
        type: 'mcq',
        promptAr: 'إذا سألك المحاور في نهاية المقابلة: "Do you have any questions for us?" ماذا تفعل؟',
        promptEn: 'What is the smartest move when asked if you have any questions?',
        options: [
          'Say "No, nothing at all" quickly so the interview ends',
          'Ask 1–2 thoughtful questions about team goals or expectations in the first 90 days',
          'Ask why the interviewer looks tired',
          'Ask how soon you can take a vacation',
        ],
        correctIndex: 1,
        explanationAr:
          'رفض طرح أي سؤال يبدو كقلة اهتمام. سؤال ذكي مثل "What does success look like in the first 90 days?" يترك انطباعاً رائعاً.',
        difficulty: 'elementary',
        skillTag: 'closing-etiquette',
      },
      {
        id: 'q5-6',
        type: 'mcq',
        promptAr: 'عند سؤال: "How do you handle pressure or tight deadlines?" أي إجابة أقوى؟',
        promptEn: 'Pick the strongest answer for handling pressure:',
        options: [
          'I usually panic and ask someone else to do my work.',
          'I stay calm, list tasks by priority, and focus on one step at a time.',
          'I never feel pressure because I work slowly.',
          'I work 20 hours straight without taking notes.',
        ],
        correctIndex: 1,
        explanationAr:
          'الأسلوب المنهجي الهادئ (stay calm + prioritize tasks + step by step) يثبت أنك منظم ولا تفقد السيطرة تحت الضغط.',
        difficulty: 'elementary',
        skillTag: 'handling-pressure',
      },
      {
        id: 'q5-7',
        type: 'interview_prompt',
        promptAr: 'تدريب المواقف المفاجئة: تخيل أن المحاور سألك عن مهارة تنقصك أو طلب منك سؤالاً ختامياً — اكتب ردك الكامل:',
        promptEn: 'We see you haven’t used our internal CRM system before. Why shouldn’t that slow you down?',
        framework: 'General',
        keyPointsAr: [
          'اعترف بصدق وهدوء دون اعتذار مبالغ فيه',
          'اذكر خبرتك في برامج أو أدوات مشابهة أو قدرتك السريعة على التعلم',
          'أضف خطوة عملية: كيف ستتقنه خلال الأسبوع الأول',
        ],
        rubricItemsAr: [
          'تجنبتُ التوتر أو الكذب بشأن الأداة',
          'استخدمتُ عبارات إيجابية مثل I pick up new tools quickly',
          'قدمتُ مثالاً يثبت سرعة تعلمي',
        ],
        modelAnswerEn:
          'That is true — I haven’t used your specific CRM yet. However, I worked daily with similar tracking tools in my previous role, and I pick up new software very quickly. If given the chance, I would review your guide before day one so I can start contributing smoothly right away.',
        modelAnswerAr:
          'هذا صحيح، لم أستخدم نظام CRM الخاص بكم بعد. ومع ذلك فقد عملت يومياً على أدوات متابعة مشابهة في وظيفتي السابقة، وأتعلم البرامج الجديدة بسرعة كبيرة. وإذا أتيحت لي الفرصة سأراجع دليلكم قبل اليوم الأول لأبدأ بالمساهمة بسلاسة فوراً.',
        sampleKeywords: ['haven’t used', 'however', 'similar', 'quickly', 'day one'],
        explanationAr:
          'هذه الإجابة تحوّل نقطة النقص إلى دليل على المبادرة والسرعة في التعلم.',
        difficulty: 'intermediate',
        skillTag: 'surprise-handling',
      },
    ],
  },

  // =========================================================================
  // 6. DAY 6 — Full Mock Interview Checkpoint (Slow -> B1)
  // =========================================================================
  {
    id: 'quiz-day6-mock-interview-check',
    titleAr: 'اختبار اليوم ٦: محاكاة المقابلة الكاملة (B1 Mock Checkpoint)',
    titleEn: 'Day 6: Full Mock Interview Simulation Checkpoint',
    descriptionAr:
      'يغطي سير المقابلة من الحديث القصير في البداية، مرورًا بالأسئلة السلوكية، وحتى أسئلة الإغلاق والشكر النهائي.',
    moduleTagAr: 'اليوم ٦ · المحاكاة الكاملة',
    dayHint: 6,
    relatedResourceIds: ['res-mia-slow-mock', 'res-simple-b1-mock'],
    estMinutes: 16,
    passingScorePct: 75,
    questions: [
      {
        id: 'q6-1',
        type: 'mcq',
        promptAr: 'في بداية المقابلة سألك المحاور بلطف: "How are you doing today? Did you find our office / link easily?" ما الرد الأنسب؟',
        promptEn: 'Choose the best small-talk response at the start of an interview:',
        options: [
          'Fine.',
          'I am doing great, thank you! Everything was smooth and I am happy to meet you today.',
          'Actually the traffic was horrible and I am exhausted.',
          'Let’s skip small talk and start the test.',
        ],
        correctIndex: 1,
        explanationAr:
          'الحديث القصير في البداية يكسر الجليد. تجنب الشكوى أو الإجابة بكلمة واحدة باردة، واستخدم رداً إيجابياً ومقتضباً يشكر المحاور.',
        difficulty: 'beginner',
        skillTag: 'small-talk',
      },
      {
        id: 'q6-2',
        type: 'mcq',
        promptAr: 'ما القاعدة الذهبية التي شددت عليها Mia في فيديو Slow Mock Interview لقوة الإجابات؟',
        promptEn: 'What makes an interview answer strong for A2–B1 learners?',
        options: [
          'Using complicated academic words even if you mispronounce them',
          'Short, clear, structured sentences with concrete examples',
          'Speaking as fast as possible without pausing',
          'Memorizing a 3-page essay without understanding it',
        ],
        correctIndex: 1,
        explanationAr:
          'الجمل القصيرة الواضحة والمنظمة مع مثال بسيط تتفوق دائماً على الكلمات المعقدة التي توقعك في التلعثم.',
        difficulty: 'beginner',
        skillTag: 'clarity-rule',
      },
      {
        id: 'q6-3',
        type: 'fill',
        promptAr: 'أكمل السؤال الذكي الذي تطرحه على المحاور قبل إغلاق المقابلة:',
        sentenceTemplate: 'What does ___ look like in this role during the first 90 ___?',
        wordBank: ['success', 'days', 'problem', 'salary', 'years', 'holiday'],
        acceptedAnswers: ['success days'],
        correctAnswer: 'success ... days',
        explanationAr:
          'سؤال "What does success look like in this role during the first 90 days?" من أرقى الأسئلة الختامية لأنّه يضعك في صورة الموظف الناجح داخل الفريق.',
        difficulty: 'intermediate',
        skillTag: 'smart-closing-question',
      },
      {
        id: 'q6-4',
        type: 'fix',
        promptAr: 'صحح جملة الشكر الختامية لتكون طبيعية ومهنية:',
        incorrectSentence: 'Thank you for listen me, I hope you accept me fast.',
        acceptedAnswers: [
          'Thank you for your time today. I look forward to hearing from you.',
          'Thank you for listening to me today. I look forward to hearing from you.',
          'Thank you so much for your time. I look forward to hearing from you.',
          'Thank you for your time and consideration. I look forward to hearing from you.',
        ],
        modelCorrection:
          'Thank you so much for your time today. I look forward to hearing from you.',
        explanationAr:
          'بعد for يأتي اسم أو V-ing (for listening to me / for your time)، والعبارة الاحترافية بدل "accept me fast" هي (I look forward to hearing from you).',
        difficulty: 'elementary',
        skillTag: 'closing-signoff',
      },
      {
        id: 'q6-5',
        type: 'mcq',
        promptAr: 'في فيديو SimpleEnglishEveryday، ماذا تفعل عند الأسئلة الفخ مثل انتقاد وظيفتك السابقة؟',
        promptEn: 'When asked a "trap" question like "Didn’t you find your previous boss unfair?":',
        options: [
          'Agree enthusiastically and complain for 3 minutes',
          'Stay respectful, stay neutral, and refocus on what you learned and want to build next',
          'Refuse to answer angrily',
          'Blame your coworkers instead',
        ],
        correctIndex: 1,
        explanationAr:
          'المحاور يختبر ولاءك واحترافيتك. الهدوء والاحترام والتركيز على المستقبل هو النجاة المثالية من أي سؤال فخ.',
        difficulty: 'intermediate',
        skillTag: 'trap-questions',
      },
      {
        id: 'q6-6',
        type: 'interview_prompt',
        promptAr: 'محطة المحاكاة ١: قدّم نفسك + نقطة قوة واحدة بدليل في إجابة متصلة (٦٠ ثانية):',
        promptEn: 'Welcome! Tell me a little about yourself and your strongest professional skill.',
        framework: 'Present-Past-Future',
        keyPointsAr: [
          'ترحيب قصير وبداية واثقة',
          'تلخيص الخبرة أو الدراسة بجمل قصيرة مترابطة',
          'ذكر نقطة قوة واضحة مع مثال قصير بالماضي البسيط',
        ],
        rubricItemsAr: [
          'تحدثتُ بإيقاع هادئ وواضح بدون استعجال',
          'ربطتُ نقطة القوة بمثال حقيقي ملموس',
          'أنهيتُ الإجابة بجملة واضحة دون توقف مفاجئ',
        ],
        modelAnswerEn:
          'Thank you for having me! I am a dedicated business graduate with over a year of experience supporting customer accounts. My strongest skill is clear communication—in my last role, I created an easy FAQ sheet that reduced repeated client emails by 30%. I am now excited to bring that proactive approach to your team.',
        modelAnswerAr:
          'شكراً لاستضافتي! أنا خريج إدارة أعمال مجتهد ولدي أكثر من عام خبرة في دعم حسابات العملاء. أقوى مهاراتي هي التواصل الواضح — في دوري السابق أنشأت ورقة أسئلة شائعة مبسطة قلّصت الرسائل المتكررة بنسبة ٣٠٪. أنا متحمس الآن لجلب هذا الأسلوب المبادر إلى فريقكم.',
        sampleKeywords: ['thank you', 'experience', 'strongest skill', 'last role', 'excited'],
        explanationAr:
          'مراجعة تسجيلك بعد هذا السؤال تجعلك تلاحظ فوراً أين تتسارع أو تتردد لتعدّله قبل الغد.',
        difficulty: 'intermediate',
        skillTag: 'mock-station-1',
      },
      {
        id: 'q6-7',
        type: 'interview_prompt',
        promptAr: 'محطة المحاكاة ٢: الختام الاحترافي — اطرح سؤالاً للمحاور واشكره على المقابلة:',
        promptEn: 'We have covered all our questions. Do you have any questions before we wrap up?',
        framework: 'General',
        keyPointsAr: [
          'اشكر المحاور على وضوح المقابلة',
          'اطرح سؤالاً ذكياً عن أول ٩٠ يوماً أو ثقافة الفريق',
          'اختم بعبارة: I look forward to hearing from you',
        ],
        rubricItemsAr: [
          'طرحتُ سؤالاً مهنياً حقيقياً يدل على اهتمامي',
          'استخدمتُ عبارة ختامية مهذبة وواثقة',
        ],
        modelAnswerEn:
          'Yes, thank you! I would love to know what the biggest priority will be for this position in the first three months. Thank you again for your time and the great conversation—I really look forward to hearing from you.',
        modelAnswerAr:
          'نعم، شكراً لك! يسعدني أن أعرف ما هي أكبر أولوية لهذا المنصب خلال الأشهر الثلاثة الأولى. شكراً مرة أخرى على وقتك وهذا الحوار الرائع — أتطلع بشوق للتواصل معكم قريباً.',
        sampleKeywords: ['priority', 'first three months', 'thank you', 'look forward'],
        explanationAr:
          'نهاية المقابلة هي آخر ما يتذكره المحاور؛ اجعلها دافئة، واثقة، ومهنية.',
        difficulty: 'intermediate',
        skillTag: 'mock-station-2',
      },
    ],
  },

  // =========================================================================
  // 7. DAY 7 — Final Readiness Dress Rehearsal
  // =========================================================================
  {
    id: 'quiz-day7-final-dress-rehearsal',
    titleAr: 'اختبار اليوم ٧: البروفة الختامية الشاملة للجاهزية',
    titleEn: 'Day 7: Final Interview Dress Rehearsal',
    descriptionAr:
      'التقييم الختامي لقياس جاهزيتك النهائية قبل يوم المقابلة: القواعد الحاسمة، إدارة التوتر، والبروفة الشفهية.',
    moduleTagAr: 'اليوم ٧ · البروفة النهائية',
    dayHint: 7,
    relatedResourceIds: ['res-simple-b1-mock', 'res-talkenglish-full', 'res-clinic-basics'],
    estMinutes: 15,
    passingScorePct: 75,
    questions: [
      {
        id: 'q7-1',
        type: 'mcq',
        promptAr: 'مراجعة سريعة لحروف الجر: أي تركيبة من التالية صحيحة ١٠٠٪؟',
        promptEn: 'Which sentence has NO preposition errors?',
        options: [
          'I am good in English and responsible on reports.',
          'I am good at English, interested in your company, and responsible for client follow-up.',
          'I graduated on 2023 and worked to a startup.',
          'I am looking forward to hear from you.',
        ],
        correctIndex: 1,
        explanationAr:
          'القاعدة الكاملة: good at + interested in + responsible for. ولاحظ في الخيار الرابع أن الصحيح هو (look forward to hearing) وليس hear!',
        difficulty: 'elementary',
        skillTag: 'prepositions-mastery',
      },
      {
        id: 'q7-2',
        type: 'fix',
        promptAr: 'صحح آخر خطأ شائع في الخاتمة قبل يوم المقابلة:',
        incorrectSentence: 'I look forward to meet you in the next stage.',
        acceptedAnswers: [
          'I look forward to meeting you in the next stage.',
          'I look forward to meeting you at the next stage.',
          'I am looking forward to meeting you in the next stage.',
          'I look forward to hearing from you.',
        ],
        modelCorrection: 'I look forward to meeting you in the next stage.',
        explanationAr:
          'انتبه: في عبارة look forward to تأتي كلمة to كحرف جر، لذلك يليها الفعل مضافاً له ing (meeting / hearing) وليس المصدر!',
        hintAr: 'look forward to + V-ing.',
        difficulty: 'intermediate',
        skillTag: 'look-forward-to',
      },
      {
        id: 'q7-3',
        type: 'fill',
        promptAr: 'أكمل العبارة الصحيحة لبدء وصف شغفك بالمجال:',
        sentenceTemplate: 'I am ___ about delivering great service and ___ new skills.',
        wordBank: ['passionate', 'learning', 'boring', 'forget', 'tired'],
        acceptedAnswers: ['passionate learning'],
        correctAnswer: 'passionate ... learning',
        explanationAr:
          'نقول (passionate about + V-ing/noun) للدلالة على الحماس الحقيقي، ويعطف عليها أيضاً V-ing مثل learning.',
        difficulty: 'elementary',
        skillTag: 'vocabulary-polish',
      },
      {
        id: 'q7-4',
        type: 'mcq',
        promptAr: 'قبل المقابلة بساعة، ما أفضل ما تفعله لثبات الأداء؟',
        promptEn: 'What is the smartest strategy one hour before the interview?',
        options: [
          'Cram 50 new advanced grammar rules',
          'Review short bullet-point keywords, warm up your voice out loud for 5 minutes, and breathe calmly',
          'Stay up all night watching 10-hour courses',
          'Read scripts silently word by word during the call',
        ],
        correctIndex: 1,
        explanationAr:
          'في آخر ساعة تحتاج لتسخين صوتك ومراجعة رؤوس أقلام (كلمات مفتاحية) فقط لا حشو قواعد جديدة تزيد التوتر.',
        difficulty: 'beginner',
        skillTag: 'mindset',
      },
      {
        id: 'q7-5',
        type: 'mcq',
        promptAr: 'عندما تسمع سؤالاً طويلاً وتلقط فكرته العامة لكن فاتتك كلمة، ما التصرف السليم؟',
        promptEn: 'If you missed one word in a long interview question:',
        options: [
          'Freeze and say "I failed"',
          'Confirm quickly: "Just to make sure I understood correctly, are you asking about ...?"',
          'Hang up the call',
          'Answer about your favorite food',
        ],
        correctIndex: 1,
        explanationAr:
          'إعادة تأكيد فهمك للسؤال بعبارة (Just to make sure I understood correctly, are you asking about ...?) تُظهر ذكاءً تواصلياً رائعاً.',
        difficulty: 'intermediate',
        skillTag: 'active-listening',
      },
      {
        id: 'q7-6',
        type: 'interview_prompt',
        promptAr: 'البروفة الذهبية النهائية ١: إجابتك الكاملة لسؤال "Why should we hire you?" في ٤ جمل واثقة:',
        promptEn: 'We have interviewed several qualified candidates. Why should we choose you?',
        framework: 'General',
        keyPointsAr: [
          'مواءمة مهاراتك مع احتياجات الوظيفة مباشرة',
          'دليل قصير من خبرتك أو سرعة تعلمك',
          'التزامك بالنتائج والعمل الجماعي',
        ],
        rubricItemsAr: [
          'قدّمتُ سبباً مهنياً واضحاً لا عاطفياً',
          'ذكرتُ ميزتين قويتين + مثالاً قصيراً',
          'كانت الجمل سلسة وواثقة في النبرة',
        ],
        modelAnswerEn:
          'You should hire me because I combine strong organizational skills, fast adaptability, and genuine care for quality. In my previous experience, I consistently met tight deadlines and helped teammates stay aligned. I am ready to learn your processes quickly and add real value from week one.',
        modelAnswerAr:
          'أنصح باختياري لأنني أجمع بين مهارات التنظيم القوية وسرعة التكيف والاهتمام الحقيقي بالجودة. في تجربتي السابقة التزمتُ بالمواعيد الضيقة باستمرار وساعدت زملائي على تنسيق العمل. أنا جاهز لتعلم أنظمتكم بسرعة وإضافة قيمة حقيقية منذ الأسبوع الأول.',
        sampleKeywords: ['combine', 'skills', 'previous experience', 'ready to learn', 'value'],
        explanationAr:
          'أنت الآن تملك كل الإجابات الأساسية مرتبة؛ التزم بالهدوء والابتسامة الواثقة غداً.',
        difficulty: 'intermediate',
        skillTag: 'final-pitch',
      },
      {
        id: 'q7-7',
        type: 'interview_prompt',
        promptAr: 'البروفة الذهبية النهائية ٢: أين ترى نفسك بعد ٣ سنوات؟ (طموح واقعي مرتبط بالشركة):',
        promptEn: 'Where do you see yourself in three years?',
        framework: 'General',
        keyPointsAr: [
          'أظهر الرغبة في النمو داخل نفس المجال أو الشركة',
          'اذكر هدفاً لتطوير مهاراتك ومساعدة الفريق',
          'تجنب الإجابات المشتتة مثل ترك المجال فوراً',
        ],
        rubricItemsAr: [
          'ربطتُ طموحي الشخصي بالنمو مع المؤسسة',
          'استخدمتُ صيغة مستقبل واضحة ومهذبة (I hope to / I aim to)',
        ],
        modelAnswerEn:
          'In three years, I hope to master my core responsibilities in this role, take on bigger projects, and become a reliable team member who mentors newer colleagues while growing alongside your company.',
        modelAnswerAr:
          'خلال ثلاث سنوات، آمل أن أتقن مهامي الأساسية في هذا الدور، وأتولى مشاريع أكبر، وأصبح عنصراً يعتمد عليه يوجّه الزملاء الجدد بينما أنمو مع شركتكم.',
        sampleKeywords: ['three years', 'hope to', 'master', 'reliable', 'growing'],
        explanationAr:
          'الشركات تحب الطموح الواقعي المرتبط بالاستمرار والمساهمة داخل الفريق.',
        difficulty: 'elementary',
        skillTag: 'career-goals',
      },
    ],
  },

  // =========================================================================
  // 8. MURAD LEVEL 2 CHECKPOINT (Grammar, Speaking, Prepositions, Past, Future)
  // =========================================================================
  {
    id: 'quiz-murad-l2-checkpoint',
    titleAr: 'تقييم مسار مراد المستوى ٢: المحادثة، حروف الجر، المضارع، والماضي',
    titleEn: 'Murad Level 2 Grammar & Speaking Checkpoint',
    descriptionAr:
      'مخصص للحلقات المنتقاة من كورس مراد المستوى الثاني (بدءاً من الحلقة ٣ حتى ٣٣): المضارع المستمر، حروف الجر، الماضي، Are you vs Do you، والمستقبل.',
    moduleTagAr: 'مسار مراد · المستوى ٢',
    dayHint: 2,
    relatedResourceIds: ['res-murad-highyield', 'res-murad-l2-full'],
    estMinutes: 14,
    passingScorePct: 70,
    questions: [
      {
        id: 'qm-1',
        type: 'mcq',
        promptAr: 'من درس مراد (الحلقة ١٩): متى نستخدم "Are you" ومتى نستخدم "Do you"؟',
        promptEn: 'Choose the grammatically correct interview question:',
        options: [
          'Are you work here?',
          'Do you ready for the interview?',
          'Are you comfortable working with international clients?',
          'Do you happy with this schedule?',
        ],
        correctIndex: 2,
        explanationAr:
          'نستخدم Are you مع الصفات والأسماء والأماكن والفعل+ing (Are you ready / Are you comfortable)، بينما نستخدم Do you مع الأفعال الأساسية بدون ing (Do you work / Do you speak).',
        difficulty: 'beginner',
        skillTag: 'are-you-vs-do-you',
      },
      {
        id: 'qm-2',
        type: 'mcq',
        promptAr: 'من درس مراد (الحلقة ٦ — المضارع المستمر): كيف تصف مشروعاً تعمل عليه هذه الأيام؟',
        promptEn: 'These days, I ___ on improving my spoken English for interviews.',
        options: ['work', 'am working', 'working', 'was work'],
        correctIndex: 1,
        explanationAr:
          'للتحدث عن نشاط مستمر هذه الفترة (these days / right now) نستخدم المضارع المستمر: (am/is/are + V-ing) أي I am working.',
        difficulty: 'beginner',
        skillTag: 'present-continuous',
      },
      {
        id: 'qm-3',
        type: 'fill',
        promptAr: 'من درس حروف الجر مع مراد (الحلقة ١٤): أكمل حروف الجر للوقت والمكان:',
        sentenceTemplate: 'The interview is ___ Monday ___ 10:00 AM ___ the main office.',
        wordBank: ['on', 'at', 'in', 'for', 'to', 'by'],
        acceptedAnswers: ['on at in', 'on at at'],
        correctAnswer: 'on ... at ... in',
        explanationAr:
          'قاعدة حروف الجر الذهبية: أيام الأسبوع تأخذ on (on Monday)، الساعات الدقيقة تأخذ at (at 10:00 AM)، والأماكن المغلقة أو المدن تأخذ in (in the main office).',
        hintAr: 'يوم = on، ساعة = at، مكان = in.',
        difficulty: 'beginner',
        skillTag: 'prepositions-time-place',
      },
      {
        id: 'qm-4',
        type: 'fix',
        promptAr: 'من درس الماضي مع مراد (الحلقة ١٣): صحح هذه الجملة عن خبرة الأسبوع الماضي:',
        incorrectSentence: 'Last week I go to the training and I meet the team leader.',
        acceptedAnswers: [
          'Last week I went to the training and I met the team leader.',
          'Last week, I went to the training and I met the team leader.',
          'Last week I went to the training and met the team leader.',
          'Last week, I went to the training and met the team leader.',
        ],
        modelCorrection: 'Last week, I went to the training and I met the team leader.',
        explanationAr:
          'وجود Last week يحتم استخدام الماضي البسيط: go تتحول إلى went، و meet تتحول إلى met.',
        difficulty: 'beginner',
        skillTag: 'past-simple',
      },
      {
        id: 'qm-5',
        type: 'mcq',
        promptAr: 'من درس المستقبل مع مراد (الحلقة ٢٠): أي عبارة تعبر عن وعد أو التزام مهني سريع؟',
        promptEn: 'Choose the natural response to "Can you send your portfolio today?"',
        options: [
          "Sure, I'll send it right after our call.",
          "Sure, I sending it right after our call.",
          "Sure, I won't to send it.",
          'Sure, I will sent it.',
        ],
        correctIndex: 0,
        explanationAr:
          'نستخدم (I’ll + الفعل في المصدر) عند اتخاذ قرار سريع أو قطع وعد مباشر أثناء المحادثة، ولا نضيف to أو تصريفاً ماضياً بعد will.',
        difficulty: 'beginner',
        skillTag: 'future-will',
      },
      {
        id: 'qm-6',
        type: 'mcq',
        promptAr: 'من حلقة مراد (الحلقة ١١ — أذكى طريقة لتطوير مهارة التحدث): ما السر الأهم لاكتساب الطلاقة؟',
        promptEn: 'Which habit builds speaking fluency fastest?',
        options: [
          'Memorizing single words without context',
          'Thinking and practicing out loud in full everyday sentences',
          'Waiting until you know 10,000 words before speaking',
          'Reading grammar charts silently for months',
        ],
        correctIndex: 1,
        explanationAr:
          'التدريب بصوت مسموع على جمل كاملة متكررة يكسر حاجز التردد ويجعل استدعاء الجملة تلقائياً عند الكلام.',
        difficulty: 'beginner',
        skillTag: 'speaking-habit',
      },
      {
        id: 'qm-7',
        type: 'interview_prompt',
        promptAr: 'تطبيق حلقة ٣٢ من مراد (كيف تعرف عن نفسك باحتراف): اكتب تعريفك الكامل باستخدام جملة مضارع مستمر، جملة ماضٍ، وجملة مستقبل:',
        promptEn: 'Introduce yourself combining what you are doing now, what you did before, and what you will bring next.',
        framework: 'Present-Past-Future',
        keyPointsAr: [
          'جملة مضارع مستمر أو بسيط لحالتك الحالية',
          'جملة ماضٍ بسيطة صحيحة الفعل',
          'جملة مستقبل بـ I’ll / I hope to',
        ],
        rubricItemsAr: [
          'وظّفتُ حروف الجر (in / at / on / for) بدقة',
          'صغتُ الماضي البسيط والمستقبل بدون أخطاء',
        ],
        modelAnswerEn:
          'Hello! Right now, I am developing my skills in project coordination. Last year, I worked for a small agency where I organized client schedules. In this role, I’ll bring strong reliability and clear communication from day one.',
        modelAnswerAr:
          'مرحباً! حالياً أعمل على تطوير مهاراتي في تنسيق المشاريع. في العام الماضي عملت لدى وكالة صغيرة حيث نظمتُ جداول العملاء. في هذا الدور سأجلب معي الاعتمادية العالية والتواصل الواضح منذ اليوم الأول.',
        sampleKeywords: ['right now', 'last year', 'worked', "i'll", 'day one'],
        explanationAr:
          'ربط قواعد مراد الثلاثة (المضارع + الماضي + المستقبل) في إجابة واحدة هو جوهر التعريف الشخصي السليم.',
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
    titleAr: 'تقييم مسار ZAmericanEnglish: الاستماع السريع ومحادثات المطار والسفر',
    titleEn: 'ZAmericanEnglish Listening & Travel Conversation Checkpoint',
    descriptionAr:
      'يغطي أساسيات الاستماع من كورس تقوية الاستماع، بالإضافة لعبارات المطار والطائرة وضابط الجوازات من كورس المحادثة المستوى ١ (مفيد لمقابلات السفر والتأشيرة).',
    moduleTagAr: 'ZAmerican · الاستماع والمحادثة',
    dayHint: 4,
    relatedResourceIds: ['res-zamerican-listening', 'res-zamerican-conversation'],
    estMinutes: 14,
    passingScorePct: 70,
    questions: [
      {
        id: 'qz-1',
        type: 'mcq',
        promptAr: 'من حلقة المطار (82a1udwePtk — المحادثة ١): ماذا تقول لموظف المطار لتسجيل أمتعتك والحصول على بطاقة الصعود؟',
        promptEn: 'At the airport check-in counter, what is the polite phrase to hand over your ticket?',
        options: [
          'Give me the plane chair now.',
          'Hello, I would like to check in for my flight and check this bag, please.',
          'Where is the pilot?',
          'I want to buy the airplane.',
        ],
        correctIndex: 1,
        explanationAr:
          'فعل check in يعني تسجيل الدخول/الوصول للرحلة، وcheck a bag يعني تسليم الحقيبة للشحن، بينما carry-on هي الحقيبة التي تصعد معك للطائرة.',
        difficulty: 'beginner',
        skillTag: 'airport-checkin',
      },
      {
        id: 'qz-2',
        type: 'mcq',
        promptAr: 'من حلقة ضابط الجوازات (XGUi081D_xk — المحادثة ٣): إذا سألك الضابط أو قنصل السفارة "What is the purpose of your visit?" ما الإجابة الصحيحة؟',
        promptEn: 'Choose the clearest answer to "What is the purpose of your visit?"',
        options: [
          'I am here for a job interview and a business conference for five days.',
          'My passport is blue.',
          'Because the flight was cheap.',
          'I don’t know maybe forever.',
        ],
        correctIndex: 0,
        explanationAr:
          'عند ضابط الجوازات أو مقابلة التأشيرة يجب تحديد الغرض والمدة بوضوح: (for business / for tourism / for study / for a job interview) مع ذكر المدة المتوقعة.',
        difficulty: 'beginner',
        skillTag: 'visa-passport-control',
      },
      {
        id: 'qz-3',
        type: 'fill',
        promptAr: 'أكمل العبارة الصحيحة لطلب مقعد بجانب النافذة أو الممر في الطائرة (الحلقة ٢):',
        sentenceTemplate: 'May I have a ___ seat or an ___ seat, please?',
        wordBank: ['window', 'aisle', 'kitchen', 'driver', 'bag'],
        acceptedAnswers: ['window aisle', 'aisle window'],
        correctAnswer: 'window ... aisle',
        explanationAr:
          'المقعد بجانب النافذة اسمه window seat، والمقعد بجانب الممر اسمه aisle seat (حرف s لا يُنطق في aisle — تُنطق آيل).',
        difficulty: 'beginner',
        skillTag: 'airplane-vocab',
      },
      {
        id: 'qz-4',
        type: 'fix',
        promptAr: 'صحح الخطأ الشائع في إجابة المدة عند ضابط الجوازات أو التأشيرة:',
        incorrectSentence: 'I will stay here during two weeks for visit my friend.',
        acceptedAnswers: [
          'I will stay here for two weeks to visit my friend.',
          "I'll stay here for two weeks to visit my friend.",
          'I am staying here for two weeks to visit my friend.',
          'I will stay here for two weeks.',
        ],
        modelCorrection: 'I will stay here for two weeks to visit my friend.',
        explanationAr:
          'مع المدة الزمنية نستخدم for (وليس during): فنقول (for two weeks). وللغرض قبل الفعل نستخدم (to + المصدر): فنقول (to visit) وليس (for visit).',
        hintAr: 'المدة = for، والغرض قبل الفعل = to.',
        difficulty: 'elementary',
        skillTag: 'for-vs-during',
      },
      {
        id: 'qz-5',
        type: 'mcq',
        promptAr: 'من كورس تقوية الاستماع (ZAmericanEnglish): لماذا قد تجد صعوبة في فهم المتحدث الأصلي رغم معرفتك للكلمات مكتوبة؟',
        promptEn: 'Why do learners miss words they already know in writing?',
        options: [
          'Native speakers connect words together (connected speech) and reduce unstressed sounds.',
          'Because English speakers never use verbs.',
          'Because spelling never changes pronunciation.',
          'Because you must translate word by word faster.',
        ],
        correctIndex: 0,
        explanationAr:
          'ربط الكلمات والاختزال الصوتي (مثل want to → wanna أو what are you → whatcha) هو سبب صعوبة الاستماع؛ لذا تدريب الأذن على العبارات المتصلة يحل المشكلة.',
        difficulty: 'elementary',
        skillTag: 'listening-mastery',
      },
      {
        id: 'qz-6',
        type: 'mcq',
        promptAr: 'من حلقة استقبال الضيف (JDgnAh9WtNQ — المحادثة ٤): كيف ترحب بزميل أو ضيف وصل للتو؟',
        promptEn: 'Which greeting sounds warm and natural when welcoming someone?',
        options: [
          'Why are you late?',
          'Welcome! How was your flight? Let me help you with your luggage.',
          'Show me your ID right now.',
          'Go sit over there alone.',
        ],
        correctIndex: 1,
        explanationAr:
          'السؤال اللطيف (How was your flight / trip?) وعرض المساعدة عبارة ترحيب احترافية سواء في المطار أو عند استقبال ضيوف الشركة.',
        difficulty: 'beginner',
        skillTag: 'polite-welcoming',
      },
      {
        id: 'qz-7',
        type: 'interview_prompt',
        promptAr: 'تدريب مقابلة السفر/التأشيرة والانطلاق بالمحادثة: أجب بوضوح عن غرض زيارتك، مدة إقامتك، ومكان سكنك:',
        promptEn: 'What is the purpose of your trip, and how long do you plan to stay?',
        framework: 'General',
        keyPointsAr: [
          'حدد الغرض بدقة (عمل، مقابلة، دراسة، أو سياحة)',
          'اذكر المدة بحرف الجر for',
          'اذكر خطتك للعودة أو مكان إقامتك بثقة',
        ],
        rubricItemsAr: [
          'استخدمتُ for مع المدة الزمنية وليس during',
          'استخدمتُ to + الفعل للغرض',
          'كانت الإجابة قصيرة وواضحة ومباشرة',
        ],
        modelAnswerEn:
          'I am visiting London for ten days to attend an in-person job interview and a short training workshop. I will be staying at a hotel near the city center, and my return flight is booked for December 15th.',
        modelAnswerAr:
          'أزور لندن لمدة عشرة أيام لحضور مقابلة عمل شخصية وورشة تدريب قصيرة. سأقيم في فندق قرب وسط المدينة، ورحلة عودتي محجوزة ليوم ١٥ ديسمبر.',
        sampleKeywords: ['for', 'to attend', 'staying', 'return flight'],
        explanationAr:
          'الوضوح والاختصار مع ذكر تفاصيل محددة (المدة + الغرض + العودة) هو سر النجاح في مقابلات السفر والمطار.',
        difficulty: 'beginner',
        skillTag: 'visa-interview-drill',
      },
    ],
  },

  // =========================================================================
  // 10. AHMAD YAGHI 100-HOUR COURSE CHECKPOINT (Optional Segments)
  // =========================================================================
  {
    id: 'quiz-ahmad-yaghi-checkpoint',
    titleAr: 'تقييم مقاطع كورس الـ ١٠٠ ساعة (أحمد ياغي): التأسيس، المفردات، وتحليل الجملة',
    titleEn: 'Ahmad Yaghi 100h Course Checkpoint',
    descriptionAr:
      'يقيس استيعابك لمقاطع التأسيس، ماراثون الـ ٥٠٠ كلمة والـ ١٠٠٠ جملة، وتحليل الجملة من فيديو الـ ١٠٠ ساعة.',
    moduleTagAr: 'أحمد ياغي · ١٠٠ ساعة',
    dayHint: 5,
    relatedResourceIds: ['res-ahmad-yaghi-100h'],
    estMinutes: 12,
    passingScorePct: 70,
    questions: [
      {
        id: 'qay-1',
        type: 'mcq',
        promptAr: 'من قسم التأسيس وتحليل الجملة: ما الترتيب القياسي للجملة الخبرية الإنجليزية السليمة؟',
        promptEn: 'Choose the sentence with proper English word order (Subject + Verb + Object + Place + Time):',
        options: [
          'Yesterday at the office I finished the report.',
          'I finished the report at the office yesterday.',
          'Finished I the report yesterday office.',
          'The report I finished yesterday at office.',
        ],
        correctIndex: 1,
        explanationAr:
          'الترتيب الأساسي للجملة الإنجليزية هو: الفاعل (I) + الفعل (finished) + المفعول (the report) + المكان (at the office) + الزمان (yesterday).',
        difficulty: 'beginner',
        skillTag: 'sentence-structure',
      },
      {
        id: 'qay-2',
        type: 'fix',
        promptAr: 'من مقطع تحليل الجملة: أعد ترتيب هذه الجملة المأثورة عن الترجمة الحرفية من العربية:',
        incorrectSentence: 'Always I check my emails before the morning meeting.',
        acceptedAnswers: [
          'I always check my emails before the morning meeting.',
          'I always check my emails before the morning meeting',
        ],
        modelCorrection: 'I always check my emails before the morning meeting.',
        explanationAr:
          'ظروف التكرار مثل always و usually تأتي في الإنجليزية بين الفاعل والفعل الأساسي (I always check) وليس قبل الفاعل كما في العربية.',
        hintAr: 'ضع always بعد الفاعل مباشرة.',
        difficulty: 'elementary',
        skillTag: 'adverb-placement',
      },
      {
        id: 'qay-3',
        type: 'fill',
        promptAr: 'من ماراثون الـ ٥٠٠ كلمة والـ ١٠٠٠ جملة اليومية: أكمل الفعل المهني المناسب للوفاء بالموعد:',
        sentenceTemplate: 'We always ___ our project deadlines and ___ clearly with clients.',
        wordBank: ['meet', 'communicate', 'eat', 'drive', 'sleep'],
        acceptedAnswers: ['meet communicate'],
        correctAnswer: 'meet ... communicate',
        explanationAr:
          'نقول (meet a deadline) بمعنى الالتزام بالموعد النهائي دون تأخير، و(communicate clearly) بمعنى التواصل بوضوح.',
        difficulty: 'elementary',
        skillTag: 'core-collocations',
      },
      {
        id: 'qay-4',
        type: 'mcq',
        promptAr: 'ما الفائدة العملية من تقسيم فيديو الـ ١٠٠ ساعة إلى مقاطع (٤٥–٦٠ دقيقة) قبل المقابلة؟',
        promptEn: 'How should you use a 100-hour mega course during a tight 7-day interview prep?',
        options: [
          'Try to watch all 103 hours before Saturday without sleeping',
          'Pick only targeted 50-minute speaking/sentence-analysis segments to patch specific gaps',
          'Start from minute 0 and stop after the ads',
          'Never practice speaking out loud',
        ],
        correctIndex: 1,
        explanationAr:
          'الأسلوب الذكي هو استهداف مقاطع التحدث (Speaking A1/A2/B1) وتحليل الجملة فقط لسد نقاط ضعفك دون إضاعة وقتك الثمين.',
        difficulty: 'beginner',
        skillTag: 'study-strategy',
      },
      {
        id: 'qay-5',
        type: 'mcq',
        promptAr: 'اختر الجملة الصحيحة من تراكيب مستوى A2–B1 للحديث عن تطوير الذات:',
        promptEn: 'Pick the natural B1-level sentence:',
        options: [
          'I want improve my English for get job good.',
          'I want to improve my English in order to grow professionally.',
          'I wanting to improved my English.',
          'Me want better English for working.',
        ],
        correctIndex: 1,
        explanationAr:
          'بعد want نضع (to + المصدر) فنقول want to improve، ونستخدم (in order to + المصدر) لبيان الهدف الاحترافي.',
        difficulty: 'elementary',
        skillTag: 'infinitive-purpose',
      },
      {
        id: 'qay-6',
        type: 'interview_prompt',
        promptAr: 'تطبيق من ماراثون احكي معي والتحدث B1: صف روتين يوم عملك أو دراستك المثالي في ٤ جمل مرتبة زمنياً:',
        promptEn: 'Describe your typical workday or study routine and how you stay organized.',
        framework: 'General',
        keyPointsAr: [
          'استخدم ترتيب الجملة الإنجليزي السليم (فاعل + فعل + مفعول)',
          'وظّف ظرف تكرار واحد في موضعه الصحيح (always / usually)',
          'اختم بجملة عن الالتزام بالمواعيد (meet deadlines)',
        ],
        rubricItemsAr: [
          'وضعتُ ظرف التكرار بعد الفاعل مباشرة',
          'تجنبتُ الترجمة الحرفية من العربية',
        ],
        modelAnswerEn:
          'I usually start my morning by reviewing my priority list and checking urgent emails. During the day, I focus on core tasks and communicate regularly with my teammates. Before finishing, I always update our progress tracker so we meet every deadline smoothly.',
        modelAnswerAr:
          'عادةً أبدأ صباحي بمراجعة قائمة أولوياتي وتفقد الرسائل العاجلة. خلال اليوم أركز على المهام الأساسية وأتواصل بانتظام مع زملائي. وقبل الانتهاء أحدثُ دائماً متتبع التقدم لنلتزم بكل موعد تسليم بسلاسة.',
        sampleKeywords: ['usually', 'start', 'during the day', 'always', 'deadline'],
        explanationAr:
          'القدرة على وصف يومك بترتيب زمني واضح تعكس عقلية منظمة أمام أي محاور.',
        difficulty: 'elementary',
        skillTag: 'routine-fluency',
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
