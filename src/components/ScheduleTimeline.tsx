import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BookOpen,
  Bot,
  Brain,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FastForward,
  Film,
  GraduationCap,
  Layers,
  ListVideo,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import type {
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiLessonVerification,
  AppState,
  DaySummary,
  InteractiveLesson,
  LearnerProgressReport,
  RescheduleLogEntry,
  StudyTask,
  TaskPriority,
  TaskStatus,
  TimeSlot,
  VideoResource,
} from '@/types/coach';
import {
  DAY_THEMES,
  RECOMMENDED_PLAN_RATIONALE,
  SLOT_METADATA,
  getResourceById,
  getSelectedEpisodes,
} from '@/data/curriculum';
import { getLessonByOrderIndex, getLessonForDay } from '@/data/lessons';
import { getQuizById } from '@/data/quizzes';
import {
  SLOT_ORDER,
  analyzeWeakSpots,
  formatArabicDate,
  getLearnerProgressReport,
  isLessonUnlocked,
} from '@/utils/scheduler';
import type { SetupSection } from '@/components/SetupModal';

export interface ScheduleTimelineProps {
  state: AppState;
  resources: VideoResource[];
  daySummaries: DaySummary[];
  lastReschedule?: RescheduleLogEntry;
  strictStepLock?: boolean;
  aiVerifiedLessons?: Record<string, AiLessonVerification>;
  progressReport?: LearnerProgressReport;
  adaptiveAnalysis?: AdaptivePlanAnalysis;
  lastAdaptiveUpdate?: AdaptivePlanAnalysis;
  lastAiBrainDecision?: AiBrainPlanDecision;
  onAdaptScheduleToProgress?: () => AdaptivePlanAnalysis;
  onThinkAndModifyPlan?: (userRequestAr?: string) => Promise<AiBrainPlanDecision>;
  showBanner: boolean;
  onDismissBanner: () => void;
  onOpenVideoTask: (task: StudyTask) => void;
  onOpenQuizTask: (quizId: string, task?: StudyTask) => void;
  onToggleTaskStatus: (taskId: string) => void;
  onDelayTask: (taskId: string) => void;
  onDelayDay: (day: DaySummary) => void;
  onOpenSetup: (initialSection?: SetupSection) => void;
  onQuickOpenResource: (resourceId: string) => void;
  /** Opens the AI Tutor chat, optionally pre-loading a lesson task as context */
  onOpenAiTutor?: (task?: StudyTask) => void;
  /** Opens the 4-step interactive lesson wizard */
  onOpenInteractiveLesson?: (lesson: InteractiveLesson) => void;
}

type TimelineFilter = 'all' | 'remaining' | 'delayed' | 'completed';

const STATUS_BADGE_MAP: Record<
  TaskStatus,
  { labelAr: string; className: string }
> = {
  pending: {
    labelAr: 'قيد الانتظار',
    className: 'bg-surface-muted text-ink-muted border-border-strong',
  },
  in_progress: {
    labelAr: 'قيد التنفيذ',
    className: 'bg-primary-tint text-primary border-primary-border',
  },
  completed: {
    labelAr: 'مكتمل',
    className: 'bg-success-tint text-success border-success-border',
  },
  delayed: {
    labelAr: 'متأخر / مؤجل',
    className: 'bg-warning-tint text-warning-hover border-warning-border',
  },
};

const PRIORITY_BADGE_MAP: Record<
  TaskPriority,
  { labelAr: string; className: string }
> = {
  critical: {
    labelAr: 'أساسي للتقدم',
    className: 'bg-danger-tint text-danger border-danger-border',
  },
  high: {
    labelAr: 'أولوية عالية',
    className: 'bg-primary-tint text-primary border-primary-border',
  },
  normal: {
    labelAr: 'داعم / إضافي',
    className: 'bg-slate-tint text-slate-accent border-border-hairline',
  },
};

function formatSecondsHMS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${hrs}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

function getKindLabelAr(kind: StudyTask['kind']): string {
  switch (kind) {
    case 'video':
      return 'فيديو يوتيوب';
    case 'playlist_slice':
      return 'سلسلة حلقات محددة';
    case 'practice':
      return 'تطبيق ومحادثة';
    case 'quiz':
      return 'اختبار تفاعلي';
  }
}

function getKindIcon(kind: StudyTask['kind']) {
  switch (kind) {
    case 'video':
      return Film;
    case 'playlist_slice':
      return ListVideo;
    case 'practice':
      return BookOpen;
    case 'quiz':
      return GraduationCap;
  }
}

export function ScheduleTimeline({
  state,
  resources,
  daySummaries,
  lastReschedule,
  strictStepLock,
  aiVerifiedLessons,
  progressReport,
  adaptiveAnalysis,
  lastAdaptiveUpdate,
  lastAiBrainDecision,
  onAdaptScheduleToProgress,
  onThinkAndModifyPlan,
  showBanner,
  onDismissBanner,
  onOpenVideoTask,
  onOpenQuizTask,
  onToggleTaskStatus,
  onDelayTask,
  onDelayDay,
  onOpenSetup,
  onQuickOpenResource,
  onOpenAiTutor,
  onOpenInteractiveLesson,
}: ScheduleTimelineProps) {
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [showRationale, setShowRationale] = useState(false);
  const [showAllRescheduleDetails, setShowAllRescheduleDetails] = useState(false);
  const [showAllWeakAreas, setShowAllWeakAreas] = useState(false);
  const [adaptiveFeedbackAr, setAdaptiveFeedbackAr] = useState<string | null>(null);
  const [isBrainThinking, setIsBrainThinking] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<{
    lesson: InteractiveLesson;
    requiredStep: number;
  } | null>(null);
  const effectiveStrictLock = strictStepLock ?? state.strictStepLock ?? true;
  const effectiveVerifiedMap = aiVerifiedLessons ?? state.aiVerifiedLessons ?? {};
  const lockCheckState: AppState = useMemo(
    () => ({
      ...state,
      strictStepLock: effectiveStrictLock,
      aiVerifiedLessons: effectiveVerifiedMap,
    }),
    [state, effectiveStrictLock, effectiveVerifiedMap],
  );
  const isMasteryMode = state.settings.masteryMode !== false;
  const effectiveReport = useMemo(
    () => progressReport ?? getLearnerProgressReport(lockCheckState),
    [progressReport, lockCheckState],
  );
  const liveAdaptive = useMemo(
    () => adaptiveAnalysis ?? analyzeWeakSpots(lockCheckState),
    [adaptiveAnalysis, lockCheckState],
  );
  const effectiveLastAdaptive = lastAdaptiveUpdate ?? state.lastAdaptiveUpdate;
  const effectiveAiBrainDecision =
    lastAiBrainDecision ?? state.lastAiBrainDecision;
  const [expandedWeeks, setExpandedWeeks] = useState<number[]>(() => {
    const today = daySummaries.find((d) => d.isToday);
    const todayWeek = today ? Math.ceil(today.dayIndex / 7) : 1;
    return [todayWeek];
  });

  const filterCounts = useMemo(() => {
    let remaining = 0;
    let delayed = 0;
    let completed = 0;
    for (const day of daySummaries) {
      for (const task of day.tasks) {
        const isOverdue = day.isPast && task.status !== 'completed';
        if (task.status === 'completed') completed += 1;
        else remaining += 1;
        if (task.status === 'delayed' || isOverdue) delayed += 1;
      }
    }
    return {
      total: state.tasks.length,
      remaining,
      delayed,
      completed,
    };
  }, [daySummaries, state.tasks.length]);

  const matchesFilter = (task: StudyTask, day: DaySummary): boolean => {
    const isOverdue = day.isPast && task.status !== 'completed';
    if (filter === 'remaining') return task.status !== 'completed';
    if (filter === 'delayed') return task.status === 'delayed' || isOverdue;
    if (filter === 'completed') return task.status === 'completed';
    return true;
  };

  const visibleDays = useMemo(() => {
    if (filter === 'all') return daySummaries;
    return daySummaries.filter((day) =>
      day.tasks.some((task) => matchesFilter(task, day)),
    );
  }, [daySummaries, filter]);

  const scrollToDay = (dayIndex: number) => {
    const week = Math.ceil(dayIndex / 7);
    setExpandedWeeks((prev) => (prev.includes(week) ? prev : [...prev, week]));
    setTimeout(() => {
      const el = document.getElementById(`schedule-day-${dayIndex}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const toggleWeek = (weekNum: number) => {
    setExpandedWeeks((prev) =>
      prev.includes(weekNum)
        ? prev.filter((w) => w !== weekNum)
        : [...prev, weekNum],
    );
  };

  const weekMeta: Record<number, string> = {
    1: 'الأسبوع ١: من الصفر (الحروف والأصوات A0) إلى التأسيس (A1) (الأيام ١–٧)',
    2: 'الأسبوع ٢: القواعد الأساسية، المحادثات اليومية، والاستماع (الأيام ٨–١٤)',
    3: 'الأسبوع ٣: الماضي البسيط، المستقبل، وورش نطق BBC (الأيام ١٥–٢١)',
    4: 'الأسبوع ٤: المضارع التام، الطلاقة B1، والتقييم الشامل (الأيام ٢٢–٢٨)',
  };

  const weekGroups = useMemo(() => {
    const map = new Map<number, DaySummary[]>();
    for (const day of visibleDays) {
      const wk = Math.min(4, Math.max(1, Math.ceil(day.dayIndex / 7)));
      const list = map.get(wk) ?? [];
      list.push(day);
      map.set(wk, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [visibleDays]);

  return (
    <div className="space-y-5">
      {/* Locked Step Guard Notice */}
      {lockedNotice ? (
        <section
          role="alert"
          aria-live="polite"
          className="rounded-2xl border border-warning-border bg-warning-tint p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <Lock className="h-5 w-5 text-warning-hover shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5 text-xs sm:text-sm">
              <p className="font-extrabold text-ink">
                الخطوة <bdi dir="ltr">{lockedNotice.lesson.orderIndex}</bdi> ({lockedNotice.lesson.titleAr}) مقفلة حالياً
              </p>
              <p className="text-warning-hover font-semibold">
                أكمل الخطوة <bdi dir="ltr">{lockedNotice.requiredStep}</bdi> واجتز تقييم المعلم الذكي{' '}
                <bdi dir="ltr">AI</bdi> بنجاح أولاً لفتح هذا الدرس، أو يمكنك إيقاف القفل المتسلسل من الإعدادات.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenInteractiveLesson ? (() => {
              const reqLesson = getLessonByOrderIndex(lockedNotice.requiredStep);
              if (!reqLesson || !isLessonUnlocked(lockCheckState, reqLesson.orderIndex)) return null;
              return (
                <button
                  type="button"
                  onClick={() => {
                    setLockedNotice(null);
                    onOpenInteractiveLesson(reqLesson);
                  }}
                  className="studio-btn studio-btn-primary text-xs py-1.5 px-3"
                >
                  افتح الخطوة {reqLesson.orderIndex}
                </button>
              );
            })() : null}
            <button
              type="button"
              onClick={() => setLockedNotice(null)}
              aria-label="إغلاق تنبيه القفل"
              className="studio-btn studio-btn-ghost p-1.5"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}
      {/* Reschedule Adjustment Notification Banner */}
      {showBanner && lastReschedule ? (
        <section
          role="status"
          aria-live="polite"
          className={`rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3 ${
            lastReschedule.overCapacityWarning || lastReschedule.compressionMode
              ? 'border-warning-border bg-warning-tint/85'
              : 'border-primary-border bg-primary-tint/80'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  lastReschedule.compressionMode || lastReschedule.overCapacityWarning
                    ? 'bg-warning-tint text-warning-hover border-warning-border'
                    : 'bg-primary text-primary-foreground border-primary'
                }`}
              >
                {lastReschedule.compressionMode || lastReschedule.overCapacityWarning ? (
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                )}
              </span>

              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold text-ink">
                    تحديث الجدول الذكي التلقائي
                  </h2>
                  {lastReschedule.shiftedTasksCount > 0 ? (
                    <span className="studio-badge bg-surface text-ink border-border-strong tabular-nums">
                      تم ترحيل {lastReschedule.shiftedTasksCount} مهمة
                    </span>
                  ) : null}
                  {lastReschedule.compressionMode ? (
                    <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums">
                      وضع الضغط الطارئ (تقليص {lastReschedule.trimmedTasksCount})
                    </span>
                  ) : null}
                </div>

                <p className="text-xs sm:text-sm font-semibold text-ink leading-relaxed">
                  {lastReschedule.summaryAr}
                </p>

                {lastReschedule.detailsAr.length > 0 ? (
                  <div className="space-y-1 pt-1">
                    <ul className="list-disc ps-5 space-y-0.5 text-xs text-ink-muted">
                      {(showAllRescheduleDetails
                        ? lastReschedule.detailsAr
                        : lastReschedule.detailsAr.slice(0, 4)
                      ).map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                    {lastReschedule.detailsAr.length > 4 ? (
                      <button
                        type="button"
                        onClick={() => setShowAllRescheduleDetails((prev) => !prev)}
                        className="text-xs font-bold text-primary hover:underline"
                      >
                        {showAllRescheduleDetails
                          ? 'إخفاء التفاصيل الإضافية'
                          : `عرض جميع التفاصيل (${lastReschedule.detailsAr.length})`}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              onClick={onDismissBanner}
              aria-label="إغلاق إشعار إعادة الجدولة"
              className="studio-btn studio-btn-ghost p-1.5 shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : null}

      {/* Rationale Card: Why Optimal Recommended Track + Quick Access to User's 3 Planned Sources */}
      <section className="studio-card p-4 sm:p-5 space-y-3 bg-surface">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-tint text-primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-sm sm:text-base font-extrabold text-ink">
                {RECOMMENDED_PLAN_RATIONALE.headlineAr}
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                {RECOMMENDED_PLAN_RATIONALE.summaryAr}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={showRationale}
            onClick={() => setShowRationale((prev) => !prev)}
            className="studio-btn text-xs py-1.5 px-3 shrink-0"
          >
            <span>{showRationale ? 'إخفاء المقارنة' : 'لماذا هذه الخطة؟'}</span>
            {showRationale ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {showRationale ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-border-hairline">
            {RECOMMENDED_PLAN_RATIONALE.pointsAr.map((pt, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border-hairline bg-surface-muted/60 p-3 space-y-1"
              >
                <h3 className="text-xs sm:text-sm font-bold text-primary">{pt.titleAr}</h3>
                <p className="text-xs text-ink-muted leading-relaxed">{pt.detailAr}</p>
              </div>
            ))}
          </div>
        ) : null}

        {/* Quick 1-click access to Hossam's 3 Planned Sources, AI Tutor & Track Limit Controls */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-hairline">
          <span className="text-xs font-bold text-ink-muted flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>مصادر حسام الأساسية في الخطة (معاينة سريعة):</span>
          </span>

          <button
            type="button"
            onClick={() => onQuickOpenResource('res-ahmad-yaghi-100h')}
            className="studio-btn text-xs py-1 px-2.5"
          >
            <span>أحمد ياغي ١٠٠ ساعة (مقاطع)</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickOpenResource('res-murad-highyield')}
            className="studio-btn text-xs py-1 px-2.5"
          >
            <span>مراد المستوى ٢ (من ح ٣)</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickOpenResource('res-zamerican-conversation')}
            className="studio-btn text-xs py-1 px-2.5"
          >
            <span>محادثة <bdi dir="ltr">ZAmericanEnglish</bdi></span>
          </button>

          {onOpenAiTutor ? (
            <button
              type="button"
              onClick={() => onOpenAiTutor(undefined)}
              className="studio-btn studio-btn-primary text-xs py-1 px-2.5"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>محادثة المعلم الذكي <bdi dir="ltr">AI</bdi></span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => onOpenSetup('tracks')}
            className="studio-btn studio-btn-ghost text-xs py-1 px-2.5 text-primary"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ضبط حدود الحلقات والمصادر</span>
          </button>
        </div>
      </section>

      {/* Adaptive Dynamic Plan Strip */}
      <section
        aria-label="خطة متغيرة حسب أدائك وتقدمك"
        className="studio-card p-4 sm:p-5 border-primary-border/70 bg-surface space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-tint text-primary">
              <Target className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-ink">
                  خطة متغيرة حسب أدائك وتقدمك
                </h2>
                <span
                  className={`studio-badge text-[11px] ${
                    liveAdaptive.weakAreasAr.length > 0
                      ? 'bg-warning-tint text-warning-hover border-warning-border'
                      : 'bg-success-tint text-success border-success-border'
                  }`}
                >
                  {liveAdaptive.weakAreasAr.length > 0
                    ? `${liveAdaptive.weakAreasAr.length} نقاط تقوية`
                    : 'أداء متوازن'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                {liveAdaptive.summaryAr}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onAdaptScheduleToProgress ? (
              <button
                type="button"
                onClick={() => {
                  const res = onAdaptScheduleToProgress();
                  setAdaptiveFeedbackAr(
                    res.remedialTasksAdded > 0
                      ? `تمت إضافة ${res.remedialTasksAdded} مهام تقوية ذكية إلى أيامك النشطة.`
                      : res.summaryAr,
                  );
                }}
                className="studio-btn text-xs sm:text-sm py-2 px-3.5"
              >
                <RefreshCw className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>حدّث خطتي حسب مستواي الآن 🔄</span>
              </button>
            ) : null}

            {onThinkAndModifyPlan ? (
              <button
                type="button"
                disabled={isBrainThinking}
                data-loading={isBrainThinking ? 'true' : undefined}
                onClick={async () => {
                  if (isBrainThinking) return;
                  setIsBrainThinking(true);
                  try {
                    const decision = await onThinkAndModifyPlan();
                    setAdaptiveFeedbackAr(
                      `العقل المفكر AI: ${decision.headlineAr} — ${decision.reasoningAr}`,
                    );
                  } finally {
                    setIsBrainThinking(false);
                  }
                }}
                className="studio-btn studio-btn-primary text-xs sm:text-sm py-2 px-3.5"
              >
                {isBrainThinking ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Brain className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {isBrainThinking
                    ? 'العقل المفكر يحلّل...'
                    : 'العقل المفكر AI 🧠 — عدّل خطتي بذكاء'}
                </span>
              </button>
            ) : null}
          </div>
        </div>

        {effectiveAiBrainDecision ? (
          <div className="rounded-xl border border-primary-border bg-primary-tint/25 p-3 text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-primary">
                🧠 {effectiveAiBrainDecision.headlineAr} ({effectiveAiBrainDecision.focusDomainAr})
              </span>
              {effectiveAiBrainDecision.model ? (
                <span className="studio-badge bg-surface text-ink-muted border-border-hairline text-[10px]">
                  <bdi dir="ltr">
                    {effectiveAiBrainDecision.providerId ?? 'ai'} ·{' '}
                    {effectiveAiBrainDecision.model}
                  </bdi>
                </span>
              ) : null}
            </div>
            <p className="text-ink leading-relaxed">{effectiveAiBrainDecision.reasoningAr}</p>
          </div>
        ) : null}

        {liveAdaptive.weakAreasAr.length > 0 ? (
          <div className="space-y-1.5 pt-2 border-t border-border-hairline">
            <ul className="space-y-1 text-xs text-ink">
              {(showAllWeakAreas
                ? liveAdaptive.weakAreasAr
                : liveAdaptive.weakAreasAr.slice(0, 2)
              ).map((area, idx) => (
                <li
                  key={idx}
                  className="rounded-lg bg-warning-tint/35 border border-warning-border/60 px-3 py-1.5"
                >
                  • {area}
                </li>
              ))}
            </ul>
            {liveAdaptive.weakAreasAr.length > 2 ? (
              <button
                type="button"
                onClick={() => setShowAllWeakAreas((prev) => !prev)}
                className="studio-btn studio-btn-ghost py-1 px-2 text-xs text-primary"
              >
                {showAllWeakAreas
                  ? 'إخفاء التفاصيل الإضافية'
                  : `عرض جميع نقاط التقوية (${liveAdaptive.weakAreasAr.length})`}
              </button>
            ) : null}
          </div>
        ) : null}

        {adaptiveFeedbackAr || effectiveLastAdaptive ? (
          <p className="text-[11px] font-semibold text-primary">
            {adaptiveFeedbackAr ??
              `آخر تحديث تكيفي: ${effectiveLastAdaptive?.summaryAr ?? ''}`}
          </p>
        ) : null}
      </section>

      {/* Filter Strip & Quick Day Jump */}
      <div className="studio-card p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="تصفية المهام">
          {(
            [
              { id: 'all', label: `كل الخطة (${filterCounts.total})` },
              { id: 'remaining', label: `المتبقي (${filterCounts.remaining})` },
              { id: 'delayed', label: `متأخر / مؤجل (${filterCounts.delayed})` },
              { id: 'completed', label: `مكتمل (${filterCounts.completed})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`studio-btn text-xs py-1.5 px-3 tabular-nums ${
                filter === f.id ? 'is-selected' : ''
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-border-hairline">
          <span className="text-xs font-bold text-ink-muted me-1">انتقال سريع للأيام:</span>
          {daySummaries.map((day) => (
            <button
              key={day.date}
              type="button"
              onClick={() => scrollToDay(day.dayIndex)}
              className={`studio-btn text-[11px] py-1 px-2 tabular-nums ${
                day.isToday ? 'studio-btn-primary' : ''
              }`}
            >
              ي<bdi dir="ltr">{day.dayIndex}</bdi>
            </button>
          ))}
        </div>
      </div>

      {/* Day-by-Day Cards */}
      {visibleDays.length === 0 ? (
        <div className="studio-card p-8 text-center space-y-3">
          <CheckCircle2 className="h-10 w-10 text-primary mx-auto" aria-hidden="true" />
          <h3 className="text-base font-extrabold text-ink">
            لا توجد مهام مطابقة للتصفية الحالية
          </h3>
          <p className="text-sm text-ink-muted">
            {filter === 'delayed'
              ? 'ممتاز! جدولك خالٍ من أي مهام متأخرة أو مؤجلة حالياً.'
              : 'جرّب عرض جميع الأيام للاطلاع على خطتك الكاملة.'}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="studio-btn studio-btn-primary text-sm"
          >
            عرض كامل الخطة
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {weekGroups.map(([weekNum, weekDays]) => {
            const isWeekExpanded =
              filter !== 'all' ||
              daySummaries.length <= 7 ||
              expandedWeeks.includes(weekNum);
            const weekDoneTasks = weekDays.reduce(
              (acc, d) =>
                acc + d.tasks.filter((t) => t.status === 'completed').length,
              0,
            );
            const weekTotalTasks = weekDays.reduce(
              (acc, d) => acc + d.tasks.length,
              0,
            );

            return (
              <section key={weekNum} className="space-y-3">
                <button
                  type="button"
                  aria-expanded={isWeekExpanded}
                  onClick={() => toggleWeek(weekNum)}
                  className="studio-card w-full p-4 flex flex-wrap items-center justify-between gap-3 text-start hover:border-primary transition-colors"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="studio-badge bg-primary text-primary-foreground tabular-nums">
                        الأسبوع <bdi dir="ltr">{weekNum}</bdi>
                      </span>
                      <span className="text-xs text-ink-muted tabular-nums">
                        (<bdi dir="ltr">{weekDays.length}</bdi> أيام · منجز{' '}
                        <bdi dir="ltr">
                          {weekDoneTasks} / {weekTotalTasks}
                        </bdi>{' '}
                        مهمة)
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-ink">
                      {weekMeta[weekNum] ?? `الأسبوع ${weekNum}`}
                    </h3>
                  </div>

                  <span className="studio-btn py-1.5 px-3 text-xs shrink-0">
                    {isWeekExpanded ? (
                      <>
                        <span>طي الأسبوع</span>
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        <span>فتح أيام الأسبوع</span>
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </span>
                </button>

                {isWeekExpanded ? (
                  <div className="space-y-5">
                    {weekDays.map((day) => {
                      const theme = DAY_THEMES.find((d) => d.dayIndex === day.dayIndex);
                      const dayProgressPct =
                        day.totalMinutes > 0
                          ? Math.min(100, Math.round((day.completedMinutes / day.totalMinutes) * 100))
                          : 0;
                      const dayCompleted =
                        day.tasks.length > 0 && day.tasks.every((t) => t.status === 'completed');
                      const hasIncomplete = day.tasks.some((t) => t.status !== 'completed');

                      return (
              <article
                key={day.date}
                id={`schedule-day-${day.dayIndex}`}
                data-state={
                  day.hasDelayed ? 'delayed' : dayCompleted ? 'completed' : undefined
                }
                className={`studio-card p-4 sm:p-5 space-y-4 ${
                  day.hasDelayed
                    ? 'is-delayed'
                    : dayCompleted
                      ? 'is-completed'
                      : day.isToday
                        ? 'is-selected'
                        : ''
                }`}
              >
                {/* Day Header */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between border-b border-border-hairline pb-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="studio-badge bg-primary text-primary-foreground tabular-nums">
                        اليوم {day.dayIndex}
                      </span>
                      <span className="text-sm sm:text-base font-extrabold text-ink">
                        {formatArabicDate(day.date)}
                      </span>
                      <bdi dir="ltr" className="text-xs font-semibold text-ink-subtle tabular-nums">
                        {day.date}
                      </bdi>
                      {day.isToday ? (
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                          اليوم النشط
                        </span>
                      ) : null}
                      {day.hasDelayed ? (
                        <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border">
                          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>يحتوي مهام متأخرة / مؤجلة</span>
                        </span>
                      ) : null}
                      {dayCompleted ? (
                        <span className="studio-badge bg-success-tint text-success border-success-border">
                          مكتمل ١٠٠٪
                        </span>
                      ) : null}
                      {theme ? (
                        <span className="studio-badge bg-surface-muted text-ink border-border-hairline">
                          {theme.focusBadgeAr}
                        </span>
                      ) : null}
                    </div>

                    {theme ? (
                      <>
                        <h3 className="text-base sm:text-lg font-extrabold text-ink leading-snug">
                          {theme.titleAr}
                        </h3>
                        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                          {theme.goalAr}
                        </p>
                      </>
                    ) : null}
                  </div>

                  {/* Day Progress & Day-level Delay Button */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2.5 shrink-0">
                    <div className="w-full sm:w-48 space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-ink-muted tabular-nums">
                        <span>العبء المنجز</span>
                        <span>
                          <bdi dir="ltr">
                            {day.completedMinutes} / {day.totalMinutes}
                          </bdi>{' '}
                          د (<bdi dir="ltr">{dayProgressPct}%</bdi>)
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={dayProgressPct}
                        aria-label={`تقدم اليوم ${day.dayIndex}`}
                        className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
                      >
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-300"
                          style={{ width: `${dayProgressPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {onOpenInteractiveLesson ? (() => {
                        const dayLesson = getLessonForDay(day.dayIndex);
                        const unlocked = isLessonUnlocked(
                          lockCheckState,
                          dayLesson.orderIndex,
                        );
                        const aiVerified = Boolean(
                          effectiveVerifiedMap[dayLesson.id]?.passed,
                        );
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              if (!unlocked) {
                                setLockedNotice({
                                  lesson: dayLesson,
                                  requiredStep: Math.max(1, dayLesson.orderIndex - 1),
                                });
                                return;
                              }
                              setLockedNotice(null);
                              onOpenInteractiveLesson(dayLesson);
                            }}
                            className={`studio-btn text-xs py-1.5 px-3 ${
                              !unlocked
                                ? 'bg-surface-muted text-ink-muted border-border-strong'
                                : 'studio-btn-primary'
                            }`}
                          >
                            {!unlocked ? (
                              <Lock className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
                            ) : aiVerified ? (
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>
                              {!unlocked
                                ? `خطوة ${dayLesson.orderIndex} مقفلة (${dayLesson.cefrLevel})`
                                : aiVerified
                                  ? `مراجعة الخطوة ${dayLesson.orderIndex} (${dayLesson.cefrLevel})`
                                  : `ابدأ الخطوة ${dayLesson.orderIndex} (${dayLesson.cefrLevel})`}
                            </span>
                          </button>
                        );
                      })() : null}
                      <button
                        type="button"
                        disabled={!hasIncomplete}
                        onClick={() => onDelayDay(day)}
                        className="studio-btn studio-btn-warning text-xs py-1.5 px-3"
                      >
                        <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تأخرت في هذا اليوم — أجّل المتبقي</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 4 Time Blocks Grid: morning1, morning2, evening1, evening2 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                  {SLOT_ORDER.map((slot: TimeSlot) => {
                    const slotMeta = SLOT_METADATA[slot];
                    const slotTasks = day.tasks.filter(
                      (t) => t.slot === slot && matchesFilter(t, day),
                    );
                    const slotTotalMinutes = slotTasks.reduce(
                      (sum, t) => sum + t.estMinutes,
                      0,
                    );

                    return (
                      <section
                        key={slot}
                        aria-label={`${slotMeta.labelAr} — ${day.date}`}
                        className="rounded-xl border border-border-hairline bg-canvas/70 p-3.5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-2">
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-extrabold text-primary">
                                {slotMeta.labelAr}
                              </span>
                              <span className="text-[11px] font-semibold text-ink-subtle">
                                {slotMeta.timeWindowAr}
                              </span>
                            </div>
                            <p className="text-[11px] text-ink-muted">{slotMeta.subtitleAr}</p>
                          </div>

                          <span className="studio-badge bg-surface text-ink border-border-hairline tabular-nums shrink-0">
                            <Clock className="h-3 w-3 text-primary" aria-hidden="true" />
                            <span>{slotTotalMinutes} د</span>
                          </span>
                        </div>

                        {slotTasks.length === 0 ? (
                          <div className="rounded-lg border border-dashed border-border-strong bg-surface/50 px-3 py-4 text-center text-xs text-ink-subtle">
                            فترة مرنة متاحة للراحة أو المراجعة الحرة
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {slotTasks.map((task) => {
                              const resource = task.resourceId
                                ? getResourceById(task.resourceId, resources)
                                : undefined;
                              const quiz = task.quizId ? getQuizById(task.quizId) : undefined;
                              const quizProg = task.quizId
                                ? state.quizProgress[task.quizId]
                                : undefined;
                              const isOverdue = day.isPast && task.status !== 'completed';
                              const effectiveBadge = isOverdue
                                ? STATUS_BADGE_MAP.delayed
                                : STATUS_BADGE_MAP[task.status];
                              const priorityBadge = PRIORITY_BADGE_MAP[task.priority];
                              const KindIcon = getKindIcon(task.kind);

                              const sliceEpisodes =
                                task.kind === 'playlist_slice' && resource
                                  ? getSelectedEpisodes(resource, task.episodeRange)
                                  : [];

                              return (
                                <div
                                  key={task.id}
                                  data-state={
                                    isOverdue || task.status === 'delayed'
                                      ? 'delayed'
                                      : task.status === 'completed'
                                        ? 'completed'
                                        : undefined
                                  }
                                  className={`studio-card p-3.5 space-y-2.5 ${
                                    isOverdue || task.status === 'delayed'
                                      ? 'is-delayed'
                                      : task.status === 'completed'
                                        ? 'is-completed'
                                        : ''
                                  }`}
                                >
                                  {/* Top Badges */}
                                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span
                                        className={`studio-badge border ${effectiveBadge.className}`}
                                      >
                                        {isOverdue ? 'متأخر / يحتاج ترحيل' : effectiveBadge.labelAr}
                                      </span>
                                      <span
                                        className={`studio-badge border ${priorityBadge.className}`}
                                      >
                                        {priorityBadge.labelAr}
                                      </span>
                                      <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline">
                                        <KindIcon className="h-3 w-3" aria-hidden="true" />
                                        <span>{getKindLabelAr(task.kind)}</span>
                                      </span>
                                      {task.id.startsWith('task-ai-') ? (
                                        <span className="studio-badge bg-primary text-primary-foreground border-primary">
                                          العقل المفكر AI 🧠
                                        </span>
                                      ) : task.id.startsWith('task-adaptive-') ? (
                                        <span className="studio-badge bg-primary text-primary-foreground border-primary">
                                          تقوية ذكية تلقائية
                                        </span>
                                      ) : null}
                                    </div>

                                    <span className="text-xs font-bold text-ink-muted tabular-nums">
                                      {task.estMinutes} دقيقة
                                    </span>
                                  </div>

                                  {/* Task Title & Description */}
                                  <div className="space-y-1">
                                    <h4 className="text-sm font-extrabold text-ink leading-snug">
                                      {task.titleAr}
                                    </h4>
                                    {task.titleEn ? (
                                      <p className="text-xs text-ink-subtle font-latin">
                                        <bdi dir="ltr">{task.titleEn}</bdi>
                                      </p>
                                    ) : null}
                                    <p className="text-xs text-ink-muted leading-relaxed">
                                      {task.descriptionAr}
                                    </p>
                                  </div>

                                  {/* Resource / Slice / Video Segment / Quiz Details */}
                                  {task.kind === 'playlist_slice' && resource ? (
                                    <div className="rounded-lg bg-surface-muted/75 border border-border-hairline p-2.5 space-y-1.5 text-xs">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-bold text-ink">
                                          حد الحلقات:{' '}
                                          {task.episodeRange?.selectedEpisodes?.length ? (
                                            <span className="text-primary tabular-nums">
                                              حلقات منتقاة (
                                              {task.episodeRange.selectedEpisodes.join('، ')})
                                            </span>
                                          ) : (
                                            <span className="text-primary tabular-nums">
                                              من الحلقة {task.episodeRange?.startEpisode ?? 1} إلى{' '}
                                              {task.episodeRange?.endEpisode ?? sliceEpisodes.length}
                                            </span>
                                          )}
                                        </span>
                                        <span className="font-bold text-primary tabular-nums">
                                          {task.completedEpisodes.length} / {sliceEpisodes.length}{' '}
                                          تمت
                                        </span>
                                      </div>

                                      {sliceEpisodes.length > 0 ? (
                                        <ul className="space-y-0.5 text-[11px] text-ink-muted">
                                          {sliceEpisodes.slice(0, 3).map((ep) => {
                                            const watched = task.completedEpisodes.includes(
                                              ep.index,
                                            );
                                            return (
                                              <li
                                                key={ep.index}
                                                className="flex items-center justify-between gap-2"
                                              >
                                                <span className="truncate">
                                                  {watched ? '✓ ' : '• '}ح{ep.index}:{' '}
                                                  {ep.titleAr ?? ep.title}
                                                </span>
                                                <span className="shrink-0 tabular-nums">
                                                  {ep.estMinutes} د
                                                </span>
                                              </li>
                                            );
                                          })}
                                          {sliceEpisodes.length > 3 ? (
                                            <li className="text-primary font-semibold">
                                              + {sliceEpisodes.length - 3} حلقات أخرى داخل الاستوديو
                                            </li>
                                          ) : null}
                                        </ul>
                                      ) : null}
                                    </div>
                                  ) : null}

                                  {task.kind === 'video' && resource ? (
                                    <div className="rounded-lg bg-surface-muted/75 border border-border-hairline px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                                      <span className="font-semibold text-ink-muted">
                                        القناة: <strong className="text-ink">{resource.channel}</strong>
                                      </span>
                                      {task.videoSegment ? (
                                        <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums">
                                          <bdi dir="ltr">
                                            {formatSecondsHMS(task.videoSegment.startSec)} –{' '}
                                            {formatSecondsHMS(task.videoSegment.endSec)}
                                          </bdi>
                                        </span>
                                      ) : resource.videoId ? (
                                        <bdi
                                          dir="ltr"
                                          className="text-[11px] font-semibold text-ink-subtle"
                                        >
                                          ID: {resource.videoId}
                                        </bdi>
                                      ) : null}
                                    </div>
                                  ) : null}

                                  {quiz ? (
                                    <div className="rounded-lg bg-surface-muted/75 border border-border-hairline px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                                      <span className="text-ink-muted font-semibold">
                                        اختبار مرتبط: <strong className="text-ink">{quiz.questions.length} أسئلة</strong>
                                      </span>
                                      {quizProg && quizProg.attemptsCount > 0 ? (
                                        <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums">
                                          <Award className="h-3 w-3" aria-hidden="true" />
                                          <span>أفضل نتيجة: {quizProg.bestScorePct}%</span>
                                        </span>
                                      ) : (
                                        <span className="text-[11px] text-ink-subtle">
                                          لم يُختبر بعد
                                        </span>
                                      )}
                                    </div>
                                  ) : null}

                                  {task.originalScheduledDate &&
                                  task.originalScheduledDate !== task.scheduledDate ? (
                                    <p className="text-[11px] font-semibold text-warning-hover">
                                      مُرحّل من {formatArabicDate(task.originalScheduledDate)} (عدد
                                      التأجيلات: {task.delayCount ?? 1})
                                    </p>
                                  ) : null}

                                  {task.notesAr ? (
                                    <p className="text-[11px] text-warning-hover bg-warning-tint/60 rounded-lg px-2.5 py-1.5">
                                      {task.notesAr}
                                    </p>
                                  ) : null}

                                  {/* 1-Click Action Buttons */}
                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      aria-pressed={task.status === 'completed'}
                                      onClick={() => onToggleTaskStatus(task.id)}
                                      className={`studio-btn text-xs py-1.5 px-2.5 ${
                                        task.status === 'completed' ? 'is-selected' : ''
                                      }`}
                                    >
                                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>
                                        {task.status === 'completed' ? 'مكتملة' : 'تحديد كمكتمل'}
                                      </span>
                                    </button>

                                    {task.resourceId ? (
                                      <button
                                        type="button"
                                        onClick={() => onOpenVideoTask(task)}
                                        className="studio-btn studio-btn-primary text-xs py-1.5 px-3"
                                      >
                                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>ابدأ المشاهدة</span>
                                      </button>
                                    ) : null}

                                    {task.quizId ? (
                                      <button
                                        type="button"
                                        onClick={() => onOpenQuizTask(task.quizId!, task)}
                                        className={`studio-btn text-xs py-1.5 px-3 ${
                                          task.kind === 'quiz' ? 'studio-btn-primary' : ''
                                        }`}
                                      >
                                        <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>ابدأ الاختبار</span>
                                      </button>
                                    ) : null}

                                    {task.status !== 'completed' ? (
                                      <button
                                        type="button"
                                        onClick={() => onDelayTask(task.id)}
                                        className="studio-btn studio-btn-warning text-xs py-1.5 px-2.5"
                                      >
                                        <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>تأخرت في هذه الجلسة</span>
                                      </button>
                                    ) : null}

                                    {/* AI Tutor shortcut */}
                                    {onOpenAiTutor ? (
                                      <button
                                        type="button"
                                        onClick={() => onOpenAiTutor(task)}
                                        className="studio-btn studio-btn-ghost text-xs py-1.5 px-2.5 text-primary"
                                      >
                                        <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>تدرب مع المعلم <bdi dir="ltr">AI</bdi></span>
                                      </button>
                                    ) : null}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              </article>
            );
                    })}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      )}

      {/* Mastery-First Path Completion Card */}
      <section className="studio-card p-5 border-primary-border bg-primary-tint/50 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Award className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-ink">
                نهاية المسار بالإتقان والإنجاز · <bdi dir="ltr">A0 → B1</bdi>
              </h3>
              <p className="text-xs text-ink-muted tabular-nums">
                {isMasteryMode ? (
                  <>
                    تدرّج مبني على إتقان الخطوات (<bdi dir="ltr">{effectiveReport.verifiedStepsCount}/12</bdi>) ونسبة النجاح{' '}
                    <bdi dir="ltr">{effectiveReport.overallSuccessRatePct}%</bdi> بدون عد تنازلي
                  </>
                ) : (
                  <>
                    تقدير اختياري: {formatArabicDate(state.settings.targetDate ?? state.settings.interviewDate ?? '2026-12-26')} ·{' '}
                    <bdi dir="ltr">{state.settings.targetDate ?? state.settings.interviewDate ?? '2026-12-26'}</bdi>
                  </>
                )}
              </p>
            </div>
          </div>
          <span className="studio-badge bg-primary text-primary-foreground tabular-nums">
            المستوى: <bdi dir="ltr">{effectiveReport.currentCefrLevel}</bdi> ·{' '}
            <bdi dir="ltr">{effectiveReport.overallSuccessRatePct}%</bdi>
          </span>
        </div>
        <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
          أنت تسير في الطريق الصحيح يا حسام! التقدّم يُقاس بإتقانك الفعلي للنطق والقواعد
          واجتياز تقييمات المعلم الذكي{' '}
          <bdi dir="ltr" className="font-semibold text-ink">
            AI
          </bdi>{' '}
          خطوة بخطوة. استمر، الثبات هو المفتاح!
        </p>
      </section>
    </div>
  );
}

export default ScheduleTimeline;
