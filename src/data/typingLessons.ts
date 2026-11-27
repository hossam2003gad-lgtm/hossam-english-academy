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

export type TypingTimedDurationSec = 15 | 30 | 60;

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
  /** Exact keys newly introduced in this micro-step (TypingClub / Keybr style) */
  introducedKeys?: string[];
  /** Cumulative keys practiced up to this lesson */
  cumulativeKeys?: string[];
  targetWpm: number;
  minAccuracyPct: number;
  handGuideAr: string;
  /** Monkeytype-style timed durations supported in speed challenge mode */
  timedModesSec?: TypingTimedDurationSec[];
  prompts: TypingPromptLine[];
}

export interface TypingTimedModePreset {
  durationSec: TypingTimedDurationSec;
  labelAr: string;
  labelEn: string;
  targetWpm: number;
  passageEn: string;
  meaningAr: string;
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

export function getShiftHandForChar(char: string): 'left' | 'right' | null {
  const guide = getFingerGuideForChar(char);
  if (!guide.requiresShift) return null;
  return guide.handAr === 'اليد اليسرى' ? 'right' : 'left';
}

export function calculateTimedTypingMetrics(options: {
  typedText: string;
  targetText: string;
  errorCount: number;
  durationSec: TypingTimedDurationSec;
  minAccuracyPct?: number;
}): TypingMetricsSummary {
  const target = options.targetText;
  let correctChars = 0;
  const maxCheck = Math.min(options.typedText.length, target.length);
  for (let i = 0; i < maxCheck; i += 1) {
    if (options.typedText[i] === target[i]) {
      correctChars += 1;
    }
  }
  return calculateTypingMetrics({
    targetText: target,
    typedLength: correctChars,
    errorCount: options.errorCount,
    elapsedMs: options.durationSec * 1000,
    targetWpm: 22,
    minAccuracyPct: options.minAccuracyPct ?? 90,
  });
}

export const TYPING_TIMED_MODES: TypingTimedModePreset[] = [
  {
    durationSec: 15,
    labelAr: 'سباق ١٥ ثانية',
    labelEn: '15s Sprint',
    targetWpm: 20,
    passageEn: 'Good morning! My name is Hossam. I am ready to practice English today.',
    meaningAr: 'صباح الخير! اسمي حسام. أنا مستعد للتدرب على الإنجليزية اليوم.',
  },
  {
    durationSec: 30,
    labelAr: 'تحدي ٣٠ ثانية',
    labelEn: '30s Focus',
    targetWpm: 24,
    passageEn:
      'Do you usually study English in the morning? Yesterday I went to the library and learned ten new words.',
    meaningAr: 'هل تدرس الإنجليزية صباحاً عادةً؟ أمس ذهبت إلى المكتبة وتعلمت عشر كلمات جديدة.',
  },
  {
    durationSec: 60,
    labelAr: 'اختبار ٦٠ ثانية الكامل',
    labelEn: '60s Endurance',
    targetWpm: 28,
    passageEn:
      'In my opinion, daily listening helps you speak much more naturally. Although some words seem tricky at first, I have practiced every day and made great progress!',
    meaningAr:
      'في رأيي، الاستماع اليومي يساعدك على التحدث بشكل أكثر طبيعية. ورغم صعوبة بعض الكلمات في البداية، فقد تدربت يومياً وأحرزت تقدماً رائعاً!',
  },
];

export const TYPING_LESSONS: TypingLessonItem[] = [
  {
    id: 'typing-1-fj-bumps',
    orderIndex: 1,
    category: 'keyboard_basics',
    titleAr: 'الدرس ١: سبابتا الارتكاز والنتوء البارز (F & J)',
    titleEn: 'Step 1: Home Row Bumps & Index Fingers (F & J)',
    subtitleAr:
      'ابدأ من نقطة الارتكاز: تلمّس النتوء البارز تحت F بالسبابة اليسرى وتحت J بالسبابة اليمنى بدون نظر.',
    focusKeysEn: 'F & J',
    introducedKeys: ['F', 'J'],
    cumulativeKeys: ['F', 'J', ' '],
    targetWpm: 12,
    minAccuracyPct: 90,
    handGuideAr: 'ضع سبابة اليسرى على F وسبابة اليمنى على J، والإبهام على المسافة.',
    prompts: [
      {
        textEn: 'fff jjj fjf jfj ff jj fj jf',
        meaningAr: 'تثبيت إحساس السبابتين على نتوء F و J والمسافة',
        tipAr: 'اضغط F بسبابة اليسرى و J بسبابة اليمنى، والمسافة Space بالإبهام.',
      },
      {
        textEn: 'fjf jfj fff jjj f j fj jf fjf',
        meaningAr: 'إيقاع متوازن بين اليد اليسرى واليمنى',
        tipAr: 'أبقِ بقية الأصابع مسترخية فوق صف الارتكاز.',
      },
    ],
  },
  {
    id: 'typing-2-dk-middle',
    orderIndex: 2,
    category: 'keyboard_basics',
    titleAr: 'الدرس ٢: الإصبع الأوسط في صف الارتكاز (D & K)',
    titleEn: 'Step 2: Middle Fingers (D & K)',
    subtitleAr:
      'أضف الإصبع الأوسط الأيسر على D والأيمن على K مع الحفاظ على F و J كنقطة مرجعية.',
    focusKeysEn: 'D & K',
    introducedKeys: ['D', 'K'],
    cumulativeKeys: ['F', 'J', 'D', 'K', ' '],
    targetWpm: 14,
    minAccuracyPct: 90,
    handGuideAr: 'الأصبع الأوسط الأيسر يضرب D، والأيمن يضرب K.',
    prompts: [
      {
        textEn: 'ddd kkk dkd kdk df jk fd kj',
        meaningAr: 'تدريب الإصبع الأوسط مع السبابتين (D, K, F, J)',
        tipAr: 'لا تحرك كفك كاملاً؛ حرّك الإصبع الأوسط فقط برفق.',
      },
      {
        textEn: 'fjdk kdjd jfkd dkfj fjdk dfjk',
        meaningAr: 'تركيبات عشوائية لتسريع الاستجابة العضلية للأصابع الأربعة',
        tipAr: 'حافظ على دقة 90%+ قبل محاولة زيادة السرعة.',
      },
    ],
  },
  {
    id: 'typing-3-sl-ring',
    orderIndex: 3,
    category: 'keyboard_basics',
    titleAr: 'الدرس ٣: إصبعا البنصر في صف الارتكاز (S & L)',
    titleEn: 'Step 3: Ring Fingers (S & L)',
    subtitleAr:
      'تدرّب على إصبعي البنصر (S لليسار و L لليمين) وهي خطوة مهمة لبناء الثبات.',
    focusKeysEn: 'S & L',
    introducedKeys: ['S', 'L'],
    cumulativeKeys: ['F', 'J', 'D', 'K', 'S', 'L', ' '],
    targetWpm: 15,
    minAccuracyPct: 88,
    handGuideAr: 'البنصر الأيسر فوق S والبنصر الأيمن فوق L.',
    prompts: [
      {
        textEn: 'sss lll sls lsl sdf jkl sld kfj',
        meaningAr: 'إحماء إصبعي البنصر S و L مع بقية مفاتيح الارتكاز',
        tipAr: 'عضلات البنصر أضعف قليلاً في البداية؛ اضغط بلمسة واضحة وهادئة.',
      },
      {
        textEn: 'sdf jkl lkj fds sls dkd fjf sld',
        meaningAr: 'تنقل سلس بين السبابة والوسطى والبنصر في كلتا اليدين',
        tipAr: 'انظر دائماً للشاشة ولا تختلس النظر للكيبورد.',
      },
    ],
  },
  {
    id: 'typing-4-a-semicolon',
    orderIndex: 4,
    category: 'keyboard_basics',
    titleAr: 'الدرس ٤: إصبعا الخنصر وإغلاق صف الارتكاز (A & ;)',
    titleEn: 'Step 4: Pinky Anchors (A & ;)',
    subtitleAr:
      'أكمل أصابع صف الارتكاز بإضافة الخنصر الأيسر على A والأيمن على الفاصلة المنقوطة ;.',
    focusKeysEn: 'A & ;',
    introducedKeys: ['A', ';'],
    cumulativeKeys: ['A', 'S', 'D', 'F', 'J', 'K', 'L', ';', ' '],
    targetWpm: 16,
    minAccuracyPct: 88,
    handGuideAr: 'الخنصر الأيسر يرتكز على A، والأيمن على ; (بدون Shift).',
    prompts: [
      {
        textEn: 'aaa ;;; asdf jkl; a; s; d; f;',
        meaningAr: 'تفعيل الخنصر على A و ; مع كامل صف الارتكاز',
        tipAr: 'تأكد من عدم رفع يدك عند استخدام الخنصر.',
      },
      {
        textEn: 'sad; dad; ask; all; fall; a lad;',
        meaningAr: 'أول كلمات إنجليزية حقيقية مع علامة الفاصلة المنقوطة',
        tipAr: 'لاحظ أن كل هذه الكلمات تُكتب الآن بدون ترك صف الارتكاز.',
      },
    ],
  },
  {
    id: 'typing-5-gh-home-combos',
    orderIndex: 5,
    category: 'keyboard_basics',
    titleAr: 'الدرس ٥: الامتداد الداخلي (G & H) + تركيبات صف الارتكاز',
    titleEn: 'Step 5: Inner Home Reach (G & H) & Combos',
    subtitleAr:
      'مد السبابة اليسرى لـ G واليمنى لـ H ثم أعدها فوراً فوق نتوء F و J.',
    focusKeysEn: 'G & H',
    introducedKeys: ['G', 'H'],
    cumulativeKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', ' '],
    targetWpm: 17,
    minAccuracyPct: 88,
    handGuideAr: 'سبابة اليسار تتحرك يميناً لـ G وتعود لـ F؛ وسبابة اليمين يساراً لـ H وتعود لـ J.',
    prompts: [
      {
        textEn: 'ggg hhh fgf jhj asdfg hjkl;',
        meaningAr: 'تدريب حركة السبابة الداخلية نحو G و H والعودة الفورية',
        tipAr: 'بعد كل ضغطة على G أو H، أعد السبابة لتلمس النتوء.',
      },
      {
        textEn: 'has had half glad flag ash dash flash',
        meaningAr: 'مجموعة كلمات حقيقية تجمع كامل صف الارتكاز العشري',
        tipAr: 'حافظ على إيقاع موحد بين الحروف.',
      },
    ],
  },
  {
    id: 'typing-6-home-row-words',
    orderIndex: 6,
    category: 'daily_english',
    titleAr: 'الدرس ٦: كلمات إنجليزية حقيقية من صف الارتكاز فقط',
    titleEn: 'Step 6: Real Short Home-Row English Words',
    subtitleAr:
      'طبّق كل ما تعلمته في كتابة كلمات إنجليزية حقيقية قصيرة من صف الارتكاز 100%.',
    focusKeysEn: 'Home Row Words',
    introducedKeys: [],
    cumulativeKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', ' '],
    targetWpm: 18,
    minAccuracyPct: 90,
    handGuideAr: 'جميع الكلمات هنا تُكتب من الصف الأوسط فقط دون لمس الصف العلوي أو السفلي.',
    prompts: [
      {
        textEn: 'dad sad fall ask salad flask glass',
        meaningAr: 'أب، حزين، يسقط، يسأل، سلطة، قارورة، زجاج/كوب',
        tipAr: 'اقرأ الكلمة في ذهنك كاملة واكتبها كوحدة واحدة بدل حرف بحرف.',
      },
      {
        textEn: 'a glad lad has half a salad; dad has a glass flask',
        meaningAr: 'فتى سعيد لديه نصف سلطة؛ الأب لديه قارورة زجاجية',
        tipAr: 'تدريب سلس يرسخ ثقتك في الكتابة دون النظر للوحة المفاتيح.',
      },
    ],
  },
  {
    id: 'typing-7-ei-ru-top-row',
    orderIndex: 7,
    category: 'keyboard_basics',
    titleAr: 'الدرس ٧: أهم مفاتيح الصف العلوي (E & I ثم R & U)',
    titleEn: 'Step 7: Top Row Core Vowels & Reaches (E & I + R & U)',
    subtitleAr:
      'تعلّم أهم ٤ مفاتيح في الصف العلوي: الوسطى لـ E و I، والسبابة لـ R و U.',
    focusKeysEn: 'E & I  R & U',
    introducedKeys: ['E', 'I', 'R', 'U'],
    cumulativeKeys: [
      'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
      'E', 'I', 'R', 'U', ' ',
    ],
    targetWpm: 19,
    minAccuracyPct: 88,
    handGuideAr: 'الوسطى اليسرى تصعد إلى E واليمنى إلى I؛ والسبابتان إلى R و U.',
    prompts: [
      {
        textEn: 'de ki fr ju ded kik frf juj fire ride side',
        meaningAr: 'ربط صف الارتكاز بمفاتيح الصف العلوي E و I و R و U',
        tipAr: 'أعد الإصبع لصف الارتكاز بعد كل صعود للصف العلوي.',
      },
      {
        textEn: 'red like user dark rule life desk figure',
        meaningAr: 'أحمر، يحب، مستخدم، مظلم، قاعدة، حياة، مكتب، رقم',
        tipAr: 'أربعون بالمائة من الكلمات الإنجليزية الشائعة تعتمد على E و I و R و U.',
      },
    ],
  },
  {
    id: 'typing-8-top-row-words',
    orderIndex: 8,
    category: 'daily_english',
    titleAr: 'الدرس ٨: بقية الصف العلوي (Q W T Y O P) وكلمات يومية',
    titleEn: 'Step 8: Remaining Top Row (Q W T Y O P) & Everyday Words',
    subtitleAr:
      'أتمّ الصف العلوي كاملاً واكتب كلمات وتحيات يومية مألوفة.',
    focusKeysEn: 'Q W T Y O P',
    introducedKeys: ['Q', 'W', 'T', 'Y', 'O', 'P'],
    cumulativeKeys: [
      'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
      'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', ' ',
    ],
    targetWpm: 20,
    minAccuracyPct: 88,
    handGuideAr: 'الخنصر يضرب Q و P، والبنصر W و O، والسبابة تصل إلى T و Y.',
    prompts: [
      {
        textEn: 'aq ;p sw lo ft jy quiet power today type',
        meaningAr: 'إحماء مفاتيح الصف العلوي المتبقية Q W T Y O P',
        tipAr: 'حافظ على استقرار المعصم أثناء تحريك الخنصر إلى P و Q.',
      },
      {
        textEn: 'hello world good morning you are ready to write',
        meaningAr: 'مرحباً بالعالم صباح الخير أنت مستعد للكتابة',
        tipAr: 'السرعة تأتي تلقائياً مع ثبات مواضع الأصابع.',
      },
    ],
  },
  {
    id: 'typing-9-bottom-row',
    orderIndex: 9,
    category: 'keyboard_basics',
    titleAr: 'الدرس ٩: الصف السفلي للأصابع الدقيقة (C V M N + Z X B)',
    titleEn: 'Step 9: Bottom Row Mastery (C V M N & Z X B , . /)',
    subtitleAr:
      'درّب أصابعك على الهبوط السلس للصف السفلي لكتابة الجمل الإنجليزية الكاملة.',
    focusKeysEn: 'C V M N  Z X B',
    introducedKeys: ['C', 'V', 'M', 'N', 'Z', 'X', 'B', ',', '.', '/'],
    targetWpm: 20,
    minAccuracyPct: 88,
    handGuideAr: 'السبابتان تنزلان إلى V/B و N/M، والوسطى إلى C والفاصلة (،).',
    prompts: [
      {
        textEn: 'dc fv jm jn cd vf mj nj calm move name voice',
        meaningAr: 'تدرّب على C V M N ثم كلمات تبدأ وتنتهي بها',
        tipAr: 'تجنب لمس صف المسافة أو الضغط بالخطأ على المفاتيح المجاورة.',
      },
      {
        textEn: 'my voice can move calm minds, next big step back.',
        meaningAr: 'صوتي يستطيع تحريك العقول الهادئة، خطوة كبيرة قادمة للخلف.',
        tipAr: 'للنقطة (.) استخدم البنصر الأيمن، وللفاصلة (,) الوسطى اليمنى.',
      },
    ],
  },
  {
    id: 'typing-10-capitals-shift',
    orderIndex: 10,
    category: 'daily_english',
    titleAr: 'الدرس ١٠: الحروف الكبيرة باستخدام Shift الأيمن والأيسر',
    titleEn: 'Step 10: Capitals with Left & Right Shift',
    subtitleAr:
      'القاعدة الذهبية: الحرف في اليد اليسرى يأخذ Right Shift، والحرف في اليمنى يأخذ Left Shift.',
    focusKeysEn: 'L-Shift / R-Shift',
    introducedKeys: ['L-Shift', 'R-Shift'],
    targetWpm: 21,
    minAccuracyPct: 90,
    handGuideAr: 'استخدم دائماً زر Shift في اليد المعاكسة ليد الحرف الكبير.',
    prompts: [
      {
        textEn: 'Hello! My name is Hossam. Nice to meet you in Cairo.',
        meaningAr: 'مرحباً! اسمي حسام. تشرفت بلقائك في القاهرة.',
        tipAr: 'لحرف H و M و N اضغط Left Shift؛ ولحرف C و S اضغط Right Shift.',
      },
      {
        textEn: 'Good morning! Are you ready to practice with Vanessa and BBC?',
        meaningAr: 'صباح الخير! هل أنت مستعد للتدرب مع فانيسا و BBC؟',
        tipAr: 'اضغط Shift باستمرار، اضغط الحرف، ثم اترك Shift بهدوء.',
      },
    ],
  },
  {
    id: 'typing-11-numbers-symbols',
    orderIndex: 11,
    category: 'work_numbers',
    titleAr: 'الدرس ١١: الأرقام، النسب المئوية (%)، ورموز الكود والتداول',
    titleEn: 'Step 11: Numbers, % & Code / Trading Symbols',
    subtitleAr:
      'سرعة ودقة في كتابة النسب المئوية، تقارير XAUUSD، وأوامر FastAPI و Git و Docker.',
    focusKeysEn: '0-9  %  /  _  -  :',
    introducedKeys: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '%', '/', '_', '-', ':'],
    targetWpm: 21,
    minAccuracyPct: 88,
    handGuideAr: 'لرمز % اضغط Right Shift + الرقم 5؛ وللنقطتين (:) Left Shift + ;.',
    prompts: [
      {
        textEn: 'Risk is 1.5% per trade with 1:3 reward on XAUUSD.',
        meaningAr: 'المخاطرة 1.5% لكل صفقة بعائد 1 إلى 3 على الذهب XAUUSD.',
        tipAr: 'حافظ على دقة الكسور العشرية والنسب المئوية.',
      },
      {
        textEn: 'git push origin main && uvicorn api_v2:app --port 8000',
        meaningAr: 'رفع الكود وتشغيل خادم FastAPI على المنفذ 8000.',
        tipAr: 'للشرطة السفلية (_) اضغط Left Shift + الشرطة (-).',
      },
      {
        textEn: 'Uptime stayed at 99.9% while drawdown dropped 2.5%.',
        meaningAr: 'استمر التشغيل عند 99.9% بينما انخفض التراجع بنسبة 2.5%.',
      },
    ],
  },
  {
    id: 'typing-12-timed-fluency',
    orderIndex: 12,
    category: 'daily_english',
    titleAr: 'الدرس ١٢: تحدي السرعة والدقة المؤقّت (15s / 30s / 60s) من دروس حسام',
    titleEn: 'Step 12: Timed Speed & Accuracy Modes (15s / 30s / 60s)',
    subtitleAr:
      'اجمع بين السرعة والدقة في أنماط 15 و 30 و 60 ثانية باستخدام جمل حقيقية من دروسك الـ ١٢.',
    focusKeysEn: '15s / 30s / 60s',
    targetWpm: 24,
    minAccuracyPct: 92,
    handGuideAr: 'اكتب الجمل الكاملة بإيقاع منتظم — الدقة العالية (92%+) أهم من التسرع.',
    timedModesSec: [15, 30, 60],
    prompts: [
      {
        textEn: 'Good morning! My name is Hossam. I am ready and she is a good teacher.',
        meaningAr: 'جمل الدروس ١–٣: التحية والتعريف وفعل الكينونة (وضع 15s)',
        tipAr: 'تجنب التوقف بين الكلمات؛ اقرأ الكلمة التالية بعينيك أثناء الكتابة.',
      },
      {
        textEn: 'Do you usually study English in the morning? Yesterday I went to the library.',
        meaningAr: 'جمل الدروس ٤–٨: المضارع البسيط والماضي البسيط (وضع 30s)',
        tipAr: 'حافظ على انسيابية Shift في بداية الجمل وبعد علامة الاستفهام.',
      },
      {
        textEn: 'In my opinion, daily listening helps you speak naturally. I have made great progress!',
        meaningAr: 'جمل الدروس ٩–١٢: إبداء الرأي والمضارع التام للتخرج (وضع 60s)',
        tipAr: 'هذا التمرين يثبّت إملاء التراكيب المتقدمة B1 في ذاكرة يديك.',
      },
    ],
  },
];

const LEGACY_TYPING_ID_MAP: Record<string, string> = {
  'typing-1-home-row': 'typing-6-home-row-words',
  'typing-2-top-row': 'typing-8-top-row-words',
  'typing-3-full-sentences': 'typing-10-capitals-shift',
  'typing-4-numbers-percentages': 'typing-11-numbers-symbols',
  'typing-5-trading-ai-speed': 'typing-11-numbers-symbols',
  'typing-6-code-networking': 'typing-11-numbers-symbols',
};

export function resolveTypingLessonById(lessonId: string): TypingLessonItem {
  const exact = TYPING_LESSONS.find((item) => item.id === lessonId);
  if (exact) return exact;
  const mappedId = LEGACY_TYPING_ID_MAP[lessonId];
  if (mappedId) {
    const mapped = TYPING_LESSONS.find((item) => item.id === mappedId);
    if (mapped) return mapped;
  }
  return TYPING_LESSONS[0];
}
