import type {
  AiProviderId,
  AiProviderInfo,
  AiTutorMode,
  AiTutorSettings,
} from '@/types/coach';

/**
 * Verified free LLM API directories & providers curated from GitHub's
 * `mnfst/awesome-free-llm-apis` and `open-free-llm-api/awesome-freellm-apis`.
 * Default `'auto'` mode merges ALL saved user free API keys across providers
 * (`Groq`, `Google AI Studio Gemini/Gemma`, `Cerebras`, `OpenRouter`, `Mistral`,
 * `Runcrate` — even multiple comma/newline-separated keys per provider with
 * automatic `429` rotation), then cascades seamlessly through built-in keyless
 * gateways (`Pollinations`, `Kilo Code Gateway`, `LLM7`) and finally the
 * Offline Smart Coach (`hossam-coach-v2`).
 */

export const KEY_POOL_PROVIDER_ORDER: AiProviderId[] = [
  'groq',
  'gemini',
  'cerebras',
  'openrouter',
  'mistral',
  'runcrate',
];

/**
 * Splits a single or multi-key string (newline, comma, or semicolon separated)
 * into clean deduplicated raw API keys in insertion order.
 */
export function parseApiKeyPool(raw?: string | null): string[] {
  if (!raw || typeof raw !== 'string') return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\r\n,;]+/)) {
    const cleaned = part
      .trim()
      .replace(/^Bearer\s+/i, '')
      .replace(/^['"]|['"]$/g, '')
      .trim();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    result.push(cleaned);
  }
  return result;
}

export interface KeyPoolProviderSummary {
  providerId: AiProviderId;
  count: number;
  keys: string[];
}

export interface KeyPoolStats {
  totalKeys: number;
  providerCount: number;
  providers: KeyPoolProviderSummary[];
}

/** Counts active saved keys across all providers in the user's merged AI pool. */
export function summarizeApiKeyPool(
  apiKeys?: Partial<Record<AiProviderId, string>>,
): KeyPoolStats {
  const providers: KeyPoolProviderSummary[] = [];
  let totalKeys = 0;

  for (const providerId of KEY_POOL_PROVIDER_ORDER) {
    const keys = parseApiKeyPool(apiKeys?.[providerId]);
    if (keys.length > 0) {
      providers.push({ providerId, count: keys.length, keys });
      totalKeys += keys.length;
    }
  }

  return {
    totalKeys,
    providerCount: providers.length,
    providers,
  };
}

/** Builds a serializable provider -> keys[] map for `/api/chat` merged routing. */
export function buildMergedKeyPoolMap(
  apiKeys?: Partial<Record<AiProviderId, string>>,
): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const entry of summarizeApiKeyPool(apiKeys).providers) {
    map[entry.providerId] = entry.keys;
  }
  return map;
}

export interface GitHubFreeApiRepo {
  id: string;
  name: string;
  url: string;
  summaryAr: string;
}

export interface AutoFreePipelineStage {
  order: number;
  providerId: AiProviderId;
  providerName: string;
  models: string[];
  quotaAr: string;
  roleAr: string;
}

export const AUTO_FREE_ROUTER_PIPELINE: AutoFreePipelineStage[] = [
  {
    order: 1,
    providerId: 'groq',
    providerName: 'Merged Multi-Key Pool (مفاتيحك المدمجة)',
    models: ['llama-3.3-70b-versatile', 'gemini-2.5-flash', 'gpt-oss-120b', 'gemma-4-26b-a4b:free'],
    quotaAr: 'يدمج كل مفاتيحك عبر Groq و Gemini و Cerebras و OpenRouter و Mistral ويبدّل تلقائياً عند 429',
    roleAr:
      'الخط الأول (إن أضفت مفتاحاً أو عدة مفاتيح): يستخدم مفاتيحك الشخصية بالترتيب ويدوّر بينها تلقائياً إذا وصل أحدها للحد الأقصى.',
  },
  {
    order: 2,
    providerId: 'pollinations',
    providerName: 'Pollinations AI',
    models: ['openai', 'openai-fast'],
    quotaAr: 'مجاني 100% بدون مفتاح أو تسجيل عبر /api/chat',
    roleAr:
      'الخط الثاني (أو الأول بدون مفتاح): نقطة وصول سريعة متوافقة مع OpenAI للشرح الذكي وتعديل الخطة والحوار اليومي.',
  },
  {
    order: 3,
    providerId: 'kilo',
    providerName: 'Kilo Code Gateway',
    models: [
      'kilo-auto/free',
      'baidu/ernie-5.5-flash-preview:free',
      'reflection/beam-free',
      'openrouter/free',
    ],
    quotaAr: 'حتى 200 طلب/ساعة مجاناً بدون بطاقة أو مفتاح عبر /api/chat',
    roleAr:
      'الخط الثالث: يوزّع الطلب تلقائياً على نماذج مجانية مثل ERNIE 5.5 و Beam Free و OpenRouter Free.',
  },
  {
    order: 4,
    providerId: 'llm7',
    providerName: 'LLM7.io',
    models: ['codestral-latest'],
    quotaAr: 'مجاني مفتوح عبر البروكسي /api/chat',
    roleAr: 'الخط الرابع: بديل سريع لتصحيح الجمل وبناء الإجابات عند ازدحام الخطوط السابقة.',
  },
  {
    order: 5,
    providerId: 'local',
    providerName: 'Offline Smart Coach',
    models: ['hossam-coach-v2'],
    quotaAr: 'بلا حدود · يعمل 100% حتى بدون إنترنت',
    roleAr:
      'شبكة الأمان الذكية: مدرب محلي يفحص القواعد الشائعة والنطق والتشابه الدلالي لضمان عدم توقف التعلم أبداً.',
  },
];

export const GITHUB_FREE_LLM_REPOS: GitHubFreeApiRepo[] = [
  {
    id: 'mnfst-awesome-free-llm-apis',
    name: 'mnfst/awesome-free-llm-apis',
    url: 'https://github.com/mnfst/awesome-free-llm-apis',
    summaryAr:
      'الدليل الأشهر على GitHub للموديلات المجانية مع الحدود الفعلية، يدعم مفاتيح مجانية بدون بطاقة بنكية ونقاط وصول مجانية.',
  },
  {
    id: 'open-free-llm-api',
    name: 'open-free-llm-api/awesome-freellm-apis',
    url: 'https://github.com/open-free-llm-api/awesome-freellm-apis',
    summaryAr:
      'قائمة محدثة بروابط استخراج مفاتيح API المجانية للمطورين والمتعلمين (Google AI Studio, Groq, OpenRouter, Cerebras, Mistral, Pollinations, Kilo).',
  },
  {
    id: 'gemini-free-router',
    name: 'MrOwaisAbdullah/gemini-free-router',
    url: 'https://github.com/MrOwaisAbdullah/gemini-free-router',
    summaryAr:
      'موجّه مفتوح المصدر على GitHub يربط موديلات Google AI Studio المجانية (Gemini 2.5 Flash و Gemma 3) بالتبديل الذكي بدون بطاقة.',
  },
  {
    id: 'gemini-openai-proxy',
    name: 'zhu327/gemini-openai-proxy',
    url: 'https://github.com/zhu327/gemini-openai-proxy',
    summaryAr:
      'مشروع مفتوح المصدر على GitHub لتحويل واجهة Google AI Studio المجانية إلى OpenAI Chat Completions مباشرة.',
  },
  {
    id: 'pollinations-open',
    name: 'pollinations/pollinations',
    url: 'https://github.com/pollinations/pollinations',
    summaryAr:
      'مشروع Pollinations المفتوح المصدر الذي يوفر نقطة text.pollinations.ai/openai مجاناً بدون مفتاح API.',
  },
];

export interface FreeApiKeyGuideItem {
  rank: number;
  providerId: AiProviderId;
  nameAr: string;
  nameEn: string;
  tierType: 'key_free_no_card' | 'key_free_phone' | 'keyless_builtin';
  badgeAr: string;
  recommendedModels: string[];
  limitsSummaryAr: string;
  creditCardRequired: boolean;
  signupRequirementAr: string;
  whyBestForHossamAr: string;
  signupUrl: string;
  isBuiltInKeyless?: boolean;
}

export interface RetiredProviderNotice {
  id: string;
  nameEn: string;
  retiredDate: string;
  noteAr: string;
}

export const FREE_API_KEY_GUIDE: FreeApiKeyGuideItem[] = [
  {
    rank: 1,
    providerId: 'groq',
    nameAr: 'Groq (الترتيب #1 — الأسرع والأعلى حصة)',
    nameEn: 'Groq',
    tierType: 'key_free_no_card',
    badgeAr: '30 طلب/دقيقة · 1,000/يوم بدون بطاقة',
    recommendedModels: ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b'],
    limitsSummaryAr: '30 RPM · 1,000 RPD · مجاني تماماً بدون بطاقة ائتمان',
    creditCardRequired: false,
    signupRequirementAr: 'تسجيل مجاني بالبريد أو Google/GitHub فقط (20 ثانية)',
    whyBestForHossamAr:
      'أسرع زمن استجابة للمحادثة اليومية وتصحيح الجمل والشرح الفوري أثناء التدريب.',
    signupUrl: 'https://console.groq.com/keys',
  },
  {
    rank: 2,
    providerId: 'gemini',
    nameAr: 'Google AI Studio — Gemini 2.5 & Gemma 3 (#2)',
    nameEn: 'Google AI Studio (Gemini)',
    tierType: 'key_free_no_card',
    badgeAr: 'سياق 1M · بدون بطاقة',
    recommendedModels: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemma-3-27b-it'],
    limitsSummaryAr: 'نافذة سياق 1M توكن · حصة يومية مجانية في aistudio.google.com/app/apikey',
    creditCardRequired: false,
    signupRequirementAr: 'حساب Google / Gmail عادي بدون بطاقة بنكية',
    whyBestForHossamAr:
      'أقوى شرح مزدوج بالعربية والإنجليزية وفهم سياق طويل لأسئلة البرمجة والـ AI والتداول.',
    signupUrl: 'https://aistudio.google.com/app/apikey',
  },
  {
    rank: 3,
    providerId: 'openrouter',
    nameAr: 'OpenRouter (:free — #3)',
    nameEn: 'OpenRouter',
    tierType: 'key_free_no_card',
    badgeAr: '20 RPM · 50 طلب/يوم · 17+ موديل :free',
    recommendedModels: ['google/gemma-4-26b-a4b-it:free', 'openrouter/free'],
    limitsSummaryAr: '20 RPM · 50 RPD مجاناً على نماذج :free بدون بطاقة',
    creditCardRequired: false,
    signupRequirementAr: 'حساب مجاني بالبريد الإلكتروني أو GitHub بدون بطاقة',
    whyBestForHossamAr:
      'مفتاح واحد يفتح لك عشرات النماذج المجانية مثل Gemma 4 مع توجيه تلقائي للمتاح.',
    signupUrl: 'https://openrouter.ai/keys',
  },
  {
    rank: 4,
    providerId: 'cerebras',
    nameAr: 'Cerebras Inference (#4 — نماذج مفتوحة فائقة السرعة)',
    nameEn: 'Cerebras',
    tierType: 'key_free_no_card',
    badgeAr: '30 RPM · نماذج ضخمة مجانية بدون بطاقة',
    recommendedModels: ['gpt-oss-120b', 'llama-3.3-70b'],
    limitsSummaryAr: '30 RPM · حصة يومية سخية للنماذج المفتوحة بدون بطاقة',
    creditCardRequired: false,
    signupRequirementAr: 'تسجيل مجاني عبر cloud.cerebras.ai بدون بطاقة بنكية',
    whyBestForHossamAr:
      'يشغّل نماذج كبيرة مثل gpt-oss-120b و llama-3.3-70b بسرعة شبه فورية.',
    signupUrl: 'https://cloud.cerebras.ai',
  },
  {
    rank: 5,
    providerId: 'mistral',
    nameAr: 'Mistral Experiment (#5 — تفعيل برقم الهاتف)',
    nameEn: 'Mistral AI',
    tierType: 'key_free_phone',
    badgeAr: 'باقة Experiment · برقم الهاتف بدون بطاقة',
    recommendedModels: ['mistral-small-latest', 'codestral-latest'],
    limitsSummaryAr: 'باقة تجريبية مجانية بمفتاح رسمي (تأكيد برقم الهاتف فقط)',
    creditCardRequired: false,
    signupRequirementAr: 'تفعيل الحساب برقم الهاتف في La Plateforme بدون بطاقة',
    whyBestForHossamAr:
      'دقة ممتازة في القواعد وتصحيح النصوص الإنجليزية القصيرة ومصطلحات الكود.',
    signupUrl: 'https://console.mistral.ai/api-keys',
  },
  {
    rank: 6,
    providerId: 'auto',
    nameAr: 'المزودات المدمجة بدون مفتاح (Pollinations / Kilo / LLM7)',
    nameEn: 'Built-in Keyless Free Trio',
    tierType: 'keyless_builtin',
    badgeAr: 'يعمل فوراً · 0 إعداد · بدون مفتاح',
    recommendedModels: ['openai (Pollinations)', 'kilo-auto/free', 'codestral-latest'],
    limitsSummaryAr: 'Pollinations مفتوح + Kilo حتى 200 طلب/ساعة + LLM7 + كل مفاتيحك المدمجة + Offline Coach',
    creditCardRequired: false,
    signupRequirementAr: 'لا يتطلب حساباً أو مفتاحاً — وإذا أضفت عدة مفاتيح يدمجها تلقائياً',
    whyBestForHossamAr:
      'شبكة مجانية متسلسلة تدمج أي مفاتيح تضيفها مع البوابات المجانية لضمان استجابة سريعة دون توقف.',
    signupUrl: 'https://github.com/mnfst/awesome-free-llm-apis',
    isBuiltInKeyless: true,
  },
];

export const RETIRED_PROVIDER_NOTICES: RetiredProviderNotice[] = [
  {
    id: 'github-models',
    nameEn: 'GitHub Models (models.github.ai)',
    retiredDate: '2026-07-30',
    noteAr:
      'توقفت خدمة GitHub Models (models.github.ai) رسمياً في 30 يوليو 2026، لذا لا نوصي بها واستبدلناها بأفضل البدائل المجانية العاملة حالياً (Groq و Google AI Studio و OpenRouter و Cerebras و Mistral و Pollinations).',
  },
];

export const AI_PROVIDERS: AiProviderInfo[] = [
  {
    id: 'auto',
    nameAr: 'الموجه الذكي المدمج (Merged Keys + Auto Free — موصى به)',
    nameEn: 'Merged Auto Free Router',
    badgeAr: 'دمج كل المفاتيح · مجاني 100%',
    descriptionAr:
      'يدمج جميع مفاتيح API المجانية التي تحفظها (Groq، Gemini، Cerebras، OpenRouter، Mistral، Runcrate — حتى لو أدخلت أكثر من مفتاح لنفس المزود) ويدوّر بينها تلقائياً عند 429، ثم يكمل عبر Pollinations AI و Kilo Code Gateway و LLM7 وأخيراً Offline Smart Coach.',
    requiresKey: false,
    supportsBrowserCors: false,
    baseUrl: '/api/chat',
    chatEndpoint: '/api/chat',
    defaultModel: 'kilo-auto/free',
    availableModels: [
      {
        id: 'kilo-auto/free',
        labelAr:
          'Merged Pool + Auto Free: مفاتيحك المدمجة ← Pollinations (openai) ← Kilo (ERNIE/Beam) ← LLM7',
        contextWindow: '128K+',
        notesAr:
          'يعرض دائماً اسم المزود والموديل الفعلي الذي رد عليك، ويدوّر المفاتيح تلقائياً بدون أي تعطل.',
      },
    ],
    rateLimitAr: 'تدوير تلقائي لمفاتيحك المدمجة + Pollinations + Kilo 200 req/hr + LLM7 + Offline Coach',
    docsUrl: 'https://github.com/mnfst/awesome-free-llm-apis',
    signupNoteAr: 'يعمل فوراً بدون مفتاح، وإذا أضفت مفتاحاً أو عدة مفاتيح يعطيها الأولوية تلقائياً.',
  },
  {
    id: 'pollinations',
    nameAr: 'Pollinations AI (مجاني فوري بدون مفتاح)',
    nameEn: 'Pollinations AI',
    badgeAr: 'مجاني 100% · بدون مفتاح',
    descriptionAr:
      'نقطة وصول مفتوحة المصدر متوافقة مع OpenAI تعمل فوراً بدون مفتاح أو تسجيل عبر /api/chat، ممتازة للحوار اليومي وتخطيط الدراسة الذكي.',
    requiresKey: false,
    supportsBrowserCors: false,
    baseUrl: 'https://text.pollinations.ai',
    chatEndpoint: 'https://text.pollinations.ai/openai',
    defaultModel: 'openai',
    availableModels: [
      {
        id: 'openai',
        labelAr: 'Pollinations OpenAI (متوازن وذكي للحوار والشرح)',
        contextWindow: '128K',
      },
      {
        id: 'openai-fast',
        labelAr: 'Pollinations OpenAI Fast (ردود فورية سريعة)',
        contextWindow: '128K',
      },
      {
        id: 'mistral',
        labelAr: 'Pollinations Mistral',
        contextWindow: '32K',
      },
    ],
    rateLimitAr: 'مجاني مفتوح بدون بطاقة أو مفتاح API عبر /api/chat',
    docsUrl: 'https://github.com/pollinations/pollinations',
    signupNoteAr: 'يعمل مباشرة دون تسجيل أو مفتاح عبر الخادم الوسيط /api/chat.',
  },
  {
    id: 'kilo',
    nameAr: 'Kilo Code Gateway (مجاني 200 طلب/ساعة)',
    nameEn: 'Kilo Code Gateway',
    badgeAr: 'مجاني عبر البروكسي · بدون مفتاح',
    descriptionAr:
      'بوابة ذكاء اصطناعي مجانية تتيح التوجيه التلقائي للموديلات المجانية (kilo-auto/free، و baidu/ernie-5.5-flash-preview:free، و reflection/beam-free، و openrouter/free) حتى ٢٠٠ طلب في الساعة بدون بطاقة بنكية.',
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
        id: 'baidu/ernie-5.5-flash-preview:free',
        labelAr: 'Baidu ERNIE 5.5 Flash Preview (:free via Kilo)',
        contextWindow: '128K',
      },
      {
        id: 'reflection/beam-free',
        labelAr: 'Reflection Beam Free (via Kilo)',
        contextWindow: '128K',
      },
      {
        id: 'openrouter/free',
        labelAr: 'OpenRouter Free Pool (via Kilo)',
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
      'نقطة وصول أوروبية مجانية مفتوحة بدون تسجيل، وتدعم الاتصال المباشر من المتصفح (CORS *). تشغّل Qwen3.8-27B و Meta-Llama-3_3-70B-Instruct بدقة عالية.',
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
    signupNoteAr: 'لا يتطلب حساباً — مخفي من الواجهة الرئيسية لصالح الموجه المدمج.',
    hiddenInUi: true,
  },
  {
    id: 'llm7',
    nameAr: 'LLM7.io (بوابة مجانية سريعة)',
    nameEn: 'LLM7.io',
    badgeAr: 'مجاني · بدون مفتاح',
    descriptionAr:
      'بوابة مجانية سريعة توفر موديل codestral-latest للردود المباشرة وتصحيح الجمل عبر بروكسي الموقع.',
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
      {
        id: 'gemma-3-27b-it',
        labelAr: 'Gemma 3 27B IT (مجاني مفتوح عبر AI Studio)',
        contextWindow: '128K',
      },
    ],
    rateLimitAr: 'حصة مجانية يومية في Google AI Studio بدون بطاقة',
    getKeyUrl: 'https://aistudio.google.com/app/apikey',
    docsUrl: 'https://aistudio.google.com/app/apikey',
    signupNoteAr: 'احصل على مفتاح AI Studio مجاناً بحساب Gmail من aistudio.google.com/app/apikey.',
  },
  {
    id: 'cerebras',
    nameAr: 'Cerebras Inference (أسرع نماذج مفتوحة — مفتاح مجاني)',
    nameEn: 'Cerebras',
    badgeAr: 'مفتاح مجاني · استجابة فائقة السرعة',
    descriptionAr:
      'منصة استدلال سريعة جداً تشغّل نماذج مفتوحة ضخمة مثل gpt-oss-120b و llama-3.3-70b بحصة مطور مجانية يومياً بدون بطاقة ائتمان.',
    requiresKey: true,
    supportsBrowserCors: false,
    baseUrl: 'https://api.cerebras.ai/v1',
    chatEndpoint: 'https://api.cerebras.ai/v1/chat/completions',
    defaultModel: 'gpt-oss-120b',
    availableModels: [
      {
        id: 'gpt-oss-120b',
        labelAr: 'GPT-OSS 120B (دقة عالية في القواعد والشرح)',
        contextWindow: '128K',
      },
      {
        id: 'llama-3.3-70b',
        labelAr: 'Llama 3.3 70B (متوازن وسريع جداً)',
        contextWindow: '128K',
      },
    ],
    rateLimitAr: '30 طلب/دقيقة · حصة توكنز يومية مجانية بدون بطاقة',
    getKeyUrl: 'https://cloud.cerebras.ai',
    docsUrl: 'https://inference-docs.cerebras.ai',
    signupNoteAr: 'سجّل مجاناً في cloud.cerebras.ai بدون بطاقة ائتمان وأنشئ مفتاحاً فورياً.',
  },
  {
    id: 'mistral',
    nameAr: 'Mistral AI Experiment (مفتاح مجاني برقم الهاتف)',
    nameEn: 'Mistral AI',
    badgeAr: 'مفتاح مجاني · باقة Experiment',
    descriptionAr:
      'منصة Mistral الأوروبية الرسمية وتقدم باقة Experiment المجانية للمطورين بتفعيل رقم الهاتف فقط بدون بطاقة بنكية.',
    requiresKey: true,
    supportsBrowserCors: false,
    baseUrl: 'https://api.mistral.ai/v1',
    chatEndpoint: 'https://api.mistral.ai/v1/chat/completions',
    defaultModel: 'mistral-small-latest',
    availableModels: [
      {
        id: 'mistral-small-latest',
        labelAr: 'Mistral Small Latest (سريع ودقيق للغة اليومية)',
        contextWindow: '128K',
      },
      {
        id: 'codestral-latest',
        labelAr: 'Codestral Latest (ممتاز للمصطلحات التقنية والبرمجة)',
        contextWindow: '256K',
      },
    ],
    rateLimitAr: 'باقة Experiment مجانية (تفعيل برقم الهاتف بدون بطاقة)',
    getKeyUrl: 'https://console.mistral.ai/api-keys',
    docsUrl: 'https://docs.mistral.ai',
    signupNoteAr: 'أنشئ حساباً مجانياً في console.mistral.ai/api-keys وفعّل باقة Experiment برقم الهاتف.',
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
    nameAr: 'Offline Smart Coach — المدرب الذكي المدمج',
    nameEn: 'Offline Smart Coach',
    badgeAr: 'يعمل دائماً 100% · بدون إنترنت',
    descriptionAr:
      'محرك تعليمي محلي ذكي (Offline Smart Coach — hossam-coach-v2) مدمج في المتصفح يصحح أخطاء الإنجليزية الشائعة لحسام، يشرح القواعد بالعربية، ويقيّم الإجابات حتى لو انقطع الإنترنت.',
    requiresKey: false,
    supportsBrowserCors: true,
    baseUrl: 'local://coach',
    chatEndpoint: 'local://coach',
    defaultModel: 'hossam-coach-v2',
    availableModels: [
      {
        id: 'hossam-coach-v2',
        labelAr: 'Offline Smart Coach (hossam-coach-v2)',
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
