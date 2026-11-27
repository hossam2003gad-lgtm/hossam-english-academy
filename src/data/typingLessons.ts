export type TypingLessonCategory = 'keyboard_basics' | 'daily_english' | 'work_numbers';

export interface TypingPromptLine {
  textEn: string;
  meaningAr: string;
  tipAr?: string;
}

export interface TypingLessonItem {
  id: string;
  orderIndex: number;
  category: TypingLessonCategory;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  focusKeysEn: string;
  targetWpm: number;
  minAccuracyPct: number;
  handGuideAr: string;
  prompts: TypingPromptLine[];
}

export interface FingerGuideInfo {
  charLabel: string;
  baseKey: string;
  requiresShift: boolean;
  handAr: 'اليد اليسرى' | 'اليد اليمنى' | 'كلا الإبهامين';
  fingerAr: string;
  homeKeyEn: string;
  rowAr: string;
}

export interface TypingMetricsSummary {
  wpm: number;
  accuracyPct: number;
  correctChars: number;
  errorCount: number;
  progressPct: number;
  passed: boolean;
}

export const KEYBOARD_ROWS: Array<
  Array<{
    key: string;
    shiftLabel?: string;
    widthClass?: string;
    hand: 'left' | 'right' | 'thumb';
    isHomeBump?: boolean;
  }>
> = [
  [
    { key: '1', shiftLabel: '!', hand: 'left' },
    { key: '2', shiftLabel: '@', hand: 'left' },
    { key: '3', shiftLabel: '#', hand: 'left' },
    { key: '4', shiftLabel: '$', hand: 'left' },
    { key: '5', shiftLabel: '%', hand: 'left' },
    { key: '6', shiftLabel: '^', hand: 'right' },
    { key: '7', shiftLabel: '&', hand: 'right' },
    { key: '8', shiftLabel: '*', hand: 'right' },
    { key: '9', shiftLabel: '(', hand: 'right' },
    { key: '0', shiftLabel: ')', hand: 'right' },
    { key: '-', shiftLabel: '_', hand: 'right' },
  ],
  [
    { key: 'Q', hand: 'left' },
    { key: 'W', hand: 'left' },
    { key: 'E', hand: 'left' },
    { key: 'R', hand: 'left' },
    { key: 'T', hand: 'left' },
    { key: 'Y', hand: 'right' },
    { key: 'U', hand: 'right' },
    { key: 'I', hand: 'right' },
    { key: 'O', hand: 'right' },
    { key: 'P', hand: 'right' },
  ],
  [
    { key: 'A', hand: 'left' },
    { key: 'S', hand: 'left' },
    { key: 'D', hand: 'left' },
    { key: 'F', hand: 'left', isHomeBump: true },
    { key: 'G', hand: 'left' },
    { key: 'H', hand: 'right' },
    { key: 'J', hand: 'right', isHomeBump: true },
    { key: 'K', hand: 'right' },
    { key: 'L', hand: 'right' },
    { key: ';', shiftLabel: ':', hand: 'right' },
  ],
  [
    { key: 'Z', hand: 'left' },
    { key: 'X', hand: 'left' },
    { key: 'C', hand: 'left' },
    { key: 'V', hand: 'left' },
    { key: 'B', hand: 'left' },
    { key: 'N', hand: 'right' },
    { key: 'M', hand: 'right' },
    { key: ',', shiftLabel: '<', hand: 'right' },
    { key: '.', shiftLabel: '>', hand: 'right' },
    { key: '/', shiftLabel: '?', hand: 'right' },
  ],
  [
    { key: 'SPACE', widthClass: 'flex-1 max-w-xs', hand: 'thumb' },
  ],
];

const FINGER_KEY_MAP: Record<
  string,
  {
    handAr: FingerGuideInfo['handAr'];
    fingerAr: string;
    homeKeyEn: string;
    rowAr: string;
  }
> = {
  // Left pinky
  '`': { handAr: 'اليد اليسرى', fingerAr: 'الخنصر (الإصبع الصغير)', homeKeyEn: 'A', rowAr: 'صف الأرقام' },
  '1': { handAr: 'اليد اليسرى', fingerAr: 'الخنصر', homeKeyEn: 'A', rowAr: 'صف الأرقام' },
  Q: { handAr: 'اليد اليسرى', fingerAr: 'الخنصر', homeKeyEn: 'A', rowAr: 'الصف العلوي' },
  A: { handAr: 'اليد اليسرى', fingerAr: 'الخنصر (موضع الارتكاز)', homeKeyEn: 'A', rowAr: 'صف الارتكاز الأوسط' },
  Z: { handAr: 'اليد اليسرى', fingerAr: 'الخنصر', homeKeyEn: 'A', rowAr: 'الصف السفلي' },

  // Left ring
  '2': { handAr: 'اليد اليسرى', fingerAr: 'البنصر', homeKeyEn: 'S', rowAr: 'صف الأرقام' },
  W: { handAr: 'اليد اليسرى', fingerAr: 'البنصر', homeKeyEn: 'S', rowAr: 'الصف العلوي' },
  S: { handAr: 'اليد اليسرى', fingerAr: 'البنصر (موضع الارتكاز)', homeKeyEn: 'S', rowAr: 'صف الارتكاز الأوسط' },
  X: { handAr: 'اليد اليسرى', fingerAr: 'البنصر', homeKeyEn: 'S', rowAr: 'الصف السفلي' },

  // Left middle
  '3': { handAr: 'اليد اليسرى', fingerAr: 'الوسطى', homeKeyEn: 'D', rowAr: 'صف الأرقام' },
  E: { handAr: 'اليد اليسرى', fingerAr: 'الوسطى', homeKeyEn: 'D', rowAr: 'الصف العلوي' },
  D: { handAr: 'اليد اليسرى', fingerAr: 'الوسطى (موضع الارتكاز)', homeKeyEn: 'D', rowAr: 'صف الارتكاز الأوسط' },
  C: { handAr: 'اليد اليسرى', fingerAr: 'الوسطى', homeKeyEn: 'D', rowAr: 'الصف السفلي' },

  // Left index
  '4': { handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'صف الأرقام' },
  '5': { handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'صف الأرقام' },
  R: { handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف العلوي' },
  T: { handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف العلوي' },
  F: { handAr: 'اليد اليسرى', fingerAr: 'السبابة (موضع الارتكاز بالنتوء)', homeKeyEn: 'F', rowAr: 'صف الارتكاز الأوسط' },
  G: { handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'صف الارتكاز الأوسط' },
  V: { handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف السفلي' },
  B: { handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف السفلي' },

  // Right index
  '6': { handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'صف الأرقام' },
  '7': { handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'صف الأرقام' },
  Y: { handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف العلوي' },
  U: { handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف العلوي' },
  H: { handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'صف الارتكاز الأوسط' },
  J: { handAr: 'اليد اليمنى', fingerAr: 'السبابة (موضع الارتكاز بالنتوء)', homeKeyEn: 'J', rowAr: 'صف الارتكاز الأوسط' },
  N: { handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف السفلي' },
  M: { handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف السفلي' },

  // Right middle
  '8': { handAr: 'اليد اليمنى', fingerAr: 'الوسطى', homeKeyEn: 'K', rowAr: 'صف الأرقام' },
  I: { handAr: 'اليد اليمنى', fingerAr: 'الوسطى', homeKeyEn: 'K', rowAr: 'الصف العلوي' },
  K: { handAr: 'اليد اليمنى', fingerAr: 'الوسطى (موضع الارتكاز)', homeKeyEn: 'K', rowAr: 'صف الارتكاز الأوسط' },
  ',': { handAr: 'اليد اليمنى', fingerAr: 'الوسطى', homeKeyEn: 'K', rowAr: 'الصف السفلي' },

  // Right ring
  '9': { handAr: 'اليد اليمنى', fingerAr: 'البنصر', homeKeyEn: 'L', rowAr: 'صف الأرقام' },
  O: { handAr: 'اليد اليمنى', fingerAr: 'البنصر', homeKeyEn: 'L', rowAr: 'الصف العلوي' },
  L: { handAr: 'اليد اليمنى', fingerAr: 'البنصر (موضع الارتكاز)', homeKeyEn: 'L', rowAr: 'صف الارتكاز الأوسط' },
  '.': { handAr: 'اليد اليمنى', fingerAr: 'البنصر', homeKeyEn: 'L', rowAr: 'الصف السفلي' },

  // Right pinky
  '0': { handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'صف الأرقام' },
  '-': { handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'صف الأرقام' },
  P: { handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'الصف العلوي' },
  ';': { handAr: 'اليد اليمنى', fingerAr: 'الخنصر (موضع الارتكاز)', homeKeyEn: ';', rowAr: 'صف الارتكاز الأوسط' },
  '/': { handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'الصف السفلي' },
};

const SHIFT_BASE_MAP: Record<string, string> = {
  '!': '1',
  '@': '2',
  '#': '3',
  $: '4',
  '%': '5',
  '^': '6',
  '&': '7',
  '*': '8',
  '(': '9',
  ')': '0',
  _: '-',
  ':': ';',
  '<': ',',
  '>': '.',
  '?': '/',
};

export function getFingerGuideForChar(char: string): FingerGuideInfo {
  if (!char || char === ' ') {
    return {
      charLabel: 'Space',
      baseKey: 'SPACE',
      requiresShift: false,
      handAr: 'كلا الإبهامين',
      fingerAr: 'الإبهام (المسافة)',
      homeKeyEn: 'Space',
      rowAr: 'صف المسافة السفلي',
    };
  }

  const shiftedFromSymbol = SHIFT_BASE_MAP[char];
  const isUppercaseLetter = char >= 'A' && char <= 'Z';
  const baseKey = shiftedFromSymbol ?? char.toUpperCase();
  const requiresShift = Boolean(shiftedFromSymbol) || isUppercaseLetter;

  const meta = FINGER_KEY_MAP[baseKey] ?? {
    handAr: 'اليد اليمنى' as const,
    fingerAr: 'السبابة أو الخنصر',
    homeKeyEn: 'J',
    rowAr: 'لوحة المفاتيح',
  };

  return {
    charLabel: char,
    baseKey,
    requiresShift,
    handAr: meta.handAr,
    fingerAr: meta.fingerAr,
    homeKeyEn: meta.homeKeyEn,
    rowAr: meta.rowAr,
  };
}

export function calculateTypingMetrics(options: {
  targetText: string;
  typedLength: number;
  errorCount: number;
  elapsedMs: number;
  targetWpm?: number;
  minAccuracyPct?: number;
}): TypingMetricsSummary {
  const totalLen = Math.max(1, options.targetText.length);
  const typedCount = Math.max(0, Math.min(totalLen, options.typedLength));
  const totalKeystrokes = typedCount + Math.max(0, options.errorCount);
  const accuracyPct =
    totalKeystrokes === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round((typedCount / totalKeystrokes) * 100)));

  const minutes = Math.max(options.elapsedMs, 1000) / 60000;
  const rawWpm = Math.round(typedCount / 5 / minutes);
  const wpm = typedCount < 3 ? 0 : Math.min(180, Math.max(1, rawWpm));
  const progressPct = Math.min(100, Math.round((typedCount / totalLen) * 100));

  const passed =
    typedCount >= totalLen &&
    accuracyPct >= (options.minAccuracyPct ?? 85) &&
    wpm >= Math.max(8, (options.targetWpm ?? 15) - 5);

  return {
    wpm,
    accuracyPct,
    correctChars: typedCount,
    errorCount: Math.max(0, options.errorCount),
    progressPct,
    passed,
  };
}

export const TYPING_LESSONS: TypingLessonItem[] = [
  {
    id: 'typing-1-home-row',
    orderIndex: 1,
    category: 'keyboard_basics',
    titleAr: 'الدرس ١: صف الارتكاز الأساسي (A S D F — J K L)',
    titleEn: 'Home Row Foundation (A S D F - J K L)',
    subtitleAr:
      'تعلّم وضع أصابعك دون النظر للكيبورد: سبابتك اليسرى على F واليمنى على J.',
    focusKeysEn: 'A S D F J K L',
    targetWpm: 16,
    minAccuracyPct: 88,
    handGuideAr: 'ضع إصبعيك السبابتين على F و J (ستشعر بنتوء بارز صغير تحتهما).',
    prompts: [
      {
        textEn: 'asdf jkl asdf jkl dad sad fall',
        meaningAr: 'إحماء صف الارتكاز وكلمات قصيرة أولى',
        tipAr: 'حافظ على بقاء أصابعك فوق صف الوسط ولا تحرك كفك كاملاً.',
      },
      {
        textEn: 'ask a lad all day a small salad falls',
        meaningAr: 'تركيب كلمات بسيطة من صف الارتكاز بدون النظر للوحة',
        tipAr: 'اضغط زر المسافة Space بإبهامك الأيمن بسلاسة بين كل كلمة.',
      },
    ],
  },
  {
    id: 'typing-2-top-row',
    orderIndex: 2,
    category: 'keyboard_basics',
    titleAr: 'الدرس ٢: الصف العلوي وكلمات البدء (Q W E R T Y U I O P)',
    titleEn: 'Top Row & First English Words',
    subtitleAr:
      'مد أصابعك للصف العلوي وأرجعها لصف الارتكاز لكتابة تحيات وكلمات يومية.',
    focusKeysEn: 'E R T U I O P',
    targetWpm: 18,
    minAccuracyPct: 88,
    handGuideAr: 'امدُد السبابة إلى R/T أو Y/U ثم أعدها فوراً فوق F و J.',
    prompts: [
      {
        textEn: 'hello world good morning you are ready',
        meaningAr: 'مرحباً بالعالم، صباح الخير، أنت مستعد',
        tipAr: 'السبابة اليمنى تضرب Y و U، والبنصر الأيمن يضرب O، والخنصر يضرب P.',
      },
      {
        textEn: 'write type practice daily progress work',
        meaningAr: 'اكتب، اطبع، تدرب يومياً، تقدم، عمل',
        tipAr: 'ركز على الإيقاع الهادئ؛ الدقة أهم من السرعة في البداية.',
      },
    ],
  },
  {
    id: 'typing-3-full-sentences',
    orderIndex: 3,
    category: 'daily_english',
    titleAr: 'الدرس ٣: الكيبورد الكامل وجمل المحادثة اليومية',
    titleEn: 'Full Keyboard & Everyday Sentences',
    subtitleAr:
      'استخدم الحروف الكبيرة مع Shift والنقطة وعلامات الترقيم في جمل يومية كاملة.',
    focusKeysEn: 'Shift + A–Z + .',
    targetWpm: 20,
    minAccuracyPct: 90,
    handGuideAr: 'للحرف الكبير: اضغط Shift باليد المعاكسة للحرف ثم اضغط الحرف.',
    prompts: [
      {
        textEn: 'Good morning! My name is Hossam.',
        meaningAr: 'صباح الخير! اسمي حسام.',
        tipAr: 'تذكّر الضغط على Shift لكتابة G و M و H بالحجم الكبير.',
      },
      {
        textEn: 'I practice English for twenty minutes every day.',
        meaningAr: 'أتدرب على الإنجليزية عشرين دقيقة كل يوم.',
        tipAr: 'انطق كل كلمة في ذهنك وأنت تكتبها لتثبيت الإملاء.',
      },
    ],
  },
  {
    id: 'typing-4-numbers-percentages',
    orderIndex: 4,
    category: 'work_numbers',
    titleAr: 'الدرس ٤: الأرقام والنسب المئوية (%) لتقارير شغلك',
    titleEn: 'Numbers & Percentage Reports (%)',
    subtitleAr:
      'تدرّب على كتابة النسب المئوية والكسور العشرية (0.5%, 12.5%, 99.9%) بسرعة.',
    focusKeysEn: '0-9  .  :  %',
    targetWpm: 18,
    minAccuracyPct: 88,
    handGuideAr: 'لرمز النسبة % اضغط Shift باليد اليمنى + الرقم 5 بسبابة اليسرى.',
    prompts: [
      {
        textEn: 'Risk is 1% per trade with 1:3 reward.',
        meaningAr: 'المخاطرة ١٪ لكل صفقة بعائد ١ إلى ٣.',
        tipAr: 'لنقطة الكسر العشري (.) استخدم البنصر الأيمن، وللنقطتين (:) Shift + حرف ;.',
      },
      {
        textEn: 'Uptime stayed at 99.9% while drawdown dropped 2.5%.',
        meaningAr: 'استمر التشغيل عند 99.9% وانخفض التراجع 2.5%.',
        tipAr: 'الكتابة السريعة للنسب المئوية تسهل كتابة التقارير والأوامر لاحقاً.',
      },
    ],
  },
  {
    id: 'typing-5-trading-ai-speed',
    orderIndex: 5,
    category: 'work_numbers',
    titleAr: 'الدرس ٥: سرعة الكتابة لمصطلحات التداول و الذكاء الاصطناعي',
    titleEn: 'Trading & AI Prompts Typing Speed',
    subtitleAr:
      'ألفاظ تحتاجها يومياً في أوامر AI (Prompts) وتحليل الذهب XAUUSD.',
    focusKeysEn: 'XAUUSD + AI Terms',
    targetWpm: 22,
    minAccuracyPct: 90,
    handGuideAr: 'حافظ على استقامة معصميك ولا تضغط بعنف على الأزرار.',
    prompts: [
      {
        textEn: 'XAUUSD liquidity sweep above the key high.',
        meaningAr: 'سحب السيولة على الذهب أعلى القمة المحورية.',
      },
      {
        textEn: 'Keep AI prompts short for fast latency.',
        meaningAr: 'اجعل أوامر الذكاء الاصطناعي قصيرة لاستجابة أسرع.',
      },
    ],
  },
  {
    id: 'typing-6-code-networking',
    orderIndex: 6,
    category: 'work_numbers',
    titleAr: 'الدرس ٦: كتابة أوامر البرمجة والشبكات بدون أخطاء',
    titleEn: 'Programming & Networking Commands',
    subtitleAr:
      'درّب يديك على الرموز والأوامر الواقعية في Python و Git و Docker و Linux.',
    focusKeysEn: '-  /  _  .  :',
    targetWpm: 22,
    minAccuracyPct: 90,
    handGuideAr: 'الشرطة (-) و الشرطة المائلة (/) بيدك اليمنى بالخنصر.',
    prompts: [
      {
        textEn: 'git push origin main and verify deploy.',
        meaningAr: 'رفع التحديثات للفرع الرئيسي والتحقق من النشر.',
      },
      {
        textEn: 'docker compose up with nginx ssl 443.',
        meaningAr: 'تشغيل الحاويات مع Nginx وحماية SSL على المنفذ 443.',
      },
    ],
  },
];
