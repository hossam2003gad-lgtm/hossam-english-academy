export type TypingLessonCategory = 'keyboard_basics' | 'daily_english' | 'work_numbers';

export type FingerZoneId =
  | 'l_pinky'
  | 'l_ring'
  | 'l_middle'
  | 'l_index'
  | 'r_index'
  | 'r_middle'
  | 'r_ring'
  | 'r_pinky'
  | 'thumbs';

export interface FingerZoneMeta {
  id: FingerZoneId;
  handAr: 'اليد اليسرى' | 'اليد اليمنى' | 'كلا اليدين';
  fingerNameAr: string;
  homeKeyEn: string;
  keysSummaryEn: string;
  keyBgClass: string;
  chipClass: string;
  accentHex: string;
}

export const FINGER_ZONES: FingerZoneMeta[] = [
  {
    id: 'l_pinky',
    handAr: 'اليد اليسرى',
    fingerNameAr: 'الخنصر (الصغير)',
    homeKeyEn: 'A',
    keysSummaryEn: '` 1 Q A Z Tab Caps Shift',
    keyBgClass: 'bg-rose-50 border-rose-300 text-rose-950',
    chipClass: 'bg-rose-100 text-rose-900 border-rose-300',
    accentHex: '#e11d48',
  },
  {
    id: 'l_ring',
    handAr: 'اليد اليسرى',
    fingerNameAr: 'البنصر',
    homeKeyEn: 'S',
    keysSummaryEn: '2 W S X',
    keyBgClass: 'bg-amber-50 border-amber-300 text-amber-950',
    chipClass: 'bg-amber-100 text-amber-900 border-amber-300',
    accentHex: '#d97706',
  },
  {
    id: 'l_middle',
    handAr: 'اليد اليسرى',
    fingerNameAr: 'الوسطى',
    homeKeyEn: 'D',
    keysSummaryEn: '3 E D C',
    keyBgClass: 'bg-lime-50 border-lime-300 text-lime-950',
    chipClass: 'bg-lime-100 text-lime-900 border-lime-300',
    accentHex: '#65a30d',
  },
  {
    id: 'l_index',
    handAr: 'اليد اليسرى',
    fingerNameAr: 'السبابة (نتوء F)',
    homeKeyEn: 'F',
    keysSummaryEn: '4 5 R T F G V B',
    keyBgClass: 'bg-emerald-50 border-emerald-300 text-emerald-950',
    chipClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    accentHex: '#0e5a47',
  },
  {
    id: 'r_index',
    handAr: 'اليد اليمنى',
    fingerNameAr: 'السبابة (نتوء J)',
    homeKeyEn: 'J',
    keysSummaryEn: '6 7 Y U H J N M',
    keyBgClass: 'bg-teal-50 border-teal-300 text-teal-950',
    chipClass: 'bg-teal-100 text-teal-900 border-teal-300',
    accentHex: '#0d9488',
  },
  {
    id: 'r_middle',
    handAr: 'اليد اليمنى',
    fingerNameAr: 'الوسطى',
    homeKeyEn: 'K',
    keysSummaryEn: '8 I K ,',
    keyBgClass: 'bg-sky-50 border-sky-300 text-sky-950',
    chipClass: 'bg-sky-100 text-sky-900 border-sky-300',
    accentHex: '#0284c7',
  },
  {
    id: 'r_ring',
    handAr: 'اليد اليمنى',
    fingerNameAr: 'البنصر',
    homeKeyEn: 'L',
    keysSummaryEn: '9 O L .',
    keyBgClass: 'bg-indigo-50 border-indigo-300 text-indigo-950',
    chipClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    accentHex: '#4f46e5',
  },
  {
    id: 'r_pinky',
    handAr: 'اليد اليمنى',
    fingerNameAr: 'الخنصر (الصغير)',
    homeKeyEn: ';',
    keysSummaryEn: "0 - = P ; / [ ] ' Enter",
    keyBgClass: 'bg-purple-50 border-purple-300 text-purple-950',
    chipClass: 'bg-purple-100 text-purple-900 border-purple-300',
    accentHex: '#9333ea',
  },
  {
    id: 'thumbs',
    handAr: 'كلا اليدين',
    fingerNameAr: 'الإبهام',
    homeKeyEn: 'Space',
    keysSummaryEn: 'Space (المسافة)',
    keyBgClass: 'bg-slate-50 border-slate-300 text-slate-900',
    chipClass: 'bg-slate-100 text-slate-900 border-slate-300',
    accentHex: '#475569',
  },
];

export const TYPING_ERGONOMICS_RULES = [
  {
    titleAr: '١. الجلسة والظهر والشاشة',
    descAr:
      'اجلس بظهر مستقيم وكتفين مسترخيين، واجعل أعلى الشاشة بمستوى عينيك حتى لا تنحني رقبتك للأمام.',
  },
  {
    titleAr: '٢. زاوية المرفقين ورفع المعصم',
    descAr:
      'اثنِ مرفقيك بزاوية ٩٠–١٠٠° قرب جسمك، واجعل رسغيك يطفوان بخفة فوق الكيبورد (لا تضغط بمعصمك على الطاولة أثناء الكتابة).',
  },
  {
    titleAr: '٣. نقطة الارتكاز والنتوء (F و J)',
    descAr:
      'ضع سبابة اليسرى على F وسبابة اليمنى على J، وبقية الأصابع على A S D و K L ; — وكل إصبع يعود لمكانه فوراً بعد الضغط.',
  },
  {
    titleAr: '٤. القاعدة الذهبية: لا تنظر للوحة',
    descAr:
      'انظر للشاشة فقط! إذا أخطأت، تلمّس نتوء F و J للرجوع ولا تستبدل إصبعاً بآخر حتى تثبت ذاكرة العضلات.',
  },
];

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
  fingerId: FingerZoneId;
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
    fingerId: FingerZoneId;
    isHomeBump?: boolean;
    isDecorative?: boolean;
  }>
> = [
  [
    { key: '`', shiftLabel: '~', hand: 'left', fingerId: 'l_pinky' },
    { key: '1', shiftLabel: '!', hand: 'left', fingerId: 'l_pinky' },
    { key: '2', shiftLabel: '@', hand: 'left', fingerId: 'l_ring' },
    { key: '3', shiftLabel: '#', hand: 'left', fingerId: 'l_middle' },
    { key: '4', shiftLabel: '$', hand: 'left', fingerId: 'l_index' },
    { key: '5', shiftLabel: '%', hand: 'left', fingerId: 'l_index' },
    { key: '6', shiftLabel: '^', hand: 'right', fingerId: 'r_index' },
    { key: '7', shiftLabel: '&', hand: 'right', fingerId: 'r_index' },
    { key: '8', shiftLabel: '*', hand: 'right', fingerId: 'r_middle' },
    { key: '9', shiftLabel: '(', hand: 'right', fingerId: 'r_ring' },
    { key: '0', shiftLabel: ')', hand: 'right', fingerId: 'r_pinky' },
    { key: '-', shiftLabel: '_', hand: 'right', fingerId: 'r_pinky' },
    { key: '=', shiftLabel: '+', hand: 'right', fingerId: 'r_pinky' },
    { key: 'Backspace', widthClass: 'px-2.5 sm:px-3.5 text-[10px]', hand: 'right', fingerId: 'r_pinky', isDecorative: true },
  ],
  [
    { key: 'Tab', widthClass: 'px-2.5 sm:px-3.5 text-[10px]', hand: 'left', fingerId: 'l_pinky', isDecorative: true },
    { key: 'Q', hand: 'left', fingerId: 'l_pinky' },
    { key: 'W', hand: 'left', fingerId: 'l_ring' },
    { key: 'E', hand: 'left', fingerId: 'l_middle' },
    { key: 'R', hand: 'left', fingerId: 'l_index' },
    { key: 'T', hand: 'left', fingerId: 'l_index' },
    { key: 'Y', hand: 'right', fingerId: 'r_index' },
    { key: 'U', hand: 'right', fingerId: 'r_index' },
    { key: 'I', hand: 'right', fingerId: 'r_middle' },
    { key: 'O', hand: 'right', fingerId: 'r_ring' },
    { key: 'P', hand: 'right', fingerId: 'r_pinky' },
    { key: '[', shiftLabel: '{', hand: 'right', fingerId: 'r_pinky' },
    { key: ']', shiftLabel: '}', hand: 'right', fingerId: 'r_pinky' },
  ],
  [
    { key: 'Caps', widthClass: 'px-2.5 sm:px-4 text-[10px]', hand: 'left', fingerId: 'l_pinky', isDecorative: true },
    { key: 'A', hand: 'left', fingerId: 'l_pinky' },
    { key: 'S', hand: 'left', fingerId: 'l_ring' },
    { key: 'D', hand: 'left', fingerId: 'l_middle' },
    { key: 'F', hand: 'left', fingerId: 'l_index', isHomeBump: true },
    { key: 'G', hand: 'left', fingerId: 'l_index' },
    { key: 'H', hand: 'right', fingerId: 'r_index' },
    { key: 'J', hand: 'right', fingerId: 'r_index', isHomeBump: true },
    { key: 'K', hand: 'right', fingerId: 'r_middle' },
    { key: 'L', hand: 'right', fingerId: 'r_ring' },
    { key: ';', shiftLabel: ':', hand: 'right', fingerId: 'r_pinky' },
    { key: "'", shiftLabel: '"', hand: 'right', fingerId: 'r_pinky' },
    { key: 'Enter', widthClass: 'px-2.5 sm:px-4 text-[10px]', hand: 'right', fingerId: 'r_pinky', isDecorative: true },
  ],
  [
    { key: 'L-Shift', widthClass: 'px-3 sm:px-5 text-[10px]', hand: 'left', fingerId: 'l_pinky', isDecorative: true },
    { key: 'Z', hand: 'left', fingerId: 'l_pinky' },
    { key: 'X', hand: 'left', fingerId: 'l_ring' },
    { key: 'C', hand: 'left', fingerId: 'l_middle' },
    { key: 'V', hand: 'left', fingerId: 'l_index' },
    { key: 'B', hand: 'left', fingerId: 'l_index' },
    { key: 'N', hand: 'right', fingerId: 'r_index' },
    { key: 'M', hand: 'right', fingerId: 'r_index' },
    { key: ',', shiftLabel: '<', hand: 'right', fingerId: 'r_middle' },
    { key: '.', shiftLabel: '>', hand: 'right', fingerId: 'r_ring' },
    { key: '/', shiftLabel: '?', hand: 'right', fingerId: 'r_pinky' },
    { key: 'R-Shift', widthClass: 'px-3 sm:px-5 text-[10px]', hand: 'right', fingerId: 'r_pinky', isDecorative: true },
  ],
  [
    { key: 'SPACE', widthClass: 'flex-1 max-w-sm', hand: 'thumb', fingerId: 'thumbs' },
  ],
];

const FINGER_KEY_MAP: Record<
  string,
  {
    fingerId: FingerZoneId;
    handAr: FingerGuideInfo['handAr'];
    fingerAr: string;
    homeKeyEn: string;
    rowAr: string;
  }
> = {
  // Left pinky
  '`': { fingerId: 'l_pinky', handAr: 'اليد اليسرى', fingerAr: 'الخنصر (الإصبع الصغير)', homeKeyEn: 'A', rowAr: 'صف الأرقام' },
  '1': { fingerId: 'l_pinky', handAr: 'اليد اليسرى', fingerAr: 'الخنصر', homeKeyEn: 'A', rowAr: 'صف الأرقام' },
  Q: { fingerId: 'l_pinky', handAr: 'اليد اليسرى', fingerAr: 'الخنصر', homeKeyEn: 'A', rowAr: 'الصف العلوي' },
  A: { fingerId: 'l_pinky', handAr: 'اليد اليسرى', fingerAr: 'الخنصر (موضع الارتكاز)', homeKeyEn: 'A', rowAr: 'صف الارتكاز الأوسط' },
  Z: { fingerId: 'l_pinky', handAr: 'اليد اليسرى', fingerAr: 'الخنصر', homeKeyEn: 'A', rowAr: 'الصف السفلي' },

  // Left ring
  '2': { fingerId: 'l_ring', handAr: 'اليد اليسرى', fingerAr: 'البنصر', homeKeyEn: 'S', rowAr: 'صف الأرقام' },
  W: { fingerId: 'l_ring', handAr: 'اليد اليسرى', fingerAr: 'البنصر', homeKeyEn: 'S', rowAr: 'الصف العلوي' },
  S: { fingerId: 'l_ring', handAr: 'اليد اليسرى', fingerAr: 'البنصر (موضع الارتكاز)', homeKeyEn: 'S', rowAr: 'صف الارتكاز الأوسط' },
  X: { fingerId: 'l_ring', handAr: 'اليد اليسرى', fingerAr: 'البنصر', homeKeyEn: 'S', rowAr: 'الصف السفلي' },

  // Left middle
  '3': { fingerId: 'l_middle', handAr: 'اليد اليسرى', fingerAr: 'الوسطى', homeKeyEn: 'D', rowAr: 'صف الأرقام' },
  E: { fingerId: 'l_middle', handAr: 'اليد اليسرى', fingerAr: 'الوسطى', homeKeyEn: 'D', rowAr: 'الصف العلوي' },
  D: { fingerId: 'l_middle', handAr: 'اليد اليسرى', fingerAr: 'الوسطى (موضع الارتكاز)', homeKeyEn: 'D', rowAr: 'صف الارتكاز الأوسط' },
  C: { fingerId: 'l_middle', handAr: 'اليد اليسرى', fingerAr: 'الوسطى', homeKeyEn: 'D', rowAr: 'الصف السفلي' },

  // Left index
  '4': { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'صف الأرقام' },
  '5': { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'صف الأرقام' },
  R: { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف العلوي' },
  T: { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف العلوي' },
  F: { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة (موضع الارتكاز بالنتوء)', homeKeyEn: 'F', rowAr: 'صف الارتكاز الأوسط' },
  G: { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'صف الارتكاز الأوسط' },
  V: { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف السفلي' },
  B: { fingerId: 'l_index', handAr: 'اليد اليسرى', fingerAr: 'السبابة', homeKeyEn: 'F', rowAr: 'الصف السفلي' },

  // Right index
  '6': { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'صف الأرقام' },
  '7': { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'صف الأرقام' },
  Y: { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف العلوي' },
  U: { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف العلوي' },
  H: { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'صف الارتكاز الأوسط' },
  J: { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة (موضع الارتكاز بالنتوء)', homeKeyEn: 'J', rowAr: 'صف الارتكاز الأوسط' },
  N: { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف السفلي' },
  M: { fingerId: 'r_index', handAr: 'اليد اليمنى', fingerAr: 'السبابة', homeKeyEn: 'J', rowAr: 'الصف السفلي' },

  // Right middle
  '8': { fingerId: 'r_middle', handAr: 'اليد اليمنى', fingerAr: 'الوسطى', homeKeyEn: 'K', rowAr: 'صف الأرقام' },
  I: { fingerId: 'r_middle', handAr: 'اليد اليمنى', fingerAr: 'الوسطى', homeKeyEn: 'K', rowAr: 'الصف العلوي' },
  K: { fingerId: 'r_middle', handAr: 'اليد اليمنى', fingerAr: 'الوسطى (موضع الارتكاز)', homeKeyEn: 'K', rowAr: 'صف الارتكاز الأوسط' },
  ',': { fingerId: 'r_middle', handAr: 'اليد اليمنى', fingerAr: 'الوسطى', homeKeyEn: 'K', rowAr: 'الصف السفلي' },

  // Right ring
  '9': { fingerId: 'r_ring', handAr: 'اليد اليمنى', fingerAr: 'البنصر', homeKeyEn: 'L', rowAr: 'صف الأرقام' },
  O: { fingerId: 'r_ring', handAr: 'اليد اليمنى', fingerAr: 'البنصر', homeKeyEn: 'L', rowAr: 'الصف العلوي' },
  L: { fingerId: 'r_ring', handAr: 'اليد اليمنى', fingerAr: 'البنصر (موضع الارتكاز)', homeKeyEn: 'L', rowAr: 'صف الارتكاز الأوسط' },
  '.': { fingerId: 'r_ring', handAr: 'اليد اليمنى', fingerAr: 'البنصر', homeKeyEn: 'L', rowAr: 'الصف السفلي' },

  // Right pinky
  '0': { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'صف الأرقام' },
  '-': { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'صف الأرقام' },
  '=': { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'صف الأرقام' },
  P: { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'الصف العلوي' },
  '[': { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'الصف العلوي' },
  ']': { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'الصف العلوي' },
  ';': { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر (موضع الارتكاز)', homeKeyEn: ';', rowAr: 'صف الارتكاز الأوسط' },
  "'": { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'صف الارتكاز الأوسط' },
  '/': { fingerId: 'r_pinky', handAr: 'اليد اليمنى', fingerAr: 'الخنصر', homeKeyEn: ';', rowAr: 'الصف السفلي' },
};

const SHIFT_BASE_MAP: Record<string, string> = {
  '~': '`',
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
  '+': '=',
  '{': '[',
  '}': ']',
  ':': ';',
  '"': "'",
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
      fingerId: 'thumbs',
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
    fingerId: 'r_index' as FingerZoneId,
    handAr: 'اليد اليمنى' as const,
    fingerAr: 'السبابة أو الخنصر',
    homeKeyEn: 'J',
    rowAr: 'لوحة المفاتيح',
  };

  return {
    charLabel: char,
    baseKey,
    requiresShift,
    fingerId: meta.fingerId,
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
