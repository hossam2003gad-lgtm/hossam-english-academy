import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Hand,
  HelpCircle,
  Keyboard,
  RotateCcw,
  Sparkles,
  Volume2,
  Zap,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { AudioSettings, TypingLessonResult } from '@/types/coach';
import {
  FINGER_ZONES,
  KEYBOARD_ROWS,
  TYPING_ERGONOMICS_RULES,
  TYPING_LESSONS,
  calculateTypingMetrics,
  getFingerGuideForChar,
  type FingerZoneId,
  type TypingLessonCategory,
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
}

const CATEGORY_LABELS: Record<TypingLessonCategory | 'all', string> = {
  all: 'كل الدروس (6)',
  keyboard_basics: 'أساسيات الكيبورد (من الصفر)',
  daily_english: 'جمل إنجليزية يومية',
  work_numbers: 'النسب % والتداول و AI والكود',
};

const FINGER_ZONE_BY_ID = Object.fromEntries(
  FINGER_ZONES.map((z) => [z.id, z]),
) as Record<FingerZoneId, (typeof FINGER_ZONES)[number]>;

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
    highlightedFingerId === id ? '#16201d' : defaultHex;

  return (
    <div
      dir="ltr"
      aria-label="رسم توضيحي لموضع الأصابع العشرة على لوحة المفاتيح"
      className="rounded-2xl border border-border-hairline bg-surface p-3 sm:p-4 flex flex-col items-center gap-2"
    >
      <div className="flex flex-wrap items-center justify-between w-full gap-2 text-[11px] text-ink-muted">
        <span className="font-bold text-ink">
          اضغط على أي إصبع لمعرفة حروفه على الكيبورد 👇
        </span>
        <span className="font-latin font-semibold text-primary">
          Home Row: A S D F  —  J K L ;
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
          fill="#f3efe6"
          stroke="#cfc5b4"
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
          <text x="94" y="66" textAnchor="middle" fontSize="11" fontWeight="800" fill="#16201d">A</text>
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
          <text x="124.5" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#16201d">S</text>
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
          <text x="156" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#16201d">D</text>
        </g>
        {/* Left Index (F + bump) */}
        <g onClick={() => onSelectFinger('l_index')} className="cursor-pointer">
          <rect
            x="175"
            y="26"
            width="26"
            height="84"
            rx="13"
            fill={fingerFill('l_index', '#0e5a47')}
            stroke={fingerStroke('l_index', '#0e5a47')}
            strokeWidth={highlightedFingerId === 'l_index' ? 2.5 : 1.5}
          />
          <text
            x="188"
            y="49"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill={highlightedFingerId === 'l_index' ? '#ffffff' : '#16201d'}
          >
            F
          </text>
          <line x1="181" y1="54" x2="195" y2="54" stroke="#0e5a47" strokeWidth="2.5" />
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
          <text x="238" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#16201d">Space</text>
        </g>
        <text x="148" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4a5853">Left Hand</text>

        {/* Space Center Indicator */}
        <rect x="275" y="152" width="90" height="20" rx="6" fill="#e7f3ef" stroke="#9fd0c2" strokeWidth="1.5" />
        <text x="320" y="166" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0e5a47">SPACEBAR</text>

        {/* Right Hand Base */}
        <path
          d="M 435 115 C 445 95, 555 95, 555 110 L 548 168 C 535 182, 455 182, 440 170 Z"
          fill="#f3efe6"
          stroke="#cfc5b4"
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
          <text x="402" y="128" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#16201d">Space</text>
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
            fill={highlightedFingerId === 'r_index' ? '#ffffff' : '#16201d'}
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
          <text x="484" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#16201d">K</text>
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
          <text x="515.5" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill="#16201d">L</text>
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
          <text x="546" y="66" textAnchor="middle" fontSize="12" fontWeight="800" fill="#16201d">;</text>
        </g>
        <text x="492" y="152" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4a5853">Right Hand</text>
      </svg>
    </div>
  );
}

export function TypingSpeedLab({
  audio,
  typingProgress,
  onRecordTypingResult,
}: TypingSpeedLabProps) {
  const [categoryFilter, setCategoryFilter] = useState<
    TypingLessonCategory | 'all'
  >('all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    TYPING_LESSONS[0].id,
  );
  const [promptIndex, setPromptIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [errorCount, setErrorCount] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [mistakeFlash, setMistakeFlash] = useState(false);
  const [promptCompleted, setPromptCompleted] = useState(false);
  const [recordedCurrentPrompt, setRecordedCurrentPrompt] = useState(false);
  const [showFundamentals, setShowFundamentals] = useState(true);
  const [showVisualKeyboard, setShowVisualKeyboard] = useState(true);
  const [inspectedFingerId, setInspectedFingerId] = useState<FingerZoneId | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const filteredLessons = useMemo(
    () =>
      categoryFilter === 'all'
        ? TYPING_LESSONS
        : TYPING_LESSONS.filter((l) => l.category === categoryFilter),
    [categoryFilter],
  );

  const activeLesson = useMemo(
    () =>
      TYPING_LESSONS.find((l) => l.id === selectedLessonId) ??
      filteredLessons[0] ??
      TYPING_LESSONS[0],
    [selectedLessonId, filteredLessons],
  );

  const safePromptIndex = Math.min(
    promptIndex,
    Math.max(0, activeLesson.prompts.length - 1),
  );
  const activePrompt = activeLesson.prompts[safePromptIndex];
  const targetText = activePrompt.textEn;

  useEffect(() => {
    if (!startedAtMs || promptCompleted) return;
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => clearInterval(interval);
  }, [startedAtMs, promptCompleted]);

  const resetCurrentExercise = (nextLessonId?: string, nextPromptIdx?: number) => {
    if (nextLessonId) {
      setSelectedLessonId(nextLessonId);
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
    }, 40);
  };

  const elapsedMs = startedAtMs ? Math.max(200, nowMs - startedAtMs) : 0;
  const metrics = useMemo(
    () =>
      calculateTypingMetrics({
        targetText,
        typedLength: typedText.length,
        errorCount,
        elapsedMs,
        targetWpm: activeLesson.targetWpm,
        minAccuracyPct: activeLesson.minAccuracyPct,
      }),
    [
      targetText,
      typedText.length,
      errorCount,
      elapsedMs,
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
      setTimeout(() => setMistakeFlash(false), 240);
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
        targetWpm: activeLesson.targetWpm,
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
    <div className="space-y-6">
      {/* Hero Summary Card */}
      <section
        aria-label="استوديو الكتابة السريعة بالإنجليزية"
        className="studio-card p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary">
                <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>أكاديمية الكتابة السريعة بالـ ١٠ أصابع</span>
              </span>
              <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums">
                مُنجز:{' '}
                <bdi dir="ltr">
                  {completedCount} / {TYPING_LESSONS.length}
                </bdi>{' '}
                دروس
              </span>
              {overallBestWpm > 0 ? (
                <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums">
                  أعلى سرعة: <bdi dir="ltr">{overallBestWpm} WPM</bdi>
                </span>
              ) : null}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
              أساسيات الكتابة بالإنجليزية بالـ ١٠ أصابع + لوحة مفاتيح ملوّنة على الشاشة
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              تعلّم أولاً <strong className="text-ink">الجلسة الصحيحة ورفع المعصم</strong>{' '}
              وموضع الارتكاز (<bdi dir="ltr">A S D F</bdi> و <bdi dir="ltr">J K L ;</bdi>)
              وخريطة ألوان كل إصبع، ثم تدرّب مباشرة على الكيبورد المرئي المضيء حتى تكتب بالإنجليزية دون النظر للأزرار.
            </p>
          </div>

          <div className="flex flex-col items-stretch lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => startTypingGuidedTour()}
              className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5 text-xs sm:text-sm bg-surface border-primary-border text-primary hover:bg-primary-tint/40 self-start lg:self-end"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>جولة تعليم الكيبورد</span>
            </button>
            <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-primary-border bg-primary-tint/30 px-3 py-2.5 sm:px-4 text-center">
              <span className="block text-xs font-bold text-ink-muted">السرعة</span>
              <span className="text-lg sm:text-xl font-extrabold text-primary tabular-nums">
                <CountUpNumber value={metrics.wpm} />
              </span>
              <span className="block text-[11px] font-bold text-ink-muted font-latin">
                WPM
              </span>
            </div>
            <div className="rounded-xl border border-success-border bg-success-tint/30 px-3 py-2.5 sm:px-4 text-center">
              <span className="block text-xs font-bold text-ink-muted">الدقة</span>
              <span className="text-lg sm:text-xl font-extrabold text-success tabular-nums">
                <CountUpNumber value={metrics.accuracyPct} />%
              </span>
              <span className="block text-[11px] font-bold text-ink-muted">صحيح</span>
            </div>
            <div className="rounded-xl border border-border-hairline bg-surface-muted/60 px-3 py-2.5 sm:px-4 text-center">
              <span className="block text-xs font-bold text-ink-muted">أخطاء</span>
              <span className="text-lg sm:text-xl font-extrabold text-ink tabular-nums">
                {errorCount}
              </span>
              <span className="block text-[11px] font-bold text-ink-muted">حروف</span>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Complete 10-Finger Ergonomics, Posture, Resting Position & Color-Coded Finger Map */}
      <section
        data-tour="typing-ergonomics"
        aria-label="أساسيات الجلسة وموضع الأصابع وخريطة الحروف"
        className="studio-card p-4 sm:p-5 space-y-4 border-primary-border/80 bg-primary-tint/15"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="space-y-0.5 min-w-0 flex-1">
            <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
              <span>أساسيات الكتابة الصحيحة: الجلسة + موضع اليدين + حروف كل إصبع</span>
            </h3>
            <p className="text-xs text-ink-muted">
              مرجع بصري وتفاعلي كامل: كل لون يمثل إصبعاً واحداً ومسؤوليته على لوحة المفاتيح بالأسفل.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showFundamentals}
            onClick={() => setShowFundamentals((prev) => !prev)}
            className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs shrink-0"
          >
            <span>{showFundamentals ? 'طوي دليل الأساسيات' : 'فتح دليل الأساسيات'}</span>
            {showFundamentals ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {showFundamentals ? (
          <div className="space-y-4 animate-accordion-down">
            {/* Ergonomics & Posture 4 Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {TYPING_ERGONOMICS_RULES.map((rule, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-border-hairline bg-surface p-3.5 space-y-1 studio-card-lift"
                >
                  <p className="text-xs font-extrabold text-primary">{rule.titleAr}</p>
                  <p className="text-xs text-ink-muted leading-relaxed">{rule.descAr}</p>
                </div>
              ))}
            </div>

            {/* Interactive SVG 2-Hands Resting Diagram */}
            <HandsDiagramSvg
              highlightedFingerId={activeFingerHighlight}
              onSelectFinger={(id) =>
                setInspectedFingerId((prev) => (prev === id ? null : id))
              }
            />

            {/* Interactive Color-Coded Finger-to-Keys Reference Grid */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-ink">
                  كل إصبع وما يضغطه من حروف (اضغط على أي بطاقة لتلوين مفاتيحها على الكيبورد بالأسفل):
                </span>
                {inspectedFingerId ? (
                  <button
                    type="button"
                    onClick={() => setInspectedFingerId(null)}
                    className="studio-btn min-h-[40px] py-1 px-3 text-xs"
                  >
                    إلغاء تحديد الإصبع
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
                        setInspectedFingerId((prev) => (prev === zone.id ? null : zone.id))
                      }
                      className={`studio-card-interactive min-h-[54px] rounded-xl border p-3 text-start flex items-center justify-between gap-2.5 ${
                        selected
                          ? `${zone.chipClass} ring-2 ring-primary/35 shadow-sm`
                          : 'border-border-hairline bg-surface hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 rounded-full shrink-0 border border-black/15"
                          style={{ backgroundColor: zone.accentHex }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-ink truncate">
                            {zone.handAr} · {zone.fingerNameAr}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            موضع الارتكاز: <bdi dir="ltr" className="font-mono font-bold text-ink">{zone.homeKeyEn}</bdi>
                          </p>
                        </div>
                      </div>
                      <span
                        dir="ltr"
                        className={`shrink-0 rounded-lg border px-2 py-1 text-[11px] font-mono font-bold ${zone.keyBgClass}`}
                      >
                        {zone.keysSummaryEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* 2. Active Interactive Typing Arena + Color-Coded On-Screen QWERTY Keyboard */}
      <section
        data-tour="typing-arena"
        aria-label="منصة التمرين الحي على الكيبورد"
        className={`studio-card p-4 sm:p-6 space-y-4 sm:space-y-5 transition-colors ${
          mistakeFlash ? 'border-danger bg-danger-tint/15' : 'border-primary-border'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
                {activeLesson.titleAr}
              </span>
              <span className="studio-badge bg-surface-muted text-ink border-border-hairline text-xs tabular-nums">
                تمرين{' '}
                <bdi dir="ltr">
                  {safePromptIndex + 1} / {activeLesson.prompts.length}
                </bdi>
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-ink">
              المعنى بالعربية: {activePrompt.meaningAr}
              {activeSaved ? (
                <span className="text-xs font-semibold text-primary ms-2 tabular-nums">
                  (أفضل رقم مسجل:{' '}
                  <bdi dir="ltr">
                    {activeSaved.bestWpm} WPM · {activeSaved.bestAccuracyPct}%
                  </bdi>
                  )
                </span>
              ) : null}
            </p>
          </div>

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
              className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>اسمع الجملة بالصوت</span>
            </button>
            <button
              type="button"
              aria-pressed={!showVisualKeyboard}
              onClick={() => setShowVisualKeyboard((prev) => !prev)}
              className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs"
            >
              {showVisualKeyboard ? (
                <EyeOff className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              )}
              <span>{showVisualKeyboard ? 'إخفاء الكيبورد (اختبار الحفظ)' : 'إظهار الكيبورد الملوّن'}</span>
            </button>
            <button
              type="button"
              onClick={() => resetCurrentExercise(activeLesson.id, safePromptIndex)}
              className="studio-btn studio-btn-ghost min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>إعادة السطر</span>
            </button>
          </div>
        </div>

        <AnimatedProgressBar
          valuePct={metrics.progressPct}
          label="نسبة إنجاز السطر الحالي"
          heightClass="h-2"
        />

        {/* Character-by-Character Target Display */}
        <div
          dir="ltr"
          onClick={() => inputRef.current?.focus()}
          className="cursor-text rounded-2xl border-2 border-primary-border/80 bg-surface-muted/55 p-3.5 sm:p-5 text-start font-mono text-base sm:text-2xl tracking-wide leading-relaxed select-none"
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
                      ? 'bg-primary text-primary-foreground rounded px-0.5 font-extrabold shadow-sm'
                      : 'text-ink-muted'
                }
              >
                {ch === ' ' && isCurrent ? '␣' : ch}
              </span>
            );
          })}
        </div>

        {/* Accessible Input Field */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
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
            placeholder="اضغط هنا وابدأ الكتابة بالإنجليزية مباشرة (أو اضغط أي حرف)..."
            aria-label="مربع الكتابة السريعة بالإنجليزية"
            className="studio-input min-h-[44px] font-mono text-base sm:text-lg"
          />
          {activeLesson.prompts.length > 1 ? (
            <div className="flex items-center gap-2 shrink-0">
              {activeLesson.prompts.map((_, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => resetCurrentExercise(activeLesson.id, pIdx)}
                  aria-pressed={pIdx === safePromptIndex}
                  className={`studio-btn min-h-[44px] py-2 px-3.5 text-xs tabular-nums ${
                    pIdx === safePromptIndex ? 'is-selected' : ''
                  }`}
                >
                  سطر <bdi dir="ltr">{pIdx + 1}</bdi>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Real-Time Finger & Hand Coach Hint */}
        {fingerGuide && !promptCompleted ? (
          <div className="rounded-xl border border-primary-border bg-primary-tint/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 font-bold text-ink">
              <Hand className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>
                المفتاح التالي:{' '}
                <kbd className="inline-block rounded-lg border border-primary bg-surface px-2 py-0.5 font-mono text-sm text-primary mx-1">
                  {fingerGuide.requiresShift
                    ? `Shift + ${fingerGuide.baseKey}`
                    : fingerGuide.charLabel === ' '
                      ? 'Space'
                      : fingerGuide.charLabel}
                </kbd>
              </span>
              <span className="text-primary">
                ← {fingerGuide.handAr} · {fingerGuide.fingerAr} ({fingerGuide.rowAr})
              </span>
            </div>
            {activePrompt.tipAr ? (
              <span className="text-[11px] text-ink-muted">{activePrompt.tipAr}</span>
            ) : null}
          </div>
        ) : null}

        {/* Completion Celebration Banner */}
        {promptCompleted ? (
          <div className="rounded-2xl border border-success-border bg-success-tint/45 p-4 flex flex-wrap items-center justify-between gap-3 animate-celebrate">
            <div className="space-y-0.5">
              <p className="text-sm sm:text-base font-extrabold text-success flex items-center gap-2">
                <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  أحسنت يا حسام! أنهيت السطر بسرعة{' '}
                  <bdi dir="ltr">{metrics.wpm} WPM</bdi> ودقة{' '}
                  <bdi dir="ltr">{metrics.accuracyPct}%</bdi>
                </span>
              </p>
              <p className="text-xs text-ink-muted">
                تم حفظ النتيجة وإضافة نقاط الخبرة إلى تقدمك.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  resetCurrentExercise(activeLesson.id, safePromptIndex)
                }
                className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5 text-xs"
              >
                تدرب مجدداً لرفع السرعة
              </button>
              {safePromptIndex + 1 < activeLesson.prompts.length ? (
                <button
                  type="button"
                  onClick={() =>
                    resetCurrentExercise(activeLesson.id, safePromptIndex + 1)
                  }
                  className="studio-btn studio-btn-primary min-h-[44px] sm:min-h-[40px] py-1.5 px-4 text-xs"
                >
                  <span>السطر التالي</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : nextLesson ? (
                <button
                  type="button"
                  onClick={() => resetCurrentExercise(nextLesson.id, 0)}
                  className="studio-btn studio-btn-primary min-h-[44px] sm:min-h-[40px] py-1.5 px-4 text-xs"
                >
                  <span>درس الكتابة التالي: {nextLesson.orderIndex}</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Full Color-Coded On-Screen QWERTY Keyboard */}
        {showVisualKeyboard ? (
          <div
            data-tour="typing-keyboard"
            dir="ltr"
            aria-label="لوحة المفاتيح الملوّنة على الشاشة لتوجيه الأصابع"
            className="studio-scroll-strip rounded-2xl border border-border-hairline bg-surface-muted/75 p-3 sm:p-4 space-y-1.5 animate-accordion-down"
          >
            {KEYBOARD_ROWS.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className="flex items-center justify-center gap-1 sm:gap-1.5 min-w-max"
              >
                {row.map((keyItem) => {
                  const zoneMeta = FINGER_ZONE_BY_ID[keyItem.fingerId];
                  const isShiftNeeded =
                    !promptCompleted &&
                    fingerGuide?.requiresShift &&
                    ((keyItem.key === 'R-Shift' &&
                      fingerGuide.handAr === 'اليد اليسرى') ||
                      (keyItem.key === 'L-Shift' &&
                        fingerGuide.handAr === 'اليد اليمنى'));
                  const isTargetKey =
                    !promptCompleted &&
                    !keyItem.isDecorative &&
                    fingerGuide?.baseKey === keyItem.key;
                  const isFingerHighlighted =
                    !isTargetKey &&
                    !isShiftNeeded &&
                    activeFingerHighlight === keyItem.fingerId;

                  return (
                    <div
                      key={keyItem.key}
                      title={`${zoneMeta.handAr} — ${zoneMeta.fingerNameAr}`}
                      className={`relative flex flex-col items-center justify-center h-10 sm:h-11 rounded-lg border font-latin text-xs sm:text-sm font-bold transition-all ${
                        keyItem.widthClass ?? 'w-8 sm:w-10'
                      } ${
                        isTargetKey
                          ? 'bg-primary text-primary-foreground border-primary shadow-md scale-110 z-10 animate-soft-beacon'
                          : isShiftNeeded
                            ? 'bg-warning text-white border-warning shadow-sm scale-105'
                            : isFingerHighlighted
                              ? `${zoneMeta.chipClass} ring-2 ring-ink/35 scale-[1.03]`
                              : keyItem.isDecorative
                                ? 'bg-surface text-ink-muted border-border-strong'
                                : zoneMeta.keyBgClass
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
                          ? 'Space (المسافة)'
                          : keyItem.key === 'L-Shift' || keyItem.key === 'R-Shift'
                            ? 'Shift'
                            : keyItem.key}
                      </span>
                      {keyItem.isHomeBump ? (
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 h-0.5 w-3.5 rounded-full ${
                            isTargetKey ? 'bg-primary-foreground' : 'bg-ink'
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
          <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted/40 p-3.5 text-center text-xs font-medium text-ink-muted">
            وضع الحفظ الكامل مفعّل — الكيبورد المرئي مخفي لاختبار كتابتك بدون النظر.
          </div>
        )}
      </section>

      {/* 3. Progressive Curriculum Selector */}
      <section className="studio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <span>منهج دروس الكتابة التدرجي (من صف الارتكاز ← للشغل):</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {(
              ['all', 'keyboard_basics', 'daily_english', 'work_numbers'] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={`studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs ${
                  categoryFilter === cat ? 'is-selected' : ''
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredLessons.map((lesson, idx) => {
            const isSelected = lesson.id === activeLesson.id;
            const saved = typingProgress[lesson.id];
            return (
              <button
                key={lesson.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => resetCurrentExercise(lesson.id, 0)}
                style={{ '--stagger': idx } as CSSProperties}
                className={`studio-card studio-card-interactive studio-card-lift animate-card-enter min-h-[108px] p-4 text-start flex flex-col justify-between gap-2 ${
                  isSelected
                    ? 'is-selected'
                    : saved?.passed
                      ? 'border-success-border bg-success-tint/20'
                      : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px] font-latin">
                    <bdi dir="ltr">{lesson.focusKeysEn}</bdi>
                  </span>
                  {saved?.passed ? (
                    <span className="studio-badge bg-success text-white border-success text-[11px] tabular-nums">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <bdi dir="ltr">{saved.bestWpm} WPM</bdi>
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-ink-muted tabular-nums">
                      هدف <bdi dir="ltr">{lesson.targetWpm}+ WPM</bdi>
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                    {lesson.titleAr}
                  </h4>
                  <p className="text-xs text-ink-muted leading-snug">
                    {lesson.subtitleAr}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
