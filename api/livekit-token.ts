/**
 * Vercel Serverless Function & Local Vite Dev Middleware:
 * Mints short-lived LiveKit WebRTC room JWTs using `livekit-server-sdk`
 * when `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` are configured
 * (or supplied safely via request overrides when server env is unset).
 *
 * When unconfigured, returns HTTP 200 `{ ok: false, configured: false, fallbackMode: 'gemini-live-or-vad' }`
 * so the browser engine falls back in <100ms without errors or leaking secrets.
 */

import { AccessToken } from 'livekit-server-sdk';

export const LIVEKIT_FALLBACK_MODE = 'gemini-live-or-vad';

export interface LiveKitTokenRequestLike {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

export interface LiveKitTokenResponseLike {
  status(code: number): LiveKitTokenResponseLike;
  setHeader(name: string, value: string): void;
  json(payload: unknown): void;
  end(chunk?: string): void;
}

export interface LiveKitParticipantMetadata {
  learnerName: string;
  lessonId: string;
  dailyMood: 'energized' | 'steady' | 'tired';
  mode: 'daily_chat' | 'grammar_fix' | 'lesson_quiz' | 'roleplay';
  roleplayScenarioTitleEn: string;
  lessonTitleEn?: string;
  correctFormEn?: string;
}

export interface LiveKitTokenMintDeps {
  createJwt?: (params: {
    apiKey: string;
    apiSecret: string;
    roomName: string;
    identity: string;
    name: string;
    metadata: string;
  }) => Promise<string>;
}

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const ipHits = new Map<string, number[]>();

const ALLOWED_MOODS = new Set(['energized', 'steady', 'tired']);
const ALLOWED_MODES = new Set([
  'daily_chat',
  'grammar_fix',
  'lesson_quiz',
  'roleplay',
]);

export function clearLiveKitTokenRateLimitCache(): void {
  ipHits.clear();
}

function readEnv(name: string): string {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return (proc?.env?.[name] ?? '').trim();
}

function extractIp(req: LiveKitTokenRequestLike): string {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  if (Array.isArray(fwd) && typeof fwd[0] === 'string' && fwd[0].trim()) {
    return fwd[0].split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  return req.socket?.remoteAddress?.trim() || 'anonymous';
}

function checkRateLimit(
  ip: string,
  nowMs = Date.now(),
): { allowed: boolean; retryAfterSec: number } {
  const cutoff = nowMs - RATE_WINDOW_MS;
  const active = (ipHits.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (active.length >= RATE_MAX_REQUESTS) {
    const oldest = active[0] ?? nowMs;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_WINDOW_MS - nowMs) / 1000),
    );
    ipHits.set(ip, active);
    return { allowed: false, retryAfterSec };
  }
  active.push(nowMs);
  ipHits.set(ip, active);
  return { allowed: true, retryAfterSec: 0 };
}

function parseBodyObj(rawBody: unknown): Record<string, unknown> {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody) as unknown;
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return typeof rawBody === 'object' ? (rawBody as Record<string, unknown>) : {};
}

function readHeader(
  req: LiveKitTokenRequestLike,
  name: string,
): string {
  const val = req.headers?.[name.toLowerCase()];
  if (typeof val === 'string') return val.trim();
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0].trim();
  return '';
}

function sanitizeTextField(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
  return cleaned || fallback;
}

function sanitizeIdentifier(raw: unknown, maxLen: number, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
  return cleaned.length >= 2 ? cleaned : fallback;
}

/**
 * Validates that a supplied LiveKit WebSocket URL uses `wss://` or `ws://`
 * with no embedded credentials or dangerous schemes.
 */
export function sanitizeLiveKitUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 256) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'wss:' && parsed.protocol !== 'ws:') {
      return null;
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return null;
    }
    parsed.hash = '';
    return parsed.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function sanitizeCredential(raw: unknown, minLen: number, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (
    trimmed.length < minLen ||
    trimmed.length > maxLen ||
    /[\s\r\n\u0000-\u001F]/.test(trimmed)
  ) {
    return '';
  }
  return trimmed;
}

function scrubLiveKitSecrets(
  text: string,
  apiKey?: string,
  apiSecret?: string,
): string {
  let out = text
    .replace(/\bAPI[A-Za-z0-9]{8,}\b/g, '[REDACTED_LIVEKIT_KEY]')
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]{6,}/gi, 'Bearer [REDACTED_TOKEN]');
  if (apiSecret && apiSecret.length >= 6 && out.includes(apiSecret)) {
    out = out.split(apiSecret).join('[REDACTED_LIVEKIT_SECRET]');
  }
  if (apiKey && apiKey.length >= 6 && out.includes(apiKey)) {
    out = out.split(apiKey).join('[REDACTED_LIVEKIT_KEY]');
  }
  return out;
}

async function defaultCreateJwt(params: {
  apiKey: string;
  apiSecret: string;
  roomName: string;
  identity: string;
  name: string;
  metadata: string;
}): Promise<string> {
  const token = new AccessToken(params.apiKey, params.apiSecret, {
    identity: params.identity,
    name: params.name,
    metadata: params.metadata,
    ttl: '30m',
  });
  token.addGrant({
    room: params.roomName,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });
  return token.toJwt();
}

export async function mintLiveKitTokenHandler(
  req: LiveKitTokenRequestLike,
  res: LiveKitTokenResponseLike,
  deps: LiveKitTokenMintDeps = {},
): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, X-LiveKit-Url, X-LiveKit-Api-Key, X-LiveKit-Api-Secret',
  );
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({
      ok: false,
      error: 'Method not allowed. Use GET or POST.',
      errorAr: 'الطريقة غير مدعومة، استخدم GET أو POST.',
    });
    return;
  }

  const rate = checkRateLimit(extractIp(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    res.status(429).json({
      ok: false,
      configured: false,
      fallbackMode: LIVEKIT_FALLBACK_MODE,
      retryAfterSec: rate.retryAfterSec,
      error: 'Too many LiveKit token requests. Falling back temporarily.',
      errorAr: 'طلبات متكررة لرمز LiveKit؛ تم التبديل للوضع البديل مؤقتاً.',
    });
    return;
  }

  const body = parseBodyObj(req.body);

  const serverUrl = sanitizeLiveKitUrl(readEnv('LIVEKIT_URL'));
  const serverKey = sanitizeCredential(readEnv('LIVEKIT_API_KEY'), 4, 160);
  const serverSecret = sanitizeCredential(readEnv('LIVEKIT_API_SECRET'), 8, 256);
  const serverConfigured = Boolean(serverUrl && serverKey && serverSecret);

  const allowUserOverride =
    readEnv('ALLOW_BYOK_LIVEKIT_TOKEN').toLowerCase() !== 'false';

  let resolvedUrl = serverUrl;
  let resolvedKey = serverKey;
  let resolvedSecret = serverSecret;
  let source: 'server' | 'byok' = 'server';

  if (!serverConfigured && allowUserOverride) {
    const reqUrl = sanitizeLiveKitUrl(
      body.livekitUrl ?? body.url ?? readHeader(req, 'x-livekit-url'),
    );
    const reqKey = sanitizeCredential(
      body.livekitApiKey ?? readHeader(req, 'x-livekit-api-key'),
      4,
      160,
    );
    const reqSecret = sanitizeCredential(
      body.livekitApiSecret ?? readHeader(req, 'x-livekit-api-secret'),
      8,
      256,
    );

    if (reqUrl && reqKey && reqSecret) {
      resolvedUrl = reqUrl;
      resolvedKey = reqKey;
      resolvedSecret = reqSecret;
      source = 'byok';
    }
  }

  if (!resolvedUrl || !resolvedKey || !resolvedSecret) {
    res.status(200).json({
      ok: false,
      configured: false,
      fallbackMode: LIVEKIT_FALLBACK_MODE,
      errorAr:
        'خدمة LiveKit WebRTC غير مفعّلة على الخادم حالياً؛ سيتم استخدام Gemini Live أو الوضع المجاني (Silero VAD).',
    });
    return;
  }

  const rawMood = sanitizeTextField(body.dailyMood, 20, 'steady');
  const dailyMood = ALLOWED_MOODS.has(rawMood)
    ? (rawMood as LiveKitParticipantMetadata['dailyMood'])
    : 'steady';

  const rawMode = sanitizeTextField(body.mode, 30, 'daily_chat');
  const mode = ALLOWED_MODES.has(rawMode)
    ? (rawMode as LiveKitParticipantMetadata['mode'])
    : 'daily_chat';

  const metadataObj: LiveKitParticipantMetadata = {
    learnerName: sanitizeTextField(body.learnerName, 60, 'Hossam'),
    lessonId: sanitizeTextField(body.lessonId, 80, ''),
    dailyMood,
    mode,
    roleplayScenarioTitleEn: sanitizeTextField(
      body.roleplayScenarioTitleEn,
      120,
      '',
    ),
    ...(typeof body.lessonTitleEn === 'string' && body.lessonTitleEn.trim()
      ? { lessonTitleEn: sanitizeTextField(body.lessonTitleEn, 120) }
      : {}),
    ...(typeof body.correctFormEn === 'string' && body.correctFormEn.trim()
      ? { correctFormEn: sanitizeTextField(body.correctFormEn, 160) }
      : {}),
  };

  const suffix = Math.random().toString(36).slice(2, 8);
  const slug = sanitizeIdentifier(
    metadataObj.lessonId || mode,
    24,
    'daily-chat',
  );
  const roomName = sanitizeIdentifier(
    body.roomName,
    64,
    `hossam-coach-${slug}-${Date.now().toString(36)}`,
  );
  const identity = sanitizeIdentifier(
    body.identity,
    64,
    `learner-${sanitizeIdentifier(metadataObj.learnerName, 20, 'hossam')}-${suffix}`,
  );

  const createJwt = deps.createJwt ?? defaultCreateJwt;

  try {
    const token = await createJwt({
      apiKey: resolvedKey,
      apiSecret: resolvedSecret,
      roomName,
      identity,
      name: metadataObj.learnerName,
      metadata: JSON.stringify(metadataObj),
    });

    const cleanToken = typeof token === 'string' ? token.trim() : '';
    if (!cleanToken || cleanToken.includes(resolvedSecret)) {
      res.status(502).json({
        ok: false,
        configured: true,
        fallbackMode: LIVEKIT_FALLBACK_MODE,
        error: 'LiveKit token minting returned an invalid payload.',
        errorAr: 'تعذر إصدار رمز LiveKit آمن؛ تم التبديل للوضع البديل.',
      });
      return;
    }

    res.status(200).json({
      ok: true,
      configured: true,
      url: resolvedUrl,
      token: cleanToken,
      roomName,
      identity,
      metadata: metadataObj,
      source,
    });
  } catch (err) {
    const rawMsg =
      err instanceof Error ? err.message : 'Failed to sign LiveKit access token';
    res.status(502).json({
      ok: false,
      configured: true,
      fallbackMode: LIVEKIT_FALLBACK_MODE,
      error: scrubLiveKitSecrets(rawMsg, resolvedKey, resolvedSecret),
      errorAr: 'تعذر إنشاء جلسة LiveKit WebRTC الآن؛ تم التبديل للوضع البديل.',
    });
  }
}

export default async function handler(
  req: LiveKitTokenRequestLike,
  res: LiveKitTokenResponseLike,
): Promise<void> {
  await mintLiveKitTokenHandler(req, res);
}
