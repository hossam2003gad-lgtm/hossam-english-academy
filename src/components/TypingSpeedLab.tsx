import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  EyeOff,
  Hand,
  HelpCircle,
  Keyboard,
  RotateCcw,
  Volume2,
  X,
  Zap,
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
import {
  AnimatedProgressBar,
  CountUpNumber,
} from '@/components/MotionPrimitives';
import { startTypingGuidedTour } from '@/utils/guidedTour';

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

function HandsDiagramSvg({
  highlightedFingerId,
  onSelectFinger,
}: {
  highlightedFingerId: FingerZoneId | null;
  onSelectFinger: (id: FingerZoneId) => void;
}) {
  const fingerFill = (id: FingerZoneId, defaultHex: string) =>
    highlightedFingerId === id ? defaultHex : `${defaultHex}33`;
  const fingerStroke = (id: FingerZoneId, defaultHex: string) =>
    highlightedFingerId === id ? 'var(--ink)' : defaultHex;

  return (
    <div
      dir="ltr"
      aria-label="رسم توضيحي لموضع الأصابع العشرة على لوحة المفاتيح"
      className="rounded-2xl border border-border-hairline bg-surface p-3 sm:p-4 flex flex-col items-center gap-2"
    >
      <div className="flex flex-wrap items-center justify-between w-full gap-2 text-xs text-ink-muted">
        <span className="font-bold text-ink">
          اضغط على أي إصبع لمعرفة حروفه على الكيبورد
        </span>
        <span className="font-latin font-semibold text-primary">
          Home Row: A S D F — J K L ;
        </span>
      </div>

      <svg
        viewBox="0 0 640 190"
        className="w-full max-w-2xl h-auto select-none"
        role="img"
        aria-label="موضع اليدين اليسرى واليمنى على الكيبورد"
      >
        {/* Left Hand Base */}
        <path
          d="M 85 110 C 85 95, 195 95, 205 115 L 200 170 C 185 182, 105 182, 92 168 Z"
          fill="var(--surface-muted)"
          stroke="var(--border-strong)"
          strokeWidth="2"
        />
        {/* Left Pinky (A) */}
        <g onClick={() => onSelectFinger('l_pinky')} className="cursor-pointer">
          <rect
            x="82"
            y="45"
            width="24"
            height="68"
            rx="12"
            fill={fingerFill('l_pinky', '#e11d48')}
            stroke={fingerStroke('l_pinky', '#e11d48')}
            strokeWidth={highlightedFingerId === 'l_pinky' ? 2.5 : 1.5}
          />
          <text
            x="94"
            y="66"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={highlightedFingerId === 'l_pinky' ? '#ffffff' : 'var(--ink)'}
          >
            A
          </text>
        </g>
        {/* Left Ring (S) */}
        <g onClick={() => onSelectFinger('l_ring')} className="cursor-pointer">
          <rect
            x="112"
            y="24"
            width="25"
            height="86"
            rx="12"
            fill={fingerFill('l_ring', '#d97706')}
            stroke={fingerStroke('l_ring', '#d97706')}
            strokeWidth={highlightedFingerId === 'l_ring' ? 2.5 : 1.5}
          />
          <text
            x="124.5"
            y="47"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={highlightedFingerId === 'l_ring' ? '#ffffff' : 'var(--ink)'}
          >
            S
          </text>
        </g>
        {/* Left Middle (D) */}
        <g onClick={() => onSelectFinger('l_middle')} className="cursor-pointer">
          <rect
            x="143"
            y="14"
            width="26"
            height="94"
            rx="13"
            fill={fingerFill('l_middle', '#65a30d')}
            stroke={fingerStroke('l_middle', '#65a30d')}
            strokeWidth={highlightedFingerId === 'l_middle' ? 2.5 : 1.5}
          />
          <text
            x="156"
            y="38"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={highlightedFingerId === 'l_middle' ? '#ffffff' : 'var(--ink)'}
          >
            D
          </text>
        </g>
        {/* Left Index (F + bump) */}
        <g onClick={() => onSelectFinger('l_index')} className="cursor-pointer">
          <rect
            x="175"
            y="26"
            width="26"
            height="84"
            rx="13"
            fill={fingerFill('l_index', '#2563eb')}
            stroke={fingerStroke('l_index', '#2563eb')}
            strokeWidth={highlightedFingerId === 'l_index' ? 2.5 : 1.5}
          />
          <text
            x="188"
            y="49"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={highlightedFingerId === 'l_index' ? '#ffffff' : 'var(--ink)'}
          >
            F
          </text>
          <line x1="181" y1="54" x2="195" y2="54" stroke="#2563eb" strokeWidth="2.5" />
        </g>
        {/* Left Thumb (Space) */}
        <g onClick={() => onSelectFinger('thumbs')} className="cursor-pointer">
          <rect
            x="212"
            y="112"
            width="52"
            height="24"
            rx="12"
            transform="rotate(-14 238 124)"
            fill={fingerFill('thumbs', '#475569')}
            stroke={fingerStroke('thumbs', '#475569')}
            strokeWidth={highlightedFingerId === 'thumbs' ? 2.5 : 1.5}
          />
          <text
            x="238"
            y="128"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={highlightedFingerId === 'thumbs' ? '#ffffff' : 'var(--ink)'}
          >
            Space
          </text>
        </g>
        <text x="148" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-muted)">
          Left Hand
        </text>

        {/* Space Center Indicator */}
        <rect
          x="275"
          y="152"
          width="90"
          height="20"
          rx="6"
          fill="var(--primary-tint)"
          stroke="var(--primary-border)"
          strokeWidth="1.5"
        />
        <text x="320" y="166" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--primary)">
          SPACEBAR
        </text>

        {/* Right Hand Base */}
        <path
          d="M 435 115 C 445 95, 555 95, 555 110 L 548 168 C 535 182, 455 182, 440 170 Z"
          fill="var(--surface-muted)"
          stroke="var(--border-strong)"
          strokeWidth="2"
        />
        {/* Right Thumb (Space) */}
        <g onClick={() => onSelectFinger('thumbs')} className="cursor-pointer">
          <rect
            x="376"
            y="112"
            width="52"
            height="24"
            rx="12"
            transform="rotate(14 402 124)"
            fill={fingerFill('thumbs', '#475569')}
            stroke={fingerStroke('thumbs', '#475569')}
            strokeWidth={highlightedFingerId === 'thumbs' ? 2.5 : 1.5}
          />
          <text
            x="402"
            y="128"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill={highlightedFingerId === 'thumbs' ? '#ffffff' : 'var(--ink)'}
          >
            Space
          </text>
        </g>
        {/* Right Index (J + bump) */}
        <g onClick={() => onSelectFinger('r_index')} className="cursor-pointer">
          <rect
            x="439"
            y="26"
            width="26"
            height="84"
            rx="13"
            fill={fingerFill('r_index', '#0d9488')}
            stroke={fingerStroke('r_index', '#0d9488')}
            strokeWidth={highlightedFingerId === 'r_index' ? 2.5 : 1.5}
          />
          <text
            x="452"
            y="49"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={highlightedFingerId === 'r_index' ? '#ffffff' : 'var(--ink)'}
          >
            J
          </text>
          <line x1="445" y1="54" x2="459" y2="54" stroke="#0d9488" strokeWidth="2.5" />
        </g>
        {/* Right Middle (K) */}
        <g onClick={() => onSelectFinger('r_middle')} className="cursor-pointer">
          <rect
            x="471"
            y="14"
            width="26"
            height="94"
            rx="13"
            fill={fingerFill('r_middle', '#0284c7')}
            stroke={fingerStroke('r_middle', '#0284c7')}
            strokeWidth={highlightedFingerId === 'r_middle' ? 2.5 : 1.5}
          />
          <text
            x="484"
            y="38"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={highlightedFingerId === 'r_middle' ? '#ffffff' : 'var(--ink)'}
          >
            K
          </text>
        </g>
        {/* Right Ring (L) */}
        <g onClick={() => onSelectFinger('r_ring')} className="cursor-pointer">
          <rect
            x="503"
            y="24"
            width="25"
            height="86"
            rx="12"
            fill={fingerFill('r_ring', '#4f46e5')}
            stroke={fingerStroke('r_ring', '#4f46e5')}
            strokeWidth={highlightedFingerId === 'r_ring' ? 2.5 : 1.5}
          />
          <text
            x="515.5"
            y="47"
            textAnchor="middle"
            fontSize="11"
            fontWeight="800"
            fill={highlightedFingerId === 'r_ring' ? '#ffffff' : 'var(--ink)'}
          >
            L
          </text>
        </g>
        {/* Right Pinky (;) */}
        <g onClick={() => onSelectFinger('r_pinky')} className="cursor-pointer">
          <rect
            x="534"
            y="45"
            width="24"
            height="68"
            rx="12"
            fill={fingerFill('r_pinky', '#9333ea')}
            stroke={fingerStroke('r_pinky', '#9333ea')}
            strokeWidth={highlightedFingerId === 'r_pinky' ? 2.5 : 1.5}
          />
          <text
            x="546"
            y="66"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={highlightedFingerId === 'r_pinky' ? '#ffffff' : 'var(--ink)'}
          >
            ;
          </text>
        </g>
        <text x="492" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-muted)">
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

  // Close fundamentals modal cleanly with Escape
  useEffect(() => {
    if (!showFundamentalsModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowFundamentalsModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFundamentalsModal]);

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

  const activeSaved = typingProgress[activeLesson.id];

  return (
    <div data-tour="typing-workspace-root" className="space-y-4 sm:space-y-5">
      {/* 1. Minimalist Top Bar: 12 Progressive Lesson Pills + Live WPM/Accuracy/Timer + Ergonomics Modal Button */}
      <section
        aria-label="شريط دروس الكتابة السريعة والقياسات المباشرة"
        className="studio-card p-3.5 sm:p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand + Compact Progress */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="studio-badge bg-primary text-primary-foreground border-primary">
              <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>دوجو الكتابة السريعة</span>
            </span>
            <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums text-xs">
              <bdi dir="ltr">
                {completedCount} / {TYPING_LESSONS.length}
              </bdi>
            </span>
            {overallBestWpm > 0 ? (
              <span className="studio-badge bg-surface-muted text-ink border-border-hairline tabular-nums text-xs">
                الأعلى: <bdi dir="ltr">{overallBestWpm} WPM</bdi>
              </span>
            ) : null}
          </div>

          {/* Live Compact Metrics + Ergonomics Modal Trigger */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-border-hairline bg-surface-muted/70 px-3 py-1.5 text-xs sm:text-sm tabular-nums">
              <span className="text-ink-muted font-semibold">WPM</span>
              <span className="font-extrabold text-primary">
                <CountUpNumber value={metrics.wpm} />
              </span>
              <span className="text-border-strong mx-1">|</span>
              <span className="text-ink-muted font-semibold">الدقة</span>
              <span className="font-extrabold text-success">
                <CountUpNumber value={metrics.accuracyPct} />%
              </span>
              {remainingTimedSec !== null ? (
                <>
                  <span className="text-border-strong mx-1">|</span>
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
            </div>

            <button
              type="button"
              data-tour="typing-ergonomics"
              onClick={() => setShowFundamentalsModal(true)}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs font-bold bg-surface border-primary-border text-primary hover:bg-primary-tint/40"
            >
              <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>أساسيات الجلسة واليدين</span>
            </button>

            <button
              type="button"
              onClick={() => startTypingGuidedTour()}
              aria-label="جولة تعليم الكيبورد"
              className="studio-btn studio-btn-ghost min-h-[40px] py-1.5 px-2.5 text-xs text-ink-muted"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">جولة</span>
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
        </div>

        {/* Completion Celebration Banner */}
        {promptCompleted ? (
          <div className="rounded-2xl border border-success-border bg-success-tint/45 p-4 flex flex-wrap items-center justify-between gap-3 animate-celebrate">
            <div className="space-y-0.5">
              <p className="text-sm sm:text-base font-extrabold text-success flex items-center gap-2">
                <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  أحسنت يا حسام! السرعة{' '}
                  <bdi dir="ltr">{metrics.wpm} WPM</bdi> · الدقة{' '}
                  <bdi dir="ltr">{metrics.accuracyPct}%</bdi>
                </span>
              </p>
              <p className="text-xs text-ink-muted">
                تم حفظ النتيجة في ملفك وتحديث تقرير النمو الأسبوعي.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  resetCurrentExercise(
                    activeLesson.id,
                    safePromptIndex,
                    timedDurationSec,
                  )
                }
                className="studio-btn min-h-[40px] py-1.5 px-3.5 text-xs"
              >
                إعادة لتحسين الرقم
              </button>
              {!activeTimedPreset && safePromptIndex + 1 < activeLesson.prompts.length ? (
                <button
                  type="button"
                  onClick={() =>
                    resetCurrentExercise(activeLesson.id, safePromptIndex + 1, null)
                  }
                  className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-4 text-xs"
                >
                  <span>السطر التالي</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : nextLesson ? (
                <button
                  type="button"
                  onClick={() => resetCurrentExercise(nextLesson.id, 0)}
                  className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-4 text-xs"
                >
                  <span>الدرس التالي ({nextLesson.orderIndex})</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Soft Bottom Keyboard Highlighting ONLY the Target Key (or Mental Recall Toggle) */}
        {showVisualKeyboard ? (
          <div
            data-tour="typing-keyboard"
            dir="ltr"
            aria-label="لوحة المفاتيح الهادئة — تضيء المفتاح المطلوب فقط"
            className="studio-scroll-strip rounded-2xl border border-border-hairline bg-surface-muted/65 p-3 sm:p-4 space-y-1.5 animate-accordion-down"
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

                  return (
                    <div
                      key={keyItem.key}
                      className={`relative flex flex-col items-center justify-center h-10 sm:h-11 rounded-lg border font-latin text-xs sm:text-sm font-bold transition-all ${
                        keyItem.widthClass ?? 'w-8 sm:w-10'
                      } ${
                        isTargetKey
                          ? 'bg-primary text-primary-foreground border-primary shadow-md scale-110 z-10 animate-soft-beacon'
                          : isShiftNeeded
                            ? 'bg-warning-tint text-warning-hover border-warning-border ring-2 ring-warning/35 scale-105'
                            : keyItem.isDecorative
                              ? 'bg-surface-muted text-ink-muted border-border-hairline'
                              : 'bg-surface text-ink border-border-hairline'
                      }`}
                    >
                      {keyItem.shiftLabel ? (
                        <span
                          className={`text-[11px] font-semibold leading-none ${
                            isTargetKey ? 'text-primary-foreground' : 'text-ink-muted'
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
                            isTargetKey ? 'bg-primary-foreground' : 'bg-ink-muted'
                          }`}
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))}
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

            {/* Interactive 2-Hand Resting Diagram */}
            <HandsDiagramSvg
              highlightedFingerId={activeFingerHighlight}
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
