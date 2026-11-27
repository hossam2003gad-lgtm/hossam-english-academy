import type { InteractiveLesson, PhoneticDrill, VocabCard } from '@/types/coach';
import { getWorkTermsAsVocabCards } from '@/data/workEnglish';
import { LESSON_PEDAGOGICAL_GUIDES } from '@/data/lessonExplanations';
import {
  LESSON_VIDEO_BUNDLES,
  getLessonVideoBundle,
  type LessonVideoBundleItem,
  type VideoCheckpointItem,
} from '@/data/curriculum';

export type { LessonVideoBundleItem, VideoCheckpointItem };
export { getLessonVideoBundle };

export interface InteractiveLessonV2 extends InteractiveLesson {
  videoBundle: LessonVideoBundleItem[];
  videoCheckpoints: VideoCheckpointItem[];
}

/**
 * Built-in Sequential Interactive English Curriculum for Hossam (Steps 1–12, A0 -> B1).
 * Starts strictly from ZERO (A0 Alphabet & First Greetings) and progresses step-by-step
 * through A1, A2, and B1 fluency with Duolingo-style tap-word builders, audio matching,
 * mic speaking, dictation, and mandatory AI verification gates.
 */

export interface AlphabetLetterItem {
  letter: string;
  isVowel: boolean;
  phoneticAr: string;
  sampleWordEn: string;
  sampleMeaningAr: string;
}

export const ALPHABET_LETTERS: AlphabetLetterItem[] = [
  { letter: 'A', isVowel: true, phoneticAr: 'إي / آ', sampleWordEn: 'Apple', sampleMeaningAr: 'تفاحة' },
  { letter: 'B', isVowel: false, phoneticAr: 'بي', sampleWordEn: 'Book', sampleMeaningAr: 'كتاب' },
  { letter: 'C', isVowel: false, phoneticAr: 'سي (ك/س)', sampleWordEn: 'Café', sampleMeaningAr: 'مقهى' },
  { letter: 'D', isVowel: false, phoneticAr: 'دي', sampleWordEn: 'Day', sampleMeaningAr: 'يوم' },
  { letter: 'E', isVowel: true, phoneticAr: 'إي', sampleWordEn: 'English', sampleMeaningAr: 'إنجليزية' },
  { letter: 'F', isVowel: false, phoneticAr: 'إف', sampleWordEn: 'Friend', sampleMeaningAr: 'صديق' },
  { letter: 'G', isVowel: false, phoneticAr: 'جي', sampleWordEn: 'Good', sampleMeaningAr: 'جيد' },
  { letter: 'H', isVowel: false, phoneticAr: 'إيتش (هـ)', sampleWordEn: 'Hello', sampleMeaningAr: 'مرحباً' },
  { letter: 'I', isVowel: true, phoneticAr: 'آي / إ', sampleWordEn: 'Idea', sampleMeaningAr: 'فكرة' },
  { letter: 'J', isVowel: false, phoneticAr: 'جيه', sampleWordEn: 'Job', sampleMeaningAr: 'وظيفة' },
  { letter: 'K', isVowel: false, phoneticAr: 'كيه', sampleWordEn: 'Key', sampleMeaningAr: 'مفتاح' },
  { letter: 'L', isVowel: false, phoneticAr: 'إل', sampleWordEn: 'Learn', sampleMeaningAr: 'يتعلم' },
  { letter: 'M', isVowel: false, phoneticAr: 'إم', sampleWordEn: 'Morning', sampleMeaningAr: 'صباح' },
  { letter: 'N', isVowel: false, phoneticAr: 'إن', sampleWordEn: 'Name', sampleMeaningAr: 'اسم' },
  { letter: 'O', isVowel: true, phoneticAr: 'أو', sampleWordEn: 'Orange', sampleMeaningAr: 'برتقالة' },
  { letter: 'P', isVowel: false, phoneticAr: 'پي (بهواء)', sampleWordEn: 'Pen', sampleMeaningAr: 'قلم' },
  { letter: 'Q', isVowel: false, phoneticAr: 'كيو', sampleWordEn: 'Question', sampleMeaningAr: 'سؤال' },
  { letter: 'R', isVowel: false, phoneticAr: 'آر', sampleWordEn: 'Read', sampleMeaningAr: 'يقرأ' },
  { letter: 'S', isVowel: false, phoneticAr: 'إس', sampleWordEn: 'Speak', sampleMeaningAr: 'يتحدث' },
  { letter: 'T', isVowel: false, phoneticAr: 'تي', sampleWordEn: 'Time', sampleMeaningAr: 'وقت' },
  { letter: 'U', isVowel: true, phoneticAr: 'يو / أ', sampleWordEn: 'Umbrella', sampleMeaningAr: 'مظلة' },
  { letter: 'V', isVowel: false, phoneticAr: 'ڤي', sampleWordEn: 'Voice', sampleMeaningAr: 'صوت' },
  { letter: 'W', isVowel: false, phoneticAr: 'دبليو (و)', sampleWordEn: 'Water', sampleMeaningAr: 'ماء' },
  { letter: 'X', isVowel: false, phoneticAr: 'إكس', sampleWordEn: 'Example', sampleMeaningAr: 'مثال' },
  { letter: 'Y', isVowel: false, phoneticAr: 'واي (ي)', sampleWordEn: 'Yes', sampleMeaningAr: 'نعم' },
  { letter: 'Z', isVowel: false, phoneticAr: 'زي / زِد', sampleWordEn: 'Zero', sampleMeaningAr: 'صفر' },
];

export const PHONETIC_DRILLS: PhoneticDrill[] = [
  {
    id: 'ph-p-b',
    titleAr: 'التمييز بين صوت P (نفخة هواء) وصوت B',
    contrastEn: '/p/ vs /b/',
    tipAr: 'عند نطق P أخرج دفعة هواء قوية من شفتيك (جرّب وضع ورقة أمام فمك يجب أن تتحرك!). أما B فتخرج باهتزاز في الحنجرة دون دفع هواء قوي.',
    pairA: { text: 'park / pen / price', phoneticAr: 'پـارك / پـين / پـرايس', meaningAr: 'حديقة / قلم / سعر' },
    pairB: { text: 'bark / ben / bright', phoneticAr: 'بارك / بين / برايت', meaningAr: 'ينبح / اسم / مشرق' },
    practiceSentenceEn: 'Please put the blue pen beside the paper.',
    practiceSentenceAr: 'من فضلك ضع القلم الأزرق بجانب الورقة.',
  },
  {
    id: 'ph-th-soft',
    titleAr: 'صوت TH الخفيف (مثل حرف الثاء بالعربية)',
    contrastEn: '/θ/ (think, three)',
    tipAr: 'ضع طرف لسانك بلطف بين أسنانك الأمامية وادفع هواءً دون اهتزاز الحنجرة — لا تنطقها S أو T!',
    pairA: { text: 'think / three / thank', phoneticAr: 'ثينك / ثري / ثانك', meaningAr: 'يفكر / ثلاثة / يشكر' },
    pairB: { text: 'sink / tree / tank', phoneticAr: 'سينك / تري / تانك', meaningAr: 'حوض / شجرة / خزان' },
    practiceSentenceEn: 'I think three thousand things are thrilling.',
    practiceSentenceAr: 'أعتقد أن ثلاثة آلاف شيء مثيرة للاهتمام.',
  },
  {
    id: 'ph-th-voiced',
    titleAr: 'صوت TH المجهور (مثل حرف الذال بالعربية)',
    contrastEn: '/ð/ (this, that, they)',
    tipAr: 'نفس موضع اللسان بين الأسنان لكن مع اهتزاز الصوت في الحنجرة — لا تنطقها Z أو D!',
    pairA: { text: 'this / that / brother', phoneticAr: 'ذيس / ذات / براذر', meaningAr: 'هذا / ذلك / أخ' },
    pairB: { text: 'dis / dat / brozer', phoneticAr: 'نطق خاطئ شائع', meaningAr: 'تجنب قلب الذال إلى د أو ز' },
    practiceSentenceEn: 'My brother and mother like this weather.',
    practiceSentenceAr: 'أخي وأمي يحبان هذا الطقس.',
  },
  {
    id: 'ph-short-long-i',
    titleAr: 'الفرق بين الكسرة القصيرة /ɪ/ والمد الطويل /iː/',
    contrastEn: '/ɪ/ vs /iː/',
    tipAr: 'في live و ship تكون الكسرة سريعة ومرتخية، بينما في leave و sheep نمد الابتسامة قليلاً عند النطق.',
    pairA: { text: 'live / ship / sit', phoneticAr: 'لِڤ / شِپ / سِت', meaningAr: 'يعيش / سفينة / يجلس' },
    pairB: { text: 'leave / sheep / seat', phoneticAr: 'لييڤ / شييپ / سييت', meaningAr: 'يغادر / خروف / مقعد' },
    practiceSentenceEn: 'I live near the sea and leave early to see the ship.',
    practiceSentenceAr: 'أعيش قرب البحر وأغادر باكراً لأرى السفينة.',
  },
  {
    id: 'ph-work-walk',
    titleAr: 'صوت /ɜːr/ في work و learn مقابل /ɔː/ في walk',
    contrastEn: '/ɜːr/ vs /ɔː/',
    tipAr: 'كلمة work تُنطق مثل "وورك" مع ثني اللسان قليلاً للخلف (مثل bird و learn)، بينما walk تُنطق "ووك" بصوت O مفتوحة دون نطق الـ L.',
    pairA: { text: 'work / word / learn', phoneticAr: 'وورك / وورد / ليرن', meaningAr: 'يعمل / كلمة / يتعلم' },
    pairB: { text: 'walk / talk / call', phoneticAr: 'ووك / توك / كول', meaningAr: 'يمشي / يتحدث / يتصل' },
    practiceSentenceEn: 'I walk to work every morning to learn new words.',
    practiceSentenceAr: 'أمشي إلى العمل كل صباح لأتعلم كلمات جديدة.',
  },
  {
    id: 'ph-linking',
    titleAr: 'ربط الكلمات في الكلام السريع (Connected Speech)',
    contrastEn: 'want to -> wanna | going to -> gonna',
    tipAr: 'المتحدث الأصلي يربط آخر حرف ساكن بأول حرف متحرك في الكلمة التالية؛ مثلاً "turn it off" تُسمع "تير-ني-توف".',
    pairA: { text: 'want to / going to', phoneticAr: 'وانا / گانا', meaningAr: 'يريد أن / سوف' },
    pairB: { text: 'what are you / check it out', phoneticAr: 'واتشا / تشيكيت آوت', meaningAr: 'ماذا تفعل / ألقِ نظرة' },
    practiceSentenceEn: 'I want to learn how to speak naturally.',
    practiceSentenceAr: 'أريد أن أتعلم كيف أتحدث بشكل طبيعي.',
  },
  {
    id: 'ph-silent-letters',
    titleAr: 'الحروف الصامتة الأشهر (Silent Letters)',
    contrastEn: 'know, write, listen, hour, climb',
    tipAr: 'حرف K قبل N لا يُنطق (know)، و W قبل R لا يُنطق (write)، و T في listen و often غالباً صامت، و H في hour صامت.',
    pairA: { text: 'know / write / listen', phoneticAr: 'نو / رايت / ليسن', meaningAr: 'يعرف / يكتب / يستمع' },
    pairB: { text: 'hour / honest / island', phoneticAr: 'آور / أونست / آيلاند', meaningAr: 'ساعة / صادق / جزيرة' },
    practiceSentenceEn: 'Honestly, I listen and write for an hour every day.',
    practiceSentenceAr: 'بصراحة، أستمع وأكتب لمدة ساعة كل يوم.',
  },
  {
    id: 'ph-ed-endings',
    titleAr: 'نطق نهاية الماضي -ed الثلاثية (/t/, /d/, /ɪd/)',
    contrastEn: 'worked /t/ | played /d/ | wanted /ɪd/',
    tipAr: 'لا ننطق "-ed" كمقطع "إِد" إلا إذا انتهى الفعل بصوت T أو D (مثل wanted, needed). بعد الأصوات المهموسة مثل K/P/S تُنطق T (worked = ووركت).',
    pairA: { text: 'worked / watched / helped', phoneticAr: 'ووركت / واتشت / هيلپت', meaningAr: 'عمل / شاهد / ساعد' },
    pairB: { text: 'wanted / decided / visited', phoneticAr: 'وانتِد / ديسايدِد / فيزيتِد', meaningAr: 'أراد / قرر / زار' },
    practiceSentenceEn: 'Yesterday I watched a lesson and practiced new words.',
    practiceSentenceAr: 'أمس شاهدت درساً وتدربت على كلمات جديدة.',
  },
];

const RAW_INTERACTIVE_LESSONS: InteractiveLesson[] = [
  // =========================================================================
  // LEVEL A0 (Steps 1-4): Starting Strictly From Zero
  // =========================================================================
  {
    id: 'lesson-1-alphabet-greetings',
    orderIndex: 1,
    cefrLevel: 'A0',
    dayNumber: 1,
    weekNumber: 1,
    titleAr: 'الخطوة ١: الحروف الإنجليزية A–Z، المتحرك والساكن، وأول تحية',
    titleEn: 'Alphabet A-Z, Vowels & First Greetings',
    goalAr: 'تمييز الحروف المتحركة والساكنة، نطق الحروف الصحيح، وإلقاء التحية والتعريف باسمك بثقة.',
    ruleTitleAr: 'الحروف المتحركة (Vowels) مقابل الساكنة + صيغة التحية',
    ruleExplanationAr:
      'في الإنجليزية ٢٦ حرفاً: ٥ حروف متحركة أساسية (A, E, I, O, U) تتحكم في نطق الكلمة ومدّها، و٢١ حرفاً ساكناً. عند التحية والتعريف بالنفس نستخدم: Hi / Hello / Good morning ثم My name is ... أو I am ... — ولا نحذف is أبداً!',
    commonMistakeEn: 'My name Hossam. Good morning.',
    correctFormEn: 'Good morning! My name is Hossam.',
    vocabCards: [
      {
        id: 'v-d1-1',
        wordEn: 'Hello / Hi',
        phoneticAr: 'هيلّو / هاي',
        ipa: '/həˈloʊ/',
        meaningAr: 'مرحباً (للبداية الودية)',
        exampleEn: 'Hello! I am glad to start learning English today.',
        exampleAr: 'مرحباً! أنا سعيد ببدء تعلم الإنجليزية اليوم.',
        lessonDay: 1,
      },
      {
        id: 'v-d1-2',
        wordEn: 'Good morning',
        phoneticAr: 'گود مورنينغ',
        ipa: '/ɡʊd ˈmɔːrnɪŋ/',
        meaningAr: 'صباح الخير',
        exampleEn: 'Good morning! How are you today?',
        exampleAr: 'صباح الخير! كيف حالك اليوم؟',
        lessonDay: 1,
      },
      {
        id: 'v-d1-3',
        wordEn: 'My name is',
        phoneticAr: 'ماي نيم إز',
        ipa: '/maɪ neɪm ɪz/',
        meaningAr: 'اسمي هو',
        exampleEn: 'Good morning, my name is Hossam.',
        exampleAr: 'صباح الخير، اسمي حسام.',
        lessonDay: 1,
      },
      {
        id: 'v-d1-4',
        wordEn: 'Nice to meet you',
        phoneticAr: 'نايس تو ميت يو',
        ipa: '/naɪs tuː miːt juː/',
        meaningAr: 'تشرفت بلقائك',
        exampleEn: 'Hi Sara, nice to meet you!',
        exampleAr: 'أهلاً سارة، تشرفت بلقائك!',
        lessonDay: 1,
      },
    ],
    speakingPhrases: [
      {
        en: 'Hello, my name is Hossam.',
        ar: 'مرحباً، اسمي حسام.',
        phoneticAr: 'هيلو، ماي نيم إز حسام',
      },
      {
        en: 'Good morning! Nice to meet you.',
        ar: 'صباح الخير! تشرفت بلقائك.',
        phoneticAr: 'گود مورنينغ! نايس تو ميت يو',
      },
      {
        en: 'A, E, I, O, U are the five English vowels.',
        ar: 'الحروف الخمسة المتحركة في الإنجليزية هي A, E, I, O, U.',
        phoneticAr: 'إي، إي، آي، أو، يو آر ذا فايف إنگلش فاولز',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين جملة تحية وتعريف بالنفس سليمة:',
      promptEn: 'Arrange the words to build a complete greeting and self-introduction:',
      hintEn: 'Start with "Good morning", then say "my name is Hossam".',
      targetSentenceEn: 'Good morning my name is Hossam',
      wordBank: ['name', 'Good', 'is', 'Hossam', 'morning', 'my', 'are', 'night'],
    },
    audioMatchTask: {
      promptAr: 'استمع للنطق واختر المعنى المطابق:',
      promptEn: 'Listen closely and choose the matching English phrase:',
      hintEn: 'Replay slowly (0.7x) if needed and match the morning greeting.',
      spokenWordEn: 'Good morning',
      options: [
        { wordEn: 'Good night', meaningAr: 'تصبح على خير' },
        { wordEn: 'Good morning', meaningAr: 'صباح الخير' },
        { wordEn: 'Goodbye', meaningAr: 'مع السلامة' },
        { wordEn: 'Excuse me', meaningAr: 'عفواً / لو سمحت' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'Hello, my name is Hossam and nice to meet you.',
    dictationHintAr: 'تحية تبدأ بـ Hello ثم My name is ... و nice to meet you.',
    aiVerificationPromptAr:
      'ألقِ التحية على معلمك وعرّف نفسك باسمك في جملة أو جملتين إنجليزيتين بسيطتين (مثال: Good morning! My name is Hossam. Nice to meet you).',
    aiVerificationPromptEn:
      'Greet your teacher politely and introduce your name in 1-2 simple English sentences.',
    aiVerificationSampleEn: 'Good morning! My name is Hossam. Nice to meet you.',
    linkedResourceId: 'res-zamerican-letters',
    videoTakeawaysAr: [
      'لكل حرف إنجليزي اسم (Name) وصوت (Sound) داخل الكلمة — تعلّم الصوت أولاً لتقرأ بسهولة.',
      'الحروف الخمسة المتحركة (A, E, I, O, U) تشبه التشكيل في العربية وتغيّر صوت الكلمة.',
      'ابدأ محادثتك دائماً بـ Hi / Hello / Good morning ثم My name is ...',
    ],
    linkedQuizId: 'quiz-a0-alphabet-greetings',
  },
  {
    id: 'lesson-2-numbers-polite',
    orderIndex: 2,
    cefrLevel: 'A0',
    dayNumber: 2,
    weekNumber: 1,
    titleAr: 'الخطوة ٢: الأرقام ١–٢٠، الألوان، وعبارات اللطف والاعتذار',
    titleEn: 'Numbers 1-20, Colors & Polite Requests',
    goalAr: 'نطق الأرقام ١–٢٠ والألوان الأساسية واستخدام Please / Thank you / Excuse me / Sorry بدقة.',
    ruleTitleAr: 'الفرق بين Excuse me و Sorry + الأرقام ١٣–١٩ مقابل العشرات',
    ruleExplanationAr:
      'نستخدم Excuse me قبل السؤال أو للفت الانتباه بأدب، بينما نستخدم Sorry للاعتذار بعد خطأ. في الأرقام ١٣–١٩ نمد المقطع الأخير (four-TEEN)، أما العشرات مثل 30/40 فنشدد أولها (FOR-ty). وبعد إتقان ١–٢٠ يمكنك قراءة أي نسبة مئوية بإضافة percent، مثل 5% = five percent.',
    commonMistakeEn: 'Sorry sir, give me water.',
    correctFormEn: 'Excuse me, could I have some water, please? Thank you!',
    vocabCards: [
      {
        id: 'v-d2-1',
        wordEn: 'Please',
        phoneticAr: 'پليز',
        ipa: '/pliːz/',
        meaningAr: 'من فضلك',
        exampleEn: 'One green notebook, please.',
        exampleAr: 'دفتر أخضر واحد، من فضلك.',
        lessonDay: 2,
      },
      {
        id: 'v-d2-2',
        wordEn: 'Thank you',
        phoneticAr: 'ثانك يو',
        ipa: '/ˈθæŋk juː/',
        meaningAr: 'شكراً لك (انطق th مثل الثاء)',
        exampleEn: 'Thank you for your help today!',
        exampleAr: 'شكراً لك على مساعدتك اليوم!',
        lessonDay: 2,
      },
      {
        id: 'v-d2-3',
        wordEn: 'Excuse me',
        phoneticAr: 'إكسكيوز مي',
        ipa: '/ɪkˈskjuːz miː/',
        meaningAr: 'عفواً / لو سمحت',
        exampleEn: 'Excuse me, what number is this room?',
        exampleAr: 'لو سمحت، ما رقم هذه الغرفة؟',
        lessonDay: 2,
      },
      {
        id: 'v-d2-4',
        wordEn: 'Sorry',
        phoneticAr: 'سوري',
        ipa: '/ˈsɑːri/',
        meaningAr: 'آسف / أعتذر',
        exampleEn: 'I am sorry I am five minutes late.',
        exampleAr: 'أنا آسف لأنني تأخرت خمس دقائق.',
        lessonDay: 2,
      },
    ],
    speakingPhrases: [
      {
        en: 'Excuse me, can you help me, please?',
        ar: 'لو سمحت، هل يمكنك مساعدتي من فضلك؟',
        phoneticAr: 'إكسكيوز مي، كان يو هيلپ مي، پليز؟',
      },
      {
        en: 'Thank you very much! I have three blue pens.',
        ar: 'شكراً جزيلاً! لدي ثلاثة أقلام زرقاء.',
        phoneticAr: 'ثانك يو فيري ماتش! آي هاڤ ثري بلو پينز',
      },
      {
        en: 'I am sorry, I meant number fifteen, not five.',
        ar: 'أنا آسف، قصدت الرقم ١٥ وليس ٥.',
        phoneticAr: 'آي آم سوري، آي مينت نامبر فيفتين، نوت فايف',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين طلب مهذب باستخدام Excuse me و please:',
      promptEn: 'Order the tiles to make a polite request using "Excuse me" and "please":',
      hintEn: 'Begin with "Excuse me", ask "can you help", and end with "please".',
      targetSentenceEn: 'Excuse me can you help please',
      wordBank: ['can', 'Excuse', 'please', 'you', 'me', 'help', 'sorry', 'red'],
    },
    audioMatchTask: {
      promptAr: 'استمع للعبارة واختر معناها الصحيح:',
      promptEn: 'Listen to the teacher and pick the matching phrase:',
      hintEn: 'Listen for a polite expression of gratitude starting with /th/.',
      spokenWordEn: 'Thank you',
      options: [
        { wordEn: 'Excuse me', meaningAr: 'عفواً للفت الانتباه' },
        { wordEn: 'Please', meaningAr: 'من فضلك' },
        { wordEn: 'Thank you', meaningAr: 'شكراً لك' },
        { wordEn: 'Sorry', meaningAr: 'آسف' },
      ],
      correctIndex: 2,
    },
    dictationSentenceEn: 'Excuse me, please give me two red books.',
    dictationHintAr: 'جملة مهذبة فيها رقم (two) ولون (red) وكلمة please.',
    aiVerificationPromptAr:
      'اكتب جملة مهذبة تستخدم فيها Please أو Thank you أو Excuse me مع رقم (من ١ إلى ٢٠) أو لون (مثل red, blue, green).',
    aiVerificationPromptEn:
      'Write a polite sentence using Please, Thank you, or Excuse me along with a number (1-20) or a color.',
    aiVerificationSampleEn: 'Excuse me, I would like two blue pens, please. Thank you!',
    linkedResourceId: 'res-zamerican-phonetics',
    videoTakeawaysAr: [
      'في الأرقام 13–19 نضع شَدّة النطق في المقطع الثاني (thir-TEEN) لتجنب الخلط مع 30 (THIR-ty).',
      'كلمات اللطف الأربع (Please, Thank you, Excuse me, Sorry) تفتح لك أي حوار بأسلوب راقٍ.',
      'أخرج طرف لسانك قليلاً في Thank و Three لتنطق الثاء الصحيحة لا الساء.',
    ],
    linkedQuizId: 'quiz-a0-numbers-polite',
  },
  {
    id: 'lesson-3-pronouns-to-be',
    orderIndex: 3,
    cefrLevel: 'A0',
    dayNumber: 3,
    weekNumber: 1,
    titleAr: 'الخطوة ٣: ضمائر الفاعل وفعل الكينونة (I am / You are / He is)',
    titleEn: 'Subject Pronouns & Verb to Be',
    goalAr: 'بناء جمل اسمية صحيحة باستخدام الضمائر السبعة و am / is / are في الإثبات والنفي.',
    ruleTitleAr: 'كل جملة إنجليزية تحتاج فعلاً — لا تحذف am / is / are!',
    ruleExplanationAr:
      'نستخدم I am (أنا)، و You / We / They are (أنت/نحن/هم)، و He / She / It is (هو/هي/لغير العاقل). في الاختصار: I’m, You’re, He’s, She’s. وفي النفي نضيف not بعد الفعل مباشرة: I am not, He is not (isn’t).',
    commonMistakeEn: 'He happy and we students in Egypt.',
    correctFormEn: 'He is happy and we are students in Egypt.',
    vocabCards: [
      {
        id: 'v-d3-1',
        wordEn: 'I am (I’m)',
        phoneticAr: 'آي آم (آيم)',
        ipa: '/aɪ æm/',
        meaningAr: 'أنا (أكون)',
        exampleEn: 'I am ready to learn step by step.',
        exampleAr: 'أنا مستعد للتعلم خطوة بخطوة.',
        lessonDay: 3,
      },
      {
        id: 'v-d3-2',
        wordEn: 'You are (You’re)',
        phoneticAr: 'يو آر (يور)',
        ipa: '/juː ɑːr/',
        meaningAr: 'أنت / أنتم',
        exampleEn: 'You are very helpful, thank you!',
        exampleAr: 'أنت متعاون جداً، شكراً لك!',
        lessonDay: 3,
      },
      {
        id: 'v-d3-3',
        wordEn: 'He is / She is',
        phoneticAr: 'هي إز / شي إز',
        ipa: '/hiː ɪz/',
        meaningAr: 'هو / هي',
        exampleEn: 'He is my brother and she is my sister.',
        exampleAr: 'هو أخي وهي أختي.',
        lessonDay: 3,
      },
      {
        id: 'v-d3-4',
        wordEn: 'We are / They are',
        phoneticAr: 'وي آر / ذي آر',
        ipa: '/wiː ɑːr/',
        meaningAr: 'نحن / هم',
        exampleEn: 'We are happy because they are here.',
        exampleAr: 'نحن سعداء لأنهم هنا.',
        lessonDay: 3,
      },
    ],
    speakingPhrases: [
      {
        en: 'I am Hossam and I am from Egypt.',
        ar: 'أنا حسام وأنا من مصر.',
        phoneticAr: 'آي آم حسام آند آي آم فروم إيجپت',
      },
      {
        en: 'She is a good teacher and he is a hard-working student.',
        ar: 'هي معلمة جيدة وهو طالب مجتهد.',
        phoneticAr: 'شي إز أ گود تيتشر آند هي إز أ هارد ووركنغ ستيودنت',
      },
      {
        en: 'We are ready to practice English together.',
        ar: 'نحن مستعدون للتدرب على الإنجليزية معاً.',
        phoneticAr: 'وي آر ريدي تو پراكتس إنگلش توگيذر',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين جملة سليمة مع فعل الكينونة:',
      promptEn: 'Arrange the words to build a correct "to be" sentence:',
      hintEn: '"She" takes "is" and "we" takes "are". Join the two ideas with "and".',
      targetSentenceEn: 'She is happy and we are ready',
      wordBank: ['ready', 'She', 'we', 'is', 'and', 'happy', 'are', 'am'],
    },
    audioMatchTask: {
      promptAr: 'استمع للضمير والفعل واختر الترجمة الصحيحة:',
      promptEn: 'Listen to the pronoun + verb and select the exact match:',
      hintEn: 'Listen carefully for the plural pronoun ending in "are".',
      spokenWordEn: 'They are',
      options: [
        { wordEn: 'I am', meaningAr: 'أنا أكون' },
        { wordEn: 'He is', meaningAr: 'هو يكون' },
        { wordEn: 'They are', meaningAr: 'هم يكونون' },
        { wordEn: 'She is', meaningAr: 'هي تكون' },
      ],
      correctIndex: 2,
    },
    dictationSentenceEn: 'I am ready and she is a good teacher.',
    dictationHintAr: 'جملة تجمع I am ready مع she is.',
    aiVerificationPromptAr:
      'اكتب ٢ إلى ٣ جمل عن نفسك وعن شخص تعرفه مستخدماً ضمائر الفاعل وفعل الكينونة (I am / He is / She is / We are).',
    aiVerificationPromptEn:
      'Write 2-3 simple sentences about yourself and someone you know using subject pronouns and verb to be (am, is, are).',
    aiVerificationSampleEn:
      'I am Hossam and I am from Egypt. My friend is an engineer and we are excited to learn.',
    linkedResourceId: 'res-taleek-a0-foundations',
    videoTakeawaysAr: [
      'I تأخذ am، والمفرد (He/She/It) يأخذ is، والجمع و You تأخذ are.',
      'تجنب ترجمة "أنا طالب" إلى I student — الصحيح دائماً I am a student.',
      'في السؤال نعكس الترتيب ببساطة: Are you ready? / Is he at home?',
    ],
    linkedQuizId: 'quiz-a0-pronouns-to-be',
  },
  {
    id: 'lesson-4-articles-objects',
    orderIndex: 4,
    cefrLevel: 'A0',
    dayNumber: 4,
    weekNumber: 1,
    titleAr: 'الخطوة ٤: أدوات التعريف والتنكير (a / an / the) والأشياء اليومية',
    titleEn: 'Articles (a/an/the), Singular/Plural & Everyday Objects',
    goalAr: 'اختيار a أو an أو the بدقة والتمييز بين الاسم المفرد والجمع في حديثك اليومي.',
    ruleTitleAr: 'قاعدة الصوت (وليس الحرف فقط) مع a و an',
    ruleExplanationAr:
      'نضع a قبل الاسم المفرد المبدوء بصوت ساكن (a pen, a university)، و an قبل الاسم المفرد المبدوء بصوت متحرك (an apple, an hour لأن H صامت)، و the عند تحديد شيء معين يعرفه السامع (the book on the desk). ولا نستخدم a/an مع الجمع (books).',
    commonMistakeEn: 'I have a orange and two pen on table.',
    correctFormEn: 'I have an orange and two pens on the table.',
    vocabCards: [
      {
        id: 'v-d4-1',
        wordEn: 'a / an',
        phoneticAr: 'أ / آن',
        ipa: '/ə/ /æn/',
        meaningAr: 'أداتا نكرة للمفرد غير المحدد',
        exampleEn: 'I need a pen and an umbrella.',
        exampleAr: 'أحتاج قلماً ومظلة.',
        lessonDay: 4,
      },
      {
        id: 'v-d4-2',
        wordEn: 'the',
        phoneticAr: 'ذا / ذي',
        ipa: '/ðə/',
        meaningAr: 'الـ (للتعريف المحدد)',
        exampleEn: 'Please open the window near the door.',
        exampleAr: 'من فضلك افتح النافذة القريبة من الباب.',
        lessonDay: 4,
      },
      {
        id: 'v-d4-3',
        wordEn: 'Notebook / Key',
        phoneticAr: 'نوت بوك / كي',
        ipa: '/ˈnoʊtbʊk/',
        meaningAr: 'دفتر ملاحظات / مفتاح',
        exampleEn: 'The keys are next to my notebook.',
        exampleAr: 'المفاتيح بجانب دفتري.',
        lessonDay: 4,
      },
      {
        id: 'v-d4-4',
        wordEn: 'Umbrella / Hour',
        phoneticAr: 'أمبريلا / آور',
        ipa: '/ʌmˈbrelə/',
        meaningAr: 'مظلة / ساعة زمنية',
        exampleEn: 'I studied for an hour today.',
        exampleAr: 'درست لمدة ساعة اليوم.',
        lessonDay: 4,
      },
    ],
    speakingPhrases: [
      {
        en: 'I have a notebook, an apple, and two pens.',
        ar: 'لدي دفتر، وتفاحة، وقلمان.',
        phoneticAr: 'آي هاڤ أ نوت بوك، آن آپل، آند تو پينز',
      },
      {
        en: 'The phone is on the table.',
        ar: 'الهاتف على الطاولة.',
        phoneticAr: 'ذا فون إز أون ذا تيبول',
      },
      {
        en: 'An hour of daily practice makes a big difference.',
        ar: 'ساعة من التدريب اليومي تصنع فرقاً كبيراً.',
        phoneticAr: 'آن آور أوف دايلي پراكتس ميكس أ بيگ ديفرنس',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين جملة سليمة بأدوات التنكير والتعريف:',
      promptEn: 'Arrange the words using the articles "an" and "the" correctly:',
      hintEn: 'Use "an" before the vowel sound "apple" and "the" before "desk".',
      targetSentenceEn: 'I have an apple on the desk',
      wordBank: ['desk', 'an', 'have', 'the', 'apple', 'I', 'on', 'a'],
    },
    audioMatchTask: {
      promptAr: 'استمع للكلمة واختر معناها الصحيح:',
      promptEn: 'Listen to the word and choose the correct match:',
      hintEn: 'Starts with an "uh" sound and names something used in the rain.',
      spokenWordEn: 'Umbrella',
      options: [
        { wordEn: 'Notebook', meaningAr: 'دفتر ملاحظات' },
        { wordEn: 'Umbrella', meaningAr: 'مظلة (شمسية)' },
        { wordEn: 'Key', meaningAr: 'مفتاح' },
        { wordEn: 'Table', meaningAr: 'طاولة' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'She has an umbrella and three new books.',
    dictationHintAr: 'تذكر وضع an قبل umbrella وإضافة s للجمع في books.',
    aiVerificationPromptAr:
      'صف ٢ أو ٣ أشياء موجودة حولك الآن مستخدماً a و an و the واسماً جمعاً واحداً على الأقل.',
    aiVerificationPromptEn:
      'Describe 2-3 everyday objects around you using a, an, the, and at least one plural noun.',
    aiVerificationSampleEn:
      'I have a pen, an English book, and two notebooks on the desk.',
    linkedResourceId: 'res-zamerican-grammar',
    videoTakeawaysAr: [
      'العبرة بالصوت الأول للكلمة وليس الحرف المكتوب (an hour لأن h صامت، و a university لأنها تبدأ بصوت y).',
      'الجمع المنتظم يأخذ s/es، وهناك جمع شاذ مهم مثل: man -> men، person -> people، child -> children.',
      'لا تترك الاسم المفرد المعدود عارياً بدون أداة أو ضمير ملكية (I have book ❌ -> I have a book ✅).',
    ],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
  },

  // =========================================================================
  // LEVEL A1 (Steps 5-7): Core Daily Grammar, Prepositions & Listening
  // =========================================================================
  {
    id: 'lesson-5-present-questions',
    orderIndex: 5,
    cefrLevel: 'A1',
    dayNumber: 5,
    weekNumber: 1,
    titleAr: 'الخطوة ٥: المضارع البسيط للروتين والأسئلة بـ Do/Does مقابل Are',
    titleEn: 'Present Simple Daily Habits & Asking with Do/Does vs Are',
    goalAr: 'وصف عاداتك اليومية والتفريق التام بين Do you / Does he و Are you في الأسئلة.',
    ruleTitleAr: 'متى نستخدم Do/Does ومتى نستخدم Am/Is/Are؟',
    ruleExplanationAr:
      'إذا كان في سؤالك فعل حركة (work, live, like, speak) نستخدم Do أو Does (ويعود الفعل للمصدر مع does/doesn’t). أما إذا كان سؤالك عن اسم أو صفة أو مكان (ready, happy, at home) فنستخدم Am / Is / Are.',
    commonMistakeEn: 'Are you speak English? / Do you ready?',
    correctFormEn: 'Do you speak English? / Are you ready?',
    vocabCards: [
      {
        id: 'v-d5-1',
        wordEn: 'Usually',
        phoneticAr: 'يُوجوالي',
        ipa: '/ˈjuːʒuəli/',
        meaningAr: 'عادةً',
        exampleEn: 'I usually wake up at seven in the morning.',
        exampleAr: 'عادةً أستيقظ الساعة السابعة صباحاً.',
        lessonDay: 5,
      },
      {
        id: 'v-d5-2',
        wordEn: 'Practice',
        phoneticAr: 'پراكتِس',
        ipa: '/ˈpræktɪs/',
        meaningAr: 'يتدرب / ممارسة',
        exampleEn: 'How often do you practice speaking?',
        exampleAr: 'كم مرة تتدرب على التحدث؟',
        lessonDay: 5,
      },
      {
        id: 'v-d5-3',
        wordEn: 'Understand',
        phoneticAr: 'أندَرستاند',
        ipa: '/ˌʌndərˈstænd/',
        meaningAr: 'يفهم',
        exampleEn: 'I understand most English videos now.',
        exampleAr: 'أفهم معظم الفيديوهات الإنجليزية الآن.',
        lessonDay: 5,
      },
      {
        id: 'v-d5-4',
        wordEn: 'Look for',
        phoneticAr: 'لُك فور',
        meaningAr: 'يبحث عن',
        exampleEn: 'What are you looking for today?',
        exampleAr: 'عمّ تبحث اليوم؟',
        lessonDay: 5,
      },
    ],
    speakingPhrases: [
      {
        en: 'Do you have time to practice English with me?',
        ar: 'هل لديك وقت للتدرب على الإنجليزية معي؟',
        phoneticAr: 'دو يو هاڤ تايم تو پراكتس إنگلش وِذ مي؟',
      },
      {
        en: 'I usually listen to a short lesson before breakfast.',
        ar: 'عادةً أستمع لدرس قصير قبل الفطور.',
        phoneticAr: 'آي يوجوالي ليسن تو أ شورت ليسن بيفور بريكفاست',
      },
      {
        en: 'Does she study English every evening?',
        ar: 'هل تدرس الإنجليزية كل مساء؟',
        phoneticAr: 'داز شي ستادي إنگلش إڤري إيڤننغ؟',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين سؤال صحيح في المضارع البسيط:',
      promptEn: 'Order the tiles to ask a Present Simple habit question:',
      hintEn: 'Begin with "Do you" + base verb "practice" + time phrase "every morning".',
      targetSentenceEn: 'Do you practice English every morning',
      wordBank: ['every', 'Do', 'English', 'morning', 'you', 'practice', 'Are', 'speaking'],
    },
    audioMatchTask: {
      promptAr: 'استمع للكلمة واختر معناها الصحيح:',
      promptEn: 'Listen and pick the matching frequency adverb:',
      hintEn: 'Look for the adverb that means most of the time (about 80%).',
      spokenWordEn: 'Usually',
      options: [
        { wordEn: 'Never', meaningAr: 'أبداً' },
        { wordEn: 'Usually', meaningAr: 'عادةً' },
        { wordEn: 'Yesterday', meaningAr: 'أمس' },
        { wordEn: 'Quickly', meaningAr: 'بسرعة' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'Do you usually study English in the morning?',
    dictationHintAr: 'سؤال يبدأ بـ Do عن عادة المذاكرة صباحاً.',
    aiVerificationPromptAr:
      'اكتب جملة عن روتينك اليومي (باستخدام usually أو every day)، ثم اكتب سؤالاً لصديق باستخدام Do you أو Does he/she.',
    aiVerificationPromptEn:
      'Write one sentence about your daily routine and one question using Do you or Does he/she.',
    aiVerificationSampleEn:
      'I usually read for twenty minutes every morning. Do you study English at night?',
    linkedResourceId: 'res-murad-highyield',
    videoTakeawaysAr: [
      'أضف s للفعل مع he / she / it في المضارع البسيط (He works).',
      'مع النفي والسؤال نستخدم do/does ويعود الفعل للمصدر بدون s.',
      'تذكر: فعل حركة -> Do/Does | صفة أو اسم أو مكان -> Am/Is/Are.',
    ],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
  },
  {
    id: 'lesson-6-prepositions-rescue',
    orderIndex: 6,
    cefrLevel: 'A1',
    dayNumber: 6,
    weekNumber: 1,
    titleAr: 'الخطوة ٦: إنقاذ حروف الجر (in, on, at, for, since) والتعريف بالنفس',
    titleEn: 'Prepositions Rescue (in, on, at, for, since) & Introductions',
    goalAr: 'إتقان in / on / at مع الوقت والمكان، و for/since، والتعبير عن مهاراتك واهتماماتك.',
    ruleTitleAr: 'قاعدة الهرم لـ at / on / in + حروف الجر الثابتة',
    ruleExplanationAr:
      'نستخدم AT للساعات الدقيقة (at 9 AM) والأماكن المحددة (at home)، و ON للأيام والتواريخ (on Monday)، و IN للشهور والسنوات والمدن وفترات اليوم (in Cairo, in the morning). للمدة الزمنية نستخدم for، وللبداية since. وللمهارات: good at و interested in.',
    commonMistakeEn: 'I am good in English on the morning since two years.',
    correctFormEn: 'I am good at English in the morning, and I have studied for two years.',
    vocabCards: [
      {
        id: 'v-d6-1',
        wordEn: 'Good at',
        phoneticAr: 'گود آت',
        meaningAr: 'ماهر في / جيد في',
        exampleEn: 'She is really good at explaining grammar.',
        exampleAr: 'هي بارعة حقاً في شرح القواعد.',
        lessonDay: 6,
      },
      {
        id: 'v-d6-2',
        wordEn: 'Interested in',
        phoneticAr: 'إنترستِد إن',
        meaningAr: 'مهتم بـ',
        exampleEn: 'I am interested in learning natural English.',
        exampleAr: 'أنا مهتم بتعلم الإنجليزية الطبيعية.',
        lessonDay: 6,
      },
      {
        id: 'v-d6-3',
        wordEn: 'On time',
        phoneticAr: 'أون تايم',
        meaningAr: 'في الموعد المحدد بالضبط',
        exampleEn: 'Hossam always finishes his daily lesson on time.',
        exampleAr: 'حسام ينهي درسه اليومي دائماً في الموعد.',
        lessonDay: 6,
      },
      {
        id: 'v-d6-4',
        wordEn: 'For / Since',
        phoneticAr: 'فور / سينس',
        meaningAr: 'لمدة / منذ (نقطة البداية)',
        exampleEn: 'I have lived in Cairo for five years, since 2021.',
        exampleAr: 'أعيش في القاهرة منذ خمس سنوات، منذ ٢٠٢١.',
        lessonDay: 6,
      },
    ],
    speakingPhrases: [
      {
        en: 'I am interested in speaking clearly at work and in daily life.',
        ar: 'أنا مهتم بالتحدث بوضوح في العمل والحياة اليومية.',
        phoneticAr: 'آي آم إنترستِد إن سبيكنغ كليرلي آت وورك آند إن دايلي لايف',
      },
      {
        en: 'My study session starts at nine o’clock on Saturday.',
        ar: 'تبدأ جلسة دراستي الساعة التاسعة يوم السبت.',
        phoneticAr: 'ماي ستادي سيشن ستارتس آت ناين أوكلوك أون ساترداي',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين جملة سليمة بحروف الجر at و on:',
      promptEn: 'Build a sentence using the prepositions "at" and "on" accurately:',
      hintEn: 'Use "at" before exact clock time (nine) and "on" before days (Monday).',
      targetSentenceEn: 'I study English at nine on Monday',
      wordBank: ['Monday', 'at', 'study', 'on', 'I', 'English', 'nine', 'in'],
    },
    audioMatchTask: {
      promptAr: 'استمع للعبارة واختر معناها الصحيح:',
      promptEn: 'Listen to the adjective + preposition pair and match it:',
      hintEn: 'Notice the preposition that always follows "interested".',
      spokenWordEn: 'Interested in',
      options: [
        { wordEn: 'Afraid of', meaningAr: 'خائف من' },
        { wordEn: 'Interested in', meaningAr: 'مهتم بـ' },
        { wordEn: 'Late for', meaningAr: 'متأخر عن' },
        { wordEn: 'Responsible for', meaningAr: 'مسؤول عن' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'He is good at listening and interested in daily speaking.',
    dictationHintAr: 'جملة تجمع good at و interested in.',
    aiVerificationPromptAr:
      'عرّف عن نفسك ووقتك المفضل للدراسة في ٢–٣ جمل مستخدماً حروف الجر الصحيحة (in للمدينة، at للساعة، و interested in أو good at).',
    aiVerificationPromptEn:
      'Introduce yourself and your study schedule using correct prepositions (in, at, on, or interested in / good at).',
    aiVerificationSampleEn:
      'I live in Cairo and I am interested in speaking fluently. I study at eight o’clock in the evening.',
    linkedResourceId: 'res-murad-prepositions',
    videoTakeawaysAr: [
      'احفظ الكلمة مع حرف الجر الخاص بها ككتلة واحدة (interested in, good at, depend on).',
      'at للساعة، on لليوم، in للشهر وفترة اليوم (ما عدا at night).',
      'for للمدة الزمنية (for two years) و since للبداية (since 2024).',
    ],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
  },
  {
    id: 'lesson-7-listening-family-city',
    orderIndex: 7,
    cefrLevel: 'A1',
    dayNumber: 8,
    weekNumber: 2,
    titleAr: 'الخطوة ٧: أساسيات الاستماع والحديث عن العائلة والمدينة',
    titleEn: 'Listening Basics & Talking About Family and City',
    goalAr: 'فهم الربط الصوتي في الاستماع والحديث بوضوح عن عائلتك ومدينتك وما يوجد حولك.',
    ruleTitleAr: `'التقاط الكلمات المفتاحية + استخدام There is / There are'`.replace(/^'|'$/g, ''),
    ruleExplanationAr:
      'في الاستماع الطبيعي لا تتوقف عند كل كلمة غير مفهومة؛ التقط الأسماء والأفعال الرئيسية ولاحظ اختصارات الكلام (want to -> wanna). وعند وصف مدينتك أو بيتك استخدم There is للمفرد و There are للجمع (ولا تستخدم have بدلاً منها!).',
    commonMistakeEn: 'In my city have many cafés and my family have five people.',
    correctFormEn: 'There are many cafés in my city, and there are five people in my family.',
    vocabCards: [
      {
        id: 'v-d7-1',
        wordEn: 'Neighborhood',
        phoneticAr: 'نييبرهود',
        ipa: '/ˈneɪbərhʊd/',
        meaningAr: 'الحي السكني / الجوار',
        exampleEn: 'I live in a calm neighborhood near the park.',
        exampleAr: 'أعيش في حي هادئ قرب الحديقة.',
        lessonDay: 8,
      },
      {
        id: 'v-d7-2',
        wordEn: 'Parents / Siblings',
        phoneticAr: 'پيرَنتس / سِبلنغز',
        meaningAr: 'الوالدان / الإخوة والأخوات',
        exampleEn: 'My parents and siblings live in the same city.',
        exampleAr: 'والداي وإخوتي يعيشون في نفس المدينة.',
        lessonDay: 8,
      },
      {
        id: 'v-d7-3',
        wordEn: 'Quiet / Crowded',
        phoneticAr: 'كوايَت / كراودِد',
        meaningAr: 'هادئ / مزدحم',
        exampleEn: 'The street is quiet in the morning and crowded at night.',
        exampleAr: 'الشارع هادئ صباحاً ومزدحم ليلاً.',
        lessonDay: 8,
      },
      {
        id: 'v-d7-4',
        wordEn: 'Nearby',
        phoneticAr: 'نيرباي',
        meaningAr: 'قريب / بالجوار',
        exampleEn: 'There is a great library nearby.',
        exampleAr: 'توجد مكتبة رائعة بالجوار.',
        lessonDay: 8,
      },
    ],
    speakingPhrases: [
      {
        en: 'I live with my family in a friendly neighborhood.',
        ar: 'أعيش مع عائلتي في حي ودود.',
        phoneticAr: 'آي لِڤ وِذ ماي فاميلي إن أ فريندلي نييبرهود',
      },
      {
        en: 'There are nice parks and cafés near my home.',
        ar: 'توجد حدائق ومقاهٍ لطيفة قرب منزلي.',
        phoneticAr: 'ذير آر نايس پاركس آند كافيز نير ماي هوم',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لوصف مدينتك باستخدام There are:',
      promptEn: 'Arrange the tiles to describe your area with "There are":',
      hintEn: 'Start with "There are", then the plural noun "nice parks", then location.',
      targetSentenceEn: 'There are nice parks near my home',
      wordBank: ['home', 'are', 'parks', 'There', 'my', 'nice', 'near', 'is'],
    },
    audioMatchTask: {
      promptAr: 'استمع للكلمة واختر معناها الصحيح:',
      promptEn: 'Listen carefully and choose the matching place word:',
      hintEn: 'Hear the word starting with /n/ that refers to the local area where people live.',
      spokenWordEn: 'Neighborhood',
      options: [
        { wordEn: 'Airport', meaningAr: 'مطار' },
        { wordEn: 'Neighborhood', meaningAr: 'الحي السكني' },
        { wordEn: 'Hospital', meaningAr: 'مستشفى' },
        { wordEn: 'Library', meaningAr: 'مكتبة' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'My family lives in a friendly neighborhood near a park.',
    dictationHintAr: 'جملة عن العائلة والحي السكني.',
    aiVerificationPromptAr:
      'تحدث في ٢–٣ جمل عن عائلتك ومدينتك أو حيّك مستخدماً There is أو There are.',
    aiVerificationPromptEn:
      'Talk about your family and your city/neighborhood in 2-3 sentences using There is / There are.',
    aiVerificationSampleEn:
      'I live with my family in Cairo. There are five people in my family, and there is a nice park near my home.',
    linkedResourceId: 'res-zamerican-listening',
    videoTakeawaysAr: [
      'استمع للنص كاملاً أولاً لفهم الفكرة العامة قبل البحث عن التفاصيل.',
      'لوصف ما يوجد في مكان: There is (مفرد) و There are (جمع) — لا تقل In my city have.',
      'ربط الصوتيات السريع يجعل الكلمات القصيرة مثل of و to و and تندمج مع جاراتها.',
    ],
    linkedQuizId: 'quiz-day4-listening-comprehension',
  },

  // =========================================================================
  // LEVEL A2 (Steps 8-10): Storytelling, Everyday Errands & Future Plans
  // =========================================================================
  {
    id: 'lesson-8-past-simple',
    orderIndex: 8,
    cefrLevel: 'A2',
    dayNumber: 10,
    weekNumber: 2,
    titleAr: 'الخطوة ٨: سرد القصص بالماضي البسيط والأفعال الشاذة',
    titleEn: 'Past Simple Storytelling & Irregular Verbs',
    goalAr: 'التحدث بثقة عن أمس والأسبوع الماضي باستخدام الأفعال المنتظمة والشاذة وصيغة did / didn’t.',
    ruleTitleAr: 'المصدر بعد did / didn’t دائماً!',
    ruleExplanationAr:
      'نستخدم التصريف الثاني فقط في الجملة المثبتة (I went, I watched). أما في النفي والسؤال فتتحول did/didn’t لحمل زمن الماضي ويعود الفعل للأصل: Did you go? / I didn’t go.',
    commonMistakeEn: "Yesterday I didn't went outside because it was rained.",
    correctFormEn: "Yesterday I didn't go outside because it rained.",
    vocabCards: [
      {
        id: 'v-d8-1',
        wordEn: 'Yesterday',
        phoneticAr: 'يَسترداي',
        meaningAr: 'أمس',
        exampleEn: 'Yesterday I watched two lessons and took notes.',
        exampleAr: 'أمس شاهدت درسين ودوّنت ملاحظات.',
        lessonDay: 10,
      },
      {
        id: 'v-d8-2',
        wordEn: 'Decided to',
        phoneticAr: 'ديسايدِد تو',
        meaningAr: 'قرر أن',
        exampleEn: 'I decided to practice speaking for 20 minutes.',
        exampleAr: 'قررت أن أتدرب على التحدث لمدة ٢٠ دقيقة.',
        lessonDay: 10,
      },
      {
        id: 'v-d8-3',
        wordEn: 'Went / Saw / Had',
        phoneticAr: 'وِنت / سو / هاد',
        meaningAr: 'ذهب / رأى / امتلك أو تناول',
        exampleEn: 'I went to the café and had a great conversation.',
        exampleAr: 'ذهبت إلى المقهى وأجريت محادثة رائعة.',
        lessonDay: 10,
      },
      {
        id: 'v-d8-4',
        wordEn: 'As a result',
        phoneticAr: 'آز أ ريزَلت',
        meaningAr: 'ونتيجةً لذلك',
        exampleEn: 'I repeated every sentence; as a result, I spoke faster.',
        exampleAr: 'كررت كل جملة؛ ونتيجةً لذلك تحدثت أسرع.',
        lessonDay: 10,
      },
    ],
    speakingPhrases: [
      {
        en: 'Last night I studied for an hour and practiced pronunciation.',
        ar: 'الليلة الماضية درست لساعة وتدربت على النطق.',
        phoneticAr: 'لاست نايت آي ستاديد فور آن آور آند پراكتست پروننسييشن',
      },
      {
        en: "I didn't forget the new words because I used them in sentences.",
        ar: 'لم أنسَ الكلمات الجديدة لأنني استخدمتها في جمل.',
        phoneticAr: 'آي ديدنت فورگيت ذا نيو ووردز بيكوز آي يوزد ذيم إن سينتنسز',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين جملة نفي صحيحة في الماضي البسيط:',
      promptEn: 'Order the tiles to form a negative Past Simple sentence:',
      hintEn: 'After "did not", always use the base verb "go" (not "went").',
      targetSentenceEn: 'Yesterday I did not go out',
      wordBank: ['go', 'Yesterday', 'not', 'out', 'did', 'I', 'went', 'was'],
    },
    audioMatchTask: {
      promptAr: 'استمع للكلمة واختر معناها الصحيح:',
      promptEn: 'Listen and match the past time marker you hear:',
      hintEn: 'Listen for the word referring to the day before today.',
      spokenWordEn: 'Yesterday',
      options: [
        { wordEn: 'Tomorrow', meaningAr: 'غداً' },
        { wordEn: 'Yesterday', meaningAr: 'أمس' },
        { wordEn: 'Always', meaningAr: 'دائماً' },
        { wordEn: 'Later', meaningAr: 'لاحقاً' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'Yesterday I went to the library and learned ten new words.',
    dictationHintAr: 'جملة ماضي بسيط تبدأ بـ Yesterday.',
    aiVerificationPromptAr:
      'احكِ قصة قصيرة عمّا فعلته أمس أو في عطلة نهاية الأسبوع في ٢–٣ جمل بالماضي البسيط (استخدم فعلاً شاذاً أو صيغة didn’t).',
    aiVerificationPromptEn:
      'Write 2-3 sentences telling what you did yesterday using Past Simple (including an irregular verb or didn’t).',
    aiVerificationSampleEn:
      "Yesterday I woke up early and went to a café. I didn't waste time because I studied English.",
    linkedResourceId: 'res-murad-past',
    videoTakeawaysAr: [
      'احفظ أهم ١٥ فعلاً شاذاً: go-went, see-saw, do-did, have-had, take-took, make-made.',
      'بعد did و didn’t الفعل يعود للمصدر بدون d أو ed.',
      'اربط أحداث قصتك بكلمات: First, Then, Finally.',
    ],
    linkedQuizId: 'quiz-day5-grammar-prepositions-past',
  },
  {
    id: 'lesson-9-daily-errands',
    orderIndex: 9,
    cefrLevel: 'A2',
    dayNumber: 13,
    weekNumber: 2,
    titleAr: 'الخطوة ٩: المشاوير اليومية (المقهى، التسوق، والأسئلة المهذبة)',
    titleEn: 'Daily Errands: Café, Shopping & Polite Questions',
    goalAr: 'إتقان صيغ الطلب المهذبة في المقهى والتسوق بدلاً من الأوامر المباشرة.',
    ruleTitleAr: 'سحر Could I / Would you mind / I’d like',
    ruleExplanationAr:
      'في الإنجليزية يبدو قول "Give me coffee" حاداً. البديل اللطيف والطبيعي هو: "Could I have..." أو "I would like..." أو "Excuse me, how much is this?". وعند السؤال داخل جملة مهذبة نضع is في النهاية: Could you tell me where the exit is?',
    commonMistakeEn: 'Give me one coffee and tell me where is the exit.',
    correctFormEn: 'Could I have a coffee, please? Could you tell me where the exit is?',
    vocabCards: [
      {
        id: 'v-d9-1',
        wordEn: 'Could I have...?',
        phoneticAr: 'كود آي هاڤ',
        meaningAr: 'هل يمكنني الحصول على...؟',
        exampleEn: 'Could I have a bottle of water, please?',
        exampleAr: 'هل يمكنني الحصول على زجاجة ماء من فضلك؟',
        lessonDay: 13,
      },
      {
        id: 'v-d9-2',
        wordEn: 'How much is it?',
        phoneticAr: 'هاو ماتش إز إت',
        meaningAr: 'كم سعره؟',
        exampleEn: 'Excuse me, how much is this jacket?',
        exampleAr: 'عفواً، كم سعر هذه السترة؟',
        lessonDay: 13,
      },
      {
        id: 'v-d9-3',
        wordEn: 'Do you accept cards?',
        phoneticAr: 'دو يو أكسيپت كاردز',
        meaningAr: 'هل تقبلون الدفع بالبطاقة؟',
        exampleEn: 'Do you accept credit cards or cash only?',
        exampleAr: 'هل تقبلون البطاقات أم الدفع نقداً فقط؟',
        lessonDay: 13,
      },
      {
        id: 'v-d9-4',
        wordEn: 'I am just looking',
        phoneticAr: 'آي آم جَست لُكنغ',
        meaningAr: 'أنا أتفرج فقط (شكراً)',
        exampleEn: 'Thank you, I am just looking around right now.',
        exampleAr: 'شكراً لك، أنا أتفرج فقط الآن.',
        lessonDay: 13,
      },
    ],
    speakingPhrases: [
      {
        en: 'Excuse me, could I have an iced coffee to go, please?',
        ar: 'عفواً، هل يمكنني الحصول على قهوة مثلجة سفري من فضلك؟',
        phoneticAr: 'إكسكيوز مي، كود آي هاڤ آن آيست كوفي تو گو، پليز؟',
      },
      {
        en: 'Do you have this shirt in a medium size?',
        ar: 'هل يتوفر هذا القميص بمقاس وسط؟',
        phoneticAr: 'دو يو هاڤ ذِس شيرت إن أ ميديوم سايز؟',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لطلب مشروب بأسلوب مهذب:',
      promptEn: 'Build a polite cafe order sentence from these word tiles:',
      hintEn: 'Start with "Could I have", followed by "a coffee" and end with "please".',
      targetSentenceEn: 'Could I have a coffee please',
      wordBank: ['coffee', 'have', 'Could', 'please', 'a', 'I', 'give', 'me'],
    },
    audioMatchTask: {
      promptAr: 'استمع للسؤال واختر معناه الصحيح:',
      promptEn: 'Listen to the shopping question and choose the match:',
      hintEn: 'Listen for the phrase that asks about price or cost.',
      spokenWordEn: 'How much is it?',
      options: [
        { wordEn: 'What time is it?', meaningAr: 'كم الساعة؟' },
        { wordEn: 'How much is it?', meaningAr: 'كم سعره؟' },
        { wordEn: 'Where is it?', meaningAr: 'أين هو؟' },
        { wordEn: 'Who is it?', meaningAr: 'من هذا؟' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'Could you tell me how much this costs, please?',
    dictationHintAr: 'سؤال مهذب عن السعر يبدأ بـ Could you tell me.',
    aiVerificationPromptAr:
      'تخيّل أنك في مقهى أو متجر: اكتب طلباً مهذباً وسؤالاً عن السعر أو المقاس بالإنجليزية.',
    aiVerificationPromptEn:
      'Roleplay a café or shopping errand: write a polite request and ask about the price or size.',
    aiVerificationSampleEn:
      'Excuse me, could I have a large coffee to go, please? Also, how much is this jacket?',
    linkedResourceId: 'res-zamerican-conversation',
    videoTakeawaysAr: [
      'Could I have / I’d like هي مفتاحك للحديث المهذب في أي مكان.',
      'to go = سفري | for here = هنا في المقهى.',
      'عند السؤال داخل جملة مهذبة: Could you tell me where the exit is? (نضع is في الآخر!).',
    ],
    linkedQuizId: 'quiz-day3-daily-conversations',
  },
  {
    id: 'lesson-10-future-plans',
    orderIndex: 10,
    cefrLevel: 'A2',
    dayNumber: 16,
    weekNumber: 3,
    titleAr: 'الخطوة ١٠: الخطط المستقبلية (Will مقابل Going to)',
    titleEn: 'Future Plans: Will vs Going to',
    goalAr: 'التعبير الدقيق عن خططك المستقبلية المسبقة (going to) وقراراتك اللحظية أو وعودك (will).',
    ruleTitleAr: 'الفرق العملي بين will و going to',
    ruleExplanationAr:
      'نستخدم am/is/are going to لخطة قررتها مسبقاً (I am going to travel next week)، بينما نستخدم will للقرار اللحظي أثناء الكلام أو الوعد (I will help you right now!). لا تجمع will و going to معاً أبداً!',
    commonMistakeEn: 'I will going to visit my friend tomorrow.',
    correctFormEn: 'I am going to visit my friend tomorrow.',
    vocabCards: [
      {
        id: 'v-d10-1',
        wordEn: 'I am going to',
        phoneticAr: 'آي آم گوِنغ تو (أو گانا)',
        meaningAr: 'سوف (لخطة مسبقة)',
        exampleEn: 'I am going to practice speaking with AI tonight.',
        exampleAr: 'سأتدرب على التحدث مع المعلم الذكي الليلة.',
        lessonDay: 16,
      },
      {
        id: 'v-d10-2',
        wordEn: 'Right now',
        phoneticAr: 'رايت ناو',
        meaningAr: 'الآن في هذه اللحظة',
        exampleEn: 'Right now, I am listening to a BBC episode.',
        exampleAr: 'الآن، أنا أستمع لحلقة من BBC.',
        lessonDay: 16,
      },
      {
        id: 'v-d10-3',
        wordEn: 'Next week',
        phoneticAr: 'نيكست ويك',
        meaningAr: 'الأسبوع القادم',
        exampleEn: 'Next week I will start B1 listening challenges.',
        exampleAr: 'الأسبوع القادم سأبدأ تحديات استماع مستوى B1.',
        lessonDay: 16,
      },
      {
        id: 'v-d10-4',
        wordEn: 'Looking forward to',
        phoneticAr: 'لُكنغ فوروارد تو',
        meaningAr: 'أتطلع بشوق إلى',
        exampleEn: 'I am looking forward to speaking fluently!',
        exampleAr: 'أتطلع بشوق للتحدث بطلاقة!',
        lessonDay: 16,
      },
    ],
    speakingPhrases: [
      {
        en: 'I am going to finish my listening lesson before dinner.',
        ar: 'سأنهي درس الاستماع الخاص بي قبل العشاء.',
        phoneticAr: 'آي آم گوِنغ تو فينِش ماي ليسننغ ليسن بيفور دينر',
      },
      {
        en: 'That sounds great — I will send you the link right now.',
        ar: 'يبدو ذلك رائعاً — سأرسل لك الرابط فوراً.',
        phoneticAr: 'ذات ساوندز گريت — آي وِل سيند يو ذا لينك رايت ناو',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات للتعبير عن خطة مستقبلية مسبقة:',
      promptEn: 'Order the words to express an arranged future plan:',
      hintEn: 'Use "I am going to" + base verb "travel" + time expression.',
      targetSentenceEn: 'I am going to travel next month',
      wordBank: ['month', 'going', 'I', 'travel', 'to', 'am', 'next', 'will'],
    },
    audioMatchTask: {
      promptAr: 'استمع للعبارة واختر معناها الصحيح:',
      promptEn: 'Listen to the expression and choose the exact match:',
      hintEn: 'Listen for the phrase expressing excitement about the future.',
      spokenWordEn: 'Looking forward to',
      options: [
        { wordEn: 'Looking back at', meaningAr: 'يتذكر الماضي' },
        { wordEn: 'Looking forward to', meaningAr: 'يتطلع بشوق إلى' },
        { wordEn: 'Running out of', meaningAr: 'ينفد منه' },
        { wordEn: 'Giving up on', meaningAr: 'يستسلم' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'I am going to practice English for thirty minutes tonight.',
    dictationHintAr: 'خطة مستقبلية تبدأ بـ I am going to.',
    aiVerificationPromptAr:
      'اكتب خطة واحدة تنوي تنفيذها الأسبوع القادم باستخدام going to، ووعداً أو قراراً لحظياً باستخدام will.',
    aiVerificationPromptEn:
      'Write one planned goal using going to and one quick promise or decision using will.',
    aiVerificationSampleEn:
      'Next week I am going to finish two English lessons, and tonight I will review my new words.',
    linkedResourceId: 'res-bbc-tim-pronunciation',
    videoTakeawaysAr: [
      'لا تجمع will و going to معاً أبداً!',
      'بعد look forward to يأتي اسم أو فعل + ing (to meeting / to speaking).',
      'المضارع المستمر: am/is/are + V-ing لوصف ما يحدث الآن أو ترتيب قريب.',
    ],
    linkedQuizId: 'quiz-day2-tenses-sentence-building',
  },

  // =========================================================================
  // LEVEL B1 (Steps 11-12): Opinions, Connectors, Listening & Graduation
  // =========================================================================
  {
    id: 'lesson-11-opinions-connectors',
    orderIndex: 11,
    cefrLevel: 'B1',
    dayNumber: 19,
    weekNumber: 3,
    titleAr: 'الخطوة ١١: إبداء الرأي، الروابط (However / In my opinion)، والاستماع',
    titleEn: 'Expressing Opinions, Connectors & Listening (B1)',
    goalAr: 'تحويل جملك القصيرة إلى أفكار متماسكة باستخدام because / although / however / in my opinion.',
    ruleTitleAr: 'قاعدة الربط الذكي (بدون تكرار and وبدون جمع although مع but)',
    ruleExplanationAr:
      'بدل ربط كل كلامك بـ and، استخدم because للسبب، so للنتيجة، however / although للتناقض (رغم أن)، و In my opinion لإبداء رأيك بثقة. وتذكّر: لا نجمع although و but في جملة واحدة!',
    commonMistakeEn: 'Although it was raining, but I went out.',
    correctFormEn: 'Although it was raining, I went out.',
    vocabCards: [
      {
        id: 'v-d11-1',
        wordEn: 'In my opinion',
        phoneticAr: 'إن ماي أوبينيون',
        meaningAr: 'في رأيي',
        exampleEn: 'In my opinion, listening every day makes a huge difference.',
        exampleAr: 'في رأيي، الاستماع يومياً يصنع فرقاً كبيراً.',
        lessonDay: 19,
      },
      {
        id: 'v-d11-2',
        wordEn: 'However',
        phoneticAr: 'هاوإيڤَر',
        meaningAr: 'ومع ذلك / لكن',
        exampleEn: 'English grammar looks tricky at first; however, practice makes it easy.',
        exampleAr: 'قواعد الإنجليزية تبدو صعبة بالبداية؛ ومع ذلك تصبح سهلة بالتدريب.',
        lessonDay: 19,
      },
      {
        id: 'v-d11-3',
        wordEn: 'Therefore / So',
        phoneticAr: 'ذيرفور / سو',
        meaningAr: 'لذلك / وبالتالي',
        exampleEn: 'I want to understand native speakers, so I watch BBC clips.',
        exampleAr: 'أريد فهم المتحدثين الأصليين، لذلك أشاهد مقاطع BBC.',
        lessonDay: 19,
      },
      {
        id: 'v-d11-4',
        wordEn: 'Actually',
        phoneticAr: 'أكتشوالي',
        meaningAr: 'في الحقيقة / واقعياً',
        exampleEn: 'Actually, I find speaking easier when I slow down.',
        exampleAr: 'في الحقيقة، أجد التحدث أسهل عندما أبطئ سرعتي قليلاً.',
        lessonDay: 19,
      },
    ],
    speakingPhrases: [
      {
        en: 'In my opinion, speaking aloud is better than only reading silently.',
        ar: 'في رأيي، التحدث بصوت عالٍ أفضل من القراءة الصامتة فقط.',
        phoneticAr: 'إن ماي أوبينيون، سبيكنغ ألاود إز بيتر ذان أونلي ريدنغ سايلنتلي',
      },
      {
        en: 'Although some words are difficult, I keep practicing every day.',
        ar: 'رغم أن بعض الكلمات صعبة، أواصل التدرب كل يوم.',
        phoneticAr: 'أولذو صَم ووردز آر ديفيكالت، آي كيپ پراكتسنغ إڤري داي',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين جملة تناقض سليمة باستخدام Although (بدون but!):',
      promptEn: 'Build a clean contrast sentence using "Although" (no "but"!):',
      hintEn: 'Remember: do not put "but" in the second clause when you start with "Although".',
      targetSentenceEn: 'Although it was hard I succeeded',
      wordBank: ['hard', 'Although', 'succeeded', 'was', 'it', 'I', 'but', 'and'],
    },
    audioMatchTask: {
      promptAr: 'استمع للرابط واختر معناه الصحيح:',
      promptEn: 'Listen to the transition connector and pick the match:',
      hintEn: 'Listen for the formal connector used to introduce a contrasting point.',
      spokenWordEn: 'However',
      options: [
        { wordEn: 'Because', meaningAr: 'لأن' },
        { wordEn: 'However', meaningAr: 'ومع ذلك / لكن' },
        { wordEn: 'Finally', meaningAr: 'أخيراً' },
        { wordEn: 'For example', meaningAr: 'على سبيل المثال' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'In my opinion, daily listening helps you speak much more naturally.',
    dictationHintAr: 'جملة تعبير عن الرأي تبدأ بـ In my opinion.',
    aiVerificationPromptAr:
      'عبّر عن رأيك في أفضل طريقة لتعلّم الإنجليزية في ٢–٣ جمل مستخدماً In my opinion مع رابط مثل However أو Although أو because.',
    aiVerificationPromptEn:
      'Share your opinion on the best way to learn English in 2-3 sentences using In my opinion and a connector (However, Although, or because).',
    aiVerificationSampleEn:
      'In my opinion, daily listening is essential because it trains your ear. Although fast speakers seem hard at first, consistent practice makes everything clearer.',
    linkedResourceId: 'res-bbc-6min-english',
    videoTakeawaysAr: [
      'لا تضع although و but في نفس الجملة الإنجليزية أبداً.',
      'ابدأ رأيك بـ I think / In my opinion / From my point of view.',
      'حلقات BBC 6 Minute English ممتازة لالتقاط أدوات الربط في حوار حقيقي.',
    ],
    linkedQuizId: 'quiz-bbc-listening-connectors',
  },
  {
    id: 'lesson-12-present-perfect-fluency',
    orderIndex: 12,
    cefrLevel: 'B1',
    dayNumber: 24,
    weekNumber: 4,
    titleAr: 'الخطوة ١٢: المضارع التام للخبرات والتخرج بمحادثة B1 الطلقة',
    titleEn: 'Present Perfect Life Experiences & Fluent Conversation Graduation',
    goalAr: 'الربط بين الماضي والحاضر للحديث عن إنجازاتك وتجاربك وإجراء محادثة التخرج بثقة.',
    ruleTitleAr: 'متى نستخدم Have/Has + التصريف الثالث؟',
    ruleExplanationAr:
      'نستخدم المضارع التام (I have learned / Have you ever...?) لتجربة في حياتك دون تحديد وقت انتهائها (أو مع already, yet, just, for, since). أما إذا حددت وقتاً ماضياً (yesterday, in 2024) فنستخدم الماضي البسيط!',
    commonMistakeEn: 'I have watched that video yesterday and took great progress.',
    correctFormEn: 'I watched that video yesterday, and I have made great progress!',
    vocabCards: [
      {
        id: 'v-d12-1',
        wordEn: 'Have you ever...?',
        phoneticAr: 'هاڤ يو إيڤَر',
        meaningAr: 'هل سبق لك أن...؟',
        exampleEn: 'Have you ever talked with a native speaker online?',
        exampleAr: 'هل سبق أن تحدثت مع متحدث أصلي عبر الإنترنت؟',
        lessonDay: 24,
      },
      {
        id: 'v-d12-2',
        wordEn: 'Already / Yet',
        phoneticAr: 'أولريدي / يِت',
        meaningAr: 'بالفعل / حتى الآن (في النفي والسؤال)',
        exampleEn: 'I have already finished all twelve academy steps!',
        exampleAr: 'لقد أنهيت بالفعل جميع خطوات الأكاديمية الاثنتي عشرة!',
        lessonDay: 24,
      },
      {
        id: 'v-d12-3',
        wordEn: 'Recently',
        phoneticAr: 'ريسِنتلي',
        meaningAr: 'مؤخراً / حديثاً',
        exampleEn: 'Recently, I have noticed a big improvement in my listening.',
        exampleAr: 'مؤخراً، لاحظت تحسناً كبيراً في استماعي.',
        lessonDay: 24,
      },
      {
        id: 'v-d12-4',
        wordEn: 'Make progress',
        phoneticAr: 'ميك پروگرِس',
        meaningAr: 'يحرز تقدماً',
        exampleEn: 'Hossam has made great progress this month.',
        exampleAr: 'حسام أحرز تقدماً رائعاً هذا الشهر.',
        lessonDay: 24,
      },
    ],
    speakingPhrases: [
      {
        en: 'I have made real progress because I practiced every day.',
        ar: 'لقد أحرزت تقدماً حقيقياً لأنني تدربت كل يوم.',
        phoneticAr: 'آي هاڤ ميد ريل پروگرس بيكوز آي پراكتست إڤري داي',
      },
      {
        en: 'Have you ever tried shadowing a slow English podcast?',
        ar: 'هل سبق لك تجربة التظليل الصوتي لبودكاست إنجليزي بطيء؟',
        phoneticAr: 'هاڤ يو إيڤر ترايد شادوينغ أ سلو إنگلش پودكاست؟',
      },
    ],
    tapBuilderTask: {
      promptAr: 'رتّب الكلمات لتكوين جملة تخرج بالمضارع التام (make progress):',
      promptEn: 'Order the tiles to express your recent achievement using Present Perfect:',
      hintEn: 'Use "I have" + past participle "made" + "great progress recently".',
      targetSentenceEn: 'I have made great progress recently',
      wordBank: ['progress', 'have', 'great', 'recently', 'made', 'I', 'take', 'did'],
    },
    audioMatchTask: {
      promptAr: 'استمع للتعبير واختر معناه الصحيح:',
      promptEn: 'Listen to the collocation and choose the matching phrase:',
      hintEn: 'Listen for the verb "make" paired with "progress".',
      spokenWordEn: 'Make progress',
      options: [
        { wordEn: 'Make a mistake', meaningAr: 'يرتكب خطأً' },
        { wordEn: 'Make progress', meaningAr: 'يحرز تقدماً' },
        { wordEn: 'Take a break', meaningAr: 'يأخذ استراحة' },
        { wordEn: 'Fall behind', meaningAr: 'يتأخر عن الركب' },
      ],
      correctIndex: 1,
    },
    dictationSentenceEn: 'I have learned many useful expressions over the past three weeks.',
    dictationHintAr: 'جملة في المضارع التام (I have learned...).',
    aiVerificationPromptAr:
      'تحدي التخرج النهائي: اكتب فقرة من ٣ جمل تلخص ما تعلمته وتجربتك في الإنجليزية مؤخراً مستخدماً المضارع التام (have/has + V3) مع خطتك القادمة.',
    aiVerificationPromptEn:
      'Graduation challenge: Write 3 sentences about what you have learned and achieved recently using Present Perfect, plus your next English goal.',
    aiVerificationSampleEn:
      'I have practiced English every day and I have made great progress in speaking. Yesterday I finished a listening lesson, and I am going to keep improving toward B2!',
    linkedResourceId: 'res-vanessa-speakwithme',
    videoTakeawaysAr: [
      'Have/Has + V3 = تجربة بدون ذكر وقت محدد أو أثر مستمر للآن.',
      'last week / yesterday / 2024 تجبرك على الماضي البسيط (watched، لا have watched).',
      'الأفعال المهمة: take progress خطأ ❌ — الصحيح make progress ✅.',
    ],
    linkedQuizId: 'quiz-present-perfect-fluency',
  },
];

export const LESSON_VIDEO_CHECKPOINTS: Record<string, VideoCheckpointItem[]> = {
  'lesson-1-alphabet-greetings': [
    {
      id: 'vc-l1-1',
      videoIdOrIndex: '77IK9T45kiU',
      timeSec: 110,
      promptEn: 'Which five letters are the core English vowels?',
      options: ['A, E, I, O, U', 'B, C, D, F, G', 'M, N, P, R, S'],
      correctIndex: 0,
      explanationEn: 'A, E, I, O, and U are the 5 core English vowels that shape word pronunciation.',
      explanationAr: 'الحروف المتحركة الأساسية هي 5 حروف: A, E, I, O, U وتتحكم في فتح أو مد نطق الكلمات.',
    },
    {
      id: 'vc-l1-2',
      videoIdOrIndex: '77IK9T45kiU',
      timeSec: 270,
      promptEn: 'Which self-introduction sentence includes the required verb?',
      options: ['My name Hossam.', 'My name is Hossam.', 'Name Hossam am.'],
      correctIndex: 1,
      explanationEn: 'Every English sentence needs a verb: use "is" in "My name is Hossam."',
      explanationAr: 'لا بد من وضع الفعل المساعد is دائماً في جملة التعريف: My name is Hossam.',
    },
    {
      id: 'vc-l1-3',
      videoIdOrIndex: 'LnXUl2e2Np0',
      timeSec: 150,
      promptEn: 'How do you pronounce the English letter /p/ accurately?',
      options: [
        'Push a clear puff of air from closed lips with no throat vibration',
        'Vibrate your throat exactly like /b/',
        'Keep your mouth open silently',
      ],
      correctIndex: 0,
      explanationEn: 'Unvoiced /p/ uses a crisp burst of air from the lips, unlike voiced /b/.',
      explanationAr: 'حرف P يخرج بنفخة هواء واضحة من الشفتين دون اهتزاز في الحنجرة، عكس B.',
    },
    {
      id: 'vc-l1-4',
      videoIdOrIndex: '804e5iDYzSc',
      timeSec: 220,
      promptEn: 'Why should beginners focus on letter sounds inside real words?',
      options: [
        'Because letter sounds let you read and pronounce unfamiliar words quickly',
        'Because alphabet names never change inside words',
        'Because vowels are always silent',
      ],
      correctIndex: 0,
      explanationEn: 'Learning phonics sounds helps you decode new words instead of guessing from letter names.',
      explanationAr: 'تعلّم صوت الحرف داخل الكلمة يفتح لك القراءة السريعة لأي كلمة جديدة.',
    },
  ],
  'lesson-2-numbers-polite': [
    {
      id: 'vc-l2-1',
      videoIdOrIndex: 'pI3CrFMsduY',
      timeSec: 145,
      promptEn: 'How do native speakers separate 14 (fourteen) from 40 (forty)?',
      options: [
        'Stress the end of four-TEEN and the start of FOR-ty',
        'Say both numbers with the exact same rhythm',
        'Drop the first syllable completely',
      ],
      correctIndex: 0,
      explanationEn: 'Teen numbers (13-19) stress the second syllable (-TEEN); tens (30-90) stress the first syllable.',
      explanationAr: 'أرقام 13–19 يُشدد فيها المقطع الأخير (-TEEN) أما العشرات مثل 40 فيُشدد أولها (FOR-ty).',
    },
    {
      id: 'vc-l2-2',
      videoIdOrIndex: 'VYeBYn970a8',
      timeSec: 240,
      promptEn: 'How do you read the percentage 2.5% aloud in English?',
      options: ['Two five percent', 'Two point five percent', 'Five over two percent'],
      correctIndex: 1,
      explanationEn: 'Pronounce the decimal dot as "point" followed by each digit and "percent".',
      explanationAr: 'النقطة العشرية تُقرأ دائماً point ثم الرقم ثم percent: two point five percent.',
    },
    {
      id: 'vc-l2-3',
      videoIdOrIndex: 'orWL34vG3tY',
      timeSec: 195,
      promptEn: 'When is "Excuse me" the best polite choice?',
      options: [
        'Before asking a question or getting someone’s attention politely',
        'Only after dropping a glass',
        'Only when ending a phone call',
      ],
      correctIndex: 0,
      explanationEn: 'Use "Excuse me" to politely get attention or start a request; use "Sorry" to apologize.',
      explanationAr: 'نستخدم Excuse me للفت الانتباه بأدب قبل الطلب أو السؤال، أما Sorry فللاعتذار.',
    },
    {
      id: 'vc-l2-4',
      videoIdOrIndex: 'orWL34vG3tY',
      timeSec: 360,
      promptEn: 'Which sound should your tongue make at the start of "Thank you"?',
      options: [
        'Soft /θ/ with the tongue tip gently between the front teeth',
        'A hard /s/ like "Sank you"',
        'A hard /t/ like "Tank you"',
      ],
      correctIndex: 0,
      explanationEn: 'Place the tongue tip lightly between your teeth for the voiceless /θ/ sound in "Thank".',
      explanationAr: 'أخرج طرف لسانك بلطف بين أسنانك الأمامية لنطق الثاء الصحيحة في Thank you.',
    },
  ],
  'lesson-3-pronouns-to-be': [
    {
      id: 'vc-l3-1',
      videoIdOrIndex: '2pRs3o-EDZs',
      timeSec: 135,
      promptEn: 'Which form of "to be" matches the pronouns You, We, and They?',
      options: ['am', 'is', 'are'],
      correctIndex: 2,
      explanationEn: '"You", "We", and "They" always pair with "are" in the present tense.',
      explanationAr: 'ضمائر الجمع بالإضافة إلى You تأخذ دائماً الفعل المساعد are.',
    },
    {
      id: 'vc-l3-2',
      videoIdOrIndex: 'q-UWTTeYd80',
      timeSec: 210,
      promptEn: 'Which sentence correctly avoids dropping the verb "to be"?',
      options: [
        'He happy and we students.',
        'He is happy and we are students.',
        'He are happy and we is students.',
      ],
      correctIndex: 1,
      explanationEn: 'Singular "He" takes "is", and plural "we" takes "are". Never omit the verb in English.',
      explanationAr: 'المفرد He يأخذ is والجمع we يأخذ are — لا نحذف فعل الكينونة في الجملة الإنجليزية أبداً.',
    },
    {
      id: 'vc-l3-3',
      videoIdOrIndex: '7v9_kF0lF9k',
      timeSec: 115,
      promptEn: 'How do you turn "You are ready." into a quick yes/no question?',
      options: ['Do you are ready?', 'Are you ready?', 'You ready are?'],
      correctIndex: 1,
      explanationEn: 'Invert the subject and "to be": move "Are" before "you" without adding "Do".',
      explanationAr: 'مع أفعال الكينونة نعكس الفاعل والفعل مباشرة: Are you ready? دون استخدام Do.',
    },
  ],
  'lesson-4-articles-objects': [
    {
      id: 'vc-l4-1',
      videoIdOrIndex: '26qCP6YLfiA',
      timeSec: 165,
      promptEn: 'Why do we say "an hour" instead of "a hour"?',
      options: [
        'Because the "h" is silent and the word starts with a vowel sound',
        'Because "hour" is always plural',
        'Because all time words take "an"',
      ],
      correctIndex: 0,
      explanationEn: 'Choose "a" vs "an" by the opening sound, not spelling: silent "h" gives an /aʊ/ vowel sound.',
      explanationAr: 'العبرة بالصوت لا بالحرف المكتوب: حرف h في hour صامت وتبدأ الكلمة بصوت متحرك فتأخذ an.',
    },
    {
      id: 'vc-l4-2',
      videoIdOrIndex: 'GAh_afFjZmM',
      timeSec: 190,
      promptEn: 'Which phrase is grammatically correct for plural objects?',
      options: ['I have a two pens.', 'I have two pens.', 'I have an pens.'],
      correctIndex: 1,
      explanationEn: 'Never put "a" or "an" before plural nouns — use "two pens" directly.',
      explanationAr: 'أدوات النكرة a و an للمفرد فقط ولا تُستخدم مع الأسماء الجمع مطلقاً.',
    },
    {
      id: 'vc-l4-3',
      videoIdOrIndex: 'AaRhgWg2R4o',
      timeSec: 250,
      promptEn: 'When should we use "the" before a singular noun?',
      options: [
        'When both the speaker and listener know which specific item is meant',
        'Before every plural word automatically',
        'Only before someone’s first name',
      ],
      correctIndex: 0,
      explanationEn: 'Use "the" for a specific known item (e.g., "the phone on the table").',
      explanationAr: 'نستخدم the عند الإشارة لشيء محدد ومعروف للطرفين مثل الهاتف على الطاولة.',
    },
  ],
  'lesson-5-present-questions': [
    {
      id: 'vc-l5-1',
      videoIdOrIndex: 'sxM4hWf9N88',
      timeSec: 220,
      promptEn: 'When should you begin a question with "Do you" instead of "Are you"?',
      options: [
        'When the question has an action verb like speak, live, or work',
        'When asking about an adjective like ready or tired',
        'When asking about someone’s location only',
      ],
      correctIndex: 0,
      explanationEn: 'Action verbs in Present Simple use Do/Does ("Do you speak English?"); adjectives/locations use Am/Is/Are.',
      explanationAr: 'إذا كان في السؤال فعل حركة نستخدم Do / Does، أما الصفة أو الاسم أو المكان فنستخدم Am / Is / Are.',
    },
    {
      id: 'vc-l5-2',
      videoIdOrIndex: 'sxM4hWf9N88',
      timeSec: 640,
      promptEn: 'Which question is completely correct for a daily habit?',
      options: [
        'Are you practice English every day?',
        'Do you practice English every day?',
        'Does you practice English every day?',
      ],
      correctIndex: 1,
      explanationEn: 'Use "Do you" + base verb "practice" for Present Simple questions with "you".',
      explanationAr: 'مع الضمير you وفعل الحركة practice يكون السؤال الصحيح: Do you practice...?',
    },
    {
      id: 'vc-l5-3',
      videoIdOrIndex: '7vhocM2c54I',
      timeSec: 320,
      promptEn: 'What happens to the main verb after "Does she..." in a question?',
      options: [
        'It stays in its base form without -s (Does she study...?)',
        'It must keep -s (Does she studies...?)',
        'It changes to -ing',
      ],
      correctIndex: 0,
      explanationEn: '"Does" already carries the third-person singular marker, so the main verb returns to base form.',
      explanationAr: 'بوجود does أو doesn’t يعود الفعل الأساسي للمصدر بدون إضافة s.',
    },
    {
      id: 'vc-l5-4',
      videoIdOrIndex: 'WR2sB5w8uY0',
      timeSec: 150,
      promptEn: 'Which frequency adverb describes something you do about 80% of days?',
      options: ['Never', 'Usually', 'Yesterday'],
      correctIndex: 1,
      explanationEn: '"Usually" expresses a regular habit or routine in Present Simple.',
      explanationAr: 'كلمة usually تعبر عن العادة المتكررة في أغلب الأيام في زمن المضارع البسيط.',
    },
  ],
  'lesson-6-prepositions-rescue': [
    {
      id: 'vc-l6-1',
      videoIdOrIndex: 'Hl8cwcdRgDA',
      timeSec: 145,
      promptEn: 'Which preposition correctly completes: "The session starts ___ 9:00 AM ___ Monday"?',
      options: ['in ... on', 'at ... on', 'on ... in'],
      correctIndex: 1,
      explanationEn: 'Use "at" for exact clock times (at 9:00 AM) and "on" for days of the week (on Monday).',
      explanationAr: 'للساعات الدقيقة نستخدم at، وللأيام والتواريخ نستخدم on.',
    },
    {
      id: 'vc-l6-2',
      videoIdOrIndex: 'Hl8cwcdRgDA',
      timeSec: 380,
      promptEn: 'How do you fix the Arabic-to-English error "I am good in English"?',
      options: [
        'I am good at English.',
        'I am good on English.',
        'I am good for English.',
      ],
      correctIndex: 0,
      explanationEn: 'Always pair "good" with "at" for skills ("good at English") and "interested" with "in".',
      explanationAr: 'الصفة good مع المهارات تأخذ حرف الجر at وليس in، بينما interested تأخذ in.',
    },
    {
      id: 'vc-l6-3',
      videoIdOrIndex: 'Q8gMUILX6xk',
      timeSec: 260,
      promptEn: 'Which sentence correctly pairs "for" vs "since"?',
      options: [
        'I have studied since two years.',
        'I have studied for two years, since 2024.',
        'I have studied at two years.',
      ],
      correctIndex: 1,
      explanationEn: 'Use "for" with a duration (two years) and "since" with a starting point (2024).',
      explanationAr: 'تأتي for للمدة المحسوبة (for two years) وتأتي since لنقطة البداية (since 2024).',
    },
    {
      id: 'vc-l6-4',
      videoIdOrIndex: 'N0hqwvMCvUk',
      timeSec: 300,
      promptEn: 'Which preposition belongs inside "in the morning / in Cairo"?',
      options: ['in', 'on', 'at'],
      correctIndex: 0,
      explanationEn: 'Use "in" for cities, countries, months, and parts of the day (except "at night").',
      explanationAr: 'نستخدم in للمدن والدول والشهور وفترات النهار (ما عدا at night).',
    },
  ],
  'lesson-7-listening-family-city': [
    {
      id: 'vc-l7-1',
      videoIdOrIndex: 'FoxJ1JzYnbs',
      timeSec: 135,
      promptEn: 'What is the smartest first habit when listening to fast English?',
      options: [
        'Listen for key nouns and verbs to catch the main idea before every tiny word',
        'Stop the audio on every single unknown word immediately',
        'Translate every preposition word-for-word in your head',
      ],
      correctIndex: 0,
      explanationEn: 'Capturing main content words first prevents panic and builds real-time listening comprehension.',
      explanationAr: 'التقط الأسماء والأفعال المفتاحية أولاً لفهم الفكرة العامة دون التوقف عند كلمة فاتتك.',
    },
    {
      id: 'vc-l7-2',
      videoIdOrIndex: 'S_deJPyvtfo',
      timeSec: 230,
      promptEn: 'How do you fix "In my city have many nice parks"?',
      options: [
        'There are many nice parks in my city.',
        'In my city has many nice parks.',
        'There is many nice parks in my city.',
      ],
      correctIndex: 0,
      explanationEn: 'Use "There are + plural noun" (parks) to describe what exists in a neighborhood or city.',
      explanationAr: 'لوصف ما يوجد في مكان نستخدم There are مع الجمع ولا نستخدم have الخاطئة.',
    },
    {
      id: 'vc-l7-3',
      videoIdOrIndex: 'KwDJnXt3ZVQ',
      timeSec: 85,
      promptEn: 'Why does the Schwa (/ə/) matter for understanding native speakers?',
      options: [
        'Unstressed words like "to", "a", and "of" weaken into a soft /ə/ sound in fast speech',
        'It makes every syllable loud and slow',
        'It only appears in capital letters',
      ],
      correctIndex: 0,
      explanationEn: 'Recognizing the unstressed Schwa sound helps you decode natural connected speech effortlessly.',
      explanationAr: 'صوت Schwa المخفف يجعل الكلمات القصيرة تندمج في الحديث السريع؛ معرفته تحل صعوبة الاستماع.',
    },
  ],
  'lesson-8-past-simple': [
    {
      id: 'vc-l8-1',
      videoIdOrIndex: '7vmHRUfMCeY',
      timeSec: 190,
      promptEn: 'How do you fix "Yesterday I didn’t went outside"?',
      options: [
        "Yesterday I didn't go outside.",
        "Yesterday I didn't gone outside.",
        "Yesterday I wasn't went outside.",
      ],
      correctIndex: 0,
      explanationEn: 'After "didn’t" (or "Did"), always return the main verb to its base form ("go").',
      explanationAr: 'بعد didn’t أو Did يعود الفعل الأساسي دائماً إلى المصدر بدون تصريف ماضٍ (go وليس went).',
    },
    {
      id: 'vc-l8-2',
      videoIdOrIndex: 'oSNLR7zep_E',
      timeSec: 215,
      promptEn: 'Which trio shows the correct Past Simple irregular forms of go, see, and have?',
      options: ['went / saw / had', 'goed / seed / haved', 'gone / seen / having'],
      correctIndex: 0,
      explanationEn: 'In affirmative Past Simple sentences, use V2 irregular forms: went, saw, had.',
      explanationAr: 'التصريف الثاني الصحيح للأفعال الشاذة الثلاثة في الإثبات هو went / saw / had.',
    },
    {
      id: 'vc-l8-3',
      videoIdOrIndex: '7vmHRUfMCeY',
      timeSec: 520,
      promptEn: 'How is the "-ed" ending pronounced in "watched" and "practiced"?',
      options: [
        'Like a crisp /t/ without adding an extra syllable',
        'Always like "-id" (watch-id)',
        'Completely silent without any ending sound',
      ],
      correctIndex: 0,
      explanationEn: 'After unvoiced consonants like /tʃ/ or /s/, "-ed" sounds like a light /t/.',
      explanationAr: 'ننطق -ed كمقطع -id فقط بعد t و d؛ أما بعد الأصوات المهموسة مثل ch و s فتُنطق تاءً خفيفة /t/.',
    },
    {
      id: 'vc-l8-4',
      videoIdOrIndex: 'psI7E_J1zPo',
      timeSec: 95,
      promptEn: 'What happens to "was" and "were" in natural conversational storytelling?',
      options: [
        'They are usually unstressed and pronounced softly with a weak vowel',
        'They are always shouted loudly',
        'They disappear from every question',
      ],
      correctIndex: 0,
      explanationEn: 'In connected speech, "was" and "were" take weak forms unless emphasized.',
      explanationAr: 'في سرد القصص الطبيعي تُنطق was و were بشكل خفيف ومربوط ما لم ترد التوكيد عليها.',
    },
  ],
  'lesson-9-daily-errands': [
    {
      id: 'vc-l9-1',
      videoIdOrIndex: 'TrKt19UuJJc',
      timeSec: 195,
      promptEn: 'Which café order sounds polite and natural instead of "Give me coffee"?',
      options: [
        'Could I have an iced coffee to go, please?',
        'Give me one coffee fast.',
        'Coffee for me now.',
      ],
      correctIndex: 0,
      explanationEn: '"Could I have..., please?" or "I would like..." is the polite everyday standard.',
      explanationAr: 'استخدم Could I have..., please? أو I’d like... بدلاً من صيغة الأمر المباشر Give me.',
    },
    {
      id: 'vc-l9-2',
      videoIdOrIndex: 'LMUUEQd6YFM',
      timeSec: 340,
      promptEn: 'Which indirect question uses the correct word order?',
      options: [
        'Could you tell me where is the exit?',
        'Could you tell me where the exit is?',
        'Could you tell me the exit where is?',
      ],
      correctIndex: 1,
      explanationEn: 'Inside an indirect polite question ("Could you tell me..."), place the verb "is" at the end.',
      explanationAr: 'داخل السؤال المهذب غير المباشر (Could you tell me...) نضع الفاعل ثم الفعل في النهاية: where the exit is?',
    },
    {
      id: 'vc-l9-3',
      videoIdOrIndex: '3rXlFsd-yUA',
      timeSec: 80,
      promptEn: 'How do native speakers commonly link "Would you" in fast polite questions?',
      options: [
        'It blends smoothly into a /wʊdʒuː/ ("would-joo") sound',
        'Each word is separated by a two-second pause',
        'The "y" becomes a silent letter',
      ],
      correctIndex: 0,
      explanationEn: 'Assimilation turns /d/ + /j/ into a smooth /dʒ/ sound in "Would you like...?".',
      explanationAr: 'يندمج صوت d مع y في الكلام السريع لتُسمع Would you بسلاسة قريبة من (وودجو).',
    },
  ],
  'lesson-10-future-plans': [
    {
      id: 'vc-l10-1',
      videoIdOrIndex: 'PRp7qezu02A',
      timeSec: 150,
      promptEn: 'Which sentence correctly expresses a plan you already arranged before speaking?',
      options: [
        'I am going to travel next month.',
        'I will going to travel next month.',
        'I going to travel next month.',
      ],
      correctIndex: 0,
      explanationEn: 'Use "am/is/are + going to" for pre-planned future goals, and never combine "will" with "going to".',
      explanationAr: 'نستخدم am/is/are going to للخطة المرتبة مسبقاً، ولا نجمع will مع going to أبداً.',
    },
    {
      id: 'vc-l10-2',
      videoIdOrIndex: '9DPNNgWs28s',
      timeSec: 230,
      promptEn: 'When is "will" (I’ll) the most natural choice?',
      options: [
        'For an instant decision or promise made right at the moment of speaking',
        'Only for events that happened yesterday',
        'Never in spoken English',
      ],
      correctIndex: 0,
      explanationEn: '"Will" / "I’ll" fits instant decisions, offers, and promises (e.g., "I’ll send the link right now").',
      explanationAr: 'نستخدم will / I’ll للقرار اللحظي أثناء الكلام أو الوعد الفوري.',
    },
    {
      id: 'vc-l10-3',
      videoIdOrIndex: 'PRp7qezu02A',
      timeSec: 410,
      promptEn: 'Which verb form follows "I am looking forward to..."?',
      options: [
        'A noun or -ing form (e.g., "speaking fluently")',
        'Always a past tense verb',
        'Only "will" + verb',
      ],
      correctIndex: 0,
      explanationEn: 'Here "to" is a preposition, so follow it with a noun or verb-ing ("looking forward to speaking").',
      explanationAr: 'حرف to في العبارة الثابتة look forward to يتبعه اسم أو فعل مضاف له -ing.',
    },
    {
      id: 'vc-l10-4',
      videoIdOrIndex: 'mV_CEIroJs8',
      timeSec: 85,
      promptEn: 'How does consonant-vowel linking make "start it on time" sound smoother?',
      options: [
        'The final /t/ connects directly into the vowel of "it" and "on"',
        'You add extra pauses between every word',
        'You pronounce only the first letter of each word',
      ],
      correctIndex: 0,
      explanationEn: 'Linking a word-final consonant to the next word’s vowel creates natural, fluent rhythm.',
      explanationAr: 'ربط الساكن الأخير بأول متحرك في الكلمة التالية يعطيك سلاسة وإيقاع المتحدث الأصلي.',
    },
  ],
  'lesson-11-opinions-connectors': [
    {
      id: 'vc-l11-1',
      videoIdOrIndex: '5CiVaKCswRw',
      timeSec: 131250,
      promptEn: 'How do you fix the common contrast error "Although it was raining, but I went out"?',
      options: [
        'Although it was raining, I went out.',
        'Although it was raining, however but I went out.',
        'But although it was raining, I went out.',
      ],
      correctIndex: 0,
      explanationEn: 'In English, never combine "Although" and "but" in the same sentence; one contrast connector is enough.',
      explanationAr: 'لا نجمع although و but في نفس الجملة الإنجليزية أبداً — أداة تناقض واحدة تكفي.',
    },
    {
      id: 'vc-l11-2',
      videoIdOrIndex: '-XcALxwXJVY',
      timeSec: 120,
      promptEn: 'Which phrase smoothly introduces your personal viewpoint in a B1 discussion?',
      options: ['In my opinion,', 'Yesterday ago,', 'Give me opinion,'],
      correctIndex: 0,
      explanationEn: '"In my opinion," signals a clear personal view before giving supporting reasons.',
      explanationAr: 'عبارة In my opinion تقدم رأيك بوضوح واحترافية قبل ذكر السبب.',
    },
    {
      id: 'vc-l11-3',
      videoIdOrIndex: '-XcALxwXJVY',
      timeSec: 250,
      promptEn: 'Which connector adds a contrasting point at the start of a second clause or sentence?',
      options: ['However,', 'Because', 'For example'],
      correctIndex: 0,
      explanationEn: '"However" introduces a contrasting point smoothly between two ideas.',
      explanationAr: 'نستخدم However لإضافة فكرة مقابلة أو استدراكية ("ومع ذلك") بأسلوب B1 راقٍ.',
    },
    {
      id: 'vc-l11-4',
      videoIdOrIndex: 'VFA53-P4yPo',
      timeSec: 215,
      promptEn: 'What should you say calmly if a native speaker talks too fast?',
      options: [
        'Excuse me, could you say that again a bit more slowly, please?',
        'Stop talking and walk away immediately',
        'Switch languages without asking',
      ],
      correctIndex: 0,
      explanationEn: 'Politely asking someone to repeat or slow down keeps the conversation confident and natural.',
      explanationAr: 'طلب التكرار أو الإبطاء بلباقة يحافظ على ثقتك ويستمر بالحوار بدون ارتباك.',
    },
  ],
  'lesson-12-present-perfect-fluency': [
    {
      id: 'vc-l12-1',
      videoIdOrIndex: '_eeFz69Z3JE',
      timeSec: 145,
      promptEn: 'When do we use Present Perfect ("have/has + V3") instead of Past Simple?',
      options: [
        'For life experiences or actions connected to now without a finished past timestamp',
        'Whenever the sentence ends with "yesterday"',
        'Only for future plans next year',
      ],
      correctIndex: 0,
      explanationEn: 'Present Perfect highlights experiences and current impact ("I have learned") when no finished past time is named.',
      explanationAr: 'نستخدم المضارع التام للتجربة أو الإنجاز المرتبط بالحاضر دون تحديد وقت ماضٍ منتهٍ.',
    },
    {
      id: 'vc-l12-2',
      videoIdOrIndex: 'pULndA3TeWw',
      timeSec: 250,
      promptEn: 'Which correction fixes "I have watched that video yesterday"?',
      options: [
        'I watched that video yesterday.',
        'I have watch that video yesterday.',
        'I had watched yesterday tomorrow.',
      ],
      correctIndex: 0,
      explanationEn: 'Specific finished time words like "yesterday" or "last week" require Past Simple ("watched").',
      explanationAr: 'ذكر وقت ماضٍ محدد مثل yesterday يجبرك على استخدام الماضي البسيط watched وليس have watched.',
    },
    {
      id: 'vc-l12-3',
      videoIdOrIndex: 'LdVSAmOZ2jg',
      timeSec: 310,
      promptEn: 'Which verb pairs naturally with "progress" in fluent English?',
      options: ['make progress', 'take progress', 'do a progress'],
      correctIndex: 0,
      explanationEn: 'Always say "make progress" (e.g., "I have made great progress!"), never "take progress".',
      explanationAr: 'التعبير الطبيعي المتلازم هو make progress وليس take progress.',
    },
    {
      id: 'vc-l12-4',
      videoIdOrIndex: 'CpKBwND4A1o',
      timeSec: 240,
      promptEn: 'How do you speak the career metric "+12.5%" clearly in a B1 update?',
      options: [
        'Plus twelve point five percent',
        'Twelve comma five per hundred',
        'Twelve dot fifty percents',
      ],
      correctIndex: 0,
      explanationEn: 'Say "point" for decimals and keep "percent" singular.',
      explanationAr: 'ننطق العلامة العشرية point وتبقى كلمة percent مفردة دائماً.',
    },
  ],
};

export function getLessonCheckpoints(lessonId: string): VideoCheckpointItem[] {
  return LESSON_VIDEO_CHECKPOINTS[lessonId] ?? [];
}

export function resolveCheckpointVideoIndex(
  lesson: Pick<InteractiveLessonV2, 'videoBundle'>,
  checkpoint: VideoCheckpointItem,
): number {
  if (typeof checkpoint.videoIdOrIndex === 'number') {
    return Math.max(0, Math.min(lesson.videoBundle.length - 1, checkpoint.videoIdOrIndex));
  }
  const idx = lesson.videoBundle.findIndex(
    (item) => item.videoId === checkpoint.videoIdOrIndex || item.id === checkpoint.videoIdOrIndex,
  );
  return idx >= 0 ? idx : 0;
}

export const INTERACTIVE_LESSONS: InteractiveLessonV2[] = RAW_INTERACTIVE_LESSONS.map(
  (lesson) => {
    const guide = LESSON_PEDAGOGICAL_GUIDES[lesson.id];
    const videoBundle = LESSON_VIDEO_BUNDLES[lesson.id] ?? [];
    const videoCheckpoints = LESSON_VIDEO_CHECKPOINTS[lesson.id] ?? [];
    return guide
      ? {
          ...lesson,
          whyItMattersAr: lesson.whyItMattersAr ?? guide.whyItMattersAr,
          simpleBreakdownAr: lesson.simpleBreakdownAr ?? guide.simpleBreakdownAr,
          pronunciationSecretAr:
            lesson.pronunciationSecretAr ?? guide.pronunciationSecretAr,
          videoBundle,
          videoCheckpoints,
        }
      : {
          ...lesson,
          videoBundle,
          videoCheckpoints,
        };
  },
);

const LEGACY_LESSON_ID_MAP: Record<string, string> = {
  'lesson-1-sounds-intro': 'lesson-1-alphabet-greetings',
  'lesson-2-present-questions': 'lesson-5-present-questions',
  'lesson-3-prepositions-rescue': 'lesson-6-prepositions-rescue',
  'lesson-10-daily-errands': 'lesson-9-daily-errands',
  'lesson-15-future-continuous': 'lesson-10-future-plans',
  'lesson-18-opinions-connectors': 'lesson-11-opinions-connectors',
  'lesson-23-present-perfect-fluency': 'lesson-12-present-perfect-fluency',
};

export function getLessonById(lessonId: string): InteractiveLessonV2 | undefined {
  const exact = INTERACTIVE_LESSONS.find((l) => l.id === lessonId);
  if (exact) return exact;
  const mappedId = LEGACY_LESSON_ID_MAP[lessonId];
  return mappedId
    ? INTERACTIVE_LESSONS.find((l) => l.id === mappedId)
    : undefined;
}

export function getLessonByOrderIndex(orderIndex: number): InteractiveLessonV2 | undefined {
  return INTERACTIVE_LESSONS.find((l) => l.orderIndex === orderIndex);
}

export function getLessonForDay(dayNumber: number): InteractiveLessonV2 {
  const exact = INTERACTIVE_LESSONS.find((l) => l.dayNumber === dayNumber);
  if (exact) return exact;
  const sorted = [...INTERACTIVE_LESSONS].sort((a, b) => a.dayNumber - b.dayNumber);
  let chosen = sorted[0];
  for (const lesson of sorted) {
    if (lesson.dayNumber <= dayNumber) {
      chosen = lesson;
    }
  }
  return chosen;
}

export function getAllVocabCards(options?: { includeWork?: boolean }): VocabCard[] {
  const core = INTERACTIVE_LESSONS.flatMap((l) => l.vocabCards);
  if (options?.includeWork) {
    return [...core, ...getWorkTermsAsVocabCards()];
  }
  return core;
}
