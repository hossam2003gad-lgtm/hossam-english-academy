import type {
  PercentagePatternItem,
  VocabCard,
  WorkDomainId,
  WorkDomainMeta,
  WorkPhraseTemplate,
  WorkTermItem,
} from '@/types/coach';

export const WORK_DOMAINS_META: WorkDomainMeta[] = [
  {
    id: 'percentages',
    titleAr: 'النسب المئوية، الكسور العشرية، والقياسات',
    shortAr: 'النسب والأرقام %',
    subtitleAr:
      'كيف تقرأ وتكتب وتنطق النسب المئوية (0.5%، 12.5%، 99.9%)، التغيّرات (ارتفع/انخفض بنسبة)، والنسب (1:3) في التقارير والشغل.',
    titleEn: 'Percentages, Decimals, Ratios & Metrics',
    linkedResourceId: 'res-work-percentages-english',
  },
  {
    id: 'trading',
    titleAr: 'التداول، الذهب (XAUUSD)، والاختبار التاريخي',
    shortAr: 'التداول والذهب',
    subtitleAr:
      'مصطلحات الشارت، السيولة، SMC، إدارة المخاطر، نسب العائد، والتراجع (Drawdown) بالإنجليزية العملية.',
    titleEn: 'Trading, XAUUSD, SMC & Backtesting',
    linkedResourceId: 'res-work-trading-english',
  },
  {
    id: 'ai',
    titleAr: 'الذكاء الاصطناعي، النماذج، وهندسة الأوامر',
    shortAr: 'الذكاء الاصطناعي AI',
    subtitleAr:
      'لغة الـ LLMs والـ Prompts، التوكنز، نافذة السياق، الدقة، وزمن الاستجابة لكتابة أوامر احترافية بالإنجليزية.',
    titleEn: 'AI, LLMs, Machine Learning & Prompts',
    linkedResourceId: 'res-work-ai-tech-english',
  },
  {
    id: 'programming',
    titleAr: 'البرمجة، الـ APIs، وقواعد البيانات',
    shortAr: 'البرمجة والكود',
    subtitleAr:
      'مصطلحات Python و FastAPI و React و TypeScript و Supabase و Git لفهم التوثيقات والأخطاء وحلها بسرعة.',
    titleEn: 'Programming, APIs, Frontend & Databases',
    linkedResourceId: 'res-work-dev-networking-english',
  },
  {
    id: 'networking',
    titleAr: 'الشبكات، السيرفرات، والحماية الأمنية',
    shortAr: 'الشبكات والسيرفرات',
    subtitleAr:
      'مصطلحات Linux VPS و Docker و Nginx و Cloudflare و Firewalls و SSL لفهم سجلات السيرفر وتشخيص الأعطال.',
    titleEn: 'Networking, Linux VPS, Docker, Nginx & Security',
    linkedResourceId: 'res-work-networking-terms',
  },
];

const ONES_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
] as const;

const TENS_WORDS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
] as const;

function intBelowThousandToWords(n: number): string {
  const safe = Math.floor(Math.abs(n));
  if (safe < 20) return ONES_WORDS[safe];
  if (safe < 100) {
    const tens = Math.floor(safe / 10);
    const rem = safe % 10;
    return rem === 0 ? TENS_WORDS[tens] : `${TENS_WORDS[tens]}-${ONES_WORDS[rem]}`;
  }
  const hundreds = Math.floor(safe / 100);
  const rem = safe % 100;
  return rem === 0
    ? `${ONES_WORDS[hundreds]} hundred`
    : `${ONES_WORDS[hundreds]} hundred ${intBelowThousandToWords(rem)}`;
}

function wholeNumberToWords(n: number): string {
  if (!Number.isFinite(n)) return 'zero';
  const abs = Math.floor(Math.abs(n));
  if (abs === 0) return 'zero';
  if (abs < 1000) return intBelowThousandToWords(abs);
  const thousands = Math.floor(abs / 1000);
  const rem = abs % 1000;
  const thousandsPart = `${intBelowThousandToWords(Math.min(999, thousands))} thousand`;
  return rem === 0 ? thousandsPart : `${thousandsPart} ${intBelowThousandToWords(rem)}`;
}

export interface SpokenPercentageBreakdown {
  displayPct: string;
  spokenEn: string;
  tipAr: string;
  isValid: boolean;
}

const ARABIC_DIGIT_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

export function normalizeLocalizedNumberString(raw: string): string {
  return raw
    .replace(/[٠-٩۰-۹]/g, (ch) => ARABIC_DIGIT_MAP[ch] ?? ch)
    .replace(/٫/g, '.')
    .replace(/٬/g, '')
    .replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, '')
    .replace(/٪/g, '%')
    .replace(/[−–—]/g, '-');
}

/**
 * Converts a numeric or string percentage (e.g. 0.25, "12.5%", "١٢٫٥٪", "-4.2")
 * into natural spoken English ("twelve point five percent").
 */
export function formatPercentageInEnglish(
  rawInput: string | number,
): SpokenPercentageBreakdown {
  const cleaned = normalizeLocalizedNumberString(String(rawInput))
    .replace(/%/g, '')
    .replace(/^\+/, '')
    .trim();

  if (!cleaned || !/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(cleaned)) {
    return {
      displayPct: '0%',
      spokenEn: 'zero percent',
      tipAr: 'أدخل رقماً صحيحاً أو عشرياً مثل 2.5 أو 68 أو 99.9 لقراءته بالإنجليزية.',
      isValid: false,
    };
  }

  const parsedNum = Number(cleaned);
  if (!Number.isFinite(parsedNum) || Math.abs(parsedNum) > 999999) {
    return {
      displayPct: '0%',
      spokenEn: 'zero percent',
      tipAr: 'أدخل نسبة ضمن النطاق الاعتيادي (حتى 999,999%).',
      isValid: false,
    };
  }

  const normalizedCleaned = cleaned.startsWith('.')
    ? `0${cleaned}`
    : cleaned.startsWith('-.')
      ? `-0${cleaned.slice(1)}`
      : cleaned;

  const isNegative = normalizedCleaned.startsWith('-') && parsedNum !== 0;
  const unsigned = normalizedCleaned.replace(/^-/, '');
  const [intStr, decStr] = unsigned.split('.');
  const intVal = Number.parseInt(intStr || '0', 10) || 0;
  const intWords = wholeNumberToWords(intVal);

  let spokenCore = intWords;
  let tipAr =
    'كلمة percent تأتي دائماً مفردة بدون جمع (نقول twenty percent وليس percents).';

  if (decStr && decStr.length > 0) {
    const trimmedDec = decStr.slice(0, 4);
    const digitWords = trimmedDec
      .split('')
      .map((d) => ONES_WORDS[Number.parseInt(d, 10)] ?? 'zero')
      .join(' ');
    spokenCore = `${intWords} point ${digitWords}`;
    tipAr =
      'الأرقام بعد الفاصلة العشرية تُقرأ رقماً رقماً بعد كلمة point — فمثلاً النسبة العشرية 0.25% تُقرأ: zero point two five percent.';
  }

  const spokenEn = `${isNegative ? 'minus ' : ''}${spokenCore} percent`;
  const displayPct = `${normalizedCleaned}%`;

  if (isNegative) {
    tipAr =
      'للنسب السالبة نستخدم minus قبل الرقم (أو نقول down by ... percent في الأسواق والنتائج).';
  }

  return {
    displayPct,
    spokenEn,
    tipAr,
    isValid: true,
  };
}

/**
 * Expands numeric percentages (e.g. 2.5% / ٢٫٥٪), ratios (1:3), and standalone
 * numbers/decimals into their English word equivalents for dictation grading.
 */
export function expandSpokenNumbersAndPercentages(raw: string): string {
  const normalized = normalizeLocalizedNumberString(raw);
  const withRatios = normalized.replace(/\b(\d+)\s*:\s*(\d+)\b/g, '$1 to $2');
  const withPercentages = withRatios.replace(
    /(-?(?:\d+(?:\.\d+)?|\.\d+))\s*%/g,
    (match, numStr: string) => {
      const parsed = formatPercentageInEnglish(numStr);
      return parsed.isValid ? ` ${parsed.spokenEn} ` : match;
    },
  );
  return withPercentages.replace(
    /(?<![A-Za-z0-9_])(\d+(?:\.\d+)?)(?![A-Za-z0-9_])/g,
    (match, numStr: string) => {
      const [intPart, decPart] = numStr.split('.');
      const intVal = Number.parseInt(intPart, 10);
      if (!Number.isFinite(intVal) || intVal > 999999) return match;
      const intWords = wholeNumberToWords(intVal);
      if (!decPart) return intWords;
      const digitWords = decPart
        .slice(0, 4)
        .split('')
        .map((d) => ONES_WORDS[Number.parseInt(d, 10)] ?? 'zero')
        .join(' ');
      return `${intWords} point ${digitWords}`;
    },
  );
}

export const PERCENTAGE_PATTERNS: PercentagePatternItem[] = [
  {
    id: 'pct-1',
    expressionEn: '2% risk',
    spokenEn: 'two percent risk',
    phoneticAr: 'تو پيرسِنت رِسك',
    meaningAr: 'مخاطرة بنسبة ٢٪',
    domainTagAr: 'التداول',
    exampleEn: 'I risk at most two percent of my account per trade.',
    exampleAr: 'أخاطر بـ ٢٪ كحد أقصى من حسابي في الصفقة الواحدة.',
  },
  {
    id: 'pct-2',
    expressionEn: '0.25% (25 bps)',
    spokenEn: 'zero point two five percent (twenty-five basis points)',
    phoneticAr: 'زيرو پوينت تو فايف پيرسِنت',
    meaningAr: 'ربع بالمئة (٢٥ نقطة أساس)',
    domainTagAr: 'التداول والذهب',
    exampleEn: 'The Fed cut interest rates by zero point two five percent, boosting gold.',
    exampleAr: 'خفض الفيدرالي الفائدة بنسبة ٠٫٢٥٪، مما دفع الذهب للصعود.',
  },
  {
    id: 'pct-3',
    expressionEn: '99.9% uptime',
    spokenEn: 'ninety-nine point nine percent uptime',
    phoneticAr: 'ناينتي ناين پوينت ناين پيرسِنت أپتايم',
    meaningAr: 'جاهزية تشغيل بنسبة ٩٩٫٩٪',
    domainTagAr: 'الشبكات والـ VPS',
    exampleEn: 'Our Nginx server maintained ninety-nine point nine percent uptime.',
    exampleAr: 'حافظ خادم Nginx على جاهزية تشغيل ٩٩٫٩٪.',
  },
  {
    id: 'pct-4',
    expressionEn: 'Up by 12.5%',
    spokenEn: 'up by twelve point five percent',
    phoneticAr: 'أپ باي تويلف پوينت فايف پيرسِنت',
    meaningAr: 'ارتفع بنسبة ١٢٫٥٪',
    domainTagAr: 'الأداء والنتائج',
    exampleEn: 'Win rate is up by twelve point five percent after backtesting.',
    exampleAr: 'ارتفعت نسبة الصفقات الرابحة بمقدار ١٢٫٥٪ بعد الاختبار التاريخي.',
  },
  {
    id: 'pct-5',
    expressionEn: 'Down by 3.5%',
    spokenEn: 'down by three point five percent',
    phoneticAr: 'داون باي ثري پوينت فايف پيرسِنت',
    meaningAr: 'انخفض بنسبة ٣٫٥٪',
    domainTagAr: 'السوق والأداء',
    exampleEn: 'Drawdown dropped by three point five percent after adding risk filters.',
    exampleAr: 'انخفض التراجع بنسبة ٣٫٥٪ بعد إضافة فلاتر المخاطرة.',
  },
  {
    id: 'pct-6',
    expressionEn: '1:3 Risk-Reward',
    spokenEn: 'a one-to-three risk-to-reward ratio',
    phoneticAr: 'أ وان تو ثري رِسك تو ريوورد ريشيو',
    meaningAr: 'نسبة مخاطرة إلى عائد ١:٣',
    domainTagAr: 'التداول',
    exampleEn: 'I only enter setups with at least a one-to-three risk-to-reward ratio.',
    exampleAr: 'أدخل فقط الصفقات التي تحقق عائداً ٣ أضعاف المخاطرة على الأقل.',
  },
  {
    id: 'pct-7',
    expressionEn: 'Roughly 75% (Three quarters)',
    spokenEn: 'roughly seventy-five percent',
    phoneticAr: 'رافلي سيڤنتي فايف پيرسِنت',
    meaningAr: 'حوالي ٧٥٪ (ثلاثة أرباع)',
    domainTagAr: 'الأحاديث اليومية والعمل',
    exampleEn: 'Roughly seventy-five percent of alerts are blocked by Cloudflare WAF.',
    exampleAr: 'حوالي ٧٥٪ من الطلبات المشبوهة يتم حظرها عبر Cloudflare WAF.',
  },
  {
    id: 'pct-8',
    expressionEn: '100% test pass rate',
    spokenEn: 'one hundred percent pass rate',
    phoneticAr: 'وان هاندرد پيرسِنت پاس ريت',
    meaningAr: 'نسبة نجاح اختبارات ١٠٠٪',
    domainTagAr: 'البرمجة',
    exampleEn: 'All unit tests reached a one hundred percent pass rate before deploy.',
    exampleAr: 'نجحت جميع اختبارات الوحدة بنسبة ١٠٠٪ قبل النشر.',
  },
];

export const WORK_TERM_ITEMS: WorkTermItem[] = [
  // =========================================================================
  // 1. PERCENTAGES & METRICS
  // =========================================================================
  {
    id: 'wt-pct-percentage',
    domain: 'percentages',
    termEn: 'Percentage vs Percent (%)',
    phoneticAr: 'پيرسِنتِدج مقابل پيرسِنت',
    ipa: '/pərˈsentɪdʒ/ vs /pərˈsent/',
    meaningAr: 'النسبة المئوية (الاسم العام) مقابل "بالمئة" (بعد الرقم)',
    usageNoteAr:
      'نستخدم percent بعد الرقم مباشرة (20 percent)، بينما نستخدم percentage عند الحديث عن الفكرة العامة بدون رقم (a high percentage).',
    exampleEn: 'What percentage of trades hit take profit? Around sixty-five percent.',
    exampleAr: 'ما نسبة الصفقات التي حققت الهدف؟ حوالي ٦٥ بالمئة.',
    commonMistakeEn: 'Twenty percentage of the users are online.',
    correctFormEn: 'Twenty percent of the users are online.',
    cefrHint: 'A1',
  },
  {
    id: 'wt-pct-increase-by',
    domain: 'percentages',
    termEn: 'Increase by X% / Drop by X%',
    phoneticAr: 'إنكريس باي / دروپ باي',
    meaningAr: 'يزيد بمقدار X٪ / ينخفض بمقدار X٪',
    usageNoteAr:
      'انتبه لحرف الجر: نستخدم by لمقدار التغيّر (increased by 10%)، ونستخدم to للوصول لقيمة جديدة (increased from 50% to 60%).',
    exampleEn: 'Model accuracy increased from seventy percent to eighty-five percent.',
    exampleAr: 'ارتفعت دقة النموذج من ٧٠٪ إلى ٨٥٪.',
    commonMistakeEn: 'Profit increased 15 percent to 30 percent.',
    correctFormEn: 'Profit increased by 15 percent, reaching 30 percent.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-pct-ratio',
    domain: 'percentages',
    termEn: 'Ratio (1:3) & Multiplier (2.5x)',
    phoneticAr: 'ريشيو / تايمز',
    ipa: '/ˈreɪʃioʊ/',
    meaningAr: 'نسبة مقارنة (١ إلى ٣) ومضاعف (مرتين ونصف)',
    usageNoteAr:
      'الرمز 1:3 يُنطق "one to three"، والرمز 2.5x يُنطق "two point five times" أو "two point five x".',
    exampleEn: 'FastAPI async endpoints run three times faster (3x) under load.',
    exampleAr: 'نقاط النهاية غير المتزامنة في FastAPI تعمل أسرع بـ ٣ أضعاف تحت الضغط.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-pct-fraction',
    domain: 'percentages',
    termEn: 'Half (50%), Quarter (25%), Third (33%)',
    phoneticAr: 'هاف / كوورتر / ثيرد',
    meaningAr: 'النصف (٥٠٪)، الربع (٢٥٪)، الثلث (٣٣٪)',
    usageNoteAr:
      'اختصارات طبيعية يحبها المتحدثون الأصليون بدل الأرقام الجافة (حرف L في half صامت!).',
    exampleEn: 'We cut server memory usage in half (by 50%) after optimizing queries.',
    exampleAr: 'قلصنا استهلاك ذاكرة السيرفر إلى النصف بعد تحسين الاستعلامات.',
    cefrHint: 'A1',
  },
  {
    id: 'wt-pct-bps',
    domain: 'percentages',
    termEn: 'Basis Points (bps) & Threshold',
    phoneticAr: 'بيسِس پوينتس / ثريشهولد',
    meaningAr: 'نقاط الأساس (0.01%) والحد الفاصل',
    usageNoteAr:
      'في التداول والاقتصاد 100 bps = 1% و 25 bps = 0.25%. و threshold تعني الحد الأقصى أو الأدنى الذي يتفعّل عنده التنبيه.',
    exampleEn: 'Gold rallied after a 50-basis-point cut, crossing our alert threshold.',
    exampleAr: 'ارتفع الذهب بعد خفض ٥٠ نقطة أساس، متجاوزاً حد التنبيه لدينا.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-pct-approx',
    domain: 'percentages',
    termEn: 'Roughly / Approximately / Up to',
    phoneticAr: 'رافلي / أپروكسيميتلي / أپ تو',
    meaningAr: 'تقريباً / ما يصل إلى (كحد أقصى)',
    usageNoteAr:
      'تُستخدم كثيراً عند قراءة تقارير الـ Backtest أو إحصاءات السيرفر.',
    exampleEn: 'This cache saves up to forty percent of API calls.',
    exampleAr: 'يوفر هذا التخزين المؤقت ما يصل إلى ٤٠٪ من طلبات الـ API.',
    cefrHint: 'A2',
  },

  // =========================================================================
  // 2. TRADING, XAUUSD, SMC & BACKTESTING
  // =========================================================================
  {
    id: 'wt-trd-liquidity',
    domain: 'trading',
    termEn: 'Liquidity Sweep',
    phoneticAr: 'لِكْوِدِتي سويپ',
    ipa: '/lɪˈkwɪdəti swiːp/',
    meaningAr: 'سحب / كنس السيولة فوق القمم أو تحت القيعان',
    usageNoteAr:
      'مصطلح أساسي في SMC: ضرب أوامر وقف الخسارة عند قمة/قاع واضح قبل عكس الاتجاه.',
    exampleEn: 'XAUUSD formed a clean liquidity sweep below support before rallying.',
    exampleAr: 'كوّن الذهب سحب سيولة واضحاً أسفل الدعم قبل الانطلاق صعوداً.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-trd-orderblock',
    domain: 'trading',
    termEn: 'Order Block & Fair Value Gap (FVG)',
    phoneticAr: 'أوردر بلوك آند فير فاليو گاپ',
    meaningAr: 'كتلة الأوامر المؤسسية وفجوة القيمة العادلة',
    usageNoteAr:
      'مناطق دخول عالية الدقة في تحليل Smart Money Concepts على الذهب والأزواج.',
    exampleEn: 'Price tapped the bullish order block and filled the fair value gap.',
    exampleAr: 'لامس السعر كتلة الأوامر الصاعدة وأغلق فجوة القيمة العادلة.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-trd-drawdown',
    domain: 'trading',
    termEn: 'Max Drawdown & Circuit Breaker',
    phoneticAr: 'ماكس درو-داون / سيركت بريكر',
    meaningAr: 'أقصى نسبة هبوط للحساب وقاطع إيقاف المخاطرة',
    usageNoteAr:
      'Drawdown يقيس نسبة التراجع من أعلى قمة ربح. Circuit breaker يوقف التداول تلقائياً عند تجاوز الحد (مثل 3% يومياً).',
    exampleEn: 'The drawdown circuit breaker pauses trading if daily loss hits three percent.',
    exampleAr: 'يوقف قاطع المخاطرة التداول إذا وصلت الخسارة اليومية إلى ٣٪.',
    commonMistakeEn: 'Drawdown dropped 3 percents today.',
    correctFormEn: 'Drawdown increased by 3 percent today.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-trd-sl-tp',
    domain: 'trading',
    termEn: 'Stop Loss (SL) & Take Profit (TP)',
    phoneticAr: 'ستوپ لوس / تيك پروفت',
    meaningAr: 'أمر وقف الخسارة وأمر جني الأرباح',
    usageNoteAr:
      'فعل التنفيذ الشائع: "set a stop loss" أو "move stop loss to breakeven" (نقل الوقف لنقطة الدخول).',
    exampleEn: 'Always set your stop loss before opening any XAUUSD position.',
    exampleAr: 'ضع وقف الخسارة دائماً قبل فتح أي صفقة على الذهب.',
    commonMistakeEn: 'I put stop loss in breakeven.',
    correctFormEn: 'I moved my stop loss to breakeven.',
    cefrHint: 'A1',
  },
  {
    id: 'wt-trd-backtest',
    domain: 'trading',
    termEn: 'Backtesting & Forward Testing',
    phoneticAr: 'باك-تِستنغ / فوروارد تِستنغ',
    meaningAr: 'الاختبار التاريخي للاستراتيجية والاختبار المباشر المستقبلي',
    usageNoteAr:
      'يساعد على قياس Win Rate و Profit Factor قبل المخاطرة برأس مال حقيقي.',
    exampleEn: 'Backtesting over five years showed a sixty-two percent win rate.',
    exampleAr: 'أظهر الاختبار التاريخي لخمس سنوات نسبة ربح ٦٢٪.',
    commonMistakeEn: 'We run a backtesting on gold.',
    correctFormEn: 'We run a backtest on XAUUSD.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-trd-spread',
    domain: 'trading',
    termEn: 'Spread & Slippage',
    phoneticAr: 'سپريد آند سْلِپِج',
    meaningAr: 'فارق السعر (بين البيع والشراء) والانزلاق السعري',
    usageNoteAr:
      'يحدث الانزلاق السعري غالباً وقت الأخبار القوية؛ لذلك نحسبه داخل أي نموذج باك-تيست.',
    exampleEn: 'High slippage during news events can reduce strategy returns by ten percent.',
    exampleAr: 'قد يقلل الانزلاق السعري وقت الأخبار عوائد الاستراتيجية بنسبة ١٠٪.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-trd-trend',
    domain: 'trading',
    termEn: 'Bullish / Bearish / Breakout',
    phoneticAr: 'بولِش / بيرِش / بريك-آوت',
    meaningAr: 'اتجاه صاعد / اتجاه هابط / اختراق سعري',
    usageNoteAr:
      'Bull (ثور يرفع للأعلى = صاعد)، Bear (دب يضرب للأسفل = هابط)، و Fakeout = كسر كاذب.',
    exampleEn: 'Wait for a confirmed breakout above resistance, not a fakeout.',
    exampleAr: 'انتظر اختراقاً مؤكداً فوق المقاومة، وليس كسراً كاذباً.',
    cefrHint: 'A2',
  },

  // =========================================================================
  // 3. AI, LLMs, ML & PROMPTS
  // =========================================================================
  {
    id: 'wt-ai-prompt',
    domain: 'ai',
    termEn: 'Prompt Engineering & System Prompt',
    phoneticAr: 'پرومپت إنجينيرينغ / سيستم پرومپت',
    meaningAr: 'هندسة الأوامر والتعليمات الأساسية الموجهة للذكاء الاصطناعي',
    usageNoteAr:
      'System prompt يحدد دور النموذج وقواعده الدائمة، بينما User prompt هو الطلب الحالي.',
    exampleEn: 'Clear system prompts reduce AI formatting errors by eighty percent.',
    exampleAr: 'تقلل تعليمات النظام الواضحة أخطاء تنسيق الذكاء الاصطناعي بنسبة ٨٠٪.',
    commonMistakeEn: 'Give me a code without explain.',
    correctFormEn: 'Return clean code only, without extra explanation.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-ai-context',
    domain: 'ai',
    termEn: 'Context Window & Tokens',
    phoneticAr: 'كونتِكست ويندو / توكنز',
    meaningAr: 'نافذة السياق (ذاكرة النموذج الحالية) والوحدات النصية',
    usageNoteAr:
      'كل ~٤ أحرف إنجليزية تعادل توكن واحداً تقريباً. نافذة 128K تعني استيعاب نص طويل جداً.',
    exampleEn: 'This model supports a 128K token context window for long files.',
    exampleAr: 'يدعم هذا النموذج نافذة سياق ١٢٨ ألف توكن لقراءة الملفات الطويلة.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-ai-hallucination',
    domain: 'ai',
    termEn: 'Hallucination & Grounding',
    phoneticAr: 'هالوسينيشن / گراوندِنغ',
    meaningAr: 'اختلاق النموذج لمعلومة غير حقيقية مقابل ربطه بمصادر موثقة',
    usageNoteAr:
      'للتقليل من الـ hallucination نستخدم RAG أو نطلب من النموذج الاعتراف عند عدم المعرفة.',
    exampleEn: 'Grounding responses in real database rows lowered hallucinations by 60%.',
    exampleAr: 'خفض ربط الردود ببيانات حقيقية نسبة الهلوسة بمقدار ٦٠٪.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-ai-rag',
    domain: 'ai',
    termEn: 'RAG & Vector Embeddings (pgvector)',
    phoneticAr: 'راگ / فيكتور إمبيدينغز',
    meaningAr: 'التوليد المعزز بالبحث الدلالي وتمثيل النصوص كمتجهات رقمية',
    usageNoteAr:
      'يسمح بالبحث بالمعنى داخل ملفاتك في PostgreSQL (pgvector) قبل إرسال الإجابة للـ LLM.',
    exampleEn: 'We store document embeddings in pgvector for fast semantic search.',
    exampleAr: 'نخزن المتجهات النصية في pgvector لإجراء بحث دلالي سريع.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-ai-temperature',
    domain: 'ai',
    termEn: 'Temperature & Deterministic Output',
    phoneticAr: 'تيمپرتشر / ديتيرمينِستِك',
    meaningAr: 'درجة العشوائية والإبداع مقابل المخرجات الثابتة الدقيقة',
    usageNoteAr:
      'للكود وتصحيح الاختبارات نضبط temperature على 0.1–0.2، وللعصف الذهني 0.7–0.9.',
    exampleEn: 'Keep temperature at 0.2 so JSON grading responses stay consistent.',
    exampleAr: 'اضبط درجة الحرارة على ٠٫٢ حتى تبقى ردود تقييم JSON متسقة.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-ai-latency',
    domain: 'ai',
    termEn: 'Inference Latency & Fallback Cascade',
    phoneticAr: 'إنفِرِنس ليتَنسي / فول-باك كاسكيد',
    meaningAr: 'زمن استجابة النموذج وتسلسل الانتقال التلقائي للبديل',
    usageNoteAr:
      'إذا ضرب مزود AI حدّ Rate Limit (429)، ينتقل الـ fallback cascade للمزود التالي خلال ميلي ثانية.',
    exampleEn: 'Our fallback cascade keeps response rate at 100% even under rate limits.',
    exampleAr: 'يحافظ التبديل الاحتياطي على استجابة ١٠٠٪ حتى عند حدود الطلبات.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-ai-overfitting',
    domain: 'ai',
    termEn: 'Overfitting & Feature Engineering',
    phoneticAr: 'أوفر-فيتِنغ / فيتشر إنجينيرينغ',
    meaningAr: 'حفظ النموذج لبيانات التدريب وفشله على البيانات الجديدة',
    usageNoteAr:
      'مشكلة مشتركة بين Machine Learning واختبار استراتيجيات التداول!',
    exampleEn: 'Out-of-sample testing catches overfitting before going live.',
    exampleAr: 'يكشف الاختبار خارج العينة الإفراط في الملاءمة قبل التشغيل الحقيقي.',
    cefrHint: 'B1',
  },

  // =========================================================================
  // 4. PROGRAMMING, PYTHON, REACT, APIs & DATABASES
  // =========================================================================
  {
    id: 'wt-prg-endpoint',
    domain: 'programming',
    termEn: 'API Endpoint & Request Payload',
    phoneticAr: 'إيه پي آي إندپوينت / پيلود',
    meaningAr: 'مسار الخدمة البرمجية والبيانات المرسلة مع الطلب',
    usageNoteAr:
      'مثلاً مسار /api/chat يستقبل JSON payload ويعيد response object.',
    exampleEn: 'Send the JSON payload to the /api/chat POST endpoint.',
    exampleAr: 'أرسل بيانات JSON إلى مسار /api/chat عبر طلب POST.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-prg-status',
    domain: 'programming',
    termEn: 'HTTP Status Codes (200, 401, 404, 429, 500)',
    phoneticAr: 'ستيتَس كودز',
    meaningAr: 'رموز حالة الاستجابة من الخادم',
    usageNoteAr:
      '200 نجاح، 401 غير مصرح (مفتاح ناقص)، 404 غير موجود، 429 طلبات كثيرة، 500/502 خطأ خادم.',
    exampleEn: 'A 429 status code means we hit the upstream API rate limit.',
    exampleAr: 'الرمز 429 يعني أننا وصلنا إلى حد الطلبات لدى المزود.',
    commonMistakeEn: 'The server happened error 502.',
    correctFormEn: 'The server returned a 502 Bad Gateway error.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-prg-async',
    domain: 'programming',
    termEn: 'Async / Await & Non-Blocking',
    phoneticAr: 'أيسِنك / أويت',
    meaningAr: 'التنفيذ غير المتزامن دون تجميد البرنامج أثناء الانتظار',
    usageNoteAr:
      'أساسي في FastAPI (Python) و React/TypeScript عند جلب البيانات من الشبكة.',
    exampleEn: 'Async database queries cut request waiting time by fifty percent.',
    exampleAr: 'قللت استعلامات قاعدة البيانات غير المتزامنة زمن الانتظار بنسبة ٥٠٪.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-prg-migration',
    domain: 'programming',
    termEn: 'Database Schema, Query & Migration',
    phoneticAr: 'سكيما / كويري / مايگريشن',
    meaningAr: 'بنية الجداول، الاستعلام، وملف تحديث القاعدة الآمن',
    usageNoteAr:
      'أداة Alembic أو Supabase migrations تطبق تغييرات الجداول خطوة بخطوة بدون فقدان بيانات.',
    exampleEn: 'Run the SQL migration before deploying the new table schema.',
    exampleAr: 'نفّذ ملف الترحيل SQL قبل نشر بنية الجدول الجديدة.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-prg-rls',
    domain: 'programming',
    termEn: 'Row-Level Security (RLS) & Auth',
    phoneticAr: 'رو ليفل سيكيوريتي',
    meaningAr: 'صلاحيات حماية الصفوف بحيث يرى كل مستخدم بياناته فقط',
    usageNoteAr:
      'ميزة أمان محورية في PostgreSQL و Supabase (auth.uid() = user_id).',
    exampleEn: 'Row-Level Security blocks unauthorized users with 100% isolation.',
    exampleAr: 'يمنع أمان مستوى الصفوف أي وصول غير مصرح به بعزل ١٠٠٪.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-prg-tests',
    domain: 'programming',
    termEn: 'Unit Test, Edge Case & Refactor',
    phoneticAr: 'يونِت تِست / إِدج كيس / ريفاكتر',
    meaningAr: 'اختبار الوحدة، الحالات الحدية النادرة، وتحسين بنية الكود',
    usageNoteAr:
      'Edge cases هي المدخلات الفارغة أو السالبة أو الكبيرة جداً التي قد تكسر الكود.',
    exampleEn: 'Let us refactor this helper and add unit tests for empty edge cases.',
    exampleAr: 'لنعد هيكلة هذه الدالة ونضف اختبارات وحدة للحالات الفارغة.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-prg-deploy',
    domain: 'programming',
    termEn: 'Environment Variables (.env) & Deploy',
    phoneticAr: 'إنڤايرونمِنت ڤيريابولز / ديپلوي',
    meaningAr: 'متغيرات البيئة السرية وعملية النشر للإنتاج',
    usageNoteAr:
      'لا تضع API keys داخل الكود أبداً؛ احفظها في .env أو لوحة تحكم Vercel.',
    exampleEn: 'Store API keys in environment variables before you build and deploy.',
    exampleAr: 'احفظ مفاتيح الـ API في متغيرات البيئة قبل البناء والنشر.',
    cefrHint: 'A2',
  },

  // =========================================================================
  // 5. NETWORKING, LINUX, VPS, DOCKER, CLOUDFLARE, NGINX & SECURITY
  // =========================================================================
  {
    id: 'wt-net-vps-ssh',
    domain: 'networking',
    termEn: 'VPS & SSH Key Authentication',
    phoneticAr: 'ڤي پي إس / إس إس إتش كي',
    meaningAr: 'الخادم الافتراضي الخاص والدخول المشفر بالمفتاح',
    usageNoteAr:
      'تعطيل دخول كلمة المرور واستخدام SSH keys يرفع أمان السيرفر بنسبة تقارب ١٠٠٪.',
    exampleEn: 'Connect to your Ubuntu VPS via SSH key on a non-root user.',
    exampleAr: 'اتصل بخادم Ubuntu VPS عبر مفتاح SSH باستخدام مستخدم غير root.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-net-nginx',
    domain: 'networking',
    termEn: 'Reverse Proxy (Nginx) & Upstream',
    phoneticAr: 'ريڤيرس پروكسي / أپ-ستريم',
    meaningAr: 'الوكيل العكسي الذي يستقبل الطلبات ويوجهها للتطبيق الداخلي',
    usageNoteAr:
      'Nginx يعالج التشفير SSL وضغط الملفات وتحديد المعدل قبل وصول الطلب لـ FastAPI أو Node.',
    exampleEn: 'Nginx acts as a reverse proxy forwarding port 443 traffic to port 8000.',
    exampleAr: 'يعمل Nginx كوكيل عكسي يوجه حركة المنفذ 443 إلى المنفذ 8000.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-net-firewall',
    domain: 'networking',
    termEn: 'Firewall (UFW), Port & Allowlist',
    phoneticAr: 'فايروول / پورت / ألاو-لِست',
    meaningAr: 'جدار الحماية، المنفذ الشبكي، وقائمة الـ IP المسموح بها',
    usageNoteAr:
      'نغلق كل المنافذ افتراضياً ونفتح فقط المنافذ الضرورية مثل 22 و 80 و 443 لـ Cloudflare IPs.',
    exampleEn: 'UFW firewall blocks every port except SSH and Cloudflare IP allowlist.',
    exampleAr: 'يحظر جدار UFW كل المنافذ ما عدا SSH وقائمة عناوين Cloudflare المسموحة.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-net-cloudflare',
    domain: 'networking',
    termEn: 'DNS, CDN, SSL/TLS & WAF (Cloudflare)',
    phoneticAr: 'دي إن إس / سي دي إن / إس إس إل / واف',
    meaningAr: 'توجيه النطاق، توزيع المحتوى، التشفير، وجدار حماية الويب',
    usageNoteAr:
      'وضع Full (Strict) SSL مع Authenticated Origin Pulls يمنع تخطي Cloudflare والوصول المباشر للسيرفر.',
    exampleEn: 'Cloudflare WAF mitigated ninety-eight percent of bot traffic at the edge.',
    exampleAr: 'صد جدار Cloudflare WAF ٩٨٪ من حركة البوتات على الحافة.',
    commonMistakeEn: 'Open port 443 to everyone in firewall.',
    correctFormEn: 'Restrict port 443 to Cloudflare IP ranges only.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-net-docker',
    domain: 'networking',
    termEn: 'Docker Container, Image & Volume',
    phoneticAr: 'دوكر كونتينر / إمِج / فوليوم',
    meaningAr: 'حاوية تشغيل معزولة، صورة التطبيق، ووحدة التخزين الدائمة',
    usageNoteAr:
      'شغّل الحاويات كمستخدم غير root مع صلاحيات محدودة لحماية السيرفر المضيف.',
    exampleEn: 'Bind PostgreSQL only to localhost inside a Docker network with a persistent volume.',
    exampleAr: 'اربط PostgreSQL على localhost فقط داخل شبكة Docker مع قرص تخزين دائم.',
    cefrHint: 'B1',
  },
  {
    id: 'wt-net-latency',
    domain: 'networking',
    termEn: 'Latency (ms), Bandwidth & Packet Loss',
    phoneticAr: 'ليتَنسي / باندوِدث / پاكِت لوس',
    meaningAr: 'زمن التأخير بالميلي ثانية، سعة الخط، ونسبة فقدان الحزم',
    usageNoteAr:
      'تُقاس الـ Latency بـ ms (مثل 35 ms) وفقدان الحزم بالنسبة المئوية (مثل 0.1% packet loss).',
    exampleEn: 'Packet loss stayed at zero percent and average latency was twenty-four milliseconds.',
    exampleAr: 'بقي فقدان الحزم عند ٠٪ وكان متوسط التأخير ٢٤ ميلي ثانية.',
    cefrHint: 'A2',
  },
  {
    id: 'wt-net-webhook',
    domain: 'networking',
    termEn: 'Rate Limiting & HMAC Webhook Signature',
    phoneticAr: 'ريت ليمِتِنغ / ويب-هوك سِگنَتشر',
    meaningAr: 'تقييد معدل الطلبات والتحقق التشفيري من صحة الإشعارات',
    usageNoteAr:
      'التوقيع بـ HMAC SHA-256 يمنع تزوير طلبات الـ Webhook أو إعادة إرسالها (Replay Attack).',
    exampleEn: 'Verify the HMAC signature and apply rate limiting to protect every webhook.',
    exampleAr: 'تحقق من توقيع HMAC وطبّق تقييد المعدل لحماية كل Webhook.',
    cefrHint: 'B1',
  },
];

export const WORK_PHRASE_TEMPLATES: WorkPhraseTemplate[] = [
  {
    id: 'wp-1',
    domain: 'percentages',
    scenarioAr: 'توضيح تحسن نسبة مئوية بالأرقام',
    templateEn: 'Success rate increased by 15%, rising from 70% to 85%.',
    meaningAr: 'ارتفعت نسبة النجاح بمقدار ١٥٪، صعوداً من ٧٠٪ إلى ٨٥٪.',
    phoneticAr: 'سَكسِس ريت إنكريست باي فيفتين پيرسِنت، رايزِنغ فروم سِڤنتي تو إيتي فايف پيرسِنت.',
  },
  {
    id: 'wp-2',
    domain: 'percentages',
    scenarioAr: 'ذكر نسبة انخفاض في الأخطاء أو التأخير',
    templateEn: 'Errors dropped by 40%, while uptime stayed at 99.9%.',
    meaningAr: 'انخفضت الأخطاء بنسبة ٤٠٪، بينما بقيت الجاهزية عند ٩٩٫٩٪.',
    phoneticAr: 'إيرورز دروپت باي فورتي پيرسِنت، وايل أپتايم ستيد آت ناينتي ناين پوينت ناين پيرسِنت.',
  },
  {
    id: 'wp-3',
    domain: 'trading',
    scenarioAr: 'توثيق صفقة ذهب في سجل التداول',
    templateEn: 'Entered XAUUSD long after a liquidity sweep with 1% risk and a 1:3 reward ratio.',
    meaningAr: 'دخلت شراءً على الذهب بعد سحب السيولة بمخاطرة ١٪ ونسبة عائد ١:٣.',
    phoneticAr: 'إنتَرد إكس إيه يو يو إس دي لونغ آفتر أ لِكوديتي سويپ وِذ وان پيرسِنت رِسك.',
  },
  {
    id: 'wp-4',
    domain: 'trading',
    scenarioAr: 'وصف نتيجة اختبار تاريخي (Backtest)',
    templateEn: 'The strategy achieved a 64% win rate with max drawdown below 6%.',
    meaningAr: 'حققت الاستراتيجية نسبة ربح ٦٤٪ مع أقصى تراجع أقل من ٦٪.',
    phoneticAr: 'ذا ستراتيجي أتشيفد أ سِكستي فور پيرسِنت وِن ريت وِذ ماكس دروداون بيلو سِكس پيرسِنت.',
  },
  {
    id: 'wp-5',
    domain: 'ai',
    scenarioAr: 'كتابة أمر احترافي للذكاء الاصطناعي (Prompt)',
    templateEn: 'Act as a senior Python engineer. Review this endpoint for edge cases and latency.',
    meaningAr: 'تصرّف كمهندس Python خبير. راجع نقطة النهاية هذه لاكتشاف الحالات الحدية والتأخير.',
    phoneticAr: 'آكت آز أ سينيور پيثون إنجينير. ريڤيو ذِس إندپوينت فور إدج كيسز آند ليتنسي.',
  },
  {
    id: 'wp-6',
    domain: 'ai',
    scenarioAr: 'طلب مخرجات JSON دقيقة بدون هلوسة',
    templateEn: 'Return valid JSON only, set temperature to 0.2, and rely strictly on the provided context.',
    meaningAr: 'أعد JSON صالحاً فقط، واضبط الحرارة على ٠٫٢، واعتمد حصراً على السياق المرفق.',
    phoneticAr: 'ريتيرن ڤاليد جيسون أونلي آند ريلاي ستريكتلي أون ذا پروڤايدِد كونتِكست.',
  },
  {
    id: 'wp-7',
    domain: 'programming',
    scenarioAr: 'الإبلاغ عن خطأ برمجي وحله في Git',
    templateEn: 'Fixed the async payload bug, added unit tests, and verified a 100% pass rate before deploy.',
    meaningAr: 'أصلحت خطأ الحمولة غير المتزامنة، أضفت اختبارات وحدة، وتأكدت من نجاح ١٠٠٪ قبل النشر.',
    phoneticAr: 'فِكست ذا أيسِنك پيلود باگ آند ڤيريفايد أ وان هاندرد پيرسِنت پاس ريت.',
  },
  {
    id: 'wp-8',
    domain: 'programming',
    scenarioAr: 'مراجعة أمان قاعدة البيانات والـ API',
    templateEn: 'Enable Row-Level Security on Supabase tables and keep all keys inside environment variables.',
    meaningAr: 'فعّل أمان الصفوف على جداول Supabase واحفظ كل المفاتيح داخل متغيرات البيئة.',
    phoneticAr: 'إنيبل رو ليڤل سيكيوريتي أون سوپابيس تيبولز آند كيب أول كيز إن إنڤايرونمنت ڤيريابولز.',
  },
  {
    id: 'wp-9',
    domain: 'networking',
    scenarioAr: 'تشخيص مشكلة خادم Nginx أو Docker',
    templateEn: 'Nginx returned a 502 error because the Docker container timed out on port 8000.',
    meaningAr: 'أعاد Nginx الخطأ 502 لأن حاوية Docker انتهت مهلتها على المنفذ 8000.',
    phoneticAr: 'إنجين إكس ريتيرند أ فايف أو تو إيرور بيكوز ذا دوكر كونتينر تايمد آوت أون پورت إيت ثاوزند.',
  },
  {
    id: 'wp-10',
    domain: 'networking',
    scenarioAr: 'تأمين الخادم بـ Cloudflare و UFW',
    templateEn: 'Restrict port 443 to Cloudflare IPs using UFW and enforce Full Strict SSL.',
    meaningAr: 'احصر المنفذ 443 على عناوين Cloudflare عبر UFW وفعّل تشفير SSL الصارم الكامل.',
    phoneticAr: 'ريستريكت پورت فور فورتي ثري تو كلاودفلير آي پيز يوزنغ يو إف دبليو.',
  },
];

export function getWorkTermsByDomain(domain: WorkDomainId | 'all'): WorkTermItem[] {
  if (domain === 'all') return WORK_TERM_ITEMS;
  return WORK_TERM_ITEMS.filter((t) => t.domain === domain);
}

export function getWorkTermsAsVocabCards(): VocabCard[] {
  return WORK_TERM_ITEMS.map((item, idx) => ({
    id: `vocab-${item.id}`,
    wordEn: item.termEn,
    phoneticAr: item.phoneticAr,
    ipa: item.ipa,
    meaningAr: item.meaningAr,
    exampleEn: item.exampleEn,
    exampleAr: item.exampleAr,
    lessonDay: 15 + (idx % 14),
    domain: item.domain,
  }));
}

export interface WorkPercentageContextExample {
  domain: Exclude<WorkDomainId, 'percentages'>;
  labelAr: string;
  writtenEn: string;
  spokenEn: string;
  meaningAr: string;
}

export function buildWorkPercentageContextSentences(
  breakdown: SpokenPercentageBreakdown,
): WorkPercentageContextExample[] {
  const display = breakdown.isValid ? breakdown.displayPct : '12.5%';
  const spoken = breakdown.isValid ? breakdown.spokenEn : 'twelve point five percent';
  const isNeg = display.startsWith('-');
  const absDisplay = display.replace(/^-/, '');
  const absSpoken = spoken.replace(/^minus\s+/, '');

  return [
    {
      domain: 'trading',
      labelAr: 'التداول والذهب XAUUSD',
      writtenEn: isNeg
        ? `XAUUSD account return changed by ${display} (${absDisplay} drawdown) this week.`
        : `Our XAUUSD strategy achieved a ${display} win rate during backtesting.`,
      spokenEn: isNeg
        ? `Gold account return changed by ${spoken}, a ${absSpoken} drawdown this week.`
        : `Our gold strategy achieved a ${spoken} win rate during backtesting.`,
      meaningAr: isNeg
        ? `تغير عائد حساب الذهب بنسبة ${display} (تراجع ${absDisplay}) هذا الأسبوع.`
        : `حققت استراتيجية الذهب نسبة ربح ${display} أثناء الاختبار التاريخي.`,
    },
    {
      domain: 'ai',
      labelAr: 'الذكاء الاصطناعي AI',
      writtenEn: isNeg
        ? `Structured system prompts reduced hallucination errors by ${absDisplay}.`
        : `Grounding the model on verified data raised answer accuracy to ${display}.`,
      spokenEn: isNeg
        ? `Structured system prompts reduced hallucination errors by ${absSpoken}.`
        : `Grounding the model on verified data raised answer accuracy to ${spoken}.`,
      meaningAr: isNeg
        ? `قللت تعليمات النظام المنظمة أخطاء الهلوسة بنسبة ${absDisplay}.`
        : `رفع ربط النموذج ببيانات موثقة دقة الإجابات إلى ${display}.`,
    },
    {
      domain: 'programming',
      labelAr: 'البرمجة والـ APIs',
      writtenEn: isNeg
        ? `Async FastAPI endpoints lowered request latency by ${absDisplay}.`
        : `Automated Vitest unit tests reached a ${display} pass rate before deploy.`,
      spokenEn: isNeg
        ? `Async FastAPI endpoints lowered request latency by ${absSpoken}.`
        : `Automated unit tests reached a ${spoken} pass rate before deploy.`,
      meaningAr: isNeg
        ? `خفضت نقاط نهاية FastAPI غير المتزامنة زمن الاستجابة بنسبة ${absDisplay}.`
        : `حققت اختبارات الوحدة الآلية نسبة نجاح ${display} قبل النشر.`,
    },
    {
      domain: 'networking',
      labelAr: 'الشبكات والسيرفرات',
      writtenEn: isNeg
        ? `Cloudflare WAF blocked malicious traffic, cutting origin load by ${absDisplay}.`
        : `The Linux VPS behind Nginx and Cloudflare kept ${display} uptime.`,
      spokenEn: isNeg
        ? `Cloudflare WAF blocked malicious traffic, cutting origin load by ${absSpoken}.`
        : `The Linux server behind Nginx and Cloudflare kept ${spoken} uptime.`,
      meaningAr: isNeg
        ? `صد جدار Cloudflare WAF الطلبات الضارة وخفف حمل السيرفر بنسبة ${absDisplay}.`
        : `حافظ خادم Linux خلف Nginx و Cloudflare على جاهزية تشغيل ${display}.`,
    },
  ];
}
