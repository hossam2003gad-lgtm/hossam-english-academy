import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomEvent } from 'livekit-client';
import { createInitialAppState } from '@/utils/scheduler';
import {
  createLiveVoiceController,
  encodePcm16ToWavBlob,
  evaluateEndOfUtteranceGraceMs,
  float32ToBase64Pcm16,
  pcm16Base64ToFloat32,
  shouldAcceptBargeIn,
  splitSentencesForStreaming,
  type LiveTranscriptTurn,
  type LiveVoiceTrack,
} from '@/utils/liveVoiceEngine';

describe('LiveVoiceEngine: EOU Turn Detector, Barge-In Guard, PCM Codecs & Track 0 Routing', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.resetModules();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('extends end-of-utterance grace (+1150ms) for trailing fillers and dangling connectors', () => {
    const unfinishedUtterances = [
      'I work in Cairo and',
      'I want to learn English because',
      'Yesterday I went to',
      'I practice every day, but',
      'So',
      'If',
      'Um',
      'uh...',
      'Actually',
      'I mean',
      'Let me...',
      'Let me think,',
      'Today I traded gold and...',
      'أقصد',
    ];

    for (const partial of unfinishedUtterances) {
      expect(evaluateEndOfUtteranceGraceMs(partial)).toBe(1150);
    }
  });

  it('returns 0ms extra grace delay when learner finishes a complete clause', () => {
    const completedUtterances = [
      '',
      '   ',
      'Hello',
      'Yes, I do',
      'I work in Cairo every day.',
      'I want to improve my English for work',
      'My stop loss was safe!',
      'How are you doing today?',
    ];

    for (const complete of completedUtterances) {
      expect(evaluateEndOfUtteranceGraceMs(complete)).toBe(0);
    }
  });

  it('filters sub-threshold noise artifacts while allowing <50ms real spoken barge-in', () => {
    // Sub-threshold mic clicks / noise artifacts -> ignored
    expect(shouldAcceptBargeIn('', 0)).toBe(false);
    expect(shouldAcceptBargeIn('', 120)).toBe(false);
    expect(shouldAcceptBargeIn('a', 179)).toBe(false);
    expect(shouldAcceptBargeIn('...', 95)).toBe(false);

    // Real spoken words -> accepted immediately (<50ms)
    expect(shouldAcceptBargeIn('Wait', 30)).toBe(true);
    expect(shouldAcceptBargeIn('Stop', 20)).toBe(true);
    expect(shouldAcceptBargeIn('No', 45)).toBe(true);
    expect(shouldAcceptBargeIn('لا', 35)).toBe(true);

    // Sustained speech >= 180ms even before ASR text arrives -> accepted
    expect(shouldAcceptBargeIn('', 180)).toBe(true);
    expect(shouldAcceptBargeIn('a', 220)).toBe(true);
  });

  it('round-trips Float32 PCM <-> Base64 Int16 PCM and generates valid WAV headers', async () => {
    const samples = new Float32Array([-1.5, -0.5, 0, 0.5, 1.5]);
    const b64 = float32ToBase64Pcm16(samples);
    const decoded = pcm16Base64ToFloat32(b64);

    expect(decoded).toHaveLength(5);
    expect(decoded[0]).toBeCloseTo(-1, 3);
    expect(decoded[1]).toBeCloseTo(-0.5, 3);
    expect(decoded[2]).toBeCloseTo(0, 4);
    expect(decoded[3]).toBeCloseTo(0.5, 3);
    expect(decoded[4]).toBeCloseTo(1, 2);

    const wav = encodePcm16ToWavBlob(new Float32Array([0.1, -0.1, 0.25]), 16000);
    expect(wav.type).toBe('audio/wav');
    expect(wav.size).toBe(44 + 6);
    const header = new Uint8Array(await wav.arrayBuffer()).slice(0, 4);
    expect(String.fromCharCode(...header)).toBe('RIFF');

    expect(
      splitSentencesForStreaming(
        'Welcome back to your English studio. Let us practice speaking clearly today. Ok.',
      ),
    ).toEqual([
      'Welcome back to your English studio.',
      'Let us practice speaking clearly today. Ok.',
    ]);
  });

  it('falls back seamlessly from unconfigured /api/livekit-token and /api/live-token to hybrid-vad in <100ms', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/livekit-token')) {
        return new Response(
          JSON.stringify({
            ok: false,
            configured: false,
            fallbackMode: 'gemini-live-or-vad',
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }
      if (url.includes('/api/live-token')) {
        return new Response(
          JSON.stringify({
            ok: false,
            configured: false,
            fallbackMode: 'hybrid-vad',
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        );
      }
      return new Response(JSON.stringify({ ok: false }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    vi.stubGlobal('fetch', fetchMock);

    const observedTracks: Array<{ track: LiveVoiceTrack; label: string }> = [];
    const errors: string[] = [];

    const controller = createLiveVoiceController({
      state: createInitialAppState(),
      mode: 'daily_chat',
      onTrackChange: (track, label) => {
        observedTracks.push({ track, label });
      },
      onError: (err) => errors.push(err),
    });

    const t0 = performance.now();
    await controller.start();
    const elapsedMs = performance.now() - t0;

    expect(elapsedMs).toBeLessThan(100);
    expect(errors).toHaveLength(0);
    expect(controller.getTrack()).toBe('hybrid-vad');
    expect(observedTracks).toEqual([
      {
        track: 'hybrid-vad',
        label: 'مكالمة مجانية + كاشف نهاية الجملة (EOU)',
      },
    ]);
    expect(
      fetchMock.mock.calls.some(([u]) => String(u).includes('/api/livekit-token')),
    ).toBe(true);
    expect(
      fetchMock.mock.calls.some(([u]) => String(u).includes('/api/live-token')),
    ).toBe(true);

    await controller.stop();
  });

  it('connects Track 0 (livekit-webrtc) when /api/livekit-token returns a valid JWT and handles transcripts, data, and clean disconnect', async () => {
    const handlers = new Map<string, Array<(...args: unknown[]) => void>>();
    const setMicrophoneEnabled = vi.fn().mockResolvedValue(undefined);
    const publishData = vi.fn().mockResolvedValue(undefined);
    const connectSpy = vi.fn().mockResolvedValue(undefined);
    const disconnectSpy = vi.fn().mockResolvedValue(undefined);
    const startAudioSpy = vi.fn().mockResolvedValue(undefined);

    class MockRoom {
      localParticipant = {
        identity: 'learner-hossam',
        setMicrophoneEnabled,
        publishData,
      };
      on(event: string, cb: (...args: unknown[]) => void) {
        const list = handlers.get(event) ?? [];
        list.push(cb);
        handlers.set(event, list);
        return this;
      }
      removeAllListeners() {
        handlers.clear();
        return this;
      }
      connect = connectSpy;
      startAudio = startAudioSpy;
      disconnect = disconnectSpy;
    }

    vi.doMock('livekit-client', async (importOriginal) => {
      const actual = await importOriginal<typeof import('livekit-client')>();
      return {
        ...actual,
        Room: MockRoom,
      };
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            ok: true,
            configured: true,
            url: 'wss://hossam.livekit.cloud',
            token: 'eyJhbGciOiJIUzI1NiJ9.mock.sig',
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          },
        ),
      ),
    );

    const { createLiveVoiceController: createFreshController } = await import(
      '@/utils/liveVoiceEngine'
    );

    const observedTracks: Array<{ track: LiveVoiceTrack; label: string }> = [];
    const observedTurns: LiveTranscriptTurn[][] = [];
    const controller = createFreshController({
      state: createInitialAppState(),
      mode: 'roleplay',
      roleplayScenarioTitleEn: 'Docker Deploy Standup',
      onTrackChange: (track, label) => observedTracks.push({ track, label }),
      onTranscriptChange: (turns) => observedTurns.push(turns),
    });

    await controller.start();

    expect(controller.getTrack()).toBe('livekit-webrtc');
    expect(observedTracks).toEqual([
      {
        track: 'livekit-webrtc',
        label: 'LiveKit WebRTC Ultra-Low Latency',
      },
    ]);
    expect(connectSpy).toHaveBeenCalledWith(
      'wss://hossam.livekit.cloud',
      'eyJhbGciOiJIUzI1NiJ9.mock.sig',
    );
    expect(setMicrophoneEnabled).toHaveBeenCalledWith(true, {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    });

    // Simulate incoming LiveKit TranscriptionReceived & DataReceived from AI worker
    const txHandlers = handlers.get(RoomEvent.TranscriptionReceived) ?? [];
    txHandlers.forEach((fn) =>
      fn(
        [
          {
            id: 'seg-1',
            text: 'Welcome back Hossam! Ready to practice?',
            language: 'en',
            startTime: 0,
            endTime: 1,
            final: true,
            firstReceivedTime: 0,
            lastReceivedTime: 1,
          },
        ],
        { identity: 'ai-agent-worker' },
      ),
    );

    const dataHandlers = handlers.get(RoomEvent.DataReceived) ?? [];
    dataHandlers.forEach((fn) =>
      fn(
        new TextEncoder().encode(
          JSON.stringify({
            type: 'transcript',
            role: 'assistant',
            textEn: 'Try telling me one sentence about your server setup.',
            textAr: 'جرّب قول جملة واحدة عن إعداد الخادم.',
            final: true,
          }),
        ),
      ),
    );

    expect(controller.getTranscript().length).toBe(2);
    expect(observedTurns[observedTurns.length - 1][1].textAr).toContain(
      'إعداد الخادم',
    );

    await controller.sendTextTurn('Our Docker container is running smoothly.');
    expect(publishData).toHaveBeenCalled();

    await controller.stop();
    expect(disconnectSpy).toHaveBeenCalledWith(true);
    expect(controller.getPhase()).toBe('idle');
  });
});
