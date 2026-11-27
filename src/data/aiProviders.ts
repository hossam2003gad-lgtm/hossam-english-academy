import type {
  AiProviderId,
  AiProviderInfo,
  AiTutorMode,
  AiTutorSettings,
} from '@/types/coach';

/**
 * Verified free LLM API directories & providers curated from GitHub's
 * `mnfst/awesome-free-llm-apis` and `open-free-llm-api/awesome-freellm-apis`.
 * Supports zero-key anonymous endpoints (OVHcloud, Kilo, LLM7),
 * no-credit-card free API key tiers (Groq, Gemini, OpenRouter, Runcrate),
 * and an automatic built-in offline English Coach fallback.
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
    id: 'ovhcloud',
    nameAr: 'OVHcloud AI (مجاني فوراً بدون مفتاح)',
    nameEn: 'OVHcloud AI Endpoints',
    badgeAr: 'يعمل فوراً · بدون API Key',
    descriptionAr:
      'نقطة وصول أوروبية مجانية مفتوحة بدون تسجيل أو بطاقة بنكية ويدعم الاتصال المباشر من المتصفح (CORS *). مثالي لبداية سريعة مع حسام.',
    requiresKey: false,
    supportsBrowserCors: true,
    baseUrl: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1',
    chatEndpoint: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',
    defaultModel: 'Meta-Llama-3_3-70B-Instruct',
    availableModels: [
      {
        id: 'Meta-Llama-3_3-70B-Instruct',
        labelAr: 'Llama 3.3 70B Instruct (متوازن وممتاز للعربية والإنجليزية)',
        contextWindow: '128K',
        notesAr: 'الأفضل لشرح القواعد بالعربي والمحادثة الإنجليزية',
      },
      {
        id: 'Mistral-Small-3.2-24B-Instruct-2506',
        labelAr: 'Mistral Small 3.2 24B (ردود سريعة ومباشرة)',
        contextWindow: '128K',
      },
      {
        id: 'Qwen3.5-397B-A17B',
        labelAr: 'Qwen 3.5 397B (دقة لغوية عالية جداً)',
        contextWindow: '262K',
      },
      {
        id: 'gpt-oss-120b',
        labelAr: 'GPT-OSS 120B (موديل مفتوح قوي)',
        contextWindow: '131K',
      },
    ],
    rateLimitAr: 'طلبان في الدقيقة لكل IP مجاناً بدون مفتاح (2 RPM anonymous)',
    docsUrl: 'https://www.ovhcloud.com/en/public-cloud/ai-endpoints/catalog/',
    signupNoteAr: 'لا يتطلب أي حساب أو مفتاح — يعمل تلقائياً فور فتح المحادثة.',
  },
  {
    id: 'kilo',
    nameAr: 'Kilo Code Gateway (مجاني بدون بطاقة)',
    nameEn: 'Kilo Code Gateway',
    badgeAr: 'مجاني عبر البروكسي · بدون مفتاح',
    descriptionAr:
      'بوابة ذكاء اصطناعي مجانية تتيح التوجيه التلقائي للموديلات المجانية (kilo-auto/free) حتى ٢٠٠ طلب في الساعة عبر بروكسي التطبيق.',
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
        labelAr: 'OpenRouter Free Pool',
        contextWindow: 'Varies',
      },
    ],
    rateLimitAr: 'حتى 200 طلب/ساعة مجاناً عبر الخادم الوسيط (/api/chat)',
    getKeyUrl: 'https://app.kilo.ai/profile',
    docsUrl: 'https://app.kilo.ai/profile',
    signupNoteAr: 'يعمل عبر مسار Vercel /api/chat دون الحاجة لبطاقة بنكية.',
  },
  {
    id: 'llm7',
    nameAr: 'LLM7.io (بوابة مجانية تجريبية)',
    nameEn: 'LLM7.io',
    badgeAr: 'تجريبي · بدون مفتاح',
    descriptionAr:
      'بوابة مجانية سريعة للموديلات المفتوحة مثل gpt-oss:20b عبر بروكسي الموقع.',
    requiresKey: false,
    supportsBrowserCors: false,
    baseUrl: 'https://api.llm7.io/v1',
    chatEndpoint: 'https://api.llm7.io/v1/chat/completions',
    defaultModel: 'gpt-oss:20b',
    availableModels: [
      {
        id: 'gpt-oss:20b',
        labelAr: 'GPT-OSS 20B (محادثة خفيفة وسريعة)',
        contextWindow: '128K',
      },
      {
        id: 'codestral-latest',
        labelAr: 'Codestral Latest',
        contextWindow: '32K',
      },
    ],
    rateLimitAr: 'حدود مجانية مفتوحة متغيرة حسب الضغط',
    getKeyUrl: 'https://token.llm7.io',
    docsUrl: 'https://token.llm7.io',
    signupNoteAr: 'يعمل مجاناً عبر البروكسي، ويمكن وضع توكن مجاني اختياري من token.llm7.io.',
  },
  {
    id: 'groq',
    nameAr: 'Groq (سرعة فائقة — مفتاح مجاني)',
    nameEn: 'Groq',
    badgeAr: 'مفتاح مجاني · سرعة LPU فائقة',
    descriptionAr:
      'أسرع استجابة فورية للمحادثة والتصحيح النحوي (٣٠ طلب بالدقيقة و١٠٠٠ طلب يومياً مجاناً بدون بطاقة ائتمان).',
    requiresKey: true,
    supportsBrowserCors: true,
    baseUrl: 'https://api.groq.com/openai/v1',
    chatEndpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'openai/gpt-oss-120b',
    availableModels: [
      {
        id: 'openai/gpt-oss-120b',
        labelAr: 'GPT-OSS 120B (دقة عالية وسرعة خارقة)',
        contextWindow: '131K',
      },
      {
        id: 'openai/gpt-oss-20b',
        labelAr: 'GPT-OSS 20B (أخف وأسرع للتدريب السريع)',
        contextWindow: '131K',
      },
      {
        id: 'llama-3.3-70b-versatile',
        labelAr: 'Llama 3.3 70B Versatile',
        contextWindow: '128K',
      },
    ],
    rateLimitAr: '30 طلب/دقيقة · 1,000 طلب/يوم مجاناً بدون بطاقة',
    getKeyUrl: 'https://console.groq.com/keys',
    docsUrl: 'https://console.groq.com/keys',
    signupNoteAr: 'أنشئ حساباً مجانياً على console.groq.com/keys وانسخ المفتاح هنا (لا يطلب بطاقة).',
  },
  {
    id: 'gemini',
    nameAr: 'Google Gemini (مفتاح AI Studio مجاني)',
    nameEn: 'Google Gemini',
    badgeAr: 'مفتاح مجاني · دقة ممتازة بالعربي',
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
      'محرك تعليمي محلي ذكي مدمج في المتصفح يصحح أخطاء الإنجليزية الشائعة لحسام، يطرح أسئلة تدريبية، ويتابع خطة الدروس حتى لو تعطل الإنترنت أو امتلأت حصة المزود.',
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
  providerId: 'ovhcloud',
  model: 'Meta-Llama-3_3-70B-Instruct',
  apiKeys: {},
  autoSpeak: false,
  defaultMode: 'daily_chat',
  preferredReplyLanguage: 'bilingual',
};

export interface AiTutorModeMeta {
  id: AiTutorMode;
  labelAr: string;
  subtitleAr: string;
  starterPromptEn: string;
  starterPromptAr: string;
}

export const AI_TUTOR_MODES: AiTutorModeMeta[] = [
  {
    id: 'daily_chat',
    labelAr: 'محادثة يومية',
    subtitleAr: 'دردشة لطيفة بالإنجليزية البسيطة مع تشجيع وشرح عربي',
    starterPromptEn: 'Hi! I am Hossam. Let us practice a simple daily conversation in English.',
    starterPromptAr: 'ابدأ معي محادثة يومية بسيطة',
  },
  {
    id: 'grammar_fix',
    labelAr: 'صحّح جملتي',
    subtitleAr: 'اكتب أي جملة وسيصححها لك AI مع توضيح السبب بالعربي',
    starterPromptEn: 'Please correct my sentence: I am work here since two years and I didn’t went yesterday.',
    starterPromptAr: 'صحح: I am work here since two years',
  },
  {
    id: 'lesson_quiz',
    labelAr: 'اختبرني الآن',
    subtitleAr: 'سؤال تفاعلي سريع مرتبط بمستواك ودروسك المكتملة',
    starterPromptEn: 'Quiz me with one quick A2-B1 question based on my current English plan!',
    starterPromptAr: 'اعطني سؤال تدريب سريع من خطتي',
  },
  {
    id: 'roleplay',
    labelAr: 'تمثيل موقف',
    subtitleAr: 'تمثيل حوار في مقهى، مطار، سفر، أو تواصل في العمل',
    starterPromptEn: 'Let’s do a friendly roleplay: I am ordering coffee and asking about Wi-Fi.',
    starterPromptAr: 'لنمثّل موقف طلب قهوة والسؤال عن الواي فاي',
  },
];

export function getAiProviderById(providerId: AiProviderId): AiProviderInfo {
  return (
    AI_PROVIDERS.find((p) => p.id === providerId) ??
    AI_PROVIDERS[0]
  );
}
