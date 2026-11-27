import type { AudioAccent, AudioSpeed } from '@/types/coach';
import { expandSpokenNumbersAndPercentages } from '@/data/workEnglish';

export type VoicePreference = 'female' | 'auto';

export interface SpeakOptions {
  accent?: AudioAccent;
  rate?: AudioSpeed | number;
  voicePreference?: VoicePreference;
  preferredVoiceName?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export interface PronunciationEvaluation {
  accuracyPct: number;
  matchedWords: string[];
  missedWords: string[];
  spokenNormalized: string;
  feedbackAr: string;
}

export const MALE_VOICE_HINTS = [
  'david',
  'mark',
  'guy',
  'george',
  'daniel',
  'ryan',
  'alex',
  'fred',
  'arthur',
  'oliver',
  'thomas',
  'male',
  'andrew',
  'brian',
  'christopher',
  'eric',
  'roger',
  'steffan',
  'rishi',
  'james',
  'richard',
] as const;

export const FEMALE_VOICE_HINTS = [
  'aria',
  'jenny',
  'zira',
  'sonia',
  'libby',
  'samantha',
  'ava',
  'emma',
  'michelle',
  'ana',
  'hazel',
  'serena',
  'kate',
  'susan',
  'victoria',
  'karen',
  'moira',
  'fiona',
  'female',
  'natural',
  'google us english',
  'google uk english female',
] as const;

const EXPLICIT_FEMALE_HINTS = FEMALE_VOICE_HINTS.filter((h) => h !== 'natural');

function matchesVoiceHint(voiceName: string, hint: string): boolean {
  const lower = voiceName.toLowerCase();
  if (hint.includes(' ')) {
    return lower.includes(hint);
  }

  let pos = lower.indexOf(hint);
  while (pos !== -1) {
    const prevChar = pos > 0 ? voiceName[pos - 1] : '';
    const afterPos = pos + hint.length;
    const nextChar = afterPos < voiceName.length ? voiceName[afterPos] : '';
    const prevOk = !prevChar || !/[a-zA-Z]/.test(prevChar);
    const nextOk =
      !nextChar ||
      !/[a-z]/.test(nextChar) ||
      lower.startsWith('neural', afterPos) ||
      lower.startsWith('desktop', afterPos);
    if (prevOk && nextOk) {
      return true;
    }
    pos = lower.indexOf(hint, pos + 1);
  }
  return false;
}

export function isMaleVoice(voice: Pick<SpeechSynthesisVoice, 'name'>): boolean {
  return MALE_VOICE_HINTS.some((hint) => matchesVoiceHint(voice.name, hint));
}

export function hasExplicitFemaleName(
  voice: Pick<SpeechSynthesisVoice, 'name'>,
): boolean {
  if (isMaleVoice(voice)) return false;
  return EXPLICIT_FEMALE_HINTS.some((hint) => matchesVoiceHint(voice.name, hint));
}

function getFemaleHintRank(voice: Pick<SpeechSynthesisVoice, 'name'>): number {
  if (isMaleVoice(voice)) return Number.POSITIVE_INFINITY;
  const idx = FEMALE_VOICE_HINTS.findIndex((hint) =>
    matchesVoiceHint(voice.name, hint),
  );
  return idx === -1 ? Number.POSITIVE_INFINITY : idx;
}

function sortFemaleVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return [...voices].sort((a, b) => {
    const rankA = getFemaleHintRank(a);
    const rankB = getFemaleHintRank(b);
    if (rankA !== rankB) return rankA - rankB;
    if (a.localService !== b.localService) return a.localService ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

function cleanVoiceDisplayName(name: string): string {
  return name
    .replace(/\s+Online\s*\(Natural\)/gi, '')
    .replace(/\s*-\s*English\s*\([^)]+\)/gi, '')
    .replace(/\s+Desktop$/i, '')
    .trim();
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('en'));
}

export function getFemaleEnglishVoices(
  accent?: AudioAccent,
): SpeechSynthesisVoice[] {
  const voices = getEnglishVoices();
  if (voices.length === 0) return [];

  const nonMale = voices.filter((v) => !isMaleVoice(v));
  if (nonMale.length === 0) return [];

  if (accent) {
    const targetLang = accent.toLowerCase();
    const langNonMale = nonMale.filter((v) =>
      v.lang.toLowerCase().startsWith(targetLang),
    );
    const langFemale = langNonMale.filter(
      (v) => getFemaleHintRank(v) < Number.POSITIVE_INFINITY,
    );
    if (langFemale.length > 0) {
      return sortFemaleVoices(langFemale);
    }
    if (langNonMale.length > 0) {
      const anyFemale = nonMale.filter(
        (v) => getFemaleHintRank(v) < Number.POSITIVE_INFINITY,
      );
      if (anyFemale.length > 0) {
        return sortFemaleVoices(anyFemale);
      }
      return sortFemaleVoices(langNonMale);
    }
  }

  const allFemale = nonMale.filter(
    (v) => getFemaleHintRank(v) < Number.POSITIVE_INFINITY,
  );
  return sortFemaleVoices(allFemale.length > 0 ? allFemale : nonMale);
}

export function pickBestEnglishVoice(
  accent: AudioAccent = 'en-US',
  voicePreference: VoicePreference = 'female',
  preferredVoiceName?: string,
): SpeechSynthesisVoice | null {
  const voices = getEnglishVoices();
  if (voices.length === 0) return null;

  const trimmedPreference = preferredVoiceName?.trim();
  if (trimmedPreference) {
    const needle = trimmedPreference.toLowerCase();
    const exact =
      voices.find((v) => v.name.toLowerCase() === needle) ??
      voices.find((v) => v.name.toLowerCase().includes(needle));
    if (exact) return exact;
  }

  const targetLang = accent.toLowerCase();
  const langMatched = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(targetLang),
  );
  const nonMaleLang = langMatched.filter((v) => !isMaleVoice(v));
  const nonMaleAll = voices.filter((v) => !isMaleVoice(v));

  if (voicePreference === 'female') {
    const femaleLang = sortFemaleVoices(
      nonMaleLang.filter((v) => getFemaleHintRank(v) < Number.POSITIVE_INFINITY),
    );
    if (femaleLang.length > 0) return femaleLang[0];

    const femaleAll = sortFemaleVoices(
      nonMaleAll.filter((v) => getFemaleHintRank(v) < Number.POSITIVE_INFINITY),
    );
    if (femaleAll.length > 0) return femaleAll[0];

    if (nonMaleLang.length > 0) {
      return sortFemaleVoices(nonMaleLang)[0];
    }
    if (nonMaleAll.length > 0) {
      return sortFemaleVoices(nonMaleAll)[0];
    }

    // Only if literally zero non-male voices exist anywhere on the device
    return (
      langMatched.find((v) => v.localService) ??
      langMatched[0] ??
      voices[0] ??
      null
    );
  }

  const pool = langMatched.length > 0 ? langMatched : voices;
  const preferredInPool = sortFemaleVoices(
    pool.filter((v) => getFemaleHintRank(v) < Number.POSITIVE_INFINITY),
  );
  if (preferredInPool.length > 0) return preferredInPool[0];

  return pool.find((v) => v.localService) ?? pool[0] ?? null;
}

export function getSelectedVoiceLabelAr(
  accent: AudioAccent = 'en-US',
  preferredVoiceName?: string,
): string {
  const voice = pickBestEnglishVoice(accent, 'female', preferredVoiceName);
  const fallbackAccentTag = accent === 'en-GB' ? 'بريطاني' : 'أمريكي';

  if (!voice) {
    return `صوت فتاة افتراضي (${fallbackAccentTag})`;
  }

  const displayName = cleanVoiceDisplayName(voice.name) || voice.name;
  const voiceAccentTag = voice.lang.toLowerCase().includes('gb')
    ? 'بريطاني'
    : 'أمريكي';

  if (isMaleVoice(voice)) {
    return `${displayName} · نبرة لطيفة (${voiceAccentTag})`;
  }
  if (hasExplicitFemaleName(voice)) {
    return `${displayName} · صوت فتاة (${voiceAccentTag})`;
  }
  return `${displayName} · نطق أنثوي لطيف (${voiceAccentTag})`;
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation edge errors
  }
}

export function speakEnglish(text: string, options: SpeakOptions = {}): boolean {
  const clean = text.replace(/[*_`#🔊🎤✅❌💡]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean || !isSpeechSynthesisSupported()) {
    options.onError?.();
    return false;
  }

  const accent: AudioAccent = options.accent ?? 'en-US';
  const rate = options.rate ?? 0.95;
  const voicePreference: VoicePreference = options.voicePreference ?? 'female';

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = accent;
    utterance.rate = rate;

    const voice = pickBestEnglishVoice(
      accent,
      voicePreference,
      options.preferredVoiceName,
    );
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || accent;
    }

    // Apply gentle warm pitch (1.06) when voice lacks an explicit female name so it never sounds deep male
    utterance.pitch = voice && hasExplicitFemaleName(voice) ? 1.0 : 1.06;

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onError?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options.onError?.();
    return false;
  }
}

/**
 * Extracts English lines/sentences from bilingual Arabic+English text so TTS
 * reads only natural English phrases instead of struggling on Arabic characters.
 */
export function extractEnglishForSpeech(mixedText: string): string {
  const withoutArabic = mixedText
    .replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+/g, ' ')
    .replace(/[«»""''()\[\]{}•·—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (/[a-zA-Z]{2,}/.test(withoutArabic)) {
    return withoutArabic;
  }
  return '';
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  return sharedAudioCtx;
}

export function playFeedbackTone(
  kind: 'success' | 'error' | 'step',
  enabled = true,
): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    const notes =
      kind === 'success'
        ? [523.25, 659.25, 783.99]
        : kind === 'step'
          ? [587.33, 783.99]
          : [311.13, 261.63];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'error' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.24);
    });
  } catch {
    // Ignore autoplay/audio restriction errors gracefully
  }
}

const CONTRACTION_EXPANSIONS: Array<[RegExp, string]> = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bi've\b/g, 'i have'],
  [/\bi'll\b/g, 'i will'],
  [/\bi'd\b/g, 'i would'],
  [/\bwanna\b/g, 'want to'],
  [/\bgonna\b/g, 'going to'],
];

export function normalizeSpeechWords(text: string): string[] {
  const expanded = expandSpokenNumbersAndPercentages(text);
  let clean = expanded.toLowerCase().replace(/[’‘]/g, "'");
  for (const [pattern, replacement] of CONTRACTION_EXPANSIONS) {
    clean = clean.replace(pattern, replacement);
  }
  return clean
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function evaluateSpokenTranscript(
  targetEn: string,
  spokenEn: string,
): PronunciationEvaluation {
  const targetWords = normalizeSpeechWords(targetEn);
  const spokenWords = normalizeSpeechWords(spokenEn);

  if (targetWords.length === 0) {
    return {
      accuracyPct: 0,
      matchedWords: [],
      missedWords: [],
      spokenNormalized: spokenEn.trim(),
      feedbackAr: 'لم نتمكن من قراءة جملة الهدف.',
    };
  }

  if (spokenWords.length === 0) {
    return {
      accuracyPct: 0,
      matchedWords: [],
      missedWords: targetWords,
      spokenNormalized: '',
      feedbackAr: 'لم نلتقط صوتاً واضحاً بعد — قرّب المايك وتحدث بوضوح وهدوء.',
    };
  }

  const spokenBag = [...spokenWords];
  const matchedWords: string[] = [];
  const missedWords: string[] = [];

  for (const word of targetWords) {
    const idx = spokenBag.indexOf(word);
    if (idx !== -1) {
      matchedWords.push(word);
      spokenBag.splice(idx, 1);
    } else {
      missedWords.push(word);
    }
  }

  const accuracyPct = Math.round((matchedWords.length / targetWords.length) * 100);
  let feedbackAr = '';
  if (accuracyPct >= 85) {
    feedbackAr = 'نطق ممتاز جداً وواضح يا حسام! استمر بهذه الثقة.';
  } else if (accuracyPct >= 60) {
    feedbackAr = `جيد جداً! حاول إعادة التركيز على الكلمات: ${missedWords.join(' ، ')}.`;
  } else {
    feedbackAr =
      'بداية جيدة! استمع للجملة بالسرعة البطيئة (0.7x) ثم كررها كلمة بكلمة.';
  }

  return {
    accuracyPct,
    matchedWords,
    missedWords,
    spokenNormalized: spokenWords.join(' '),
    feedbackAr,
  };
}

export interface SpeechRecognitionCtor {
  new (): {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: ((ev: { error?: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  };
}

export function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}
