import type {
  AiProviderId,
  AiProviderInfo,
  AiTutorMode,
  AiTutorSettings,
} from '@/types/coach';

/**
 * Verified free LLM API directories & providers curated from GitHub's
 * `mnfst/awesome-free-llm-apis` and `open-free-llm-api/awesome-freellm-apis`.
 * Default `'auto'` mode uses a resilient server-side free cascade across
 * Kilo Code (200 req/hr), OVHcloud (Qwen3.8-27B / Llama-3.3-70B), and LLM7 (Codestral)
 * before gracefully falling back to the built-in offline coach.
 */

export interface GitHubFreeApiRepo {
  id: string;
  name: string;
  url: string;
  summaryAr: string;
}

export const GITHUB_FREE_LLM_REPOS: GitHubFreeApiRepo[] = [
  {
    id: 'mnfst-awesome-free-llm-apis',
    name: 'mnfst/awesome-free-llm-apis',
    url: 'https://github.com/mnfst/awesome-free-llm-apis',
    summaryAr:
      'الدليل الأشهر على GitHub للموديلات المجانية مع الحدود الفعلية، يدعم مفاتيح مجانية بدون بطاقة بنكية ونقاط وصول مجهولة مجانية.',
  },
  {
    id: 'open-free-llm-api',
    name: 'open-free-llm-api/awesome-freellm-apis',
    url: 'https://github.com/open-free-llm-api/awesome-freellm-apis',
    summaryAr:
      'قائمة محدثة بروابط استخراج مفاتيح API المجانية للمطورين والمتعلمين (Groq, Gemini, OpenRouter, OVHcloud, Kilo, Runcrate).',
  },
];

export const AI_PROVIDERS: AiProviderInfo[] = [
  {
    id: 'auto',
    nameAr: 'الموجه الذكي المجاني (Auto Free Router — موصى به)',
    nameEn: 'Auto Free Router',
    badgeAr: 'تبديل تلقائي ذكي · مجاني 100%',
    descriptionAr:
      'يجرّب تلقائياً أسرع موديل مجاني متاح (Kilo Code 200 req/hr ← OVHcloud Qwen3.8 ← LLM7 Codestral) لتجنب توقف 429 أو الردود الفارغة، بدون الحاجة لأي مفتاح.',
    requiresKey: false,
    supportsBrowserCors: false,
    baseUrl: '/api/chat',
    chatEndpoint: '/api/chat',
    defaultModel: 'kilo-auto/free',
    availableModels: [
      {
        id: 'kilo-auto/free',
        labelAr: 'توجيه تلقائي ذكي عبر أسرع نموذج مجاني متاح',
        contextWindow: '128K+',
        notesAr: 'الأكثر استقراراً — ينتقل تلقائياً بين Kilo وOVHcloud وLLM7 عند الضغط.',
      },
    ],
    rateLimitAr: 'حتى 200 طلب/ساعة مجاناً بدون مفتاح عبر التوجيه المتعدد',
    docsUrl: 'https://github.com/mnfst/awesome-free-llm-apis',
    signupNoteAr: 'يعمل فوراً وبشكل تلقائي بدون أي إعداد أو مفتاح.',
  },
  {
    id: 'kilo',
    nameAr: 'Kilo Code Gateway (مجاني 200 طلب/ساعة)',
    nameEn: 'Kilo Code Gateway',
    badgeAr: 'مجاني عبر البروكسي · بدون مفتاح',
    descriptionAr:
      'بوابة ذكاء اصطناعي مجانية تتيح التوجيه التلقائي للموديلات المجانية (kilo-auto/free و openrouter/free) حتى ٢٠٠ طلب في الساعة بدون بطاقة بنكية.',
    requiresKey: false,
    supportsBrowserCors: false,
    baseUrl: 'https://api.kilo.ai/api/gateway',
    chatEndpoint: 'https://api.kilo.ai/api/gateway/chat/completions',
    defaultModel: 'kilo-auto/free',
    availableModels: [
      {
        id: 'kilo-auto/free',
        labelAr: 'Kilo Auto Free Router (يختار أسرع موديل مجاني متاح)',
        contextWindow: '128K+',
      },
      {
        id: 'openrouter/free',
        labelAr: 'OpenRouter Free Pool (عبر Kilo)',
        contextWindow: 'Varies',
      },
    ],
    rateLimitAr: 'حتى 200 طلب/ساعة مجاناً عبر /api/chat',
    getKeyUrl: 'https://app.kilo.ai/profile',
    docsUrl: 'https://app.kilo.ai/profile',
    signupNoteAr: 'يعمل مجاناً عبر الخادم الوسيط /api/chat دون الحاجة لبطاقة بنكية.',
  },
  {
    id: 'ovhcloud',
    nameAr: 'OVHcloud AI (مجاني مباشر CORS)',
    nameEn: 'OVHcloud AI Endpoints',
    badgeAr: 'يعمل مباشرة · بدون API Key',
    descriptionAr:
      'نقطة وصول أوروبية مجانية مفتوحة بدون تسجيل، وتدعم الاتصال المباشر من المتصفح (CORS *). ممتازة لـ Qwen 3.8 و Llama 3.3 عند عدم وجود ضغط.',
    requiresKey: false,
    supportsBrowserCors: true,
    baseUrl: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
    chatEndpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',
    defaultModel: 'Qwen3.8-27B',
    availableModels: [
      {
        id: 'Qwen3.8-27B',
        labelAr: 'Qwen 3.8 27B (ممتاز للشرح المزدوج عربي/إنجليزي)',
        contextWindow: '262K',
        notesAr: 'أسرع نموذج متاح حالياً على OVHcloud بدون خطأ 404',
      },
      {
        id: 'Meta-Llama-3_3-70B-Instruct',
        labelAr: 'Llama 3.3 70B Instruct (دقيق جداً في القواعد)',
        contextWindow: '128K',
      },
      {
        id: 'Qwen3.5-397B-A17B',
        labelAr: 'Qwen 3.5 397B (دقة لغوية عالية جداً)',
        contextWindow: '262K',
      },
    ],
    rateLimitAr: 'طلبان في الدقيقة لكل IP مجاناً بدون مفتاح (2 RPM anonymous)',
    docsUrl: 'https://www.ovhcloud.com/en/public-cloud/ai-endpoints/catalog/',
    signupNoteAr: 'لا يتطلب حساباً — وإذا بلغ 2 RPM ينتقل الموجه الذكي تلقائياً إلى Kilo/LLM7.',
  },
  {
    id: 'llm7',
    nameAr: 'LLM7.io (بوابة مجانية سريعة)',
    nameEn: 'LLM7.io',
    badgeAr: 'مجاني · بدون مفتاح',
    descriptionAr:
      'بوابة مجانية سريعة توفر موديل codestral-latest للردود المباشرة عبر بروكسي الموقع.',
    requiresKey: false,
    supportsBrowserCors: false,
    baseUrl: 'https://api.llm7.io/v1',
    chatEndpoint: 'https://api.llm7.io/v1/chat/completions',
    defaultModel: 'codestral-latest',
    availableModels: [
      {
        id: 'codestral-latest',
        labelAr: 'Codestral Latest (ردود سريعة ومباشرة)',
        contextWindow: '32K',
      },
      {
        id: 'gpt-oss:20b',
        labelAr: 'GPT-OSS 20B',
        contextWindow: '128K',
      },
    ],
    rateLimitAr: 'حدود مجانية مفتوحة متغيرة حسب الضغط',
    getKeyUrl: 'https://token.llm7.io',
    docsUrl: 'https://token.llm7.io',
    signupNoteAr: 'يعمل مجاناً عبر /api/chat دون الحاجة لحساب.',
  },
  {
    id: 'groq',
    nameAr: 'Groq (أسرع أداء — مفتاح مجاني بدون بطاقة)',
    nameEn: 'Groq',
    badgeAr: 'مفتاح مجاني · سرعة LPU خارقة',
    descriptionAr:
      'أفضل تجربة محادثة فورية مع حسام: ٣٠ طلب بالدقيقة و١٠٠٠ طلب يومياً مجاناً بدون بطاقة ائتمان، وبلا انتظار.',
    requiresKey: true,
    supportsBrowserCors: true,
    baseUrl: 'https://api.groq.com/openai/v1',
    chatEndpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    availableModels: [
      {
        id: 'llama-3.3-70b-versatile',
        labelAr: 'Llama 3.3 70B Versatile (الأفضل للمعلم العربي/الإنجليزي)',
        contextWindow: '128K',
      },
      {
        id: 'openai/gpt-oss-120b',
        labelAr: 'GPT-OSS 120B (دقة عالية جداً)',
        contextWindow: '131K',
      },
      {
        id: 'openai/gpt-oss-20b',
        labelAr: 'GPT-OSS 20B (أخف وأسرع)',
        contextWindow: '131K',
      },
    ],
    rateLimitAr: '30 طلب/دقيقة · 1,000 طلب/يوم مجاناً بدون بطاقة',
    getKeyUrl: 'https://console.groq.com/keys',
    docsUrl: 'https://console.groq.com/keys',
    signupNoteAr: 'احصل على مفتاح مجاني في 20 ثانية من console.groq.com/keys بدون بطاقة.',
  },
  {
    id: 'gemini',
    nameAr: 'Google Gemini (مفتاح AI Studio مجاني)',
    nameEn: 'Google Gemini',
    badgeAr: 'مفتاح مجاني · دقة عالية بالعربي',
    descriptionAr:
      'موديلات Gemini من Google عبر واجهة OpenAI المتوافقة، ممتازة جداً في الشرح المزدوج عربي/إنجليزي لحسام.',
    requiresKey: true,
    supportsBrowserCors: true,
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    chatEndpoint:
      'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    defaultModel: 'gemini-2.5-flash',
    availableModels: [
      {
        id: 'gemini-2.5-flash',
        labelAr: 'Gemini 2.5 Flash (سريع ومجاني في AI Studio)',
        contextWindow: '1M',
      },
      {
        id: 'gemini-2.5-flash-lite',
        labelAr: 'Gemini 2.5 Flash-Lite (حد مجاني أكبر)',
        contextWindow: '1M',
      },
    ],
    rateLimitAr: 'حصة مجانية يومية في Google AI Studio بدون بطاقة',
    getKeyUrl: 'https://aistudio.google.com/app/apikey',
    docsUrl: 'https://aistudio.google.com/app/apikey',
    signupNoteAr: 'احصل على مفتاح AI Studio مجاناً بحساب Gmail من aistudio.google.com/app/apikey.',
  },
  {
    id: 'openrouter',
    nameAr: 'OpenRouter (:free موديلات مجانية متعددة)',
    nameEn: 'OpenRouter',
    badgeAr: 'مفتاح مجاني · 17+ موديل :free',
    descriptionAr:
      'منصة تجميع شهيرة توفر أكثر من ١٧ موديلاً مجانياً بلاحقة :free مثل Gemma 4 و Nemotron بمعدل ٥٠ طلب يومياً مجاناً.',
    requiresKey: true,
    supportsBrowserCors: true,
    baseUrl: 'https://openrouter.ai/api/v1',
    chatEndpoint: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'google/gemma-4-26b-a4b-it:free',
    availableModels: [
      {
        id: 'google/gemma-4-26b-a4b-it:free',
        labelAr: 'Gemma 4 26B IT (مجاني — مناسب للتعليم والمحادثة)',
        contextWindow: '262K',
      },
      {
        id: 'google/gemma-4-31b-it:free',
        labelAr: 'Gemma 4 31B IT (مجاني — شرح أدق)',
        contextWindow: '262K',
      },
      {
        id: 'openrouter/free',
        labelAr: 'OpenRouter Auto Free (تبديل تلقائي للمتاح)',
        contextWindow: 'Varies',
      },
    ],
    rateLimitAr: '20 طلب/دقيقة · 50 طلب/يوم على الموديلات المجانية (:free)',
    getKeyUrl: 'https://openrouter.ai/keys',
    docsUrl: 'https://openrouter.ai/keys',
    signupNoteAr: 'سجل مجاناً على openrouter.ai/keys وأنشئ مفتاحاً للاستفادة من موديلات :free.',
  },
  {
    id: 'runcrate',
    nameAr: 'Runcrate (مفتاح مجاني بحساب GitHub)',
    nameEn: 'Runcrate',
    badgeAr: 'تسجيل مجاني عبر GitHub',
    descriptionAr:
      'يوفر رصيداً مجانياً أسبوعياً يتجدد كل اثنين عند التسجيل بحساب GitHub (عمره ٣٠ يوماً فأكثر) بدون بطاقة بنكية.',
    requiresKey: true,
    supportsBrowserCors: true,
    baseUrl: 'https://api.runcrate.ai/v1',
    chatEndpoint: 'https://api.runcrate.ai/v1/chat/completions',
    defaultModel: 'Qwen/Qwen3.8-Flash',
    availableModels: [
      {
        id: 'Qwen/Qwen3.8-Flash',
        labelAr: 'Qwen 3.8 Flash (سريع ومتوازن)',
        contextWindow: '262K',
      },
      {
        id: 'deepseek-ai/DeepSeek-V4.1-Flash',
        labelAr: 'DeepSeek V4.1 Flash',
        contextWindow: '1M',
      },
    ],
    rateLimitAr: 'حصة مجانية أسبوعية (تتجدد كل يوم اثنين لحسابات GitHub)',
    getKeyUrl: 'https://www.runcrate.ai/dashboard/api-keys',
    docsUrl: 'https://www.runcrate.ai/dashboard/api-keys',
    signupNoteAr: 'سجّل الدخول بحساب GitHub في runcrate.ai/dashboard/api-keys دون بطاقة ائتمان.',
  },
  {
    id: 'local',
    nameAr: 'المدرب الذكي المدمج (يعمل بلا إنترنت أو مفتاح)',
    nameEn: 'Built-in Offline English Coach',
    badgeAr: 'يعمل دائماً 100%',
    descriptionAr:
      'محرك تعليمي محلي ذكي مدمج في المتصفح يصحح أخطاء الإنجليزية الشائعة لحسام، يشرح القواعد بالعربية، ويتابع خطة الدروس حتى لو انقطع الإنترنت.',
    requiresKey: false,
    supportsBrowserCors: true,
    baseUrl: 'local://coach',
    chatEndpoint: 'local://coach',
    defaultModel: 'hossam-coach-v2',
    availableModels: [
      {
        id: 'hossam-coach-v2',
        labelAr: 'المدرب المحلي الذكي لحسام (Offline Smart Fallback)',
      },
    ],
    rateLimitAr: 'بلا حدود · استجابة فورية 0ms',
    docsUrl: 'https://github.com/mnfst/awesome-free-llm-apis',
    signupNoteAr: 'يعمل كشبكة أمان تلقائية أو عند اختياره مباشرة.',
    isLocalFallback: true,
  },
];

export const DEFAULT_AI_TUTOR_SETTINGS: AiTutorSettings = {
  providerId: 'auto',
  model: 'kilo-auto/free',
  apiKeys: {},
  autoSpeak: true,
  defaultMode: 'daily_chat',
  preferredReplyLanguage: 'bilingual',
};

export interface AiTutorModeMeta {
  id: AiTutorMode;
  labelAr: string;
  descriptionAr: string;
  placeholderAr: string;
}

export const AI_TUTOR_MODES: AiTutorModeMeta[] = [
  {
    id: 'daily_chat',
    labelAr: 'محادثة يومية',
    descriptionAr: 'دردشة طبيعية بالإنجليزية السهلة مع شروحات عربية ومتابعة لمستوى حسام.',
    placeholderAr: 'اكتب بالإنجليزية (مثلاً: Today I learned 5 new words...) أو اسألني بالعربية...',
  },
  {
    id: 'grammar_fix',
    labelAr: 'صحّح جملتي',
    descriptionAr: 'اكتب أي جملة إنجليزية وسيقوم المعلم بتصحيحها وشرح القاعدة بالعربي.',
    placeholderAr: 'اكتب جملة تريد تصحيحها، مثل: Yesterday I didn\'t went to the market...',
  },
  {
    id: 'lesson_quiz',
    labelAr: 'اختبرني الآن',
    descriptionAr: 'تحدٍ سريع من سؤال واحد كل مرة مرتبط بدروسك الحالية ومستواك.',
    placeholderAr: 'اكتب إجابتك هنا أو اطلب: أعطني سؤالاً في درس اليوم...',
  },
  {
    id: 'roleplay',
    labelAr: 'تمثيل موقف',
    descriptionAr: 'محاكاة حوار واقعي (مقهى، سفر، تعارف، فندق، أو مكالمة).',
    placeholderAr: 'اختر موقفاً أو ابدأ الكلام بالإنجليزية (مثلاً: Let\'s practice ordering coffee)...',
  },
];

export function getAiProviderById(providerId: AiProviderId): AiProviderInfo {
  return (
    AI_PROVIDERS.find((p) => p.id === providerId) ??
    AI_PROVIDERS[0]
  );
}
