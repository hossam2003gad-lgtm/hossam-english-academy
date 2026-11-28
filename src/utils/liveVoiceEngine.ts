import type { LiveServerMessage, Session } from '@google/genai';
import type {
  Participant,
  RemoteParticipant,
  RemoteTrack,
  RemoteTrackPublication,
  Room,
  TranscriptionSegment,
} from 'livekit-client';
import type {
  AiChatMessage,
  AiTutorMode,
  AppState,
  AudioAccent,
  DailyMood,
  InteractiveLesson,
  StudyTask,
  VideoResource,
} from '@/types/coach';
import {
  buildUnifiedTutorSystemPrompt,
  detectLearnerHesitation,
  isFoundationalZeroBeginner,
  parseApiKeyPool,
  redactClientSecrets,
  sendAiTutorMessage,
} from '@/utils/aiTutor';
import {
  getSpeechRecognitionCtor,
  resolveNeuralFemaleVoice,
  speakEnglish,
  stopSpeaking,
} from '@/utils/audio';

export type LiveVoiceTrack = 'livekit-webrtc' | 'gemini-live' | 'hybrid-vad';

export type LiveInputMode = 'hands_free' | 'push_to_talk';

export type LiveVoicePhase =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'muted'
  | 'error';

export interface LiveTranscriptTurn {
  id: string;
  role: 'user' | 'assistant';
  textEn: string;
  textAr?: string;
  timestamp: string;
  providerLabel?: string;
  isStreaming?: boolean;
  interrupted?: boolean;
}

export interface LiveVoiceCallConfig {
  state: AppState;
  mode?: AiTutorMode;
  lessonContext?: StudyTask | VideoResource | null;
  lesson?: InteractiveLesson | null;
  activeWorkbookSummary?: string;
  dailyMood?: DailyMood;
  fsrsDueWords?: string[];
  useLocalKokoro?: boolean;
  inputMode?: LiveInputMode;
  roleplayScenarioTitleEn?: string;
  livekit?: {
    url?: string;
    apiKey?: string;
    apiSecret?: string;
  };
  onPhaseChange?: (phase: LiveVoicePhase) => void;
  onTrackChange?: (track: LiveVoiceTrack, labelAr: string) => void;
  onTranscriptChange?: (turns: LiveTranscriptTurn[]) => void;
  onLivePartialUserText?: (text: string) => void;
  onLivePartialAssistantText?: (text: string) => void;
  onMicLevel?: (levelPct: number) => void;
  onBargeIn?: () => void;
  onHesitationChange?: (hesitant: boolean) => void;
  onNotice?: (noticeAr: string | null) => void;
  onError?: (errorAr: string) => void;
}

export interface LiveVoiceSessionController {
  start: () => Promise<void>;
  stop: () => Promise<LiveTranscriptTurn[]>;
  toggleMute: () => boolean;
  setMuted: (muted: boolean) => void;
  setInputMode: (mode: LiveInputMode) => void;
  getInputMode: () => LiveInputMode;
  setPushToTalkActive: (active: boolean) => void;
  isPushToTalkActive: () => boolean;
  interruptPlayback: () => void;
  sendTextTurn: (text: string) => Promise<void>;
  getTranscript: () => LiveTranscriptTurn[];
  getPhase: () => LiveVoicePhase;
  getTrack: () => LiveVoiceTrack;
}

interface LiveTokenApiResponse {
  ok?: boolean;
  configured?: boolean;
  token?: string;
  model?: string;
  fallbackMode?: string;
  errorAr?: string;
}

interface LiveKitTokenApiResponse {
  ok?: boolean;
  configured?: boolean;
  url?: string;
  token?: string;
  roomName?: string;
  identity?: string;
  fallbackMode?: string;
  errorAr?: string;
}

interface KokoroPipelineLike {
  generate: (
    text: string,
    opts?: { voice?: string; speed?: number },
  ) => Promise<{ audio: Float32Array; sampling_rate?: number }>;
}

let cachedKokoroInstance: KokoroPipelineLike | null = null;
let cachedKokoroPromise: Promise<KokoroPipelineLike | null> | null = null;

// ---------------------------------------------------------------------------
// Pure PCM / WAV / Sentence Streaming Utilities (Unit-Testable)
// ---------------------------------------------------------------------------

/** Converts normalized [-1, 1] Float32 PCM samples into little-endian Int16 PCM. */
export function float32ToInt16Pcm(float32: Float32Array): Int16Array {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i += 1) {
    const clamped = Math.max(-1, Math.min(1, float32[i] ?? 0));
    pcm16[i] = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
  }
  return pcm16;
}

function uint8ToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToUint8(base64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Encodes Float32 PCM audio into base64 little-endian Int16 PCM for Gemini Live WebSocket. */
export function float32ToBase64Pcm16(float32: Float32Array): string {
  const pcm16 = float32ToInt16Pcm(float32);
  return uint8ToBase64(new Uint8Array(pcm16.buffer, pcm16.byteOffset, pcm16.byteLength));
}

/** Decodes base64 Int16 PCM (e.g. 24kHz Gemini Live audio output) into Float32 [-1, 1]. */
export function pcm16Base64ToFloat32(base64: string): Float32Array {
  const bytes = base64ToUint8(base64);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  const out = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i += 1) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

/** Linearly resamples Float32 audio from native mic sampleRate down to 16kHz. */
export function downsampleFloat32(
  input: Float32Array,
  inputSampleRate: number,
  outputSampleRate = 16000,
): Float32Array {
  if (!input.length || inputSampleRate <= 0 || inputSampleRate === outputSampleRate) {
    return input;
  }
  const ratio = inputSampleRate / outputSampleRate;
  const newLength = Math.max(1, Math.round(input.length / ratio));
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i += 1) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    if (end <= start) {
      result[i] = input[Math.min(start, input.length - 1)] ?? 0;
    } else {
      let sum = 0;
      for (let j = start; j < end; j += 1) {
        sum += input[j] ?? 0;
      }
      result[i] = sum / (end - start);
    }
  }
  return result;
}

/** Wraps Float32 PCM samples in a standard RIFF/WAVE mono PCM16 Blob for Groq Whisper STT. */
export function encodePcm16ToWavBlob(
  samples: Float32Array,
  sampleRate = 16000,
): Blob {
  const pcm16 = float32ToInt16Pcm(samples);
  const dataByteLength = pcm16.byteLength;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeStr(36, 'data');
  view.setUint32(40, dataByteLength, true);

  new Int16Array(buffer, 44).set(pcm16);
  return new Blob([buffer], { type: 'audio/wav' });
}

const EMOJI_STRIP_RE =
  /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u{E0020}-\u{E007F}\uFE0F\u200D\u20E3]/gu;

/**
 * Strips Unicode emojis/pictographs/flags/modifiers using `/u` and removes any
 * stray lone UTF-16 surrogates or U+FFFD replacement characters without splitting
 * valid non-emoji astral pairs.
 */
function stripEmojisSafely(text: string, replacement = ''): string {
  const withoutEmojis = text.replace(EMOJI_STRIP_RE, replacement);
  let out = '';
  for (let i = 0; i < withoutEmojis.length; i += 1) {
    const code = withoutEmojis.charCodeAt(i);
    if (code === 0xfffd) {
      if (replacement) out += replacement;
      continue;
    }
    if (code >= 0xd800 && code <= 0xdbff) {
      const next =
        i + 1 < withoutEmojis.length ? withoutEmojis.charCodeAt(i + 1) : 0;
      if (next >= 0xdc00 && next <= 0xdfff) {
        out += withoutEmojis[i] + withoutEmojis[i + 1];
        i += 1;
      } else if (replacement) {
        out += replacement;
      }
      continue;
    }
    if (code >= 0xdc00 && code <= 0xdfff) {
      if (replacement) out += replacement;
      continue;
    }
    out += withoutEmojis[i];
  }
  return out;
}

/** Splits spoken English text into crisp sentences for low-latency sentence-streaming TTS. */
export function splitSentencesForStreaming(text: string): string[] {
  if (!text) return [];
  const clean = stripEmojisSafely(text, ' ')
    .replace(/[*_`#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return [];

  const rawChunks = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Merge tiny fragments so Edge/Kokoro TTS delivers natural cadence
  const merged: string[] = [];
  for (const chunk of rawChunks) {
    if (merged.length > 0 && chunk.length < 18) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${chunk}`.trim();
    } else {
      merged.push(chunk);
    }
  }
  return merged.length > 0 ? merged : [clean];
}

/** Strips markdown syntax markers (*, **, _, __, `, #) cleanly for display & speech synthesis. */
export function stripMarkdownFormatting(text: string): string {
  if (!text) return '';
  const withoutMarkdown = text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(^|[\s("'])\*([^*\n]+)\*(?=$|[\s.,!?;:)"'])/g, '$1$2')
    .replace(/(^|[\s("'])_([^_\n]+)_(?=$|[\s.,!?;:)"'])/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_`#]/g, '');
  return stripEmojisSafely(withoutMarkdown)
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpeechRecognitionResultSlice {
  text: string;
  resultsLength: number;
}

function normalizeSpeechToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
}

function normalizeSpeechWords(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .map(normalizeSpeechToken)
    .filter(Boolean);
}

function wordArraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Collapses consecutive repeated multi-word phrases or 3+ identical single-word
 * ASR echoes (e.g. "hi how are you hi how are you" -> "hi how are you") while
 * preserving natural short expressions such as "bye bye" or "had had".
 */
export function collapseRepeatedTranscriptPhrases(text: string): string {
  const collapsedSpaces = (text ?? '').replace(/\s+/g, ' ').trim();
  if (!collapsedSpaces) return '';
  const tokens = collapsedSpaces.split(' ');
  if (tokens.length < 2) return collapsedSpaces;

  let changed = true;
  while (changed) {
    changed = false;
    const normTokens = tokens.map(normalizeSpeechToken);

    const maxLen = Math.floor(tokens.length / 2);
    for (let len = maxLen; len >= 2 && !changed; len -= 1) {
      for (let i = 0; i <= tokens.length - len * 2; i += 1) {
        let matches = true;
        for (let k = 0; k < len; k += 1) {
          const a = normTokens[i + k];
          const b = normTokens[i + len + k];
          if (!a || !b || a !== b) {
            matches = false;
            break;
          }
        }
        if (matches) {
          const firstEnd = tokens[i + len - 1] ?? '';
          const secondEnd = tokens[i + len * 2 - 1] ?? '';
          if (!/[.!?؟]$/.test(firstEnd) && /[.!?؟]$/.test(secondEnd)) {
            tokens[i + len - 1] = `${firstEnd.replace(/[,،;:\-]+$/, '')}${secondEnd.slice(-1)}`;
          }
          tokens.splice(i + len, len);
          changed = true;
          break;
        }
      }
    }

    if (!changed) {
      for (let i = 0; i <= tokens.length - 3; i += 1) {
        const a = normTokens[i];
        if (!a) continue;
        if (a === normTokens[i + 1] && a === normTokens[i + 2]) {
          let runEnd = i + 3;
          while (runEnd < tokens.length && normTokens[runEnd] === a) {
            runEnd += 1;
          }
          tokens.splice(i + 1, runEnd - (i + 1));
          changed = true;
          break;
        }
      }
    }
  }

  return tokens.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Extracts ONLY newly spoken segments at or after `cursorIndex` from a continuous
 * SpeechRecognitionResultList, collapsing overlapping cumulative prefixes and
 * repeated phrase echoes so prior turns or echoes never accumulate.
 */
export function extractIncrementalSpeechTranscript(
  results: ArrayLike<{ isFinal?: boolean; 0?: { transcript?: string } }> | undefined,
  cursorIndex: number,
): SpeechRecognitionResultSlice {
  if (!results || typeof results.length !== 'number' || results.length <= 0) {
    return { text: '', resultsLength: 0 };
  }
  const safeCursor = Math.max(0, Math.min(cursorIndex, results.length));
  const chunks: string[] = [];
  let lastChunkIsFinal = false;

  for (let i = safeCursor; i < results.length; i += 1) {
    const rawSeg = results[i]?.[0]?.transcript?.trim() ?? '';
    const seg = collapseRepeatedTranscriptPhrases(rawSeg);
    if (!seg) continue;

    const segWords = normalizeSpeechWords(seg);
    const isFinal = Boolean(results[i]?.isFinal);

    if (chunks.length === 0) {
      chunks.push(seg);
      lastChunkIsFinal = isFinal;
      continue;
    }

    const joined = chunks.join(' ');
    const joinedWords = normalizeSpeechWords(joined);
    const prev = chunks[chunks.length - 1];
    const prevWords = normalizeSpeechWords(prev);

    // 1. Skip if seg is an exact repeat of prev or trailing echo of joined text
    if (
      segWords.length > 0 &&
      joinedWords.length >= segWords.length &&
      (segWords.length >= 2 || prevWords.length === 1 || !lastChunkIsFinal) &&
      wordArraysEqual(joinedWords.slice(-segWords.length), segWords)
    ) {
      lastChunkIsFinal = lastChunkIsFinal || isFinal;
      continue;
    }

    // 2. Replace entire buffer if browser emitted a cumulative prefix expansion
    if (
      joinedWords.length > 0 &&
      segWords.length >= joinedWords.length &&
      wordArraysEqual(segWords.slice(0, joinedWords.length), joinedWords)
    ) {
      chunks.splice(0, chunks.length, seg);
      lastChunkIsFinal = isFinal;
      continue;
    }

    // 3. Replace previous segment if seg expands previous segment cumulatively
    if (
      prevWords.length > 0 &&
      segWords.length >= prevWords.length &&
      wordArraysEqual(segWords.slice(0, prevWords.length), prevWords)
    ) {
      chunks[chunks.length - 1] = seg;
      lastChunkIsFinal = isFinal;
      continue;
    }

    // 4. Trim suffix-prefix word overlap (k >= 2 words, or k === 1 for interim revision)
    let overlapWords = 0;
    const maxOverlap = Math.min(joinedWords.length, segWords.length);
    const minOverlap = !lastChunkIsFinal && segWords.length >= 2 ? 1 : 2;
    for (let k = maxOverlap; k >= minOverlap; k -= 1) {
      if (wordArraysEqual(joinedWords.slice(-k), segWords.slice(0, k))) {
        overlapWords = k;
        break;
      }
    }
    if (overlapWords > 0) {
      const segTokens = seg.split(/\s+/);
      let consumedWords = 0;
      let tokenIdx = 0;
      while (tokenIdx < segTokens.length && consumedWords < overlapWords) {
        if (normalizeSpeechToken(segTokens[tokenIdx])) {
          consumedWords += 1;
        }
        tokenIdx += 1;
      }
      const remainder = segTokens.slice(tokenIdx).join(' ').trim();
      if (remainder) {
        chunks.push(remainder);
        lastChunkIsFinal = isFinal;
      }
      continue;
    }

    chunks.push(seg);
    lastChunkIsFinal = isFinal;
  }

  return {
    text: collapseRepeatedTranscriptPhrases(chunks.join(' ').replace(/\s+/g, ' ').trim()),
    resultsLength: results.length,
  };
}

/** Extracts clean spoken English lines from a bilingual tutor reply. */
export function extractSpeakableEnglishFromReply(reply: string): string {
  const withoutArabicParens = reply
    .replace(/\*{0,2}\([^()]*[\u0600-\u06FF][^()]*\)\*{0,2}/g, ' ')
    .trim();

  const lines = withoutArabicParens
    .split(/\r?\n/)
    .map((l) => stripMarkdownFormatting(l))
    .filter(Boolean);

  const pureEnglishLines = lines.filter((clean) => {
    if (!clean) return false;
    const latin = (clean.match(/[A-Za-z]/g) ?? []).length;
    const arabic = (clean.match(/[\u0600-\u06FF]/g) ?? []).length;
    return arabic === 0 && latin >= 4;
  });

  if (pureEnglishLines.length > 0) {
    return stripEmojisSafely(pureEnglishLines.join(' '))
      .replace(/\s+/g, ' ')
      .trim();
  }

  const englishLines = lines.filter((clean) => {
    if (!clean) return false;
    const latin = (clean.match(/[A-Za-z]/g) ?? []).length;
    const arabic = (clean.match(/[\u0600-\u06FF]/g) ?? []).length;
    return latin > arabic * 2 && latin >= 4;
  });

  if (englishLines.length > 0) {
    return stripEmojisSafely(
      englishLines
        .join(' ')
        .replace(
          /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF][\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s!?.،؛:\-—]*/g,
          ' ',
        ),
    )
      .replace(/[\s\-—:·]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  const strippedArabic = stripMarkdownFormatting(
    withoutArabicParens
      .replace(
        /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF][\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\s!?.،؛:\-—]*/g,
        ' ',
      )
      .replace(/[«»[\]{}]/g, ' '),
  )
    .replace(/^[\s\-—:·]+|[\s\-—:·]+$/g, '')
    .trim();

  return /[A-Za-z]{2,}/.test(strippedArabic) ? strippedArabic : '';
}

/** Extracts concise Arabic guidance without repeating the English bubble text or raw markdown. */
export function extractArabicSupportLine(reply: string): string | undefined {
  const hints: string[] = [];

  for (const rawLine of reply.split(/\r?\n/)) {
    const cleanLine = stripMarkdownFormatting(rawLine);
    if (!cleanLine) continue;

    const arabicCount = (cleanLine.match(/[\u0600-\u06FF]/g) ?? []).length;
    if (arabicCount < 2) continue;

    const inlineArabicMatches = cleanLine.match(/\([^()]*[\u0600-\u06FF][^()]*\)/g) ?? [];
    const outsideParens = cleanLine
      .replace(/\([^()]*[\u0600-\u06FF][^()]*\)/g, ' ')
      .trim();
    const outsideLatinCount = (outsideParens.match(/[A-Za-z]/g) ?? []).length;
    const outsideArabicCount = (outsideParens.match(/[\u0600-\u06FF]/g) ?? []).length;
    const isEnglishLineWithInlineArabic =
      inlineArabicMatches.length > 0 && outsideLatinCount >= 4 && outsideArabicCount < 2;

    if (!isEnglishLineWithInlineArabic) {
      const strippedLeadingEnglish = cleanLine
        .replace(/^(?:[A-Za-z0-9\s,'"’\-:;()]+[?!.]\s+)+(?=[\u0600-\u06FF])/, '')
        .trim();
      const targetLine = strippedLeadingEnglish || cleanLine;
      const targetArabicCount = (targetLine.match(/[\u0600-\u06FF]/g) ?? []).length;
      const targetLatinCount = (targetLine.match(/[A-Za-z]/g) ?? []).length;
      if (targetArabicCount >= targetLatinCount * 0.45) {
        if (!hints.includes(targetLine)) {
          hints.push(targetLine);
        }
        continue;
      }
    }

    // Extract inline Arabic parenthetical coaching hints such as *(جاوب: I'm good, thank you.)*
    for (const match of inlineArabicMatches) {
      const inner = match.replace(/^[(\s]+|[)\s]+$/g, '').trim();
      if (inner && !hints.includes(inner)) {
        hints.push(inner);
      }
    }
  }

  if (hints.length === 0) return undefined;
  const cleaned = stripEmojisSafely(hints.join(' · '));
  const truncated = Array.from(cleaned).slice(0, 260).join('').trim();
  return truncated || undefined;
}

/**
 * Normalizes any bilingual assistant or user turn so raw markdown (*, **, _, #)
 * and emojis never appear and English spoken text (`textEn`) stays strictly separated
 * from RTL Arabic guidance (`textAr`).
 */
export function normalizeBilingualTurnText(
  rawText: string,
  explicitAr?: string,
): { textEn: string; textAr?: string } {
  const cleanRaw = redactClientSecrets(rawText ?? '');
  const extractedEn = stripMarkdownFormatting(extractSpeakableEnglishFromReply(cleanRaw));
  const extractedAr = extractArabicSupportLine(cleanRaw);
  const cleanExplicitAr = explicitAr
    ? stripMarkdownFormatting(redactClientSecrets(explicitAr))
    : undefined;
  const textAr =
    (cleanExplicitAr || (extractedAr ? stripMarkdownFormatting(extractedAr) : '')) || undefined;

  if (extractedEn) {
    return { textEn: extractedEn, textAr };
  }
  if (textAr) {
    return { textEn: '', textAr };
  }

  const fallback = stripMarkdownFormatting(cleanRaw);
  const hasArabic = /[\u0600-\u06FF]/.test(fallback);
  const hasLatin = /[A-Za-z]/.test(fallback);
  if (hasArabic && !hasLatin) {
    return { textEn: '', textAr: fallback || undefined };
  }
  return { textEn: fallback, textAr };
}

// ---------------------------------------------------------------------------
// LiveKit Turn-Detector & Backchannel Barge-In Guard (Unit-Testable)
// ---------------------------------------------------------------------------

const TRAILING_ELLIPSIS_RE = /(?:\.{2,}|…)\s*$/;
const TRAILING_CONTINUATION_PUNCT_RE = /[,،;:\-—]\s*$/;
const TERMINAL_SENTENCE_PUNCT_RE = /[.!?؟]\s*$/;
const TRAILING_HESITATION_OR_CONNECTOR_RE =
  /(?:^|\s)(?:i\s+mean|you\s+know|let\s+me(?:\s+(?:think|see|check))?|hold\s+on|how\s+(?:do|can)\s+i\s+say|what(?:'s|\s+is)\s+the\s+word|kind\s+of|sort\s+of|uh+|um+|erm+|er+|hmm+|actually|basically|literally|well|and|but|because|since|so|or|nor|yet|if|when|whenever|while|although|though|unless|until|then|that|which|who|where|to|for|with|without|about|from|into|onto|at|in|on|of|by|as|than|a|an|the|my|your|our|their|his|her|يعني|أقصد|اقصد|عشان|علشان|لأن|لان|بس|لو|لحظة|استنى|مش\s*عارف|و)\s*[,،;:\-—]*$/iu;

/**
 * Evaluates whether a partial learner transcript ends mid-thought (trailing filler,
 * dangling connector/preposition, or ellipsis) and returns extra End-Of-Utterance
 * grace delay in milliseconds (`1150ms` when unfinished vs `0ms` when complete).
 */
export function evaluateEndOfUtteranceGraceMs(partialText: string): number {
  const trimmed = (partialText ?? '').trim();
  if (!trimmed) return 0;

  if (TRAILING_ELLIPSIS_RE.test(trimmed)) {
    return 1150;
  }

  if (TRAILING_CONTINUATION_PUNCT_RE.test(trimmed)) {
    return 1150;
  }

  if (TERMINAL_SENTENCE_PUNCT_RE.test(trimmed)) {
    const withoutTerminal = trimmed.replace(TERMINAL_SENTENCE_PUNCT_RE, '').trim();
    return TRAILING_HESITATION_OR_CONNECTOR_RE.test(withoutTerminal) ? 1150 : 0;
  }

  return TRAILING_HESITATION_OR_CONNECTOR_RE.test(trimmed) ? 1150 : 0;
}

/**
 * Guards against false barge-in triggers from sub-threshold mic pops/noise
 * (`durationMs < 180` with `< 2` meaningful alphanumeric characters), while allowing
 * genuine spoken interruptions in `<50ms`.
 */
export function shouldAcceptBargeIn(spokenText: string, durationMs: number): boolean {
  const trimmed = (spokenText ?? '').trim();
  const safeDurationMs = Number.isFinite(durationMs) ? Math.max(0, durationMs) : 0;
  const meaningfulChars = trimmed.replace(/[^\p{L}\p{N}]/gu, '');

  if (safeDurationMs < 180 && meaningfulChars.length < 2) {
    return false;
  }

  return meaningfulChars.length >= 2 || safeDurationMs >= 180;
}

// ---------------------------------------------------------------------------
// Runtime Opt-in Local Browser Kokoro TTS Loader (Zero Bundle Bloat)
// ---------------------------------------------------------------------------

async function loadKokoroAtRuntime(): Promise<KokoroPipelineLike | null> {
  if (cachedKokoroInstance) return cachedKokoroInstance;
  if (cachedKokoroPromise) return cachedKokoroPromise;

  cachedKokoroPromise = (async () => {
    try {
      const runtimeCdnUrl = 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm';
      const mod = (await import(/* @vite-ignore */ runtimeCdnUrl)) as {
        KokoroTTS?: {
          from_pretrained: (
            modelId: string,
            options?: { dtype?: string; device?: string },
          ) => Promise<KokoroPipelineLike>;
        };
      };
      if (!mod?.KokoroTTS?.from_pretrained) return null;

      const hasWebGpu =
        typeof navigator !== 'undefined' &&
        'gpu' in navigator &&
        Boolean((navigator as unknown as { gpu?: unknown }).gpu);
      const instance = await mod.KokoroTTS.from_pretrained(
        'onnx-community/Kokoro-82M-v1.0-ONNX',
        {
          dtype: hasWebGpu ? 'fp32' : 'q8',
          device: hasWebGpu ? 'webgpu' : 'wasm',
        },
      );
      cachedKokoroInstance = instance;
      return instance;
    } catch {
      return null;
    } finally {
      cachedKokoroPromise = null;
    }
  })();

  return cachedKokoroPromise;
}

// ---------------------------------------------------------------------------
// Ephemeral Token, LiveKit Token & Whisper STT Helpers
// ---------------------------------------------------------------------------

async function fetchLiveKitToken(
  config: LiveVoiceCallConfig,
): Promise<LiveKitTokenApiResponse | null> {
  if (typeof fetch !== 'function') return null;

  try {
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;
    try {
      const dailyMood =
        config.dailyMood ??
        config.state.dailyMood ??
        config.state.settings.dailyMood ??
        'steady';
      const payload: Record<string, unknown> = {
        learnerName: config.state.settings.userName || 'Hossam',
        lessonId: config.lesson?.id ?? '',
        dailyMood,
        mode: config.mode ?? 'daily_chat',
        roleplayScenarioTitleEn: config.roleplayScenarioTitleEn ?? '',
        lessonTitleEn: config.lesson?.titleEn ?? '',
        correctFormEn: config.lesson?.correctFormEn ?? '',
      };
      if (config.livekit?.url) payload.livekitUrl = config.livekit.url;
      if (config.livekit?.apiKey) payload.livekitApiKey = config.livekit.apiKey;
      if (config.livekit?.apiSecret) {
        payload.livekitApiSecret = config.livekit.apiSecret;
      }

      const res = await fetch('/api/livekit-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller?.signal,
      });
      const contentType = res.headers?.get?.('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        return null;
      }
      return (await res.json()) as LiveKitTokenApiResponse;
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

async function fetchLiveEphemeralToken(
  userGeminiKey?: string,
): Promise<LiveTokenApiResponse | null> {
  if (typeof fetch !== 'function') return null;

  const tryCall = async (payload: Record<string, unknown>): Promise<LiveTokenApiResponse | null> => {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
      try {
        const res = await fetch('/api/live-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller?.signal,
        });
        const contentType = res.headers?.get?.('content-type') ?? '';
        if (!contentType.includes('application/json')) {
          return null;
        }
        return (await res.json()) as LiveTokenApiResponse;
      } finally {
        if (timer !== null) clearTimeout(timer);
      }
    } catch {
      return null;
    }
  };

  // First check server-configured key WITHOUT ever transmitting user's local Gemini key
  const serverAttempt = await tryCall({});
  if (serverAttempt?.ok && serverAttempt.token) {
    return serverAttempt;
  }

  // Only pass user's personal Gemini key when no server env is configured
  const cleanUserKey = userGeminiKey?.trim();
  if (serverAttempt && serverAttempt.configured === false && cleanUserKey) {
    const byokAttempt = await tryCall({ apiKey: cleanUserKey });
    if (byokAttempt?.ok && byokAttempt.token) {
      return byokAttempt;
    }
  }

  return serverAttempt;
}

async function transcribeWithGroqWhisper(
  samples16k: Float32Array,
  groqApiKey: string,
): Promise<string | null> {
  if (!groqApiKey.trim() || samples16k.length < 2400 || typeof fetch !== 'function') {
    return null;
  }
  try {
    const wavBlob = encodePcm16ToWavBlob(samples16k, 16000);
    const form = new FormData();
    form.append('file', wavBlob, 'speech.wav');
    form.append('model', 'whisper-large-v3-turbo');
    form.append('language', 'en');
    form.append('response_format', 'json');

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 6500) : null;
    try {
      const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqApiKey.trim()}`,
        },
        body: form,
        signal: controller?.signal,
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { text?: string };
      const text = json?.text?.trim();
      return text && text.length > 0 ? text : null;
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Live Voice Call Controller (Track 0 LiveKit + Track 1 Gemini Live + Track 2 VAD)
// ---------------------------------------------------------------------------

function createAudioContextSafe(sampleRate?: number): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    return sampleRate ? new Ctor({ sampleRate }) : new Ctor();
  } catch {
    try {
      return new Ctor();
    } catch {
      return null;
    }
  }
}

export function buildLiveVoiceSystemPrompt(config: LiveVoiceCallConfig): string {
  const mode = config.mode ?? 'daily_chat';
  const foundationalZero = isFoundationalZeroBeginner(
    config.state,
    config.lesson ?? config.lessonContext,
  );
  const base = buildUnifiedTutorSystemPrompt({
    state: config.state,
    mode,
    taskRole: 'live-voice',
    lessonContext: config.lessonContext,
    lesson: config.lesson,
    dailyMood: config.dailyMood,
    learnerMemory: config.state.learnerMemory,
    activeWorkbookSummary: config.activeWorkbookSummary,
    fsrsDueWords: config.fsrsDueWords,
  });

  const extraLines = foundationalZero
    ? [
        'LIVE VOICE CALL RULES (A0 FOUNDATIONAL ZERO MODE):',
        '- Greet Hossam gently in Arabic first, then pronounce ONLY 1-2 English letter sounds or single starter words (e.g. "A, E, I, O, U", "Book", "Pen", "Name", "Hello") slowly.',
        '- Ask him ONLY to listen and echo 1-2 single words or sounds after you.',
        '- STRICTLY FORBID open-ended English conversation questions or full multi-word sentences on Lesson 1 / A0 zero foundation.',
        '- STRICT SPOKEN FORMAT: NEVER use markdown characters (*, **, _, __, `, #), bullet lists, or emojis in any reply. Keep spoken English plain text on its own line, and place any short Arabic coaching line on a separate line without wrapping it in asterisks.',
        config.lesson
          ? `Active A0 Lesson Focus: "${config.lesson.titleEn}" — Starter words: "${config.lesson.correctFormEn}".`
          : '',
      ].filter(Boolean)
    : [
        'LIVE VOICE CALL RULES:',
        '- Respond in natural spoken English (1–3 concise, clear sentences) ideal for real-time audio dialogue.',
        '- Practice Answer -> Add -> Ask rhythm: answer Hossam warmly, add one helpful detail or gentle recast if needed, and ask one inviting follow-up question.',
        '- Include at most 1 short Arabic coaching hint line only when helpful for clarity or encouragement.',
        '- STRICT SPOKEN FORMAT: NEVER use markdown characters (*, **, _, __, `, #), bullet lists, or emojis in any reply. Keep spoken English pure plain text without inline Arabic words, and put any optional short Arabic hint on its own separate line without asterisks.',
        config.lesson
          ? `Active Lesson Focus: "${config.lesson.titleEn}" — Pattern: "${config.lesson.correctFormEn}".`
          : '',
        config.roleplayScenarioTitleEn
          ? `Roleplay Mission Active: "${config.roleplayScenarioTitleEn}". Stay in character and encourage Hossam to reply naturally.`
          : '',
      ].filter(Boolean);

  return `${base}\n${extraLines.join('\n')}`;
}

function mergeStreamingTranscriptSegment(prevRaw: string, nextChunk: string): string {
  const prev = (prevRaw ?? '').trim();
  const next = (nextChunk ?? '').replace(/\r?\n/g, ' ').trim();
  if (!next) return prev;
  if (!prev) return next;
  if (next.toLowerCase().startsWith(prev.toLowerCase())) {
    return next;
  }
  if (prev.toLowerCase().endsWith(next.toLowerCase())) {
    return prev;
  }
  const needsSpace = !/[\s(\["'“]$/.test(prev) && !/^[.,!?;:'’)\]\s]/.test(next);
  return collapseRepeatedTranscriptPhrases(
    needsSpace ? `${prev} ${next}` : `${prev}${next}`,
  );
}

export function createLiveVoiceController(
  config: LiveVoiceCallConfig,
): LiveVoiceSessionController {
  let phase: LiveVoicePhase = 'idle';
  let activeTrack: LiveVoiceTrack = 'hybrid-vad';
  let inputMode: LiveInputMode = config.inputMode ?? 'hands_free';
  let pushToTalkActive = false;
  let isMuted = inputMode === 'push_to_talk';
  let stopped = false;

  const transcript: LiveTranscriptTurn[] = [];
  const chatHistory: AiChatMessage[] = [...(config.state.aiChatHistory ?? []).slice(-8)];

  // Playback / Barge-in State
  let playbackCtx: AudioContext | null = null;
  let nextPlayTime = 0;
  const activeAudioNodes = new Set<AudioBufferSourceNode>();
  let playbackGeneration = 0;
  let ttsAbortControllers = new Set<AbortController>();
  let isAiAudioPlaying = false;
  let ttsEndedCooldownUntilMs = 0;
  let speechRecCooldownTimer: ReturnType<typeof setTimeout> | null = null;

  // Track 0 (LiveKit WebRTC) resources
  let livekitRoom: Room | null = null;
  const livekitAudioElements = new Set<HTMLMediaElement>();

  // Track 1 (Gemini Live) resources
  let geminiSession: Session | null = null;
  let geminiMicCtx: AudioContext | null = null;
  let geminiMicStream: MediaStream | null = null;
  let geminiProcessor: ScriptProcessorNode | null = null;
  let geminiSourceNode: MediaStreamAudioSourceNode | null = null;
  let activeStreamingUserTurnId: string | null = null;
  let activeStreamingAiTurnId: string | null = null;
  const geminiRawUserTextByTurnId = new Map<string, string>();
  const geminiRawAiTextByTurnId = new Map<string, string>();

  // Track 2 (Hybrid VAD + STT + Brain + Streaming TTS) resources
  let micVadInstance: { start: () => Promise<void>; pause: () => Promise<void>; destroy: () => Promise<void> } | null = null;
  let rmsStream: MediaStream | null = null;
  let rmsCtx: AudioContext | null = null;
  let rmsTimer: ReturnType<typeof setInterval> | null = null;
  let pendingEouTimer: ReturnType<typeof setTimeout> | null = null;
  let pendingBufferedAudio: Float32Array[] = [];
  let speechActivityStartMs = 0;
  let speechRec: {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    maxAlternatives: number;
    onresult: ((ev: { results: ArrayLike<{ isFinal?: boolean; 0?: { transcript: string } }> }) => void) | null;
    onerror: ((ev: { error?: string }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
    abort?: () => void;
  } | null = null;
  let speechRecTranscriptBuffer = '';
  let pttCarryOverTranscript = '';
  let speechRecResultCursor = 0;
  let speechRecLastResultCount = 0;
  let speechRecEpoch = 0;
  let speechRecPausedForAi = false;
  let speechRecBlockedByPermission = false;
  let lastVoiceUtteranceNormalized = '';
  let lastVoiceUtteranceAtMs = 0;
  let turnIdCounter = 0;
  let turnEpoch = 0;
  let processingTurn = false;
  let startBrowserSpeechRecognitionImpl: (() => void) | null = null;

  const nextTurnId = (prefix: string) => `${prefix}-${Date.now()}-${++turnIdCounter}`;

  const clearPendingEouTimer = () => {
    if (pendingEouTimer !== null) {
      clearTimeout(pendingEouTimer);
      pendingEouTimer = null;
    }
  };

  const clearSpeechRecCooldownTimer = () => {
    if (speechRecCooldownTimer !== null) {
      clearTimeout(speechRecCooldownTimer);
      speechRecCooldownTimer = null;
    }
  };

  const detachAndStopSpeechRec = () => {
    const rec = speechRec;
    speechRecEpoch += 1;
    speechRec = null;
    if (!rec) return;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
    try {
      if (typeof rec.abort === 'function') {
        rec.abort();
      } else {
        rec.stop();
      }
    } catch {
      // Ignore abort/stop errors
    }
  };

  /**
   * Captures the buffered partial/final user transcript, clears it immediately,
   * advances the recognition result cursor past seen segments, and resets/restarts
   * SpeechRecognition cleanly when active so Chrome drops all previous turns.
   */
  const consumeBufferedSpeechTranscript = (): string => {
    const combined = [pttCarryOverTranscript, speechRecTranscriptBuffer]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    const captured = collapseRepeatedTranscriptPhrases(combined);
    pttCarryOverTranscript = '';
    speechRecTranscriptBuffer = '';
    speechRecResultCursor = speechRecLastResultCount;
    config.onLivePartialUserText?.('');

    if (
      speechRec &&
      !stopped &&
      !isMuted &&
      !speechRecPausedForAi &&
      !isAiAudioPlaying &&
      activeTrack === 'hybrid-vad'
    ) {
      try {
        if (typeof speechRec.abort === 'function') {
          speechRec.abort();
        } else {
          speechRec.stop();
        }
      } catch {
        // Ignore abort/stop errors; cursor already isolates prior segments
      }
    }

    return captured;
  };

  /** Stops SpeechRecognition during AI TTS playback so tutor audio never echoes into Turn N+1. */
  const pauseSpeechRecognitionForAiOutput = () => {
    clearSpeechRecCooldownTimer();
    speechRecPausedForAi = true;
    clearPendingEouTimer();
    pendingBufferedAudio = [];
    pttCarryOverTranscript = '';
    speechRecTranscriptBuffer = '';
    speechRecResultCursor = speechRecLastResultCount;
    config.onLivePartialUserText?.('');
    detachAndStopSpeechRec();
  };

  /** Starts a fresh SpeechRecognition session with zeroed cursor once AI playback ends or is interrupted. */
  const resumeFreshSpeechRecognitionAfterPlayback = () => {
    speechRecPausedForAi = false;
    pttCarryOverTranscript = '';
    speechRecTranscriptBuffer = '';
    speechRecResultCursor = 0;
    speechRecLastResultCount = 0;
    config.onLivePartialUserText?.('');
    if (
      !stopped &&
      !isMuted &&
      activeTrack === 'hybrid-vad' &&
      (inputMode === 'hands_free' || pushToTalkActive) &&
      Date.now() >= ttsEndedCooldownUntilMs
    ) {
      startBrowserSpeechRecognitionImpl?.();
    }
  };

  const setPhase = (next: LiveVoicePhase) => {
    phase = next;
    config.onPhaseChange?.(next);
  };

  const emitTranscript = () => {
    config.onTranscriptChange?.([...transcript]);
  };

  const upsertTurn = (turn: LiveTranscriptTurn) => {
    const idx = transcript.findIndex((t) => t.id === turn.id);
    if (idx >= 0) {
      transcript[idx] = turn;
    } else {
      transcript.push(turn);
    }
    emitTranscript();
  };

  const ensurePlaybackCtx = (preferredRate?: number): AudioContext | null => {
    if (playbackCtx && playbackCtx.state !== 'closed') {
      if (playbackCtx.state === 'suspended') {
        void playbackCtx.resume();
      }
      return playbackCtx;
    }
    playbackCtx = createAudioContextSafe(preferredRate);
    nextPlayTime = 0;
    return playbackCtx;
  };

  /** Immediately halts every queued/playing AudioBufferSourceNode & pending TTS fetch (<50ms Barge-In). */
  const interruptPlayback = () => {
    const wasPlaying = isAiAudioPlaying || activeAudioNodes.size > 0;
    const wasPausedForAi = speechRecPausedForAi;
    clearSpeechRecCooldownTimer();
    playbackGeneration += 1;
    nextPlayTime = 0;
    isAiAudioPlaying = false;

    for (const ctrl of ttsAbortControllers) {
      try {
        ctrl.abort();
      } catch {
        // Ignore abort errors
      }
    }
    ttsAbortControllers.clear();

    for (const node of activeAudioNodes) {
      try {
        node.onended = null;
        node.stop(0);
        node.disconnect();
      } catch {
        // Ignore stop errors on already-ended nodes
      }
    }
    activeAudioNodes.clear();

    stopSpeaking();

    if (activeTrack === 'livekit-webrtc' && livekitRoom) {
      try {
        const bytes = new TextEncoder().encode(JSON.stringify({ type: 'interrupt' }));
        void livekitRoom.localParticipant.publishData(bytes, {
          reliable: true,
          topic: 'tutor-control',
        });
      } catch {
        // Ignore transient data channel error
      }
    }

    if (activeStreamingAiTurnId) {
      const idx = transcript.findIndex((t) => t.id === activeStreamingAiTurnId);
      if (idx >= 0) {
        transcript[idx] = {
          ...transcript[idx],
          isStreaming: false,
          interrupted: true,
        };
        emitTranscript();
      }
      activeStreamingAiTurnId = null;
    }

    if (wasPlaying) {
      config.onBargeIn?.();
    }
    if (stopped) return;
    if (inputMode === 'push_to_talk' && !pushToTalkActive) {
      isMuted = true;
      setPhase('muted');
      return;
    }
    if (!isMuted && phase === 'speaking') {
      setPhase('listening');
    }
    if (activeTrack === 'hybrid-vad' && (wasPlaying || wasPausedForAi)) {
      ttsEndedCooldownUntilMs = 0;
      resumeFreshSpeechRecognitionAfterPlayback();
    }
  };

  const scheduleFloat32PcmPlayback = (samples: Float32Array, sampleRate = 24000) => {
    if (stopped || samples.length === 0) return;
    const ctx = ensurePlaybackCtx(sampleRate);
    if (!ctx) return;

    const audioBuffer = ctx.createBuffer(1, samples.length, sampleRate);
    audioBuffer.getChannelData(0).set(samples);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.01, nextPlayTime);
    nextPlayTime = startAt + audioBuffer.duration;

    activeAudioNodes.add(source);
    isAiAudioPlaying = true;
    if (phase !== 'speaking') {
      setPhase('speaking');
    }

    source.onended = () => {
      activeAudioNodes.delete(source);
      if (activeAudioNodes.size === 0) {
        isAiAudioPlaying = false;
        ttsEndedCooldownUntilMs = Date.now() + 450;
        if (!stopped && phase === 'speaking') {
          setPhase(isMuted ? 'muted' : 'listening');
        }
      }
    };

    source.start(startAt);
  };

  const playEncodedAudioBytesWithBargeIn = async (
    arrayBuffer: ArrayBuffer,
    generation: number,
  ): Promise<boolean> => {
    if (stopped || generation !== playbackGeneration) return false;
    const ctx = ensurePlaybackCtx();
    if (!ctx) return false;

    try {
      const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
      if (stopped || generation !== playbackGeneration) return false;

      return await new Promise<boolean>((resolve) => {
        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.connect(ctx.destination);
        activeAudioNodes.add(source);
        isAiAudioPlaying = true;
        setPhase('speaking');

        const cleanupWatcher = setInterval(() => {
          if (stopped || generation !== playbackGeneration) {
            clearInterval(cleanupWatcher);
            try {
              source.stop(0);
              source.disconnect();
            } catch {
              // Ignore
            }
            activeAudioNodes.delete(source);
            resolve(false);
          }
        }, 30);

        source.onended = () => {
          clearInterval(cleanupWatcher);
          activeAudioNodes.delete(source);
          if (activeAudioNodes.size === 0) {
            isAiAudioPlaying = false;
          }
          resolve(generation === playbackGeneration && !stopped);
        };

        source.start(0);
      });
    } catch {
      return false;
    }
  };

  const fetchNeuralTtsBuffer = async (
    sentence: string,
    generation: number,
  ): Promise<ArrayBuffer | null> => {
    if (stopped || generation !== playbackGeneration || typeof fetch !== 'function') {
      return null;
    }
    const accent: AudioAccent = config.state.settings.audio?.accent ?? 'en-US';
    const voice = resolveNeuralFemaleVoice(
      accent,
      config.state.settings.audio?.preferredNeuralVoiceId,
    );
    const rate = config.state.settings.audio?.rate ?? 0.95;

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (controller) ttsAbortControllers.add(controller);
    const timeout = controller ? setTimeout(() => controller.abort(), 5500) : null;

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sentence,
          voice: voice.id,
          rate,
        }),
        signal: controller?.signal,
      });
      if (!res.ok) return null;
      const contentType = res.headers?.get?.('content-type') ?? '';
      if (contentType && !contentType.includes('audio')) return null;
      const buf = await res.arrayBuffer();
      return buf.byteLength >= 200 ? buf : null;
    } catch {
      return null;
    } finally {
      if (timeout !== null) clearTimeout(timeout);
      if (controller) ttsAbortControllers.delete(controller);
    }
  };

  const speakSentencesStreaming = async (replyText: string) => {
    const speakable = extractSpeakableEnglishFromReply(replyText);
    if (!speakable || stopped) {
      if (!stopped) {
        setPhase(isMuted || (inputMode === 'push_to_talk' && !pushToTalkActive) ? 'muted' : 'listening');
      }
      return;
    }

    const sentences = splitSentencesForStreaming(speakable);
    if (sentences.length === 0) {
      if (!stopped) {
        setPhase(isMuted || (inputMode === 'push_to_talk' && !pushToTalkActive) ? 'muted' : 'listening');
      }
      return;
    }

    const myGen = playbackGeneration;
    let didStartPlayback = true;
    isAiAudioPlaying = true;
    setPhase('speaking');
    if (activeTrack === 'hybrid-vad') {
      pauseSpeechRecognitionForAiOutput();
    }

    try {
      const kokoroPipeline = config.useLocalKokoro ? await loadKokoroAtRuntime() : null;
      if (stopped || myGen !== playbackGeneration) {
        didStartPlayback = false;
        return;
      }

      // Prefetch sentence 0 immediately
      let nextBufferPromise: Promise<ArrayBuffer | null> | null = !kokoroPipeline
        ? fetchNeuralTtsBuffer(sentences[0], myGen)
        : null;

      for (let i = 0; i < sentences.length; i += 1) {
        if (stopped || myGen !== playbackGeneration) break;
        isAiAudioPlaying = true;
        const sentence = sentences[i];

        if (kokoroPipeline) {
          try {
            const out = await kokoroPipeline.generate(sentence, {
              voice: 'af_bella',
              speed: config.state.settings.audio?.rate ?? 1,
            });
            if (stopped || myGen !== playbackGeneration) break;
            if (out?.audio?.length) {
              const sampleRate = out.sampling_rate ?? 24000;
              const ctx = ensurePlaybackCtx(sampleRate);
              if (ctx) {
                const buf = ctx.createBuffer(1, out.audio.length, sampleRate);
                buf.getChannelData(0).set(out.audio);
                await new Promise<void>((resolve) => {
                  const source = ctx.createBufferSource();
                  source.buffer = buf;
                  source.connect(ctx.destination);
                  activeAudioNodes.add(source);
                  isAiAudioPlaying = true;
                  const watcher = setInterval(() => {
                    if (stopped || myGen !== playbackGeneration) {
                      clearInterval(watcher);
                      try {
                        source.stop(0);
                      } catch {
                        // Ignore
                      }
                      activeAudioNodes.delete(source);
                      resolve();
                    }
                  }, 30);
                  source.onended = () => {
                    clearInterval(watcher);
                    activeAudioNodes.delete(source);
                    if (activeAudioNodes.size === 0) isAiAudioPlaying = false;
                    resolve();
                  };
                  source.start(0);
                });
                continue;
              }
            }
          } catch {
            // Fall back cleanly to /api/tts for remaining sentences
          }
        }

        const currentBufferPromise = nextBufferPromise ?? fetchNeuralTtsBuffer(sentence, myGen);
        nextBufferPromise =
          i + 1 < sentences.length ? fetchNeuralTtsBuffer(sentences[i + 1], myGen) : null;

        const audioBuf = await currentBufferPromise;
        if (stopped || myGen !== playbackGeneration) break;

        if (audioBuf) {
          const played = await playEncodedAudioBytesWithBargeIn(audioBuf, myGen);
          if (!played) break;
        } else {
          // Fallback to Web Speech API sentence playback
          await new Promise<void>((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              clearInterval(guard);
              resolve();
            };
            const guard = setInterval(() => {
              if (stopped || myGen !== playbackGeneration) {
                stopSpeaking();
                finish();
              }
            }, 40);
            const ok = speakEnglish(sentence, {
              accent: config.state.settings.audio?.accent ?? 'en-US',
              rate: config.state.settings.audio?.rate ?? 0.95,
              voicePreference: 'female',
              useNeuralTts: false,
              onEnd: finish,
              onError: finish,
            });
            if (!ok) finish();
          });
        }
      }
    } finally {
      isAiAudioPlaying = false;
      if (!stopped && myGen === playbackGeneration) {
        if (didStartPlayback) {
          ttsEndedCooldownUntilMs = Date.now() + 450;
          clearSpeechRecCooldownTimer();
          speechRecCooldownTimer = setTimeout(() => {
            speechRecCooldownTimer = null;
            if (stopped || myGen !== playbackGeneration) return;
            if (inputMode === 'push_to_talk' && !pushToTalkActive) {
              isMuted = true;
              setPhase('muted');
              return;
            }
            setPhase(isMuted ? 'muted' : 'listening');
            if (activeTrack === 'hybrid-vad') {
              resumeFreshSpeechRecognitionAfterPlayback();
            }
          }, 450);
        } else if (inputMode === 'push_to_talk' && !pushToTalkActive) {
          isMuted = true;
          setPhase('muted');
        } else {
          setPhase(isMuted ? 'muted' : 'listening');
          if (activeTrack === 'hybrid-vad') {
            resumeFreshSpeechRecognitionAfterPlayback();
          }
        }
      }
    }
  };

  const handleTrack2UserUtterance = async (
    rawTranscript: string,
    audioFloat32?: Float32Array,
    source: 'voice' | 'text' = 'voice',
  ) => {
    if (stopped) return;
    if (source === 'voice' && (processingTurn || Date.now() < ttsEndedCooldownUntilMs)) return;

    speechRecTranscriptBuffer = '';
    pttCarryOverTranscript = '';
    config.onLivePartialUserText?.('');

    const myTurnEpoch = ++turnEpoch;
    processingTurn = true;
    let handedOffToSpeech = false;

    try {
      let finalText = rawTranscript.trim();
      const groqKeys = parseApiKeyPool(config.state.settings.aiTutor?.apiKeys?.groq);
      if (groqKeys.length > 0 && audioFloat32 && audioFloat32.length >= 3200) {
        const whisperText = await transcribeWithGroqWhisper(audioFloat32, groqKeys[0]);
        if (whisperText) {
          finalText = whisperText;
        }
      }

      if (stopped || myTurnEpoch !== turnEpoch) return;

      finalText = collapseRepeatedTranscriptPhrases(stripMarkdownFormatting(finalText));
      if (!finalText) {
        if (!stopped && !isAiAudioPlaying) {
          setPhase(
            isMuted || (inputMode === 'push_to_talk' && !pushToTalkActive)
              ? 'muted'
              : 'listening',
          );
        }
        return;
      }

      const now = Date.now();
      const normalizedVoice = finalText.toLowerCase().replace(/\s+/g, ' ').trim();
      if (
        source === 'voice' &&
        normalizedVoice &&
        normalizedVoice === lastVoiceUtteranceNormalized &&
        now - lastVoiceUtteranceAtMs < 1800
      ) {
        if (!stopped && !isAiAudioPlaying) {
          setPhase(
            isMuted || (inputMode === 'push_to_talk' && !pushToTalkActive)
              ? 'muted'
              : 'listening',
          );
        }
        return;
      }
      if (source === 'voice' && normalizedVoice) {
        lastVoiceUtteranceNormalized = normalizedVoice;
        lastVoiceUtteranceAtMs = now;
      }

      const hesitant = detectLearnerHesitation(finalText, config.dailyMood);
      config.onHesitationChange?.(hesitant);
      config.onLivePartialUserText?.('');

      const userTurnId = nextTurnId('lv-user');
      upsertTurn({
        id: userTurnId,
        role: 'user',
        textEn: finalText,
        timestamp: new Date().toISOString(),
      });

      const userChatMsg: AiChatMessage = {
        id: userTurnId,
        role: 'user',
        content: finalText,
        createdAt: new Date().toISOString(),
        mode: config.mode ?? 'daily_chat',
      };
      chatHistory.push(userChatMsg);

      setPhase('thinking');
      const result = await sendAiTutorMessage({
        userMessage: finalText,
        state: config.state,
        mode: config.mode ?? 'daily_chat',
        history: chatHistory,
        lessonContext: config.lessonContext,
        lesson: config.lesson,
        taskRole: 'live-voice',
        dailyMood: config.dailyMood,
        hesitationDetected: hesitant,
        learnerMemory: config.state.learnerMemory,
        activeWorkbookSummary: config.activeWorkbookSummary,
        fsrsDueWords: config.fsrsDueWords,
      });

      if (stopped || myTurnEpoch !== turnEpoch) return;
      chatHistory.push(result.assistantMessage);

      const cleanReply = redactClientSecrets(result.reply);
      const { textEn, textAr } = normalizeBilingualTurnText(cleanReply);

      upsertTurn({
        id: result.assistantMessage.id,
        role: 'assistant',
        textEn,
        textAr,
        timestamp: result.assistantMessage.createdAt,
        providerLabel:
          result.providerId === 'local'
            ? 'Offline Coach'
            : `${result.providerId} · ${result.model}`,
      });

      processingTurn = false;
      handedOffToSpeech = true;
      await speakSentencesStreaming(cleanReply);
    } catch {
      if (!stopped && myTurnEpoch === turnEpoch && !isAiAudioPlaying) {
        setPhase(
          isMuted || (inputMode === 'push_to_talk' && !pushToTalkActive)
            ? 'muted'
            : 'listening',
        );
      }
    } finally {
      if (!handedOffToSpeech && myTurnEpoch === turnEpoch) {
        processingTurn = false;
      }
    }
  };

  // -------------------------------------------------------------------------
  // Track 1 Starter: Gemini 3.8 Live WebSocket
  // -------------------------------------------------------------------------

  const disposeTrack1 = () => {
    geminiRawUserTextByTurnId.clear();
    geminiRawAiTextByTurnId.clear();
    try {
      geminiProcessor?.disconnect();
    } catch {
      // Ignore
    }
    try {
      geminiSourceNode?.disconnect();
    } catch {
      // Ignore
    }
    geminiProcessor = null;
    geminiSourceNode = null;

    if (geminiMicStream) {
      geminiMicStream.getTracks().forEach((t) => t.stop());
      geminiMicStream = null;
    }
    if (geminiMicCtx && geminiMicCtx.state !== 'closed') {
      void geminiMicCtx.close().catch(() => {});
    }
    geminiMicCtx = null;

    try {
      geminiSession?.close();
    } catch {
      // Ignore
    }
    geminiSession = null;
  };

  const tryStartTrack1GeminiLive = async (): Promise<boolean> => {
    const geminiKey = parseApiKeyPool(config.state.settings.aiTutor?.apiKeys?.gemini)[0];
    const tokenRes = await fetchLiveEphemeralToken(geminiKey);
    if (!tokenRes?.ok || !tokenRes.token) {
      return false;
    }

    try {
      const { GoogleGenAI, Modality } = await import('@google/genai');
      const ai = new GoogleGenAI({
        apiKey: tokenRes.token,
        httpOptions: { apiVersion: 'v1alpha' },
      });

      let opened = false;
      let setupReady = false;
      const systemPrompt = buildLiveVoiceSystemPrompt(config);
      const modelId = tokenRes.model || 'models/gemini-3.8-live';

      const session = await ai.live.connect({
        model: modelId,
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: systemPrompt,
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          enableAffectiveDialog: true,
        },
        callbacks: {
          onopen: () => {
            opened = true;
          },
          onmessage: (msg: LiveServerMessage) => {
            if (stopped) return;
            if (msg.setupComplete) {
              setupReady = true;
            }
            const sc = msg.serverContent;
            if (!sc) return;

            if (sc.interrupted) {
              interruptPlayback();
            }

            const interimInput = sc.interimInputTranscription?.text;
            if (interimInput) {
              const cleanInterim = collapseRepeatedTranscriptPhrases(
                stripMarkdownFormatting(interimInput),
              );
              config.onLivePartialUserText?.(cleanInterim);
              config.onHesitationChange?.(
                detectLearnerHesitation(cleanInterim, config.dailyMood),
              );
            }

            const inputTx = sc.inputTranscription?.text;
            if (inputTx) {
              const turnId = activeStreamingUserTurnId ?? `gl-user-${Date.now()}`;
              activeStreamingUserTurnId = turnId;
              const prevRaw = geminiRawUserTextByTurnId.get(turnId) ?? '';
              const mergedRaw = mergeStreamingTranscriptSegment(prevRaw, inputTx);
              geminiRawUserTextByTurnId.set(turnId, mergedRaw);
              const mergedText = collapseRepeatedTranscriptPhrases(
                stripMarkdownFormatting(mergedRaw),
              );
              config.onLivePartialUserText?.(mergedText);
              config.onHesitationChange?.(
                detectLearnerHesitation(mergedText, config.dailyMood),
              );
              upsertTurn({
                id: turnId,
                role: 'user',
                textEn: mergedText,
                timestamp: new Date().toISOString(),
                isStreaming: !sc.inputTranscription?.finished,
              });
              if (sc.inputTranscription?.finished) {
                activeStreamingUserTurnId = null;
                geminiRawUserTextByTurnId.delete(turnId);
                config.onLivePartialUserText?.('');
              }
            }

            const outputTx = sc.outputTranscription?.text;
            if (outputTx) {
              const turnId = activeStreamingAiTurnId ?? `gl-ai-${Date.now()}`;
              activeStreamingAiTurnId = turnId;
              const prevRaw = geminiRawAiTextByTurnId.get(turnId) ?? '';
              const mergedRaw = mergeStreamingTranscriptSegment(prevRaw, outputTx);
              geminiRawAiTextByTurnId.set(turnId, mergedRaw);
              const { textEn, textAr } = normalizeBilingualTurnText(mergedRaw);
              config.onLivePartialAssistantText?.(textEn || textAr || '');
              upsertTurn({
                id: turnId,
                role: 'assistant',
                textEn,
                textAr,
                timestamp: new Date().toISOString(),
                providerLabel: 'Gemini 3.8 Live',
                isStreaming: !sc.turnComplete,
              });
            }

            const parts = sc.modelTurn?.parts ?? [];
            for (const part of parts) {
              if (part.inlineData?.data) {
                const float32 = pcm16Base64ToFloat32(part.inlineData.data);
                scheduleFloat32PcmPlayback(float32, 24000);
              }
              if (part.text && !outputTx) {
                const turnId = activeStreamingAiTurnId ?? `gl-ai-${Date.now()}`;
                activeStreamingAiTurnId = turnId;
                const prevRaw = geminiRawAiTextByTurnId.get(turnId) ?? '';
                const mergedRaw = mergeStreamingTranscriptSegment(prevRaw, part.text);
                geminiRawAiTextByTurnId.set(turnId, mergedRaw);
                const { textEn, textAr } = normalizeBilingualTurnText(mergedRaw);
                config.onLivePartialAssistantText?.(textEn || textAr || '');
                upsertTurn({
                  id: turnId,
                  role: 'assistant',
                  textEn,
                  textAr,
                  timestamp: new Date().toISOString(),
                  providerLabel: 'Gemini 3.8 Live',
                  isStreaming: !sc.turnComplete,
                });
              }
            }

            if (sc.turnComplete) {
              if (activeStreamingAiTurnId) {
                const idx = transcript.findIndex((t) => t.id === activeStreamingAiTurnId);
                if (idx >= 0) {
                  transcript[idx] = { ...transcript[idx], isStreaming: false };
                  emitTranscript();
                }
                geminiRawAiTextByTurnId.delete(activeStreamingAiTurnId);
                activeStreamingAiTurnId = null;
              }
              activeStreamingUserTurnId = null;
              config.onLivePartialAssistantText?.('');
              if (!isAiAudioPlaying && !stopped) {
                setPhase(
                  isMuted || (inputMode === 'push_to_talk' && !pushToTalkActive)
                    ? 'muted'
                    : 'listening',
                );
              }
            }
          },
          onerror: () => {
            if (!setupReady && !stopped) {
              config.onNotice?.(
                'تعذر استمرار اتصال Gemini Live — تم التبديل للوضع الهجين الحر فوراً.',
              );
              disposeTrack1();
              void startTrack2HybridVad();
            }
          },
          onclose: () => {
            if (!opened && !stopped) {
              disposeTrack1();
              void startTrack2HybridVad();
            }
          },
        },
      });

      geminiSession = session;

      // Capture microphone 16kHz PCM stream -> Gemini Live WebSocket
      if (
        typeof navigator !== 'undefined' &&
        navigator.mediaDevices?.getUserMedia
      ) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        geminiMicStream = stream;
        const micCtx = createAudioContextSafe(16000);
        if (micCtx) {
          geminiMicCtx = micCtx;
          const source = micCtx.createMediaStreamSource(stream);
          geminiSourceNode = source;
          const processor = micCtx.createScriptProcessor(2048, 1, 1);
          geminiProcessor = processor;
          processor.onaudioprocess = (ev) => {
            if (stopped || isMuted || !geminiSession) return;
            const raw = ev.inputBuffer.getChannelData(0);
            let sumSq = 0;
            for (let i = 0; i < raw.length; i += 1) {
              sumSq += raw[i] * raw[i];
            }
            const rmsPct = Math.min(100, Math.round(Math.sqrt(sumSq / raw.length) * 380));
            config.onMicLevel?.(rmsPct);

            const resampled = downsampleFloat32(raw, micCtx.sampleRate, 16000);
            const b64 = float32ToBase64Pcm16(resampled);
            try {
              geminiSession.sendRealtimeInput({
                audio: {
                  data: b64,
                  mimeType: 'audio/pcm;rate=16000',
                },
              });
            } catch {
              // Ignore transient send error on closing socket
            }
          };
          source.connect(processor);
          processor.connect(micCtx.destination);
        }
      }

      activeTrack = 'gemini-live';
      config.onTrackChange?.('gemini-live', 'Gemini 3.8 Live');
      setPhase(isMuted ? 'muted' : 'listening');

      // Send warm opening greeting turn from teacher
      const foundationalZero = isFoundationalZeroBeginner(
        config.state,
        config.lesson ?? config.lessonContext,
      );
      const openingHint = foundationalZero
        ? 'Greet Hossam kindly in Arabic first, then teach ONLY 1 letter sound and 1-2 starter words to echo (e.g., "B, Book. P, Pen. Hello!"). Do NOT ask open-ended English conversation questions.'
        : config.lesson
          ? `Greet Hossam briefly in 1 warm English sentence and ask him a simple starter question about "${config.lesson.titleEn}".`
          : 'Greet Hossam briefly in 1 warm English sentence and ask how he is feeling today.';
      try {
        session.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: openingHint }] }],
          turnComplete: true,
        });
      } catch {
        // Non-fatal
      }

      return true;
    } catch {
      disposeTrack1();
      return false;
    }
  };

  // -------------------------------------------------------------------------
  // Track 2 Starter: Free For Everyone Hybrid VAD + EOU + Whisper/WebSpeech + TTS
  // -------------------------------------------------------------------------

  const concatFloat32Chunks = (chunks: Float32Array[]): Float32Array | undefined => {
    if (chunks.length === 0) return undefined;
    if (chunks.length === 1) return chunks[0];
    const totalLength = chunks.reduce((sum, c) => sum + c.length, 0);
    const merged = new Float32Array(totalLength);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    return merged;
  };

  const flushTrack2BufferedUtterance = () => {
    clearPendingEouTimer();
    if (Date.now() < ttsEndedCooldownUntilMs) {
      pendingBufferedAudio = [];
      pttCarryOverTranscript = '';
      speechRecTranscriptBuffer = '';
      config.onLivePartialUserText?.('');
      return;
    }
    const captured = consumeBufferedSpeechTranscript();
    const mergedAudio = concatFloat32Chunks(pendingBufferedAudio);
    pendingBufferedAudio = [];
    if (captured || (mergedAudio && mergedAudio.length >= 3200)) {
      void handleTrack2UserUtterance(captured, mergedAudio, 'voice');
    }
  };

  const disposeTrack2 = async () => {
    clearSpeechRecCooldownTimer();
    clearPendingEouTimer();
    pendingBufferedAudio = [];
    pttCarryOverTranscript = '';
    speechRecTranscriptBuffer = '';
    speechRecResultCursor = 0;
    speechRecLastResultCount = 0;
    speechRecPausedForAi = false;

    if (rmsTimer !== null) {
      clearInterval(rmsTimer);
      rmsTimer = null;
    }
    detachAndStopSpeechRec();

    if (micVadInstance) {
      try {
        await micVadInstance.destroy();
      } catch {
        // Ignore
      }
      micVadInstance = null;
    }

    if (rmsStream) {
      rmsStream.getTracks().forEach((t) => t.stop());
      rmsStream = null;
    }
    if (rmsCtx && rmsCtx.state !== 'closed') {
      void rmsCtx.close().catch(() => {});
    }
    rmsCtx = null;
  };

  const startBrowserSpeechRecognitionCompanion = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (
      !Ctor ||
      stopped ||
      isMuted ||
      speechRecPausedForAi ||
      isAiAudioPlaying ||
      activeTrack !== 'hybrid-vad' ||
      Date.now() < ttsEndedCooldownUntilMs ||
      (inputMode === 'push_to_talk' && !pushToTalkActive)
    ) {
      return;
    }
    detachAndStopSpeechRec();
    const myEpoch = speechRecEpoch;
    speechRecResultCursor = 0;
    speechRecLastResultCount = 0;

    try {
      const rec = new Ctor() as unknown as NonNullable<typeof speechRec>;
      rec.lang = config.state.settings.audio?.accent ?? 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = (ev) => {
        if (
          stopped ||
          isMuted ||
          speechRecPausedForAi ||
          isAiAudioPlaying ||
          myEpoch !== speechRecEpoch ||
          Date.now() < ttsEndedCooldownUntilMs
        ) {
          return;
        }
        const { text: combined, resultsLength } = extractIncrementalSpeechTranscript(
          ev.results,
          speechRecResultCursor,
        );
        speechRecLastResultCount = resultsLength;
        if (combined) {
          const cleanCombined = collapseRepeatedTranscriptPhrases(
            stripMarkdownFormatting(combined),
          );
          if (!cleanCombined) return;
          const displayText =
            inputMode === 'push_to_talk' && pushToTalkActive && pttCarryOverTranscript
              ? collapseRepeatedTranscriptPhrases(
                  `${pttCarryOverTranscript} ${cleanCombined}`.trim(),
                )
              : cleanCombined;
          speechRecTranscriptBuffer = cleanCombined;
          config.onLivePartialUserText?.(displayText);
          const eouGrace = evaluateEndOfUtteranceGraceMs(displayText);
          config.onHesitationChange?.(
            eouGrace > 0 || detectLearnerHesitation(displayText, config.dailyMood),
          );
        }
      };

      rec.onerror = (ev) => {
        if (myEpoch !== speechRecEpoch) return;
        if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
          speechRecBlockedByPermission = true;
        }
      };

      rec.onend = () => {
        if (myEpoch !== speechRecEpoch) return;
        if (speechRec === rec) {
          speechRec = null;
        }
        if (
          inputMode === 'push_to_talk' &&
          pushToTalkActive &&
          !stopped &&
          !isMuted &&
          speechRecTranscriptBuffer.trim()
        ) {
          pttCarryOverTranscript = collapseRepeatedTranscriptPhrases(
            [pttCarryOverTranscript, speechRecTranscriptBuffer]
              .filter(Boolean)
              .join(' ')
              .trim(),
          );
          speechRecTranscriptBuffer = '';
        }
        if (
          !stopped &&
          !isMuted &&
          !speechRecPausedForAi &&
          !isAiAudioPlaying &&
          !speechRecBlockedByPermission &&
          activeTrack === 'hybrid-vad' &&
          Date.now() >= ttsEndedCooldownUntilMs &&
          (inputMode === 'hands_free' || pushToTalkActive)
        ) {
          startBrowserSpeechRecognitionCompanion();
        }
      };

      speechRec = rec;
      rec.start();
    } catch {
      speechRec = null;
    }
  };
  startBrowserSpeechRecognitionImpl = startBrowserSpeechRecognitionCompanion;

  const startWebAudioRmsFallback = async (existingStream?: MediaStream | null) => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      config.onNotice?.(
        'المايكروفون غير متاح في بيئة المتصفح الحالية — يمكنك كتابة جملتك بالأسفل وسيرد المعلم صوتياً فوراً.',
      );
      setPhase(isMuted ? 'muted' : 'listening');
      return;
    }

    try {
      const stream =
        existingStream ??
        (await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        }));
      rmsStream = stream;
      const ctx = createAudioContextSafe();
      if (!ctx) {
        setPhase(isMuted ? 'muted' : 'listening');
        return;
      }
      rmsCtx = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      const buffer = new Uint8Array(analyser.fftSize);

      let speakingNow = false;
      let rmsSpeechStartMs = 0;
      let lastSpeechMs = 0;

      rmsTimer = setInterval(() => {
        if (stopped || isMuted) {
          speakingNow = false;
          rmsSpeechStartMs = 0;
          config.onMicLevel?.(0);
          return;
        }
        const now = Date.now();
        if (now < ttsEndedCooldownUntilMs) {
          speakingNow = false;
          rmsSpeechStartMs = 0;
          config.onMicLevel?.(0);
          return;
        }
        analyser.getByteTimeDomainData(buffer);
        let sumSq = 0;
        for (let i = 0; i < buffer.length; i += 1) {
          const norm = (buffer[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rmsPct = Math.min(100, Math.round(Math.sqrt(sumSq / buffer.length) * 380));
        config.onMicLevel?.(rmsPct);

        if (rmsPct >= 14) {
          lastSpeechMs = now;
          if (!speakingNow) {
            speakingNow = true;
            rmsSpeechStartMs = now;
          }
          if (
            isAiAudioPlaying &&
            shouldAcceptBargeIn(speechRecTranscriptBuffer, now - rmsSpeechStartMs)
          ) {
            interruptPlayback();
          }
        } else if (speakingNow) {
          if (isAiAudioPlaying || speechRecPausedForAi) {
            speakingNow = false;
            rmsSpeechStartMs = 0;
            return;
          }
          if (inputMode === 'push_to_talk' && pushToTalkActive) {
            return;
          }
          const graceMs = evaluateEndOfUtteranceGraceMs(speechRecTranscriptBuffer);
          if (now - lastSpeechMs > 1150 + graceMs) {
            speakingNow = false;
            rmsSpeechStartMs = 0;
            const captured = consumeBufferedSpeechTranscript();
            if (captured) {
              void handleTrack2UserUtterance(captured, undefined, 'voice');
            }
          }
        }
      }, 65);
    } catch {
      config.onNotice?.(
        'لم يتم منح إذن المايكروفون — يمكنك استخدام خانة الكتابة السريعة أدناه مع سماع رد المعلم بالصوت الطبيعي.',
      );
    }
  };

  const startTrack2HybridVad = async () => {
    if (stopped) return;
    activeTrack = 'hybrid-vad';
    config.onTrackChange?.(
      'hybrid-vad',
      'مكالمة مجانية + كاشف نهاية الجملة (EOU)',
    );
    setPhase(isMuted ? 'muted' : 'listening');

    startBrowserSpeechRecognitionCompanion();

    // Try @ricky0123/vad-web Silero ONNX first; fall back cleanly to WebAudio RMS VAD if WASM/ONNX assets unavailable
    let vadStarted = false;
    if (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia)
    ) {
      try {
        const vadMod = await import('@ricky0123/vad-web');
        const vad = await vadMod.MicVAD.new({
          model: 'v5',
          startOnLoad: false,
          baseAssetPath:
            'https://cdn.jsdelivr.net/npm/@ricky0123/vad-web@0.0.31/dist/',
          onnxWASMBasePath:
            'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/',
          getStream: () =>
            navigator.mediaDevices.getUserMedia({
              audio: {
                channelCount: 1,
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              },
            }),
          onFrameProcessed: (probs) => {
            if (stopped || isMuted) return;
            const now = Date.now();
            if (now < ttsEndedCooldownUntilMs) {
              speechActivityStartMs = 0;
              return;
            }
            const speechProb = probs?.isSpeech ?? 0;
            const level = Math.min(100, Math.round(speechProb * 95));
            config.onMicLevel?.(level);

            if (speechProb >= 0.6) {
              if (speechActivityStartMs === 0) {
                speechActivityStartMs = now;
              }
              if (
                isAiAudioPlaying &&
                shouldAcceptBargeIn(speechRecTranscriptBuffer, now - speechActivityStartMs)
              ) {
                interruptPlayback();
              }
            } else if (speechProb < 0.35) {
              speechActivityStartMs = 0;
            }
          },
          onSpeechStart: () => {
            if (stopped || isMuted || Date.now() < ttsEndedCooldownUntilMs) return;
            clearPendingEouTimer();
            if (
              isAiAudioPlaying &&
              shouldAcceptBargeIn(
                speechRecTranscriptBuffer,
                speechActivityStartMs > 0 ? Date.now() - speechActivityStartMs : 0,
              )
            ) {
              interruptPlayback();
            }
          },
          onSpeechEnd: (audio) => {
            if (
              stopped ||
              isMuted ||
              isAiAudioPlaying ||
              speechRecPausedForAi ||
              Date.now() < ttsEndedCooldownUntilMs
            ) {
              return;
            }
            pendingBufferedAudio.push(audio);
            if (inputMode === 'push_to_talk' && pushToTalkActive) {
              return;
            }
            const captured = speechRecTranscriptBuffer.trim();
            const graceMs = evaluateEndOfUtteranceGraceMs(captured);
            config.onHesitationChange?.(
              graceMs > 0 || detectLearnerHesitation(captured, config.dailyMood),
            );

            if (graceMs > 0) {
              clearPendingEouTimer();
              pendingEouTimer = setTimeout(() => {
                pendingEouTimer = null;
                flushTrack2BufferedUtterance();
              }, graceMs);
            } else {
              flushTrack2BufferedUtterance();
            }
          },
        });

        if (stopped) {
          await vad.destroy();
          return;
        }
        micVadInstance = vad;
        if (!isMuted) {
          await vad.start();
        }
        vadStarted = true;
      } catch {
        vadStarted = false;
      }
    }

    if (!vadStarted && !stopped) {
      await startWebAudioRmsFallback();
    }

    // Play warm opening line in Track 2 if transcript is empty
    if (transcript.length === 0 && !stopped) {
      const foundationalZero = isFoundationalZeroBeginner(
        config.state,
        config.lesson ?? config.lessonContext,
      );
      const greetingEn = foundationalZero
        ? 'Hello Hossam! Let us start gently with sounds. Listen and repeat: B, Book. P, Pen. Hello!'
        : config.lesson
          ? `Hi Hossam! I am ready for our live voice practice on ${config.lesson.titleEn}. Go ahead and say one sentence when you are ready!`
          : 'Hi Hossam! I am listening. How is your English practice going today?';
      const greetingAr = foundationalZero
        ? 'مرحباً حسام! نبدأ بهدوء تام بأصوات الحروف والكلمات المفردة: B مثل Book (كتاب)، و P مثل Pen (قلم). اسمع وكرّر كلمة واحدة فقط: Book أو Hello — بدون أسئلة محادثة.'
        : config.lesson
          ? `مرحباً حسام! أنا أستمع لك الآن — جرّب نطق جملة بسيطة عن درس "${config.lesson.titleAr}".`
          : 'مرحباً حسام! أنا أستمع لك الآن — تكلّم بحرية وسأرد عليك فوراً.';
      const normalizedGreeting = normalizeBilingualTurnText(greetingEn, greetingAr);
      const greetingTurn: LiveTranscriptTurn = {
        id: nextTurnId('lv-greet'),
        role: 'assistant',
        textEn: normalizedGreeting.textEn,
        textAr: normalizedGreeting.textAr,
        timestamp: new Date().toISOString(),
        providerLabel: 'Live Voice Coach',
      };
      upsertTurn(greetingTurn);
      void speakSentencesStreaming(greetingEn);
    }
  };

  // -------------------------------------------------------------------------
  // Track 0 Starter: LiveKit WebRTC Ultra-Low Latency Agent Room
  // -------------------------------------------------------------------------

  const disposeTrack0 = async () => {
    for (const el of livekitAudioElements) {
      try {
        el.pause();
        el.srcObject = null;
        el.remove();
      } catch {
        // Ignore DOM cleanup errors
      }
    }
    livekitAudioElements.clear();

    const roomToClose = livekitRoom;
    livekitRoom = null;
    if (roomToClose) {
      try {
        roomToClose.removeAllListeners();
        await roomToClose.disconnect(true);
      } catch {
        // Ignore disconnect errors
      }
    }
  };

  const tryStartTrack0LiveKit = async (): Promise<boolean> => {
    const tokenRes = await fetchLiveKitToken(config);
    if (!tokenRes?.ok || !tokenRes.configured || !tokenRes.token || !tokenRes.url) {
      return false;
    }

    try {
      const { Room, RoomEvent, Track } = await import('livekit-client');
      if (stopped) return false;

      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
      });
      livekitRoom = room;

      room.on(
        RoomEvent.TrackSubscribed,
        (
          track: RemoteTrack,
          _pub: RemoteTrackPublication,
          _participant: RemoteParticipant,
        ) => {
          if (stopped || track.kind !== Track.Kind.Audio) return;
          const el = track.attach();
          el.autoplay = true;
          el.setAttribute('playsinline', 'true');
          el.style.display = 'none';
          if (typeof document !== 'undefined' && document.body) {
            document.body.appendChild(el);
          }
          livekitAudioElements.add(el);
          void room.startAudio().catch(() => {});
        },
      );

      room.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        const detached = track.detach();
        for (const el of detached) {
          livekitAudioElements.delete(el);
          try {
            el.remove();
          } catch {
            // Ignore cleanup errors
          }
        }
      });

      room.on(RoomEvent.ActiveSpeakersChanged, (speakers: Participant[]) => {
        if (stopped) return;
        const localSpeaker = speakers.find(
          (s) => s.identity === room.localParticipant.identity,
        );
        const remoteSpeaking = speakers.some(
          (s) => s.identity !== room.localParticipant.identity,
        );
        isAiAudioPlaying = remoteSpeaking;
        if (localSpeaker && !isMuted) {
          const levelPct = Math.min(
            100,
            Math.round((localSpeaker.audioLevel ?? 0) * 100),
          );
          config.onMicLevel?.(Math.max(levelPct, 18));
        } else {
          config.onMicLevel?.(0);
        }
        if (remoteSpeaking) {
          setPhase('speaking');
        } else {
          setPhase(isMuted ? 'muted' : 'listening');
        }
      });

      room.on(
        RoomEvent.TranscriptionReceived,
        (segments: TranscriptionSegment[], participant?: Participant) => {
          if (stopped) return;
          const isLocal =
            participant?.identity === room.localParticipant.identity;
          for (const seg of segments) {
            const segText = seg.text?.trim();
            if (!segText) continue;
            const turnId = `lk-${isLocal ? 'user' : 'ai'}-${seg.id}`;
            if (isLocal) {
              const cleanUser = collapseRepeatedTranscriptPhrases(
                stripMarkdownFormatting(segText),
              );
              if (!cleanUser) continue;
              upsertTurn({
                id: turnId,
                role: 'user',
                textEn: cleanUser,
                timestamp: new Date().toISOString(),
                isStreaming: !seg.final,
              });
              config.onLivePartialUserText?.(seg.final ? '' : cleanUser);
              const eouGrace = evaluateEndOfUtteranceGraceMs(cleanUser);
              config.onHesitationChange?.(
                eouGrace > 0 || detectLearnerHesitation(cleanUser, config.dailyMood),
              );
            } else {
              const { textEn, textAr } = normalizeBilingualTurnText(segText);
              upsertTurn({
                id: turnId,
                role: 'assistant',
                textEn,
                textAr,
                timestamp: new Date().toISOString(),
                providerLabel: 'LiveKit WebRTC',
                isStreaming: !seg.final,
              });
              config.onLivePartialAssistantText?.(seg.final ? '' : textEn || textAr || '');
            }
          }
        },
      );

      room.on(
        RoomEvent.DataReceived,
        (
          payload: Uint8Array,
          _participant?: RemoteParticipant,
          _kind?: unknown,
          topic?: string,
        ) => {
          if (stopped) return;
          try {
            const parsed = JSON.parse(new TextDecoder().decode(payload)) as {
              type?: string;
              role?: 'user' | 'assistant';
              id?: string;
              textEn?: string;
              textAr?: string;
              final?: boolean;
              interrupted?: boolean;
              hesitant?: boolean;
              phase?: LiveVoicePhase;
            };
            if (parsed.type === 'barge_in') {
              config.onBargeIn?.();
              return;
            }
            if (parsed.type === 'hesitation') {
              config.onHesitationChange?.(Boolean(parsed.hesitant));
              return;
            }
            if (parsed.type === 'phase' && parsed.phase) {
              setPhase(parsed.phase);
              return;
            }
            if (
              (parsed.type === 'transcript' || topic === 'lk.chat') &&
              (parsed.textEn?.trim() || parsed.textAr?.trim())
            ) {
              const role = parsed.role === 'user' ? 'user' : 'assistant';
              if (role === 'assistant') {
                const { textEn, textAr } = normalizeBilingualTurnText(
                  parsed.textEn ?? '',
                  parsed.textAr,
                );
                upsertTurn({
                  id: parsed.id || `lk-data-assistant-${Date.now()}`,
                  role: 'assistant',
                  textEn,
                  textAr,
                  timestamp: new Date().toISOString(),
                  providerLabel: 'LiveKit WebRTC',
                  isStreaming: parsed.final === false,
                  interrupted: parsed.interrupted,
                });
              } else {
                const cleanUserEn = collapseRepeatedTranscriptPhrases(
                  stripMarkdownFormatting(parsed.textEn ?? ''),
                );
                const cleanUserAr = parsed.textAr
                  ? stripMarkdownFormatting(parsed.textAr)
                  : undefined;
                upsertTurn({
                  id: parsed.id || `lk-data-user-${Date.now()}`,
                  role: 'user',
                  textEn: cleanUserEn,
                  textAr: cleanUserAr || undefined,
                  timestamp: new Date().toISOString(),
                  isStreaming: parsed.final === false,
                  interrupted: parsed.interrupted,
                });
              }
            }
          } catch {
            // Ignore non-JSON data payloads
          }
        },
      );

      room.on(RoomEvent.Disconnected, () => {
        if (!stopped && livekitRoom === room) {
          config.onNotice?.(
            'انقطع اتصال LiveKit WebRTC — تم التبديل تلقائياً للوضع البديل الآمن.',
          );
          void disposeTrack0().then(async () => {
            if (stopped) return;
            const startedGemini = await tryStartTrack1GeminiLive();
            if (!startedGemini && !stopped) {
              await startTrack2HybridVad();
            }
          });
        }
      });

      await room.connect(tokenRes.url, tokenRes.token);
      if (stopped) {
        await disposeTrack0();
        return false;
      }

      await room.startAudio().catch(() => {});

      try {
        await room.localParticipant.setMicrophoneEnabled(!isMuted, {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        });
      } catch {
        config.onNotice?.(
          'لم يتم منح إذن المايكروفون — يمكنك كتابة جملتك بالأسفل وسيرد المعلم عبر LiveKit WebRTC.',
        );
      }

      activeTrack = 'livekit-webrtc';
      config.onTrackChange?.('livekit-webrtc', 'LiveKit WebRTC Ultra-Low Latency');
      setPhase(isMuted ? 'muted' : 'listening');
      return true;
    } catch {
      await disposeTrack0();
      return false;
    }
  };

  return {
    async start() {
      if (stopped) return;
      setPhase('connecting');
      config.onNotice?.(null);

      const startedLiveKit = await tryStartTrack0LiveKit();
      if (!startedLiveKit && !stopped) {
        const startedGemini = await tryStartTrack1GeminiLive();
        if (!startedGemini && !stopped) {
          await startTrack2HybridVad();
        }
      }
    },

    async stop() {
      if (stopped) return [...transcript];
      stopped = true;
      pushToTalkActive = false;
      clearSpeechRecCooldownTimer();
      interruptPlayback();
      await disposeTrack0();
      disposeTrack1();
      await disposeTrack2();
      if (playbackCtx && playbackCtx.state !== 'closed') {
        void playbackCtx.close().catch(() => {});
      }
      playbackCtx = null;
      setPhase('idle');
      return [...transcript];
    },

    toggleMute() {
      const next = !isMuted;
      this.setMuted(next);
      return next;
    },

    setMuted(muted: boolean) {
      clearSpeechRecCooldownTimer();
      isMuted = muted;
      if (activeTrack === 'livekit-webrtc' && livekitRoom) {
        void livekitRoom.localParticipant
          .setMicrophoneEnabled(!muted, {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          })
          .catch(() => {});
      }

      if (muted) {
        config.onMicLevel?.(0);
        clearPendingEouTimer();
        pendingBufferedAudio = [];
        pttCarryOverTranscript = '';
        speechRecTranscriptBuffer = '';
        speechRecResultCursor = 0;
        speechRecLastResultCount = 0;
        config.onLivePartialUserText?.('');
        if (micVadInstance) {
          void micVadInstance.pause().catch(() => {});
        }
        detachAndStopSpeechRec();
        if (!isAiAudioPlaying) setPhase('muted');
      } else {
        speechRecBlockedByPermission = false;
        pttCarryOverTranscript = '';
        speechRecTranscriptBuffer = '';
        pendingBufferedAudio = [];
        speechRecResultCursor = 0;
        speechRecLastResultCount = 0;
        config.onLivePartialUserText?.('');
        if (micVadInstance) {
          void micVadInstance.start().catch(() => {});
        }
        const remainingCooldownMs = ttsEndedCooldownUntilMs - Date.now();
        if (
          activeTrack === 'hybrid-vad' &&
          !speechRec &&
          !speechRecPausedForAi &&
          !isAiAudioPlaying
        ) {
          if (remainingCooldownMs > 0 && !pushToTalkActive) {
            speechRecCooldownTimer = setTimeout(() => {
              speechRecCooldownTimer = null;
              if (!stopped && !isMuted && !speechRecPausedForAi && !isAiAudioPlaying) {
                startBrowserSpeechRecognitionCompanion();
              }
            }, remainingCooldownMs);
          } else {
            startBrowserSpeechRecognitionCompanion();
          }
        }
        if (!isAiAudioPlaying) setPhase('listening');
      }
    },

    setInputMode(nextMode: LiveInputMode) {
      if (stopped || inputMode === nextMode) return;
      inputMode = nextMode;
      pushToTalkActive = false;
      pttCarryOverTranscript = '';
      if (nextMode === 'push_to_talk') {
        this.setMuted(true);
      } else {
        this.setMuted(false);
      }
    },

    getInputMode() {
      return inputMode;
    },

    setPushToTalkActive(active: boolean) {
      if (stopped) return;
      if (active) {
        if (inputMode !== 'push_to_talk') {
          inputMode = 'push_to_talk';
        }
        if (pushToTalkActive) return;
        pushToTalkActive = true;
        ttsEndedCooldownUntilMs = 0;
        clearSpeechRecCooldownTimer();
        if (isAiAudioPlaying || phase === 'speaking') {
          interruptPlayback();
        }
        this.setMuted(false);
      } else {
        if (!pushToTalkActive) return;
        pushToTalkActive = false;
        const capturedText = collapseRepeatedTranscriptPhrases(
          [pttCarryOverTranscript, speechRecTranscriptBuffer]
            .filter(Boolean)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim(),
        );
        const capturedAudio = concatFloat32Chunks(pendingBufferedAudio);
        this.setMuted(true);
        if (activeTrack === 'gemini-live' && geminiSession) {
          try {
            geminiSession.sendRealtimeInput({ audioStreamEnd: true });
          } catch {
            // Ignore transient socket end error
          }
        } else if (
          activeTrack === 'hybrid-vad' &&
          (capturedText || (capturedAudio && capturedAudio.length >= 3200))
        ) {
          void handleTrack2UserUtterance(capturedText, capturedAudio, 'voice');
        }
      }
    },

    isPushToTalkActive() {
      return pushToTalkActive;
    },

    interruptPlayback,

    async sendTextTurn(text: string) {
      const trimmed = stripMarkdownFormatting(text);
      if (!trimmed || stopped) return;
      clearSpeechRecCooldownTimer();
      clearPendingEouTimer();
      pendingBufferedAudio = [];
      consumeBufferedSpeechTranscript();
      interruptPlayback();

      if (activeTrack === 'livekit-webrtc' && livekitRoom) {
        const turnId = nextTurnId('lk-text');
        upsertTurn({
          id: turnId,
          role: 'user',
          textEn: trimmed,
          timestamp: new Date().toISOString(),
        });
        try {
          const bytes = new TextEncoder().encode(
            JSON.stringify({ type: 'user_text', text: trimmed }),
          );
          await livekitRoom.localParticipant.publishData(bytes, {
            reliable: true,
            topic: 'tutor-chat',
          });
          setPhase('thinking');
          return;
        } catch {
          // Fall back cleanly to Track 2 handler if WebRTC data channel fails
        }
      }

      if (activeTrack === 'gemini-live' && geminiSession) {
        const turnId = nextTurnId('gl-text');
        upsertTurn({
          id: turnId,
          role: 'user',
          textEn: trimmed,
          timestamp: new Date().toISOString(),
        });
        try {
          geminiSession.sendClientContent({
            turns: [{ role: 'user', parts: [{ text: trimmed }] }],
            turnComplete: true,
          });
          setPhase('thinking');
          return;
        } catch {
          // Fall back to Track 2 unified chat handler if socket failed
        }
      }

      await handleTrack2UserUtterance(trimmed, undefined, 'text');
    },

    getTranscript() {
      return [...transcript];
    },

    getPhase() {
      return phase;
    },

    getTrack() {
      return activeTrack;
    },
  };
}
