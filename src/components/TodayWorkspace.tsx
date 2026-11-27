import { useMemo } from 'react';
import {
  ArrowLeft,
  Award,
  Bot,
  CalendarClock,
  CheckCircle2,
  Clock,
  Film,
  Flame,
  GraduationCap,
  Headphones,
  ListChecks,
  Play,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  AppState,
  AudioAccent,
  AudioSettings,
  AudioSpeed,
  InteractiveLesson,
  StudyTask,
  VideoResource,
} from '@/types/coach';
import {
  PACE_PRESETS,
  SLOT_METADATA,
  getDayThemeForDay,
  getResourceById,
} from '@/data/curriculum';
import {
  INTERACTIVE_LESSONS,
  getAllVocabCards,
  getLessonForDay,
} from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import { speakEnglish, playFeedbackTone } from '@/utils/audio';
import {
  formatArabicDate,
  getArabicDayName,
  getDaySummaries,
  getScheduleMetrics,
} from '@/utils/scheduler';

export interface TodayWorkspaceProps {
  state: AppState;
  onOpenLessonModal: (lesson: InteractiveLesson) => void;
  onOpenTaskInStudio: (resourceId: string, task: StudyTask) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenAiWithContext: (context: StudyTask | VideoResource | null) => void;
  onOpenPronunciationLab: () => void;
  onOpenTimeline: () => void;
  onToggleTaskStatus: (taskId: string) => void;
  onDelayTask: (taskId: string, reasonAr?: string) => void;
  onApplyPacePreset: (preset: 'light' | 'balanced' | 'intensive') => void;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
}

export function TodayWorkspace({
  state,
  onOpenLessonModal,
  onOpenTaskInStudio,
  onOpenQuiz,
  onOpenAiWithContext,
  onOpenPronunciationLab,
  onOpenTimeline,
  onToggleTaskStatus,
  onDelayTask,
  onApplyPacePreset,
  onUpdateAudioSettings,
}: TodayWorkspaceProps) {
  const userName = state.settings.userName || 'حسام';
  const audio: AudioSettings = state.settings.audio ?? {
    accent: 'en-US',
    rate: 0.95,
    soundEffects: true,
  };
  const activePace = state.settings.pacePreset ?? 'balanced';

  const daySummaries = useMemo(() => getDaySummaries(state), [state]);
  const metrics = useMemo(() => getScheduleMetrics(state), [state]);
  const allVocab = useMemo(() => getAllVocabCards(), []);

  // Pick today's summary: exact isToday match, otherwise first day with incomplete tasks, otherwise day 1
  const activeDay = useMemo(() => {
    const exactToday = daySummaries.find((d) => d.isToday);
    if (exactToday) return exactToday;
    const firstPending = daySummaries.find((d) =>
      d.tasks.some((t) => t.status !== 'completed'),
    );
    return firstPending ?? daySummaries[0];
  }, [daySummaries]);

  const activeDayNumber = activeDay?.dayIndex ?? 1;
  const dayTheme = useMemo(() => getDayThemeForDay(activeDayNumber), [activeDayNumber]);
  const todayLesson = useMemo(() => {
    if (dayTheme.lessonId) {
      const exact = INTERACTIVE_LESSONS.find((l) => l.id === dayTheme.lessonId);
      if (exact) return exact;
    }
    return getLessonForDay(activeDayNumber);
  }, [dayTheme.lessonId, activeDayNumber]);

  const completedLessonsSet = useMemo(
    () => new Set(state.completedLessonIds ?? []),
    [state.completedLessonIds],
  );
  const masteredVocabSet = useMemo(
    () => new Set(state.masteredVocabIds ?? []),
    [state.masteredVocabIds],
  );

  const isTodayLessonDone = completedLessonsSet.has(todayLesson.id);
  const unmasteredVocabCount = allVocab.filter(
    (v) => !masteredVocabSet.has(v.id),
  ).length;
  const nextVocabToReview =
    allVocab.find((v) => !masteredVocabSet.has(v.id)) ?? allVocab[0];

  const todayTasks = activeDay?.tasks ?? [];
  const todayCompletedCount = todayTasks.filter(
    (t) => t.status === 'completed',
  ).length;

  const activeStreakDays = useMemo(() => {
    let streak = 0;
    for (const d of daySummaries) {
      if (d.tasks.some((t) => t.status === 'completed')) {
        streak += 1;
      }
    }
    return streak;
  }, [daySummaries]);

  const todayQuizId = dayTheme.quizId || todayLesson.linkedQuizId || QUIZZES[0]?.id;
  const linkedResource = todayLesson.linkedResourceId
    ? getResourceById(todayLesson.linkedResourceId, state.customResources)
    : undefined;

  return (
    <div className="space-y-6">
      {/* 1. Personal Greeting & Focus Hero */}
      <section className="studio-card p-5 sm:p-6 bg-gradient-to-l from-primary-tint/50 via-surface to-surface">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary tabular-nums">
                الأسبوع <bdi dir="ltr">{dayTheme.weekNumber} / 4</bdi> · اليوم{' '}
                <bdi dir="ltr">{activeDayNumber}</bdi>
              </span>
              {activeDay ? (
                <span className="studio-badge bg-surface text-ink border-border-hairline tabular-nums">
                  {getArabicDayName(activeDay.date)} ·{' '}
                  <bdi dir="ltr">{formatArabicDate(activeDay.date)}</bdi>
                </span>
              ) : null}
              <span className="studio-badge bg-warning-tint text-warning border-warning-border tabular-nums">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  <bdi dir="ltr">{metrics.xpPoints}</bdi> XP
                </span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-ink leading-snug">
              أهلاً {userName} — معلمك الشخصي جاهز لجلستك اليوم
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {dayTheme.titleAr}: {dayTheme.goalAr}
            </p>
          </div>

          {/* Primary 1-Click Guided Lesson Action */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLessonModal(todayLesson)}
              className="studio-btn studio-btn-primary px-5 py-3 text-sm sm:text-base shadow-sm"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>
                {isTodayLessonDone
                  ? 'مراجعة درس اليوم التفاعلي ✓'
                  : 'ابدأ درس اليوم خطوة بخطوة'}
              </span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenPronunciationLab}
                className="studio-btn py-2 px-3 text-xs"
              >
                <Headphones className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>مختبر الأصوات</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAiWithContext(todayTasks[0] ?? linkedResource ?? null)}
                className="studio-btn py-2 px-3 text-xs"
              >
                <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>تحدث مع AI الآن</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4-Step Daily Teacher Loop */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onOpenLessonModal(todayLesson)}
            className="studio-card-interactive p-3.5 text-start flex items-start gap-3"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground text-xs font-extrabold tabular-nums">
              1
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">القاعدة والكلمات بالصوت</p>
              <p className="text-[11px] text-ink-muted line-clamp-1 mt-0.5">
                {todayLesson.ruleTitleAr}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              if (linkedResource && todayTasks[0]) {
                onOpenTaskInStudio(linkedResource.id, todayTasks[0]);
              } else {
                onOpenLessonModal(todayLesson);
              }
            }}
            className="studio-card-interactive p-3.5 text-start flex items-start gap-3"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink text-xs font-extrabold tabular-nums">
              2
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">الفيديو المرجعي المختار</p>
              <p className="text-[11px] text-ink-muted line-clamp-1 mt-0.5">
                {linkedResource?.titleAr ?? 'شاهد وطبق بصوت عالٍ'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenAiWithContext(linkedResource ?? todayTasks[0] ?? null)}
            className="studio-card-interactive p-3.5 text-start flex items-start gap-3"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink text-xs font-extrabold tabular-nums">
              3
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">محادثة وتصحيح مع AI</p>
              <p className="text-[11px] text-ink-muted line-clamp-1 mt-0.5">
                دردش بصوتك وصحح جملك فوراً
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => todayQuizId && onOpenQuiz(todayQuizId)}
            className="studio-card-interactive p-3.5 text-start flex items-start gap-3"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-ink text-xs font-extrabold tabular-nums">
              4
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-ink">اختبار وتثبيت اليوم</p>
              <p className="text-[11px] text-ink-muted line-clamp-1 mt-0.5">
                اختبر ما أتقنته قبل الانتقال
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* 2. Personal Metrics + Audio Quick Studio + Pace Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Progress Counters */}
        <section className="studio-card p-5 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-ink flex items-center gap-2">
              <Award className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>ملخص تقدم {userName}</span>
            </h3>
            <button
              type="button"
              onClick={onOpenTimeline}
              className="studio-btn studio-btn-ghost py-1 px-2.5 text-xs"
            >
              <span>كل الأسابيع (<bdi dir="ltr">{daySummaries.length}</bdi> يوم)</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
            <div className="rounded-xl border border-border-hairline bg-surface-muted/60 p-3">
              <p className="text-[11px] text-ink-muted">الدروس التفاعلية</p>
              <p className="text-lg font-extrabold text-ink tabular-nums mt-0.5">
                <bdi dir="ltr">
                  {metrics.completedLessonsCount} / {INTERACTIVE_LESSONS.length}
                </bdi>
              </p>
            </div>
            <div className="rounded-xl border border-border-hairline bg-surface-muted/60 p-3">
              <p className="text-[11px] text-ink-muted">الكلمات المتقنة</p>
              <p className="text-lg font-extrabold text-primary tabular-nums mt-0.5">
                <bdi dir="ltr">
                  {metrics.masteredVocabCount} / {allVocab.length}
                </bdi>
              </p>
            </div>
            <div className="rounded-xl border border-border-hairline bg-surface-muted/60 p-3">
              <p className="text-[11px] text-ink-muted">أيام التفاعل المنجزة</p>
              <p className="text-lg font-extrabold text-ink tabular-nums mt-0.5">
                <bdi dir="ltr">{activeStreakDays}</bdi> أيام
              </p>
            </div>
            <div className="rounded-xl border border-border-hairline bg-surface-muted/60 p-3">
              <p className="text-[11px] text-ink-muted">تقدم الخطة الكلي</p>
              <p className="text-lg font-extrabold text-success tabular-nums mt-0.5">
                <bdi dir="ltr">{metrics.completionPct}%</bdi>
              </p>
            </div>
          </div>

          {/* Quick Audio Bar */}
          <div className="rounded-xl border border-border-hairline bg-surface p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>إعداد الصوت السريع (النطق العالمي)</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateAudioSettings({ soundEffects: !audio.soundEffects })
                }
                aria-pressed={audio.soundEffects}
                className={`studio-btn py-1 px-2 text-[11px] ${
                  audio.soundEffects ? 'is-selected' : ''
                }`}
              >
                {audio.soundEffects ? 'المؤثرات: مفعّلة 🔔' : 'المؤثرات: صامت'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['en-US', 'en-GB'] as AudioAccent[]).map((acc) => (
                <button
                  key={acc}
                  type="button"
                  onClick={() => onUpdateAudioSettings({ accent: acc })}
                  aria-pressed={audio.accent === acc}
                  className={`studio-btn py-1 px-2.5 text-xs ${
                    audio.accent === acc ? 'is-selected' : ''
                  }`}
                >
                  {acc === 'en-US' ? 'أمريكي US 🇺🇸' : 'بريطاني UK 🇬🇧'}
                </button>
              ))}
              {([0.7, 0.95, 1.15] as AudioSpeed[]).map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onUpdateAudioSettings({ rate: spd })}
                  aria-pressed={audio.rate === spd}
                  className={`studio-btn py-1 px-2.5 text-xs tabular-nums ${
                    audio.rate === spd ? 'is-selected' : ''
                  }`}
                >
                  <bdi dir="ltr">{spd}x</bdi>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Pace Selector + Smart Vocab Card */}
        <section className="studio-card p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-ink flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>وتيرة الجدول المناسبة ليومك</span>
            </h3>
            <span className="text-xs text-ink-muted tabular-nums">
              السعة الحالية: <bdi dir="ltr">{state.settings.dailyHours}</bdi> س/يوم ·{' '}
              <bdi dir="ltr">{daySummaries.length}</bdi> يوم
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(['light', 'balanced', 'intensive'] as const).map((presetKey) => {
              const preset = PACE_PRESETS[presetKey];
              const isSelected = activePace === presetKey;
              return (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => onApplyPacePreset(presetKey)}
                  aria-pressed={isSelected}
                  className={`studio-card-interactive p-3.5 text-start space-y-1 ${
                    isSelected ? 'is-selected' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-extrabold text-ink">
                      {presetKey === 'light'
                        ? 'خفيف ومريح'
                        : presetKey === 'balanced'
                          ? 'متوازن (موصى به)'
                          : 'مكثف سريع'}
                    </span>
                    <Zap
                      className={`h-3.5 w-3.5 ${
                        isSelected ? 'text-primary' : 'text-ink-subtle'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[11px] text-primary font-semibold tabular-nums">
                    <bdi dir="ltr">
                      {preset.daysCount} يوم · {preset.dailyHours} س/يوم
                    </bdi>
                  </p>
                  <p className="text-[11px] text-ink-muted leading-snug">
                    {preset.subtitleAr}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Smart Word of Today Card */}
          {nextVocabToReview ? (
            <div className="rounded-xl border border-primary-border bg-primary-tint/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="studio-badge bg-primary text-primary-foreground border-primary text-[10px]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>مراجعة سريعة بالصوت</span>
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    متبقي للمراجعة: <bdi dir="ltr">{unmasteredVocabCount}</bdi> عبارة
                  </span>
                </div>
                <p className="text-base font-extrabold text-ink font-latin" dir="ltr">
                  {nextVocabToReview.wordEn}{' '}
                  <span className="text-xs font-normal text-primary ms-2">
                    ({nextVocabToReview.phoneticAr})
                  </span>
                </p>
                <p className="text-xs text-ink-muted">
                  {nextVocabToReview.meaningAr} —{' '}
                  <bdi dir="ltr" className="font-latin text-ink">
                    {nextVocabToReview.exampleEn}
                  </bdi>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    speakEnglish(
                      `${nextVocabToReview.wordEn}. ${nextVocabToReview.exampleEn}`,
                      { accent: audio.accent, rate: 0.7 },
                    );
                  }}
                  className="studio-btn py-2 px-3 text-xs"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>بطيء 0.7x</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    speakEnglish(
                      `${nextVocabToReview.wordEn}. ${nextVocabToReview.exampleEn}`,
                      { accent: audio.accent, rate: audio.rate },
                    );
                  }}
                  className="studio-btn studio-btn-primary py-2 px-3 text-xs"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>اسمع</span>
                </button>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {/* 3. Today's Focused Tasks (2–4 clean items, no overwhelm) */}
      <section className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-ink flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>مهام اليوم {activeDayNumber} فقط</span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              أنجزت <bdi dir="ltr">{todayCompletedCount}</bdi> من{' '}
              <bdi dir="ltr">{todayTasks.length}</bdi> مهام بإجمالي{' '}
              <bdi dir="ltr">{activeDay?.totalMinutes ?? 0}</bdi> دقيقة اليوم
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTimeline}
            className="studio-btn text-xs py-1.5 px-3"
          >
            <span>عرض الخطة الكاملة (٤ أسابيع)</span>
          </button>
        </div>

        <div className="space-y-3">
          {todayTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const slotInfo = SLOT_METADATA[task.slot];
            const res = task.resourceId
              ? getResourceById(task.resourceId, state.customResources)
              : undefined;

            return (
              <article
                key={task.id}
                className={`rounded-2xl border p-4 transition-colors ${
                  isCompleted
                    ? 'border-success-border bg-success-tint/30'
                    : 'border-border-hairline bg-surface-muted/40'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="studio-badge bg-surface text-ink border-border-hairline">
                        {slotInfo.labelAr}
                      </span>
                      <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline tabular-nums">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>
                          <bdi dir="ltr">{task.estMinutes}</bdi> دقيقة
                        </span>
                      </span>
                      {task.priority === 'critical' ? (
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                          أساسي اليوم
                        </span>
                      ) : null}
                      {isCompleted ? (
                        <span className="studio-badge bg-success text-white border-success">
                          منجز ✓
                        </span>
                      ) : null}
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-ink">
                      {task.titleAr}
                    </h4>
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {task.descriptionAr}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {res ? (
                      <button
                        type="button"
                        onClick={() => onOpenTaskInStudio(res.id, task)}
                        className="studio-btn py-1.5 px-3 text-xs"
                      >
                        <Film className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>مشاهدة الفيديو</span>
                      </button>
                    ) : null}
                    {task.kind === 'quiz' && task.quizId ? (
                      <button
                        type="button"
                        onClick={() => onOpenQuiz(task.quizId!)}
                        className="studio-btn py-1.5 px-3 text-xs"
                      >
                        <GraduationCap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>بدء الاختبار</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onOpenAiWithContext(task)}
                      className="studio-btn py-1.5 px-3 text-xs"
                    >
                      <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>تدرب مع AI</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCompleted) {
                          playFeedbackTone('success', audio.soundEffects);
                        }
                        onToggleTaskStatus(task.id);
                      }}
                      aria-pressed={isCompleted}
                      className={`studio-btn py-1.5 px-3 text-xs ${
                        isCompleted ? 'is-selected' : 'studio-btn-primary'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isCompleted ? 'تراجع' : 'تم الإنجاز ✓'}</span>
                    </button>
                    {!isCompleted ? (
                      <button
                        type="button"
                        onClick={() => onDelayTask(task.id, 'تأجيل طوعي من صفحة اليوم')}
                        title="تأجيل هذه المهمة ليوم لاحق"
                        className="studio-btn studio-btn-ghost py-1.5 px-2.5 text-xs"
                      >
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>أجّل</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
