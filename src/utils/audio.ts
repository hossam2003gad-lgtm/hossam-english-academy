import type {
  AudioAccent,
  AudioSpeed,
  DetailedPronunciationDiagnosis,
  WordDiagnosisItem,
} from '@/types/coach';
import { expandSpokenNumbersAndPercentages } from '@/data/workEnglish';

export type VoicePreference = 'female' | 'auto';

export type NeuralFemaleVoiceId =
  | 'en-US-AvaNeural'
  | 'en-US-AriaNeural'
  | 'en-US-JennyNeural'
  | 'en-GB-SoniaNeural'
  | 'en-GB-LibbyNeural';

export interface NeuralFemaleVoiceOption {
  id: NeuralFemaleVoiceId;
  shortName: string;
  labelAr: string;
  descriptionAr: string;
  accent: AudioAccent;
  badgeAr: string;
}

export const NEURAL_FEMALE_VOICES: NeuralFemaleVoiceOption[] = [
  {
    id: 'en-US-AvaNeural',
    shortName: 'Ava Natural (US)',
    labelAr: 'Ava Natural (US) — دافئ وهادئ (افتراضي)',
    descriptionAr: 'نبرة أنثوية طبيعية مريحة جداً للمحادثات الطويلة وسماع النطق السليم.',
    accent: 'en-US',
    badgeAr: 'صوت استوديو افتراضي',
  },
  {
    id: 'en-US-AriaNeural',
    shortName: 'Aria Natural (US)',
    labelAr: 'Aria Natural (US) — محادثة واضحة وطبيعية',
    descriptionAr: 'نبرة واضحة ومتوازنة ممتازة للتقليد اليومي والتلفظ الواضح.',
    accent: 'en-US',
    badgeAr: 'محادثة واضحة',
  },
  {
    id: 'en-US-JennyNeural',
    shortName: 'Jenny Natural (US)',
    labelAr: 'Jenny Natural (US) — نبرة ودودة ولطيفة',
    descriptionAr: 'صوت ودود ومريح يشبه المعلمة الشخصية للمبتدئين.',
    accent: 'en-US',
    badgeAr: 'ودود ولطيف',
  },
  {
    id: 'en-GB-SoniaNeural',
    shortName: 'Sonia Natural (UK)',
    labelAr: 'Sonia Natural (UK) — بريطاني هادئ وواضح',
    descriptionAr: 'لهجة بريطانية راقية وواضحة ومريحة للأذن.',
    accent: 'en-GB',
    badgeAr: 'بريطاني هادئ',
  },
  {
    id: 'en-GB-LibbyNeural',
    shortName: 'Libby Natural (UK)',
    labelAr: 'Libby Natural (UK) — بريطاني ودود وطبيعي',
    descriptionAr: 'لهجة بريطانية شابة وطبيعية للمحادثة اليومية.',
    accent: 'en-GB',
    badgeAr: 'بريطاني طبيعي',
  },
];

export function resolveNeuralFemaleVoice(
  accent: AudioAccent = 'en-US',
  preferredNeuralVoiceId?: string,
): NeuralFemaleVoiceOption {
  const trimmed = preferredNeuralVoiceId?.trim();
  if (trimmed) {
    const exact = NEURAL_FEMALE_VOICES.find(
      (v) => v.id.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exact) return exact;
  }
  if (accent === 'en-GB') {
    return (
      NEURAL_FEMALE_VOICES.find((v) => v.id === 'en-GB-SoniaNeural') ??
      NEURAL_FEMALE_VOICES[0]
    );
  }
  return NEURAL_FEMALE_VOICES[0];
}

export interface SpeakOptions {
  accent?: AudioAccent;
  rate?: AudioSpeed | number;
  voicePreference?: VoicePreference;
  preferredVoiceName?: string;
  preferredNeuralVoiceId?: string;
  useNeuralTts?: boolean;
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
  'ava',
  'aria',
  'jenny',
  'emma',
  'sonia',
  'libby',
  'samantha',
  'zira',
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

function isNaturalOnlineVoice(voice: Pick<SpeechSynthesisVoice, 'name' | 'localService'>): boolean {
  const lower = voice.name.toLowerCase();
  return lower.includes('natural') || lower.includes('online') || !voice.localService;
}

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
    const natA = isNaturalOnlineVoice(a);
    const natB = isNaturalOnlineVoice(b);
    if (natA !== natB) return natA ? -1 : 1;
    const rankA = getFemaleHintRank(a);
    const rankB = getFemaleHintRank(b);
    if (rankA !== rankB) return rankA - rankB;
    if (a.localService !== b.localService) return a.localService ? 1 : -1;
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
  preferredNeuralVoiceId?: string,
): string {
  const hasExplicitLocalVoiceOverride =
    Boolean(preferredVoiceName?.trim()) && !preferredNeuralVoiceId?.trim();
  const neuralAvailableInEnv =
    typeof window !== 'undefined' &&
    typeof fetch === 'function' &&
    typeof Audio !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function';

  if (
    preferredNeuralVoiceId?.trim() ||
    (neuralAvailableInEnv && !hasExplicitLocalVoiceOverride)
  ) {
    const neural = resolveNeuralFemaleVoice(accent, preferredNeuralVoiceId);
    const accentTag = neural.accent === 'en-GB' ? 'بريطاني' : 'أمريكي';
    return `${neural.shortName} · صوت فتاة طبيعي (${accentTag})`;
  }

  const voice = pickBestEnglishVoice(accent, 'female', preferredVoiceName);
  const fallbackAccentTag = accent === 'en-GB' ? 'بريطاني' : 'أمريكي';

  if (!voice) {
    const defaultNeural = resolveNeuralFemaleVoice(accent);
    return `${defaultNeural.shortName} · صوت فتاة طبيعي (${fallbackAccentTag})`;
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

const neuralBlobUrlCache = new Map<string, string>();
const MAX_NEURAL_CACHE_ITEMS = 80;
let activeAudioPlayer: HTMLAudioElement | null = null;
let activeSpeechGeneration = 0;
let activeFetchController: AbortController | null = null;

export interface SpeechPlaybackState {
  isSpeaking: boolean;
  isLoading: boolean;
  textPreview: string;
  voiceLabel: string;
}

let currentSpeechState: SpeechPlaybackState = {
  isSpeaking: false,
  isLoading: false,
  textPreview: '',
  voiceLabel: 'Ava Natural (US)',
};

const speechListeners = new Set<(state: SpeechPlaybackState) => void>();

function notifySpeechState(patch: Partial<SpeechPlaybackState>): void {
  currentSpeechState = {
    ...currentSpeechState,
    ...patch,
  };
  for (const listener of speechListeners) {
    try {
      listener(currentSpeechState);
    } catch {
      // Ignore subscriber errors
    }
  }
}

export function getSpeechPlaybackState(): SpeechPlaybackState {
  return currentSpeechState;
}

export function subscribeSpeechPlayback(
  listener: (state: SpeechPlaybackState) => void,
): () => void {
  speechListeners.add(listener);
  return () => {
    speechListeners.delete(listener);
  };
}

function setCachedNeuralBlobUrl(cacheKey: string, blobUrl: string): void {
  if (neuralBlobUrlCache.has(cacheKey)) {
    neuralBlobUrlCache.delete(cacheKey);
  } else if (neuralBlobUrlCache.size >= MAX_NEURAL_CACHE_ITEMS) {
    const oldest = neuralBlobUrlCache.keys().next().value;
    if (oldest) {
      const oldUrl = neuralBlobUrlCache.get(oldest) ?? null;
      neuralBlobUrlCache.delete(oldest);
      safelyRevokeBlobUrl(oldUrl);
    }
  }
  neuralBlobUrlCache.set(cacheKey, blobUrl);
}

export function clearNeuralTtsCache(): void {
  stopSpeaking();
  for (const url of neuralBlobUrlCache.values()) {
    safelyRevokeBlobUrl(url);
  }
  neuralBlobUrlCache.clear();
}

function releaseAudioPlayer(player: HTMLAudioElement): void {
  try {
    player.onplay = null;
    player.onended = null;
    player.onerror = null;
    player.pause();
    player.currentTime = 0;
    if (typeof player.removeAttribute === 'function') {
      player.removeAttribute('src');
    } else {
      player.src = '';
    }
    if (typeof player.load === 'function') {
      player.load();
    }
  } catch {
    // Ignore audio element cleanup edge errors on mocks or detached elements
  }
}

function stopActiveAudioPlayback(): void {
  activeSpeechGeneration += 1;
  if (activeFetchController) {
    try {
      activeFetchController.abort();
    } catch {
      // Ignore abort errors
    }
    activeFetchController = null;
  }
  if (activeAudioPlayer) {
    releaseAudioPlayer(activeAudioPlayer);
    activeAudioPlayer = null;
  }
}

export function stopSpeaking(): void {
  stopActiveAudioPlayback();
  notifySpeechState({ isSpeaking: false, isLoading: false });
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech cancellation edge errors
  }
}

export const NEURAL_ARABIC_VOICE = 'ar-SA-ZariyahNeural' as const;

export interface BilingualSpeechSegment {
  lang: 'ar' | 'en';
  text: string;
}

export function splitBilingualSpeechSegments(
  rawText: string,
): BilingualSpeechSegment[] {
  const cleaned = rawText
    .replace(/[*_#•]|[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, ' ')
    .replace(/[«»()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  // Match contiguous Latin/English phrases vs non-Latin runs while preserving exact reading order
  const pieces = cleaned.split(/([A-Za-z][A-Za-z0-9\s,'".!?:/%-]*[A-Za-z0-9!?."']|[A-Za-z]+)/g);
  const rawSegments: BilingualSpeechSegment[] = [];

  for (const part of pieces) {
    const t = part.replace(/^[\s\-—–·،؛:]+|[\s\-—–·،؛:]+$/g, '').trim();
    if (!t) continue;
    const hasLatin = /[A-Za-z]/.test(t);
    const hasArabic = /[\u0600-\u06FF]/.test(t);
    const lang: 'ar' | 'en' = hasLatin && !hasArabic ? 'en' : 'ar';

    const prev = rawSegments[rawSegments.length - 1];
    if (prev && prev.lang === lang) {
      prev.text = `${prev.text} ${t}`.trim();
    } else {
      rawSegments.push({ lang, text: t });
    }
  }

  return rawSegments.filter((seg) => /[\p{L}\p{N}]/u.test(seg.text));
}

function speakSegmentWithWebSpeech(
  clean: string,
  lang: 'ar' | 'en',
  options: SpeakOptions,
): boolean {
  if (!isSpeechSynthesisSupported()) {
    notifySpeechState({ isSpeaking: false, isLoading: false });
    options.onError?.();
    return false;
  }

  const accent: AudioAccent = options.accent ?? 'en-US';
  const rate = options.rate ?? 0.95;
  const voicePreference: VoicePreference = options.voicePreference ?? 'female';

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);

    if (lang === 'ar') {
      const voices = window.speechSynthesis.getVoices?.() ?? [];
      const arVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('ar'));
      if (arVoice) {
        utterance.voice = arVoice;
      }
      utterance.lang = arVoice?.lang || 'ar-SA';
      utterance.rate = Math.min(1.15, Math.max(0.85, rate));
      utterance.pitch = 1.04;
    } else {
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
    }

    const preview = clean.slice(0, 72);
    utterance.onstart = () => {
      notifySpeechState({
        isSpeaking: true,
        isLoading: false,
        textPreview: preview,
        voiceLabel:
          lang === 'ar'
            ? 'نحول (عربي)'
            : utterance.voice?.name || 'Female Voice',
      });
      options.onStart?.();
    };
    utterance.onend = () => {
      notifySpeechState({ isSpeaking: false, isLoading: false });
      options.onEnd?.();
    };
    utterance.onerror = () => {
      notifySpeechState({ isSpeaking: false, isLoading: false });
      options.onError?.();
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    notifySpeechState({ isSpeaking: false, isLoading: false });
    options.onError?.();
    return false;
  }
}

function runSingleSpeechSegment(
  clean: string,
  lang: 'ar' | 'en',
  generation: number,
  options: SpeakOptions,
): boolean {
  let segmentStarted = false;
  let segmentSettled = false;
  const safeOptions: SpeakOptions = {
    ...options,
    onStart: () => {
      if (segmentStarted || generation !== activeSpeechGeneration) return;
      segmentStarted = true;
      options.onStart?.();
    },
    onEnd: () => {
      if (segmentSettled || generation !== activeSpeechGeneration) return;
      segmentSettled = true;
      options.onEnd?.();
    },
    onError: () => {
      if (segmentSettled || generation !== activeSpeechGeneration) return;
      segmentSettled = true;
      options.onError?.();
    },
  };

  const accent: AudioAccent = options.accent ?? 'en-US';
  const rate = options.rate ?? 0.95;
  const hasExplicitLocalVoiceOverride =
    lang === 'en' &&
    Boolean(options.preferredVoiceName?.trim()) &&
    !options.preferredNeuralVoiceId?.trim();

  const canUseNeuralTts =
    options.useNeuralTts !== false &&
    !hasExplicitLocalVoiceOverride &&
    typeof window !== 'undefined' &&
    typeof fetch === 'function' &&
    typeof Audio !== 'undefined' &&
    typeof URL !== 'undefined' &&
    typeof URL.createObjectURL === 'function';

  if (!canUseNeuralTts) {
    return speakSegmentWithWebSpeech(clean, lang, safeOptions);
  }

  const voiceId =
    lang === 'ar'
      ? NEURAL_ARABIC_VOICE
      : resolveNeuralFemaleVoice(accent, options.preferredNeuralVoiceId).id;
  const shortVoiceLabel =
    lang === 'ar'
      ? 'نحول الطبيعي (عربي)'
      : resolveNeuralFemaleVoice(accent, options.preferredNeuralVoiceId).shortName;
  const cacheKey = `${voiceId}|${clean}`;

  notifySpeechState({
    isSpeaking: false,
    isLoading: true,
    textPreview: clean.slice(0, 72),
    voiceLabel: shortVoiceLabel,
  });

  const playFromBlobUrl = (blobUrl: string) => {
    if (generation !== activeSpeechGeneration) return;
    if (activeAudioPlayer) {
      releaseAudioPlayer(activeAudioPlayer);
      activeAudioPlayer = null;
    }
    let fellBackToWebSpeech = false;
    let player: HTMLAudioElement | null = null;
    const triggerWebSpeechFallback = () => {
      if (fellBackToWebSpeech) return;
      fellBackToWebSpeech = true;
      if (player) {
        if (activeAudioPlayer === player) {
          activeAudioPlayer = null;
        }
        releaseAudioPlayer(player);
      }
      if (generation === activeSpeechGeneration) {
        speakSegmentWithWebSpeech(clean, lang, safeOptions);
      }
    };

    try {
      player = new Audio(blobUrl);
      player.playbackRate = Math.min(1.4, Math.max(0.65, Number(rate) || 0.95));
      activeAudioPlayer = player;
      player.onplay = () => {
        if (generation === activeSpeechGeneration) {
          notifySpeechState({
            isSpeaking: true,
            isLoading: false,
            textPreview: clean.slice(0, 72),
            voiceLabel: shortVoiceLabel,
          });
          safeOptions.onStart?.();
        }
      };
      player.onended = () => {
        if (player) {
          if (activeAudioPlayer === player) {
            activeAudioPlayer = null;
          }
          releaseAudioPlayer(player);
        }
        if (generation === activeSpeechGeneration) {
          notifySpeechState({ isSpeaking: false, isLoading: false });
          safeOptions.onEnd?.();
        }
      };
      player.onerror = () => {
        triggerWebSpeechFallback();
      };
      const playPromise = player.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        void playPromise.catch(() => {
          triggerWebSpeechFallback();
        });
      }
    } catch {
      triggerWebSpeechFallback();
    }
  };

  const cachedUrl = neuralBlobUrlCache.get(cacheKey);
  if (cachedUrl) {
    playFromBlobUrl(cachedUrl);
    return true;
  }

  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  activeFetchController = controller;
  const abortTimer = controller
    ? setTimeout(() => controller.abort(), 5000)
    : null;

  const ttsRequestUrl =
    clean.length <= 450
      ? `/api/tts?text=${encodeURIComponent(clean)}&voice=${encodeURIComponent(voiceId)}&rate=-5%`
      : '/api/tts';
  const fetchInit: RequestInit =
    clean.length <= 450
      ? { method: 'GET', signal: controller?.signal }
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: clean,
            voice: voiceId,
            rate: '-5%',
          }),
          signal: controller?.signal,
        };

  void fetch(ttsRequestUrl, fetchInit)
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }
      const contentType = res.headers?.get?.('content-type') ?? '';
      if (contentType && !contentType.includes('audio')) {
        throw new Error('Unexpected TTS content-type');
      }
      const blob = await res.blob();
      if (!blob || blob.size < 300) {
        throw new Error('Empty TTS audio response');
      }
      if (generation !== activeSpeechGeneration) return;
      const objectUrl = URL.createObjectURL(blob);
      setCachedNeuralBlobUrl(cacheKey, objectUrl);
      playFromBlobUrl(objectUrl);
    })
    .catch(() => {
      if (generation === activeSpeechGeneration) {
        speakSegmentWithWebSpeech(clean, lang, safeOptions);
      }
    })
    .finally(() => {
      if (abortTimer !== null) clearTimeout(abortTimer);
      if (activeFetchController === controller) {
        activeFetchController = null;
      }
    });

  return true;
}

export function speakEnglish(text: string, options: SpeakOptions = {}): boolean {
  const clean = text
    .replace(/[*_`#]|[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) {
    options.onError?.();
    return false;
  }

  stopSpeaking();
  const generation = activeSpeechGeneration;
  return runSingleSpeechSegment(clean, 'en', generation, options);
}

/**
 * Speaks exact Arabic + English chat text sequentially segment-by-segment
 * so spoken audio matches the written message word-for-word without substitutions.
 */
export function speakBilingualText(
  exactText: string,
  options: SpeakOptions = {},
): boolean {
  const segments = splitBilingualSpeechSegments(exactText);
  if (segments.length === 0) {
    options.onError?.();
    return false;
  }

  stopSpeaking();
  const generation = activeSpeechGeneration;
  let notifiedStart = false;

  const playSegmentAt = (idx: number) => {
    if (generation !== activeSpeechGeneration) return;
    if (idx >= segments.length) {
      notifySpeechState({ isSpeaking: false, isLoading: false });
      options.onEnd?.();
      return;
    }

    const seg = segments[idx];
    let advanced = false;
    const advanceNext = () => {
      if (advanced || generation !== activeSpeechGeneration) return;
      advanced = true;
      playSegmentAt(idx + 1);
    };

    const started = runSingleSpeechSegment(seg.text, seg.lang, generation, {
      ...options,
      onStart: () => {
        if (!notifiedStart) {
          notifiedStart = true;
          options.onStart?.();
        }
      },
      onEnd: advanceNext,
      onError: advanceNext,
    });

    if (!started) {
      advanceNext();
    }
  };

  playSegmentAt(0);
  return true;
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
    continuous?: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
    onerror: ((ev: { error?: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
    abort?: () => void;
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

export interface MicMonitorStartOptions {
  onLevel?: (levelPct: number, peakPct: number) => void;
  onError?: (reasonAr: string) => void;
  sampleIntervalMs?: number;
}

export interface MicMonitorStartResult {
  started: boolean;
  audioContextActive: boolean;
  recorderActive: boolean;
  reasonAr?: string;
}

export interface MicMonitorStopResult {
  audioDetected: boolean;
  peakLevelPct: number;
  durationMs: number;
  audioUrl: string | null;
  mimeType?: string;
  blob?: Blob | null;
}

export interface MicAudioMonitor {
  readonly isSupported: boolean;
  readonly blobUrl: string | null;
  start: (options?: MicMonitorStartOptions) => Promise<MicMonitorStartResult>;
  stop: () => Promise<MicMonitorStopResult>;
  getLevel: () => number;
  getPeakLevel: () => number;
  cleanup: () => void;
}

function getRecorderConstructor(): typeof MediaRecorder | undefined {
  if (typeof MediaRecorder !== 'undefined') return MediaRecorder;
  if (typeof window !== 'undefined') {
    return (window as unknown as { MediaRecorder?: typeof MediaRecorder }).MediaRecorder;
  }
  return undefined;
}

function pickSupportedRecorderMimeType(RecorderCtor: typeof MediaRecorder): string {
  if (typeof RecorderCtor.isTypeSupported !== 'function') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((mime) => RecorderCtor.isTypeSupported(mime)) ?? '';
}

function computeTimeDomainLevelPct(analyser: AnalyserNode, buffer: Uint8Array<ArrayBuffer>): number {
  if (typeof analyser.getByteTimeDomainData !== 'function') return 0;
  analyser.getByteTimeDomainData(buffer);
  let sumSq = 0;
  for (let i = 0; i < buffer.length; i++) {
    const centered = (buffer[i] - 128) / 128;
    sumSq += centered * centered;
  }
  const rms = Math.sqrt(sumSq / buffer.length);
  return Math.min(100, Math.max(0, Math.round(rms * 380)));
}

function safelyRevokeBlobUrl(url: string | null): void {
  if (!url) return;
  try {
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(url);
    }
  } catch {
    // Ignore revoke failures in restricted environments
  }
}

function mapMicAccessErrorAr(err: unknown): string {
  const errName = err instanceof Error ? err.name : '';
  if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
    return 'تم رفض إذن المايكروفون. اسمح للمتصفح بالوصول للمايك من شريط العنوان وأعد المحاولة.';
  }
  if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
    return 'لم يتم العثور على مايكروفون متصل بالجهاز حالياً.';
  }
  return 'تعذر تشغيل المايكروفون في المتصفح حالياً. تأكد من الإذن أو استخدم الإدخال النصي.';
}

/**
 * Browser-safe live microphone monitor wrapping getUserMedia + AudioContext AnalyserNode + MediaRecorder.
 * Measures real-time volume (0..100) to confirm audio capture and produces a playable Blob URL for side-by-side playback.
 */
export function createMicAudioMonitor(): MicAudioMonitor {
  let stream: MediaStream | null = null;
  let sourceNode: MediaStreamAudioSourceNode | null = null;
  let analyser: AnalyserNode | null = null;
  let timeBuffer: Uint8Array<ArrayBuffer> | null = null;
  let recorder: MediaRecorder | null = null;
  let chunks: BlobPart[] = [];
  let recordedMimeType = '';
  let pollTimer: ReturnType<typeof setInterval> | null = null;
  let currentLevel = 0;
  let peakLevel = 0;
  let startedAt = 0;
  let lastBlobUrl: string | null = null;
  let audioContextActive = false;
  let isActive = false;

  const hasBrowserSupport = (): boolean =>
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function';

  const stopTracksAndNodes = () => {
    if (pollTimer !== null) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
    try {
      sourceNode?.disconnect();
    } catch {
      // Ignore audio node disconnect errors
    }
    try {
      analyser?.disconnect();
    } catch {
      // Ignore analyser disconnect errors
    }
    sourceNode = null;
    analyser = null;
    timeBuffer = null;

    if (stream) {
      try {
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        // Ignore stream track stop errors
      }
      stream = null;
    }
  };

  const sampleNow = () => {
    if (!analyser || !timeBuffer) return;
    const level = computeTimeDomainLevelPct(analyser, timeBuffer);
    currentLevel = level;
    if (level > peakLevel) {
      peakLevel = level;
    }
  };

  return {
    get isSupported() {
      return hasBrowserSupport();
    },
    get blobUrl() {
      return lastBlobUrl;
    },
    getLevel() {
      return currentLevel;
    },
    getPeakLevel() {
      return peakLevel;
    },
    async start(options: MicMonitorStartOptions = {}): Promise<MicMonitorStartResult> {
      if (isActive) {
        stopTracksAndNodes();
        isActive = false;
      }

      if (!hasBrowserSupport()) {
        const reasonAr = 'مراقبة المايكروفون المباشرة غير متاحة في هذه البيئة.';
        options.onError?.(reasonAr);
        return {
          started: false,
          audioContextActive: false,
          recorderActive: false,
          reasonAr,
        };
      }

      currentLevel = 0;
      peakLevel = 0;
      chunks = [];
      recordedMimeType = '';
      audioContextActive = false;

      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        const reasonAr = mapMicAccessErrorAr(err);
        options.onError?.(reasonAr);
        return {
          started: false,
          audioContextActive: false,
          recorderActive: false,
          reasonAr,
        };
      }

      const ctx = getAudioContext();
      if (ctx) {
        try {
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          sourceNode = ctx.createMediaStreamSource(stream);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          analyser.smoothingTimeConstant = 0.65;
          sourceNode.connect(analyser);
          timeBuffer = new Uint8Array(new ArrayBuffer(analyser.fftSize));
          audioContextActive = true;

          const intervalMs = Math.max(30, options.sampleIntervalMs ?? 70);
          pollTimer = setInterval(() => {
            sampleNow();
            options.onLevel?.(currentLevel, peakLevel);
          }, intervalMs);
        } catch {
          audioContextActive = false;
        }
      }

      let recorderActive = false;
      const RecorderCtor = getRecorderConstructor();
      if (RecorderCtor) {
        try {
          const preferredMime = pickSupportedRecorderMimeType(RecorderCtor);
          recorder = preferredMime
            ? new RecorderCtor(stream, { mimeType: preferredMime })
            : new RecorderCtor(stream);
          recordedMimeType = recorder.mimeType || preferredMime || 'audio/webm';
          recorder.ondataavailable = (ev: BlobEvent) => {
            if (ev.data && ev.data.size > 0) {
              chunks.push(ev.data);
            }
          };
          recorder.start();
          recorderActive = true;
        } catch {
          recorder = null;
          recorderActive = false;
        }
      }

      startedAt = Date.now();
      isActive = true;

      return {
        started: true,
        audioContextActive,
        recorderActive,
      };
    },
    async stop(): Promise<MicMonitorStopResult> {
      sampleNow();
      const durationMs = startedAt > 0 ? Math.max(0, Date.now() - startedAt) : 0;
      const activeRecorder = recorder;
      recorder = null;

      const blob = await new Promise<Blob | null>((resolve) => {
        if (!activeRecorder || activeRecorder.state === 'inactive') {
          resolve(
            chunks.length > 0 && typeof Blob !== 'undefined'
              ? new Blob(chunks, { type: recordedMimeType || 'audio/webm' })
              : null,
          );
          return;
        }

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(safetyTimer);
          resolve(
            chunks.length > 0 && typeof Blob !== 'undefined'
              ? new Blob(chunks, {
                  type: activeRecorder.mimeType || recordedMimeType || 'audio/webm',
                })
              : null,
          );
        };

        const safetyTimer = setTimeout(finish, 600);
        activeRecorder.onstop = finish;
        try {
          activeRecorder.stop();
        } catch {
          finish();
        }
      });

      stopTracksAndNodes();
      isActive = false;
      currentLevel = 0;

      if (blob && blob.size > 0) {
        safelyRevokeBlobUrl(lastBlobUrl);
        try {
          if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
            lastBlobUrl = URL.createObjectURL(blob);
          }
        } catch {
          lastBlobUrl = null;
        }
      }

      const audioDetected =
        peakLevel >= 4 || (!audioContextActive && Boolean(blob && blob.size > 512));

      return {
        audioDetected,
        peakLevelPct: peakLevel,
        durationMs,
        audioUrl: lastBlobUrl,
        mimeType: blob?.type || recordedMimeType || undefined,
        blob,
      };
    },
    cleanup() {
      if (recorder && recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          // Ignore recorder stop errors during cleanup
        }
      }
      recorder = null;
      stopTracksAndNodes();
      safelyRevokeBlobUrl(lastBlobUrl);
      lastBlobUrl = null;
      chunks = [];
      currentLevel = 0;
      peakLevel = 0;
      startedAt = 0;
      isActive = false;
    },
  };
}

export function playRecordedAudioUrl(
  audioUrl: string,
  callbacks: { onStart?: () => void; onEnd?: () => void; onError?: () => void } = {},
): HTMLAudioElement | null {
  if (!audioUrl || typeof Audio === 'undefined') {
    callbacks.onError?.();
    return null;
  }
  try {
    const player = new Audio(audioUrl);
    player.onplay = () => callbacks.onStart?.();
    player.onended = () => callbacks.onEnd?.();
    player.onerror = () => callbacks.onError?.();
    void player.play().catch(() => callbacks.onError?.());
    return player;
  } catch {
    callbacks.onError?.();
    return null;
  }
}

const P_VS_B_PAIRS = new Set([
  'park:bark',
  'pen:ben',
  'price:brice',
  'pay:bay',
  'pack:back',
  'pull:bull',
  'cup:cub',
  'cap:cab',
  'pat:bat',
  'pie:bye',
  'pear:bear',
  'pin:bin',
  'pig:big',
  'pea:bee',
  'pond:bond',
  'mop:mob',
  'tap:tab',
  'pace:base',
]);

const V_VS_F_PAIRS = new Set([
  'very:fery',
  'very:ferry',
  'live:life',
  'save:safe',
  'leave:leaf',
  'have:half',
  'believe:belief',
  'prove:proof',
  'give:gif',
  'five:fife',
  'serve:serf',
  'voice:foice',
  'van:fan',
  'vine:fine',
  'veil:fail',
  'view:few',
]);

const TH_CONFUSION_PAIRS = new Set([
  'the:da',
  'the:de',
  'the:za',
  'the:ze',
  'the:d',
  'the:z',
  'this:dis',
  'this:zis',
  'that:dat',
  'that:zat',
  'they:dey',
  'they:zey',
  'they:say',
  'there:dere',
  'there:zere',
  'these:dise',
  'these:zise',
  'those:dose',
  'those:zose',
  'think:sink',
  'think:tink',
  'think:dink',
  'think:zink',
  'thank:sank',
  'thank:tank',
  'three:tree',
  'three:sree',
  'with:wis',
  'with:wiz',
  'with:wit',
  'with:wid',
  'both:bos',
  'both:bot',
  'month:mons',
  'math:mas',
  'path:pas',
  'bath:bas',
  'mouth:mous',
  'thing:sing',
  'things:sings',
  'thought:sought',
  'thought:tought',
  'brother:brader',
  'mother:mader',
  'father:fader',
]);

const VOWEL_LENGTH_PAIRS = new Set([
  'live:leave',
  'ship:sheep',
  'sit:seat',
  'bit:beat',
  'fit:feet',
  'hit:heat',
  'slip:sleep',
  'chip:cheap',
  'rich:reach',
  'fill:feel',
  'hill:heel',
  'pill:peel',
  'will:wheel',
  'still:steal',
  'full:fool',
  'pull:pool',
  'sell:sale',
  'pen:pain',
  'men:main',
  'test:taste',
  'dip:deep',
  'lip:leap',
  'rid:read',
  'sick:seek',
  'pick:peak',
  'bin:bean',
  'tin:teen',
  'sin:seen',
  'win:wean',
  'lick:leak',
  'chick:cheek',
  'grid:greed',
  'fist:feast',
]);

function hasPairInSet(set: Set<string>, a: string, b: string): boolean {
  return set.has(`${a}:${b}`) || set.has(`${b}:${a}`);
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost,
      );
    }
    prev = curr;
  }
  return prev[b.length];
}

function getPastEdStems(word: string): string[] {
  if (word.length <= 3) return [];
  if (word.endsWith('ied')) {
    return [word.slice(0, -3) + 'y'];
  }
  if (word.endsWith('ed')) {
    const base = word.slice(0, -2);
    const stems = [base, word.slice(0, -1)];
    if (base.length >= 3 && base[base.length - 1] === base[base.length - 2]) {
      stems.push(base.slice(0, -1));
    }
    return stems;
  }
  return [];
}

function getPluralOrThirdStems(word: string): string[] {
  if (word.length <= 2) return [];
  if (word.endsWith('ies') && word.length > 3) {
    return [word.slice(0, -3) + 'y'];
  }
  if (word.endsWith('es') && word.length > 3) {
    return [word.slice(0, -2), word.slice(0, -1)];
  }
  if (word.endsWith('s') && !word.endsWith('ss')) {
    return [word.slice(0, -1)];
  }
  return [];
}

function normalizeVowelLengthSkeleton(word: string): string {
  return word
    .replace(/ee|ea|ie/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/ai|ay|ae/g, 'a');
}

interface WordPairMatch {
  score: number;
  tipAr: string;
}

function evaluateCloseWordPair(target: string, spoken: string): WordPairMatch | null {
  if (!target || !spoken || target === spoken) return null;

  // 1. /p/ vs /b/ confusion
  if (
    hasPairInSet(P_VS_B_PAIRS, target, spoken) ||
    (((target.includes('p') && spoken.includes('b')) ||
      (target.includes('b') && spoken.includes('p'))) &&
      target.replace(/p/g, 'b') === spoken.replace(/p/g, 'b'))
  ) {
    return {
      score: 0.95,
      tipAr: `كلمة «${target}» سُمعت «${spoken}»: اضغط الشفتين وأخرج دفعة هواء قوية لحرف (P) بدون اهتزاز الحلق، عكس (B).`,
    };
  }

  // 2. /v/ vs /f/ confusion
  if (
    hasPairInSet(V_VS_F_PAIRS, target, spoken) ||
    (((target.includes('v') && spoken.includes('f')) ||
      (target.includes('f') && spoken.includes('v'))) &&
      target.replace(/v/g, 'f') === spoken.replace(/v/g, 'f'))
  ) {
    return {
      score: 0.95,
      tipAr: `كلمة «${target}» سُمعت «${spoken}»: لامِس الأسنان العلوية للشفة السفلية مع اهتزاز واضح في الحلق لنطق (V) بدل (F).`,
    };
  }

  // 3. TH -> s/z/t/d confusion
  const thMatchedByRule =
    hasPairInSet(TH_CONFUSION_PAIRS, target, spoken) ||
    (target.includes('th') &&
      ['s', 'z', 't', 'd'].some((rep) => target.replace(/th/g, rep) === spoken)) ||
    (spoken.includes('th') &&
      ['s', 'z', 't', 'd'].some((rep) => spoken.replace(/th/g, rep) === target));

  if (thMatchedByRule) {
    return {
      score: 0.95,
      tipAr: `كلمة «${target}» سُمعت «${spoken}»: أخرج طرف اللسان برفق بين الأسنان (مثل الثاء/الذال العربية) لنطق (TH) ولا تقلبها إلى (s/z/t/d).`,
    };
  }

  // 4. Dropped -ed past ending
  if (getPastEdStems(target).includes(spoken)) {
    return {
      score: 0.92,
      tipAr: `نهاية الماضي (-ed) في «${target}» سُمعت «${spoken}»: أظهر صوت النهاية بوضوح (/t/ أو /d/ أو /ɪd/) لأن حذفها يغيّر الزمن.`,
    };
  }

  // 5. Dropped -s/-es or extra -s on percent
  if (getPluralOrThirdStems(target).includes(spoken)) {
    return {
      score: 0.9,
      tipAr: `نهاية (-s/-es) في «${target}» سُمعت «${spoken}»: أضف صوت (s/z) الخفيف في آخر الكلمة بوضوح.`,
    };
  }
  if (target === 'percent' && spoken === 'percents') {
    return {
      score: 0.9,
      tipAr: 'كلمة «percent» لا نضيف لها (s) أبداً في الإنجليزية حتى بعد الأرقام (نقول two point five percent).',
    };
  }

  // 6. Short vs long vowel confusion
  if (
    hasPairInSet(VOWEL_LENGTH_PAIRS, target, spoken) ||
    normalizeVowelLengthSkeleton(target) === normalizeVowelLengthSkeleton(spoken)
  ) {
    return {
      score: 0.88,
      tipAr: `فرق المد القصير والطويل بين «${target}» و«${spoken}»: اضبط طول حركة الفم (كسر قصير سريع مثل live مقابل إطالة الابتسامة مثل leave).`,
    };
  }

  // 7. General Levenshtein phonetic proximity
  const dist = levenshteinDistance(target, spoken);
  const maxLen = Math.max(target.length, spoken.length);
  const similarity = 1 - dist / maxLen;
  if ((maxLen >= 5 && dist <= 2 && similarity >= 0.55) || (maxLen >= 3 && maxLen <= 4 && dist === 1)) {
    return {
      score: Math.max(0.55, similarity),
      tipAr: `نطق قريب في «${target}» (سُمعت «${spoken}»): استمع للكلمة ببطء (0.7x) وركز على مخارج الحروف والمد.`,
    };
  }

  return null;
}

function findExactLcsAnchors(
  targetWords: string[],
  spokenWords: string[],
): Array<{ ti: number; si: number }> {
  const n = targetWords.length;
  const m = spokenWords.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(m + 1).fill(0),
  );

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] =
        targetWords[i] === spokenWords[j]
          ? 1 + dp[i + 1][j + 1]
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const anchors: Array<{ ti: number; si: number }> = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (targetWords[i] === spokenWords[j]) {
      anchors.push({ ti: i, si: j });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return anchors;
}

/**
 * Word-level phonetic pronunciation diagnosis tailored for Arabic learners of English.
 * Detects exact matches, Arabic-speaker phonetic confusions (/p/-/b/, /v/-/f/, th->s/z/t/d,
 * dropped -ed/-s, short vs long vowels, fuzzy Levenshtein <= 2), and missing words.
 */
export function diagnosePronunciationIssues(
  targetEn: string,
  spokenEn: string,
  peakLevelPct?: number,
): DetailedPronunciationDiagnosis {
  const targetWords = normalizeSpeechWords(targetEn);
  const spokenWords = normalizeSpeechWords(spokenEn);
  const spokenNormalized = spokenWords.join(' ');
  const audioDetected =
    typeof peakLevelPct === 'number'
      ? peakLevelPct >= 4 || spokenWords.length > 0
      : spokenWords.length > 0;

  if (targetWords.length === 0) {
    return {
      accuracyPct: 0,
      matchedWords: [],
      missedWords: [],
      closeWords: [],
      wordBreakdown: [],
      audioDetected,
      peakLevelPct,
      spokenNormalized: spokenEn.trim(),
      feedbackAr: 'لم نتمكن من قراءة جملة الهدف.',
      issuesSummaryAr: [],
    };
  }

  if (spokenWords.length === 0) {
    const emptyMsg = audioDetected
      ? `تم التقاط صوتك (${peakLevelPct ?? 0}٪)، لكن المتصفح لم يلتقط كلمات مفهومة — تحدث أبطأ وبوضوح أكبر.`
      : 'لم يصل صوت واضح للمايكروفون بعد — قرّب المايك وتحدث بصوت واضح.';
    return {
      accuracyPct: 0,
      matchedWords: [],
      missedWords: targetWords,
      closeWords: [],
      wordBreakdown: targetWords.map((word) => ({ word, status: 'missed' })),
      audioDetected,
      peakLevelPct,
      spokenNormalized: '',
      feedbackAr: emptyMsg,
      issuesSummaryAr: [emptyMsg],
    };
  }

  const anchors = findExactLcsAnchors(targetWords, spokenWords);
  const anchorByTarget = new Map<number, number>(
    anchors.map((a) => [a.ti, a.si]),
  );
  const usedSpoken = new Set<number>(anchors.map((a) => a.si));

  const breakdown: Array<WordDiagnosisItem | null> = new Array(targetWords.length).fill(null);
  for (const a of anchors) {
    breakdown[a.ti] = {
      word: targetWords[a.ti],
      status: 'matched',
    };
  }

  const pickBestCloseInRange = (
    ti: number,
    minSi: number,
    maxSi: number,
  ): { si: number; match: WordPairMatch } | null => {
    let best: { si: number; match: WordPairMatch } | null = null;
    for (let si = minSi; si <= maxSi; si++) {
      if (usedSpoken.has(si)) continue;
      const match = evaluateCloseWordPair(targetWords[ti], spokenWords[si]);
      if (match && (!best || match.score > best.match.score)) {
        best = { si, match };
      }
    }
    return best;
  };

  // First try local alignment window between surrounding exact anchors, then fallback globally
  for (let ti = 0; ti < targetWords.length; ti++) {
    if (breakdown[ti]) continue;
    let prevSi = -1;
    for (let left = ti - 1; left >= 0; left--) {
      const si = anchorByTarget.get(left);
      if (si !== undefined) {
        prevSi = si;
        break;
      }
    }
    let nextSi = spokenWords.length;
    for (let right = ti + 1; right < targetWords.length; right++) {
      const si = anchorByTarget.get(right);
      if (si !== undefined) {
        nextSi = si;
        break;
      }
    }

    const candidate =
      pickBestCloseInRange(ti, prevSi + 1, nextSi - 1) ??
      pickBestCloseInRange(ti, 0, spokenWords.length - 1);

    if (candidate) {
      usedSpoken.add(candidate.si);
      breakdown[ti] = {
        word: targetWords[ti],
        heardWord: spokenWords[candidate.si],
        status: 'close',
        phoneticTipAr: candidate.match.tipAr,
      };
    } else {
      breakdown[ti] = {
        word: targetWords[ti],
        status: 'missed',
      };
    }
  }

  const wordBreakdown = breakdown.map(
    (item, idx) => item ?? { word: targetWords[idx], status: 'missed' as const },
  );

  const matchedWords = wordBreakdown
    .filter((w) => w.status === 'matched')
    .map((w) => w.word);
  const closeWords = wordBreakdown
    .filter((w) => w.status === 'close')
    .map((w) => w.word);
  const missedWords = wordBreakdown
    .filter((w) => w.status === 'missed')
    .map((w) => w.word);

  const weightedCorrect = matchedWords.length + closeWords.length * 0.55;
  const accuracyPct =
    matchedWords.length === targetWords.length
      ? 100
      : Math.min(99, Math.round((weightedCorrect / targetWords.length) * 100));

  const issuesSummaryAr: string[] = [];
  const seenTips = new Set<string>();
  for (const item of wordBreakdown) {
    if (item.status === 'close' && item.phoneticTipAr && !seenTips.has(item.phoneticTipAr)) {
      seenTips.add(item.phoneticTipAr);
      issuesSummaryAr.push(item.phoneticTipAr);
    }
  }
  if (missedWords.length > 0) {
    issuesSummaryAr.push(
      `كلمات مفقودة أو غير واضحة (${missedWords.length}): ${missedWords.join(' ، ')} — استمع للجملة بسرعة 0.7x وكررها بوضوح.`,
    );
  }

  let feedbackAr = '';
  if (closeWords.length === 0 && missedWords.length === 0) {
    feedbackAr = 'نطق ممتاز ومطابق 100% يا حسام! مخارج الحروف واضحة وممتازة.';
  } else if (accuracyPct >= 75) {
    feedbackAr = `نطق جيد جداً (${accuracyPct}٪) يا حسام! عدّل الملاحظات البسيطة بالأسفل ليصبح نطقك مطابقاً 100٪.`;
  } else if (accuracyPct >= 45) {
    feedbackAr = `محاولة طيبة (${accuracyPct}٪) — راجع الكلمات القريبة والمفقودة بالأسفل واستمع للنطق البطيء (0.7x).`;
  } else {
    feedbackAr =
      'بداية جيدة! استمع للمعلمة بسرعة 0.7x وراقب نصائح اللسان والشفتين بالأسفل ثم أعد المحاولة.';
  }

  return {
    accuracyPct,
    matchedWords,
    missedWords,
    closeWords,
    wordBreakdown,
    audioDetected,
    peakLevelPct,
    spokenNormalized,
    feedbackAr,
    issuesSummaryAr,
  };
}
