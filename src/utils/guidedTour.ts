import { driver, type DriveStep, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export type GuidedTourScope =
  | 'app_onboarding'
  | 'lesson_workspace'
  | 'quiz_engine'
  | 'typing_lab'
  | 'media_studio';

export const GUIDED_TOUR_STORAGE_KEY = 'english-interview-coach:guided-tours:v1';

type GuidedTourSeenMap = Partial<Record<GuidedTourScope, boolean>>;

let activeDriver: Driver | null = null;

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      const storage = (globalThis as { localStorage?: Storage }).localStorage;
      if (
        storage &&
        typeof storage.getItem === 'function' &&
        typeof storage.setItem === 'function' &&
        typeof storage.removeItem === 'function'
      ) {
        return storage;
      }
    }
    return null;
  } catch {
    return null;
  }
}

function readSeenMap(storage: Storage): GuidedTourSeenMap {
  try {
    const raw = storage.getItem(GUIDED_TOUR_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as GuidedTourSeenMap;
  } catch {
    return {};
  }
}

export function hasSeenGuidedTour(scope: GuidedTourScope): boolean {
  const storage = getSafeStorage();
  if (!storage) return false;
  const seenMap = readSeenMap(storage);
  return seenMap[scope] === true;
}

export function markGuidedTourSeen(scope: GuidedTourScope): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    const seenMap = readSeenMap(storage);
    seenMap[scope] = true;
    storage.setItem(GUIDED_TOUR_STORAGE_KEY, JSON.stringify(seenMap));
  } catch {
    // Safe no-op when storage quota or access fails
  }
}

export function resetAllGuidedTours(): void {
  if (activeDriver) {
    try {
      activeDriver.destroy();
    } catch {
      // Ignore cleanup errors during reset
    }
    activeDriver = null;
  }
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.removeItem(GUIDED_TOUR_STORAGE_KEY);
  } catch {
    // Safe no-op when storage removal fails
  }
}

function getAppOnboardingSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="header-status-pills"]',
      popover: {
        title: 'مستواك الحالي ونظام التقدم',
        description:
          'تتابع من هنا مستواك CEFR والنقاط المكتسبة، مع تنبيه نظام القفل المتسلسل الذي يضمن إتقان كل خطوة قبل فتح ما بعدها.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="header-nav-tabs"]',
      popover: {
        title: 'شريط التنقل الرئيسي',
        description:
          'أقسام المنصة الأساسية في شريط واحد مريح للتبديل السريع بين خطة اليوم، الدروس، الاستوديو، الاختبارات، الصوتيات، والكتابة السريعة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-hero-card"]',
      popover: {
        title: 'صفحة درسك الحالي الآن',
        description:
          'صفحة درسك الحالي الآن مع معلمك الشخصي؛ ابدأ الحصة مباشرة أو راجع آخر ما توقفت عنده بضغطة واحدة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-prescription-trio"]',
      popover: {
        title: 'وصفة الحصة الثلاثية',
        description:
          'وصفة الحصة الثلاثية المترابطة لكل يوم: الدرس التفاعلي المنهجي + الفيديو المخصص + الكتاب المجاني المرافق لترسيخ الفهم.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-teacher-roadmap"]',
      popover: {
        title: 'خطة اليوم المتدرجة',
        description:
          'خطة اليوم المتدرجة — لا يمكنك فتح مرحلة قبل إتمام السابقة حتى تبني أساساً متيناً خطوة بخطوة دون تشتت.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-ai-brain"]',
      popover: {
        title: 'العقل المفكر بالذكاء الاصطناعي',
        description:
          'العقل المفكر AI لتحليل أدائك وتعديل جدولك تلقائياً وإضافة مراجعات مركزة عند اكتشاف أي نقطة تحتاج لتقوية.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="header-tour-launcher"]',
      popover: {
        title: 'أعد الجولة في أي وقت',
        description:
          'يمكنك إعادة تشغيل الجولة التفاعلية من هنا بأي وقت متى أردت استعراض أي جزء في المنصة من جديد.',
        side: 'bottom',
        align: 'center',
      },
    },
  ];
}

function getLessonWorkspaceSteps(
  lessonStep: 1 | 2 | 3 | 4 = 1,
  lessonOrderIndex?: number,
): DriveStep[] {
  const lessonLabel =
    typeof lessonOrderIndex === 'number' && Number.isFinite(lessonOrderIndex)
      ? `الدرس ${lessonOrderIndex}`
      : 'الدرس';

  const stepperStep: DriveStep = {
    element: '[data-tour="lesson-stepper-tabs"]',
    popover: {
      title: `مراحل ${lessonLabel} الأربعة`,
      description:
        '4 مراحل متسلسلة داخل كل درس: كل خطوة مقفولة حتى إكمال ما قبلها، بدءاً بالقاعدة والتمارين ثم الفيديو فالحديث وأخيراً التقييم الذكي.',
      side: 'bottom',
      align: 'center',
    },
  };

  let stepSpecific: DriveStep[];
  switch (lessonStep) {
    case 2:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step2-video"]',
          popover: {
            title: 'مشاهدة الفيديو التطبيقي',
            description:
              'شاهد الفيديو المختار لهذه الحصة ولاحظ استخدام القاعدة والمفردات في سياق إنجليزي طبيعي.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step2-book"]',
          popover: {
            title: 'الكتاب المجاني المرافق',
            description:
              'راجع الصفحات الموصى بها من الكتاب المجاني المقرر لربط ما سمعته بالقراءة والتعبير السليم.',
            side: 'top',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step2-quiz"]',
          popover: {
            title: 'اختبار الفهم بعد الفيديو',
            description:
              'اختبار الفهم بعد الفيديو إلزامي 70%+ لفتح الخطوة ٣ وضمان استيعابك الكامل لمحتوى الحصة.',
            side: 'top',
            align: 'center',
          },
        },
      ];
      break;
    case 3:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step3-speaking"]',
          popover: {
            title: 'تدريب التحدث والميكروفون',
            description:
              'سجّل نطقك للجمل الأساسية واستلم ملاحظات فورية لمخارج الحروف والكلمات التي تحتاج تحسيناً.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step3-dictation"]',
          popover: {
            title: 'تحدي الإملاء والاستماع',
            description:
              'استمع للجملة بدقة ثم اكتبها بالإنجليزية لتثبيت الإملاء والسمع معاً قبل بوابة التقييم النهائي.',
            side: 'top',
            align: 'center',
          },
        },
      ];
      break;
    case 4:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step4-aigate"]',
          popover: {
            title: 'بوابة الإتقان بالذكاء الاصطناعي',
            description:
              'بوابة الـ AI لفتح الدرس التالي: قدّم خلاصة ما تعلمته ليقيّم المعلم الذكي جاهزيتك ويفتح لك الدرس القادم.',
            side: 'bottom',
            align: 'center',
          },
        },
      ];
      break;
    case 1:
    default:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step1-rule"]',
          popover: {
            title: 'القاعدة المبسطة والأخطاء الشائعة',
            description:
              'افهم الفكرة المحورية بسرعة مع مقارنة «لا تقل ↔ قل الصحيح» لتجنب أخطاء المتحدثين العرب الشائعة.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step1-vocab"]',
          popover: {
            title: 'مفردات الحصة والنطق الصوتي',
            description:
              'استمع للنطق السليم لكل كلمة وجملة مع المعنى والتمثيل الصوتي لتبني حصيلتك قبل التطبيق.',
            side: 'top',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step1-exercises"]',
          popover: {
            title: 'التمارين التفاعلية بالإنجليزية',
            description:
              'الأسئلة بالإنجليزية فقط مع أزرار قراءة السؤال وشرح بالإنجليزية وشرح بالعربي لمساعدتك على التفكير باللغة.',
            side: 'top',
            align: 'center',
          },
        },
      ];
      break;
  }

  const footerStep: DriveStep = {
    element: '[data-tour="lesson-step-footer"]',
    popover: {
      title: 'حفظ التقدم والانتقال',
      description:
        'يتابع هذا الشريط ما تبقى لفتح الخطوة التالية وينقلك مباشرة فور استيفاء متطلبات المرحلة الحالية.',
      side: 'top',
      align: 'center',
    },
  };

  return [stepperStep, ...stepSpecific, footerStep];
}

function getQuizEngineSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="quiz-selector-strip"]',
      popover: {
        title: 'اختيار الاختبار المناسب',
        description:
          'اختر الاختبار المرتبط بدروسك المفتوحة وتابع حالة الاجتياز وأعلى نسبة إتقان حققتها.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="quiz-step-pills"]',
      popover: {
        title: 'الأسئلة بنظام القفل المتسلسل',
        description:
          'ترتيب الأسئلة مقفول متسلسلاً حتى تحل السؤال الحالي، لتتقدم بتركيز كامل دون القفز العشوائي.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="quiz-question-card"]',
      popover: {
        title: 'بطاقة السؤال والتوجيه الذكي',
        description:
          'السؤال بالإنجليزية فقط + أزرار قراءة السؤال / شرح بالإنجليزية / شرح بالعربي عند الحاجة لفهم المقصود قبل الإجابة.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="quiz-footer-nav"]',
      popover: {
        title: 'اعتماد الإجابة والمتابعة',
        description:
          'تحقق من إجابتك ثم انتقل للسؤال التالي أو أنهِ الاختبار لعرض تقرير الدرجات والمهارات.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getTypingLabSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="typing-ergonomics"]',
      popover: {
        title: 'وضعية الأصابع الصحيحة',
        description:
          'تعرّف على موضع الأصابع الصحيح ونتوءات F و J على لوحة المفاتيح لتصل لسرعة الكتابة باللمس دون النظر للأزرار.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="typing-arena"]',
      popover: {
        title: 'ساحة التمرين والسرعة اللحظية',
        description:
          'اكتب الجمل الإنجليزية المعروضة هنا مباشرة مع قياس سرعتك (WPM) ودقتك ونبض الحرف المطلوب.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="typing-keyboard"]',
      popover: {
        title: 'لوحة المفاتيح الإرشادية',
        description:
          'يرشدك التظليل التفاعلي للحرف التالي والإصبع المخصص له أثناء الكتابة لتثبيت الذاكرة الحركية.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getMediaStudioSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="studio-library-tabs"]',
      popover: {
        title: 'تبويبات الفيديو والكتب المجانية',
        description:
          'بدّل هنا بين استوديو الفيديو التفاعلي ومكتبة الكتب الإنجليزية المجانية المرتبطة بمستويات خطتك.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="studio-video-player"]',
      popover: {
        title: 'مشغل الدروس المرئية',
        description:
          'شاهد المقطع التعليمي مباشرة وتابع مؤقت المشاهدة اليومي وسجل الحلقات المنجزة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="studio-comprehension"]',
      popover: {
        title: 'التحقق من الفهم بعد المشاهدة',
        description:
          'أجب عن أسئلة الاستيعاب المختصرة لتثبيت الفائدة واحتساب المشاهدة ضمن تقدمك اليومي.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

export function getGuidedTourSteps(
  scope: GuidedTourScope,
  lessonStep?: 1 | 2 | 3 | 4,
  lessonOrderIndex?: number,
): DriveStep[] {
  switch (scope) {
    case 'app_onboarding':
      return getAppOnboardingSteps();
    case 'lesson_workspace':
      return getLessonWorkspaceSteps(lessonStep ?? 1, lessonOrderIndex);
    case 'quiz_engine':
      return getQuizEngineSteps();
    case 'typing_lab':
      return getTypingLabSteps();
    case 'media_studio':
      return getMediaStudioSteps();
  }
}

function isElementVisibleForTour(el: Element): boolean {
  if (
    typeof Element === 'undefined' ||
    !(el instanceof Element) ||
    typeof window === 'undefined' ||
    typeof window.getComputedStyle !== 'function'
  ) {
    return true;
  }

  let current: Element | null = el;
  while (current) {
    if (current.hasAttribute('hidden')) {
      return false;
    }
    const style = window.getComputedStyle(current);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    current = current.parentElement;
  }
  return true;
}

function filterMountedSteps(steps: DriveStep[]): DriveStep[] {
  if (typeof document === 'undefined' || typeof document.querySelector !== 'function') {
    return [];
  }

  return steps.filter((step) => {
    if (typeof step.element !== 'string') {
      return Boolean(step.element);
    }
    try {
      const target = document.querySelector(step.element);
      if (!target) return false;
      return isElementVisibleForTour(target);
    } catch {
      return false;
    }
  });
}

function launchScopedTour(
  scope: GuidedTourScope,
  candidateSteps: DriveStep[],
  options?: { onComplete?: () => void },
): void {
  const mountedSteps = filterMountedSteps(candidateSteps);
  if (mountedSteps.length === 0) {
    options?.onComplete?.();
    return;
  }

  if (activeDriver) {
    try {
      activeDriver.destroy();
    } catch {
      // Ignore cleanup errors when replacing an active tour
    }
    activeDriver = null;
  }

  let hasShownAnyStep = false;
  let hasCompleted = false;
  const notifyCompleteOnce = () => {
    if (hasCompleted) return;
    hasCompleted = true;
    options?.onComplete?.();
  };

  const instance = driver({
    showProgress: true,
    animate: true,
    smoothScroll: true,
    allowClose: true,
    allowKeyboardControl: true,
    overlayClickBehavior: 'close',
    overlayOpacity: 0.62,
    stagePadding: 8,
    stageRadius: 14,
    popoverClass: 'hossam-driver-popover',
    nextBtnText: 'التالي ←',
    prevBtnText: '→ السابق',
    doneBtnText: 'تم فهمت ✓',
    progressText: '{{current}} من {{total}}',
    closeBtnLabel: 'إغلاق الجولة',
    steps: mountedSteps,
    onPopoverRender: (popover) => {
      popover.wrapper.setAttribute('dir', 'rtl');
    },
    onHighlighted: () => {
      hasShownAnyStep = true;
      markGuidedTourSeen(scope);
    },
    onDestroyed: (_element, _step, opts) => {
      if (activeDriver === instance) {
        activeDriver = null;
      }
      const reason = opts.reason;
      const explicitlyEnded =
        reason === 'done' ||
        reason === 'close' ||
        reason === 'escape' ||
        reason === 'overlay';
      if (hasShownAnyStep || explicitlyEnded) {
        markGuidedTourSeen(scope);
      }
      notifyCompleteOnce();
    },
  });

  activeDriver = instance;
  try {
    instance.drive(0);
  } catch {
    if (activeDriver === instance) {
      activeDriver = null;
    }
    notifyCompleteOnce();
  }
}

export function startAppOnboardingTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('app_onboarding', getGuidedTourSteps('app_onboarding'), options);
}

export function startLessonStepTour(
  step: 1 | 2 | 3 | 4,
  options?: { lessonOrderIndex?: number; onComplete?: () => void },
): void {
  launchScopedTour(
    'lesson_workspace',
    getGuidedTourSteps('lesson_workspace', step, options?.lessonOrderIndex),
    options,
  );
}

export function startQuizGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('quiz_engine', getGuidedTourSteps('quiz_engine'), options);
}

export function startTypingGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('typing_lab', getGuidedTourSteps('typing_lab'), options);
}

export function startMediaStudioGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('media_studio', getGuidedTourSteps('media_studio'), options);
}
