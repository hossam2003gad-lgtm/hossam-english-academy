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
        title: 'مؤشرات مستواك والذاكرة والتركيز',
        description:
          'تابع مستواك CEFR، البطاقات المستحقة في نظام FSRS، درع حماية السلسلة (Streak Freeze)، وحالتك اليومية مع التبديل السريع بين الوضع النهاري والليلي.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="header-nav-tabs"]',
      popover: {
        title: 'تنقل هادئ عبر ٣ أقسام رئيسية',
        description:
          'تم تبسيط المنصة في ٣ تبويبات واضحة: ١. حصتي الآن (جلسة معلمك الشخصي)، ٢. الكيبورد السريع، و ٣. تقدمي والامتحانات الشاملة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-hero-card"]',
      popover: {
        title: 'بطاقة حصتك الشخصية الآن',
        description:
          'زر واحد واضح لبدء أو مواصلة خطوتك التالية مع معلمك الشخصي، مع وصول فوري للمكالمة الصوتية الحية ومهمات المحادثة الواقعية.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-mood-checkin"]',
      popover: {
        title: 'مقياس طاقتك اليومي',
        description:
          'اختر حالتك اليوم (نشيط 💪، عادي 🙂، تعبان 😴) ليكيّف المعلم الذكي إيقاع الحصة وتوصياته وفق تركيزك الفعلي.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-teacher-roadmap"]',
      popover: {
        title: 'مسار الدرس المتسلسل (٤ مراحل)',
        description:
          'كل درس يتدرج بالترتيب: ١. حزمة الفيديوهات التفاعلية ← ٢. ملف الدراسة والـ PDF ← ٣. مناقشة ومكالمة حية مع المعلم ← ٤. تقييم الدرس.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-ai-brain"]',
      popover: {
        title: 'العقل المفكر الموحّد AI',
        description:
          'موجّه ذكي واحد يضبط جدولك ويراجع أخطاءك المتكررة ويقترح تدريبات مخصصة بناءً على مستواك واهتماماتك.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="header-tour-launcher"]',
      popover: {
        title: 'أعد الجولة في أي وقت',
        description:
          'يمكنك إعادة تشغيل هذه الجولة الإرشادية في أي وقت بضغطة واحدة من هنا.',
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
        'فصل دراسي هادئ من ٤ مراحل متسلسلة: ١. حزمة الفيديوهات التفاعلية ← ٢. ملف الدراسة والـ PDF ← ٣. المناقشة والمكالمة الحية ← ٤. تقييم الدرس.',
      side: 'bottom',
      align: 'center',
    },
  };

  let stepSpecific: DriveStep[];
  switch (lessonStep) {
    case 1:
    default:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step1-video"]',
          popover: {
            title: 'حزمة الفيديوهات التفاعلية',
            description:
              'شاهد الشرح التأسيسي بالعربية ثم الحوار الأصلي للمتحدثين، مع التبديل السريع بين مقاطع الحزمة.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step1-edpuzzle"]',
          popover: {
            title: 'نقاط الفهم التفاعلية (Edpuzzle)',
            description:
              'أجب عن أسئلة الفحص المرتبطة بدقائق الفيديو لتثبيت الفهم وفتح ملف الدراسة التفاعلي والـ PDF.',
            side: 'top',
            align: 'center',
          },
        },
      ];
      break;
    case 2:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step2-workbook"]',
          popover: {
            title: 'ملف الدراسة التفاعلي وتحميل الـ PDF',
            description:
              'حمّل ورقة العمل بصيغة PDF حقيقية وجرّب الاستكشاف التفاعلي للقاعدة (Brilliant) والتراكيب الملوّنة.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step2-fsrs"]',
          popover: {
            title: 'التراكيب الملوّنة والحفظ الفوري في FSRS',
            description:
              'اضغط على أي كلمة في الحوار أو المفردات لسماع نطقها، رؤية التباين العربي، وحفظها في ذاكرتك المتباعدة FSRS.',
            side: 'top',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step2-drills"]',
          popover: {
            title: 'التمارين التفاعلية الأربعة',
            description:
              'بناء الجملة بالسحب والضغط، ملء الفراغ الصوتي، الحوار المتفرع، واسترجاع نهاية الحصة لفتح المرحلة ٣.',
            side: 'top',
            align: 'center',
          },
        },
      ];
      break;
    case 3:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step3-livevoice"]',
          popover: {
            title: 'المكالمة الصوتية الحية مع المعلم',
            description:
              'ابدأ مكالمة صوتية حية بدون ضغط مع ميزة المقاطعة الطبيعية (Barge-In) والتفريغ الفوري باللغتين.',
            side: 'bottom',
            align: 'center',
          },
        },
        {
          element: '[data-tour="lesson-step3-socratic"]',
          popover: {
            title: 'المناقشة السقراطية الإلزامية',
            description:
              'أكمل ٣–٤ تبادلات مركزة مع معلمك حول محتوى الفيديو وملف الدراسة لفتح اختبار تقييم الدرس.',
            side: 'top',
            align: 'center',
          },
        },
      ];
      break;
    case 4:
      stepSpecific = [
        {
          element: '[data-tour="lesson-step4-quiz"]',
          popover: {
            title: 'تقييم الدرس وفتح الخطوة التالية',
            description:
              'ابدأ الاختبار النهائي للدرس بنسبة اجتياز 75%+ لتوثيق الإتقان وفتح الدرس التالي في مسارك.',
            side: 'bottom',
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
        'يتابع هذا الشريط متطلبات المرحلة الحالية وينقلك للمرحلة التالية فور جاهزيتك.',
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
        title: 'الاختبارات والمراجعات الدورية',
        description:
          'اختر اختبار الدرس أو المراجعة الدورية التراكمية وتابع حالة الاجتياز وأعلى نسبة إتقان حققتها.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="quiz-step-pills"]',
      popover: {
        title: 'الأسئلة بنظام القفل المتسلسل',
        description:
          'تتقدم سؤالاً بسؤال بتركيز كامل دون القفز العشوائي حتى تتأكد من فهم كل فكرة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="quiz-question-card"]',
      popover: {
        title: 'السؤال بالإنجليزية والتلميح الاختياري',
        description:
          'اقرأ السؤال بالإنجليزية مباشرة، واستعن عند الحاجة بزر قراءة السؤال أو التلميح أو الشرح العربي.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="quiz-footer-nav"]',
      popover: {
        title: 'اعتماد الإجابة والمتابعة',
        description:
          'تحقق من إجابتك ثم انتقل للسؤال التالي أو أنهِ التقييم لعرض النتيجة وتحديث تقدمك.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getTypingLabSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="typing-workspace-root"]',
      popover: {
        title: 'معمل الكيبورد السريع (١٢ درساً متدرجاً)',
        description:
          'رحلة متدرجة تبدأ من حرفين في كل خطوة (F & J ثم صف الارتكاز) وتصل بك للكتابة السريعة باللمس مع أوضاع التوقيت ١٥/٣٠/٦٠ ثانية.',
        side: 'bottom',
        align: 'center',
      },
    },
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
          'اكتب الجمل والكلمات الإنجليزية المعروضة هنا مباشرة مع قياس سرعتك (WPM) ودقتك ونبض الحرف المطلوب.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="typing-keyboard"]',
      popover: {
        title: 'لوحة المفاتيح الإرشادية',
        description:
          'يرشدك التظليل التفاعلي للحرف التالي والإصبع المخصص له (بما في ذلك Left/Right Shift) لتثبيت الذاكرة الحركية.',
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
        title: 'تبويبات الفيديو والكتب المفتوحة PDF',
        description:
          'بدّل هنا بين استوديو الفيديو التفاعلي ومكتبة الكتب والملفات المجانية (VOA و ELLLO و LibreTexts و British Council).',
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
