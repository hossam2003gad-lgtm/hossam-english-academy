import { useMemo, useState, type CSSProperties } from 'react';
import {
  AnimatedProgressBar,
  BeginnerGuideBox,
  CountUpNumber,
} from '@/components/MotionPrimitives';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Bot,
  Brain,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Film,
  Flame,
  GraduationCap,
  Headphones,
  Keyboard,
  ListChecks,
  Loader2,
  Lock,
  MessageSquare,
  PenTool,
  Play,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Unlock,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import type {
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiLessonVerification,
  AppState,
  AudioSettings,
  AudioSpeed,
  CefrLevel,
  DailySkillTrack,
  InteractiveLesson,
  LearnerProgressReport,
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
  getLessonById,
  getLessonByOrderIndex,
  getLessonForDay,
} from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import { TYPING_LESSONS } from '@/data/typingLessons';
import {
  NEURAL_FEMALE_VOICES,
  getSelectedVoiceLabelAr,
  playFeedbackTone,
  resolveNeuralFemaleVoice,
  speakEnglish,
} from '@/utils/audio';
import {
  analyzeWeakSpots,
  classifyTaskSkillTrack,
  formatArabicDate,
  getArabicDayName,
  getDaySummaries,
  getLearnerProgressReport,
  getScheduleMetrics,
  isLessonUnlocked,
} from '@/utils/scheduler';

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
  onOpenLessonModal: (lesson: InteractiveLesson) => void;
  onOpenTaskInStudio: (resourceId: string, task: StudyTask) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenAiWithContext: (context: StudyTask | VideoResource | null) => void;
  onOpenPronunciationLab: () => void;
  onOpenWorkHub?: () => void;
  onOpenTypingLab?: () => void;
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

const SKILL_TRACK_BADGE: Record<
  DailySkillTrack,
  { labelAr: string; badgeClass: string }
> = {
  grammar: {
    labelAr: '📖 قواعد',
    badgeClass: 'bg-primary-tint text-primary border-primary-border',
  },
  expression: {
    labelAr: '💬 تعبير ومفردات',
    badgeClass: 'bg-warning-tint text-warning-hover border-warning-border',
  },
  conversation: {
    labelAr: '🎙️ محادثة ونطق',
    badgeClass: 'bg-success-tint text-success border-success-border',
  },
  writing: {
    labelAr: '✍️ كتابة وكيبورد',
    badgeClass: 'bg-slate-tint text-slate-accent border-border-strong',
  },
};

export function TodayWorkspace({
  state,
  aiVerifiedLessons,
  strictStepLock,
  progressReport,
  adaptiveAnalysis,
  lastAdaptiveUpdate,
  lastAiBrainDecision,
  onAdaptScheduleToProgress,
  onThinkAndModifyPlan,
  onToggleStrictStepLock,
  onOpenLessonModal,
  onOpenTaskInStudio,
  onOpenQuiz,
  onOpenAiWithContext,
  onOpenPronunciationLab,
  onOpenWorkHub,
  onOpenTypingLab,
  onOpenTimeline,
  onToggleTaskStatus,
  onDelayTask,
  onApplyPacePreset,
  onUpdateAudioSettings,
}: TodayWorkspaceProps) {
  const userName = state.settings.userName || 'حسام';
  const isMasteryMode = state.settings.masteryMode !== false;
  const audio: AudioSettings = state.settings.audio ?? {
    accent: 'en-US',
    rate: 0.95,
    soundEffects: true,
    voicePreference: 'female',
  };
  const voicePreference = audio.voicePreference ?? 'female';
  const activePace = state.settings.pacePreset ?? 'balanced';

  const [lockedToastAr, setLockedToastAr] = useState<string | null>(null);
  const [adaptiveAppliedNote, setAdaptiveAppliedNote] = useState<string | null>(null);
  const [showAllWeakAreas, setShowAllWeakAreas] = useState(false);
  const [brainRequestInput, setBrainRequestInput] = useState('');
  const [isBrainThinking, setIsBrainThinking] = useState(false);
  const [brainActionErrorAr, setBrainActionErrorAr] = useState<string | null>(null);
  const [taskTrackFilter, setTaskTrackFilter] = useState<
    'all' | DailySkillTrack
  >('all');
  const [showVoiceAndPaceTools, setShowVoiceAndPaceTools] = useState(false);
  const [pathStageFilter, setPathStageFilter] = useState<
    'active_stage' | 'all' | CefrLevel
  >('active_stage');

  const effectiveState = useMemo<AppState>(
    () => ({
      ...state,
      aiVerifiedLessons: aiVerifiedLessons ?? state.aiVerifiedLessons ?? {},
      strictStepLock: strictStepLock ?? state.strictStepLock ?? true,
    }),
    [state, aiVerifiedLessons, strictStepLock],
  );

  const isStrictLock = effectiveState.strictStepLock ?? true;
  const verifiedMap = effectiveState.aiVerifiedLessons ?? {};

  const report = useMemo(
    () => progressReport ?? getLearnerProgressReport(effectiveState),
    [progressReport, effectiveState],
  );
  const liveAdaptive = useMemo(
    () => adaptiveAnalysis ?? analyzeWeakSpots(effectiveState),
    [adaptiveAnalysis, effectiveState],
  );
  const effectiveLastAdaptive =
    lastAdaptiveUpdate ?? effectiveState.lastAdaptiveUpdate;
  const effectiveAiBrainDecision =
    lastAiBrainDecision ?? effectiveState.lastAiBrainDecision;

  const daySummaries = useMemo(() => getDaySummaries(state), [state]);
  const metrics = useMemo(() => getScheduleMetrics(state), [state]);
  const allVocab = useMemo(() => getAllVocabCards(), []);

  const orderedLessons = useMemo(
    () => [...INTERACTIVE_LESSONS].sort((a, b) => a.orderIndex - b.orderIndex),
    [],
  );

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

  const activeUnlockedLesson = useMemo(() => {
    return (
      getLessonByOrderIndex(report.unlockedStepNumber) ??
      getLessonForDay(activeDayNumber)
    );
  }, [report.unlockedStepNumber, activeDayNumber]);

  const focusedPathStage: CefrLevel | 'all' =
    pathStageFilter === 'active_stage'
      ? activeUnlockedLesson.cefrLevel
      : pathStageFilter;

  const lessonsByStage = useMemo(() => {
    const stages: CefrLevel[] = ['A0', 'A1', 'A2', 'B1'];
    return stages.map((level) => ({
      level,
      items: orderedLessons.filter((l) => l.cefrLevel === level),
    }));
  }, [orderedLessons]);

  const completedLessonsSet = useMemo(
    () => new Set(state.completedLessonIds ?? []),
    [state.completedLessonIds],
  );
  const masteredVocabSet = useMemo(
    () => new Set(state.masteredVocabIds ?? []),
    [state.masteredVocabIds],
  );

  const isCurrentStepDone = Boolean(verifiedMap[activeUnlockedLesson.id]?.passed);
  const unmasteredVocabCount = allVocab.filter(
    (v) => !masteredVocabSet.has(v.id),
  ).length;
  const nextVocabToReview =
    allVocab.find((v) => !masteredVocabSet.has(v.id)) ?? allVocab[0];

  const todayTasks = activeDay?.tasks ?? [];
  const todayCompletedCount = todayTasks.filter(
    (t) => t.status === 'completed',
  ).length;

  const todayQuizId =
    activeUnlockedLesson.linkedQuizId || dayTheme.quizId || QUIZZES[0]?.id;
  const linkedResource = activeUnlockedLesson.linkedResourceId
    ? getResourceById(activeUnlockedLesson.linkedResourceId, state.customResources)
    : undefined;

  const selectedVoiceLabelAr = getSelectedVoiceLabelAr(
    audio.accent,
    audio.preferredVoiceName,
    audio.preferredNeuralVoiceId,
  );
  const activeNeuralVoice = resolveNeuralFemaleVoice(
    audio.accent,
    audio.preferredNeuralVoiceId,
  );

  const handleLockedStepClick = (lesson: InteractiveLesson) => {
    const prevLesson = getLessonByOrderIndex(lesson.orderIndex - 1);
    playFeedbackTone('error', audio.soundEffects);
    setLockedToastAr(
      `الخطوة ${lesson.orderIndex} مقفلة حالياً — يجب إتمام والنجاح في الخطوة ${lesson.orderIndex - 1}${prevLesson ? ` (${prevLesson.titleAr})` : ''} باجتياز اختبار الذكاء الاصطناعي بنسبة 70٪ على الأقل أولاً.`,
    );
  };

  const typingPassedCount = useMemo(
    () =>
      TYPING_LESSONS.filter((l) => state.typingProgress?.[l.id]?.passed).length,
    [state.typingProgress],
  );
  const bestTypingWpm = useMemo(() => {
    const vals = Object.values(state.typingProgress ?? {}).map((r) => r.bestWpm);
    return vals.length > 0 ? Math.max(...vals) : 0;
  }, [state.typingProgress]);

  const filteredTodayTasks = useMemo(
    () =>
      taskTrackFilter === 'all'
        ? todayTasks
        : todayTasks.filter((t) => classifyTaskSkillTrack(t) === taskTrackFilter),
    [todayTasks, taskTrackFilter],
  );

  return (
    <div className="space-y-6">
      {/* 1. Personal Hero & Active Step CTA + Quick Beginner Guide */}
      <section className="studio-card p-5 sm:p-6 bg-surface space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`studio-badge tabular-nums ${CEFR_BADGE_STYLES[report.currentCefrLevel]}`}
              >
                <bdi dir="ltr">{report.currentCefrLevel}</bdi>{' '}
                <span>· {CEFR_SHORT_LABELS[report.currentCefrLevel]}</span>
              </span>
              <span className="studio-badge bg-primary text-primary-foreground border-primary tabular-nums">
                الخطوة الحالية{' '}
                <bdi dir="ltr">
                  {report.unlockedStepNumber} / {report.totalStepsCount}
                </bdi>
              </span>
              {activeDay ? (
                <span className="studio-badge bg-surface-muted text-ink border-border-hairline tabular-nums">
                  {getArabicDayName(activeDay.date)} ·{' '}
                  <bdi dir="ltr">{formatArabicDate(activeDay.date)}</bdi>
                </span>
              ) : null}
              <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  <CountUpNumber value={report.xpPoints} /> XP
                </span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-ink leading-snug">
              أهلاً {userName} — مسارك من الصفر (<bdi dir="ltr">A0</bdi>) إلى الطلاقة (<bdi dir="ltr">B1</bdi>)
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              خطوتك المفتوحة الآن: <strong className="text-ink">{activeUnlockedLesson.titleAr}</strong> —{' '}
              {activeUnlockedLesson.goalAr}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLessonModal(activeUnlockedLesson)}
              className="studio-btn studio-btn-primary px-5 py-3 text-sm sm:text-base shadow-sm"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>
                {isCurrentStepDone
                  ? `مراجعة الخطوة ${activeUnlockedLesson.orderIndex} ✓`
                  : `ابدأ الخطوة ${activeUnlockedLesson.orderIndex} الآن`}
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
              {onOpenTypingLab ? (
                <button
                  type="button"
                  onClick={onOpenTypingLab}
                  className="studio-btn py-2 px-3 text-xs"
                >
                  <Keyboard className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>الكتابة السريعة ⌨️</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() =>
                  onOpenAiWithContext(todayTasks[0] ?? linkedResource ?? null)
                }
                className="studio-btn py-2 px-3 text-xs"
              >
                <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>تحدث مع AI</span>
              </button>
            </div>
          </div>
        </div>

        <BeginnerGuideBox
          titleAr="دليل البداية السريعة — كيف تتعلّم كل يوم في ٣ خطوات سهلة؟"
          subtitleAr="ابدأ من الدرس الحالي، قسّم يومك بين ٤ مهارات، ودع العقل المفكر يرتّب خطتك"
          stepsAr={[
            {
              titleAr: '١. افتح خطوتك الحالية (A0 ← B1)',
              descAr:
                'داخل كل درس ٤ مراحل مقفلة بالترتيب: الشرح المبسّط والكلمات ← الفيديو ← النطق والإملاء ← اختبار AI لفتح الدرس التالي.',
            },
            {
              titleAr: '٢. نوّع يومك بين ٤ أقسام تفاعلية',
              descAr:
                'استخدم بطاقات القواعد، التعبير والنسب %، المحادثة بالمايك، وقسم الكتابة السريعة بالكيبورد أدناه.',
            },
            {
              titleAr: '٣. عدّل الخطة بذكاء مع AI',
              descAr:
                'في أي لحظة اضغط زر العقل المفكر AI ليحلّل درجاتك ويرتّب مهامك حسب وقتك ومستواك الفعلي.',
            },
          ]}
        />
      </section>

      {/* 2. خريطة تقدمك ومستواك الآن (CEFR Level & Success Rate Map) */}
      <section
        aria-label="خريطة تقدمك ومستواك الآن"
        className="studio-card p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>خريطة تقدمك ومستواك الآن</span>
            </h3>
            <p className="text-xs text-ink-muted">
              متابعة مستمرة لمستوى CEFR ونسبة النجاح الفعلية في التمارين والـ AI.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenTimeline}
            className="studio-btn studio-btn-ghost py-1.5 px-3 text-xs"
          >
            <span>كل الأسابيع (<bdi dir="ltr">{daySummaries.length}</bdi> يوم)</span>
          </button>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div
            style={{ '--stagger': 0 } as CSSProperties}
            className="rounded-xl border border-primary-border bg-primary-tint/35 p-3.5 space-y-1 studio-card-lift animate-card-enter"
          >
            <p className="text-[11px] font-semibold text-ink-muted">المستوى الحالي</p>
            <p className="text-lg sm:text-xl font-extrabold text-primary tabular-nums">
              <bdi dir="ltr">{report.currentCefrLevel}</bdi>
            </p>
            <p className="text-[11px] font-bold text-ink">
              {report.currentCefrLabelAr}
            </p>
          </div>

          <div
            style={{ '--stagger': 1 } as CSSProperties}
            className="rounded-xl border border-success-border bg-success-tint/35 p-3.5 space-y-1 studio-card-lift animate-card-enter"
          >
            <p className="text-[11px] font-semibold text-ink-muted">
              نسبة نجاحي وتقدمي
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-success tabular-nums">
              <bdi dir="ltr"><CountUpNumber value={report.overallSuccessRatePct} />%</bdi>
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              متوسط AI: <bdi dir="ltr">{report.averageAiVerificationScorePct}%</bdi> · اختبارات:{' '}
              <bdi dir="ltr">{report.averageQuizScorePct}%</bdi>
            </p>
          </div>

          <div
            style={{ '--stagger': 2 } as CSSProperties}
            className="rounded-xl border border-warning-border bg-warning-tint/35 p-3.5 space-y-1 studio-card-lift animate-card-enter"
          >
            <p className="text-[11px] font-semibold text-ink-muted">نقاط الخبرة XP</p>
            <p className="text-lg sm:text-xl font-extrabold text-warning-hover tabular-nums">
              <bdi dir="ltr"><CountUpNumber value={report.xpPoints} /></bdi> XP
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              الكلمات المتقنة: <bdi dir="ltr">{metrics.masteredVocabCount}</bdi>
            </p>
          </div>

          <div
            style={{ '--stagger': 3 } as CSSProperties}
            className="rounded-xl border border-border-hairline bg-surface-muted/60 p-3.5 space-y-1 studio-card-lift animate-card-enter"
          >
            <p className="text-[11px] font-semibold text-ink-muted">
              الخطوات الموثقة وإنجاز الخطة
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums">
              <bdi dir="ltr">
                <CountUpNumber value={report.verifiedStepsCount} /> / {report.totalStepsCount}
              </bdi>
              <span className="text-xs font-bold text-primary ms-2">
                (<bdi dir="ltr"><CountUpNumber value={metrics.completionPct} />%</bdi>)
              </span>
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              {isMasteryMode ? (
                <>
                  المهام:{' '}
                  <bdi dir="ltr">
                    {metrics.completedTasks} / {metrics.totalTasks}
                  </bdi>{' '}
                  · نهاية المسار بالإتقان
                </>
              ) : (
                <>
                  المهام:{' '}
                  <bdi dir="ltr">
                    {metrics.completedTasks} / {metrics.totalTasks}
                  </bdi>{' '}
                  · تقدير:{' '}
                  <bdi dir="ltr">
                    {metrics.daysRemaining ?? metrics.daysUntilInterview}
                  </bdi>{' '}
                  ي
                </>
              )}
            </p>
          </div>
        </div>

        {/* 4 Compact CEFR Level Mastery Bars (A0, A1, A2, B1) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {report.cefrBreakdown.map((stat, idx) => {
            const isStageFocused =
              focusedPathStage === 'all' || focusedPathStage === stat.level;
            return (
              <button
                key={stat.level}
                type="button"
                onClick={() => setPathStageFilter(stat.level)}
                style={{ '--stagger': idx } as CSSProperties}
                className={`rounded-xl border p-3 space-y-2 text-start transition-colors cursor-pointer studio-card-lift animate-card-enter ${
                  isStageFocused
                    ? 'border-primary-border bg-primary-tint/20'
                    : 'border-border-hairline bg-surface-muted/40 hover:border-primary/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`studio-badge text-[10px] py-0.5 px-2 ${CEFR_BADGE_STYLES[stat.level]}`}
                    >
                      <bdi dir="ltr">{stat.level}</bdi>
                    </span>
                    <span className="text-xs font-bold text-ink">
                      {CEFR_SHORT_LABELS[stat.level]}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-primary tabular-nums">
                    <bdi dir="ltr">{stat.completionPct}%</bdi>
                  </span>
                </div>

                <AnimatedProgressBar
                  valuePct={stat.completionPct}
                  label={`تقدم مستوى ${stat.level}`}
                  heightClass="h-2"
                />

                <p className="text-[11px] text-ink-muted tabular-nums">
                  منجز:{' '}
                  <bdi dir="ltr">
                    {stat.completedLessons} / {stat.totalLessons}
                  </bdi>{' '}
                  دروس
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2.2 تقسيم الدروس اليومية إلى ٤ أقسام تفاعلية: قواعد / تعبير / محادثة / كتابة وكيبورد */}
      <section
        aria-label="أقسام الدروس اليومية الأربعة"
        className="studio-card p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>أقسام دروسك اليومية الأربعة (تعلّم متكامل وتفاعلي)</span>
            </h3>
            <p className="text-xs text-ink-muted">
              مقسّمة بوضوح بين القواعد، التعبير، المحادثة، والكتابة + دروس الكتابة السريعة بالكيبورد الإنجليزي.
            </p>
          </div>
          <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px] tabular-nums">
            <bdi dir="ltr">4</bdi> مهارات يومية
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* 1. القواعد */}
          <article
            style={{ '--stagger': 0 } as CSSProperties}
            className="rounded-2xl border border-primary-border bg-primary-tint/20 p-4 flex flex-col justify-between gap-3 studio-card-lift animate-card-enter"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="studio-badge bg-primary text-primary-foreground border-primary text-[10px]">
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>١. قسم القواعد</span>
                </span>
                <span className="text-[11px] font-bold text-primary tabular-nums">
                  خطوة <bdi dir="ltr">{activeUnlockedLesson.orderIndex}</bdi>
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-ink leading-snug">
                {activeUnlockedLesson.ruleTitleAr}
              </h4>
              <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                {activeUnlockedLesson.whyItMattersAr ?? activeUnlockedLesson.goalAr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenLessonModal(activeUnlockedLesson)}
              className="studio-btn studio-btn-primary py-1.5 px-3 text-xs w-full"
            >
              <span>درس القواعد والتدريب</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </article>

          {/* 2. التعبير والمفردات */}
          <article
            style={{ '--stagger': 1 } as CSSProperties}
            className="rounded-2xl border border-warning-border/80 bg-warning-tint/25 p-4 flex flex-col justify-between gap-3 studio-card-lift animate-card-enter"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border text-[10px]">
                  <MessageSquare className="h-3 w-3" aria-hidden="true" />
                  <span>٢. قسم التعبير</span>
                </span>
                <span className="text-[11px] font-bold text-warning-hover tabular-nums">
                  <bdi dir="ltr">{metrics.masteredVocabCount}</bdi> عبارة
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-ink leading-snug">
                المفردات اليومية وقوالب الشغل والنسب <bdi dir="ltr">%</bdi>
              </h4>
              <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                تراكيب طبيعية للمواقف اليومية مع النسب ومصطلحات التداول والذكاء الاصطناعي والبرمجة.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenLessonModal(activeUnlockedLesson)}
                className="studio-btn py-1.5 px-2.5 text-xs flex-1"
              >
                كلمات اليوم
              </button>
              {onOpenWorkHub ? (
                <button
                  type="button"
                  onClick={onOpenWorkHub}
                  className="studio-btn py-1.5 px-2.5 text-xs flex-1"
                >
                  شغلي <bdi dir="ltr">%</bdi>
                </button>
              ) : null}
            </div>
          </article>

          {/* 3. المحادثة والاستماع */}
          <article
            style={{ '--stagger': 2 } as CSSProperties}
            className="rounded-2xl border border-success-border bg-success-tint/25 p-4 flex flex-col justify-between gap-3 studio-card-lift animate-card-enter"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="studio-badge bg-success-tint text-success border-success-border text-[10px]">
                  <Headphones className="h-3 w-3" aria-hidden="true" />
                  <span>٣. قسم المحادثة</span>
                </span>
                <span className="text-[11px] font-bold text-success tabular-nums">
                  <bdi dir="ltr">{report.averagePronunciationScorePct}%</bdi> نطق
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-ink leading-snug">
                التحدث بالمايك وحوار المعلمة الأنثى الحي
              </h4>
              <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                اسمع النطق الطبيعي بصوت Ava وسجّل صوتك لتشخيص الأخطاء مع حوارات AI الذكية.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenPronunciationLab}
                className="studio-btn py-1.5 px-2.5 text-xs flex-1"
              >
                النطق والمايك
              </button>
              <button
                type="button"
                onClick={() => onOpenAiWithContext(todayTasks[0] ?? linkedResource ?? null)}
                className="studio-btn py-1.5 px-2.5 text-xs flex-1"
              >
                حوار AI
              </button>
            </div>
          </article>

          {/* 4. الكتابة والكيبورد السريع */}
          <article
            style={{ '--stagger': 3 } as CSSProperties}
            className="rounded-2xl border border-border-strong bg-slate-tint/60 p-4 flex flex-col justify-between gap-3 studio-card-lift animate-card-enter"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="studio-badge bg-surface text-ink border-border-strong text-[10px]">
                  <PenTool className="h-3 w-3 text-primary" aria-hidden="true" />
                  <span>٤. الكتابة والكيبورد</span>
                </span>
                <span className="text-[11px] font-bold text-primary tabular-nums">
                  {bestTypingWpm > 0 ? (
                    <bdi dir="ltr">{bestTypingWpm} WPM</bdi>
                  ) : (
                    <bdi dir="ltr">{typingPassedCount}/{TYPING_LESSONS.length}</bdi>
                  )}
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-ink leading-snug">
                الكتابة السريعة بالـ 10 أصابع + الإملاء السمعي
              </h4>
              <p className="text-xs text-ink-muted leading-relaxed line-clamp-2">
                دروس كيبورد تفاعلية من صف الارتكاز F &amp; J حتى كتابة النسب وأوامر الكود بدون النظر.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {onOpenTypingLab ? (
                <button
                  type="button"
                  onClick={onOpenTypingLab}
                  className="studio-btn studio-btn-primary py-1.5 px-2.5 text-xs flex-1"
                >
                  <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>الكيبورد السريع</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => onOpenLessonModal(activeUnlockedLesson)}
                className="studio-btn py-1.5 px-2.5 text-xs"
              >
                إملاء الدرس
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 2.5 ماذا عليك اليوم + خطتك المتغيرة حسب أدائك وتقدمك */}
      <section
        aria-label="ماذا عليك اليوم والخطة المتغيرة"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* ماذا عليك اليوم */}
        <div className="studio-card p-5 lg:col-span-5 flex flex-col justify-between gap-4 bg-surface">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                <Target className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <span>ماذا عليك اليوم</span>
              </h3>
              <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px] tabular-nums">
                اليوم <bdi dir="ltr">{activeDayNumber}</bdi>
              </span>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm">
              <li className="rounded-xl border border-primary-border/60 bg-primary-tint/25 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-primary block">
                    ١. خطوتك الأساسية المفتوحة
                  </span>
                  <span className="font-bold text-ink truncate block">
                    خطوة <bdi dir="ltr">{activeUnlockedLesson.orderIndex}</bdi>: {activeUnlockedLesson.titleAr}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenLessonModal(activeUnlockedLesson)}
                  className="studio-btn studio-btn-primary py-1.5 px-3 text-xs shrink-0"
                >
                  {isCurrentStepDone ? 'مراجعة' : 'ابدأ'}
                </button>
              </li>

              <li className="rounded-xl border border-border-hairline bg-surface-muted/40 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-ink-muted block">
                    ٢. مهام اليوم المجدولة
                  </span>
                  <span className="font-bold text-ink tabular-nums">
                    <bdi dir="ltr">{todayCompletedCount} / {todayTasks.length}</bdi> مهام منجزة ·{' '}
                    <bdi dir="ltr">{activeDay?.totalMinutes ?? 0}</bdi> د
                  </span>
                </div>
                <a
                  href="#today-scheduled-tasks"
                  className="studio-btn py-1 px-2.5 text-xs shrink-0"
                >
                  عرض المهام
                </a>
              </li>

              <li className="rounded-xl border border-border-hairline bg-surface-muted/40 p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-ink-muted block">
                    ٣. مفردات ومهارات تحتاج تثبيتاً
                  </span>
                  <span className="font-bold text-ink tabular-nums">
                    <bdi dir="ltr">{unmasteredVocabCount}</bdi> عبارة جاهزة للمراجعة الصوتية
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenPronunciationLab}
                  className="studio-btn py-1 px-2.5 text-xs shrink-0"
                >
                  مختبر الأصوات
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* خطة متغيرة حسب أدائك وتقدمك */}
        <div className="studio-card p-5 lg:col-span-7 flex flex-col justify-between gap-4 border-primary-border/70 bg-surface">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>خطة متغيرة حسب أدائك وتقدمك</span>
                </h3>
                <p className="text-xs text-ink-muted">
                  تراقب درجات النطق، الاختبارات، ومصطلحات العمل لتكييف مهامك تلقائياً دون ازدحام.
                </p>
              </div>
              <span
                className={`studio-badge text-[11px] ${
                  liveAdaptive.weakAreasAr.length > 0
                    ? 'bg-warning-tint text-warning-hover border-warning-border'
                    : 'bg-success-tint text-success border-success-border'
                }`}
              >
                {liveAdaptive.weakAreasAr.length > 0
                  ? `${liveAdaptive.weakAreasAr.length} نقاط للتركيز`
                  : 'مسار متوازن'}
              </span>
            </div>

            <p className="text-xs sm:text-sm font-semibold text-ink leading-relaxed rounded-xl border border-border-hairline bg-surface-muted/45 p-3">
              {liveAdaptive.summaryAr}
            </p>

            {liveAdaptive.weakAreasAr.length > 0 ? (
              <div className="space-y-2">
                <ul className="space-y-1.5 text-xs text-ink-muted">
                  {(showAllWeakAreas
                    ? liveAdaptive.weakAreasAr
                    : liveAdaptive.weakAreasAr.slice(0, 2)
                  ).map((area, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-lg bg-warning-tint/35 border border-warning-border/60 px-3 py-1.5 text-ink"
                    >
                      <span className="font-bold text-warning-hover shrink-0">•</span>
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
                {liveAdaptive.weakAreasAr.length > 2 ? (
                  <button
                    type="button"
                    onClick={() => setShowAllWeakAreas((prev) => !prev)}
                    className="studio-btn studio-btn-ghost py-1 px-2 text-xs text-primary"
                  >
                    {showAllWeakAreas ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>إخفاء النقاط الإضافية</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>عرض كل التفاصيل ({liveAdaptive.weakAreasAr.length})</span>
                      </>
                    )}
                  </button>
                ) : null}
              </div>
            ) : null}

            {liveAdaptive.focusLessonIds.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-ink-muted">
                  دروس مقترحة للتقوية:
                </span>
                {liveAdaptive.focusLessonIds.map((lid) => {
                  const targetLesson = getLessonById(lid);
                  if (!targetLesson) return null;
                  const unlocked = isLessonUnlocked(
                    effectiveState,
                    targetLesson.orderIndex,
                  );
                  return (
                    <button
                      key={lid}
                      type="button"
                      onClick={() =>
                        unlocked
                          ? onOpenLessonModal(targetLesson)
                          : handleLockedStepClick(targetLesson)
                      }
                      className="studio-btn py-1 px-2.5 text-[11px]"
                    >
                      {!unlocked ? (
                        <Lock className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
                      ) : null}
                      <span>
                        خطوة <bdi dir="ltr">{targetLesson.orderIndex}</bdi>: {targetLesson.titleAr}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
            <div className="text-[11px] text-ink-muted">
              {adaptiveAppliedNote ? (
                <span className="font-bold text-success">{adaptiveAppliedNote}</span>
              ) : effectiveLastAdaptive ? (
                <span>
                  آخر تكييف: {effectiveLastAdaptive.summaryAr}
                  {effectiveLastAdaptive.remedialTasksAdded > 0
                    ? ` (+${effectiveLastAdaptive.remedialTasksAdded} مهام تقوية)`
                    : ''}
                </span>
              ) : (
                <span>تُضاف مهام التقوية في جدول اليوم دون ضغط زائد على وقتك.</span>
              )}
            </div>

            {onAdaptScheduleToProgress ? (
              <button
                type="button"
                onClick={() => {
                  const res = onAdaptScheduleToProgress();
                  playFeedbackTone('step', audio.soundEffects);
                  setAdaptiveAppliedNote(
                    res.remedialTasksAdded > 0
                      ? `✓ تم تحديث الخطة وإضافة ${res.remedialTasksAdded} مهام تقوية مخصصة!`
                      : `✓ ${res.summaryAr}`,
                  );
                }}
                className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>حدّث خطتي حسب مستواي الآن 🔄</span>
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2.6 AI Thinking Brain Plan Modifier ("العقل المفكر AI 🧠 — عدّل خطتي بذكاء") */}
      {onThinkAndModifyPlan ? (
        <section
          aria-label="العقل المفكر لتعديل الخطة بالذكاء الاصطناعي"
          className="studio-card p-5 border-primary-border bg-primary-tint/20 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px]">
                  <Brain className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>العقل المفكر <bdi dir="ltr">AI</bdi></span>
                </span>
                <span className="studio-badge bg-surface text-ink-muted border-border-hairline text-[11px]">
                  يحلل درجات النطق + الاختبارات + المهام ويعدّل جدولك تلقائياً
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-ink">
                العقل المفكر <bdi dir="ltr">AI</bdi> 🧠 — عدّل خطتي بذكاء
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted">
                اكتب طلباً اختيارياً (أو اضغط مباشرة) ليقرّر الذكاء الاصطناعي كيف يرتب أولوياتك اليوم وغداً.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {[
                'ركّز غداً على مصطلحات التداول',
                'خفف حمل اليوم',
                'اسألني في الشبكات و AI',
              ].map((presetReq) => (
                <button
                  key={presetReq}
                  type="button"
                  onClick={() => setBrainRequestInput(presetReq)}
                  className="studio-btn py-1 px-2.5 text-[11px]"
                >
                  {presetReq}
                </button>
              ))}
            </div>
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
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="text"
              value={brainRequestInput}
              onChange={(e) => setBrainRequestInput(e.target.value)}
              placeholder="مثال: ركّز غداً على مصطلحات التداول / خفف اليوم / اسألني في الشبكات..."
              className="studio-input flex-1 text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={isBrainThinking}
              data-loading={isBrainThinking ? 'true' : undefined}
              className="studio-btn studio-btn-primary py-2.5 px-5 text-xs sm:text-sm shrink-0"
            >
              {isBrainThinking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>العقل المفكر يحلّل خطتك...</span>
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4" aria-hidden="true" />
                  <span>العقل المفكر AI 🧠 — عدّل خطتي بذكاء</span>
                </>
              )}
            </button>
          </form>

          {brainActionErrorAr ? (
            <p className="text-xs font-bold text-danger">{brainActionErrorAr}</p>
          ) : null}

          {effectiveAiBrainDecision ? (
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl border border-primary-border bg-surface p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-ink">
                    {effectiveAiBrainDecision.headlineAr}
                  </span>
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                    {effectiveAiBrainDecision.focusDomainAr}
                  </span>
                  <span
                    className={`studio-badge text-[11px] ${
                      effectiveAiBrainDecision.difficultyAdjustment === 'ease'
                        ? 'bg-success-tint text-success border-success-border'
                        : effectiveAiBrainDecision.difficultyAdjustment === 'accelerate'
                          ? 'bg-warning-tint text-warning-hover border-warning-border'
                          : 'bg-surface-muted text-ink border-border-hairline'
                    }`}
                  >
                    {effectiveAiBrainDecision.difficultyAdjustment === 'ease'
                      ? 'تخفيف ذكي للحمل'
                      : effectiveAiBrainDecision.difficultyAdjustment === 'accelerate'
                        ? 'تسريع التحدي'
                        : 'وتيرة متوازنة'}
                  </span>
                </div>
                {effectiveAiBrainDecision.model ? (
                  <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-[10px]">
                    <bdi dir="ltr">
                      {effectiveAiBrainDecision.providerId ?? 'ai'} ·{' '}
                      {effectiveAiBrainDecision.model}
                    </bdi>
                  </span>
                ) : null}
              </div>

              <p className="text-xs sm:text-sm text-ink leading-relaxed">
                {effectiveAiBrainDecision.reasoningAr}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1 border-t border-border-hairline">
                <span className="font-semibold text-primary">
                  💡 {effectiveAiBrainDecision.highlightTipAr}
                </span>
                <span className="text-ink-muted tabular-nums">
                  مهام ذكية مضافة:{' '}
                  <bdi dir="ltr">{effectiveAiBrainDecision.newAdaptiveTasks.length}</bdi>
                  {effectiveAiBrainDecision.postponeTaskIds?.length ? (
                    <>
                      {' '}
                      · مؤجلة لتخفيف الضغط:{' '}
                      <bdi dir="ltr">{effectiveAiBrainDecision.postponeTaskIds.length}</bdi>
                    </>
                  ) : null}
                </span>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* 3. Interactive Duolingo-Style Sequential Skill Path (12 Steps from Zero) */}
      <section
        aria-label="مسار التعلّم خطوة بخطوة"
        className="studio-card p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-ink flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>مسار التعلّم خطوة بخطوة — ١٢ خطوة متدرجة من الصفر</span>
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              لا تنتقل للخطوة التالية إلا بعد فهم القاعدة وحلّ تمارين الخطوة واجتياز تقييم{' '}
              <bdi dir="ltr">AI</bdi> بنجاح (<bdi dir="ltr">70%+</bdi>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`studio-badge text-xs ${
                isStrictLock
                  ? 'bg-primary-tint text-primary border-primary-border'
                  : 'bg-warning-tint text-warning-hover border-warning-border'
              }`}
            >
              {isStrictLock ? (
                <>
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>القفل التسلسلي: مفعّل</span>
                </>
              ) : (
                <>
                  <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>التصفح الحر: مفتوح</span>
                </>
              )}
            </span>
            {onToggleStrictStepLock ? (
              <button
                type="button"
                onClick={() => onToggleStrictStepLock(!isStrictLock)}
                className="studio-btn py-1.5 px-3 text-xs"
              >
                {isStrictLock ? 'فتح كل الخطوات مؤقتاً' : 'تفعيل القفل التسلسلي'}
              </button>
            ) : null}
          </div>
        </div>

        {/* Helpful Arabic Toast when clicking a locked lesson */}
        {lockedToastAr ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-warning-border bg-warning-tint/70 px-4 py-3 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-ink font-semibold">
              <Lock className="h-4 w-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
              <span>{lockedToastAr}</span>
            </div>
            <button
              type="button"
              onClick={() => setLockedToastAr(null)}
              aria-label="إغلاق التنبيه"
              className="studio-btn studio-btn-ghost p-1 rounded-lg shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {/* Stage Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['A0', 'A1', 'A2', 'B1'] as CefrLevel[]).map((level) => {
            const isExpanded = focusedPathStage === level;
            const stageStat = report.cefrBreakdown.find((s) => s.level === level);
            return (
              <button
                key={`stage-tab-${level}`}
                type="button"
                aria-pressed={isExpanded}
                onClick={() => setPathStageFilter(level)}
                className={`studio-btn py-1.5 px-3 text-xs ${
                  isExpanded ? 'is-selected' : ''
                }`}
              >
                <bdi dir="ltr">{level}</bdi>
                <span>· {CEFR_SHORT_LABELS[level]}</span>
                {stageStat ? (
                  <span className="opacity-75 tabular-nums">
                    (<bdi dir="ltr">{stageStat.completedLessons}/{stageStat.totalLessons}</bdi>)
                  </span>
                ) : null}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={focusedPathStage === 'all'}
            onClick={() =>
              setPathStageFilter((prev) =>
                prev === 'all' ? 'active_stage' : 'all',
              )
            }
            className={`studio-btn py-1.5 px-3 text-xs ms-auto ${
              focusedPathStage === 'all' ? 'is-selected' : 'studio-btn-ghost'
            }`}
          >
            {focusedPathStage === 'all'
              ? 'التركيز على المرحلة الحالية'
              : 'عرض الـ 12 خطوة بالتفصيل'}
          </button>
        </div>

        {/* Sequential Connected Step Nodes Grouped by CEFR Phase */}
        <div className="space-y-4">
          {lessonsByStage.map(({ level, items }) => {
            const stageExpanded =
              focusedPathStage === 'all' || focusedPathStage === level;
            const stageStat = report.cefrBreakdown.find((s) => s.level === level);
            return (
              <div
                key={`group-${level}`}
                className={`rounded-2xl border p-3.5 sm:p-4 space-y-3 transition-colors ${
                  stageExpanded
                    ? 'border-primary-border/60 bg-surface'
                    : 'border-border-hairline bg-surface-muted/35'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`studio-badge text-xs ${CEFR_BADGE_STYLES[level]}`}
                    >
                      <bdi dir="ltr">{level}</bdi>
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-ink">
                      مرحلة {CEFR_SHORT_LABELS[level]}
                    </span>
                    {stageStat ? (
                      <span className="text-[11px] text-ink-muted tabular-nums">
                        (<bdi dir="ltr">{stageStat.completedLessons} / {stageStat.totalLessons}</bdi> منجز)
                      </span>
                    ) : null}
                  </div>
                  {!stageExpanded ? (
                    <button
                      type="button"
                      onClick={() => setPathStageFilter(level)}
                      className="studio-btn studio-btn-ghost py-1 px-2.5 text-[11px] text-primary"
                    >
                      توسيع مرحلة <bdi dir="ltr">{level}</bdi>
                    </button>
                  ) : null}
                </div>

                <ol
                  className={
                    stageExpanded
                      ? "relative space-y-3 before:content-[''] before:absolute before:top-6 before:bottom-6 before:start-5 sm:before:start-6 before:w-0.5 before:bg-border-hairline"
                      : 'grid grid-cols-1 md:grid-cols-3 gap-2.5'
                  }
                >
                  {items.map((lesson) => {
                    const verification = verifiedMap[lesson.id];
                    const isVerifiedPassed = Boolean(verification?.passed);
                    const isCompleted =
                      completedLessonsSet.has(lesson.id) || isVerifiedPassed;
                    const unlocked = isLessonUnlocked(
                      effectiveState,
                      lesson.orderIndex,
                    );
                    const isFrontierStep =
                      lesson.orderIndex === report.unlockedStepNumber;
                    const isActiveNext =
                      unlocked && !isCompleted && isFrontierStep;
                    const isFreeBrowse =
                      unlocked && !isCompleted && !isActiveNext;

                    if (!stageExpanded) {
                      return (
                        <li
                          key={lesson.id}
                          data-lesson-id={lesson.id}
                          data-order-index={lesson.orderIndex}
                          data-step-state={
                            isCompleted
                              ? 'completed'
                              : isActiveNext
                                ? 'active'
                                : isFreeBrowse
                                  ? 'browse'
                                  : 'locked'
                          }
                          onClick={() => {
                            if (!unlocked) {
                              handleLockedStepClick(lesson);
                            }
                          }}
                          className={`rounded-xl border p-3 flex flex-col justify-between gap-2 transition-colors ${
                            isCompleted
                              ? 'border-success-border bg-success-tint/25'
                              : isActiveNext
                                ? 'border-primary bg-primary-tint/25'
                                : isFreeBrowse
                                  ? 'border-border-strong bg-surface'
                                  : 'border-border-hairline bg-surface-muted/65 opacity-85 cursor-pointer'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-[11px]">
                              <span className="font-extrabold text-ink-muted tabular-nums">
                                خطوة <bdi dir="ltr">{lesson.orderIndex}</bdi>
                              </span>
                              {isCompleted ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                              ) : !unlocked ? (
                                <Lock className="h-3.5 w-3.5 text-ink-subtle" />
                              ) : isActiveNext ? (
                                <span className="text-[10px] font-bold text-primary">
                                  مفتوح الآن
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-warning-hover">
                                  تصفح حر
                                </span>
                              )}
                            </div>
                            <h4 className="text-xs font-extrabold text-ink leading-snug">
                              {lesson.titleAr}
                            </h4>
                          </div>
                          {unlocked ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenLessonModal(lesson);
                              }}
                              className={`studio-btn py-1 px-2.5 text-[11px] w-full ${
                                isActiveNext ? 'studio-btn-primary' : ''
                              }`}
                            >
                              {isCompleted
                                ? 'مراجعة ✓'
                                : isFreeBrowse
                                  ? 'تصفح الخطوة'
                                  : 'ابدأ الآن'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled
                              aria-disabled="true"
                              data-locked="true"
                              title={`مقفل حتى اجتياز الخطوة ${lesson.orderIndex - 1} باختبار AI`}
                              className="studio-btn py-1 px-2.5 text-[11px] w-full"
                            >
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              <span>مقفل (<bdi dir="ltr">{lesson.orderIndex - 1}</bdi>)</span>
                            </button>
                          )}
                        </li>
                      );
                    }

                    return (
                      <li
                        key={lesson.id}
                        data-lesson-id={lesson.id}
                        data-order-index={lesson.orderIndex}
                        data-step-state={
                          isCompleted
                            ? 'completed'
                            : isActiveNext
                              ? 'active'
                              : isFreeBrowse
                                ? 'browse'
                                : 'locked'
                        }
                        onClick={() => {
                          if (!unlocked) {
                            handleLockedStepClick(lesson);
                          }
                        }}
                        className="relative ps-12 sm:ps-14"
                      >
                        {/* Node Indicator Circle on the Vertical Trail */}
                        <span
                          aria-hidden="true"
                          className={`absolute start-1 sm:start-2 top-5 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold tabular-nums transition-colors ${
                            isCompleted
                              ? 'bg-success text-white border-success'
                              : isActiveNext
                                ? 'bg-primary text-primary-foreground border-primary ring-4 ring-primary/20 animate-soft-beacon'
                                : isFreeBrowse
                                  ? 'bg-warning-tint text-warning border-warning-border'
                                  : 'bg-surface-muted text-ink-subtle border-border-strong'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : !unlocked ? (
                            <Lock className="h-3.5 w-3.5" />
                          ) : (
                            <bdi dir="ltr">{lesson.orderIndex}</bdi>
                          )}
                        </span>

                        {/* Step Card */}
                        <div
                          className={`rounded-2xl border p-4 transition-all ${
                            isCompleted
                              ? 'border-success-border bg-success-tint/25'
                              : isActiveNext
                                ? 'border-primary bg-primary-tint/25 ring-2 ring-primary/25 shadow-sm'
                                : isFreeBrowse
                                  ? 'border-border-strong bg-surface'
                                  : 'border-border-hairline bg-surface-muted/65 opacity-85 cursor-pointer'
                          }`}
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                <span
                                  className={`studio-badge ${CEFR_BADGE_STYLES[lesson.cefrLevel]}`}
                                >
                                  <bdi dir="ltr">{lesson.cefrLevel}</bdi>
                                </span>
                                <span className="studio-badge bg-surface text-ink-muted border-border-hairline tabular-nums">
                                  الخطوة <bdi dir="ltr">{lesson.orderIndex} / 12</bdi> · اليوم{' '}
                                  <bdi dir="ltr">{lesson.dayNumber}</bdi>
                                </span>

                                {isCompleted ? (
                                  <span className="studio-badge bg-success text-white border-success tabular-nums">
                                    ✅ منجز بنجاح
                                    {verification ? (
                                      <>
                                        {' '}
                                        · نتيجة AI:{' '}
                                        <bdi dir="ltr">{verification.scorePct}%</bdi>
                                      </>
                                    ) : null}
                                  </span>
                                ) : isActiveNext ? (
                                  <span className="studio-badge bg-primary text-primary-foreground border-primary">
                                    ▶ خطوتك الآن — مفتوح
                                  </span>
                                ) : isFreeBrowse ? (
                                  <span className="studio-badge bg-warning-tint text-warning border-warning-border">
                                    🔓 متاح للتصفح الحر (الفتح المؤقت)
                                  </span>
                                ) : (
                                  <span className="studio-badge bg-surface-muted text-ink-muted border-border-strong">
                                    🔒 مقفل — أنجز ونجح في الخطوة السابقة أولاً
                                  </span>
                                )}
                              </div>

                              <h4 className="text-sm sm:text-base font-extrabold text-ink">
                                {lesson.titleAr}
                              </h4>
                              <p className="text-xs text-ink-muted leading-relaxed">
                                {lesson.goalAr}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {unlocked ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onOpenLessonModal(lesson);
                                  }}
                                  className={`studio-btn py-2 px-4 text-xs sm:text-sm ${
                                    isActiveNext ? 'studio-btn-primary' : ''
                                  }`}
                                >
                                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    {isCompleted
                                      ? 'مراجعة الدرس ✓'
                                      : isFreeBrowse
                                        ? 'تصفح الخطوة'
                                        : 'ابدأ الخطوة الآن'}
                                  </span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  aria-disabled="true"
                                  data-locked="true"
                                  title={`مقفل حتى اجتياز الخطوة ${lesson.orderIndex - 1} باختبار AI`}
                                  className="studio-btn py-2 px-4 text-xs sm:text-sm"
                                >
                                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>
                                    مقفل — أنجز الخطوة <bdi dir="ltr">{lesson.orderIndex - 1}</bdi>
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Compact Female Voice & Pace Quick Strip + Expandable Studio Tools */}
      <section className="studio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="studio-badge bg-primary-tint text-primary border-primary-border text-xs">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>صوت المعلمة: <bdi dir="ltr">{activeNeuralVoice.shortName}</bdi></span>
            </span>
            <span className="studio-badge bg-surface-muted text-ink border-border-hairline text-xs tabular-nums">
              الوتيرة: {activePace === 'light' ? 'خفيفة' : activePace === 'balanced' ? 'متوازنة' : 'مكثفة'} (<bdi dir="ltr">{state.settings.dailyHours}</bdi> س/يوم)
            </span>
            {nextVocabToReview ? (
              <span className="hidden md:inline-flex studio-badge bg-surface text-ink-muted border-border-hairline text-xs">
                كلمة اليوم: <bdi dir="ltr" className="font-latin font-bold text-ink">{nextVocabToReview.wordEn}</bdi> ({nextVocabToReview.meaningAr})
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                speakEnglish('Hello Hossam! Let us practice English step by step.', {
                  accent: audio.accent,
                  rate: audio.rate,
                  voicePreference,
                  preferredVoiceName: audio.preferredVoiceName,
                  preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
                })
              }
              className="studio-btn py-1.5 px-3 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>تجربة الصوت</span>
            </button>
            <button
              type="button"
              aria-expanded={showVoiceAndPaceTools}
              onClick={() => setShowVoiceAndPaceTools((prev) => !prev)}
              className="studio-btn py-1.5 px-3 text-xs"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>{showVoiceAndPaceTools ? 'إخفاء إعدادات الصوت والوتيرة' : 'تغيير الصوت والوتيرة والمفردات'}</span>
              {showVoiceAndPaceTools ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {showVoiceAndPaceTools ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-border-hairline animate-accordion-down">
            {/* Female Voice Studio Quick Selector */}
            <div className="rounded-2xl border border-border-hairline bg-surface-muted/35 p-4 lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-ink flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>استوديو صوت المعلمة (أنثى واضحة)</span>
                </h3>
                <span className="studio-badge bg-success-tint text-success border-success-border text-[10px]">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>صوت فتاة مفعّل</span>
                </span>
              </div>

              <p className="text-xs text-ink-muted leading-relaxed">
                الصوت النشط الآن:{' '}
                <strong className="text-ink">{selectedVoiceLabelAr}</strong> —{' '}
                {activeNeuralVoice.descriptionAr}
              </p>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-ink-muted block">
                  اختر صوت المعلمة البشري المريح (Neural Studio):
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {NEURAL_FEMALE_VOICES.map((voice) => {
                    const selected = activeNeuralVoice.id === voice.id;
                    return (
                      <button
                        key={voice.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          onUpdateAudioSettings({
                            accent: voice.accent,
                            voicePreference: 'female',
                            preferredNeuralVoiceId: voice.id,
                          })
                        }
                        className={`studio-btn py-1 px-2.5 text-[11px] ${
                          selected ? 'is-selected' : ''
                        }`}
                      >
                        <bdi dir="ltr">{voice.shortName}</bdi>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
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

              <div className="pt-1 border-t border-border-hairline flex items-center justify-between gap-2">
                <span className="text-xs text-ink-muted">
                  تريد اختيار صوت فتاة محدد من جهازك؟
                </span>
                <button
                  type="button"
                  onClick={onOpenPronunciationLab}
                  className="studio-btn studio-btn-ghost py-1 px-2.5 text-xs text-primary"
                >
                  <span>اختيار من مختبر الأصوات</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Pace Selector + Smart Vocab Card */}
            <div className="rounded-2xl border border-border-hairline bg-surface-muted/35 p-4 lg:col-span-7 space-y-4">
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
                    <p className="text-base font-extrabold text-ink font-latin text-start">
                      <bdi dir="ltr">{nextVocabToReview.wordEn}</bdi>{' '}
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
                          {
                            accent: audio.accent,
                            rate: 0.7,
                            voicePreference,
                            preferredVoiceName: audio.preferredVoiceName,
                            preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
                          },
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
                          {
                            accent: audio.accent,
                            rate: audio.rate,
                            voicePreference,
                            preferredVoiceName: audio.preferredVoiceName,
                            preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
                          },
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
            </div>
          </div>
        ) : null}
      </section>

      {/* 4.5 Work English & Percentages Quick Launch */}
      {onOpenWorkHub ? (
        <section
          aria-label="إنجليزية الشغل والنسب المئوية"
          className="studio-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-primary-border bg-primary-tint/20"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px]">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مخصص لعملك اليومي</span>
              </span>
              <span className="studio-badge bg-surface text-ink-muted border-border-hairline text-[11px]">
                النسب <bdi dir="ltr">%</bdi> · التداول <bdi dir="ltr">XAUUSD</bdi> ·{' '}
                <bdi dir="ltr">AI</bdi> · البرمجة · الشبكات
              </span>
            </div>
            <h3 className="text-base font-extrabold text-ink">
              مركز إنجليزية شغلك والنسب المئوية (بدون انتظار قفل الخطوات)
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              تعلّم قراءة <bdi dir="ltr">0.25% / 12.5% / 99.9%</bdi> ومصطلحات{' '}
              <bdi dir="ltr">SMC / Prompts / FastAPI / React / Docker / Cloudflare</bdi> مباشرة في أي وقت.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenWorkHub}
              className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              <span>
                افتح شغلي والنسب <bdi dir="ltr">%</bdi>
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuiz('quiz-work-percentages-numbers')}
              className="studio-btn py-2 px-3.5 text-xs sm:text-sm"
            >
              <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>
                اختبار النسب <bdi dir="ltr">%</bdi>
              </span>
            </button>
          </div>
        </section>
      ) : null}

      {/* 5. Today's Scheduled Tasks Checklist + 4-Skill Filter */}
      <section id="today-scheduled-tasks" className="studio-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-ink flex items-center gap-2">
              <ListChecks className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>
                مهامي اليومية المجدولة (اليوم <bdi dir="ltr">{activeDayNumber}</bdi>)
              </span>
            </h3>
            <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
              أنجزت <bdi dir="ltr">{todayCompletedCount}</bdi> من{' '}
              <bdi dir="ltr">{todayTasks.length}</bdi> مهام بإجمالي{' '}
              <bdi dir="ltr">{activeDay?.totalMinutes ?? 0}</bdi> دقيقة اليوم
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {todayQuizId ? (
              <button
                type="button"
                onClick={() => onOpenQuiz(todayQuizId)}
                className="studio-btn text-xs py-1.5 px-3"
              >
                <GraduationCap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>اختبار اليوم</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onOpenTimeline}
              className="studio-btn text-xs py-1.5 px-3"
            >
              <span>عرض الخطة الكاملة</span>
            </button>
          </div>
        </div>

        {/* 4-Skill Track Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={taskTrackFilter === 'all'}
            onClick={() => setTaskTrackFilter('all')}
            className={`studio-btn py-1 px-3 text-xs ${
              taskTrackFilter === 'all' ? 'is-selected' : ''
            }`}
          >
            كل الأقسام (<bdi dir="ltr">{todayTasks.length}</bdi>)
          </button>
          {(['grammar', 'expression', 'conversation', 'writing'] as const).map(
            (trackKey) => {
              const count = todayTasks.filter(
                (t) => classifyTaskSkillTrack(t) === trackKey,
              ).length;
              const meta = SKILL_TRACK_BADGE[trackKey];
              return (
                <button
                  key={trackKey}
                  type="button"
                  aria-pressed={taskTrackFilter === trackKey}
                  onClick={() => setTaskTrackFilter(trackKey)}
                  className={`studio-btn py-1 px-3 text-xs ${
                    taskTrackFilter === trackKey ? 'is-selected' : ''
                  }`}
                >
                  <span>{meta.labelAr}</span>
                  <span className="opacity-75 tabular-nums">
                    (<bdi dir="ltr">{count}</bdi>)
                  </span>
                </button>
              );
            },
          )}
        </div>

        <div className="space-y-3">
          {filteredTodayTasks.length === 0 ? (
            <div className="rounded-xl border border-border-hairline bg-surface-muted/40 p-4 text-center space-y-2">
              <p className="text-xs sm:text-sm font-bold text-ink">
                لا توجد مهام مجدولة تحت هذا القسم لليوم — يمكنك استعراض كل المهام أو فتح الدرس التفاعلي أعلاه.
              </p>
              <button
                type="button"
                onClick={() => setTaskTrackFilter('all')}
                className="studio-btn py-1 px-3 text-xs"
              >
                عرض كل مهام اليوم
              </button>
            </div>
          ) : null}

          {filteredTodayTasks.map((task, idx) => {
            const isCompleted = task.status === 'completed';
            const isAiBrainTask = task.id.startsWith('task-ai-');
            const isAdaptiveTask = task.id.startsWith('task-adaptive-');
            const skillTrack = classifyTaskSkillTrack(task);
            const trackMeta = SKILL_TRACK_BADGE[skillTrack];
            const slotInfo = SLOT_METADATA[task.slot];
            const res = task.resourceId
              ? getResourceById(task.resourceId, state.customResources)
              : undefined;

            return (
              <article
                key={task.id}
                style={{ '--stagger': idx } as CSSProperties}
                className={`rounded-2xl border p-4 transition-colors studio-card-lift animate-card-enter ${
                  isCompleted
                    ? 'border-success-border bg-success-tint/30'
                    : isAiBrainTask || isAdaptiveTask
                      ? 'border-primary-border bg-primary-tint/15'
                      : 'border-border-hairline bg-surface-muted/40'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="studio-badge bg-surface text-ink border-border-hairline">
                        {slotInfo.labelAr}
                      </span>
                      <span className={`studio-badge ${trackMeta.badgeClass}`}>
                        {trackMeta.labelAr}
                      </span>
                      {isAiBrainTask ? (
                        <span className="studio-badge bg-primary text-primary-foreground border-primary">
                          العقل المفكر AI 🧠
                        </span>
                      ) : isAdaptiveTask ? (
                        <span className="studio-badge bg-primary text-primary-foreground border-primary">
                          تقوية ذكية تلقائية
                        </span>
                      ) : null}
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
                        <GraduationCap
                          className="h-3.5 w-3.5 text-primary"
                          aria-hidden="true"
                        />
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
                        onClick={() =>
                          onDelayTask(task.id, 'تأجيل طوعي من صفحة اليوم')
                        }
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
