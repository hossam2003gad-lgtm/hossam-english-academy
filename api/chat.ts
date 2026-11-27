/**
 * Vercel Serverless Function: Lightweight OpenAI-compatible AI Chat Proxy
 * Proxies requests to free / user-configured LLM providers without CORS issues
 * and without storing or hardcoding any private API keys in source code.
 */

export type ChatProxyProvider =
  | 'ovhcloud'
  | 'kilo'
  | 'llm7'
  | 'groq'
  | 'openrouter'
  | 'runcrate'
  | 'gemini';

interface ChatMessagePayload {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  provider?: ChatProxyProvider | string;
  model?: string;
  apiKey?: string;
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

const PROVIDER_TARGETS: Record<ChatProxyProvider, ProviderTarget> = {
  ovhcloud: {
    url: 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions',
    defaultModel: 'Meta-Llama-3_3-70B-Instruct',
    requiresKey: false,
  },
  kilo: {
    url: 'https://api.kilo.ai/api/gateway/chat/completions',
    defaultModel: 'kilo-auto/free',
    requiresKey: false,
  },
  llm7: {
    url: 'https://api.llm7.io/v1/chat/completions',
    defaultModel: 'gpt-oss:20b',
    requiresKey: false,
  },
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'openai/gpt-oss-120b',
    requiresKey: true,
    envVarName: 'GROQ_API_KEY',
  },
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'google/gemma-4-26b-a4b-it:free',
    requiresKey: true,
    envVarName: 'OPENROUTER_API_KEY',
    extraHeaders: {
      'HTTP-Referer': 'https://english-interview-coach.vercel.app',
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
};

function isSupportedProvider(value: string): value is ChatProxyProvider {
  return Object.prototype.hasOwnProperty.call(PROVIDER_TARGETS, value);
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

export default async function handler(
  req: VercelRequestLike,
  res: VercelResponseLike,
): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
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
      : 'ovhcloud';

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

  const target = PROVIDER_TARGETS[providerRaw];
  const passedKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
  const envKey = target.envVarName
    ? (process.env[target.envVarName] ?? '').trim()
    : '';
  const resolvedApiKey = passedKey || envKey;

  if (target.requiresKey && !resolvedApiKey) {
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

  const temperature =
    typeof body.temperature === 'number' && Number.isFinite(body.temperature)
      ? Math.min(1.5, Math.max(0, body.temperature))
      : 0.7;

  const maxTokens =
    typeof body.max_tokens === 'number' && Number.isFinite(body.max_tokens)
      ? Math.min(2048, Math.max(64, Math.round(body.max_tokens)))
      : 700;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(target.extraHeaders ?? {}),
  };
  if (resolvedApiKey) {
    headers.Authorization = `Bearer ${resolvedApiKey}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const upstreamResponse = await fetch(target.url, {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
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
      const upstreamErrObj =
        parsed && typeof parsed.error === 'object' && parsed.error !== null
          ? (parsed.error as Record<string, unknown>)
          : null;
      const upstreamMessage =
        (upstreamErrObj && typeof upstreamErrObj.message === 'string'
          ? upstreamErrObj.message
          : null) ??
        (parsed && typeof parsed.message === 'string' ? parsed.message : null) ??
        `Upstream error (${upstreamResponse.status})`;

      res.status(upstreamResponse.status).json({
        ok: false,
        provider: providerRaw,
        model,
        status: upstreamResponse.status,
        error: upstreamMessage,
        errorAr: 'تعذر الحصول على رد من المزود حالياً، سيتم التحويل للبديل المتاح.',
      });
      return;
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
    const reply =
      messageObj && typeof messageObj.content === 'string'
        ? messageObj.content.trim()
        : '';

    res.status(200).json({
      ok: true,
      provider: providerRaw,
      model,
      reply,
      choices: parsed?.choices ?? [],
      usage: parsed?.usage,
    });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    res.status(isAbort ? 504 : 502).json({
      ok: false,
      provider: providerRaw,
      model,
      error: isAbort
        ? 'Upstream AI provider timed out'
        : err instanceof Error
          ? err.message
          : 'Network error reaching AI provider',
      errorAr: isAbort
        ? 'انتهت مهلة الاتصال بمزود الذكاء الاصطناعي، جرب مرة أخرى أو استخدم البديل المحلي.'
        : 'تعذر الاتصال بخادم الذكاء الاصطناعي.',
    });
  } finally {
    clearTimeout(timeout);
  }
}
