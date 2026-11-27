/**
 * Vercel Serverless Function & Local Vite Dev Proxy:
 * Multi-provider OpenAI-compatible AI Chat Router with automatic free-tier cascade.
 * Zero private keys stored in source code.
 */

export type ChatProxyProvider =
  | 'auto'
  | 'ovhcloud'
  | 'kilo'
  | 'pollinations'
  | 'llm7'
  | 'groq'
  | 'openrouter'
  | 'runcrate'
  | 'gemini'
  | 'cerebras'
  | 'mistral';

type UpstreamProviderId = Exclude<ChatProxyProvider, 'auto'>;

interface ChatMessagePayload {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  provider?: ChatProxyProvider | string;
  model?: string;
  apiKey?: string;
  /** Optional multi-key map (provider -> single key or key array) merged with server env keys */
  keyPool?: Record<string, string | string[]>;
  messages?: ChatMessagePayload[];
  temperature?: number;
  max_tokens?: number;
}

interface VercelRequestLike {
  method?: string;
  body?: unknown;
}

interface VercelResponseLike {
  status(code: number): VercelResponseLike;
  setHeader(name: string, value: string): void;
  json(payload: unknown): void;
  end(chunk?: string): void;
}

interface ProviderTarget {
  url: string;
  defaultModel: string;
  requiresKey: boolean;
  envVarName?: string;
  extraHeaders?: Record<string, string>;
}

const PROVIDER_TARGETS: Record<UpstreamProviderId, ProviderTarget> = {
  kilo: {
    url: 'https://api.kilo.ai/api/gateway/chat/completions',
    defaultModel: 'kilo-auto/free',
    requiresKey: false,
  },
  pollinations: {
    url: 'https://text.pollinations.ai/openai',
    defaultModel: 'openai',
    requiresKey: false,
  },
  ovhcloud: {
    url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',
    defaultModel: 'Qwen3.8-27B',
    requiresKey: false,
  },
  llm7: {
    url: 'https://api.llm7.io/v1/chat/completions',
    defaultModel: 'codestral-latest',
    requiresKey: false,
  },
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    requiresKey: true,
    envVarName: 'GROQ_API_KEY',
  },
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'google/gemma-4-26b-a4b-it:free',
    requiresKey: true,
    envVarName: 'OPENROUTER_API_KEY',
    extraHeaders: {
      'HTTP-Referer': 'https://hossam-english-academy.vercel.app',
      'X-Title': 'Hossam English Learning Academy',
    },
  },
  runcrate: {
    url: 'https://api.runcrate.ai/v1/chat/completions',
    defaultModel: 'Qwen/Qwen3.8-Flash',
    requiresKey: true,
    envVarName: 'RUNCRATE_API_KEY',
  },
  gemini: {
    url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    defaultModel: 'gemini-2.5-flash',
    requiresKey: true,
    envVarName: 'GEMINI_API_KEY',
  },
  cerebras: {
    url: 'https://api.cerebras.ai/v1/chat/completions',
    defaultModel: 'gpt-oss-120b',
    requiresKey: true,
    envVarName: 'CEREBRAS_API_KEY',
  },
  mistral: {
    url: 'https://api.mistral.ai/v1/chat/completions',
    defaultModel: 'mistral-small-latest',
    requiresKey: true,
    envVarName: 'MISTRAL_API_KEY',
  },
};

export const KEYED_POOL_PRIORITY: UpstreamProviderId[] = [
  'groq',
  'gemini',
  'cerebras',
  'openrouter',
  'mistral',
  'runcrate',
];

export const FREE_AUTO_CASCADE: Array<{ provider: UpstreamProviderId; model: string }> = [
  { provider: 'pollinations', model: 'openai' },
  { provider: 'kilo', model: 'kilo-auto/free' },
  { provider: 'kilo', model: 'openrouter/free' },
  { provider: 'llm7', model: 'codestral-latest' },
  { provider: 'pollinations', model: 'openai-fast' },
];

export const AUTO_FREE_ROUTER_METADATA = {
  routerId: 'auto',
  nameEn: 'Merged Multi-Key Auto Free Router',
  keyedPoolPriority: KEYED_POOL_PRIORITY,
  kiloGateway: {
    endpoint: PROVIDER_TARGETS.kilo.url,
    routerModel: 'kilo-auto/free',
    routedFreeModels: [
      'baidu/ernie-5.5-flash-preview:free',
      'reflection/beam-free',
      'openrouter/free',
    ],
    rateLimit: '200 req/hr free without API key',
  },
  cascade: FREE_AUTO_CASCADE,
  supportedProviders: Object.keys(PROVIDER_TARGETS),
  retiredProviders: [
    {
      id: 'github-models',
      endpoint: 'models.github.ai',
      retiredDate: '2026-07-30',
    },
  ],
  offlineFallback: 'hossam-coach-v2',
} as const;

function readServerEnvVar(name: string): string {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return (proc?.env?.[name] ?? '').trim();
}

export function splitKeyList(input: unknown): string[] {
  const parts = Array.isArray(input)
    ? input.flatMap((v) => (typeof v === 'string' ? v.split(/[\r\n,;]+/) : []))
    : typeof input === 'string'
      ? input.split(/[\r\n,;]+/)
      : [];

  const seen = new Set<string>();
  const clean: string[] = [];
  for (const part of parts) {
    const key = part
      .trim()
      .replace(/^Bearer\s+/i, '')
      .replace(/^['"]|['"]$/g, '')
      .trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    clean.push(key);
  }
  return clean;
}

const KEY_COOLDOWN_MS = 45_000;
const keyCooldownUntil = new Map<string, number>();

function getKeyFingerprint(provider: UpstreamProviderId, apiKey: string): string {
  const suffix = apiKey.slice(-6);
  return `${provider}:${apiKey.length}:${suffix}`;
}

function isKeyInCooldown(provider: UpstreamProviderId, apiKey: string): boolean {
  const fp = getKeyFingerprint(provider, apiKey);
  const until = keyCooldownUntil.get(fp);
  if (!until) return false;
  if (Date.now() >= until) {
    keyCooldownUntil.delete(fp);
    return false;
  }
  return true;
}

function markKeyCooldown(provider: UpstreamProviderId, apiKey: string, durationMs = KEY_COOLDOWN_MS): void {
  keyCooldownUntil.set(getKeyFingerprint(provider, apiKey), Date.now() + durationMs);
}

/** Clears temporary rate-limit cooldown cache (primarily for unit tests). */
export function clearKeyCooldownCache(): void {
  keyCooldownUntil.clear();
}

function isSupportedProvider(value: string): value is ChatProxyProvider {
  return value === 'auto' || Object.prototype.hasOwnProperty.call(PROVIDER_TARGETS, value);
}

function parseBody(rawBody: unknown): ChatRequestBody {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      return JSON.parse(rawBody) as ChatRequestBody;
    } catch {
      return {};
    }
  }
  if (typeof rawBody === 'object') {
    return rawBody as ChatRequestBody;
  }
  return {};
}

function extractMessageContent(messageObj: Record<string, unknown> | null): string {
  if (!messageObj) return '';
  if (typeof messageObj.content === 'string') {
    return messageObj.content.trim();
  }
  if (Array.isArray(messageObj.content)) {
    const joined = messageObj.content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && typeof (part as Record<string, unknown>).text === 'string') {
          return String((part as Record<string, unknown>).text);
        }
        return '';
      })
      .join('')
      .trim();
    return joined;
  }
  return '';
}

async function callUpstreamCandidate(options: {
  provider: UpstreamProviderId;
  model: string;
  apiKey: string;
  messages: ChatMessagePayload[];
  temperature: number;
  maxTokens: number;
  timeoutMs?: number;
}): Promise<
  | { ok: true; provider: UpstreamProviderId; model: string; reply: string; parsed: Record<string, unknown> }
  | { ok: false; status: number; error: string }
> {
  const target = PROVIDER_TARGETS[options.provider];
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'User-Agent': 'HossamEnglishAcademy/2.0',
    ...(target.extraHeaders ?? {}),
  };
  if (options.apiKey) {
    headers.Authorization = `Bearer ${options.apiKey}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 12000);

  try {
    const upstreamResponse = await fetch(target.url, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: options.model,
        messages: options.messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
        stream: false,
      }),
    });

    const rawText = await upstreamResponse.text();
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      parsed = null;
    }

    if (!upstreamResponse.ok) {
      const errObj =
        parsed && typeof parsed.error === 'object' && parsed.error !== null
          ? (parsed.error as Record<string, unknown>)
          : null;
      const errMsg =
        (errObj && typeof errObj.message === 'string' ? errObj.message : null) ??
        (parsed && typeof parsed.message === 'string' ? parsed.message : null) ??
        `Upstream error (${upstreamResponse.status})`;
      return { ok: false, status: upstreamResponse.status, error: errMsg };
    }

    const choices = Array.isArray(parsed?.choices) ? parsed.choices : [];
    const firstChoice =
      choices.length > 0 && typeof choices[0] === 'object' && choices[0] !== null
        ? (choices[0] as Record<string, unknown>)
        : null;
    const messageObj =
      firstChoice &&
      typeof firstChoice.message === 'object' &&
      firstChoice.message !== null
        ? (firstChoice.message as Record<string, unknown>)
        : null;

    const reply = extractMessageContent(messageObj);

    if (!reply) {
      return {
        ok: false,
        status: 502,
        error: `Model ${options.model} returned empty content.`,
      };
    }

    return {
      ok: true,
      provider: options.provider,
      model:
        typeof parsed?.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : options.model,
      reply,
      parsed: parsed ?? {},
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      status: isAbort ? 504 : 502,
      error: isAbort
        ? 'Upstream AI provider timed out'
        : err instanceof Error
          ? err.message
          : 'Network error reaching AI provider',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike,
): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method === 'GET') {
    res.status(200).json({
      ok: true,
      ...AUTO_FREE_ROUTER_METADATA,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({
      ok: false,
      error: 'Method not allowed. Use POST.',
      errorAr: 'الطريقة غير مدعومة، يرجى استخدام طلب POST.',
    });
    return;
  }

  const body = parseBody(req.body);
  const providerRaw =
    typeof body.provider === 'string' && body.provider.trim()
      ? body.provider.trim().toLowerCase()
      : 'auto';

  if (!isSupportedProvider(providerRaw)) {
    res.status(400).json({
      ok: false,
      error: `Unsupported provider: ${providerRaw}`,
      errorAr: 'مزود الذكاء الاصطناعي المحدد غير مدعوم في البروكسي.',
    });
    return;
  }

  const messages = Array.isArray(body.messages)
    ? body.messages.filter(
        (m): m is ChatMessagePayload =>
          Boolean(m) &&
          (m.role === 'system' || m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0,
      )
    : [];

  if (messages.length === 0) {
    res.status(400).json({
      ok: false,
      error: 'messages array is required and must not be empty.',
      errorAr: 'مصفوفة الرسائل مطلوبة ولا يمكن أن تكون فارغة.',
    });
    return;
  }

  const temperature =
    typeof body.temperature === 'number' && Number.isFinite(body.temperature)
      ? Math.min(1.5, Math.max(0, body.temperature))
      : 0.65;

  const maxTokens =
    typeof body.max_tokens === 'number' && Number.isFinite(body.max_tokens)
      ? Math.min(2048, Math.max(200, Math.round(body.max_tokens)))
      : 1200;

  const passedKeys = splitKeyList(body.apiKey);
  const clientPool: Partial<Record<UpstreamProviderId, string[]>> = {};
  if (body.keyPool && typeof body.keyPool === 'object') {
    for (const [rawProv, rawVal] of Object.entries(body.keyPool)) {
      const normalizedProv = rawProv.trim().toLowerCase();
      if (isSupportedProvider(normalizedProv) && normalizedProv !== 'auto') {
        const list = splitKeyList(rawVal);
        if (list.length > 0) {
          clientPool[normalizedProv] = list;
        }
      }
    }
  }

  const resolvedKeyPool: Partial<Record<UpstreamProviderId, string[]>> = {};
  for (const prov of KEYED_POOL_PRIORITY) {
    const target = PROVIDER_TARGETS[prov];
    const fromSingle = prov === providerRaw ? passedKeys : [];
    const fromPool = clientPool[prov] ?? [];
    const fromEnv = target.envVarName
      ? splitKeyList([
          readServerEnvVar(target.envVarName),
          readServerEnvVar(`${target.envVarName}S`),
        ])
      : [];
    const merged = splitKeyList([...fromSingle, ...fromPool, ...fromEnv]);
    if (merged.length > 0) {
      resolvedKeyPool[prov] = merged;
    }
  }

  // Key-required explicit provider: rotate through all keys for that provider cleanly
  if (providerRaw !== 'auto' && PROVIDER_TARGETS[providerRaw].requiresKey) {
    const target = PROVIDER_TARGETS[providerRaw];
    const providerKeys = resolvedKeyPool[providerRaw] ?? [];
    if (providerKeys.length === 0) {
      res.status(400).json({
        ok: false,
        error: `Missing API key for provider "${providerRaw}".`,
        errorAr: `يلزم إدخال مفتاح API مجاني لمزود "${providerRaw}" أو ضبطه في إعدادات Vercel.`,
      });
      return;
    }

    const model =
      typeof body.model === 'string' && body.model.trim()
        ? body.model.trim()
        : target.defaultModel;

    const healthyKeys = providerKeys.filter((k) => !isKeyInCooldown(providerRaw, k));
    const orderedKeys = healthyKeys.length > 0 ? healthyKeys : providerKeys;

    let lastAttemptError = 'Upstream request failed.';
    let lastAttemptStatus = 502;

    for (let idx = 0; idx < orderedKeys.length; idx += 1) {
      const apiKey = orderedKeys[idx];
      const attempt = await callUpstreamCandidate({
        provider: providerRaw,
        model,
        apiKey,
        messages,
        temperature,
        maxTokens,
      });

      if (attempt.ok) {
        res.status(200).json({
          ok: true,
          provider: attempt.provider,
          model: attempt.model,
          keySlotUsed: idx + 1,
          poolKeysCount: orderedKeys.length,
          reply: attempt.reply,
          choices: attempt.parsed.choices ?? [],
          usage: attempt.parsed.usage,
        });
        return;
      }

      if (attempt.status === 429 || attempt.status === 401 || attempt.status === 403) {
        markKeyCooldown(providerRaw, apiKey);
      }
      lastAttemptError = attempt.error;
      lastAttemptStatus = attempt.status;
    }

    res.status(lastAttemptStatus).json({
      ok: false,
      provider: providerRaw,
      model,
      status: lastAttemptStatus,
      error: lastAttemptError,
      errorAr: 'تعذر الحصول على رد من المزود المحدد، سيتم التحويل للبديل المتاح.',
    });
    return;
  }

  // Merged Auto Pool + Keyless Cascade
  interface CascadeCandidate {
    provider: UpstreamProviderId;
    model: string;
    apiKey: string;
    keySlot?: number;
  }

  const candidates: CascadeCandidate[] = [];
  if (providerRaw !== 'auto') {
    const requestedModel =
      typeof body.model === 'string' && body.model.trim()
        ? body.model.trim()
        : PROVIDER_TARGETS[providerRaw].defaultModel;
    candidates.push({
      provider: providerRaw,
      model: requestedModel,
      apiKey: passedKeys[0] ?? '',
    });
  }

  // 1. In 'auto' (or after explicit keyless failure), try merged user/env keyed pool first with 429 key rotation
  let totalMergedPoolKeys = 0;
  for (const keyedProvider of KEYED_POOL_PRIORITY) {
    const keys = resolvedKeyPool[keyedProvider] ?? [];
    if (keys.length === 0) continue;
    totalMergedPoolKeys += keys.length;

    const healthy = keys.filter((k) => !isKeyInCooldown(keyedProvider, k));
    const ordered = healthy.length > 0 ? healthy : keys.slice(0, 1);
    const defaultModel = PROVIDER_TARGETS[keyedProvider].defaultModel;

    // Limit to up to 3 keys per provider per request so all providers + keyless cascade stay within 22.5s
    ordered.slice(0, 3).forEach((key, idx) => {
      candidates.push({
        provider: keyedProvider,
        model: defaultModel,
        apiKey: key,
        keySlot: idx + 1,
      });
    });
  }

  // 2. Append keyless auto cascade (Pollinations -> Kilo -> LLM7)
  for (const item of FREE_AUTO_CASCADE) {
    if (
      !candidates.some(
        (c) => c.provider === item.provider && c.model === item.model && !c.apiKey,
      )
    ) {
      candidates.push({ provider: item.provider, model: item.model, apiKey: '' });
    }
  }

  let lastError = 'All free AI providers are temporarily busy.';
  let lastStatus = 502;
  const cascadeStart = Date.now();
  const MAX_CASCADE_ELAPSED_MS = 22500;

  for (const candidate of candidates) {
    const remainingBudget = MAX_CASCADE_ELAPSED_MS - (Date.now() - cascadeStart);
    if (remainingBudget < 2000) break;

    const candidateTimeout = Math.min(
      remainingBudget,
      candidate.provider === 'pollinations' ? 11000 : candidate.apiKey ? 5500 : 5000,
    );
    const attempt = await callUpstreamCandidate({
      provider: candidate.provider,
      model: candidate.model,
      apiKey: candidate.apiKey,
      messages,
      temperature,
      maxTokens,
      timeoutMs: candidateTimeout,
    });

    if (attempt.ok) {
      res.status(200).json({
        ok: true,
        provider: attempt.provider,
        model: attempt.model,
        keySlotUsed: candidate.keySlot,
        poolKeysCount: totalMergedPoolKeys,
        reply: attempt.reply,
        choices: attempt.parsed.choices ?? [],
        usage: attempt.parsed.usage,
      });
      return;
    }

    if (
      candidate.apiKey &&
      (attempt.status === 429 || attempt.status === 401 || attempt.status === 403)
    ) {
      markKeyCooldown(candidate.provider, candidate.apiKey);
    }

    lastError = attempt.error;
    lastStatus = attempt.status;
  }

  res.status(lastStatus).json({
    ok: false,
    provider: providerRaw,
    error: lastError,
    errorAr: 'الموديلات المجانية مزدحمة مؤقتاً، سيتم التحويل للمدرب المدمج.',
  });
}
