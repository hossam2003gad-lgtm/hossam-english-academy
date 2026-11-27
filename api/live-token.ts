/**
 * Vercel Serverless Function: Ephemeral Gemini Live API Token Minter.
 * Mints short-lived v1alpha auth tokens for `models/gemini-3.8-live` using `@google/genai`
 * when `GEMINI_API_KEY` (or permitted BYOK key) is available, and falls back cleanly to
 * `{ ok: false, configured: false, fallbackMode: 'hybrid-vad' }` without ever exposing raw keys.
 */

import { GoogleGenAI, Modality, type AuthToken } from '@google/genai';

export const GEMINI_LIVE_MODEL = 'models/gemini-3.8-live';

interface LiveTokenRequestLike {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface LiveTokenResponseLike {
  status(code: number): LiveTokenResponseLike;
  setHeader(name: string, value: string): void;
  json(payload: unknown): void;
  end(chunk?: string): void;
}

export interface LiveTokenMintDeps {
  createToken?: (apiKey: string, model: string, expireTime: string, newSessionExpireTime: string) => Promise<AuthToken>;
}

const LIVE_TOKEN_WINDOW_MS = 60_000;
const LIVE_TOKEN_MAX_REQUESTS = 20;
const liveTokenIpHits = new Map<string, number[]>();

export function clearLiveTokenRateLimitCache(): void {
  liveTokenIpHits.clear();
}

function readEnv(name: string): string {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  return (proc?.env?.[name] ?? '').trim();
}

function firstSplitKey(raw: string): string {
  if (!raw) return '';
  for (const part of raw.split(/[\r\n,;]+/)) {
    const cleaned = part
      .trim()
      .replace(/^Bearer\s+/i, '')
      .replace(/^['"]|['"]$/g, '')
      .trim();
    if (cleaned) return cleaned;
  }
  return '';
}

function scrubKeyMaterial(text: string, rawKey?: string): string {
  let out = text
    .replace(/\bAIza[A-Za-z0-9_-]{6,}\b/g, '[REDACTED_GEMINI_KEY]')
    .replace(/\bgsk_[A-Za-z0-9_-]{6,}\b/g, '[REDACTED_KEY]')
    .replace(/\bsk-[A-Za-z0-9_-]{6,}\b/g, '[REDACTED_KEY]')
    .replace(/\bBearer\s+[A-Za-z0-9._~+/=-]{6,}/gi, 'Bearer [REDACTED_TOKEN]');
  if (rawKey && rawKey.length >= 6 && out.includes(rawKey)) {
    out = out.split(rawKey).join('[REDACTED_KEY]');
  }
  return out;
}

function extractIp(req: LiveTokenRequestLike): string {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  if (Array.isArray(fwd) && typeof fwd[0] === 'string' && fwd[0].trim()) {
    return fwd[0].split(',')[0].trim();
  }
  const realIp = req.headers?.['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) return realIp.trim();
  return req.socket?.remoteAddress?.trim() || 'anonymous';
}

function checkLiveTokenRateLimit(ip: string, nowMs = Date.now()): { allowed: boolean; retryAfterSec: number } {
  const cutoff = nowMs - LIVE_TOKEN_WINDOW_MS;
  const active = (liveTokenIpHits.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (active.length >= LIVE_TOKEN_MAX_REQUESTS) {
    const oldest = active[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + LIVE_TOKEN_WINDOW_MS - nowMs) / 1000));
    liveTokenIpHits.set(ip, active);
    return { allowed: false, retryAfterSec };
  }
  active.push(nowMs);
  liveTokenIpHits.set(ip, active);
  return { allowed: true, retryAfterSec: 0 };
}

function parseBodyObj(rawBody: unknown): Record<string, unknown> {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody) as unknown;
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return typeof rawBody === 'object' ? (rawBody as Record<string, unknown>) : {};
}

function extractByokKey(req: LiveTokenRequestLike, body: Record<string, unknown>): string {
  const allowByok = readEnv('ALLOW_BYOK_LIVE_TOKEN').toLowerCase() !== 'false';
  if (!allowByok) return '';
  const headerKey = req.headers?.['x-gemini-api-key'];
  const rawHeader = Array.isArray(headerKey) ? headerKey[0] : headerKey;
  const rawBodyKey = typeof body.apiKey === 'string' ? body.apiKey : '';
  return firstSplitKey(rawHeader ?? rawBodyKey ?? '');
}

async function defaultCreateToken(
  apiKey: string,
  model: string,
  expireTime: string,
  newSessionExpireTime: string,
): Promise<AuthToken> {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1alpha' },
  });

  return ai.authTokens.create({
    config: {
      uses: 1,
      expireTime,
      newSessionExpireTime,
      liveConnectConstraints: {
        model,
        config: {
          responseModalities: [Modality.AUDIO],
          temperature: 0.65,
        },
      },
      httpOptions: { apiVersion: 'v1alpha' },
    },
  });
}

export async function mintLiveTokenHandler(
  req: LiveTokenRequestLike,
  res: LiveTokenResponseLike,
  deps: LiveTokenMintDeps = {},
): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Gemini-Api-Key');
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

  const rate = checkLiveTokenRateLimit(extractIp(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec));
    res.status(429).json({
      ok: false,
      configured: false,
      fallbackMode: 'hybrid-vad',
      retryAfterSec: rate.retryAfterSec,
      error: 'Too many live token requests. Please retry shortly.',
      errorAr: 'طلبات كثيرة متتالية لرمز الصوت المباشر. انتظر لحظات وحاول مجدداً.',
    });
    return;
  }

  const body = parseBodyObj(req.body);
  const serverKey = firstSplitKey(readEnv('GEMINI_API_KEY') || readEnv('GEMINI_API_KEYS'));
  const byokKey = serverKey ? '' : extractByokKey(req, body);
  const resolvedKey = serverKey || byokKey;

  if (!resolvedKey) {
    res.status(200).json({
      ok: false,
      configured: false,
      fallbackMode: 'hybrid-vad',
      model: GEMINI_LIVE_MODEL,
      errorAr: 'خدمة Gemini Live غير مفعّلة على الخادم حالياً؛ سيتم استخدام الوضع الهجين (VAD + /api/chat + Neural TTS).',
    });
    return;
  }

  const now = Date.now();
  const expireTime = new Date(now + 30 * 60 * 1000).toISOString();
  const newSessionExpireTime = new Date(now + 2 * 60 * 1000).toISOString();
  const createFn = deps.createToken ?? defaultCreateToken;

  try {
    const authToken = await createFn(
      resolvedKey,
      GEMINI_LIVE_MODEL,
      expireTime,
      newSessionExpireTime,
    );

    const tokenName = typeof authToken?.name === 'string' ? authToken.name.trim() : '';
    if (!tokenName || tokenName === resolvedKey || tokenName.includes(resolvedKey)) {
      res.status(502).json({
        ok: false,
        configured: true,
        fallbackMode: 'hybrid-vad',
        error: 'Ephemeral token minting returned an invalid or unsafe token payload.',
        errorAr: 'تعذر إصدار رمز جلسة مؤقت آمن؛ سيتم استخدام الوضع الهجين.',
      });
      return;
    }

    res.status(200).json({
      ok: true,
      configured: true,
      token: tokenName,
      model: GEMINI_LIVE_MODEL,
      expiresAt: authToken.expireTime ?? expireTime,
      newSessionExpiresAt: authToken.newSessionExpireTime ?? newSessionExpireTime,
      uses: authToken.uses ?? 1,
      source: serverKey ? 'server' : 'byok',
    });
  } catch (err) {
    const rawErr = err instanceof Error ? err.message : 'Failed to mint ephemeral live token';
    res.status(502).json({
      ok: false,
      configured: true,
      fallbackMode: 'hybrid-vad',
      error: scrubKeyMaterial(rawErr, resolvedKey),
      errorAr: 'تعذر الاتصال بخدمة Gemini Live الآن؛ تم التبديل للوضع الهجين الآمن.',
    });
  }
}

export default async function handler(
  req: LiveTokenRequestLike,
  res: LiveTokenResponseLike,
): Promise<void> {
  await mintLiveTokenHandler(req, res);
}
