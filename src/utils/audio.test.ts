import { describe, expect, it } from 'vitest';
import {
  evaluateSpokenTranscript,
  extractEnglishForSpeech,
  normalizeSpeechWords,
} from '@/utils/audio';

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
});
