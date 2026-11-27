import type {
  CefrLevel,
  FreeBookResource,
  InteractiveLesson,
  PostVideoQuizQuestion,
  VideoResource,
} from '@/types/coach';

/**
 * Curated Free Internet Books, Open ESL Textbooks, Graded Readers, Printable PDFs,
 * and Diverse Video Prescriptions (2026 Verified Open Educational Resources).
 * Used so Hossam is never limited only to his original playlist — his Personal Teacher
 * assigns the best matching video + reading book/file + post-video comprehension check.
 */

export const FREE_ENGLISH_BOOKS_LIBRARY: FreeBookResource[] = [
  {
    id: 'book-voa-level1-pdf',
    titleAr: 'كتاب دروس المبتدئين الكامل — VOA Let\'s Learn English (٥٢ درساً PDF)',
    titleEn: "VOA Let's Learn English Level 1 — Complete Lesson Plans PDF",
    sourceName: 'VOA Learning English (Official Public Resource)',
    cefrLevel: 'A0',
    format: 'pdf',
    domain: 'general',
    url: 'https://gdb.voanews.com/e11bf06e-683e-4f6e-94ea-53c7e39124c8.pdf',
    descriptionAr:
      'ملف PDF مجاني ورسمي يحتوي على ٥٢ درساً متدرجاً من الصفر مع حوارات مكتوبة، كلمات جديدة، وأوراق تدريب قابلة للطباعة.',
    chaptersHintAr: 'ابدأ بالوحدة ١–٥ للتحيات والأرقام والضمائر البسيطة.',
    estMinutes: 20,
    isDownloadablePdf: true,
  },
  {
    id: 'book-voa-guide-pdf',
    titleAr: 'دليل المبتدئ: كيف تبدأ مع سلسلة Let\'s Learn English (PDF)',
    titleEn: "Let's Learn English Level 1 How-to Guide PDF",
    sourceName: 'VOA Learning English',
    cefrLevel: 'A0',
    format: 'pdf',
    domain: 'listening',
    url: 'https://gdb.voanews.com/148dda05-359c-49fd-be60-f8b3e8e2f418.pdf',
    descriptionAr:
      'كتيّب تمهيدي سريع يشرح خطة الدراسة اليومية بالصوت والنص للمبتدئين من الصفر.',
    chaptersHintAr: 'قراءة سريعة في ١٠ دقائق قبل أول حصة استماع.',
    estMinutes: 10,
    isDownloadablePdf: true,
  },
  {
    id: 'book-libretexts-grammar-slides',
    titleAr: 'كتاب شرائح القواعد المفتوح لدارسي الإنجليزية (Grammar Slides — LibreTexts)',
    titleEn: 'Grammar Slides for English Learners (Ferguson / LibreTexts)',
    sourceName: 'Humanities LibreTexts (Open Textbook)',
    cefrLevel: 'A1',
    format: 'web_book',
    domain: 'grammar',
    url: 'https://human.libretexts.org/Bookshelves/Languages/English_as_a_Second_Language/Grammar_Slides_for_English_Learners_(Ferguson)',
    descriptionAr:
      'مرجع بصري مفتوح المصدر يشرح الضمائر، أفعال الكينونة be، المضارع البسيط، وأدوات النفي والأسئلة بأمثلة واضحة.',
    chaptersHintAr: 'فصل Be Verbs & Present Simple التمهيدي.',
    estMinutes: 18,
  },
  {
    id: 'book-british-council-a1-reading',
    titleAr: 'مكتبة قراءة A1 المبتدئين — المجلس الثقافي البريطاني (British Council)',
    titleEn: 'British Council LearnEnglish — A1 Reading Modules',
    sourceName: 'British Council LearnEnglish',
    cefrLevel: 'A1',
    format: 'web_book',
    domain: 'reading',
    url: 'https://learnenglish.britishcouncil.org/skills/reading/a1-reading',
    descriptionAr:
      'نصوص قصيرة واقعية (بطاقات، رسائل، جداول، إعلانات) بمستوى A1 مع تمارين فهم تفاعلية مجانية.',
    chaptersHintAr: 'اختر موضوعاً قصيراً يومياً وحل أسئلة الفهم أسفل النص.',
    estMinutes: 15,
  },
  {
    id: 'book-voa-level2-pdf',
    titleAr: 'كتاب المستوى الثاني للمحادثة والعمل — VOA Level 2 Complete PDF',
    titleEn: "VOA Let's Learn English Level 2 — Complete Lesson Plans PDF",
    sourceName: 'VOA Learning English',
    cefrLevel: 'A2',
    format: 'pdf',
    domain: 'work_tech',
    url: 'https://gdb.voanews.com/998a714a-6437-422c-842c-29afbceffa89.pdf',
    descriptionAr:
      'كتاب PDF مجاني كامل يضم أكثر من ٥٠ حصة لمواقف العمل، السفر، التكنولوجيا، والتخطيط اليومي بمستوى A2.',
    chaptersHintAr: 'ممتاز بعد إتقان حروف الجر والماضي البسيط.',
    estMinutes: 25,
    isDownloadablePdf: true,
  },
  {
    id: 'book-read-stories-pdf',
    titleAr: 'قصص قصيرة متدرجة A1–B1 مع ملفات PDF وأسئلة فهم',
    titleEn: 'Read Stories & Learn English — A1 to B1 Printable Stories PDF',
    sourceName: 'Read Stories & Learn English',
    cefrLevel: 'A2',
    format: 'graded_reader',
    domain: 'reading',
    url: 'https://readstories-learnenglish.com',
    descriptionAr:
      'قصص قصيرة ممتعة مكتوبة بلغة مبسطة وفق مستويات CEFR مع روابط تحميل PDF وأسئلة استيعاب فورية.',
    chaptersHintAr: 'ابدأ بقصة من قسم A1 ثم انتقل إلى قصص A2 القصيرة.',
    estMinutes: 15,
    isDownloadablePdf: true,
  },
  {
    id: 'book-english-e-reader',
    titleAr: 'مكتبة الكتب المصنّفة بالصوت (English e-Reader: A1 حتى B1)',
    titleEn: 'English e-Reader — Graded Books with Audio (CEFR A1–B1)',
    sourceName: 'English e-Reader',
    cefrLevel: 'A2',
    format: 'graded_reader',
    domain: 'listening',
    url: 'https://english-e-reader.net',
    descriptionAr:
      'مكتبة ضخمة للكتب المبصّطة والمقسمة حسب مستواك (Starter A1 / Elementary A2 / Intermediate B1) مع مشغل صوت مجاني.',
    chaptersHintAr: 'صفّ الكتب على مستوى Elementary A1-A2 واقرأ مع الصوت.',
    estMinutes: 20,
  },
  {
    id: 'book-libretexts-people-places',
    titleAr: 'كتاب المهارات المتكاملة للمتوسط: People and Places (B1 Open Book)',
    titleEn: 'People and Places — Integrated Skills Module (Ferguson / LibreTexts)',
    sourceName: 'Humanities LibreTexts',
    cefrLevel: 'B1',
    format: 'web_book',
    domain: 'reading',
    url: 'https://human.libretexts.org/Bookshelves/Languages/English_as_a_Second_Language/People_and_Places_-_An_Intermediate_Integrated-Skills_Module_for_English_Learners_(Ferguson)',
    descriptionAr:
      'كتاب جامعي مفتوح المصدر يربط القراءة والمفردات والكتابة والنقاش للانتقال بثبات نحو مستوى B1.',
    chaptersHintAr: 'فصول التواصل الثقافي وبناء الفقرات الواضحة.',
    estMinutes: 25,
  },
  {
    id: 'book-libretexts-esl-composition',
    titleAr: 'كتاب الكتابة الاحترافية وبناء الفقرات (ESL Composition Open Textbook)',
    titleEn: 'Advanced Community College ESL Composition (Perez et al. / LibreTexts)',
    sourceName: 'Humanities LibreTexts',
    cefrLevel: 'B1',
    format: 'web_book',
    domain: 'work_tech',
    url: 'https://human.libretexts.org/Bookshelves/Languages/English_as_a_Second_Language/Advanced_Community_College_ESL_Composition_-_An_Integrated_Skills_Approach_(Perez_et_al.)',
    descriptionAr:
      'مرجع مفتوح لتعلم ربط الجمل، الكتابة التقريرية، وتقارير العمل والمراسلات المهنية بإنجليزية متماسكة.',
    chaptersHintAr: 'اقرأ فصول أدوات الربط وبناء الفقرة العملية.',
    estMinutes: 25,
  },
  {
    id: 'book-open-textbook-library-esl',
    titleAr: 'فهرس الكتب الأكاديمية المفتوحة ESL (Open Textbook Library)',
    titleEn: 'University of Minnesota Open Textbook Library — ESL Catalog',
    sourceName: 'Open Textbook Library',
    cefrLevel: 'A0-B1',
    format: 'web_book',
    domain: 'general',
    url: 'https://open.umn.edu/opentextbooks/subjects/english-as-a-second-language',
    descriptionAr:
      'بوابة جامعية معتمدة تضم كتباً كاملة مجانية في القواعد والمحادثة والكتابة قابلة للتصفح أو التحميل PDF.',
    chaptersHintAr: 'استخدمه كمرجع توسعي لأي قاعدة أو مهارة إضافية.',
    estMinutes: 20,
    isDownloadablePdf: true,
  },
  {
    id: 'book-7esl-reference-charts',
    titleAr: 'أطلس المفردات المصوّر وجداول القواعد PDF (7ESL)',
    titleEn: '7ESL Picture Dictionaries & Printable ESL Grammar PDFs',
    sourceName: '7ESL Free Resources',
    cefrLevel: 'A0-B1',
    format: 'pdf',
    domain: 'grammar',
    url: 'https://7esl.com',
    descriptionAr:
      'موسوعة بصرية سريعة للمفردات اليومية، حروف الجر المصورة، والأفعال المركبة مع ملخصات PDF مجانية.',
    chaptersHintAr: 'ممتاز لحفظ حروف الجر (in/on/at) والأفعال بالصور.',
    estMinutes: 12,
    isDownloadablePdf: true,
  },
  {
    id: 'book-standard-ebooks-librivox',
    titleAr: 'كتب كلاسيكية مبسطة مجانية + كتب صوتية بصوت بشري (Standard Ebooks & LibriVox)',
    titleEn: 'Standard Ebooks & LibriVox Free Audio Literature',
    sourceName: 'Standard Ebooks / LibriVox',
    cefrLevel: 'B1',
    format: 'audio_book',
    domain: 'listening',
    url: 'https://standardebooks.org',
    descriptionAr:
      'كتب عامة منسقة مجاناً بالكامل مع إمكانية الاستماع لقراءاتها البشرية عبر LibriVox لتقوية أذنك.',
    chaptersHintAr: 'استمع لفصل قصير ١٠ دقائق بالتوازي مع قراءة النص.',
    estMinutes: 20,
  },
  {
    id: 'book-collectedny-esl-readers',
    titleAr: 'كتب القراءة التأسيسية للمبتدئين من الصفر (CollectEdNY ESL Literacy Readers)',
    titleEn: 'CollectEdNY ESL Literacy Readers (Printable Beginner Stories PDF)',
    sourceName: 'CollectEdNY Open Literacy',
    cefrLevel: 'A0',
    format: 'pdf',
    domain: 'reading',
    url: 'https://www.collectedny.org/framework/esl-literacy-readers/',
    descriptionAr:
      'سلسلة قصص قصيرة جداً ومصورة مخصصة للمبتدئين من الصفر A0 مع ملفات PDF مجانية قابلة للطباعة وتدريبات مفردات بسيطة.',
    chaptersHintAr: 'ابدأ بقصص المستوى الأول ذات الجمل القصيرة والصور الواضحة.',
    estMinutes: 15,
    isDownloadablePdf: true,
  },
  {
    id: 'book-american-english-everyday-pdf',
    titleAr: 'كتاب المحادثات اليومية الأمريكية PDF (American English — US Dept of State)',
    titleEn: 'American English — Everyday Conversations PDF (US Dept of State)',
    sourceName: 'American English (americanenglish.state.gov)',
    cefrLevel: 'A1',
    format: 'pdf',
    domain: 'general',
    url: 'https://americanenglish.state.gov/resources/everyday-conversations-learning-american-english',
    descriptionAr:
      'كتاب رسمي مجاني PDF من وزارة الخارجية الأمريكية يضم حوارات الحياة اليومية (التحية، الهاتف، التسوق، الطبيب، العمل) مع ملاحظات نطق.',
    chaptersHintAr: 'حوارات قصيرة جاهزة للترديد بصوت عالٍ مع المعلمة الصوتية.',
    estMinutes: 20,
    isDownloadablePdf: true,
  },
  {
    id: 'book-voa-word-book',
    titleAr: 'قاموس الكلمات الأساسية ١٥٠٠ كلمة بالصوت و PDF (VOA Learning English Word Book)',
    titleEn: 'VOA Learning English Word Book (1,500 Core Words & Definitions)',
    sourceName: 'VOA Learning English',
    cefrLevel: 'A1',
    format: 'pdf',
    domain: 'general',
    url: 'https://learningenglish.voanews.com/p/6021.html',
    descriptionAr:
      'القاموس المجاني الرسمي لأهم ١٥٠٠ كلمة في الإنجليزية المبسطة (VOA Special English) مع أمثلة وشرح واضح لكل كلمة.',
    chaptersHintAr: 'راجع ١٠ كلمات يومياً واربطها بجملة من حياتك وشغلك.',
    estMinutes: 15,
    isDownloadablePdf: true,
  },
  {
    id: 'book-elllo-listening',
    titleAr: 'مكتبة الاستماع العالمية ELLLO.org (أكثر من ٣٠٠٠ حوار بالنص والاختبار)',
    titleEn: 'ELLLO.org — English Listening Lesson Library Online (Audio + Scripts)',
    sourceName: 'ELLLO.org',
    cefrLevel: 'A1',
    format: 'audio_book',
    domain: 'listening',
    url: 'https://www.elllo.org/',
    descriptionAr:
      'أكبر منصة مجانية مجربة للاستماع المتدرج (Beginner A1 حتى Upper-Intermediate B1+) مع نصوص حوارات حقيقية، ملفات صوت، واختبارات فهم فورية.',
    chaptersHintAr: 'اختر One Minute English أو Mixer حسب مستواك واستمع مع إخفاء النص أولاً.',
    estMinutes: 15,
  },
  {
    id: 'book-news-in-levels',
    titleAr: 'أخبار العالم بـ ٣ مستويات سهلة بالصوت (News in Levels — L1 / L2 / L3)',
    titleEn: 'News in Levels — Daily World News at CEFR Levels 1, 2 & 3',
    sourceName: 'News in Levels',
    cefrLevel: 'A0-B1',
    format: 'graded_reader',
    domain: 'reading',
    url: 'https://www.newsinlevels.com/',
    descriptionAr:
      'نفس الخبر اليومي مكتوب ومقروء بـ ٣ مستويات متدرجة (المستوى ١ للمبتدئين حتى ١٠٠٠ كلمة، المستوى ٢، والمستوى ٣ للوصول إلى B1) مع تسجيل صوتي.',
    chaptersHintAr: 'اقرأ الخبر بالمستوى 1 أولاً، ثم انتقل للمستوى 2 لملاحظة المفردات الجديدة.',
    estMinutes: 12,
  },
  {
    id: 'book-libretexts-esl-bookshelves',
    titleAr: 'مكتبة الكتب الجامعية المفتوحة ESL كاملة (Humanities LibreTexts — ESL Bookshelves)',
    titleEn: 'Humanities LibreTexts — Open ESL Textbooks Bookshelves',
    sourceName: 'Humanities LibreTexts',
    cefrLevel: 'A0-B1',
    format: 'web_book',
    domain: 'grammar',
    url: 'https://human.libretexts.org/Bookshelves/Languages/English_as_a_Second_Language',
    descriptionAr:
      'فهرس مفتوح المصدر بالكامل يضم عشرات الكتب المجانية في القواعد، القراءة الأكاديمية، النطق، والكتابة المهنية من A0 حتى B2.',
    chaptersHintAr: 'تصفح أي كتاب أو صدّر فصوله مجاناً كمرجع مفتوح.',
    estMinutes: 25,
    isDownloadablePdf: true,
  },
  {
    id: 'book-youglish-pronunciation',
    titleAr: 'مختبر النطق من الواقع الحي — YouGlish (سماع الكلمة في آلاف الفيديوهات)',
    titleEn: 'YouGlish — Hear Any English Phrase in Real Native Videos',
    sourceName: 'YouGlish',
    cefrLevel: 'A0-B1',
    format: 'audio_book',
    domain: 'listening',
    url: 'https://youglish.com/english',
    descriptionAr:
      'ابحث عن أي كلمة أو تعبير إنجليزي واسمعه فوراً بصوت متحدثين أصليين (أمريكي US أو بريطاني UK) داخل آلاف المقاطع الواقعية مع الترجمة النصية.',
    chaptersHintAr: 'جرّب البحث عن عباراتك الصعبة أو مصطلحات شغلك مع تفعيل فلتر US.',
    estMinutes: 10,
  },
  {
    id: 'book-british-council-skills',
    titleAr: 'بوابة مهارات المجلس الثقافي البريطاني (British Council LearnEnglish Skills)',
    titleEn: 'British Council LearnEnglish — Listening, Reading & Speaking Skills',
    sourceName: 'British Council LearnEnglish',
    cefrLevel: 'A2',
    format: 'web_book',
    domain: 'listening',
    url: 'https://learnenglish.britishcouncil.org/skills',
    descriptionAr:
      'تمارين مجانية مصنفة بدقة من A1 حتى B2 في الاستماع، القراءة، التحدث، والكتابة مع نصوص مفرغة وأسئلة تصحيح فورية.',
    chaptersHintAr: 'ابدأ بقسم A2 Listening ثم جرّب تمارين B1 Reading.',
    estMinutes: 20,
  },
  {
    id: 'book-cambridge-write-improve',
    titleAr: 'مصحح الكتابة المجاني بالذكاء الاصطناعي من كامبريدج (Cambridge Write & Improve)',
    titleEn: 'Cambridge Write & Improve — Instant AI Writing & CEFR Grader',
    sourceName: 'University of Cambridge (ELiT)',
    cefrLevel: 'A0-B1',
    format: 'web_book',
    domain: 'work_tech',
    url: 'https://writeandimprove.com/',
    descriptionAr:
      'أقوى منصة مجانية رسمية من جامعة كامبريدج: اكتب فقرة أو إيميل عمل واحصل خلال ثوانٍ على تصحيح دقيق للأخطاء وتقييم مستواك CEFR.',
    chaptersHintAr: 'اختر مستوى Beginner أو Work & Study وأرسل فقرة من ٣–٥ جمل يومياً.',
    estMinutes: 15,
  },
  {
    id: 'book-breaking-news-english',
    titleAr: 'أخبار متدرجة بـ ٧ مستويات مع ملفات PDF وصوت — Breaking News English',
    titleEn: 'Breaking News English — 7-Level Graded News Lessons (PDF + Multi-Speed Audio)',
    sourceName: 'Breaking News English',
    cefrLevel: 'A0-B1',
    format: 'pdf',
    domain: 'reading',
    url: 'https://breakingnewsenglish.com/',
    descriptionAr:
      'آلاف الدروس اليومية المتدرجة من المستوى ٠ للمبتدئين حتى المستوى ٦، مع ملفات PDF مجانية للطباعة (صفحتين أو ٢٦ صفحة) وتسجيلات أمريكية وبريطانية بسرعة قابلة للتعديل.',
    chaptersHintAr: 'ابدأ بـ Level 0 أو Level 1 وحمّل ملف 2-Page Mini Lesson PDF.',
    estMinutes: 20,
    isDownloadablePdf: true,
  },
  {
    id: 'book-bbc-6-minute-english',
    titleAr: 'سلسلة BBC 6 Minute English — صوت + تفريغ نصي + قائمة مفردات',
    titleEn: 'BBC Learning English — 6 Minute English (Audio, Script & PDF)',
    sourceName: 'BBC Learning English',
    cefrLevel: 'A2',
    format: 'audio_book',
    domain: 'listening',
    url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
    descriptionAr:
      'مناقشات حقيقية مدتها ٦ دقائق حول الحياة والتقنية والعمل مع تفريغ نصي كامل، شرح الكلمات الجديدة، وملف PDF مجاني لكل حلقة.',
    chaptersHintAr: 'استمع للحلقة ٦ دقائق مع قراءة النص مرة ثم أعد سماعها بدون النظر.',
    estMinutes: 12,
    isDownloadablePdf: true,
  },
  {
    id: 'book-randall-esl-lab',
    titleAr: 'مختبر راندال التفاعلي للاستماع الواقعي — Randall ESL Cyber Listening Lab',
    titleEn: "Randall's ESL Cyber Listening Lab — Easy to Difficult Real Dialogues",
    sourceName: "Randall's ESL Lab",
    cefrLevel: 'A1',
    format: 'audio_book',
    domain: 'listening',
    url: 'https://www.esl-lab.com/',
    descriptionAr:
      'من أشهر المكتبات الصوتية المجانية في العالم: حوارات يومية (مطار، طبيب، مقابلة عمل، تقنية) مقسمة إلى Easy / Intermediate / Difficult مع نص واختبار فوري.',
    chaptersHintAr: 'اختر قسم Easy أولاً واستمع ثم أجب عن أسئلة الاختيار قبل قراءة النص.',
    estMinutes: 15,
  },
  {
    id: 'book-ted-ed-lessons',
    titleAr: 'دروس TED-Ed التفاعلية بالفيديو + أسئلة الفهم والتعمق',
    titleEn: 'TED-Ed Interactive Video Lessons (Think & Dig Deeper)',
    sourceName: 'TED-Ed',
    cefrLevel: 'B1',
    format: 'web_book',
    domain: 'listening',
    url: 'https://ed.ted.com/lessons',
    descriptionAr:
      'فيديوهات قصيرة بترجمة دقيقة ورسوم عالية الجودة، مرفقة بقسم Think لأسئلة الفهم وقسم Dig Deeper للقراءة الإضافية لتطوير B1/B2 بسرعة.',
    chaptersHintAr: 'فعّل الترجمة الإنجليزية أسفل الفيديو ثم حل أسئلة Think بعد المشاهدة.',
    estMinutes: 15,
  },
  {
    id: 'book-forvo-english',
    titleAr: 'قاموس النطق البشري الحقيقي — Forvo Pronunciation Dictionary',
    titleEn: 'Forvo — Real Native Speakers Pronouncing Every English Word',
    sourceName: 'Forvo',
    cefrLevel: 'A0-B1',
    format: 'audio_book',
    domain: 'listening',
    url: 'https://forvo.com/languages/en/',
    descriptionAr:
      'أكبر موسوعة نطق مسجلة بأصوات بشرية حقيقية (أمريكي وبريطاني وكندي) لأي كلمة أو مصطلح تقني أو اسم مختصر بدلاً من الأصوات الآلية.',
    chaptersHintAr: 'ابحث عن أي كلمة جديدة في الدرس وقارن نطق US مع نطق UK.',
    estMinutes: 10,
  },
  {
    id: 'book-speechling-coaching',
    titleAr: 'منصة Speechling للتقليد الصوتي ومقارنة نطقك مع المتحدث الأصلي',
    titleEn: 'Speechling — Free Pronunciation & Shadowing Practice',
    sourceName: 'Speechling',
    cefrLevel: 'A1',
    format: 'audio_book',
    domain: 'general',
    url: 'https://speechling.com/',
    descriptionAr:
      'تتيح سماع الجملة بصوت متحدث أصلي ثم تسجيل صوتك ومقارنة النغمة والمخارج فوراً مع خطة مجانية تشمل تدريباً يومياً.',
    chaptersHintAr: 'تدرب على ١٠ جمل يومياً بنمط Listen -> Record -> Compare.',
    estMinutes: 15,
  },
  {
    id: 'book-oxford-learners-dict',
    titleAr: 'قاموس أكسفورد للمتعلمين — Oxford 3000 والنطق الصوتي IPA',
    titleEn: "Oxford Learner's Dictionaries — IPA, US/UK Audio & Oxford 3000",
    sourceName: 'Oxford University Press',
    cefrLevel: 'A0-B1',
    format: 'web_book',
    domain: 'grammar',
    url: 'https://www.oxfordlearnersdictionaries.com/',
    descriptionAr:
      'المرجع المعياري الأول لمعرفة النطق الأمريكي والبريطاني، الرمز الصوتي IPA، مستوى الكلمة CEFR، وتصريفات الأفعال وأمثلة الاستعمال.',
    chaptersHintAr: 'استخدم قائمة Oxford 3000 للتركيز على أهم ٣٠٠٠ كلمة في اللغة الإنجليزية.',
    estMinutes: 12,
  },
  {
    id: 'book-readtheory-adaptive',
    titleAr: 'منصة ReadTheory المتكيفة لقراءة وفهم النصوص الإنجليزية',
    titleEn: 'ReadTheory — Adaptive Free Reading Comprehension Exercises',
    sourceName: 'ReadTheory',
    cefrLevel: 'A1',
    format: 'graded_reader',
    domain: 'reading',
    url: 'https://readtheory.org/',
    descriptionAr:
      'نظام ذكي مجاني يبدأ باختبار قصير لتحديد مستواك ثم يقدّم فقرات قصيرة تتصاعد صعوبتها تلقائياً كلما تحسنت إجاباتك.',
    chaptersHintAr: 'اقرأ نصين قصيرين يومياً فقط مع مراجعة سبب الإجابة الصحيحة.',
    estMinutes: 15,
  },
];

/**
 * Builds a verified YouGlish pronunciation search link for any English word or phrase.
 */
export function buildYouGlishUrl(
  phrase: string,
  accent: 'us' | 'uk' | 'all' = 'us',
): string {
  const clean = phrase.trim().replace(/\s+/g, ' ');
  if (!clean) {
    return 'https://youglish.com/english';
  }
  const encoded = encodeURIComponent(clean);
  if (accent === 'all') {
    return `https://youglish.com/pronounce/${encoded}/english`;
  }
  return `https://youglish.com/pronounce/${encoded}/english/${accent}`;
}

/**
 * Filters the free open-access library by CEFR level, format, domain, or text search.
 */
export function filterFreeBooksLibrary(options?: {
  cefrLevel?: FreeBookResource['cefrLevel'] | 'all';
  format?: FreeBookResource['format'] | 'all';
  domain?: FreeBookResource['domain'] | 'all';
  search?: string;
}): FreeBookResource[] {
  const cefr = options?.cefrLevel ?? 'all';
  const format = options?.format ?? 'all';
  const domain = options?.domain ?? 'all';
  const q = (options?.search ?? '').trim().toLowerCase();

  return FREE_ENGLISH_BOOKS_LIBRARY.filter((item) => {
    if (cefr !== 'all' && item.cefrLevel !== cefr) return false;
    if (format !== 'all' && item.format !== format) return false;
    if (domain !== 'all' && item.domain !== domain) return false;
    if (q) {
      const hay =
        `${item.titleEn} ${item.titleAr} ${item.sourceName} ${item.descriptionAr}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export const CURATED_EXTERNAL_CHANNELS: Array<{
  id: string;
  name: string;
  accentLabelAr: string;
  levelRangeAr: string;
  focusAr: string;
  url: string;
}> = [
  {
    id: 'chan-bbc',
    name: 'BBC Learning English',
    accentLabelAr: 'بريطاني واضح',
    levelRangeAr: 'A1 → B1+',
    focusAr: 'مواقف العمل، القواعد المصغرة، و 6 Minute English.',
    url: 'https://www.youtube.com/@bbclearningenglish/playlists',
  },
  {
    id: 'chan-voa',
    name: 'VOA Learning English',
    accentLabelAr: 'أمريكي بطيء وواضح',
    levelRangeAr: 'A0 → B1',
    focusAr: 'سلسلة Let\'s Learn English مع نصوص وملفات PDF.',
    url: 'https://www.youtube.com/@voalearningenglish/playlists',
  },
  {
    id: 'chan-rachel',
    name: "Rachel's English",
    accentLabelAr: 'أمريكي — مخارج الحروف',
    levelRangeAr: 'A0 → B1',
    focusAr: 'طريقة تحريك الشفاه واللسان وفهم الكلام السريع.',
    url: 'https://www.youtube.com/@rachelsenglish/playlists',
  },
  {
    id: 'chan-lucy',
    name: 'English with Lucy',
    accentLabelAr: 'بريطاني أنيق',
    levelRangeAr: 'A2 → B1+',
    focusAr: 'الأخطاء الشائعة، الأرقام والنسب، ومفردات احترافية.',
    url: 'https://www.youtube.com/@EnglishwithLucy',
  },
  {
    id: 'chan-vanessa',
    name: 'Speak English With Vanessa',
    accentLabelAr: 'أمريكي طبيعي',
    levelRangeAr: 'A1 → B1+',
    focusAr: 'التحدث التلقائي في المحادثات اليومية بدون تردد.',
    url: 'https://www.youtube.com/@SpeakEnglishWithVanessa',
  },
  {
    id: 'chan-mmmenglish',
    name: 'mmmEnglish',
    accentLabelAr: 'أسترالي واضح وطبيعي',
    levelRangeAr: 'A1 → B1+',
    focusAr: 'تكنيك التقليد الصوتي (Imitation) وبناء الثقة في المحادثات.',
    url: 'https://www.youtube.com/@mmmEnglish_Emma',
  },
  {
    id: 'chan-bob',
    name: 'Learn English with Bob the Canadian',
    accentLabelAr: 'كندي/أمريكي بسيط',
    levelRangeAr: 'A0 → B1',
    focusAr: 'دروس ميدانية للحياة اليومية والمفردات الواقعية من الشارع.',
    url: 'https://www.youtube.com/@LearnEnglishWithBobtheCanadian',
  },
  {
    id: 'chan-engvid',
    name: 'engVid (Free English Lessons)',
    accentLabelAr: 'أمريكي / بريطاني / كندي',
    levelRangeAr: 'A1 → C1',
    focusAr: 'قواعد واضحة، النسب المئوية، التداول، والتراكيب المتقدمة C1.',
    url: 'https://www.youtube.com/@engvid',
  },
  {
    id: 'chan-zamerican',
    name: 'ZAmericanEnglish',
    accentLabelAr: 'شرح عربي ← إنجليزي متدرج',
    levelRangeAr: 'A0 → B1',
    focusAr: 'التأسيس من الصفر خطوة بخطوة للحروف والقراءة والقواعد.',
    url: 'https://www.youtube.com/@ZAmericanEnglish',
  },
  {
    id: 'chan-easy-english',
    name: 'Easy English (Street & Podcast)',
    accentLabelAr: 'بريطاني/أوروبي واقعي من الشارع',
    levelRangeAr: 'A1 → B2+',
    focusAr: 'مقابلات حقيقية غير مكتوبة مع الناس في الشارع + بودكاست تعبيرات يومية.',
    url: 'https://www.youtube.com/@EasyEnglishVideos',
  },
  {
    id: 'chan-all-ears',
    name: 'All Ears English Podcast',
    accentLabelAr: 'أمريكي — بودكاست ثنائي طبيعي',
    levelRangeAr: 'B1 → C1',
    focusAr: 'حوارات أمريكية حية وسريعة بين مضيفتين للتواصل العملي والاجتماعي بثقة.',
    url: 'https://www.youtube.com/@AllEarsEnglishPodcast',
  },
  {
    id: 'chan-luke-podcast',
    name: "Luke's ENGLISH Podcast",
    accentLabelAr: 'بريطاني طبيعي طويل النفس',
    levelRangeAr: 'B2 → C1+',
    focusAr: 'حوارات بريطانية مفتوحة وغير مقيدة بنص مع متحدثين أصليين وضيوف.',
    url: 'https://www.youtube.com/@LukesEnglishPodcast',
  },
  {
    id: 'chan-tv-series',
    name: 'Learn English With TV Series',
    accentLabelAr: 'أفلام وبودكاست — كلام سريع متصل',
    levelRangeAr: 'B1 → C1',
    focusAr: 'فك شيفرة الكلام السريع والاختصارات النطقية من المقابلات والأفلام.',
    url: 'https://www.youtube.com/@LearnEnglishWithTVSeries',
  },
  {
    id: 'chan-teacher-mike',
    name: 'Teacher Mike English',
    accentLabelAr: 'أمريكي واضح + Ask an American',
    levelRangeAr: 'A1 → B2',
    focusAr: 'ممارسة التحدث المباشر وبودكاست محادثة واقعي مع أمريكيين.',
    url: 'https://www.youtube.com/@TeacherMikeEnglish',
  },
  {
    id: 'chan-reallife',
    name: 'RealLife English',
    accentLabelAr: 'لهجات عالمية متعددة (US/UK/AU)',
    levelRangeAr: 'B1 → C1',
    focusAr: 'التفكير بالإنجليزية مباشرة وفهم اللهجات المختلفة وطلاقة العمل.',
    url: 'https://www.youtube.com/@RealLifeEnglish1',
  },
  {
    id: 'chan-ted',
    name: 'TED & TED-Ed',
    accentLabelAr: 'خطابات عالمية واضحة (C1)',
    levelRangeAr: 'B2 → C1+',
    focusAr: 'نقاشات تقنية وعلمية ومهارات إلقاء الأفكار بوضوح أمام جمهور دولي.',
    url: 'https://www.youtube.com/@TEDEd',
  },
];

export interface LessonTeacherPrescription {
  lessonId: string;
  teacherIntroAr: string;
  primaryVideoResourceId: string;
  alternativeVideoResourceId: string;
  primaryBookId: string;
  readingTitleAr: string;
  readingSnippetEn: string;
  readingGuideAr: string;
  videoQuizQuestions: PostVideoQuizQuestion[];
}

export function getFreeBookById(bookId?: string): FreeBookResource | undefined {
  if (!bookId) return undefined;
  return FREE_ENGLISH_BOOKS_LIBRARY.find((b) => b.id === bookId);
}

const LESSON_PRESCRIPTIONS_MAP: Record<
  number,
  Omit<LessonTeacherPrescription, 'lessonId'>
> = {
  1: {
    teacherIntroAr:
      'اليوم نبدأ بتثبيت أصوات الحروف وأول تحية من مصادر متعددة: شاهد نطق Rachel\'s English أو ZAmericanEnglish ثم اقرأ الوحدة الأولى من كتاب VOA المرفق.',
    primaryVideoResourceId: 'res-zamerican-letters',
    alternativeVideoResourceId: 'res-rachel-alphabet',
    primaryBookId: 'book-voa-level1-pdf',
    readingTitleAr: 'ملف قراءة اليوم: كيف ننطق اسم الحرف وصوته وأول تحية (VOA Unit 1)',
    readingSnippetEn:
      'Hello! My name is Hossam. I am a student today. A, E, I, O, U are the five English vowels. Nice to meet you!',
    readingGuideAr:
      'اقرأ النص بصوت مسموع، ثم افتح صفحة 1–4 في كتاب VOA Level 1 PDF للتعرف على حوار الترحيب الكامل.',
    videoQuizQuestions: [
      {
        id: 'vq-l1-1',
        questionAr: 'ما عدد الحروف المتحركة الأساسية (Vowels) التي وردت في الشرح وتغيّر نطق الكلمة؟',
        questionEn: 'How many core English vowels are there?',
        hintEn: 'Count the five special vowel letters in the English alphabet: A, E, I, O, and U.',
        options: ['3 letters', '5 letters (A, E, I, O, U)', '10 letters'],
        correctIndex: 1,
        explanationAr: 'الحروف المتحركة الأساسية هي 5 حروف: A, E, I, O, U.',
      },
      {
        id: 'vq-l1-2',
        questionAr: 'عند التعريف باسمك بالإنجليزية، أي صيغة صحيحة تماماً دون حذف الفعل؟',
        questionEn: 'Which self-introduction sentence is grammatically complete?',
        hintEn: 'Every English sentence needs a verb. Use "is" between "My name" and your name.',
        options: ['My name Hossam', 'My name is Hossam', 'Name is me Hossam'],
        correctIndex: 1,
        explanationAr: 'لا بد من وجود الفعل المساعد is في الجملة: My name is Hossam.',
      },
      {
        id: 'vq-l1-3',
        questionAr: 'أثناء مشاهدة درس الحروف، ما الفرق الأهم للقراءة السريعة؟',
        questionEn: 'What matters most when reading new English words?',
        hintEn: 'Pay attention to how a letter actually sounds inside real words (phonics), not just its alphabet name.',
        options: [
          'Sound of the letter inside words, not only its alphabet name',
          'Writing only capital letters',
          'Skipping vowels always',
        ],
        correctIndex: 0,
        explanationAr: 'معرفة صوت الحرف (Phonics Sound) داخل الكلمة أهم للقراءة من حفظ اسمه فقط.',
      },
    ],
  },
  2: {
    teacherIntroAr:
      'بعد إتقان التحية، ننتقل لقراءة الأرقام والعشرات والنسب اليومية عبر فيديو Lucy/VOA مع جداول 7ESL المصورة.',
    primaryVideoResourceId: 'res-work-numbers-lucy',
    alternativeVideoResourceId: 'res-voa-lets-learn-1',
    primaryBookId: 'book-7esl-reference-charts',
    readingTitleAr: 'ملف قراءة اليوم: قاعدة teen مقابل ty ونطق النسب المئوية',
    readingSnippetEn:
      'Fourteen (14) stresses the second part; Forty (40) stresses the first part. 2.5% is read as "two point five percent". Excuse me, could you repeat that please?',
    readingGuideAr:
      'ركز على التمييز بين 14 و 40، واكتب 3 أرقام بنسب مئوية من حياتك أو شغلك ثم اقرأها من الملف.',
    videoQuizQuestions: [
      {
        id: 'vq-l2-1',
        questionAr: 'كيف تميّز في النطق بين 15 (fifteen) و 50 (fifty)؟',
        questionEn: 'How do you distinguish fifteen vs fifty in speech?',
        hintEn: 'Notice where the voice stress falls: fif-TEEN sounds longer at the end; FIF-ty stresses the start.',
        options: [
          'Stress the end of fifteen (-TEEN) and start of fifty (FIF-ty)',
          'They sound completely identical',
          'Whisper fifteen softly',
        ],
        correctIndex: 0,
        explanationAr: 'في الأرقام 13–19 نمد ونشدد مقطع -teen الأخير، وفي العشرات 30–90 نشدد المقطع الأول.',
      },
      {
        id: 'vq-l2-2',
        questionAr: 'متى نستخدم Excuse me بدلاً من Sorry؟',
        questionEn: 'When should we choose Excuse me instead of Sorry?',
        hintEn: 'Use polite "Excuse me" before asking someone a question; use "Sorry" after a mistake.',
        options: [
          'Before asking politely or getting someone’s attention',
          'Only after breaking something',
          'At the end of a letter',
        ],
        correctIndex: 0,
        explanationAr: 'Excuse me لطلب اللطف أو لفت الانتباه قبل السؤال؛ Sorry للاعتذار بعد الخطأ.',
      },
      {
        id: 'vq-l2-3',
        questionAr: 'كيف تقرأ الرقم 2.5% بصوت طبيعي صحيح؟',
        questionEn: 'How do you say 2.5% aloud?',
        hintEn: 'Always pronounce the decimal dot "." as "point" followed by each digit and "percent".',
        options: ['Two five percent', 'Two point five percent', 'Five percent two'],
        correctIndex: 1,
        explanationAr: 'النقطة العشرية تُنطق دائماً point: two point five percent.',
      },
    ],
  },
  3: {
    teacherIntroAr:
      'في هذا الدرس نجمع فيديو ZAmericanEnglish / VOA حول الضمائر وفعل to be مع شرائح القواعد المفتوحة LibreTexts.',
    primaryVideoResourceId: 'res-zamerican-grammar',
    alternativeVideoResourceId: 'res-voa-lets-learn-1',
    primaryBookId: 'book-libretexts-grammar-slides',
    readingTitleAr: 'ملف قراءة اليوم: جدول am / is / are في الإثبات والنفي (LibreTexts)',
    readingSnippetEn:
      'I am ready (I\'m ready). She is a developer (She\'s a developer). They are online now (They\'re online). Are you ready to practice?',
    readingGuideAr:
      'راجع شرائح Verb to Be في كتاب Grammar Slides المفتوح ولاحظ اختصارات I\'m / She\'s / We\'re.',
    videoQuizQuestions: [
      {
        id: 'vq-l3-1',
        questionAr: 'أي فعل مساعد يرافق ضمائر الجمع (You / We / They)؟',
        questionEn: 'Which form of "to be" goes with You, We, and They?',
        hintEn: 'I takes "am", He/She/It takes "is", and plural pronouns take "are".',
        options: ['am', 'is', 'are'],
        correctIndex: 2,
        explanationAr: 'You / We / They تأخذ دائماً are (أو \'re في الاختصار).',
      },
      {
        id: 'vq-l3-2',
        questionAr: 'أي الجمل التالية صحيحة تماماً دون خطأ "حذف الكينونة"؟',
        questionEn: 'Which sentence correctly includes the verb "to be"?',
        hintEn: 'A singular subject like "The server" needs "is" before an adjective like "fast".',
        options: ['The server fast today.', 'The server is fast today.', 'He are happy.'],
        correctIndex: 1,
        explanationAr: 'الجملة الإنجليزية الاسمية/الوصفية تحتاج فعلاً دائماً: The server is fast today.',
      },
      {
        id: 'vq-l3-3',
        questionAr: 'كيف نحول "You are ready" إلى سؤال سريع؟',
        questionEn: 'How do you turn "You are ready." into a question?',
        hintEn: 'Invert the subject and helper verb: move "Are" before "you" — no "Do" needed with to be.',
        options: ['Do you are ready?', 'Are you ready?', 'Is you ready?'],
        correctIndex: 1,
        explanationAr: 'نعكس موقع الفعل المساعد مع الفاعل: Are you ready?',
      },
    ],
  },
};

export function getLessonTeacherPrescription(
  lesson: InteractiveLesson,
): LessonTeacherPrescription {
  const custom = LESSON_PRESCRIPTIONS_MAP[lesson.orderIndex];
  if (custom) {
    return { lessonId: lesson.id, ...custom };
  }

  // Rich dynamic prescription tailored for Steps 4..12 across diverse external channels & free books
  const bookByCefr: Record<CefrLevel, string> = {
    A0: 'book-voa-level1-pdf',
    A1: 'book-british-council-a1-reading',
    A2: 'book-read-stories-pdf',
    B1: 'book-libretexts-people-places',
    B2: 'book-bbc-6-minute-english',
    C1: 'book-ted-ed-lessons',
  };
  const altVideoByCefr: Record<CefrLevel, string> = {
    A0: 'res-voa-lets-learn-1',
    A1: 'res-easy-english-slow',
    A2: 'res-vanessa-speaking-dialogues',
    B1: 'res-easy-english-street',
    B2: 'res-all-ears-english-b2',
    C1: 'res-luke-podcast-c1',
  };

  return {
    lessonId: lesson.id,
    teacherIntroAr: `اليوم معلمك الشخصي يرشح لك مزيجاً من الفيديو المرفق (${lesson.linkedResourceId ? 'أو قناة بديلة عالمية' : 'VOA / BBC'}) مع فصل قراءة مجاني يناسب مستواك (${lesson.cefrLevel}) متبوعاً باختبار فهم فوري.`,
    primaryVideoResourceId: lesson.linkedResourceId || altVideoByCefr[lesson.cefrLevel],
    alternativeVideoResourceId: altVideoByCefr[lesson.cefrLevel],
    primaryBookId: bookByCefr[lesson.cefrLevel],
    readingTitleAr: `ملف قراءة الدرس: ${lesson.ruleTitleAr}`,
    readingSnippetEn: `${lesson.correctFormEn} — Practice sample: "${lesson.aiVerificationSampleEn}"`,
    readingGuideAr: `${lesson.ruleExplanationAr} (بعد القراءة افتح الكتاب المجاني المقترح لإثراء المفردات).`,
    videoQuizQuestions: [
      {
        id: `vq-${lesson.id}-1`,
        questionAr: `بعد متابعة الفيديو والقاعدة في «${lesson.titleAr}»، ما التعبير السليم الذي يجب تطبيقه؟`,
        questionEn: `Which sentence applies the grammar pattern in "${lesson.titleEn}" correctly?`,
        hintEn: `Avoid "${lesson.commonMistakeEn}". Look for the natural model expression taught in this lesson.`,
        options: [
          lesson.commonMistakeEn,
          lesson.correctFormEn,
          'Skip the main verb and leave the sentence incomplete',
        ],
        correctIndex: 1,
        explanationAr: `الصيغة الصحيحة هي: "${lesson.correctFormEn}" بينما الخطأ الشائع الذي نتجنبه هو "${lesson.commonMistakeEn}".`,
      },
      {
        id: `vq-${lesson.id}-2`,
        questionAr: `ما الفكرة الرئيسية الأولى التي ركز عليها الشرح في هذا الدرس؟`,
        questionEn: `What is the main focus of "${lesson.titleEn}"?`,
        hintEn: `Today's target model form is: "${lesson.correctFormEn}".`,
        options: [
          `Apply "${lesson.correctFormEn}" in real speaking and writing`,
          'Memorize random isolated words without speaking practice',
          'Jump ahead to the next lesson without testing yourself',
        ],
        correctIndex: 0,
        explanationAr: lesson.videoTakeawaysAr?.[0] ?? lesson.ruleExplanationAr,
      },
      {
        id: `vq-${lesson.id}-3`,
        questionAr: 'ما أفضل خطوة مباشرة بعد إنهاء مشاهدة هذا الفيديو لتثبيت الفهم؟',
        questionEn: 'What is the best next action right after watching this video?',
        hintEn: 'Active production (speaking aloud + writing a short example) locks new English patterns into memory.',
        options: [
          'Close the app silently without speaking aloud',
          'Say the model sentence into the mic and connect it to a real daily situation',
          'Watch passively for 3 hours with zero speaking or exercises',
        ],
        correctIndex: 1,
        explanationAr: 'تطبيق الفهم بالصوت والكتابة فور المشاهدة يثبّت المعلومة في الذاكرة النشطة.',
      },
    ],
  };
}

export function buildComprehensionQuestionsForResource(
  resource: VideoResource,
  linkedLesson?: InteractiveLesson,
): PostVideoQuizQuestion[] {
  if (linkedLesson) {
    return getLessonTeacherPrescription(linkedLesson).videoQuizQuestions;
  }

  if (resource.cefrLevel === 'B2' || resource.cefrLevel === 'C1' || resource.nativeConversationTier) {
    const isUpper = resource.cefrLevel === 'B2' || resource.cefrLevel === 'C1';
    return [
      {
        id: `res-q-${resource.id}-1`,
        questionAr: `ما المهارة الأهم التي ركّزت عليها محادثة «${resource.channel}» في هذا المستوى (${resource.cefrLevel ?? 'B1+'})؟`,
        questionEn: `In ${resource.channel}'s natural conversation (${resource.cefrLevel ?? 'B1+'}), what builds real spoken fluency?`,
        hintEn: isUpper
          ? 'Notice connected speech, natural phrasal verbs, and how speakers disagree or react politely without scripted lines.'
          : 'Focus on catching main meaning first, then repeating full conversational chunks rather than isolated words.',
        options: [
          isUpper
            ? 'Recognizing connected speech, natural idioms, and spontaneous turn-taking'
            : 'Understanding real everyday replies as full phrases and repeating them aloud',
          'Translating every single word silently in your head before replying',
          'Using formal textbook sentences exclusively with zero contractions',
        ],
        correctIndex: 0,
        explanationAr: resource.whyRecommendedAr ?? resource.descriptionAr,
      },
      {
        id: `res-q-${resource.id}-2`,
        questionAr: 'ما أفضل خطوة مباشرة بعد مشاهدة حوار بين متحدثين أصليين لتحويل الاستماع إلى طلاقة لسان؟',
        questionEn: 'What follow-up technique turns listening to native speakers into active speaking fluency?',
        hintEn: 'Listen once without subtitles, check key phrases, shadow 2 minutes aloud, and summarize in your own words.',
        options: [
          'Shadow key turns aloud matching speed & intonation, then summarize the topic in 3 spoken sentences',
          'Replay silently on mute while checking unrelated social apps',
          'Memorize random standalone dictionary words without using them in a reply',
        ],
        correctIndex: 0,
        explanationAr: 'أسلوب الاستماع ← التظليل الصوتي (Shadowing) ← تلخيص الفكرة بصوتك يرسخ سرعة الرد كالمتحدث الأصلي.',
      },
    ];
  }

  return [
    {
      id: `res-q-${resource.id}-1`,
      questionAr: `ما الهدف العملي الرئيسي من فيديو «${resource.titleAr}»؟`,
      questionEn: `What was the main English takeaway from the ${resource.channel} session?`,
      hintEn: 'Focus on natural listening comprehension and speaking aloud with practical phrases.',
      options: [
        `Build real-world listening & speaking fluency from ${resource.channel}`,
        'Memorize complex academic rules never used in everyday life',
        'Translate every single word literally from Arabic',
      ],
      correctIndex: 0,
      explanationAr: resource.whyRecommendedAr ?? resource.descriptionAr,
    },
    {
      id: `res-q-${resource.id}-2`,
      questionAr: 'أي طريقة مشاهدة تعطيك أكبر استفادة من أي فيديو إنجليزي؟',
      questionEn: 'Which watching habit creates real progress in English?',
      hintEn: 'Pause & Shadowing every few minutes beats passive watching.',
      options: [
        'Pause every 5 minutes to repeat 2 sentences aloud and write a short summary',
        'Let the video play in the background while browsing something else',
        'Replay silently without ever speaking or testing yourself',
      ],
      correctIndex: 0,
      explanationAr: 'التفاعل والتكرار الموجز (Pause & Shadowing) يرفع الفهم والاستيعاب أضعاف المشاهدة السلبية.',
    },
  ];
}
