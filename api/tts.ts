/**
 * Vercel Serverless Function & Local Vite Dev Proxy:
 * High-quality Natural Female Neural English TTS powered by Microsoft Edge Online Neural Voices.
 * Strictly restricted to curated female Neural English voices (Ava, Aria, Jenny, Sonia, Libby).
 */

import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { IsomorphicDRM } from 'edge-tts-universal';

const require = createRequire(import.meta.url);

export const ALLOWED_FEMALE_NEURAL_VOICES = [
  'en-US-AvaNeural',
  'en-US-AriaNeural',
  'en-US-JennyNeural',
  'en-GB-SoniaNeural',
  'en-GB-LibbyNeural',
  'ar-SA-ZariyahNeural',
  'ar-EG-SalmaNeural',
  'ar-AE-FatimaNeural',
] as const;

export type AllowedFemaleNeuralVoice = (typeof ALLOWED_FEMALE_NEURAL_VOICES)[number];

export const DEFAULT_NEURAL_FEMALE_VOICE: AllowedFemaleNeuralVoice = 'en-US-AvaNeural';

const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const CHROMIUM_FULL_VERSION = '143.0.3650.75';
const CHROMIUM_MAJOR_VERSION = CHROMIUM_FULL_VERSION.split('.')[0];
const SEC_MS_GEC_VERSION = `1-${CHROMIUM_FULL_VERSION}`;
const EDGE_TTS_WSS_BASE =
  'wss://api.msedgeservices.com/tts/cognitiveservices/websocket/v1';
const VOICE_LIST_HEAD_URL = `https://speech.platform.bing.com/consumer/speech/synthesize/readaloud/voices/list?trustedclienttoken=${TRUSTED_CLIENT_TOKEN}`;
const WIN_EPOCH_SECONDS = 11644473600n;
const CACHE_LIMIT = 120;

const audioCache = new Map<string, Buffer>();
let cachedClockSkewMs = 0;
let clockSkewSynced = false;
let persistedEdgeCookies = '';

interface TtsRequestLike {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface TtsResponseLike {
  status(code: number): TtsResponseLike;
  setHeader(name: string, value: string): void;
  json(payload: unknown): void;
  end(chunk?: string | Uint8Array): void;
}

interface WsSocketLike {
  on(event: 'open', listener: () => void): void;
  on(event: 'message', listener: (data: Buffer | string, isBinary: boolean) => void): void;
  on(
    event: 'unexpected-response',
    listener: (
      req: unknown,
      res: { statusCode?: number; headers?: Record<string, string | string[] | undefined> },
    ) => void,
  ): void;
  on(event: 'error', listener: (err: Error) => void): void;
  on(event: 'close', listener: () => void): void;
  send(data: string): void;
  close(): void;
}

type WsCtorLike = new (
  url: string,
  options?: { headers?: Record<string, string> },
) => WsSocketLike;

function getAllowedVoice(raw: string | undefined): AllowedFemaleNeuralVoice | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return DEFAULT_NEURAL_FEMALE_VOICE;
  const matched = ALLOWED_FEMALE_NEURAL_VOICES.find(
    (v) => v.toLowerCase() === trimmed.toLowerCase(),
  );
  return matched ?? null;
}

function normalizeRateParam(raw: unknown): string {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    const pct = Math.round((raw - 1) * 100);
    const clamped = Math.min(35, Math.max(-40, pct));
    return `${clamped >= 0 ? '+' : ''}${clamped}%`;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^[+-]?\d{1,2}%$/.test(trimmed)) {
      const num = Number.parseInt(trimmed.replace('%', ''), 10);
      const clamped = Math.min(35, Math.max(-40, num));
      return `${clamped >= 0 ? '+' : ''}${clamped}%`;
    }
    const numeric = Number.parseFloat(trimmed);
    if (Number.isFinite(numeric) && numeric >= 0.4 && numeric <= 2.0) {
      return normalizeRateParam(numeric);
    }
  }
  return '-5%';
}

function sanitizeSpeechText(raw: string): string {
  return raw
    .replace(/[*_`#🔊🎤✅❌💡👩🎧🎙️🧠🔄📌📊🎯☕✈️🤝]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateSecMsGecBigInt(adjustedMs: number): string {
  const unixSec = BigInt(Math.floor(adjustedMs / 1000));
  const winSec = unixSec + WIN_EPOCH_SECONDS;
  const roundedWinSec = winSec - (winSec % 300n);
  const ticks = roundedWinSec * 10000000n;
  return crypto
    .createHash('sha256')
    .update(`${ticks.toString()}${TRUSTED_CLIENT_TOKEN}`, 'ascii')
    .digest('hex')
    .toUpperCase();
}

function formatEdgeTimestamp(ms: number): string {
  return new Date(ms)
    .toUTCString()
    .replace('GMT', 'GMT+0000 (Coordinated Universal Time)');
}

async function syncServerClockSkew(): Promise<void> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(VOICE_LIST_HEAD_URL, {
        method: 'HEAD',
        signal: controller.signal,
      });
      const serverDateHeader = res.headers.get('date');
      if (serverDateHeader) {
        const parsedMs = Date.parse(serverDateHeader);
        if (Number.isFinite(parsedMs)) {
          cachedClockSkewMs = parsedMs - Date.now();
          clockSkewSynced = true;
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Non-fatal; fallback uses local clock or response date on 403 retry
  }
}

function setCachedAudio(key: string, buf: Buffer): void {
  if (audioCache.has(key)) {
    audioCache.delete(key);
  } else if (audioCache.size >= CACHE_LIMIT) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(key, buf);
}

async function runEdgeTtsSynthesisOnce(
  text: string,
  voice: AllowedFemaleNeuralVoice,
  rate: string,
): Promise<Buffer> {
  const WebSocketClient = require('ws') as WsCtorLike;
  const adjustedMs = Date.now() + cachedClockSkewMs;
  const secMsGec = generateSecMsGecBigInt(adjustedMs);
  const connectionId = crypto.randomUUID().replace(/-/g, '');
  const muid = IsomorphicDRM.generateMuid();
  const locale = voice.startsWith('ar-')
    ? voice.slice(0, 5)
    : voice.startsWith('en-GB')
      ? 'en-GB'
      : 'en-US';

  const wssUrl =
    `${EDGE_TTS_WSS_BASE}?Ocp-Apim-Subscription-Key=${TRUSTED_CLIENT_TOKEN}` +
    `&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}&ConnectionId=${connectionId}`;

  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let settled = false;
    const cookieHeader = persistedEdgeCookies
      ? `muid=${muid}; ${persistedEdgeCookies}`
      : `muid=${muid};`;

    const ws = new WebSocketClient(wssUrl, {
      headers: {
        'User-Agent': `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0`,
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'Accept-Language': 'en-US,en;q=0.9',
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Cookie: cookieHeader,
      },
    });

    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      try {
        ws.close();
      } catch {
        // Ignore close error on timeout
      }
      reject(new Error('Edge TTS WebSocket timed out'));
    }, 9000);

    const finishSuccess = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      try {
        ws.close();
      } catch {
        // Ignore close error
      }
      const combined = Buffer.concat(chunks);
      if (combined.length === 0) {
        reject(new Error('No audio bytes returned by Edge TTS'));
        return;
      }
      resolve(combined);
    };

    const finishError = (err: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      try {
        ws.close();
      } catch {
        // Ignore close error
      }
      reject(err);
    };

    ws.on('unexpected-response', (_req, res) => {
      const dateHeader = res.headers?.date;
      const dateStr = Array.isArray(dateHeader) ? dateHeader[0] : dateHeader;
      if (dateStr) {
        const parsedMs = Date.parse(dateStr);
        if (Number.isFinite(parsedMs)) {
          cachedClockSkewMs = parsedMs - Date.now();
          clockSkewSynced = true;
        }
      }
      const setCookie = res.headers?.['set-cookie'];
      if (setCookie) {
        const list = Array.isArray(setCookie) ? setCookie : [setCookie];
        const pairs = list
          .map((entry) => entry.split(';')[0]?.trim())
          .filter(Boolean);
        if (pairs.length > 0) {
          persistedEdgeCookies = pairs.join('; ');
        }
      }
      const err = new Error(`Edge TTS handshake rejected (${res.statusCode ?? 502})`) as Error & {
        statusCode?: number;
      };
      err.statusCode = res.statusCode;
      finishError(err);
    });

    ws.on('error', (err) => {
      finishError(err instanceof Error ? err : new Error('Edge TTS WebSocket error'));
    });

    ws.on('open', () => {
      const ts = formatEdgeTimestamp(Date.now() + cachedClockSkewMs);
      const speechConfig = JSON.stringify({
        context: {
          synthesis: {
            audio: {
              metadataoptions: {
                sentenceBoundaryEnabled: 'false',
                wordBoundaryEnabled: 'false',
              },
              outputFormat: 'audio-24khz-48kbitrate-mono-mp3',
            },
          },
        },
      });

      ws.send(
        `X-Timestamp:${ts}\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n${speechConfig}\r\n`,
      );

      const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${locale}'><voice name='${voice}'><prosody pitch='+0Hz' rate='${rate}' volume='+0%'>${escapeXml(text)}</prosody></voice></speak>`;
      const reqId = crypto.randomUUID().replace(/-/g, '');
      ws.send(
        `X-RequestId:${reqId}\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:${ts}Z\r\nPath:ssml\r\n\r\n${ssml}`,
      );
    });

    ws.on('message', (raw, isBinary) => {
      if (!isBinary) {
        const textMsg = typeof raw === 'string' ? raw : raw.toString('utf-8');
        if (textMsg.includes('Path:turn.end')) {
          finishSuccess();
        }
        return;
      }

      const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(raw);
      if (buf.length < 2) return;
      const headerLen = buf.readUInt16BE(0);
      if (headerLen + 2 >= buf.length) return;
      const headerStr = buf.subarray(2, headerLen + 2).toString('utf-8');
      if (headerStr.includes('Path:audio')) {
        chunks.push(buf.subarray(headerLen + 2));
      }
    });

    ws.on('close', () => {
      if (!settled) {
        if (chunks.length > 0) {
          finishSuccess();
        } else {
          finishError(new Error('Edge TTS WebSocket closed before audio completed'));
        }
      }
    });
  });
}

function splitTtsChunks(text: string, maxChars = 175): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = word.slice(0, maxChars);
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function synthesizeGoogleFemaleBackup(
  text: string,
  voice: AllowedFemaleNeuralVoice,
): Promise<Buffer> {
  const locale = voice.startsWith('ar-')
    ? 'ar'
    : voice.startsWith('en-GB')
      ? 'en-GB'
      : 'en-US';
  const chunks = splitTtsChunks(text, 175);
  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${locale}&client=tw-ob&q=${encodeURIComponent(chunk)}`;
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });
      if (!res.ok) {
        throw new Error(`Google TTS fallback HTTP ${res.status}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > 0) buffers.push(buf);
    } finally {
      clearTimeout(timer);
    }
  }
  const combined = Buffer.concat(buffers);
  if (combined.length === 0) {
    throw new Error('Google TTS fallback returned empty audio');
  }
  return combined;
}

export async function synthesizeNeuralFemaleSpeech(options: {
  text: string;
  voice?: AllowedFemaleNeuralVoice;
  rate?: string;
}): Promise<Buffer> {
  const voice = options.voice ?? DEFAULT_NEURAL_FEMALE_VOICE;
  const rate = options.rate ?? '-5%';
  const cacheKey = `${voice}|${rate}|${options.text}`;
  const cached = audioCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  if (!clockSkewSynced) {
    await syncServerClockSkew();
  }

  let audioBuf: Buffer;
  try {
    audioBuf = await runEdgeTtsSynthesisOnce(options.text, voice, rate);
  } catch (err) {
    const statusCode = (err as { statusCode?: number }).statusCode;
    if (statusCode === 403) {
      await syncServerClockSkew();
      try {
        audioBuf = await runEdgeTtsSynthesisOnce(options.text, voice, rate);
      } catch {
        audioBuf = await synthesizeGoogleFemaleBackup(options.text, voice);
      }
    } else {
      audioBuf = await synthesizeGoogleFemaleBackup(options.text, voice);
    }
  }

  setCachedAudio(cacheKey, audioBuf);
  return audioBuf;
}

function parseParams(req: TtsRequestLike): {
  text: string;
  voiceRaw: string;
  rateRaw: unknown;
} {
  const queryParams: Record<string, string> = {};
  if (req.url && req.url.includes('?')) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      parsed.searchParams.forEach((v, k) => {
        queryParams[k] = v;
      });
    } catch {
      // Ignore malformed URL query
    }
  }
  if (req.query) {
    for (const [k, v] of Object.entries(req.query)) {
      if (typeof v === 'string') {
        queryParams[k] = v;
      } else if (Array.isArray(v) && typeof v[0] === 'string') {
        queryParams[k] = v[0];
      }
    }
  }

  let bodyObj: Record<string, unknown> = {};
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      bodyObj = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      bodyObj = {};
    }
  } else if (req.body && typeof req.body === 'object') {
    bodyObj = req.body as Record<string, unknown>;
  }

  const text =
    (typeof bodyObj.text === 'string' ? bodyObj.text : undefined) ??
    queryParams.text ??
    '';
  const voiceRaw =
    (typeof bodyObj.voice === 'string' ? bodyObj.voice : undefined) ??
    queryParams.voice ??
    '';
  const rateRaw = bodyObj.rate ?? queryParams.rate;

  return { text, voiceRaw, rateRaw };
}

export default async function handler(
  req: TtsRequestLike,
  res: TtsResponseLike,
): Promise<void> {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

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

  const { text: rawText, voiceRaw, rateRaw } = parseParams(req);
  const voice = getAllowedVoice(voiceRaw);
  if (!voice) {
    res.status(400).json({
      ok: false,
      error: `Voice "${voiceRaw}" is not in the permitted female Neural English voices list.`,
      errorAr: 'يُسمح فقط بالأصوات النسائية الطبيعية المعتمدة.',
      allowedVoices: ALLOWED_FEMALE_NEURAL_VOICES,
    });
    return;
  }

  const text = sanitizeSpeechText(rawText);
  if (!text) {
    res.status(400).json({
      ok: false,
      error: 'text parameter is required.',
      errorAr: 'النص المطلوب نطقه مفقود.',
    });
    return;
  }

  const rate = normalizeRateParam(rateRaw);

  try {
    const audioBuffer = await synthesizeNeuralFemaleSpeech({ text, voice, rate });
    res.status(200);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Content-Length', String(audioBuffer.length));
    res.setHeader('X-TTS-Voice', voice);
    res.end(audioBuffer);
  } catch (err) {
    res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Edge Neural TTS upstream error',
      errorAr: 'تعذر توليد الصوت الطبيعي مؤقتاً، سيتم استخدام صوت المتصفح الأنثوي.',
    });
  }
}
