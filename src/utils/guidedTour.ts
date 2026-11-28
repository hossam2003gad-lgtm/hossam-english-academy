import { driver, type DriveStep, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';

export type GuidedTourScope =
  | 'app_onboarding'
  | 'lesson_workspace'
  | 'quiz_engine'
  | 'typing_lab'
  | 'media_studio'
  | 'challenges_tab'
  | 'books_tab'
  | 'work_english'
  | 'setup_placement'
  | 'ai_observer'
  | 'profile_hub'
  | 'teacher_portal';

export const GUIDED_TOUR_STORAGE_KEY = 'english-interview-coach:guided-tours:v2';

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
        title: 'ملخص مستواك والوضع النهاري والليلي',
        description:
          'يعرض مستواك الحالي وخطوتك في المسار مع زر تبديل هادئ بين الوضع النهاري والداكن.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="header-nav-tabs"]',
      popover: {
        title: '٣ أقسام رئيسية فقط بدون زحام',
        description:
          'المنصة مبسطة في ٣ أقسام واضحة: ١. حصتي الآن (درسك الفردي)، ٢. الكيبورد السريع، و ٣. تقدمي والامتحانات الشاملة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-hero-card"]',
      popover: {
        title: 'بطاقة جلستك الآن',
        description:
          'ابدأ خطوتك التالية أو ادخل المكالمة الصوتية الحية مع معلمك بضغطة واحدة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-teacher-roadmap"]',
      popover: {
        title: 'مسار الدرس المتسلسل (٤ مراحل)',
        description:
          'كل درس يتدرج بالترتيب: ١. حزمة الفيديوهات التفاعلية ← ٢. ملف الدراسة والـ PDF ← ٣. المناقشة والمكالمة الحية ← ٤. تقييم الدرس.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-ai-brain"]',
      popover: {
        title: 'العقل المفكر الموحّد AI',
        description:
          'موجّه ذكي واحد يضبط جدولك ويراجع أخطاءك المتكررة ويقترح تدريبات مخصصة بناءً على مستواك.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="header-tour-launcher"]',
      popover: {
        title: 'أعد الجولة الإرشادية في أي وقت',
        description:
          'يمكنك إعادة تشغيل هذا الشرح التفاعلي للموقع في أي وقت بضغطة واحدة من هنا.',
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
        title: 'تدريب الكيبورد السريع (١٢ درساً متدرجاً)',
        description:
          'تبدأ من حرفين في كل خطوة (F و J ثم صف الارتكاز) وتصل للكتابة السريعة باللمس مع اختبارات التوقيت ١٥ و٣٠ و٦٠ ثانية.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="typing-hands-visual"]',
      popover: {
        title: 'صورة الأصابع المتحركة ومكان كل إصبع',
        description:
          'يوضح الرسم المتحرك هنا أي إصبع تستخدمه الآن ومكانه الأساسي، مع لون موحّد يربط كل إصبع بأزراره على لوحة المفاتيح.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="typing-arena"]',
      popover: {
        title: 'سطر التمرين والسرعة المباشرة',
        description:
          'اكتب الأحرف والكلمات المعروضة مباشرة لتسجيل سرعتك WPM ودقتك لحظة بلحظة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="typing-keyboard"]',
      popover: {
        title: 'لوحة المفاتيح الملوّنة لكل إصبع',
        description:
          'كل عمود أزرار يحمل لون إصبعه الخاص ويضيء المفتاح المطلوب ومفتاح Shift المقابل عند الحاجة.',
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

function getChallengesTabSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="studio-library-tabs"]',
      popover: {
        title: 'تبويب التحديات التفاعلية اليومية',
        description:
          'من هنا تنتقل بسهولة بين استوديو الفيديو، التحديات التفاعلية، ومكتبة الكتب المجانية.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="studio-challenges"]',
      popover: {
        title: 'تحدٍ واحد في كل مرة بدون زحام',
        description:
          'تعرض التحديات سؤالاً واحداً مركّزاً يناسب مستواك وهدفك، وترسل نتائجك للمراقب الذكي لتطوير خطتك.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="challenges-card"]',
      popover: {
        title: 'أجب واحصل على التلميح والشرح الفوري',
        description:
          'اختر الإجابة الصحيحة لكسب نقاط XP ومعرفة السبب بالعربية، ثم انتقل للتحدي التالي بزر التالي أو Enter.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="challenges-platforms"]',
      popover: {
        title: 'أقوى منصات التحديات العالمية المجانية',
        description:
          'منصات عالمية موثوقة ومرتّبة حسب خطتك ومستواك لتدريب إضافي ممتع خارج المنصة.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getBooksTabSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="studio-library-tabs"]',
      popover: {
        title: 'مكتبة الكتب والملفات المفتوحة المجانية',
        description:
          'مجموعة مختارة من الكتب والأدلة المجانية من VOA و ELLLO و British Council و LibreTexts.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="studio-books"]',
      popover: {
        title: 'تصفية الكتب حسب مستواك وخطتك',
        description:
          'اختر مستواك من الصفر A0 إلى B1 أو فعّل فلتر خطتي لعرض الكتب الأنسب لهدفك فقط.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="studio-books-grid"]',
      popover: {
        title: 'قراءة وتحميل PDF وتسجيل الإنجاز',
        description:
          'افتح أي كتاب أو ملف PDF واضغط تمت القراءة ليحسبه المراقب الذكي ضمن تقدمك.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getWorkEnglishSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="work-hero"]',
      popover: {
        title: 'إنجليزية العمل والنسب المئوية (%)',
        description:
          'قسم مخصص لمصطلحات التداول والذكاء الاصطناعي والبرمجة والشبكات بالتوازي مع تأسيسك من الصفر.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="work-pct-reader"]',
      popover: {
        title: 'قارئ النسب المئوية والأرقام الفوري',
        description:
          'أدخل أي نسبة مئوية أو رقم عشري لتسمع نطقها الصحيح وتقرأها داخل أمثلة عملية من مجال شغلك.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="work-terms-grid"]',
      popover: {
        title: 'بطاقات المصطلحات والتدريب الصوتي',
        description:
          'تصفّح مصطلحات كل تخصص مع النطق العربي وتنبيهات الأخطاء الشائعة وجرّب المايك أو الحفظ.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="work-practice-actions"]',
      popover: {
        title: 'اختبارات الشغل والتدريب الذكي',
        description:
          'اختبر نفسك في قراءة النسب والمصطلحات أو ابدأ جلسة تدريب مخصصة مع المعلم الذكي AI.',
        side: 'bottom',
        align: 'center',
      },
    },
  ];
}

function getSetupPlacementSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="placement-test-header"]',
      popover: {
        title: 'اختبار تحديد البداية الذكي',
        description:
          '٨ أسئلة متدرجة من الحروف الأساسية A0 إلى الطلاقة B2 لتحديد مستواك الحقيقي بدقة وإعادة ترتيب خطتك.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="placement-test-question"]',
      popover: {
        title: 'سؤال واحد في كل شاشة بدون توتر',
        description:
          'إن لم تعرف الإجابة لا تخمّن؛ اختر «لا أعرف / ابدأ من الصفر» لنضبط نقطة انطلاقك الصحيحة بدقة.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="placement-test-nav"]',
      popover: {
        title: 'حفظ النتيجة وإعادة ترتيب الخطة',
        description:
          'عند انتهاء الأسئلة سيُحدّث النظام مستواك ويعيد ترتيب مهامك ومصادرك تلقائياً لتبدأ من المكان الصحيح.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getAiObserverSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="today-ai-observer"]',
      popover: {
        title: 'المراقب الذكي لكل نشاطك في الموقع',
        description:
          'يتابع هذا المراقب الفيديوهات التي شاهدتها ودقائق الدراسة والتحديات ودرجات الاختبارات تلقائياً.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-ai-observer-highlights"]',
      popover: {
        title: 'تشخيص التقدم ونقاط التركيز',
        description:
          'يعرض لك ملخصاً واضحاً لما أنجزته وأي مهارة تحتاج إلى تقوية في الجلسة القادمة.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-ai-observer-evolve"]',
      popover: {
        title: 'إعادة ترتيب وتطوير خطتك بذكاء',
        description:
          'اضغط هنا ليقوم المراقب بإعادة ترتيب مهامك القادمة وترقية مستواك ومصادرك حسب تقدمك الفعلي.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="today-ai-brain"]',
      popover: {
        title: 'تعديل الجلسة بطلب مباشر بالعربية',
        description:
          'اكتب أي طلب مثل تخفيف حمل اليوم أو التركيز على النطق وسيرتب المعلم جلستك فوراً.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getProfileHubSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="profile-summary-metrics"]',
      popover: {
        title: 'ملخص وقتك الفعلي وإنجازاتك',
        description:
          'يعرض ساعات المذاكرة الحقيقية، الدروس المتقنة، الكتب والفيديوهات، وأسرع نتيجة لك في الكيبورد.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="profile-weekly-report"]',
      popover: {
        title: 'تقرير النمو الأسبوعي ودرع المواظبة',
        description:
          'يوضح ما تحسنت فيه وأولوياتك القادمة مع درع Streak Freeze الذي يحمي سلسلتك عند الانشغال.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="profile-fsrs-queue"]',
      popover: {
        title: 'مراجعات الذاكرة المتباعدة FSRS',
        description:
          'راجع الكلمات التي حفظتها من الدروس قبل نسيانها أو صدّرها كملف Anki CSV بضغطة واحدة.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="profile-assessments-hub"]',
      popover: {
        title: 'نقاط التحقق وامتحانات المستويات الشاملة',
        description:
          'تابع سُلّم الطلاقة نحو C1 وخض نقاط التحقق التراكمية وامتحانات Capstone لنيل الشهادات.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="profile-workbooks-archive"]',
      popover: {
        title: 'أرشيف ملفات PDF والكتب المجانية',
        description:
          'حمّل أوراق عمل الـ ١٢ درساً ودليل الموقع PDF وتصفح مكتبة الكتب المفتوحة.',
        side: 'top',
        align: 'center',
      },
    },
  ];
}

function getTeacherPortalSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="teacher-portal-overview"]',
      popover: {
        title: 'لوحة متابعة المعلم المشرف',
        description:
          'تعرض نسبة الإنجاز الحقيقية، المستوى المحدّد للطالب حسام، دقائق المذاكرة الفعلية، والفيديوهات والاختبارات المنجزة.',
        side: 'bottom',
        align: 'center',
      },
    },
    {
      element: '[data-tour="teacher-portal-inspector"]',
      popover: {
        title: 'تدقيق الفيديوهات والاختبارات والنشاط',
        description:
          'افحص نسبة مشاهدة كل فيديو وسرعة التشغيل، ودرجات الاختبارات والنطق والكيبورد، والجدول الزمني المباشر للنشاط.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="teacher-portal-directive"]',
      popover: {
        title: 'إرسال توجيه وتعديل خطة حسام',
        description:
          'اكتب ملاحظتك واختر الدرس ذو الأولوية والمهارة المستهدفة لتحديث خطة حسام وإظهار التكليف مباشرة في صفحته الرئيسية.',
        side: 'top',
        align: 'center',
      },
    },
    {
      element: '[data-tour="teacher-portal-reports"]',
      popover: {
        title: 'تحديث البيانات ونسخ التقارير',
        description:
          'حدّث سجل الطالب فوراً، وانسخ ملخص واتساب الجاهز، أو حمّل تقرير PDF للمعلم بضغطة واحدة.',
        side: 'bottom',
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
    case 'challenges_tab':
      return getChallengesTabSteps();
    case 'books_tab':
      return getBooksTabSteps();
    case 'work_english':
      return getWorkEnglishSteps();
    case 'setup_placement':
      return getSetupPlacementSteps();
    case 'ai_observer':
      return getAiObserverSteps();
    case 'profile_hub':
      return getProfileHubSteps();
    case 'teacher_portal':
      return getTeacherPortalSteps();
  }
}

export function isGuidedTourActive(): boolean {
  return Boolean(activeDriver);
}

export function dismissActiveGuidedTour(): void {
  if (!activeDriver) return;
  try {
    activeDriver.destroy();
  } catch {
    // Ignore cleanup errors when dismissing an active tour
  }
  activeDriver = null;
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
    doneBtnText:'تم فهمت',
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

export function startChallengesGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('challenges_tab', getGuidedTourSteps('challenges_tab'), options);
}

export function startBooksGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('books_tab', getGuidedTourSteps('books_tab'), options);
}

export function startWorkEnglishGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('work_english', getGuidedTourSteps('work_english'), options);
}

export function startSetupPlacementGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('setup_placement', getGuidedTourSteps('setup_placement'), options);
}

export function startAiObserverGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('ai_observer', getGuidedTourSteps('ai_observer'), options);
}

export function startProfileGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('profile_hub', getGuidedTourSteps('profile_hub'), options);
}

export function startTeacherPortalGuidedTour(options?: { onComplete?: () => void }): void {
  launchScopedTour('teacher_portal', getGuidedTourSteps('teacher_portal'), options);
}
