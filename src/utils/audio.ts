import type { AudioAccent, AudioSpeed } from '@/types/coach';

export interface SpeakOptions {
  accent?: AudioAccent;
  rate?: AudioSpeed | number;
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

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith('en'));
}

export function pickBestEnglishVoice(
  accent: AudioAccent = 'en-US',
): SpeechSynthesisVoice | null {
  const voices = getEnglishVoices();
  if (voices.length === 0) return null;

  const targetLang = accent.toLowerCase();
  const preferredNames =
    accent === 'en-GB'
      ? ['google uk english', 'daniel', 'sonia', 'libby', 'ryan', 'serena', 'kate']
      : ['google us english', 'aria', 'jenny', 'guy', 'samantha', 'alex', 'zira', 'david'];

  const langMatched = voices.filter((v) => v.lang.toLowerCase().startsWith(targetLang));
  const pool = langMatched.length > 0 ? langMatched : voices;

  for (const nameHint of preferredNames) {
    const found = pool.find((v) => v.name.toLowerCase().includes(nameHint));
    if (found) return found;
  }

  return pool.find((v) => v.localService) ?? pool[0] ?? null;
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

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = accent;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voice = pickBestEnglishVoice(accent);
    if (voice) {
      utterance.voice = voice;
    }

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
  let clean = text.toLowerCase().replace(/[’‘]/g, "'");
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
