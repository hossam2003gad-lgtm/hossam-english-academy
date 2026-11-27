export interface LessonPedagogicalGuide {
  whyItMattersAr: string;
  simpleBreakdownAr: string[];
  pronunciationSecretAr: string;
}

export const LESSON_PEDAGOGICAL_GUIDES: Record<string, LessonPedagogicalGuide> = {
  'lesson-1-alphabet-greetings': {
    whyItMattersAr:
      'هذه أول لبنة حقيقية: التمييز بين اسم الحرف وصوته يمنع أخطاء القراءة لاحقاً، والتحية السليمة بـ My name is تعطي انطباعاً واثقاً من أول ثانيتين.',
    simpleBreakdownAr: [
      '١. ٢٦ حرفاً = ٥ متحركة (A, E, I, O, U) + ٢١ ساكناً — الحرف المتحرك هو الذي يفتح أو يمد الكلمة.',
      '٢. تحية طبيعية قصيرة: Hello / Good morning ثم عرّف اسمك: My name is Hossam.',
      '٣. قاعدة ذهبية: الإنجليزية لا تقبل جملة اسمية بلا فعل — ضع is دائماً (My name is، وليس My name).',
    ],
    pronunciationSecretAr:
      'أخرج هواءً خفيفاً من بين الأسنان في H مثل (هـ) هادئة، وامدد صوت ay في Name لتُسمع نيم بوضوح بدون شدّة.',
  },
  'lesson-2-numbers-polite': {
    whyItMattersAr:
      'الأرقام واللطف هي أساس التعامل اليومي وقراءة النسب المئوية في شغلك لاحقاً؛ نطق teen بشكل مختلف عن ty يمنع التباس 15 و 50 في الأرقام والنسب.',
    simpleBreakdownAr: [
      '١. ١٣–١٩ تنتهي بـ TEEN (الضغط على آخر الكلمة: fif-TEEN)، والعشرات بـ TY (الضغط في البداية: FIF-ty).',
      '٢. Excuse me لطلب الانتباه بأدب قبل السؤال، بينما Sorry للاعتذار بعد موقف.',
      '٣. أضف كلمة Please في بداية أو نهاية أي طلب ليبدو راقياً ومريحاً للأذن.',
    ],
    pronunciationSecretAr:
      'في Thank you و Three أخرج طرف اللسان بلطف ليلامس الأسنان العليا لتنطق (ث) صحيحة لا (س).',
  },
  'lesson-3-pronouns-to-be': {
    whyItMattersAr:
      '٩٠٪ من أخطاء المبتدئين العرب تأتي من ترجمة "أنا سعيد" إلى I happy بحذف الفعل؛ إتقان am / is / are يحل هذه المشكلة إلى الأبد.',
    simpleBreakdownAr: [
      '١. I تأخذ am دائماً (I’m)، و المفرد (He / She / It) يأخذ is، و الجمع و You يأخذان are.',
      '٢. في النفي نضع not مباشرة بعد am / is / are: I’m not / He isn’t / We aren’t.',
      '٣. في السؤال البسيط نعكس أول كلمتين فقط: You are ready ← Are you ready?',
    ],
    pronunciationSecretAr:
      'في الكلام السريع نختصر I am إلى I’m (آيم) و He is إلى He’s (هيز) ليكون نطقك طبيعياً وسلساً.',
  },
  'lesson-4-articles-objects': {
    whyItMattersAr:
      'لا يُترك الاسم المفرد المعدود في الإنجليزية بلا أداة؛ إتقان قاعدة الصوت في a و an يزيل فوراً أحد أكثر الأخطاء وضوحاً في الكتابة والمحادثة.',
    simpleBreakdownAr: [
      '١. a قبل الصوت الساكن (a pen, a university)، و an قبل الصوت المتحرك (an apple, an hour).',
      '٢. العبرة بالصوت الذي تسمعه لا شكل الحرف المكتوب (h في hour صامت ← an hour).',
      '٣. the للمحدد المعروف للطرفين (the phone on the desk)، ومع الجمع نكتفي بـ s ولا نضع a/an.',
    ],
    pronunciationSecretAr:
      'تُلفظ the عادةً (ذا) قبل السواكن، وتتحول إلى (ذي) قبل الصوت المتحرك لتسهيل الربط مثل the apple (ذي آپل).',
  },
  'lesson-5-present-questions': {
    whyItMattersAr:
      'أكبر نقلة في مستوى A1 هي التفريق الفوري بين سؤال الفعل (Do you work?) وسؤال الصفة/المكان (Are you ready?).',
    simpleBreakdownAr: [
      '١. المضارع البسيط يصف الروتين والحقائق؛ أضف s مع he / she / it في الإثبات فقط.',
      '٢. إذا كان في السؤال فعل حركة نستخدم Do / Does ويعود الفعل لأصله (Does he work?).',
      '٣. إذا لا يوجد فعل حركة (صفة أو وظيفة أو مكان) نستخدم Am / Is / Are.',
    ],
    pronunciationSecretAr:
      'تُنطق Does مثل (دَز) بـ z خفيفة، وفي الحديث السريع تندمج Do you معاً لتقترب من (دُيو).',
  },
  'lesson-6-prepositions-rescue': {
    whyItMattersAr:
      'ترجمة حروف الجر حرفياً من العربية ("جيد في = good in") خطأ شائع؛ حفظها كقوالب جاهزة يرفع دقة كلامك بسرعة.',
    simpleBreakdownAr: [
      '١. هرم الزمن: AT للساعة (at 9)، و ON لليوم والتاريخ (on Monday)، و IN للشهر وفترة اليوم (in the morning).',
      '٢. المدة مقابل نقطة البداية: for للمدة المحسوبة (for 2 years) و since لبداية التاريخ (since 2024).',
      '٣. تركيبات تحفظ كما هي: good at (ماهر في)، interested in (مهتم بـ)، on time (في الموعد).',
    ],
    pronunciationSecretAr:
      'حروف الجر القصيرة مثل at و in و for تُنطق خفيفة غير مشددة داخل الجملة بينما يرتفع الصوت على الكلمة الأهم بعدها.',
  },
  'lesson-7-listening-family-city': {
    whyItMattersAr:
      'وصف بيتك ومدينتك بطريقة طبيعية يعوّد عقلك على التفكير بالإنجليزية بدل ترجمة "يوجد في مدينتي" إلى have الخاطئة.',
    simpleBreakdownAr: [
      '١. لوجود شيء واحد: There is + مفرد، وللجمع: There are + جمع.',
      '٢. في الاستماع التقط أولاً: الفاعل + الفعل + الكلمة المفتاحية، ولا تتوقف عند كلمة فاتتك.',
      '٣. لا تقل My city have أبداً — استبدلها فوراً بـ My city has أو There are ... in my city.',
    ],
    pronunciationSecretAr:
      'كثيراً ما تختصر There are في الكلام الطبيعي إلى (ذيرار) موصولة بسلاسة دون فصل قاسٍ.',
  },
  'lesson-8-past-simple': {
    whyItMattersAr:
      'القدرة على حكي ما فعلته أمس في العمل أو الدراسة تجعلك تروي قصصاً وتجارب حقيقية بدون تردد.',
    simpleBreakdownAr: [
      '١. الإثبات فقط يأخذ التصريف الثاني: watched (منتظم) أو went / saw / had (شاذ).',
      '٢. النفي والسؤال يستخدمان didn’t / Did ويُسحَب الزمن من الفعل فيعود للمصدر (didn’t go).',
      '٣. اربط الأحداث زمنياً بـ Yesterday و First و Then لتبدو القصة متماسكة.',
    ],
    pronunciationSecretAr:
      'انتبه لنهاية -ed: بعد صوت t/d تُنطق (إد) مثل decided، وبعد p/k/s تُنطق (ت) خفيفة مثل practiced.',
  },
  'lesson-9-daily-errands': {
    whyItMattersAr:
      'أسلوب الطلب اللطيف يحوّل لغتك من جمل جافة ومباشرة إلى تواصل إنساني مريح في أي مقهى أو متجر أو اجتماع.',
    simpleBreakdownAr: [
      '١. استبدل Give me بـ Could I have ..., please? أو I’d like ....',
      '٢. للسؤال عن السعر: How much is it? — ولطلب المقاس: Do you have this in medium?',
      '٣. السؤال المهذب الطويل (Could you tell me where ... is?) يضع is في آخر الجملة!',
    ],
    pronunciationSecretAr:
      'اجعل نبرة السؤال المهذب ترفع الصوت قليلاً في النهاية على كلمة please ليشعر المستمع باللطف.',
  },
  'lesson-10-future-plans': {
    whyItMattersAr:
      'التمييز بين الخطة المرتب لها مسبقاً والقرار السريع الآن يضبط خططك الأسبوعية وتوقعاتك في الشغل بوضوح.',
    simpleBreakdownAr: [
      '١. am/is/are going to = خطة قررتها قبل لحظة الكلام (I am going to travel).',
      '٢. will = قرار لحظي الآن، أو وعد، أو توقع عام (I will send it right now).',
      '٣. قاعدة صارمة: ممنوع تماماً وضع will و going to معاً في نفس الفعل.',
    ],
    pronunciationSecretAr:
      'في المحادثة السريعة تُسمع going to غالباً بصيغة (گانا) ولكن اكتبها كاملة going to دائماً.',
  },
  'lesson-11-opinions-connectors': {
    whyItMattersAr:
      'الانتقال إلى B1 يعني ربط جملتين بفكرة ذكية (سبب/نتيجة/تناقض) بدل تكرار and في كل جملة.',
    simpleBreakdownAr: [
      '١. للرأي الشخصي: In my opinion, ... أو Actually, I think ....',
      '٢. للسبب والنتيجة: because (لأن) و so / therefore (لذلك).',
      '٣. للتناقض: اختر أداة واحدة فقط — إما Although في البداية أو however/but في الوسط، ولا تجمعهما!',
    ],
    pronunciationSecretAr:
      'توقف وقفة قصيرة جداً (نصف ثانية) بعد In my opinion و However لترتيب إيقاع جملتك وإبراز ثقتك.',
  },
  'lesson-12-present-perfect-fluency': {
    whyItMattersAr:
      'هذا زمن الإنجازات والخبرات: كيف تحكي عمّا تعلمته وحققته حتى الآن وتربطه بخطوتك التالية بطلاقة B1.',
    simpleBreakdownAr: [
      '١. صيغة المضارع التام: have/has + التصريف الثالث V3 (I have learned / She has made).',
      '٢. نستخدمه لتجربة دون وقت ماضٍ محدد، أو مع already / yet / recently / since / for.',
      '٣. بمجرد ذكر yesterday أو last week ننتقل فوراً إلى الماضي البسيط (I watched yesterday).',
    ],
    pronunciationSecretAr:
      'اختصر I have إلى I’ve (آيڤ) لتندمج بسلاسة مع التصريف الثالث مثل I’ve made great progress.',
  },
};
