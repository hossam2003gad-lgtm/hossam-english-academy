import { useMemo, useState, type CSSProperties } from 'react';
import {
  AnimatedProgressBar,
  CountUpNumber,
} from '@/components/MotionPrimitives';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Brain,
  CalendarClock,
  CheckCircle2,
  Clock,
  Film,
  Flame,
  GraduationCap,
  HelpCircle,
  Keyboard,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type {
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiLessonVerification,
  AppState,
  AudioSettings,
  CefrLevel,
  InteractiveLesson,
  LearnerProgressReport,
  StudyTask,
  VideoResource,
} from '@/types/coach';
import { getResourceById } from '@/data/curriculum';
import { getFreeBookById, getLessonTeacherPrescription } from '@/data/learningLibrary';
import {
  INTERACTIVE_LESSONS,
  getLessonByOrderIndex,
  getLessonForDay,
} from '@/data/lessons';
import {
  buildPersonalTeacherDailyPlan,
  formatArabicDate,
  getArabicDayName,
  getDaySummaries,
  getLearnerProgressReport,
  getScheduleMetrics,
} from '@/utils/scheduler';
import { playFeedbackTone } from '@/utils/audio';
import { startAppOnboardingTour } from '@/utils/guidedTour';

export interface TodayWorkspaceProps {
  state: AppState;
  aiVerifiedLessons?: Record<string, AiLessonVerification>;
  strictStepLock?: boolean;
  progressReport?: LearnerProgressReport;
  adaptiveAnalysis?: AdaptivePlanAnalysis;
  lastAdaptiveUpdate?: AdaptivePlanAnalysis;
  lastAiBrainDecision?: AiBrainPlanDecision;
  onAdaptScheduleToProgress?: () => AdaptivePlanAnalysis;
  onThinkAndModifyPlan?: (userRequestAr?: string) => Promise<AiBrainPlanDecision>;
  onToggleStrictStepLock?: (enabled?: boolean) => void;
  onOpenLessonModal: (
    lesson: InteractiveLesson,
    initialStep?: 1 | 2 | 3 | 4,
  ) => void;
  onOpenTaskInStudio: (resourceId: string, task: StudyTask) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenAiWithContext: (context: StudyTask | VideoResource | null) => void;
  onOpenPronunciationLab: () => void;
  onOpenWorkHub?: () => void;
  onOpenTypingLab?: () => void;
  onOpenLessonsDirectory?: () => void;
  onOpenProfile?: () => void;
  onOpenTimeline: () => void;
  onToggleTaskStatus: (taskId: string) => void;
  onDelayTask: (taskId: string, reasonAr?: string) => void;
  onApplyPacePreset: (preset: 'light' | 'balanced' | 'intensive') => void;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
}

const CEFR_BADGE_STYLES: Record<CefrLevel, string> = {
  A0: 'bg-warning-tint text-warning-hover border-warning-border',
  A1: 'bg-primary-tint text-primary border-primary-border',
  A2: 'bg-slate-tint text-slate-accent border-border-strong',
  B1: 'bg-success-tint text-success border-success-border',
};

const CEFR_SHORT_LABELS: Record<CefrLevel, string> = {
  A0: 'من الصفر',
  A1: 'مبتدئ أساسي',
  A2: 'تواصل يومي',
  B1: 'طلاقة متوسطة',
};

export function TodayWorkspace({
  state,
  aiVerifiedLessons,
  strictStepLock,
  progressReport,
  lastAiBrainDecision,
  onAdaptScheduleToProgress,
  onThinkAndModifyPlan,
  onOpenLessonModal,
  onOpenTaskInStudio,
  onOpenQuiz,
  onOpenAiWithContext,
  onOpenTypingLab,
  onOpenLessonsDirectory,
  onOpenProfile,
  onOpenTimeline,
  onToggleTaskStatus,
  onDelayTask,
}: TodayWorkspaceProps) {
  const userName = state.settings.userName || 'حسام';
  const audio: AudioSettings = state.settings.audio ?? {
    accent: 'en-US',
    rate: 0.95,
    soundEffects: true,
    voicePreference: 'female',
  };

  const [brainRequestInput, setBrainRequestInput] = useState('');
  const [isBrainThinking, setIsBrainThinking] = useState(false);
  const [brainActionErrorAr, setBrainActionErrorAr] = useState<string | null>(null);
  const [adaptiveAppliedNote, setAdaptiveAppliedNote] = useState<string | null>(null);

  const effectiveState = useMemo<AppState>(
    () => ({
      ...state,
      aiVerifiedLessons: aiVerifiedLessons ?? state.aiVerifiedLessons ?? {},
      strictStepLock: strictStepLock ?? state.strictStepLock ?? true,
    }),
    [state, aiVerifiedLessons, strictStepLock],
  );

  const teacherPlan = useMemo(
    () => buildPersonalTeacherDailyPlan(effectiveState),
    [effectiveState],
  );
  const report = useMemo(
    () => progressReport ?? getLearnerProgressReport(effectiveState),
    [progressReport, effectiveState],
  );
  const metrics = useMemo(() => getScheduleMetrics(state), [state]);
  const daySummaries = useMemo(() => getDaySummaries(state), [state]);
  const effectiveAiBrainDecision =
    lastAiBrainDecision ?? effectiveState.lastAiBrainDecision;

  const activeDay = useMemo(() => {
    const exactToday = daySummaries.find((d) => d.isToday);
    if (exactToday) return exactToday;
    const firstPending = daySummaries.find((d) =>
      d.tasks.some((t) => t.status !== 'completed'),
    );
    return firstPending ?? daySummaries[0];
  }, [daySummaries]);

  const activeDayNumber = activeDay?.dayIndex ?? 1;
  const activeUnlockedLesson = useMemo(() => {
    return (
      getLessonByOrderIndex(report.unlockedStepNumber) ??
      getLessonForDay(activeDayNumber) ??
      INTERACTIVE_LESSONS[0]
    );
  }, [report.unlockedStepNumber, activeDayNumber]);

  const prescription = useMemo(
    () => getLessonTeacherPrescription(activeUnlockedLesson),
    [activeUnlockedLesson],
  );
  const prescribedVideo = getResourceById(
    prescription.primaryVideoResourceId,
    state.customResources,
  );
  const prescribedBook = getFreeBookById(prescription.primaryBookId);

  const todayTasks = activeDay?.tasks ?? [];
  const activeTeacherStage =
    teacherPlan.stages.find((s) => s.status === 'active') ??
    teacherPlan.stages[0];

  const handleLaunchTeacherStage = (
    actionKind: (typeof teacherPlan.stages)[number]['actionKind'],
  ) => {
    if (actionKind === 'lesson_step1') return onOpenLessonModal(activeUnlockedLesson, 1);
    if (actionKind === 'lesson_step2') return onOpenLessonModal(activeUnlockedLesson, 2);
    if (actionKind === 'lesson_step3') return onOpenLessonModal(activeUnlockedLesson, 3);
    if (actionKind === 'lesson_gate') return onOpenLessonModal(activeUnlockedLesson, 4);
    if (onOpenTypingLab) {
      onOpenTypingLab();
    } else {
      onOpenLessonModal(activeUnlockedLesson, 4);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Calm Hero Card: One Clear Next Step + Today's Teacher Video & Book Assignment */}
      <section
        data-tour="today-hero-card"
        className="studio-card p-4 sm:p-6 bg-surface space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`studio-badge tabular-nums text-xs ${CEFR_BADGE_STYLES[report.currentCefrLevel]}`}
              >
                <bdi dir="ltr">{report.currentCefrLevel}</bdi> · {CEFR_SHORT_LABELS[report.currentCefrLevel]}
              </span>
              <span className="studio-badge bg-primary text-primary-foreground border-primary tabular-nums text-xs">
                درسك الآن: خطوة <bdi dir="ltr">{report.unlockedStepNumber} / 12</bdi>
              </span>
              {activeDay ? (
                <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline tabular-nums text-xs">
                  {getArabicDayName(activeDay.date)} · <bdi dir="ltr">{formatArabicDate(activeDay.date)}</bdi>
                </span>
              ) : null}
              <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums text-xs">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span><CountUpNumber value={report.xpPoints} /> XP</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-ink leading-snug">
              أهلاً {userName} — حصة اليوم مع معلمك الشخصي
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              <strong className="text-ink">{activeUnlockedLesson.titleAr}</strong> —{' '}
              {activeUnlockedLesson.goalAr}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleLaunchTeacherStage(activeTeacherStage.actionKind)}
              className="studio-btn studio-btn-primary min-h-[48px] px-5 py-3 text-sm sm:text-base shadow-sm"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>ابدأ صفحة الدرس {activeUnlockedLesson.orderIndex} الآن</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenLessonsDirectory ? (
                <button
                  type="button"
                  onClick={onOpenLessonsDirectory}
                  className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
                >
                  <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>كل الدروس (12)</span>
                </button>
              ) : null}
              {onOpenProfile ? (
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
                >
                  <UserCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>ملفي وساعاتي</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => startAppOnboardingTour()}
                aria-label="شرح الشاشة والجولة الإرشادية"
                className="studio-btn studio-btn-ghost min-h-[40px] py-1.5 px-3 text-xs"
              >
                <HelpCircle className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>؟ شرح الشاشة</span>
              </button>
            </div>
          </div>
        </div>

        {/* Minimal Prescription Trio: Lesson + Prescribed Video + Free Reading Book */}
        {(() => {
          const stage2Status = teacherPlan.stages[1]?.status ?? 'up_next';
          const step2Locked = stage2Status === 'up_next';
          return (
            <div
              data-tour="today-prescription-trio"
              className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-border-hairline"
            >
              <button
                type="button"
                onClick={() => onOpenLessonModal(activeUnlockedLesson, 1)}
                className="studio-card studio-card-interactive bg-surface-muted/45 p-4 text-start flex flex-col justify-between gap-2 min-h-[84px]"
              >
                <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>١. صفحة الدرس التفاعلية</span>
                </span>
                <p className="text-xs sm:text-sm font-extrabold text-ink line-clamp-2 leading-snug">
                  {activeUnlockedLesson.ruleTitleAr}
                </p>
              </button>

              <button
                type="button"
                disabled={step2Locked}
                title={step2Locked ? 'أكمل الخطوة ١ أولاً لفتح الفيديو واختبار الفهم' : undefined}
                onClick={() => onOpenLessonModal(activeUnlockedLesson, 2)}
                className={`p-4 text-start flex flex-col justify-between gap-2 min-h-[84px] transition-all ${
                  step2Locked
                    ? 'studio-card studio-card-locked'
                    : 'studio-card studio-card-interactive bg-surface-muted/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`text-xs font-bold flex items-center gap-1.5 min-w-0 ${
                      step2Locked ? 'text-ink-muted' : 'text-primary'
                    }`}
                  >
                    <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      ٢. فيديو + اختبار فهم ({prescribedVideo?.channel ?? 'مرجعي'})
                    </span>
                  </span>
                  {step2Locked ? (
                    <span className="studio-badge bg-surface text-ink-muted border-border-strong text-xs shrink-0">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>مقفول</span>
                    </span>
                  ) : null}
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-ink line-clamp-2 leading-snug">
                  {prescribedVideo?.titleAr ?? 'فيديو الحصة واختبار الفهم'}
                </p>
              </button>

              <button
                type="button"
                disabled={step2Locked}
                title={step2Locked ? 'أكمل الخطوة ١ أولاً لفتح الكتاب المرجعي' : undefined}
                onClick={() => onOpenLessonModal(activeUnlockedLesson, 2)}
                className={`p-4 text-start flex flex-col justify-between gap-2 min-h-[84px] transition-all ${
                  step2Locked
                    ? 'studio-card studio-card-locked'
                    : 'studio-card studio-card-interactive bg-surface-muted/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`text-xs font-bold flex items-center gap-1.5 min-w-0 ${
                      step2Locked ? 'text-ink-muted' : 'text-primary'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">٣. ملف وكتاب مجاني للقراءة</span>
                  </span>
                  {step2Locked ? (
                    <span className="studio-badge bg-surface text-ink-muted border-border-strong text-xs shrink-0">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>مقفول</span>
                    </span>
                  ) : null}
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-ink line-clamp-2 leading-snug">
                  {prescribedBook?.titleAr ?? prescription.readingTitleAr}
                </p>
              </button>
            </div>
          );
        })()}
      </section>

      {/* 2. Personal Teacher 4-Strand Roadmap for Today's Single Session */}
      <section
        data-tour="today-teacher-roadmap"
        aria-label="خطة معلمك الشخصي لحصة اليوم"
        className="studio-card p-4 sm:p-5 space-y-4 border-primary-border/60 bg-primary-tint/10"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-lg font-extrabold text-ink">
              توزيع معلمك الشخصي لحصة اليوم (<bdi dir="ltr">~{teacherPlan.totalMinutes}</bdi> د)
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              {teacherPlan.teacherGreetingAr} {teacherPlan.teacherWhyTodayAr}
            </p>
          </div>
          <span className="studio-badge bg-surface text-ink border-border-hairline text-xs tabular-nums">
            أنجزت <bdi dir="ltr">{teacherPlan.completedStagesCount} / 4</bdi> مراحل
          </span>
        </div>

        <AnimatedProgressBar
          valuePct={
            (teacherPlan.completedStagesCount / Math.max(1, teacherPlan.stages.length)) *
            100
          }
          label="تقدمك في حصة اليوم مع معلمك"
          heightClass="h-2.5"
        />

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {teacherPlan.stages.map((stage, idx) => {
            const isDone = stage.status === 'done';
            const isActive = stage.status === 'active';
            const isLocked = stage.status === 'up_next';
            return (
              <li
                key={stage.id}
                style={{ '--stagger': idx } as CSSProperties}
                className="animate-card-enter"
              >
                <button
                  type="button"
                  disabled={isLocked}
                  title={isLocked ? 'أكمل الخطوة السابقة أولاً لفتح هذه المرحلة' : undefined}
                  onClick={() => handleLaunchTeacherStage(stage.actionKind)}
                  className={`w-full h-full rounded-2xl p-4 text-start flex flex-col justify-between gap-3 transition-all ${
                    isLocked
                      ? 'studio-card-locked cursor-not-allowed'
                      : isDone
                        ? 'border border-success-border bg-success-tint/30 cursor-pointer studio-card-lift'
                        : isActive
                          ? 'border border-primary bg-surface ring-1 ring-primary/30 shadow-sm cursor-pointer studio-card-lift'
                          : 'border border-border-hairline bg-surface-muted/45 cursor-pointer'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1 text-xs">
                      <span
                        className={`studio-badge text-xs ${
                          isDone
                            ? 'bg-success text-white border-success'
                            : isActive
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-surface text-ink-muted border-border-strong'
                        }`}
                      >
                        {isDone ? (
                          '✓ مُنجز'
                        ) : isActive ? (
                          '▶ الآن'
                        ) : (
                          <>
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            <span>مقفول</span>
                          </>
                        )}
                      </span>
                      <span className="text-xs text-ink-muted tabular-nums font-semibold">
                        {stage.estMinutes} د
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-ink leading-snug">
                      {stage.titleAr}
                    </h4>
                  </div>

                  <span
                    className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                      isLocked ? 'text-ink-muted' : 'text-primary'
                    }`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>أكمل المرحلة السابقة أولاً</span>
                      </>
                    ) : (
                      <>
                        <span>{isDone ? 'مراجعة' : 'افتح الصفحة'}</span>
                        <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted pt-1">
          <span>
            ⌨️ تدريب الكيبورد المقترح اليوم: <strong className="text-ink">{teacherPlan.recommendedTypingTitleAr}</strong>
          </span>
          {onOpenTypingLab ? (
            <button
              type="button"
              onClick={onOpenTypingLab}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
            >
              <Keyboard className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>صفحة الكيبورد السريع</span>
            </button>
          ) : null}
        </div>
      </section>

      {/* 3. Today's Focused Tasks + Compact AI Thinking Brain */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section
          id="today-scheduled-tasks"
          className="studio-card p-4 sm:p-5 space-y-4 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-ink">
                مهام اليوم ({todayTasks.length})
              </h3>
              <p className="text-xs text-ink-muted tabular-nums">
                الإنجاز الكلي في المسار: {metrics.completionPct}% ({metrics.completedTasks} / {metrics.totalTasks})
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTimeline}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
            >
              <span>عرض الخطة الكاملة</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-2.5">
            {todayTasks.slice(0, 4).map((task) => {
              const isCompleted = task.status === 'completed';
              const res = task.resourceId
                ? getResourceById(task.resourceId, state.customResources)
                : undefined;
              return (
                <div
                  key={task.id}
                  className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isCompleted
                      ? 'border-success-border bg-success-tint/20'
                      : 'border-border-hairline bg-surface-muted/35'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{task.estMinutes} د</span>
                      </span>
                      {isCompleted ? (
                        <span className="text-success font-bold">منجز ✓</span>
                      ) : null}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-ink line-clamp-2 leading-snug">
                      {task.titleAr}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {res ? (
                      <button
                        type="button"
                        onClick={() => onOpenTaskInStudio(res.id, task)}
                        className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
                      >
                        <Film className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>الفيديو</span>
                      </button>
                    ) : null}
                    {task.kind === 'quiz' && task.quizId ? (
                      <button
                        type="button"
                        onClick={() => onOpenQuiz(task.quizId!)}
                        className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
                      >
                        <GraduationCap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>الاختبار</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCompleted) playFeedbackTone('success', audio.soundEffects);
                        onToggleTaskStatus(task.id);
                      }}
                      className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs ${
                        isCompleted ? 'is-selected' : 'studio-btn-primary'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isCompleted ? 'تراجع' : 'تم ✓'}</span>
                    </button>
                    {!isCompleted ? (
                      <button
                        type="button"
                        onClick={() => onDelayTask(task.id, 'تأجيل طوعي من صفحة اليوم')}
                        className="studio-btn studio-btn-ghost min-h-[40px] py-1.5 px-2.5 text-xs"
                      >
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>أجّل</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {onThinkAndModifyPlan ? (
          <section
            data-tour="today-ai-brain"
            aria-label="العقل المفكر لتعديل الخطة بالذكاء الاصطناعي"
            className="studio-card p-4 sm:p-5 border-primary-border/70 bg-primary-tint/15 space-y-3.5 lg:col-span-5"
          >
            <div className="space-y-1">
              <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
                <Brain className="h-3.5 w-3.5" aria-hidden="true" />
                <span>العقل المفكر التفاعلي AI</span>
              </span>
              <h3 className="text-base font-extrabold text-ink">
                اطلب من معلمك تعديل خطتك فوراً
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                يحلّل درجات الاختبارات والفيديو والنطق ويُعدّل مهام اليوم وغداً تلقائياً.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                'ركّز غداً على مصطلحات التداول',
                'خفف حمل اليوم',
                'اسألني في الشبكات و AI',
              ].map((presetReq) => (
                <button
                  key={presetReq}
                  type="button"
                  onClick={() => setBrainRequestInput(presetReq)}
                  className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
                >
                  {presetReq}
                </button>
              ))}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (isBrainThinking) return;
                setIsBrainThinking(true);
                setBrainActionErrorAr(null);
                try {
                  await onThinkAndModifyPlan(brainRequestInput.trim() || undefined);
                  playFeedbackTone('success', audio.soundEffects);
                } catch {
                  setBrainActionErrorAr('تعذر تحديث الخطة الآن — حاول مرة أخرى.');
                } finally {
                  setIsBrainThinking(false);
                }
              }}
              className="space-y-2.5"
            >
              <input
                type="text"
                aria-label="طلب تعديل الخطة بالذكاء الاصطناعي"
                value={brainRequestInput}
                onChange={(e) => setBrainRequestInput(e.target.value)}
                placeholder="مثال: خفف اليوم / اقترح كتاباً وفيديو للنطق..."
                className="studio-input text-xs sm:text-sm min-h-[44px]"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="submit"
                  disabled={isBrainThinking}
                  data-loading={isBrainThinking ? 'true' : undefined}
                  className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm flex-1"
                >
                  {isBrainThinking ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>جاري التعديل...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4" aria-hidden="true" />
                      <span>عدّل خطتي بذكاء الآن</span>
                    </>
                  )}
                </button>
                {onAdaptScheduleToProgress ? (
                  <button
                    type="button"
                    onClick={() => {
                      const res = onAdaptScheduleToProgress();
                      setAdaptiveAppliedNote(res.summaryAr);
                    }}
                    className="studio-btn min-h-[44px] py-2 px-3 text-xs"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>تحديث تلقائي</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => onOpenAiWithContext(todayTasks[0] ?? prescribedVideo ?? null)}
                  className="studio-btn min-h-[44px] py-2 px-3 text-xs"
                >
                  <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>حوار</span>
                </button>
              </div>
            </form>

            {brainActionErrorAr ? (
              <p className="text-xs font-semibold text-danger">{brainActionErrorAr}</p>
            ) : null}
            {adaptiveAppliedNote ? (
              <p role="status" className="text-xs font-semibold text-primary">
                {adaptiveAppliedNote}
              </p>
            ) : null}
            {effectiveAiBrainDecision ? (
              <div
                role="status"
                className="rounded-xl border border-primary-border/60 bg-surface p-3 text-xs space-y-1"
              >
                <p className="font-extrabold text-primary">
                  🧠 {effectiveAiBrainDecision.headlineAr}
                </p>
                <p className="text-ink-muted leading-relaxed">
                  {effectiveAiBrainDecision.reasoningAr}
                </p>
              </div>
            ) : null}
          </section>
        ) : null}
      </div>
    </div>
  );
}

export default TodayWorkspace;
