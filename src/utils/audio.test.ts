import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  NEURAL_FEMALE_VOICES,
  clearNeuralTtsCache,
  createMicAudioMonitor,
  diagnosePronunciationIssues,
  evaluateSpokenTranscript,
  extractEnglishForSpeech,
  getFemaleEnglishVoices,
  getSelectedVoiceLabelAr,
  normalizeSpeechWords,
  pickBestEnglishVoice,
  resolveNeuralFemaleVoice,
  speakBilingualText,
  speakEnglish,
  splitBilingualSpeechSegments,
  stopSpeaking,
} from '@/utils/audio';

function makeMockVoice(
  name: string,
  lang: string,
  localService = true,
): SpeechSynthesisVoice {
  return {
    default: false,
    lang,
    localService,
    name,
    voiceURI: name,
  };
}

function stubBrowserSpeech(voices: SpeechSynthesisVoice[]) {
  const spokenUtterances: Array<{
    text: string;
    lang: string;
    rate: number;
    pitch: number;
    voice: SpeechSynthesisVoice | null;
  }> = [];

  class MockUtterance {
    text: string;
    lang = '';
    rate = 1;
    pitch = 1;
    voice: SpeechSynthesisVoice | null = null;
    onstart: (() => void) | null = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }

  const speechSynthesis = {
    getVoices: () => voices,
    cancel: vi.fn(),
    speak: vi.fn((utt: MockUtterance) => {
      spokenUtterances.push({
        text: utt.text,
        lang: utt.lang,
        rate: utt.rate,
        pitch: utt.pitch,
        voice: utt.voice,
      });
    }),
  };

  vi.stubGlobal('window', { speechSynthesis });
  vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);

  return { speechSynthesis, spokenUtterances };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Audio speech extraction & pronunciation evaluation', () => {
  it('extracts clean English phrases from mixed Arabic+English coaching text', () => {
    const mixed = 'ممتاز يا حسام! حاول قول: I am learning English every morning! 👍';
    const extracted = extractEnglishForSpeech(mixed);
    expect(extracted).toContain('I am learning English every morning');
    expect(extracted).not.toContain('حسام');
  });

  it('expands common English contractions and strips punctuation during normalization', () => {
    expect(normalizeSpeechWords("I'm gonna practice! Don't worry.")).toEqual([
      'i',
      'am',
      'going',
      'to',
      'practice',
      'do',
      'not',
      'worry',
    ]);
  });

  it('scores pronunciation accurately even when speaker uses natural contractions', () => {
    const res = evaluateSpokenTranscript(
      'I am learning English every day',
      "I'm learning English every day",
    );
    expect(res.accuracyPct).toBe(100);
    expect(res.missedWords).toHaveLength(0);
    expect(res.feedbackAr).toContain('ممتاز');

    const partial = evaluateSpokenTranscript(
      'Please put the blue pen beside the paper',
      'Please put the paper',
    );
    expect(partial.accuracyPct).toBe(50);
    expect(partial.missedWords).toContain('blue');
    expect(partial.missedWords).toContain('pen');

    const empty = evaluateSpokenTranscript('Hello Hossam', '');
    expect(empty.accuracyPct).toBe(0);
  });

  it('equates Western and Arabic numeric percentages and ratios with spoken English words during dictation/speech scoring', () => {
    const pctWestern = evaluateSpokenTranscript(
      'I risk two point five percent per trade.',
      'I risk 2.5% per trade',
    );
    expect(pctWestern.accuracyPct).toBe(100);

    const pctArabic = evaluateSpokenTranscript(
      'I risk two point five percent per trade.',
      'I risk ٢٫٥٪ per trade',
    );
    expect(pctArabic.accuracyPct).toBe(100);

    const ratioEval = evaluateSpokenTranscript(
      'I use a one to three risk ratio.',
      'I use a 1:3 risk ratio',
    );
    expect(ratioEval.accuracyPct).toBe(100);

    const uptimeEval = evaluateSpokenTranscript(
      'Ninety-nine point nine percent uptime',
      '99.9% uptime',
    );
    expect(uptimeEval.accuracyPct).toBe(100);
    expect(
      evaluateSpokenTranscript('Ninety-nine point nine percent', '99.9%')
        .accuracyPct,
    ).toBe(100);

    expect(normalizeSpeechWords('-4.2%')).toEqual([
      'minus',
      'four',
      'point',
      'two',
      'percent',
    ]);

    // Grammar distinction: "percentage" should NOT falsely pass as "percent"
    const wrongForm = evaluateSpokenTranscript(
      'two point five percent',
      '2.5 percentage',
    );
    expect(wrongForm.accuracyPct).toBeLessThan(100);
  });
});

describe('Female English voice selection & male-voice exclusion', () => {
  it('skips male voices (David, Mark, Guy, Daniel) and picks Aria / Zira / Sonia', () => {
    const voices = [
      makeMockVoice('Microsoft David - English (United States)', 'en-US'),
      makeMockVoice('Microsoft Mark - English (United States)', 'en-US'),
      makeMockVoice('Microsoft Guy Online (Natural) - English (United States)', 'en-US', false),
      makeMockVoice('Microsoft Zira - English (United States)', 'en-US'),
      makeMockVoice('Microsoft Aria Online (Natural) - English (United States)', 'en-US', false),
      makeMockVoice('Daniel', 'en-GB'),
      makeMockVoice('Microsoft Sonia Online (Natural) - English (United Kingdom)', 'en-GB', false),
      makeMockVoice('Google UK English Male', 'en-GB', false),
    ];

    stubBrowserSpeech(voices);

    const usPicked = pickBestEnglishVoice('en-US', 'female');
    expect(usPicked?.name).toContain('Aria');

    const gbPicked = pickBestEnglishVoice('en-GB', 'female');
    expect(gbPicked?.name).toContain('Sonia');

    const usFemales = getFemaleEnglishVoices('en-US');
    expect(usFemales.map((v) => v.name)).toEqual([
      'Microsoft Aria Online (Natural) - English (United States)',
      'Microsoft Zira - English (United States)',
    ]);
    expect(usFemales.some((v) => /david|mark|guy|daniel/i.test(v.name))).toBe(false);

    const label = getSelectedVoiceLabelAr('en-US');
    expect(label).toContain('Aria');
    expect(label).toContain('صوت فتاة');
  });

  it('never picks Google UK English Male when Google UK English Female is present, and excludes male even across accents', () => {
    const ukWithMaleAndFemale = [
      makeMockVoice('Google UK English Male', 'en-GB', false),
      makeMockVoice('Google UK English Female', 'en-GB', false),
    ];
    stubBrowserSpeech(ukWithMaleAndFemale);
    expect(pickBestEnglishVoice('en-GB', 'female')?.name).toBe(
      'Google UK English Female',
    );

    const ukMaleOnlyUsFemale = [
      makeMockVoice('Daniel', 'en-GB'),
      makeMockVoice('Microsoft George - English (United Kingdom)', 'en-GB'),
      makeMockVoice('Microsoft Zira - English (United States)', 'en-US'),
    ];
    stubBrowserSpeech(ukMaleOnlyUsFemale);
    const chosen = pickBestEnglishVoice('en-GB', 'female');
    expect(chosen?.name).toContain('Zira');
  });

  it('supports preferredVoiceName override and applies gentle warm pitch 1.06 when voice lacks explicit female name', () => {
    const voices = [
      makeMockVoice('Microsoft David - English (United States)', 'en-US'),
      makeMockVoice('Microsoft Zira - English (United States)', 'en-US'),
      makeMockVoice('English Studio Standard', 'en-US'),
    ];
    const { spokenUtterances } = stubBrowserSpeech(voices);

    // Explicit female voice -> pitch 1.0
    speakEnglish('Hello Hossam', { accent: 'en-US', voicePreference: 'female' });
    expect(spokenUtterances[0].voice?.name).toContain('Zira');
    expect(spokenUtterances[0].pitch).toBe(1.0);

    // Preferred voice matching generic voice lacking explicit female name -> pitch 1.06
    speakEnglish('Good morning', {
      accent: 'en-US',
      preferredVoiceName: 'English Studio Standard',
    });
    expect(spokenUtterances[1].voice?.name).toBe('English Studio Standard');
    expect(spokenUtterances[1].pitch).toBe(1.06);
  });
});

describe('Phonetic error diagnosis & live mic capture monitor', () => {
  it('diagnoses /p/ vs /b/ (park vs bark), th -> s/d (think vs sink), /v/ vs /f/, short/long vowels, and dropped -ed/-s', () => {
    const pbRes = diagnosePronunciationIssues(
      'Please park near the blue pen',
      'Please bark near the blue ben',
      45,
    );
    expect(pbRes.audioDetected).toBe(true);
    expect(pbRes.peakLevelPct).toBe(45);
    expect(pbRes.closeWords).toEqual(['park', 'pen']);
    expect(pbRes.missedWords).toHaveLength(0);
    expect(pbRes.wordBreakdown.find((w) => w.word === 'park')).toMatchObject({
      word: 'park',
      heardWord: 'bark',
      status: 'close',
    });
    expect(pbRes.issuesSummaryAr.join(' ')).toContain('park');
    expect(pbRes.issuesSummaryAr.join(' ')).toContain('(P)');

    const thRes = diagnosePronunciationIssues(
      'I think this is three dollars',
      'I sink dis is tree dollars',
    );
    expect(thRes.closeWords).toEqual(['think', 'this', 'three']);
    expect(thRes.wordBreakdown.find((w) => w.word === 'think')?.heardWord).toBe('sink');
    expect(thRes.wordBreakdown.find((w) => w.word === 'this')?.heardWord).toBe('dis');
    expect(thRes.wordBreakdown.find((w) => w.word === 'three')?.heardWord).toBe('tree');
    expect(thRes.issuesSummaryAr.join(' ')).toContain('(TH)');

    const edRes = diagnosePronunciationIssues(
      'She worked and stopped yesterday',
      'She work and stop yesterday',
    );
    expect(edRes.closeWords).toEqual(['worked', 'stopped']);
    expect(edRes.issuesSummaryAr.join(' ')).toContain('-ed');

    const vfAndVowelRes = diagnosePronunciationIssues(
      'I live in a very nice ship',
      'I leave in a fery nice sheep',
    );
    expect(vfAndVowelRes.closeWords).toEqual(['live', 'very', 'ship']);
    expect(vfAndVowelRes.wordBreakdown.find((w) => w.word === 'very')?.heardWord).toBe('fery');

    const missedRes = diagnosePronunciationIssues(
      'We risk two percent per trade',
      'We risk two percents',
    );
    expect(missedRes.closeWords).toContain('percent');
    expect(missedRes.missedWords).toEqual(['per', 'trade']);
    expect(missedRes.issuesSummaryAr.some((line) => line.includes('per'))).toBe(true);
  });

  it('flags audioDetected properly when mic volume was heard vs silent', () => {
    const heardButUnclear = diagnosePronunciationIssues('Hello Hossam', '', 32);
    expect(heardButUnclear.audioDetected).toBe(true);
    expect(heardButUnclear.accuracyPct).toBe(0);
    expect(heardButUnclear.feedbackAr).toContain('تم التقاط صوتك');

    const silent = diagnosePronunciationIssues('Hello Hossam', '', 0);
    expect(silent.audioDetected).toBe(false);
    expect(silent.missedWords).toEqual(['hello', 'hossam']);
  });

  it('no-ops cleanly in non-browser environments and captures live volume + Blob URL in browser mocks', async () => {
    // 1. Non-browser SSR safety
    const ssrMonitor = createMicAudioMonitor();
    expect(ssrMonitor.isSupported).toBe(false);
    const ssrStart = await ssrMonitor.start();
    expect(ssrStart.started).toBe(false);
    expect(ssrStart.reasonAr).toBeTruthy();
    const ssrStop = await ssrMonitor.stop();
    expect(ssrStop.audioDetected).toBe(false);
    expect(ssrStop.audioUrl).toBeNull();
    ssrMonitor.cleanup();

    // 2. Browser mock with getUserMedia + AudioContext AnalyserNode + MediaRecorder + URL
    const trackStop = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: trackStop }],
    } as unknown as MediaStream;

    const getUserMedia = vi.fn().mockResolvedValue(mockStream);

    const mockAnalyser = {
      fftSize: 256,
      smoothingTimeConstant: 0.65,
      connect: vi.fn(),
      disconnect: vi.fn(),
      getByteTimeDomainData: vi.fn((arr: Uint8Array) => {
        for (let i = 0; i < arr.length; i++) {
          arr[i] = i % 2 === 0 ? 180 : 76; // Clear non-silent voice waveform
        }
      }),
    };
    const mockSource = {
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
    class MockAudioContext {
      state = 'running';
      resume = vi.fn().mockResolvedValue(undefined);
      createMediaStreamSource = vi.fn(() => mockSource);
      createAnalyser = vi.fn(() => mockAnalyser);
    }

    class MockMediaRecorder {
      static isTypeSupported = vi.fn(() => true);
      state: 'inactive' | 'recording' = 'inactive';
      mimeType = 'audio/webm';
      ondataavailable: ((ev: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      start = vi.fn(() => {
        this.state = 'recording';
      });
      stop = vi.fn(() => {
        this.state = 'inactive';
        this.ondataavailable?.({ data: new Blob(['voice-bytes'], { type: 'audio/webm' }) });
        this.onstop?.();
      });
    }

    const revokeObjectURL = vi.fn();
    const createObjectURL = vi.fn(() => 'blob:mock-hossam-recording-1');

    vi.stubGlobal('window', { AudioContext: MockAudioContext });
    vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
    vi.stubGlobal('MediaRecorder', MockMediaRecorder);
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL });

    const monitor = createMicAudioMonitor();
    expect(monitor.isSupported).toBe(true);

    const started = await monitor.start({ sampleIntervalMs: 30 });
    expect(started.started).toBe(true);
    expect(started.audioContextActive).toBe(true);
    expect(started.recorderActive).toBe(true);

    const stopRes = await monitor.stop();
    expect(stopRes.audioDetected).toBe(true);
    expect(stopRes.peakLevelPct).toBeGreaterThan(20);
    expect(stopRes.audioUrl).toBe('blob:mock-hossam-recording-1');
    expect(monitor.blobUrl).toBe('blob:mock-hossam-recording-1');
    expect(trackStop).toHaveBeenCalledTimes(1);

    monitor.cleanup();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-hossam-recording-1');
    expect(monitor.blobUrl).toBeNull();
  });
});

describe('V6 Natural Female Neural Voice & /api/tts routing', () => {
  afterEach(() => {
    clearNeuralTtsCache();
    vi.unstubAllGlobals();
  });

  it('strictly curates female Neural voices and rejects male voices in resolveNeuralFemaleVoice & /api/tts', async () => {
    expect(NEURAL_FEMALE_VOICES.map((v) => v.id)).toEqual([
      'en-US-AvaNeural',
      'en-US-AriaNeural',
      'en-US-JennyNeural',
      'en-GB-SoniaNeural',
      'en-GB-LibbyNeural',
    ]);
    expect(resolveNeuralFemaleVoice('en-US', 'en-US-GuyNeural').id).toBe('en-US-AvaNeural');
    expect(resolveNeuralFemaleVoice('en-GB', 'en-GB-RyanNeural').id).toBe('en-GB-SoniaNeural');
    expect(resolveNeuralFemaleVoice('en-US', 'en-US-JennyNeural').id).toBe('en-US-JennyNeural');

    const badPayload: { status?: number; body?: Record<string, unknown> } = {};
    const mockRes = {
      status(code: number) {
        badPayload.status = code;
        return mockRes;
      },
      setHeader: vi.fn(),
      json(payload: Record<string, unknown>) {
        badPayload.body = payload;
      },
      end: vi.fn(),
    };

    const ttsHandlerPath = ['..', '..', 'api', 'tts.ts'].join('/');
    const ttsModule = (await import(/* @vite-ignore */ ttsHandlerPath)) as {
      default: (req: unknown, res: unknown) => Promise<void>;
    };
    await ttsModule.default(
      {
        method: 'GET',
        url: '/api/tts?text=Hello&voice=en-US-GuyNeural',
      },
      mockRes,
    );
    expect(badPayload.status).toBe(400);
    expect(badPayload.body?.ok).toBe(false);
  });

  it('prioritizes Online (Natural) female voices strictly ahead of local robotic SAPI voices', () => {
    const voices = [
      makeMockVoice('Microsoft Zira Desktop - English (United States)', 'en-US', true),
      makeMockVoice('Microsoft Ava Online (Natural) - English (United States)', 'en-US', false),
      makeMockVoice('Microsoft Jenny Online (Natural) - English (United States)', 'en-US', false),
    ];
    stubBrowserSpeech(voices);
    const picked = pickBestEnglishVoice('en-US', 'female');
    expect(picked?.name).toContain('Ava Online (Natural)');
  });

  it('plays cached Neural TTS MP3 via HTMLAudioElement and falls back seamlessly to Web Speech female voice on offline error', async () => {
    const voices = [
      makeMockVoice('Microsoft Ava Online (Natural) - English (United States)', 'en-US', false),
    ];
    const { spokenUtterances } = stubBrowserSpeech(voices);

    const playCalls: number[] = [];
    const pauseCalls: number[] = [];
    class MockAudio {
      src: string;
      playbackRate = 1;
      onplay: (() => void) | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      currentTime = 0;
      constructor(src: string) {
        this.src = src;
      }
      play = vi.fn(async () => {
        playCalls.push(this.playbackRate);
        this.onplay?.();
      });
      pause = vi.fn(() => {
        pauseCalls.push(1);
      });
    }

    const ttsFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'audio/mpeg' }),
      blob: async () => new Blob([new Uint8Array(600).fill(7)], { type: 'audio/mpeg' }),
    });

    vi.stubGlobal('Audio', MockAudio);
    vi.stubGlobal('fetch', ttsFetch);
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:neural-ava-1'),
      revokeObjectURL: vi.fn(),
    });

    const started = speakEnglish('Hello Hossam!', {
      accent: 'en-US',
      rate: 0.95,
      preferredNeuralVoiceId: 'en-US-AvaNeural',
    });
    expect(started).toBe(true);
    await new Promise((r) => setTimeout(r, 20));
    expect(ttsFetch).toHaveBeenCalledTimes(1);
    expect(playCalls).toEqual([0.95]);
    expect(getSelectedVoiceLabelAr('en-US')).toContain('Ava Natural');
    expect(getSelectedVoiceLabelAr('en-US')).not.toContain('Zira');

    // Second call uses in-memory Blob URL cache (0 extra fetch calls)
    speakEnglish('Hello Hossam!', {
      accent: 'en-US',
      rate: 0.7,
      preferredNeuralVoiceId: 'en-US-AvaNeural',
    });
    await new Promise((r) => setTimeout(r, 10));
    expect(ttsFetch).toHaveBeenCalledTimes(1);
    expect(playCalls).toEqual([0.95, 0.7]);

    stopSpeaking();
    expect(pauseCalls.length).toBeGreaterThanOrEqual(1);

    // Offline /api/tts -> immediate fallback to Web Speech Online (Natural) female voice
    const offlineFetch = vi.fn().mockRejectedValue(new Error('Offline'));
    vi.stubGlobal('fetch', offlineFetch);
    speakEnglish('Keep going Hossam', { accent: 'en-US', rate: 0.95 });
    await new Promise((r) => setTimeout(r, 20));
    expect(spokenUtterances.length).toBeGreaterThanOrEqual(1);
    expect(spokenUtterances[0].voice?.name).toContain('Ava Online (Natural)');
  });

  it('splits bilingual Arabic+English chat text in exact order and plays both ar-SA-ZariyahNeural and en-US-AvaNeural sequentially', async () => {
    const exactChatReply = 'أحسنت يا حسام! التقطت منك: Hello! My name is Hossam بنسبة 100%';
    const segments = splitBilingualSpeechSegments(exactChatReply);
    expect(segments.map((s) => s.lang)).toEqual(['ar', 'en', 'ar']);
    expect(segments[0].text).toContain('أحسنت يا حسام');
    expect(segments[1].text).toContain('Hello! My name is Hossam');
    expect(segments[2].text).toContain('بنسبة 100%');

    stubBrowserSpeech([]);
    const ttsUrls: string[] = [];
    class SeqMockAudio {
      src: string;
      playbackRate = 1;
      onplay: (() => void) | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      currentTime = 0;
      constructor(src: string) {
        this.src = src;
      }
      play = vi.fn(async () => {
        this.onplay?.();
        setTimeout(() => this.onended?.(), 5);
      });
      pause = vi.fn();
    }

    vi.stubGlobal('Audio', SeqMockAudio);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        ttsUrls.push(url);
        return {
          ok: true,
          headers: new Headers({ 'content-type': 'audio/mpeg' }),
          blob: async () => new Blob([new Uint8Array(600).fill(9)], { type: 'audio/mpeg' }),
        };
      }),
    );
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:bilingual-seg'),
      revokeObjectURL: vi.fn(),
    });

    let completed = false;
    speakBilingualText(exactChatReply, {
      accent: 'en-US',
      rate: 0.95,
      onEnd: () => {
        completed = true;
      },
    });
    await new Promise((r) => setTimeout(r, 80));

    expect(ttsUrls.length).toBe(3);
    const parsedTts = ttsUrls.map((u) => new URLSearchParams(u.split('?')[1] ?? ''));
    expect(parsedTts[0].get('voice')).toBe('ar-SA-ZariyahNeural');
    expect(parsedTts[0].get('text')).toContain('أحسنت يا حسام');
    expect(parsedTts[1].get('voice')).toBe('en-US-AvaNeural');
    expect(parsedTts[1].get('text')).toContain('Hello! My name is Hossam');
    expect(parsedTts[2].get('voice')).toBe('ar-SA-ZariyahNeural');
    expect(parsedTts[2].get('text')).toContain('بنسبة 100%');
    expect(completed).toBe(true);
  });

  it('prevents exponential 2^N recursion and releases Audio players when both onerror and play() rejection fire', async () => {
    clearNeuralTtsCache();
    const { speechSynthesis } = stubBrowserSpeech([]);
    speechSynthesis.speak.mockImplementation((utt) => {
      setTimeout(() => {
        utt.onstart?.();
        utt.onend?.();
      }, 4);
    });
    const ttsCalls: string[] = [];
    const loadCalls: number[] = [];

    class FailingDecodeMockAudio {
      src: string;
      playbackRate = 1;
      onplay: (() => void) | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      currentTime = 0;
      constructor(src: string) {
        this.src = src;
      }
      removeAttribute = vi.fn(() => {
        this.src = '';
      });
      load = vi.fn(() => {
        loadCalls.push(1);
      });
      pause = vi.fn();
      play = vi.fn(() => {
        setTimeout(() => this.onerror?.(), 2);
        return Promise.reject(new Error('MEDIA_ERR_SRC_NOT_SUPPORTED'));
      });
    }

    vi.stubGlobal('Audio', FailingDecodeMockAudio);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        ttsCalls.push(url);
        return {
          ok: true,
          headers: new Headers({ 'content-type': 'audio/mpeg' }),
          blob: async () => new Blob([new Uint8Array(600).fill(5)], { type: 'audio/mpeg' }),
        };
      }),
    );
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:bad-audio'),
      revokeObjectURL: vi.fn(),
    });

    let completedCount = 0;
    const text7Segments = 'تجربة أولى word1 ثم word2 وأخيرا word3 انتهى';
    expect(splitBilingualSpeechSegments(text7Segments)).toHaveLength(7);

    speakBilingualText(text7Segments, {
      accent: 'en-US',
      onEnd: () => {
        completedCount += 1;
      },
    });
    await new Promise((r) => setTimeout(r, 220));

    // Must be strictly linear (7 segments = 7 fetches), NEVER 2^7 = 128!
    expect(ttsCalls.length).toBe(7);
    expect(loadCalls.length).toBe(7);
    expect(completedCount).toBe(1);
  });
});
