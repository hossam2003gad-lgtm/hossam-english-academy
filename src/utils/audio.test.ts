import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  evaluateSpokenTranscript,
  extractEnglishForSpeech,
  getFemaleEnglishVoices,
  getSelectedVoiceLabelAr,
  normalizeSpeechWords,
  pickBestEnglishVoice,
  speakEnglish,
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
