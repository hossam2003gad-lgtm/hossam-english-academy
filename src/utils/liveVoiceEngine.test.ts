import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RoomEvent } from 'livekit-client';
import { createInitialAppState } from '@/utils/scheduler';
import {
  createLiveVoiceController,
  encodePcm16ToWavBlob,
  evaluateEndOfUtteranceGraceMs,
  extractArabicSupportLine,
  extractIncrementalSpeechTranscript,
  extractSpeakableEnglishFromReply,
  float32ToBase64Pcm16,
  pcm16Base64ToFloat32,
  shouldAcceptBargeIn,
  splitSentencesForStreaming,
  stripMarkdownFormatting,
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

  it('extractIncrementalSpeechTranscript strictly isolates Turn 2 when cursor advances past Turn 1', () => {
    expect(extractIncrementalSpeechTranscript(undefined, 0)).toEqual({
      text: '',
      resultsLength: 0,
    });

    const turn1Results = [
      { isFinal: true, 0: { transcript: 'Hi how are you' } },
    ];
    const slice1 = extractIncrementalSpeechTranscript(turn1Results, 0);
    expect(slice1).toEqual({
      text: 'Hi how are you',
      resultsLength: 1,
    });

    // Chrome continuous=true keeps Turn 1 at index 0 and appends Turn 2 segments at indices 1..2
    const cumulativeTurn2Results = [
      { isFinal: true, 0: { transcript: 'Hi how are you' } },
      { isFinal: false, 0: { transcript: 'I am doing' } },
      { isFinal: true, 0: { transcript: 'great today' } },
    ];
    const slice2 = extractIncrementalSpeechTranscript(
      cumulativeTurn2Results,
      slice1.resultsLength,
    );
    expect(slice2).toEqual({
      text: 'I am doing great today',
      resultsLength: 3,
    });
    expect(slice2.text).not.toContain('Hi how are you');

    // Advancing cursor to resultsLength yields empty text without re-reading prior segments
    expect(extractIncrementalSpeechTranscript(cumulativeTurn2Results, slice2.resultsLength)).toEqual({
      text: '',
      resultsLength: 3,
    });

    // Out-of-bounds / negative cursors remain safe and deduplicate adjacent repeats
    expect(extractIncrementalSpeechTranscript(cumulativeTurn2Results, 99)).toEqual({
      text: '',
      resultsLength: 3,
    });
    expect(
      extractIncrementalSpeechTranscript(
        [
          { isFinal: true, 0: { transcript: 'Hello' } },
          { isFinal: true, 0: { transcript: 'hello' } },
          { isFinal: true, 0: { transcript: 'Hossam' } },
        ],
        -2,
      ),
    ).toEqual({
      text: 'Hello Hossam',
      resultsLength: 3,
    });
  });

  it('stripMarkdownFormatting, extractSpeakableEnglishFromReply, and extractArabicSupportLine strip ** leaks and avoid duplicated English in textAr', () => {
    expect(
      stripMarkdownFormatting('**Great job!** Use `let` and __never__ *panic* [guide](https://x.test) ✅'),
    ).toBe('Great job! Use let and never panic guide');
    expect(stripMarkdownFormatting("I'm ready to practice **every day**.")).toBe(
      "I'm ready to practice every day.",
    );

    const multilineReply =
      '**Hi Hossam!** How are you doing today?\n💡 **نصيحة:** قل **I am doing well** بثقة.';
    const multilineEn = extractSpeakableEnglishFromReply(multilineReply);
    const multilineAr = extractArabicSupportLine(multilineReply);
    expect(multilineEn).toBe('Hi Hossam! How are you doing today?');
    expect(multilineEn).not.toContain('**');
    expect(multilineAr).toBe('نصيحة: قل I am doing well بثقة.');
    expect(multilineAr).not.toContain('**');
    expect(multilineAr).not.toContain('Hi Hossam! How are you doing today?');

    const inlineReply = '**Hello!** How are you? *(قل: أنا بخير، وأنت؟)*';
    const inlineEn = extractSpeakableEnglishFromReply(inlineReply);
    const inlineAr = extractArabicSupportLine(inlineReply);
    expect(inlineEn).toBe('Hello! How are you?');
    expect(inlineAr).toBe('قل: أنا بخير، وأنت؟');
    expect(inlineAr).not.toContain('Hello!');
    expect(inlineAr).not.toContain('How are you?');
    expect(inlineAr).not.toContain('*');

    const coachedReply = "**Good morning!** Ready to practice?\n*(جاوب: I'm good, thank you.)*";
    expect(extractSpeakableEnglishFromReply(coachedReply)).toBe(
      'Good morning! Ready to practice?',
    );
    expect(extractArabicSupportLine(coachedReply)).toBe("جاوب: I'm good, thank you.");
  });

  it('strips astral emojis cleanly with zero U+FFFD replacement chars, zero lone surrogates, and zero ** across all 4 text cleaners (#173)', () => {
    const assertCleanUnicode = (value: string) => {
      expect(value).not.toContain('\uFFFD');
      expect(value).not.toMatch(/[\uD800-\uDFFF]/);
      expect(value).not.toContain('**');
      expect(value).not.toMatch(
        /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/u,
      );
    };

    const primaryInput = 'Hi! 😊 **Great!**';
    const strippedPrimary = stripMarkdownFormatting(primaryInput);
    expect(strippedPrimary).toBe('Hi! Great!');
    assertCleanUnicode(strippedPrimary);

    const streamedPrimary = splitSentencesForStreaming(primaryInput);
    expect(streamedPrimary).toEqual(['Hi! Great!']);
    streamedPrimary.forEach(assertCleanUnicode);

    const speakablePrimary = extractSpeakableEnglishFromReply(primaryInput);
    expect(speakablePrimary).toBe('Hi! Great!');
    assertCleanUnicode(speakablePrimary);
    expect(extractArabicSupportLine(primaryInput)).toBeUndefined();

    const multiEmojiInput =
      'Hi! 😊 **Great!** Let us practice speaking clearly today. 🚀🔥🇺🇸👍🏽👩‍💻\n💡 **نصيحة:** قل **I am doing well** 😊🚀🔥🇺🇸 بثقة.';
    const strippedMulti = stripMarkdownFormatting(multiEmojiInput);
    expect(strippedMulti).toBe(
      'Hi! Great! Let us practice speaking clearly today. نصيحة: قل I am doing well بثقة.',
    );
    assertCleanUnicode(strippedMulti);

    const speakableMulti = extractSpeakableEnglishFromReply(multiEmojiInput);
    expect(speakableMulti).toBe(
      'Hi! Great! Let us practice speaking clearly today.',
    );
    assertCleanUnicode(speakableMulti);

    const streamedMulti = splitSentencesForStreaming(speakableMulti);
    expect(streamedMulti).toEqual([
      'Hi! Great!',
      'Let us practice speaking clearly today.',
    ]);
    streamedMulti.forEach(assertCleanUnicode);

    const arabicMulti = extractArabicSupportLine(multiEmojiInput);
    expect(arabicMulti).toBe('نصيحة: قل I am doing well بثقة.');
    assertCleanUnicode(arabicMulti ?? '');

    const inlineEmojiReply =
      '**Great!** 😊 How are you today? 🚀🔥🇺🇸 *(قل: أنا بخير، وأنت؟ 😊🚀🔥🇺🇸)*';
    const inlineEn = extractSpeakableEnglishFromReply(inlineEmojiReply);
    const inlineAr = extractArabicSupportLine(inlineEmojiReply);
    expect(inlineEn).toBe('Great! How are you today?');
    expect(inlineAr).toBe('قل: أنا بخير، وأنت؟');
    assertCleanUnicode(inlineEn);
    assertCleanUnicode(inlineAr ?? '');

    // Also strip any pre-existing orphaned UTF-16 surrogates or U+FFFD
    const corruptedInput = 'Hi! \uDE0A **Great!** \uD83D \uFFFD\n💡 ممتاز \uDE0A\uFFFD';
    assertCleanUnicode(stripMarkdownFormatting(corruptedInput));
    splitSentencesForStreaming(corruptedInput).forEach(assertCleanUnicode);
    const speakableCorrupted = extractSpeakableEnglishFromReply(corruptedInput);
    expect(speakableCorrupted).toBe('Hi! Great!');
    assertCleanUnicode(speakableCorrupted);
    const arabicCorrupted = extractArabicSupportLine(corruptedInput);
    expect(arabicCorrupted).toBe('ممتاز');
    assertCleanUnicode(arabicCorrupted ?? '');
  });

  it('Track 2 controller with mocked webkitSpeechRecognition isolates Turn 1 and Turn 2 and pauses/resets stale buffer during AI speech', async () => {
    vi.resetModules();

    type SpeechRecEv = { results: ArrayLike<{ isFinal?: boolean; 0?: { transcript: string } }> };
    interface MockSpeechRecInstance {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: SpeechRecEv) => void) | null;
      onerror: ((ev: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
      abort: ReturnType<typeof vi.fn>;
    }

    const recInstances: MockSpeechRecInstance[] = [];
    class MockSpeechRecognition implements MockSpeechRecInstance {
      lang = 'en-US';
      continuous = false;
      interimResults = false;
      maxAlternatives = 1;
      onresult: ((ev: SpeechRecEv) => void) | null = null;
      onerror: ((ev: { error?: string }) => void) | null = null;
      onend: (() => void) | null = null;
      start = vi.fn();
      stop = vi.fn();
      abort = vi.fn();
      constructor() {
        recInstances.push(this);
      }
    }

    interface MockUtterance {
      text: string;
      lang: string;
      rate: number;
      pitch: number;
      voice: unknown;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
    }
    const spokenUtterances: MockUtterance[] = [];
    class MockSpeechSynthesisUtterance implements MockUtterance {
      text: string;
      lang = 'en-US';
      rate = 1;
      pitch = 1;
      voice: unknown = null;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    const mockSpeechSynthesis = {
      getVoices: () => [],
      cancel: vi.fn(),
      speak: vi.fn((u: MockUtterance) => {
        spokenUtterances.push(u);
      }),
    };

    let vadCallbacks: {
      onSpeechStart?: () => void;
      onSpeechEnd?: (audio: Float32Array) => void;
    } = {};

    vi.doMock('@ricky0123/vad-web', () => ({
      MicVAD: {
        new: vi.fn(async (opts: typeof vadCallbacks) => {
          vadCallbacks = opts;
          return {
            start: vi.fn().mockResolvedValue(undefined),
            pause: vi.fn().mockResolvedValue(undefined),
            destroy: vi.fn().mockResolvedValue(undefined),
          };
        }),
      },
    }));

    vi.stubGlobal('SpeechSynthesisUtterance', MockSpeechSynthesisUtterance);
    vi.stubGlobal('window', {
      webkitSpeechRecognition: MockSpeechRecognition,
      speechSynthesis: mockSpeechSynthesis,
    });
    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: vi.fn() }],
        }),
      },
    });

    const chatUserMessages: string[] = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/api/livekit-token')) {
        return new Response(
          JSON.stringify({ ok: false, configured: false, fallbackMode: 'gemini-live-or-vad' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/api/live-token')) {
        return new Response(
          JSON.stringify({ ok: false, configured: false, fallbackMode: 'hybrid-vad' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.includes('/api/tts')) {
        return new Response('unavailable', { status: 404 });
      }
      if (url.includes('/api/chat')) {
        const body = JSON.parse(String(init?.body ?? '{}')) as {
          messages?: Array<{ role: string; content: string }>;
        };
        const lastUser = [...(body.messages ?? [])].reverse().find((m) => m.role === 'user');
        const userMsg = lastUser?.content ?? '';
        chatUserMessages.push(userMsg);
        const reply =
          chatUserMessages.length === 1
            ? '**I am doing great, Hossam!** How was your morning? *(قل: أنا بخير وصباحي رائع)*'
            : '**Awesome!** Keep practicing **every single day**.\n💡 ممتاز جداً يا حسام!';
        return new Response(
          JSON.stringify({ ok: true, reply, provider: 'groq', model: 'llama-3.3-70b-versatile' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('{}', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { createInitialAppState: createFreshState } = await import('@/utils/scheduler');
    const { createLiveVoiceController: createFreshController } = await import(
      '@/utils/liveVoiceEngine'
    );

    const partialUserEvents: string[] = [];
    const controller = createFreshController({
      state: createFreshState(),
      mode: 'daily_chat',
      onLivePartialUserText: (txt) => partialUserEvents.push(txt),
    });

    await controller.start();

    // Opening greeting should pause initial SpeechRecognition (recInstances[0]) during AI playback
    await vi.waitFor(() => {
      expect(spokenUtterances.length).toBeGreaterThanOrEqual(1);
    });
    expect(controller.getPhase()).toBe('speaking');
    expect(recInstances[0].abort).toHaveBeenCalledTimes(1);

    // Simulated AI echo or stale result arriving while AI is speaking must be ignored
    recInstances[0].onresult?.({
      results: [{ isFinal: true, 0: { transcript: 'Hi Hossam I am listening' } }],
    });
    expect(partialUserEvents.filter((t) => t.includes('I am listening'))).toHaveLength(0);

    const finishPendingAiSpeech = async () => {
      await vi.waitFor(() => {
        while (spokenUtterances.length > 0) {
          const next = spokenUtterances.shift();
          next?.onend?.();
        }
        expect(controller.getPhase()).toBe('listening');
      });
    };

    // Finish AI opening greeting playback -> fresh SpeechRecognition session (recInstances[1]) starts
    await finishPendingAiSpeech();
    expect(recInstances.length).toBe(2);
    expect(recInstances[1].start).toHaveBeenCalledTimes(1);

    // Turn 1: User speaks "Hi how are you"
    recInstances[1].onresult?.({
      results: [{ isFinal: true, 0: { transcript: 'Hi how are you' } }],
    });
    vadCallbacks.onSpeechEnd?.(new Float32Array(1600));

    await vi.waitFor(() => {
      expect(chatUserMessages).toHaveLength(1);
      expect(spokenUtterances.length).toBeGreaterThanOrEqual(1);
    });
    expect(chatUserMessages[0]).toBe('Hi how are you');
    expect(recInstances[1].abort).toHaveBeenCalled();

    // Finish AI Turn 1 playback -> fresh SpeechRecognition session (recInstances[2]) starts
    await finishPendingAiSpeech();
    expect(recInstances.length).toBe(3);

    // Turn 2: User speaks a completely new phrase -> Turn 1 is NEVER concatenated into Turn 2
    recInstances[2].onresult?.({
      results: [{ isFinal: true, 0: { transcript: 'I work on cloud apps' } }],
    });
    vadCallbacks.onSpeechEnd?.(new Float32Array(1600));

    await vi.waitFor(() => {
      expect(chatUserMessages).toHaveLength(2);
    });
    expect(chatUserMessages[1]).toBe('I work on cloud apps');
    expect(chatUserMessages[1]).not.toContain('Hi how are you');

    await finishPendingAiSpeech();

    const turns = controller.getTranscript();
    const userTurns = turns.filter((t) => t.role === 'user');
    const aiTurns = turns.filter((t) => t.role === 'assistant');
    expect(userTurns.map((t) => t.textEn)).toEqual([
      'Hi how are you',
      'I work on cloud apps',
    ]);
    for (const aiTurn of aiTurns) {
      expect(aiTurn.textEn).not.toContain('**');
      if (aiTurn.textAr) {
        expect(aiTurn.textAr).not.toContain('**');
        expect(aiTurn.textAr).not.toContain('I am doing great');
        expect(aiTurn.textAr).not.toContain('Keep practicing');
      }
    }

    await controller.stop();
  });

  it('Track 2 advances cursor on cumulative SpeechRecognition results, deduplicates identical voice repeats within 1800ms, and clears partial buffer on sendTextTurn', async () => {
    vi.resetModules();

    type SpeechRecEv = { results: ArrayLike<{ isFinal?: boolean; 0?: { transcript: string } }> };
    interface MockSpeechRecInstance {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((ev: SpeechRecEv) => void) | null;
      onerror: ((ev: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: ReturnType<typeof vi.fn>;
      stop: ReturnType<typeof vi.fn>;
      abort: ReturnType<typeof vi.fn>;
    }

    const recInstances: MockSpeechRecInstance[] = [];
    class MockSpeechRecognition implements MockSpeechRecInstance {
      lang = 'en-US';
      continuous = false;
      interimResults = false;
      maxAlternatives = 1;
      onresult: ((ev: SpeechRecEv) => void) | null = null;
      onerror: ((ev: { error?: string }) => void) | null = null;
      onend: (() => void) | null = null;
      start = vi.fn();
      stop = vi.fn();
      abort = vi.fn();
      constructor() {
        recInstances.push(this);
      }
    }

    let vadCallbacks: {
      onSpeechEnd?: (audio: Float32Array) => void;
    } = {};

    vi.doMock('@ricky0123/vad-web', () => ({
      MicVAD: {
        new: vi.fn(async (opts: typeof vadCallbacks) => {
          vadCallbacks = opts;
          return {
            start: vi.fn().mockResolvedValue(undefined),
            pause: vi.fn().mockResolvedValue(undefined),
            destroy: vi.fn().mockResolvedValue(undefined),
          };
        }),
      },
    }));

    vi.stubGlobal('window', {
      webkitSpeechRecognition: MockSpeechRecognition,
    });
    vi.stubGlobal('navigator', {
      mediaDevices: {
        getUserMedia: vi.fn().mockResolvedValue({
          getTracks: () => [{ stop: vi.fn() }],
        }),
      },
    });

    const chatUserMessages: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/api/livekit-token')) {
          return new Response(
            JSON.stringify({ ok: false, configured: false, fallbackMode: 'gemini-live-or-vad' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.includes('/api/live-token')) {
          return new Response(
            JSON.stringify({ ok: false, configured: false, fallbackMode: 'hybrid-vad' }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        if (url.includes('/api/tts')) {
          return new Response('unavailable', { status: 404 });
        }
        if (url.includes('/api/chat')) {
          const body = JSON.parse(String(init?.body ?? '{}')) as {
            messages?: Array<{ role: string; content: string }>;
          };
          const lastUser = [...(body.messages ?? [])].reverse().find((m) => m.role === 'user');
          chatUserMessages.push(lastUser?.content ?? '');
          // Return Arabic-only coaching note so speakSentencesStreaming exits without restarting rec
          return new Response(
            JSON.stringify({
              ok: true,
              reply: 'ممتاز، واصل التحدث الآن.',
              provider: 'groq',
              model: 'llama-3.3-70b-versatile',
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }
        return new Response('{}', { status: 404 });
      }),
    );

    const { createInitialAppState: createFreshState } = await import('@/utils/scheduler');
    const { createLiveVoiceController: createFreshController } = await import(
      '@/utils/liveVoiceEngine'
    );

    const partialUserEvents: string[] = [];
    const controller = createFreshController({
      state: createFreshState(),
      mode: 'daily_chat',
      onLivePartialUserText: (txt) => partialUserEvents.push(txt),
    });

    await controller.start();

    await vi.waitFor(() => {
      expect(controller.getPhase()).toBe('listening');
      expect(recInstances.length).toBeGreaterThanOrEqual(1);
    });

    const activeRec = recInstances[recInstances.length - 1];

    // Turn 1: cumulative results[0]
    activeRec.onresult?.({
      results: [{ isFinal: true, 0: { transcript: 'Hi how are you' } }],
    });
    vadCallbacks.onSpeechEnd?.(new Float32Array(1600));

    await vi.waitFor(() => {
      expect(chatUserMessages).toHaveLength(1);
      expect(controller.getPhase()).toBe('listening');
    });
    expect(chatUserMessages[0]).toBe('Hi how are you');

    // Immediate identical voice repeat within 1800ms (even if re-emitted at index 1) must be deduplicated
    activeRec.onresult?.({
      results: [
        { isFinal: true, 0: { transcript: 'Hi how are you' } },
        { isFinal: true, 0: { transcript: '  hi   how are you ' } },
      ],
    });
    vadCallbacks.onSpeechEnd?.(new Float32Array(1600));
    await Promise.resolve();
    expect(chatUserMessages).toHaveLength(1);

    // Turn 2 on the SAME activeRec with cumulative results[0..2] must slice strictly after cursor
    activeRec.onresult?.({
      results: [
        { isFinal: true, 0: { transcript: 'Hi how are you' } },
        { isFinal: true, 0: { transcript: '  hi   how are you ' } },
        { isFinal: true, 0: { transcript: 'Tell me about Docker' } },
      ],
    });
    vadCallbacks.onSpeechEnd?.(new Float32Array(1600));

    await vi.waitFor(() => {
      expect(chatUserMessages).toHaveLength(2);
      expect(controller.getPhase()).toBe('listening');
    });
    expect(chatUserMessages[1]).toBe('Tell me about Docker');

    // Partial voice buffer before sendTextTurn must be cleared cleanly and never leak into Turn 3
    activeRec.onresult?.({
      results: [
        { isFinal: true, 0: { transcript: 'Hi how are you' } },
        { isFinal: true, 0: { transcript: '  hi   how are you ' } },
        { isFinal: true, 0: { transcript: 'Tell me about Docker' } },
        { isFinal: false, 0: { transcript: 'half spoken stray words' } },
      ],
    });
    await controller.sendTextTurn('Typed message instead');
    expect(partialUserEvents[partialUserEvents.length - 1]).toBe('');
    expect(chatUserMessages[2]).toBe('Typed message instead');

    await controller.stop();
  });
});
