import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Hand,
  HelpCircle,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import type { AudioSettings, TypingLessonResult } from '@/types/coach';
import {
  FINGER_ZONES,
  KEYBOARD_ROWS,
  TYPING_ERGONOMICS_RULES,
  TYPING_LESSONS,
  TYPING_TIMED_MODES,
  calculateTimedTypingMetrics,
  calculateTypingMetrics,
  getFingerGuideForChar,
  getShiftHandForChar,
  resolveTypingLessonById,
  type FingerGuideInfo,
  type FingerZoneId,
  type TypingLessonItem,
  type TypingTimedDurationSec,
} from '@/data/typingLessons';
import { playFeedbackTone, speakEnglish } from '@/utils/audio';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startTypingGuidedTour,
} from '@/utils/guidedTour';

const FINGER_ZONE_META: Record<
  FingerZoneId,
  { hex: string; labelAr: string; homeKey: string }
> = {
  l_pinky: { hex: '#e11d48', labelAr: 'الخنصر الأيسر', homeKey: 'A' },
  l_ring: { hex: '#d97706', labelAr: 'البنصر الأيسر', homeKey: 'S' },
  l_middle: { hex: '#16a34a', labelAr: 'الوسطى اليسرى', homeKey: 'D' },
  l_index: { hex: '#2563eb', labelAr: 'السبابة اليسرى', homeKey: 'F' },
  thumbs: { hex: '#475569', labelAr: 'الإبهام', homeKey: 'Space' },
  r_index: { hex: '#0d9488', labelAr: 'السبابة اليمنى', homeKey: 'J' },
  r_middle: { hex: '#0284c7', labelAr: 'الوسطى اليمنى', homeKey: 'K' },
  r_ring: { hex: '#4f46e5', labelAr: 'البنصر الأيمن', homeKey: 'L' },
  r_pinky: { hex: '#9333ea', labelAr: 'الخنصر الأيمن', homeKey: ';' },
};

function getKeyZoneId(key: string): FingerZoneId | null {
  if (key === 'L-Shift' || key === 'Tab' || key === 'Caps') return 'l_pinky';
  if (key === 'R-Shift' || key === 'Enter' || key === 'Backspace') return 'r_pinky';
  if (key === 'SPACE') return 'thumbs';
  const info = getFingerGuideForChar(key);
  return info ? info.fingerId : null;
}

export interface TypingSpeedLabProps {
  audio: AudioSettings;
  typingProgress: Record<string, TypingLessonResult>;
  onRecordTypingResult: (
    lessonId: string,
    wpm: number,
    accuracyPct: number,
  ) => void;
  /** Optional v2 deep-link to a specific progressive lesson ID */
  initialLessonId?: string;
  /** Optional callback when user switches among the 12 progressive lessons */
  onSelectTypingLesson?: (lessonId: string) => void;
}


const SHORT_LESSON_PILL_LABELS: Record<number, string> = {
  1: '1: F & J',
  2: '2: D & K',
  3: '3: S & L',
  4: '4: A & ;',
  5: '5: G & H',
  6: '6: كلمات الارتكاز',
  7: '7: E I R U',
  8: '8: الصف العلوي',
  9: '9: الصف السفلي',
  10: '10: Shift الكبيرة',
  11: '11: الأرقام و %',
  12: '12: 15s / 30s / 60s',
};

function formatCompactFingerBadge(guide: FingerGuideInfo): string {
  const shortFinger = guide.fingerAr.replace(/\s*\(.*?\)\s*/g, '').trim();
  const handSuffix =
    guide.handAr === 'اليد اليسرى'
      ? 'اليسرى'
      : guide.handAr === 'اليد اليمنى'
        ? 'اليمنى'
        : '';
  const fingerLabel = handSuffix ? `${shortFinger} ${handSuffix}` : shortFinger;
  const keyText = guide.requiresShift
    ? `Shift + ${guide.baseKey}`
    : guide.charLabel === 'Space' || guide.charLabel === ' '
      ? 'Space'
      : guide.charLabel;
  return `${fingerLabel} ← ${keyText}`;
}

function AnimatedHandsGuideSvg({
  highlightedFingerId,
  shiftFingerId,
  targetKeyLabel,
  onSelectFinger,
}: {
  highlightedFingerId: FingerZoneId | null;
  shiftFingerId?: FingerZoneId | null;
  targetKeyLabel?: string;
  onSelectFinger: (id: FingerZoneId) => void;
}) {
  const isActiveFinger = (id: FingerZoneId) =>
    highlightedFingerId === id || shiftFingerId === id;
  const fingerFill = (id: FingerZoneId, defaultHex: string) =>
    isActiveFinger(id) ? defaultHex : `${defaultHex}2e`;
  const fingerStroke = (id: FingerZoneId, defaultHex: string) =>
    isActiveFinger(id) ? 'var(--ink)' : defaultHex;
  const fingerClass = (id: FingerZoneId) =>
    isActiveFinger(id) ? 'cursor-pointer animate-finger-tap' : 'cursor-pointer transition-all';

  const activeMeta = highlightedFingerId ? FINGER_ZONE_META[highlightedFingerId] : null;
  const displayKey =
    targetKeyLabel === ' ' || targetKeyLabel === 'SPACE' || targetKeyLabel === 'Space'
      ? 'Space'
      : targetKeyLabel || '';

  return (
    <div
      data-tour="typing-hands-visual"
      dir="ltr"
      aria-label="صورة متحركة توضح كل إصبع وموضعه الصحيح على لوحة المفاتيح"
      className="rounded-2xl border border-border-hairline bg-surface-muted/45 px-3 py-3 sm:px-5 sm:py-3.5 flex flex-col items-center gap-2"
    >
      <div
        dir="rtl"
        className="flex flex-wrap items-center justify-between w-full gap-2 text-xs"
      >
        {activeMeta ? (
          <div className="inline-flex items-center gap-2 font-bold text-ink">
            <span
              className="h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: activeMeta.hex }}
              aria-hidden="true"
            />
            <span>
              الإصبع المتحرك الآن: <strong className="text-primary">{activeMeta.labelAr}</strong>
              {' · '}
              مكانه الأساسي:{' '}
              <bdi dir="ltr" className="font-mono text-ink">
                {activeMeta.homeKey}
              </bdi>
              {displayKey && displayKey.toUpperCase() !== activeMeta.homeKey.toUpperCase() ? (
                <>
                  {' · '}ينتقل إلى:{' '}
                  <bdi dir="ltr" className="font-mono text-primary font-extrabold">
                    {displayKey}
                  </bdi>
                </>
              ) : null}
              {shiftFingerId ? (
                <span className="text-warning-hover ms-1.5">
                  (+ {FINGER_ZONE_META[shiftFingerId].labelAr} على Shift)
                </span>
              ) : null}
            </span>
          </div>
        ) : (
          <span className="font-bold text-ink">
            ضع أصابعك على صف الارتكاز لتبدأ
          </span>
        )}
        <span className="font-latin text-[11px] font-semibold text-ink-muted">
          Home Row: A S D F — Space — J K L ;
        </span>
      </div>

      <svg
        viewBox="0 0 640 165"
        className="w-full max-w-xl h-auto select-none"
        role="img"
        aria-label="الرسوم المتحركة لموضع الأصابع العشرة على لوحة المفاتيح"
      >
        {/* Left Hand Base */}
        <path
          d="M 85 95 C 85 82, 195 82, 205 100 L 200 150 C 185 160, 105 160, 92 148 Z"
          fill="var(--surface)"
          stroke="var(--border-strong)"
          strokeWidth="2"
        />
        {/* Left Pinky (A) */}
        <g onClick={() => onSelectFinger('l_pinky')} className={fingerClass('l_pinky')}>
          <rect
            x="82"
            y="36"
            width="24"
            height="62"
            rx="12"
            fill={fingerFill('l_pinky', '#e11d48')}
            stroke={fingerStroke('l_pinky', '#e11d48')}
            strokeWidth={isActiveFinger('l_pinky') ? 2.5 : 1.5}
          />
          {isActiveFinger('l_pinky') ? (
            <circle cx="94" cy="24" r="5" fill="#e11d48" />
          ) : null}
          <text
            x="94"
            y="56"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={isActiveFinger('l_pinky') ? '#ffffff' : 'var(--ink)'}
          >
            A
          </text>
        </g>
        {/* Left Ring (S) */}
        <g onClick={() => onSelectFinger('l_ring')} className={fingerClass('l_ring')}>
          <rect
            x="112"
            y="18"
            width="25"
            height="78"
            rx="12"
            fill={fingerFill('l_ring', '#d97706')}
            stroke={fingerStroke('l_ring', '#d97706')}
            strokeWidth={isActiveFinger('l_ring') ? 2.5 : 1.5}
          />
          {isActiveFinger('l_ring') ? (
            <circle cx="124.5" cy="8" r="5" fill="#d97706" />
          ) : null}
          <text
            x="124.5"
            y="39"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={isActiveFinger('l_ring') ? '#ffffff' : 'var(--ink)'}
          >
            S
          </text>
        </g>
        {/* Left Middle (D) */}
        <g onClick={() => onSelectFinger('l_middle')} className={fingerClass('l_middle')}>
          <rect
            x="143"
            y="10"
            width="26"
            height="86"
            rx="13"
            fill={fingerFill('l_middle', '#16a34a')}
            stroke={fingerStroke('l_middle', '#16a34a')}
            strokeWidth={isActiveFinger('l_middle') ? 2.5 : 1.5}
          />
          {isActiveFinger('l_middle') ? (
            <circle cx="156" cy="4" r="4" fill="#16a34a" />
          ) : null}
          <text
            x="156"
            y="32"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={isActiveFinger('l_middle') ? '#ffffff' : 'var(--ink)'}
          >
            D
          </text>
        </g>
        {/* Left Index (F + bump) */}
        <g onClick={() => onSelectFinger('l_index')} className={fingerClass('l_index')}>
          <rect
            x="175"
            y="20"
            width="26"
            height="76"
            rx="13"
            fill={fingerFill('l_index', '#2563eb')}
            stroke={fingerStroke('l_index', '#2563eb')}
            strokeWidth={isActiveFinger('l_index') ? 2.5 : 1.5}
          />
          {isActiveFinger('l_index') ? (
            <circle cx="188" cy="10" r="5" fill="#2563eb" />
          ) : null}
          <text
            x="188"
            y="42"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={isActiveFinger('l_index') ? '#ffffff' : 'var(--ink)'}
          >
            F
          </text>
          <line x1="181" y1="47" x2="195" y2="47" stroke={isActiveFinger('l_index') ? '#ffffff' : '#2563eb'} strokeWidth="2.5" />
        </g>
        {/* Left Thumb (Space) */}
        <g onClick={() => onSelectFinger('thumbs')} className={fingerClass('thumbs')}>
          <rect
            x="212"
            y="98"
            width="52"
            height="22"
            rx="11"
            transform="rotate(-14 238 109)"
            fill={fingerFill('thumbs', '#475569')}
            stroke={fingerStroke('thumbs', '#475569')}
            strokeWidth={isActiveFinger('thumbs') ? 2.5 : 1.5}
          />
          <text
            x="238"
            y="113"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={isActiveFinger('thumbs') ? '#ffffff' : 'var(--ink)'}
          >
            Space
          </text>
        </g>
        <text x="148" y="135" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink-muted)">
          Left Hand
        </text>

        {/* Active Target Key Pill between Hands */}
        <rect
          x="276"
          y="128"
          width="88"
          height="24"
          rx="8"
          fill={activeMeta ? `${activeMeta.hex}22` : 'var(--primary-tint)'}
          stroke={activeMeta ? activeMeta.hex : 'var(--primary-border)'}
          strokeWidth="1.5"
        />
        <text
          x="320"
          y="144"
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill={activeMeta ? activeMeta.hex : 'var(--primary)'}
        >
          {displayKey ? `KEY: ${displayKey.toUpperCase()}` : 'READY'}
        </text>

        {/* Right Hand Base */}
        <path
          d="M 435 100 C 445 82, 555 82, 555 95 L 548 148 C 535 160, 455 160, 440 150 Z"
          fill="var(--surface)"
          stroke="var(--border-strong)"
          strokeWidth="2"
        />
        {/* Right Thumb (Space) */}
        <g onClick={() => onSelectFinger('thumbs')} className={fingerClass('thumbs')}>
          <rect
            x="376"
            y="98"
            width="52"
            height="22"
            rx="11"
            transform="rotate(14 402 109)"
            fill={fingerFill('thumbs', '#475569')}
            stroke={fingerStroke('thumbs', '#475569')}
            strokeWidth={isActiveFinger('thumbs') ? 2.5 : 1.5}
          />
          <text
            x="402"
            y="113"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={isActiveFinger('thumbs') ? '#ffffff' : 'var(--ink)'}
          >
            Space
          </text>
        </g>
        {/* Right Index (J + bump) */}
        <g onClick={() => onSelectFinger('r_index')} className={fingerClass('r_index')}>
          <rect
            x="439"
            y="20"
            width="26"
            height="76"
            rx="13"
            fill={fingerFill('r_index', '#0d9488')}
            stroke={fingerStroke('r_index', '#0d9488')}
            strokeWidth={isActiveFinger('r_index') ? 2.5 : 1.5}
          />
          {isActiveFinger('r_index') ? (
            <circle cx="452" cy="10" r="5" fill="#0d9488" />
          ) : null}
          <text
            x="452"
            y="42"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={isActiveFinger('r_index') ? '#ffffff' : 'var(--ink)'}
          >
            J
          </text>
          <line x1="445" y1="47" x2="459" y2="47" stroke={isActiveFinger('r_index') ? '#ffffff' : '#0d9488'} strokeWidth="2.5" />
        </g>
        {/* Right Middle (K) */}
        <g onClick={() => onSelectFinger('r_middle')} className={fingerClass('r_middle')}>
          <rect
            x="471"
            y="10"
            width="26"
            height="86"
            rx="13"
            fill={fingerFill('r_middle', '#0284c7')}
            stroke={fingerStroke('r_middle', '#0284c7')}
            strokeWidth={isActiveFinger('r_middle') ? 2.5 : 1.5}
          />
          {isActiveFinger('r_middle') ? (
            <circle cx="484" cy="4" r="4" fill="#0284c7" />
          ) : null}
          <text
            x="484"
            y="32"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={isActiveFinger('r_middle') ? '#ffffff' : 'var(--ink)'}
          >
            K
          </text>
        </g>
        {/* Right Ring (L) */}
        <g onClick={() => onSelectFinger('r_ring')} className={fingerClass('r_ring')}>
          <rect
            x="503"
            y="18"
            width="25"
            height="78"
            rx="12"
            fill={fingerFill('r_ring', '#4f46e5')}
            stroke={fingerStroke('r_ring', '#4f46e5')}
            strokeWidth={isActiveFinger('r_ring') ? 2.5 : 1.5}
          />
          {isActiveFinger('r_ring') ? (
            <circle cx="515.5" cy="8" r="5" fill="#4f46e5" />
          ) : null}
          <text
            x="515.5"
            y="39"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={isActiveFinger('r_ring') ? '#ffffff' : 'var(--ink)'}
          >
            L
          </text>
        </g>
        {/* Right Pinky (;) */}
        <g onClick={() => onSelectFinger('r_pinky')} className={fingerClass('r_pinky')}>
          <rect
            x="534"
            y="36"
            width="24"
            height="62"
            rx="12"
            fill={fingerFill('r_pinky', '#9333ea')}
            stroke={fingerStroke('r_pinky', '#9333ea')}
            strokeWidth={isActiveFinger('r_pinky') ? 2.5 : 1.5}
          />
          {isActiveFinger('r_pinky') ? (
            <circle cx="546" cy="24" r="5" fill="#9333ea" />
          ) : null}
          <text
            x="546"
            y="56"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={isActiveFinger('r_pinky') ? '#ffffff' : 'var(--ink)'}
          >
            ;
          </text>
        </g>
        <text x="492" y="135" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--ink-muted)">
          Right Hand
        </text>
      </svg>
    </div>
  );
}

export function TypingSpeedLab({
  audio,
  typingProgress,
  onRecordTypingResult,
  initialLessonId,
  onSelectTypingLesson,
}: TypingSpeedLabProps) {
  const [selectedLessonId, setSelectedLessonId] = useState<string>(() =>
    initialLessonId ? resolveTypingLessonById(initialLessonId).id : TYPING_LESSONS[0].id,
  );
  const [promptIndex, setPromptIndex] = useState(0);
  const [timedDurationSec, setTimedDurationSec] = useState<TypingTimedDurationSec | null>(null);
  const [typedText, setTypedText] = useState('');
  const [errorCount, setErrorCount] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [mistakeFlash, setMistakeFlash] = useState(false);
  const [promptCompleted, setPromptCompleted] = useState(false);
  const [recordedCurrentPrompt, setRecordedCurrentPrompt] = useState(false);
  const [showFundamentalsModal, setShowFundamentalsModal] = useState(false);
  const [showVisualKeyboard, setShowVisualKeyboard] = useState(true);
  const [inspectedFingerId, setInspectedFingerId] = useState<FingerZoneId | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const primaryNextBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (initialLessonId) {
      const resolved = resolveTypingLessonById(initialLessonId);
      setSelectedLessonId(resolved.id);
      setTimedDurationSec(resolved.timedModesSec?.[0] ?? null);
      setPromptIndex(0);
      setTypedText('');
      setErrorCount(0);
      setStartedAtMs(null);
      setPromptCompleted(false);
      setRecordedCurrentPrompt(false);
    }
  }, [initialLessonId]);

  const activeLesson: TypingLessonItem = useMemo(
    () => resolveTypingLessonById(selectedLessonId),
    [selectedLessonId],
  );

  const activeTimedPreset = useMemo(() => {
    if (!timedDurationSec) return null;
    return TYPING_TIMED_MODES.find((m) => m.durationSec === timedDurationSec) ?? null;
  }, [timedDurationSec]);

  const safePromptIndex = Math.min(
    promptIndex,
    Math.max(0, activeLesson.prompts.length - 1),
  );
  const activePrompt = activeLesson.prompts[safePromptIndex];
  const targetText = activeTimedPreset ? activeTimedPreset.passageEn : activePrompt.textEn;
  const activeMeaningAr = activeTimedPreset
    ? activeTimedPreset.meaningAr
    : activePrompt.meaningAr;

  useEffect(() => {
    if (!startedAtMs || promptCompleted) return;
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 200);
    return () => clearInterval(interval);
  }, [startedAtMs, promptCompleted]);

  // Auto-launch typing guided tour automatically once on first visit
  useEffect(() => {
    if (hasSeenGuidedTour('typing_lab')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenGuidedTour('typing_lab') && !isGuidedTourActive()) {
        startTypingGuidedTour();
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

  const elapsedMs = startedAtMs ? Math.max(200, nowMs - startedAtMs) : 0;
  const remainingTimedSec = useMemo(() => {
    if (!activeTimedPreset) return null;
    if (!startedAtMs) return activeTimedPreset.durationSec;
    return Math.max(0, Math.ceil((activeTimedPreset.durationSec * 1000 - elapsedMs) / 1000));
  }, [activeTimedPreset, startedAtMs, elapsedMs]);

  // Auto-complete timed sprint when timer hits 0
  useEffect(() => {
    if (
      activeTimedPreset &&
      startedAtMs &&
      !promptCompleted &&
      remainingTimedSec !== null &&
      remainingTimedSec <= 0
    ) {
      const timedMetrics = calculateTimedTypingMetrics({
        typedText,
        targetText,
        errorCount,
        durationSec: activeTimedPreset.durationSec,
        minAccuracyPct: activeLesson.minAccuracyPct,
      });
      setPromptCompleted(true);
      if (!recordedCurrentPrompt) {
        setRecordedCurrentPrompt(true);
        onRecordTypingResult(
          activeLesson.id,
          timedMetrics.wpm,
          timedMetrics.accuracyPct,
        );
        playFeedbackTone('success', audio.soundEffects);
      }
    }
  }, [
    activeTimedPreset,
    startedAtMs,
    promptCompleted,
    remainingTimedSec,
    typedText,
    targetText,
    errorCount,
    activeLesson.id,
    activeLesson.minAccuracyPct,
    recordedCurrentPrompt,
    onRecordTypingResult,
    audio.soundEffects,
  ]);

  const resetCurrentExercise = (
    nextLessonId?: string,
    nextPromptIdx?: number,
    nextTimedSec?: TypingTimedDurationSec | null,
  ) => {
    const resolvedNext = nextLessonId ? resolveTypingLessonById(nextLessonId) : activeLesson;
    if (nextLessonId) {
      setSelectedLessonId(resolvedNext.id);
      onSelectTypingLesson?.(resolvedNext.id);
    }
    if (nextTimedSec !== undefined) {
      setTimedDurationSec(nextTimedSec);
    } else if (nextLessonId) {
      setTimedDurationSec(resolvedNext.timedModesSec?.[0] ?? null);
    }
    setPromptIndex(nextPromptIdx ?? 0);
    setTypedText('');
    setErrorCount(0);
    setStartedAtMs(null);
    setNowMs(Date.now());
    setMistakeFlash(false);
    setPromptCompleted(false);
    setRecordedCurrentPrompt(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
  };

  const metrics = useMemo(
    () =>
      calculateTypingMetrics({
        targetText,
        typedLength: typedText.length,
        errorCount,
        elapsedMs,
        targetWpm: activeTimedPreset?.targetWpm ?? activeLesson.targetWpm,
        minAccuracyPct: activeLesson.minAccuracyPct,
      }),
    [
      targetText,
      typedText.length,
      errorCount,
      elapsedMs,
      activeTimedPreset?.targetWpm,
      activeLesson.targetWpm,
      activeLesson.minAccuracyPct,
    ],
  );

  const nextExpectedChar = targetText[typedText.length] ?? '';
  const fingerGuide = useMemo(
    () =>
      typedText.length < targetText.length
        ? getFingerGuideForChar(nextExpectedChar)
        : null,
    [nextExpectedChar, typedText.length, targetText.length],
  );
  const neededShiftHand = useMemo(
    () =>
      !promptCompleted && typedText.length < targetText.length
        ? getShiftHandForChar(nextExpectedChar)
        : null,
    [promptCompleted, typedText.length, targetText.length, nextExpectedChar],
  );

  const activeFingerHighlight: FingerZoneId | null =
    inspectedFingerId ?? (promptCompleted ? null : fingerGuide?.fingerId ?? null);

  const completedCount = useMemo(
    () => TYPING_LESSONS.filter((l) => typingProgress[l.id]?.passed).length,
    [typingProgress],
  );
  const overallBestWpm = useMemo(() => {
    const wpms = Object.values(typingProgress).map((p) => p.bestWpm);
    return wpms.length > 0 ? Math.max(...wpms) : 0;
  }, [typingProgress]);

  const handleTypingChange = (rawNext: string) => {
    if (promptCompleted) return;
    setInspectedFingerId(null);

    const currentStart = startedAtMs ?? Date.now();
    if (!startedAtMs) {
      setStartedAtMs(currentStart);
    }
    setNowMs(Date.now());

    if (rawNext.length < typedText.length) {
      setTypedText(rawNext);
      return;
    }

    const added = rawNext.slice(typedText.length);
    let nextConfirmed = typedText;
    let addedErrors = 0;

    for (const ch of added) {
      const expected = targetText[nextConfirmed.length];
      if (expected === undefined) break;
      if (ch === expected) {
        nextConfirmed += ch;
      } else {
        addedErrors += 1;
      }
    }

    if (addedErrors > 0) {
      setErrorCount((prev) => prev + addedErrors);
      setMistakeFlash(true);
      playFeedbackTone('error', audio.soundEffects);
      setTimeout(() => setMistakeFlash(false), 220);
    } else if (nextConfirmed.length > typedText.length) {
      setMistakeFlash(false);
    }

    setTypedText(nextConfirmed);

    if (nextConfirmed.length >= targetText.length) {
      const finishMs = Math.max(400, Date.now() - currentStart);
      const finalMetrics = calculateTypingMetrics({
        targetText,
        typedLength: nextConfirmed.length,
        errorCount: errorCount + addedErrors,
        elapsedMs: finishMs,
        targetWpm: activeTimedPreset?.targetWpm ?? activeLesson.targetWpm,
        minAccuracyPct: activeLesson.minAccuracyPct,
      });
      setPromptCompleted(true);
      if (!recordedCurrentPrompt) {
        setRecordedCurrentPrompt(true);
        onRecordTypingResult(
          activeLesson.id,
          finalMetrics.wpm,
          finalMetrics.accuracyPct,
        );
        playFeedbackTone('success', audio.soundEffects);
      }
    }
  };

  const nextLesson = useMemo(() => {
    return (
      TYPING_LESSONS.find(
        (l) => l.orderIndex === activeLesson.orderIndex + 1,
      ) ?? null
    );
  }, [activeLesson.orderIndex]);

  const prevLesson = useMemo(() => {
    return (
      TYPING_LESSONS.find(
        (l) => l.orderIndex === activeLesson.orderIndex - 1,
      ) ?? null
    );
  }, [activeLesson.orderIndex]);

  const hasNextPrompt =
    !activeTimedPreset && safePromptIndex + 1 < activeLesson.prompts.length;

  const handlePrimaryNextAction = () => {
    if (hasNextPrompt) {
      resetCurrentExercise(activeLesson.id, safePromptIndex + 1, null);
      return;
    }
    if (nextLesson) {
      resetCurrentExercise(nextLesson.id, 0);
      return;
    }
    resetCurrentExercise(activeLesson.id, safePromptIndex, timedDurationSec);
  };

  const keyboardShortcutStateRef = useRef({
    showFundamentalsModal,
    promptCompleted,
    nextLesson,
    prevLesson,
    handlePrimaryNextAction,
    resetCurrentExercise,
  });
  keyboardShortcutStateRef.current = {
    showFundamentalsModal,
    promptCompleted,
    nextLesson,
    prevLesson,
    handlePrimaryNextAction,
    resetCurrentExercise,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const current = keyboardShortcutStateRef.current;

      if (current.showFundamentalsModal) {
        if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
          e.preventDefault();
          setShowFundamentalsModal(false);
          setTimeout(() => inputRef.current?.focus(), 40);
        }
        return;
      }

      if (document.querySelector('[role="dialog"][aria-modal="true"], .driver-popover')) {
        return;
      }

      if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        inputRef.current?.focus();
        return;
      }

      if (e.repeat) return;

      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key === 'Enter') {
        if (current.nextLesson) {
          e.preventDefault();
          current.resetCurrentExercise(current.nextLesson.id, 0);
        }
        return;
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        if (e.key === 'ArrowLeft' && current.nextLesson) {
          e.preventDefault();
          current.resetCurrentExercise(current.nextLesson.id, 0);
          return;
        }
        if (e.key === 'ArrowRight' && current.prevLesson) {
          e.preventDefault();
          current.resetCurrentExercise(current.prevLesson.id, 0);
          return;
        }
      }

      if (
        current.promptCompleted &&
        e.key === 'Enter' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.shiftKey
      ) {
        const target = e.target;
        if (target instanceof HTMLElement && target !== inputRef.current) {
          if (target.closest('input, textarea, select, [contenteditable="true"]')) {
            return;
          }
          const interactive = target.closest(
            'button, a, [role="button"], [role="tab"], [role="link"]',
          );
          if (interactive && interactive !== primaryNextBtnRef.current) {
            return;
          }
        }
        e.preventDefault();
        current.handlePrimaryNextAction();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeSaved = typingProgress[activeLesson.id];

  return (
    <div data-tour="typing-workspace-root" className="space-y-4 sm:space-y-5">
      {/* 1. Simplified Top Bar: Clean Stats + 12 Progressive Lesson Pills */}
      <section
        aria-label="شريط دروس الكتابة السريعة والقياسات المباشرة"
        className="studio-card p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Clean Live Stats */}
          <div className="flex items-center gap-2 text-xs sm:text-sm tabular-nums">
            <span className="font-bold text-ink">
              السرعة: <strong className="text-primary">{metrics.wpm} WPM</strong>
            </span>
            <span className="text-border-strong">|</span>
            <span className="font-bold text-ink">
              الدقة: <strong className="text-success">{metrics.accuracyPct}%</strong>
            </span>
            {remainingTimedSec !== null ? (
              <>
                <span className="text-border-strong">|</span>
                <span
                  className={`inline-flex items-center gap-1 font-extrabold ${
                    remainingTimedSec <= 5 ? 'text-danger' : 'text-primary'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <bdi dir="ltr">{remainingTimedSec}s</bdi>
                </span>
              </>
            ) : null}
            <span className="hidden sm:inline text-ink-muted text-xs">
              · مكتمل <bdi dir="ltr">{completedCount}/{TYPING_LESSONS.length}</bdi>
              {overallBestWpm > 0 ? (
                <>
                  {' '}
                  (الأعلى <bdi dir="ltr">{overallBestWpm} WPM</bdi>)
                </>
              ) : null}
            </span>
          </div>

          {/* ONLY 2 Essential Controls: Hands Reference & Interactive Tour */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-tour="typing-ergonomics"
              onClick={() => setShowFundamentalsModal(true)}
              className="studio-btn min-h-[38px] py-1.5 px-3 text-xs font-bold"
            >
              <HelpCircle className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>دليل الأصابع</span>
            </button>

            <button
              type="button"
              onClick={() => startTypingGuidedTour()}
              aria-label="جولة تعليم الكيبورد"
              className="studio-btn min-h-[38px] py-1.5 px-3 text-xs border-primary-border bg-primary-tint text-primary font-bold"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>جولة التعليم</span>
            </button>
          </div>
        </div>

        {/* 12 Progressive Lesson Pills Strip */}
        <div
          role="tablist"
          aria-label="دروس الكتابة الـ 12 المتدرجة"
          className="studio-scroll-strip flex items-center gap-1.5"
        >
          {TYPING_LESSONS.map((lesson) => {
            const isSelected = lesson.id === activeLesson.id;
            const saved = typingProgress[lesson.id];
            const pillLabel =
              SHORT_LESSON_PILL_LABELS[lesson.orderIndex] ??
              `${lesson.orderIndex}: ${lesson.focusKeysEn}`;
            return (
              <button
                key={lesson.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => resetCurrentExercise(lesson.id, 0)}
                className={`studio-btn shrink-0 min-h-[40px] py-1.5 px-3 text-xs font-bold tabular-nums whitespace-nowrap ${
                  isSelected
                    ? 'studio-btn-primary'
                    : saved?.passed
                      ? 'border-success-border bg-success-tint/35 text-success'
                      : 'bg-surface text-ink-muted'
                }`}
              >
                {saved?.passed && !isSelected ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : null}
                <bdi dir="ltr">{pillLabel}</bdi>
              </button>
            );
          })}
        </div>

        {/* Minimal 1-Line Lesson Goal + Optional Timed Mode Pills (Step 12) */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted pt-1 border-t border-border-hairline">
          <p className="font-semibold text-ink">
            {activeLesson.titleAr}
            {activeSaved ? (
              <span className="text-primary ms-2 tabular-nums">
                (الأفضل: <bdi dir="ltr">{activeSaved.bestWpm} WPM · {activeSaved.bestAccuracyPct}%</bdi>)
              </span>
            ) : null}
          </p>

          {activeLesson.timedModesSec && activeLesson.timedModesSec.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {TYPING_TIMED_MODES.map((mode) => {
                const selected = timedDurationSec === mode.durationSec;
                return (
                  <button
                    key={mode.durationSec}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      resetCurrentExercise(activeLesson.id, 0, mode.durationSec)
                    }
                    className={`studio-btn min-h-[36px] py-1 px-2.5 text-xs tabular-nums ${
                      selected ? 'is-selected' : 'bg-surface'
                    }`}
                  >
                    <bdi dir="ltr">{mode.labelEn}</bdi>
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={timedDurationSec === null}
                onClick={() => resetCurrentExercise(activeLesson.id, 0, null)}
                className={`studio-btn min-h-[36px] py-1 px-2.5 text-xs ${
                  timedDurationSec === null ? 'is-selected' : 'bg-surface'
                }`}
              >
                جمل الدروس
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* 2. Centerpiece Pure Focus Typing Lane + Soft Single-Key Highlight Keyboard */}
      <section
        data-tour="typing-arena"
        aria-label="منصة التمرين الحي على الكيبورد"
        className={`studio-card p-5 sm:p-8 space-y-5 transition-colors ${
          mistakeFlash ? 'border-danger bg-danger-tint/15' : 'border-primary-border/80'
        }`}
      >
        {/* Top Focus Bar: ONE Next-Finger Badge + Minimal Recall & Audio Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {fingerGuide && !promptCompleted ? (
            <span className="studio-badge bg-primary-tint text-primary border-primary-border py-1.5 px-3 text-xs sm:text-sm font-extrabold">
              <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formatCompactFingerBadge(fingerGuide)}</span>
            </span>
          ) : (
            <span className="studio-badge bg-success-tint text-success border-success-border py-1.5 px-3 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>تم الإنجاز!</span>
            </span>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakEnglish(targetText, {
                  accent: audio.accent,
                  rate: 0.85,
                  voicePreference: audio.voicePreference ?? 'female',
                  preferredVoiceName: audio.preferredVoiceName,
                  preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
                })
              }
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>اسمع</span>
            </button>

            <button
              type="button"
              aria-pressed={!showVisualKeyboard}
              onClick={() => setShowVisualKeyboard((prev) => !prev)}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
            >
              {showVisualKeyboard ? (
                <EyeOff className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              )}
              <span>{showVisualKeyboard ? 'إخفاء الكيبورد' : 'إظهار الكيبورد'}</span>
            </button>

            {!activeTimedPreset && activeLesson.prompts.length > 1 ? (
              <div className="flex items-center gap-1">
                {activeLesson.prompts.map((_, pIdx) => (
                  <button
                    key={pIdx}
                    type="button"
                    onClick={() => resetCurrentExercise(activeLesson.id, pIdx)}
                    aria-pressed={pIdx === safePromptIndex}
                    className={`studio-btn min-h-[40px] py-1.5 px-2.5 text-xs tabular-nums ${
                      pIdx === safePromptIndex ? 'is-selected' : ''
                    }`}
                  >
                    <bdi dir="ltr">
                      {pIdx + 1}/{activeLesson.prompts.length}
                    </bdi>
                  </button>
                ))}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() =>
                resetCurrentExercise(
                  activeLesson.id,
                  safePromptIndex,
                  timedDurationSec,
                )
              }
              aria-label="إعادة السطر"
              className="studio-btn studio-btn-ghost min-h-[40px] py-1.5 px-2.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>إعادة</span>
            </button>
          </div>
        </div>

        <AnimatedProgressBar
          valuePct={metrics.progressPct}
          label="نسبة إنجاز السطر الحالي"
          heightClass="h-1.5"
        />

        {/* Giant Crystal-Clear Monospace Typing Line */}
        <div
          dir="ltr"
          onClick={() => inputRef.current?.focus()}
          className="cursor-text rounded-2xl border-2 border-primary-border/75 bg-surface-muted/50 px-4 py-6 sm:px-7 sm:py-8 text-start font-mono text-2xl sm:text-3xl tracking-wide leading-[1.85] select-none break-words"
        >
          {targetText.split('').map((ch, idx) => {
            const isDone = idx < typedText.length;
            const isCurrent = idx === typedText.length && !promptCompleted;
            return (
              <span
                key={idx}
                className={
                  isDone
                    ? 'text-success font-bold'
                    : isCurrent
                      ? 'bg-primary text-primary-foreground rounded-md px-1 font-extrabold shadow-sm underline decoration-2 underline-offset-4'
                      : 'text-ink-muted'
                }
              >
                {ch === ' ' && isCurrent ? '␣' : ch}
              </span>
            );
          })}
        </div>

        {/* Clean Accessible Input + Subtle Meaning Caption */}
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="text"
            dir="ltr"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            value={typedText}
            onChange={(e) => handleTypingChange(e.target.value)}
            placeholder="اضغط هنا وابدأ الكتابة بالإنجليزية مباشرة..."
            aria-label="مربع الكتابة السريعة بالإنجليزية"
            className="studio-input min-h-[46px] font-mono text-base sm:text-lg"
          />
          <p className="text-xs sm:text-sm text-ink-muted text-center">
            {activeMeaningAr}
          </p>
          <p
            aria-label="اختصارات لوحة المفاتيح للتدريب"
            className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-medium text-ink-muted text-center"
          >
            <span className="inline-flex items-center gap-1">
              <kbd
                dir="ltr"
                className="inline-flex items-center rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-ink"
              >
                Enter
              </kbd>
              <span>للانتقال التلقائي بعد نهاية السطر</span>
            </span>
            <span aria-hidden="true">·</span>
            <span
              className="inline-flex items-center gap-1"
              title="Alt + سهم يسار للدرس التالي · Alt + سهم يمين للدرس السابق"
            >
              <kbd
                dir="ltr"
                className="inline-flex items-center rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-ink"
              >
                Alt+سهم
              </kbd>
              <span>للتنقل بين الدروس</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <kbd
                dir="ltr"
                className="inline-flex items-center rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-ink"
              >
                Esc
              </kbd>
              <span>للتركيز على الكتابة</span>
            </span>
          </p>
        </div>

        {/* Slim 1-Line Completion Strip (No Clutter) */}
        {promptCompleted ? (
          <div className="rounded-xl border border-success-border bg-success-tint/35 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <span className="text-xs sm:text-sm font-extrabold text-success inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                اكتمل السطر — السرعة <bdi dir="ltr">{metrics.wpm} WPM</bdi> · الدقة{' '}
                <bdi dir="ltr">{metrics.accuracyPct}%</bdi>
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {hasNextPrompt || nextLesson ? (
                <button
                  type="button"
                  onClick={() =>
                    resetCurrentExercise(
                      activeLesson.id,
                      safePromptIndex,
                      timedDurationSec,
                    )
                  }
                  className="studio-btn min-h-[38px] py-1 px-3 text-xs"
                >
                  إعادة
                </button>
              ) : null}
              {hasNextPrompt ? (
                <button
                  ref={primaryNextBtnRef}
                  type="button"
                  onClick={handlePrimaryNextAction}
                  className="studio-btn studio-btn-primary min-h-[38px] py-1 px-4 text-xs"
                >
                  <span>السطر التالي</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <kbd
                    dir="ltr"
                    className="inline-flex items-center rounded border border-white/35 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-current"
                  >
                    Enter
                  </kbd>
                </button>
              ) : nextLesson ? (
                <button
                  ref={primaryNextBtnRef}
                  type="button"
                  onClick={handlePrimaryNextAction}
                  className="studio-btn studio-btn-primary min-h-[38px] py-1 px-4 text-xs"
                >
                  <span>الدرس التالي ({nextLesson.orderIndex})</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <kbd
                    dir="ltr"
                    className="inline-flex items-center rounded border border-white/35 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-current"
                  >
                    Enter
                  </kbd>
                </button>
              ) : (
                <button
                  ref={primaryNextBtnRef}
                  type="button"
                  onClick={handlePrimaryNextAction}
                  className="studio-btn studio-btn-primary min-h-[38px] py-1 px-4 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إعادة التمرين</span>
                  <kbd
                    dir="ltr"
                    className="inline-flex items-center rounded border border-white/35 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-current"
                  >
                    Enter
                  </kbd>
                </button>
              )}
            </div>
          </div>
        ) : null}

        {/* Animated 2-Hand Finger Visual + Color-Coded Finger-Zone Keyboard */}
        {showVisualKeyboard ? (
          <div className="space-y-3">
            <AnimatedHandsGuideSvg
              highlightedFingerId={activeFingerHighlight}
              shiftFingerId={
                neededShiftHand === 'left'
                  ? 'l_pinky'
                  : neededShiftHand === 'right'
                    ? 'r_pinky'
                    : null
              }
              targetKeyLabel={fingerGuide?.baseKey ?? nextExpectedChar}
              onSelectFinger={(id) =>
                setInspectedFingerId((prev) => (prev === id ? null : id))
              }
            />

            <div
              data-tour="typing-keyboard"
              dir="ltr"
              aria-label="لوحة المفاتيح الملوّنة بمناطق كل إصبع"
              className="studio-scroll-strip rounded-2xl border border-border-hairline bg-surface-muted/65 p-3 sm:p-4 space-y-1.5"
            >
              {KEYBOARD_ROWS.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className="flex items-center justify-center gap-1 sm:gap-1.5 min-w-max"
                >
                  {row.map((keyItem) => {
                    const isShiftNeeded =
                      !promptCompleted &&
                      Boolean(neededShiftHand) &&
                      ((keyItem.key === 'R-Shift' && neededShiftHand === 'right') ||
                        (keyItem.key === 'L-Shift' && neededShiftHand === 'left'));
                    const isTargetKey =
                      !promptCompleted &&
                      !keyItem.isDecorative &&
                      fingerGuide?.baseKey === keyItem.key;

                    const keyZoneId = getKeyZoneId(keyItem.key);
                    const zoneHex = keyZoneId ? FINGER_ZONE_META[keyZoneId].hex : undefined;
                    const isZoneSelected = Boolean(
                      inspectedFingerId && keyZoneId === inspectedFingerId,
                    );

                    const keyStyle: CSSProperties = isTargetKey && zoneHex
                      ? {
                          backgroundColor: zoneHex,
                          borderColor: zoneHex,
                          color: '#ffffff',
                        }
                      : isShiftNeeded && zoneHex
                        ? {
                            backgroundColor: `${zoneHex}24`,
                            borderColor: zoneHex,
                            color: 'var(--ink)',
                          }
                        : isZoneSelected && zoneHex
                          ? {
                              backgroundColor: `${zoneHex}18`,
                              borderColor: zoneHex,
                            }
                          : zoneHex
                            ? {
                                borderTopColor: zoneHex,
                                borderTopWidth: '3px',
                              }
                            : {};

                    return (
                      <div
                        key={keyItem.key}
                        style={keyStyle}
                        className={`relative flex flex-col items-center justify-center h-10 sm:h-11 rounded-lg border font-latin text-xs sm:text-sm font-bold transition-all ${
                          keyItem.widthClass ?? 'w-8 sm:w-10'
                        } ${
                          isTargetKey
                            ? 'shadow-md scale-110 z-10 animate-soft-beacon'
                            : isShiftNeeded
                              ? 'ring-2 ring-warning/40 scale-105'
                              : keyItem.isDecorative
                                ? 'bg-surface-muted text-ink-muted border-border-hairline'
                                : 'bg-surface text-ink border-border-hairline'
                        }`}
                      >
                        {keyItem.shiftLabel ? (
                          <span
                            className={`text-[11px] font-semibold leading-none ${
                              isTargetKey ? 'text-white' : 'text-ink-muted'
                            }`}
                          >
                            {keyItem.shiftLabel}
                          </span>
                        ) : null}
                        <span className="leading-none">
                          {keyItem.key === 'SPACE'
                            ? 'Space'
                            : keyItem.key === 'L-Shift' || keyItem.key === 'R-Shift'
                              ? 'Shift'
                              : keyItem.key}
                        </span>
                        {keyItem.isHomeBump ? (
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 h-0.5 w-3.5 rounded-full ${
                              isTargetKey ? 'bg-white' : 'bg-ink-muted'
                            }`}
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted/45 p-3.5 text-center text-xs font-medium text-ink-muted">
            وضع الحفظ الذهني مفعّل — الكيبورد مخفي لتمرين الذاكرة العضلية دون النظر.
          </div>
        )}
      </section>

      {/* 3. Clean Modal: «أساسيات الجلسة واليدين» (Posture Tips + 2-Hand SVG + Finger Map) */}
      {showFundamentalsModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="typing-fundamentals-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-backdrop-fade"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowFundamentalsModal(false);
          }}
        >
          <div className="studio-card animate-modal-pop w-full max-w-4xl max-h-[88vh] overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-border-hairline pb-3">
              <div className="space-y-1">
                <h3
                  id="typing-fundamentals-title"
                  className="text-lg sm:text-xl font-extrabold text-ink flex items-center gap-2"
                >
                  <Hand className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                  <span>أساسيات الجلسة واليدين بالـ ١٠ أصابع</span>
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted">
                  مرجع سريع لوضعية الظهر والمعصم ونقاط الارتكاز <bdi dir="ltr">F &amp; J</bdi> وخريطة كل إصبع.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFundamentalsModal(false)}
                aria-label="إغلاق نافذة أساسيات الجلسة"
                className="studio-btn min-h-[40px] min-w-[40px] p-2"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* 4 Posture & Ergonomics Rules */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TYPING_ERGONOMICS_RULES.map((rule, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border-hairline bg-surface-muted/45 p-3.5 space-y-1"
                >
                  <p className="text-xs font-extrabold text-primary">{rule.titleAr}</p>
                  <p className="text-xs text-ink-muted leading-relaxed">{rule.descAr}</p>
                </div>
              ))}
            </div>

            {/* Interactive Animated 2-Hand Resting Diagram */}
            <AnimatedHandsGuideSvg
              highlightedFingerId={activeFingerHighlight}
              shiftFingerId={
                neededShiftHand === 'left'
                  ? 'l_pinky'
                  : neededShiftHand === 'right'
                    ? 'r_pinky'
                    : null
              }
              targetKeyLabel={fingerGuide?.baseKey ?? nextExpectedChar}
              onSelectFinger={(id) =>
                setInspectedFingerId((prev) => (prev === id ? null : id))
              }
            />

            {/* Finger-to-Keys Map */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-ink">
                  مسؤولية كل إصبع على الكيبورد:
                </span>
                {inspectedFingerId ? (
                  <button
                    type="button"
                    onClick={() => setInspectedFingerId(null)}
                    className="studio-btn min-h-[36px] py-1 px-2.5 text-xs"
                  >
                    إلغاء التحديد
                  </button>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {FINGER_ZONES.map((zone) => {
                  const selected = activeFingerHighlight === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setInspectedFingerId((prev) =>
                          prev === zone.id ? null : zone.id,
                        )
                      }
                      className={`studio-card-interactive min-h-[52px] rounded-xl border p-3 text-start flex items-center justify-between gap-2 ${
                        selected
                          ? 'border-primary bg-primary-tint/40 ring-2 ring-primary/30'
                          : 'border-border-hairline bg-surface'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 rounded-full shrink-0 border border-border-strong"
                          style={{ backgroundColor: zone.accentHex }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-ink truncate">
                            {zone.handAr} · {zone.fingerNameAr}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            ارتكاز:{' '}
                            <bdi dir="ltr" className="font-mono font-bold text-ink">
                              {zone.homeKeyEn}
                            </bdi>
                          </p>
                        </div>
                      </div>
                      <span
                        dir="ltr"
                        className="shrink-0 rounded-lg border border-border-hairline bg-surface-muted px-2 py-1 text-[11px] font-mono font-bold text-ink"
                      >
                        {zone.keysSummaryEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-border-hairline">
              <button
                type="button"
                onClick={() => {
                  setShowFundamentalsModal(false);
                  setTimeout(() => inputRef.current?.focus(), 40);
                }}
                className="studio-btn studio-btn-primary min-h-[42px] px-5 text-xs sm:text-sm"
              >
                ابدأ الكتابة الآن
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default TypingSpeedLab;
