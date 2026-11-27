import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Hand,
  Keyboard,
  RotateCcw,
  Sparkles,
  Volume2,
  Zap,
  ArrowLeft,
} from 'lucide-react';
import type { AudioSettings, TypingLessonResult } from '@/types/coach';
import {
  KEYBOARD_ROWS,
  TYPING_LESSONS,
  calculateTypingMetrics,
  getFingerGuideForChar,
  type TypingLessonCategory,
} from '@/data/typingLessons';
import { playFeedbackTone, speakEnglish } from '@/utils/audio';
import {
  AnimatedProgressBar,
  BeginnerGuideBox,
  CountUpNumber,
} from '@/components/MotionPrimitives';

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

  // Live timer tick while typing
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

  const completedCount = useMemo(
    () =>
      TYPING_LESSONS.filter((l) => typingProgress[l.id]?.passed).length,
    [typingProgress],
  );
  const overallBestWpm = useMemo(() => {
    const wpms = Object.values(typingProgress).map((p) => p.bestWpm);
    return wpms.length > 0 ? Math.max(...wpms) : 0;
  }, [typingProgress]);

  const handleTypingChange = (rawNext: string) => {
    if (promptCompleted) return;

    const currentStart = startedAtMs ?? Date.now();
    if (!startedAtMs) {
      setStartedAtMs(currentStart);
    }
    setNowMs(Date.now());

    // Enforce prefix-locked typing so learners cannot drift out of sync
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
        className="studio-card p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary">
                <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تدريب الكتابة السريعة (<bdi dir="ltr">10-Finger Typing</bdi>)</span>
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
                  أعلى سرعة:{' '}
                  <bdi dir="ltr">{overallBestWpm} WPM</bdi>
                </span>
              ) : null}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
              تعلّم الكتابة السريعة على الكيبورد بالإنجليزية بدون النظر للأزرار
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              تدرّب خطوة بخطوة بدءاً من <strong className="text-ink">صف الارتكاز F &amp; J</strong>{' '}
              وصولاً إلى كتابة الجمل اليومية والنسب المئوية (<bdi dir="ltr">0.5%, 12.5%, 99.9%</bdi>) وأوامر التداول والبرمجة بسرعة ودقة.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-xl border border-primary-border bg-primary-tint/30 px-3.5 py-2.5 text-center">
              <span className="block text-[10px] font-bold text-ink-muted">السرعة</span>
              <span className="text-lg sm:text-xl font-extrabold text-primary tabular-nums">
                <CountUpNumber value={metrics.wpm} />
              </span>
              <span className="block text-[10px] font-bold text-ink-subtle font-latin">
                WPM
              </span>
            </div>
            <div className="rounded-xl border border-success-border bg-success-tint/30 px-3.5 py-2.5 text-center">
              <span className="block text-[10px] font-bold text-ink-muted">الدقة</span>
              <span className="text-lg sm:text-xl font-extrabold text-success tabular-nums">
                <CountUpNumber value={metrics.accuracyPct} />%
              </span>
              <span className="block text-[10px] font-bold text-ink-subtle">
                صحيح
              </span>
            </div>
            <div className="rounded-xl border border-border-hairline bg-surface-muted/50 px-3.5 py-2.5 text-center">
              <span className="block text-[10px] font-bold text-ink-muted">أخطاء</span>
              <span className="text-lg sm:text-xl font-extrabold text-ink tabular-nums">
                {errorCount}
              </span>
              <span className="block text-[10px] font-bold text-ink-subtle">
                حروف
              </span>
            </div>
          </div>
        </div>

        <BeginnerGuideBox
          titleAr="كيف تتعلم الكتابة السريعة بالطريقة الصحيحة (٣ قواعد ذهبية)؟"
          subtitleAr="دليل الأصابع العشرة والارتكاز الصحيح بدون تعب"
          stepsAr={[
            {
              titleAr: 'ضع سبابتيك على F و J',
              descAr:
                'تحسس النتوء الصغير تحت F (اليسرى) و J (اليمنى) — هذان هما نقطة العودة لأصابعك دائماً.',
            },
            {
              titleAr: 'تابع الكيبورد المضيء هنا',
              descAr:
                'الأزرار المضيئة بالأسفل تخبرك أي حرف وأي إصبع تستخدم الآن حتى تحفظ أماكن الحروف بذاكرة يدك.',
            },
            {
              titleAr: 'الدقة أولاً ثم السرعة',
              descAr:
                'لا تستعجل؛ حافظ على دقة أعلى من 90% وستقفز سرعتك من 15 إلى 40+ كلمة/دقيقة تلقائياً.',
            },
          ]}
        />
      </section>

      {/* Category Filter + Sequential Typing Lessons Grid */}
      <section className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>اختر درس الكتابة التدريجي:</span>
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              ['all', 'keyboard_basics', 'daily_english', 'work_numbers'] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={`studio-btn py-1 px-2.5 text-xs ${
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
                style={{ '--stagger': idx } as React.CSSProperties}
                className={`studio-card studio-card-interactive studio-card-lift animate-card-enter p-3.5 text-start space-y-2 ${
                  isSelected
                    ? 'is-selected'
                    : saved?.passed
                      ? 'border-success-border bg-success-tint/20'
                      : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[10px] font-latin">
                    <bdi dir="ltr">{lesson.focusKeysEn}</bdi>
                  </span>
                  {saved?.passed ? (
                    <span className="studio-badge bg-success text-white border-success text-[10px] tabular-nums">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <bdi dir="ltr">{saved.bestWpm} WPM</bdi>
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                      هدف <bdi dir="ltr">{lesson.targetWpm}+ WPM</bdi>
                    </span>
                  )}
                </div>
                <h4 className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                  {lesson.titleAr}
                </h4>
                <p className="text-[11px] text-ink-muted leading-snug">
                  {lesson.subtitleAr}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Interactive Typing Arena + Live Finger Coach + QWERTY Visual Keyboard */}
      <section
        aria-label="منصة التمرين الحي على الكيبورد"
        className={`studio-card p-5 sm:p-6 space-y-5 transition-colors ${
          mistakeFlash ? 'border-danger bg-danger-tint/15' : 'border-primary-border'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px]">
                تمرين{' '}
                <bdi dir="ltr">
                  {safePromptIndex + 1} / {activeLesson.prompts.length}
                </bdi>
              </span>
              <span className="text-xs font-bold text-ink-muted">
                {activeLesson.handGuideAr}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-bold text-ink">
              المعنى بالعربية: {activePrompt.meaningAr}
              {activeSaved ? (
                <span className="text-[11px] font-semibold text-primary ms-2 tabular-nums">
                  (أفضل رقم مسجل: <bdi dir="ltr">{activeSaved.bestWpm} WPM · {activeSaved.bestAccuracyPct}%</bdi>)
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
              className="studio-btn py-1.5 px-3 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>اسمع الجملة بالصوت</span>
            </button>
            <button
              type="button"
              onClick={() => resetCurrentExercise(activeLesson.id, safePromptIndex)}
              className="studio-btn studio-btn-ghost py-1.5 px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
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
          className="cursor-text rounded-2xl border-2 border-primary-border/80 bg-surface-muted/45 p-4 sm:p-5 text-start font-mono text-lg sm:text-2xl tracking-wide leading-relaxed select-none"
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
                      : 'text-ink-subtle'
                }
              >
                {ch === ' ' && isCurrent ? '␣' : ch}
              </span>
            );
          })}
        </div>

        {/* Accessible Input Field (Works seamlessly on desktop physical keyboard & mobile) */}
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
            placeholder="اضغط هنا وابدأ الكتابة بالإنجليزية مباشرة..."
            aria-label="مربع الكتابة السريعة بالإنجليزية"
            className="studio-input font-mono text-base sm:text-lg"
          />
          {activeLesson.prompts.length > 1 ? (
            <div className="flex items-center gap-1.5 shrink-0">
              {activeLesson.prompts.map((_, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => resetCurrentExercise(activeLesson.id, pIdx)}
                  aria-pressed={pIdx === safePromptIndex}
                  className={`studio-btn py-2 px-3 text-xs tabular-nums ${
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
                className="studio-btn py-1.5 px-3 text-xs"
              >
                تدرب مجدداً لرفع السرعة
              </button>
              {safePromptIndex + 1 < activeLesson.prompts.length ? (
                <button
                  type="button"
                  onClick={() =>
                    resetCurrentExercise(activeLesson.id, safePromptIndex + 1)
                  }
                  className="studio-btn studio-btn-primary py-1.5 px-4 text-xs"
                >
                  <span>السطر التالي</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : nextLesson ? (
                <button
                  type="button"
                  onClick={() => resetCurrentExercise(nextLesson.id, 0)}
                  className="studio-btn studio-btn-primary py-1.5 px-4 text-xs"
                >
                  <span>درس الكتابة التالي: {nextLesson.orderIndex}</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Interactive Visual QWERTY Keyboard with Target Key & Home Bumps Highlighted */}
        <div
          dir="ltr"
          aria-label="لوحة المفاتيح المرئية لتوجيه الأصابع"
          className="rounded-2xl border border-border-hairline bg-surface-muted/70 p-3 sm:p-4 space-y-1.5 overflow-x-auto"
        >
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex items-center justify-center gap-1 sm:gap-1.5 min-w-max">
              {rowIdx === 3 && (
                <span
                  className={`inline-flex items-center justify-center h-9 sm:h-10 px-2.5 rounded-lg border text-[11px] font-bold font-latin transition-colors ${
                    fingerGuide?.requiresShift && fingerGuide.handAr === 'اليد اليمنى'
                      ? 'bg-warning text-white border-warning shadow-sm'
                      : 'bg-surface text-ink-muted border-border-strong'
                  }`}
                >
                  Shift
                </span>
              )}

              {row.map((keyItem) => {
                const isTarget =
                  !promptCompleted &&
                  fingerGuide?.baseKey === keyItem.key;
                return (
                  <div
                    key={keyItem.key}
                    className={`relative flex flex-col items-center justify-center h-9 sm:h-11 rounded-lg border font-latin text-xs sm:text-sm font-bold transition-all ${
                      keyItem.widthClass ?? 'w-8 sm:w-11'
                    } ${
                      isTarget
                        ? 'bg-primary text-primary-foreground border-primary shadow-md scale-105 animate-soft-beacon'
                        : keyItem.isHomeBump
                          ? 'bg-primary-tint/50 text-ink border-primary-border'
                          : keyItem.hand === 'left'
                            ? 'bg-surface text-ink border-border-strong'
                            : keyItem.hand === 'right'
                              ? 'bg-slate-tint/70 text-ink border-border-strong'
                              : 'bg-surface text-ink-muted border-border-strong'
                    }`}
                  >
                    {keyItem.shiftLabel ? (
                      <span className="text-[8px] opacity-65 leading-none">
                        {keyItem.shiftLabel}
                      </span>
                    ) : null}
                    <span className="leading-none">
                      {keyItem.key === 'SPACE' ? 'Space (المسافة)' : keyItem.key}
                    </span>
                    {keyItem.isHomeBump ? (
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 h-0.5 w-3 rounded-full ${
                          isTarget ? 'bg-primary-foreground' : 'bg-primary'
                        }`}
                      />
                    ) : null}
                  </div>
                );
              })}

              {rowIdx === 3 && (
                <span
                  className={`inline-flex items-center justify-center h-9 sm:h-10 px-2.5 rounded-lg border text-[11px] font-bold font-latin transition-colors ${
                    fingerGuide?.requiresShift && fingerGuide.handAr === 'اليد اليسرى'
                      ? 'bg-warning text-white border-warning shadow-sm'
                      : 'bg-surface text-ink-muted border-border-strong'
                  }`}
                >
                  Shift
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
