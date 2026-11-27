import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TokenVerifier } from 'livekit-server-sdk';
import {
  LIVEKIT_FALLBACK_MODE,
  clearLiveKitTokenRateLimitCache,
  mintLiveKitTokenHandler,
  sanitizeLiveKitUrl,
} from '../livekit-token';

function createMockRes() {
  const payload: {
    status?: number;
    headers: Record<string, string>;
    body?: Record<string, unknown>;
  } = { headers: {} };
  const res = {
    status(code: number) {
      payload.status = code;
      return res;
    },
    setHeader(name: string, value: string) {
      payload.headers[name.toLowerCase()] = value;
    },
    json(data: unknown) {
      payload.body = data as Record<string, unknown>;
    },
    end: vi.fn(),
  };
  return { payload, res };
}

describe('/api/livekit-token Endpoint & Security', () => {
  const origUrl = process.env.LIVEKIT_URL;
  const origKey = process.env.LIVEKIT_API_KEY;
  const origSecret = process.env.LIVEKIT_API_SECRET;

  beforeEach(() => {
    clearLiveKitTokenRateLimitCache();
    delete process.env.LIVEKIT_URL;
    delete process.env.LIVEKIT_API_KEY;
    delete process.env.LIVEKIT_API_SECRET;
  });

  afterEach(() => {
    if (origUrl !== undefined) process.env.LIVEKIT_URL = origUrl;
    else delete process.env.LIVEKIT_URL;
    if (origKey !== undefined) process.env.LIVEKIT_API_KEY = origKey;
    else delete process.env.LIVEKIT_API_KEY;
    if (origSecret !== undefined) process.env.LIVEKIT_API_SECRET = origSecret;
    else delete process.env.LIVEKIT_API_SECRET;
    vi.restoreAllMocks();
  });

  it('returns HTTP 200 fallback contract cleanly when LiveKit env vars are unconfigured', async () => {
    const resMock = createMockRes();
    await mintLiveKitTokenHandler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.9.0.1' },
        body: { learnerName: 'حسام', lessonId: 'lesson-1' },
      },
      resMock.res,
    );

    expect(resMock.payload.status).toBe(200);
    expect(resMock.payload.body).toMatchObject({
      ok: false,
      configured: false,
      fallbackMode: LIVEKIT_FALLBACK_MODE,
    });
    expect(resMock.payload.body?.token).toBeUndefined();
  });

  it('mints a signed LiveKit JWT with roomJoin/canPublish/canSubscribe and participant metadata without leaking secret', async () => {
    const testKey = 'API_HOSSAM_KEY_12345';
    const testSecret = 'SECRET_HOSSAM_ULTRA_LONG_KEY_987654321';
    process.env.LIVEKIT_URL = 'wss://hossam-coach.livekit.cloud';
    process.env.LIVEKIT_API_KEY = testKey;
    process.env.LIVEKIT_API_SECRET = testSecret;

    const resMock = createMockRes();
    await mintLiveKitTokenHandler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.9.0.2' },
        body: {
          learnerName: 'Hossam',
          lessonId: 'a0-day-3',
          dailyMood: 'energized',
          mode: 'roleplay',
          roleplayScenarioTitleEn: 'XAUUSD Trade Review Standup',
        },
      },
      resMock.res,
    );

    expect(resMock.payload.status).toBe(200);
    expect(resMock.payload.body?.ok).toBe(true);
    expect(resMock.payload.body?.configured).toBe(true);
    expect(resMock.payload.body?.url).toBe('wss://hossam-coach.livekit.cloud');
    expect(resMock.payload.body?.source).toBe('server');

    const serialized = JSON.stringify(resMock.payload.body);
    expect(serialized).not.toContain(testSecret);

    const jwt = String(resMock.payload.body?.token);
    const verifier = new TokenVerifier(testKey, testSecret);
    const claims = await verifier.verify(jwt);

    expect(claims.video?.roomJoin).toBe(true);
    expect(claims.video?.canPublish).toBe(true);
    expect(claims.video?.canSubscribe).toBe(true);
    expect(claims.video?.room).toBe(resMock.payload.body?.roomName);
    expect(claims.name).toBe('Hossam');

    const parsedMeta = JSON.parse(claims.metadata ?? '{}') as Record<string, string>;
    expect(parsedMeta).toMatchObject({
      learnerName: 'Hossam',
      lessonId: 'a0-day-3',
      dailyMood: 'energized',
      mode: 'roleplay',
      roleplayScenarioTitleEn: 'XAUUSD Trade Review Standup',
    });
  });

  it('validates LiveKit URL schemes safely, supports BYOK override when server unset, and scrubs errors', async () => {
    expect(sanitizeLiveKitUrl('wss://demo.livekit.cloud/')).toBe('wss://demo.livekit.cloud');
    expect(sanitizeLiveKitUrl('ws://localhost:7880')).toBe('ws://localhost:7880');
    expect(sanitizeLiveKitUrl('https://evil.example.com')).toBeNull();
    expect(sanitizeLiveKitUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeLiveKitUrl('wss://user:pass@demo.livekit.cloud')).toBeNull();

    // Unsafe URL in request override falls back cleanly with HTTP 200 unconfigured
    const unsafeOverride = createMockRes();
    await mintLiveKitTokenHandler(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.9.0.3' },
        body: {
          livekitUrl: 'https://not-websocket.example.com',
          livekitApiKey: 'API_BYOK_1234',
          livekitApiSecret: 'BYOK_SECRET_12345678',
        },
      },
      unsafeOverride.res,
    );
    expect(unsafeOverride.payload.status).toBe(200);
    expect(unsafeOverride.payload.body?.configured).toBe(false);

    // Signing error scrubs API key & secret
    process.env.LIVEKIT_URL = 'wss://demo.livekit.cloud';
    process.env.LIVEKIT_API_KEY = 'APIRAWKEY12345';
    process.env.LIVEKIT_API_SECRET = 'RAWSECRET987654321';

    const failMock = createMockRes();
    await mintLiveKitTokenHandler(
      { method: 'POST', headers: { 'x-forwarded-for': '10.9.0.4' }, body: {} },
      failMock.res,
      {
        createJwt: async () => {
          throw new Error('Sign failed for APIRAWKEY12345 and RAWSECRET987654321');
        },
      },
    );
    expect(failMock.payload.status).toBe(502);
    expect(failMock.payload.body?.fallbackMode).toBe(LIVEKIT_FALLBACK_MODE);
    expect(String(failMock.payload.body?.error)).not.toContain('APIRAWKEY12345');
    expect(String(failMock.payload.body?.error)).not.toContain('RAWSECRET987654321');

    // Unsupported HTTP method -> 405
    const methodMock = createMockRes();
    await mintLiveKitTokenHandler(
      { method: 'DELETE', headers: { 'x-forwarded-for': '10.9.0.5' } },
      methodMock.res,
    );
    expect(methodMock.payload.status).toBe(405);
  });
});
