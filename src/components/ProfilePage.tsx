import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Brain,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  ExternalLink,
  FileDown,
  Flame,
  GraduationCap,
  Headphones,
  Keyboard,
  Layers,
  Lock,
  Mic,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
  Volume2,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import type {
  AiTutorSettings,
  AppState,
  AudioSettings,
  CapstoneExamProgress,
  CefrLevel,
  EpisodeRange,
  FsrsCardRecord,
  InteractiveLesson,
  PeriodicCheckpointProgress,
  PlacementDiagnosticResult,
  QuizProgress,
  RescheduleResult,
  StudyActivityBucket,
  UserSettings,
  VideoResource,
  VideoTimeRange,
} from '@/types/coach';
import { CURRICULUM_RESOURCES } from '@/data/curriculum';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import { INTERACTIVE_WORKBOOKS } from '@/data/interactiveWorkbooks';
import {
  FREE_ENGLISH_BOOKS_LIBRARY,
  filterFreeBooksLibrary,
} from '@/data/learningLibrary';
import {
  CAPSTONE_LEVEL_EXAMS,
  PERIODIC_CHECKPOINT_QUIZZES,
  QUIZZES,
} from '@/data/quizzes';
import { TYPING_LESSONS } from '@/data/typingLessons';
import { downloadAnkiCsv, downloadSiteGuidePdf, downloadWorkbookPdf } from '@/utils/workbookPdf';
import { speakEnglish } from '@/utils/audio';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startProfileGuidedTour,
} from '@/utils/guidedTour';
import { AnimatedProgressBar, CountUpNumber } from '@/components/MotionPrimitives';
import { SetupModal, type SetupSection } from '@/components/SetupModal';
import { QuizEngine } from '@/components/QuizEngine';
import type { CloudSyncStatus } from '@/components/HeaderStats';
import type {
  CloudAuthResult,
  CloudSignOutResult,
  PushCloudStateResult,
} from '@/utils/cloudSync';
import {
  generateWeeklyGrowthReport,
  getCurrentStreakDays,
  getDueFsrsCards,
  getFluencyRoadmapProgress,
  getLearnerProgressReport,
  getScheduleMetrics,
  isCapstoneUnlocked,
  isCheckpointUnlocked,
  scheduleFsrsReview,
} from '@/utils/scheduler';
import type { ImportBackupResult } from '@/utils/storage';

export interface ProfilePageProps {
  state: AppState;
  initialSettingsSection?: SetupSection;
  onOpenLessonPage: (lesson: InteractiveLesson, initialStep?: 1 | 2 | 3 | 4) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenLibrary: () => void;
  onToggleBookRead: (bookId: string) => void;
  onApplySettings: (patch: Partial<UserSettings>) => RescheduleResult;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
  onToggleStrictStepLock: (enabled?: boolean) => void;
  onUpdatePlaylistLimit: (
    resourceId: string,
    range: EpisodeRange,
    options?: { activateTrack?: boolean },
  ) => RescheduleResult;
  onUpdateVideoTimeLimit: (
    resourceId: string,
    range: VideoTimeRange,
    options?: { activateTrack?: boolean },
  ) => RescheduleResult;
  onAddCustomResource: (
    resource: VideoResource,
    options?: { scheduleImmediately?: boolean },
  ) => RescheduleResult;
  onRemoveCustomResource: (resourceId: string) => RescheduleResult;
  onImportBackup: (jsonText: string) => ImportBackupResult;
  onResetAll: () => void;
  cloudUser: User | null;
  cloudSyncStatus: CloudSyncStatus;
  cloudLastSyncedAt: string | null;
  cloudConfigVersion: number;
  onCloudConfigUpdated: () => void;
  onCloudSignIn: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudSignUp: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudStartInstantSync: () => Promise<CloudAuthResult>;
  onCloudLinkEmail: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudSignOut: () => Promise<CloudSignOutResult>;
  onCloudPushNow: () => Promise<PushCloudStateResult>;
  onCloudPullNow: () => Promise<{ ok: boolean; summaryAr?: string; errorAr?: string }>;
  // --- New Optional v2 Props ---
  onRateFsrsCard?: (cardId: string, rating: 1 | 2 | 3 | 4) => void;
  onStartCheckpointQuiz?: (checkpointId: string) => void;
  onStartCapstoneExam?: (examId: string) => void;
  onOpenRoleplay?: () => void;
  onOpenWorkHub?: () => void;
  onOpenLessonsDirectory?: () => void;
  onOpenTimeline?: () => void;
  onOpenLiveVoice?: () => void;
  onTriggerStreakFreeze?: () => void;
  onSaveQuizProgress?: (progress: QuizProgress) => void;
  onSaveCheckpointProgress?: (progress: PeriodicCheckpointProgress) => void;
  onSaveCapstoneProgress?: (progress: CapstoneExamProgress) => void;
  initialSubView?: 'achievements' | 'settings';
  onUpdateAiSettings?: (patch: Partial<AiTutorSettings>) => void;
  onToggleMoaLite?: (enabled: boolean) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: (nextTheme: 'light' | 'dark') => void;
  onSubmitPlacementAnswers?: (
    answers: Record<string, number | 'unknown'>,
  ) => PlacementDiagnosticResult;
  onReorderPlanByProgress?: () => string;
}

const BUCKET_META: Array<{
  id: StudyActivityBucket;
  labelAr: string;
  barClass: string;
}> = [
  { id: 'lessons', labelAr: 'الدروس التفاعلية', barClass: 'bg-primary' },
  { id: 'video_books', labelAr: 'الفيديوهات والكتب', barClass: 'bg-sky-500' },
  { id: 'quizzes', labelAr: 'الاختبارات وتقييم الفهم', barClass: 'bg-success' },
  { id: 'speaking', labelAr: 'مختبر النطق والمايك', barClass: 'bg-warning' },
  { id: 'typing', labelAr: 'الكتابة السريعة بالكيبورد', barClass: 'bg-indigo-500' },
  { id: 'ai_tutor', labelAr: 'المعلم الذكي AI', barClass: 'bg-teal-500' },
];

export function formatDurationAr(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs} س ${mins} د`;
  }
  if (mins > 0) {
    return `${mins} د ${secs} ث`;
  }
  return `${secs} ثانية`;
}

export function ProfilePage({
  state,
  initialSettingsSection = 'general',
  onOpenLessonPage,
  onOpenQuiz,
  onOpenLibrary,
  onToggleBookRead,
  onApplySettings,
  onUpdateAudioSettings,
  onToggleStrictStepLock,
  onUpdatePlaylistLimit,
  onUpdateVideoTimeLimit,
  onAddCustomResource,
  onRemoveCustomResource,
  onImportBackup,
  onResetAll,
  cloudUser,
  cloudSyncStatus,
  cloudLastSyncedAt,
  cloudConfigVersion,
  onCloudConfigUpdated,
  onCloudSignIn,
  onCloudSignUp,
  onCloudStartInstantSync,
  onCloudLinkEmail,
  onCloudSignOut,
  onCloudPushNow,
  onCloudPullNow,
  onRateFsrsCard,
  onStartCheckpointQuiz,
  onStartCapstoneExam,
  onOpenRoleplay,
  onOpenWorkHub,
  onOpenLessonsDirectory,
  onOpenTimeline,
  onOpenLiveVoice,
  onTriggerStreakFreeze,
  onSaveQuizProgress,
  onSaveCheckpointProgress,
  onSaveCapstoneProgress,
  initialSubView = 'achievements',
  onUpdateAiSettings,
  onToggleMoaLite,
  theme,
  onToggleTheme,
  onSubmitPlacementAnswers,
  onReorderPlanByProgress,
}: ProfilePageProps) {
  const [subView, setSubView] = useState<'achievements' | 'settings'>(initialSubView);

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  useEffect(() => {
    if (subView !== 'achievements' || hasSeenGuidedTour('profile_hub')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenGuidedTour('profile_hub') && !isGuidedTourActive()) {
        startProfileGuidedTour();
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [subView]);
  const [bookCefrFilter, setBookCefrFilter] = useState<'all' | CefrLevel | 'A0-B1'>('all');
  const [bookSearch, setBookSearch] = useState('');
  const [workbookCefrFilter, setWorkbookCefrFilter] = useState<'all' | CefrLevel>('all');
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [localReviewedCards, setLocalReviewedCards] = useState<
    Record<string, FsrsCardRecord>
  >({});
  const [freezeNoticeAr, setFreezeNoticeAr] = useState<string | null>(null);
  const [lockNoticeAr, setLockNoticeAr] = useState<string | null>(null);
  const [inlineAssessmentRunner, setInlineAssessmentRunner] = useState<{
    mode: 'checkpoints' | 'capstone';
    id: string;
  } | null>(null);

  const userName = state.settings.userName || 'حسام';
  const metrics = useMemo(() => getScheduleMetrics(state), [state]);
  const report = useMemo(() => getLearnerProgressReport(state), [state]);
  const fluencyRoadmap = useMemo(() => getFluencyRoadmapProgress(state), [state]);
  const weeklyReport = useMemo(() => generateWeeklyGrowthReport(state), [state]);
  const streakDays = useMemo(() => getCurrentStreakDays(state), [state]);
  const streakFreeze = state.streakFreeze ?? {
    availableFreezes: 2,
    maxFreezes: 2,
    frozenDates: [],
  };

  const telemetry = state.studyTelemetry;
  const totalActiveSeconds = telemetry?.totalActiveSeconds ?? 0;
  const curriculumHours = Math.round((metrics.completedMinutes / 60) * 10) / 10;

  const readBookIds = new Set(telemetry?.readBookIds ?? []);
  const postVideoList = Object.values(telemetry?.postVideoChecks ?? {});
  const watchedEpCount = Object.values(state.watchedEpisodes).reduce(
    (sum, eps) => sum + eps.length,
    0,
  );
  const completedTyping = Object.values(state.typingProgress ?? {});
  const bestWpm = completedTyping.reduce((max, r) => Math.max(max, r.bestWpm), 0);
  const passedTypingCount = completedTyping.filter((r) => r.passed).length;
  const pronScores = Object.values(state.pronunciationScores ?? {});
  const recentDays = useMemo(() => {
    const entries = Object.entries(telemetry?.byDateSeconds ?? {});
    return entries.sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
  }, [telemetry?.byDateSeconds]);
  const maxDaySeconds = Math.max(60, ...recentDays.map((d) => d[1]));
  const completedQuizzes = QUIZZES.filter((q) => state.quizProgress[q.id]?.completed);

  // Merge state.fsrsCards with local optimistic review fallback if parent omits onRateFsrsCard
  const effectiveFsrsCards = useMemo(() => {
    const base = state.fsrsCards ?? [];
    return base.map((c) => localReviewedCards[c.id] ?? c);
  }, [state.fsrsCards, localReviewedCards]);

  const dueFsrsCards = useMemo(
    () => getDueFsrsCards(effectiveFsrsCards),
    [effectiveFsrsCards],
  );
  const activeReviewCard = dueFsrsCards[0] ?? null;

  const filteredBooks = useMemo(
    () =>
      filterFreeBooksLibrary({
        cefrLevel: bookCefrFilter,
        search: bookSearch,
      }),
    [bookCefrFilter, bookSearch],
  );

  const filteredWorkbooks = useMemo(
    () =>
      workbookCefrFilter === 'all'
        ? INTERACTIVE_WORKBOOKS
        : INTERACTIVE_WORKBOOKS.filter((w) => w.cefrLevel === workbookCefrFilter),
    [workbookCefrFilter],
  );

  const handleRateCard = (card: FsrsCardRecord, rating: 1 | 2 | 3 | 4) => {
    if (onRateFsrsCard) {
      onRateFsrsCard(card.id, rating);
    } else {
      const nextCard = scheduleFsrsReview(card, rating);
      setLocalReviewedCards((prev) => ({ ...prev, [card.id]: nextCard }));
    }
    setFlippedCardId(null);
  };

  return (
    <div className="space-y-6">
      {/* Personal Profile Banner */}
      <section className="studio-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <UserCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums text-xs">
                  المستوى الحالي: <bdi dir="ltr">{report.currentCefrLevel}</bdi>
                </span>
                <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums text-xs">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    <CountUpNumber value={report.xpPoints} /> XP
                  </span>
                </span>
                <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums text-xs">
                  أيام النشاط: {telemetry?.activeDates.length ?? 1}
                </span>
                <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums text-xs">
                  <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    درع المواظبة: {streakFreeze.availableFreezes}/{streakFreeze.maxFreezes}
                  </span>
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
                تقدم {userName} والامتحانات الشاملة والمكتبة
              </h2>
              <p className="text-sm text-ink-muted">
                تقرير النمو الأسبوعي بالذكاء الاصطناعي، مراجعات الذاكرة المتباعدة <bdi dir="ltr">FSRS</bdi>، امتحانات المستويات، وملفات الـ 12 درساً والكتب المفتوحة.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSubView('achievements')}
              className={`studio-btn min-h-[44px] text-xs sm:text-sm py-2 px-4 ${
                subView === 'achievements' ? 'studio-btn-primary' : ''
              }`}
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>التقارير والامتحانات والمكتبة</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('settings')}
              className={`studio-btn min-h-[44px] text-xs sm:text-sm py-2 px-4 ${
                subView === 'settings' ? 'studio-btn-primary' : ''
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>إعدادات الخطة والمزامنة</span>
            </button>
            {subView === 'achievements' ? (
              <button
                type="button"
                onClick={() => startProfileGuidedTour()}
                className="studio-btn min-h-[44px] text-xs sm:text-sm py-2 px-3.5 bg-surface border-primary-border text-primary hover:bg-primary-tint/40"
              >
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>جولة صفحة التقدم</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Optional Quick Drawer/Sub-view Launchers for 3-Tab Shell */}
        {(onOpenRoleplay || onOpenLiveVoice || onOpenLessonsDirectory || onOpenWorkHub || onOpenTimeline) ? (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-border-hairline">
            {onOpenRoleplay ? (
              <button
                type="button"
                onClick={onOpenRoleplay}
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs border-primary-border bg-primary-tint/35 text-primary"
              >
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مهام المحادثة والأدوار (Roleplay)</span>
              </button>
            ) : null}
            {onOpenLiveVoice ? (
              <button
                type="button"
                onClick={onOpenLiveVoice}
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
              >
                <Mic className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>مكالمة صوتية حية مع المعلم</span>
              </button>
            ) : null}
            {onOpenLessonsDirectory ? (
              <button
                type="button"
                onClick={onOpenLessonsDirectory}
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
              >
                <GraduationCap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>خريطة الدروس الـ ١٢ (A0 → B1)</span>
              </button>
            ) : null}
            {onOpenWorkHub ? (
              <button
                type="button"
                onClick={onOpenWorkHub}
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>إنجليزية العمل والنسب</span>
              </button>
            ) : null}
            {onOpenTimeline ? (
              <button
                type="button"
                onClick={onOpenTimeline}
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
              >
                <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>الجدول الزمني للخطة</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </section>

      {subView === 'achievements' ? (
        <>
          {/* 1. 4 Big Clear Metrics Cards */}
          <section
            data-tour="profile-summary-metrics"
            aria-label="ملخص الساعات والإنجازات"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">وقت المذاكرة الفعلي</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                {formatDurationAr(totalActiveSeconds)}
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                + <bdi dir="ltr">{curriculumHours}h</bdi> ساعات منهج منجزة ({metrics.completedMinutes} د)
              </p>
            </div>

            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">الدروس والخطوات المتقنة</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success-tint text-success">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                <bdi dir="ltr">{report.verifiedStepsCount} / 12</bdi>
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                نسبة النجاح الإجمالية: {report.overallSuccessRatePct}%
              </p>
            </div>

            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">الكتب والفيديوهات وفهمها</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                {readBookIds.size} كتب · {watchedEpCount + (telemetry?.completedVideoIds.length ?? 0)} فيديو
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                اختبارات ما بعد الفيديو المجتازة: {postVideoList.filter((c) => c.passed).length}
              </p>
            </div>

            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">الكيبورد والنطق والاختبارات</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <Keyboard className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                {bestWpm} WPM · {completedQuizzes.length}/{QUIZZES.length} اختبارات
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                تدريبات نطق مسجلة: {pronScores.length} · دروس كيبورد: {passedTypingCount}/{TYPING_LESSONS.length}
              </p>
            </div>
          </section>

          {/* 2. Weekly AI Growth Report Card + Streak Freeze Shield Widget */}
          <div data-tour="profile-weekly-report" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section
              aria-label="تقرير النمو الأسبوعي بالذكاء الاصطناعي"
              className="studio-card p-4 sm:p-5 space-y-4 lg:col-span-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span>تقرير النمو الأسبوعي (<bdi dir="ltr">Weekly AI Growth Report</bdi>)</span>
                </h3>
                <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums text-xs">
                  أسبوع <bdi dir="ltr">{weeklyReport.weekStart}</bdi>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3 text-center">
                  <span className="text-xs font-bold text-ink-muted block">صافي الأسبوع</span>
                  <span className="text-base sm:text-lg font-extrabold text-primary tabular-nums">
                    {formatDurationAr(weeklyReport.totalMinutes * 60)}
                  </span>
                </div>
                <div className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3 text-center">
                  <span className="text-xs font-bold text-ink-muted block">الدروس المنجزة</span>
                  <span className="text-base sm:text-lg font-extrabold text-success tabular-nums">
                    <bdi dir="ltr">{weeklyReport.lessonsCompleted} / 12</bdi>
                  </span>
                </div>
                <div className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3 text-center">
                  <span className="text-xs font-bold text-ink-muted block">أسرع كيبورد</span>
                  <span className="text-base sm:text-lg font-extrabold text-ink tabular-nums">
                    <bdi dir="ltr">{weeklyReport.bestTypingWpm} WPM</bdi>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-xl border border-success-border bg-success-tint/30 p-3.5 space-y-2">
                  <p className="font-extrabold text-success">نقاط تحسّنت فيها:</p>
                  {weeklyReport.improvedErrors.length > 0 ? (
                    <ul className="space-y-1 text-xs text-ink">
                      {weeklyReport.improvedErrors.map((err, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{err}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-ink-muted">
                      أكمل أول تدريب نطق أو تقييم AI ليظهر تقدمك هنا مباشرة.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-primary-border bg-primary-tint/25 p-3.5 space-y-2">
                  <p className="font-extrabold text-primary">أولوياتك القادمة:</p>
                  {weeklyReport.nextFocusPriorities.length > 0 ? (
                    <ul className="space-y-1 text-xs text-ink">
                      {weeklyReport.nextFocusPriorities.map((item, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Target className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-ink-muted">واصل خطتك اليومية الهادئة بثبات!</p>
                  )}
                </div>
              </div>
            </section>

            {/* Streak Freeze Shield Widget */}
            <section
              aria-label="درع حماية سلسلة المواظبة"
              className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-4 lg:col-span-4 border-primary-border/80 bg-primary-tint/15"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
                    <span>درع <bdi dir="ltr">Streak Freeze</bdi></span>
                  </h3>
                  <span className="studio-badge bg-primary text-primary-foreground border-primary tabular-nums text-xs">
                    {streakFreeze.availableFreezes} / {streakFreeze.maxFreezes} متاح
                  </span>
                </div>
                <p className="text-2xl font-extrabold text-ink tabular-nums">
                  {streakDays} يوم متواصل
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">
                  يحمي سلسلتك تلقائياً عند انشغالك ليوم أو يومين دون خسارة الحماس أو إعادة العداد للصفر.
                </p>
                {streakFreeze.frozenDates.length > 0 ? (
                  <p className="text-xs text-primary font-semibold">
                    أيام محمية: <bdi dir="ltr">{streakFreeze.frozenDates.join(', ')}</bdi>
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                {freezeNoticeAr ? (
                  <p role="status" className="text-xs font-semibold text-primary">
                    {freezeNoticeAr}
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    if (onTriggerStreakFreeze) {
                      onTriggerStreakFreeze();
                      setFreezeNoticeAr('تم التحقق من درع حماية السلسلة وتحديث الحالة.');
                    } else {
                      setFreezeNoticeAr(
                        streakFreeze.availableFreezes > 0
                          ? `لديك ${streakFreeze.availableFreezes} درع تجميد جاهز لحماية سلسلتك تلقائياً.`
                          : 'استنفدت أرصدة التجميد هذا الأسبوع — ابدأ حصة اليوم لشحن الدرع.',
                      );
                    }
                  }}
                  className="studio-btn min-h-[42px] w-full text-xs sm:text-sm bg-surface border-primary-border text-primary"
                >
                  <Shield className="h-4 w-4" aria-hidden="true" />
                  <span>فحص وتفعيل حماية السلسلة</span>
                </button>
              </div>
            </section>
          </div>

          {/* 3. FSRS Spaced Repetition Flashcard Queue + Anki CSV Export */}
          <section
            data-tour="profile-fsrs-queue"
            aria-label="مراجعات الذاكرة المتباعدة FSRS وتصدير Anki"
            className="studio-card p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                    <Brain className="h-5 w-5 text-primary" aria-hidden="true" />
                    <span>مراجعات <bdi dir="ltr">FSRS</bdi> الذكية والبطاقات المحفوظة</span>
                  </h3>
                  <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums text-xs">
                    مستحقة اليوم: {dueFsrsCards.length} / {effectiveFsrsCards.length}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-ink-muted">
                  احفظ الكلمات الصعبة من ملفات الدراسة لتظهر هنا في وقت المراجعة المثالي قبل نسيانها.
                </p>
              </div>

              <button
                type="button"
                onClick={() => downloadAnkiCsv(effectiveFsrsCards)}
                className="studio-btn min-h-[42px] py-2 px-3.5 text-xs sm:text-sm bg-surface border-primary-border text-primary"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>تصدير بطاقات Anki CSV</span>
              </button>
            </div>

            {activeReviewCard ? (
              <div className="rounded-2xl border border-primary-border/80 bg-surface-muted/45 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border text-xs">
                    <bdi dir="ltr">{activeReviewCard.kind}</bdi> · {activeReviewCard.lessonId}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish(activeReviewCard.frontEn, {
                          accent: state.settings.audio?.accent ?? 'en-US',
                          rate: state.settings.audio?.rate ?? 0.95,
                        })
                      }
                      className="studio-btn min-h-[38px] py-1 px-3 text-xs bg-surface"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>اسمع</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFlippedCardId((prev) =>
                          prev === activeReviewCard.id ? null : activeReviewCard.id,
                        )
                      }
                      className="studio-btn studio-btn-primary min-h-[38px] py-1 px-3.5 text-xs"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {flippedCardId === activeReviewCard.id ? 'إخفاء الإجابة' : 'اقلب البطاقة'}
                      </span>
                    </button>
                  </div>
                </div>

                <div
                  dir="ltr"
                  onClick={() =>
                    setFlippedCardId((prev) =>
                      prev === activeReviewCard.id ? null : activeReviewCard.id,
                    )
                  }
                  className="cursor-pointer rounded-xl border border-border-hairline bg-surface p-5 text-center space-y-2"
                >
                  <p className="text-xl sm:text-2xl font-extrabold text-ink font-latin">
                    <bdi dir="ltr">{activeReviewCard.frontEn}</bdi>
                  </p>
                  {activeReviewCard.ipa ? (
                    <p className="text-xs font-mono text-primary">
                      <bdi dir="ltr">{activeReviewCard.ipa}</bdi>
                    </p>
                  ) : null}

                  {flippedCardId === activeReviewCard.id ? (
                    <div
                      dir="rtl"
                      className="pt-3 mt-3 border-t border-border-hairline space-y-1.5 text-center animate-accordion-down"
                    >
                      <p className="text-base sm:text-lg font-extrabold text-primary">
                        {activeReviewCard.backAr}
                      </p>
                      {activeReviewCard.exampleEn ? (
                        <p dir="ltr" className="text-xs sm:text-sm text-ink-muted font-latin">
                          {activeReviewCard.exampleEn}
                        </p>
                      ) : null}
                      {activeReviewCard.arabicContrastTip ? (
                        <p className="text-xs text-warning-hover font-semibold">
                          ملاحظة نطق: {activeReviewCard.arabicContrastTip}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <p dir="rtl" className="text-xs text-ink-muted pt-1">
                      اضغط على البطاقة لإظهار المعنى وتقييم تذكّرك
                    </p>
                  )}
                </div>

                {/* 4 FSRS Rating Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { rating: 1 as const, label: 'مرة أخرى', cls: 'studio-btn-danger' },
                      { rating: 2 as const, label: 'صعب', cls: 'studio-btn-warning' },
                      { rating: 3 as const, label: 'جيد', cls: 'bg-primary-tint border-primary-border text-primary' },
                      { rating: 4 as const, label: 'سهل', cls: 'bg-success-tint border-success-border text-success' },
                    ]
                  ).map((btn) => (
                    <button
                      key={btn.rating}
                      type="button"
                      onClick={() => handleRateCard(activeReviewCard, btn.rating)}
                      className={`studio-btn min-h-[42px] text-xs sm:text-sm font-bold ${btn.cls}`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border-strong bg-surface-muted/40 p-4 text-center space-y-1.5">
                <p className="text-sm font-bold text-ink">
                  {effectiveFsrsCards.length === 0
                    ? 'لا توجد بطاقات محفوظة بعد — اضغط على أي كلمة داخل ملفات الدراسة لحفظها في FSRS.'
                    : 'أحسنت! أتممت مراجعة جميع بطاقات FSRS المستحقة اليوم.'}
                </p>
                <p className="text-xs text-ink-muted">
                  إجمالي البطاقات المحفوظة: {effectiveFsrsCards.length} (متاح دائماً للتصدير بصيغة Anki CSV).
                </p>
              </div>
            )}
          </section>

          {/* 4. Periodic Spiral Checkpoints, Fluency A0->C1 Bridge & Level Capstone Exams Hub */}
          <section
            data-tour="profile-assessments-hub"
            aria-label="نقاط التحقق التراكمية وسُلّم الطلاقة نحو C1"
            className="studio-card p-4 sm:p-5 space-y-5"
          >
            {/* A0 -> C1 Complete Native Fluency Progression Ladder */}
            <div className="rounded-2xl border border-primary-border/70 bg-primary-tint/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">
                    خريطة الوصول للطلاقة الكاملة مع الأجانب (<bdi dir="ltr">A0 → B1 → B2 → C1</bdi>)
                  </h3>
                  <p className="text-xs text-ink-muted">
                    بعد تأسيس <bdi dir="ltr">A0–B1</bdi> تستمر الخطة مع فيديوهات وبودكاست الأجانب الحقيقية حتى طلاقة <bdi dir="ltr">C1</bdi> ({fluencyRoadmap.overallFluencyPct}%).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="studio-btn studio-btn-primary min-h-[38px] py-1.5 px-3 text-xs"
                >
                  افتح فيديوهات المحادثة التدرجية
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {fluencyRoadmap.tiers.map((tier) => (
                  <div
                    key={tier.level}
                    className={`rounded-xl border p-2.5 space-y-1 ${
                      tier.completed
                        ? 'border-success-border bg-success-tint/35'
                        : tier.level === fluencyRoadmap.currentFluencyLevel
                          ? 'border-primary bg-surface'
                          : 'border-border-hairline bg-surface/70'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <bdi dir="ltr" className="text-primary">{tier.level}</bdi>
                      <span className="tabular-nums text-ink-muted">{tier.completionPct}%</span>
                    </div>
                    <p className="text-[11px] font-bold text-ink line-clamp-1">{tier.titleAr}</p>
                    <p className="text-[10px] text-ink-muted tabular-nums">
                      فيديو: {tier.watchedCount} / {tier.videosCount}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                  <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span>نقاط التحقق التراكمية (<bdi dir="ltr">3, 6, 9, 12</bdi>) وامتحانات المستويات (<bdi dir="ltr">A0, A1, A2/B1</bdi>)</span>
                </h3>
                <p className="text-xs sm:text-sm text-ink-muted">
                  تقييمات تراكمية متدرجة وامتحانات شاملة من ٤ أقسام (استماع + قراءة + محادثة AI + تحريري) بشهادة إتقان عند <bdi dir="ltr">&gt;= 75%</bdi>.
                </p>
              </div>
            </div>

            {lockNoticeAr ? (
              <div
                role="status"
                className="rounded-xl border border-warning-border bg-warning-tint px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink flex items-center justify-between gap-2"
              >
                <span>{lockNoticeAr}</span>
                <button
                  type="button"
                  onClick={() => setLockNoticeAr(null)}
                  className="studio-btn min-h-[32px] py-1 px-2.5 text-xs"
                >
                  إغلاق
                </button>
              </div>
            ) : null}

            {/* 4 Periodic Checkpoints Grid */}
            <div className="space-y-2.5">
              <h4 className="text-sm font-extrabold text-ink">
                أولاً: نقاط التحقق التراكمية (بعد الدروس ٣، ٦، ٩، ١٢)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PERIODIC_CHECKPOINT_QUIZZES.map((cp) => {
                  const unlocked = isCheckpointUnlocked(state, cp.afterLessonOrder);
                  const prog = state.checkpointProgress?.[cp.id];
                  const legacyProg = state.quizProgress[cp.id];
                  const bestScore = prog?.bestScorePct ?? legacyProg?.bestScorePct;
                  const passed = Boolean(prog?.passed || legacyProg?.completed);
                  return (
                    <div
                      key={cp.id}
                      className={`studio-card p-4 flex flex-col justify-between gap-3 ${
                        !unlocked
                          ? 'studio-card-locked'
                          : passed
                            ? 'border-success-border bg-success-tint/15'
                            : ''
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                            بعد الدرس {cp.afterLessonOrder}
                          </span>
                          {!unlocked ? (
                            <span className="studio-badge bg-surface text-ink-muted border-border-strong text-[11px]">
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              <span>مقفول</span>
                            </span>
                          ) : passed ? (
                            <span className="studio-badge bg-success-tint text-success border-success-border text-[11px] tabular-nums">
                              مجتاز {bestScore ?? 75}%
                            </span>
                          ) : null}
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-ink leading-snug">
                          {cp.titleAr}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!unlocked) {
                            setLockNoticeAr(
                              `تُفتح نقطة التحقق ${cp.checkpointNumber} بعد إتقان الدروس 1–${cp.afterLessonOrder}.`,
                            );
                            return;
                          }
                          if (onStartCheckpointQuiz) {
                            onStartCheckpointQuiz(cp.id);
                          } else {
                            setInlineAssessmentRunner({ mode: 'checkpoints', id: cp.id });
                          }
                        }}
                        className={`studio-btn min-h-[40px] w-full text-xs ${
                          unlocked ? 'studio-btn-primary' : ''
                        }`}
                      >
                        {unlocked ? (
                          <span>{passed ? 'مراجعة نقطة التحقق' : 'ابدأ نقطة التحقق'}</span>
                        ) : (
                          <span>يُفتح بعد الدرس {cp.afterLessonOrder}</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Comprehensive Capstone Level Exams */}
            <div className="space-y-2.5 pt-2 border-t border-border-hairline">
              <h4 className="text-sm font-extrabold text-ink">
                ثانياً: امتحانات المستويات الشاملة (<bdi dir="ltr">Capstone Level Exams</bdi>)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {CAPSTONE_LEVEL_EXAMS.map((exam) => {
                  const unlocked = isCapstoneUnlocked(state, exam.levelGroup);
                  const capProg = state.capstoneExams?.[exam.id];
                  return (
                    <div
                      key={exam.id}
                      className={`studio-card p-4 flex flex-col justify-between gap-3 ${
                        !unlocked
                          ? 'studio-card-locked'
                          : capProg?.passed
                            ? 'border-success-border bg-success-tint/15'
                            : 'border-primary-border/80'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
                            <bdi dir="ltr">Capstone {exam.levelLabel}</bdi>
                          </span>
                          {!unlocked ? (
                            <span className="studio-badge bg-surface text-ink-muted border-border-strong text-xs">
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              <span>مقفول</span>
                            </span>
                          ) : capProg?.passed ? (
                            <span className="studio-badge bg-success-tint text-success border-success-border text-xs tabular-nums">
                              <Award className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>شهادة {capProg.bestScorePct}%</span>
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-primary">جاهز للاجتياز</span>
                          )}
                        </div>
                        <p className="text-sm font-extrabold text-ink leading-snug">
                          {exam.titleAr}
                        </p>
                        <div className="flex flex-wrap gap-1.5 text-[11px] text-ink-muted">
                          <span className="studio-badge bg-surface-muted border-border-hairline">استماع</span>
                          <span className="studio-badge bg-surface-muted border-border-hairline">قراءة</span>
                          <span className="studio-badge bg-surface-muted border-border-hairline">محادثة AI</span>
                          <span className="studio-badge bg-surface-muted border-border-hairline">تحريري</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!unlocked) {
                            const maxLesson =
                              exam.coveredLessonOrders[exam.coveredLessonOrders.length - 1];
                            setLockNoticeAr(
                              `يُفتح امتحان مستوى ${exam.levelLabel} الشامل بعد إتقان الدروس 1–${maxLesson}.`,
                            );
                            return;
                          }
                          if (onStartCapstoneExam) {
                            onStartCapstoneExam(exam.id);
                          } else {
                            setInlineAssessmentRunner({ mode: 'capstone', id: exam.id });
                          }
                        }}
                        className={`studio-btn min-h-[42px] w-full text-xs sm:text-sm ${
                          unlocked ? 'studio-btn-primary' : ''
                        }`}
                      >
                        {unlocked ? (
                          <span>
                            {capProg?.passed
                              ? `مراجعة شهادة ${exam.levelLabel}`
                              : `ابدأ امتحان ${exam.levelLabel} الشامل`}
                          </span>
                        ) : (
                          <span>
                            يُفتح بعد الدرس{' '}
                            {exam.coveredLessonOrders[exam.coveredLessonOrders.length - 1]}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Standalone Inline Runner Fallback if Parent did not pass onStartCheckpointQuiz / onStartCapstoneExam */}
            {inlineAssessmentRunner ? (
              <div className="pt-4 border-t border-border-hairline space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary">
                    وضع التقييم المدمج المباشر
                  </span>
                  <button
                    type="button"
                    onClick={() => setInlineAssessmentRunner(null)}
                    className="studio-btn min-h-[36px] py-1 px-3 text-xs"
                  >
                    إغلاق التقييم
                  </button>
                </div>
                <QuizEngine
                  appState={state}
                  quizProgress={state.quizProgress}
                  audio={state.settings.audio}
                  initialAssessmentMode={inlineAssessmentRunner.mode}
                  activeCheckpointId={
                    inlineAssessmentRunner.mode === 'checkpoints'
                      ? inlineAssessmentRunner.id
                      : undefined
                  }
                  activeCapstoneId={
                    inlineAssessmentRunner.mode === 'capstone'
                      ? inlineAssessmentRunner.id
                      : undefined
                  }
                  onSaveQuizProgress={onSaveQuizProgress ?? (() => {})}
                  onSaveCheckpointProgress={onSaveCheckpointProgress}
                  onSaveCapstoneProgress={onSaveCapstoneProgress}
                  onClose={() => setInlineAssessmentRunner(null)}
                />
              </div>
            ) : null}
          </section>

          {/* 5. Time Spent by Skill & Recent Days Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="studio-card p-4 sm:p-5 space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>توزيع ساعات ودقائق استخدامك للموقع حسب القسم</span>
                </h3>
              </div>

              <div className="space-y-3.5">
                {BUCKET_META.map((bucket) => {
                  const secs = telemetry?.byBucketSeconds?.[bucket.id] ?? 0;
                  const pct =
                    totalActiveSeconds > 0
                      ? Math.round((secs / totalActiveSeconds) * 100)
                      : 0;
                  return (
                    <div key={bucket.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="inline-flex items-center gap-2 font-bold text-ink">
                          <span
                            aria-hidden="true"
                            className={`h-2.5 w-2.5 rounded-full shrink-0 ${bucket.barClass}`}
                          />
                          <span>{bucket.labelAr}</span>
                        </span>
                        <span className="text-xs font-semibold text-ink-muted tabular-nums">
                          {formatDurationAr(secs)} · <bdi dir="ltr">{pct}%</bdi>
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={bucket.labelAr}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                        className="h-2.5 rounded-full bg-surface-subtle overflow-hidden"
                      >
                        <div
                          className={`h-full rounded-full progress-bar-fill ${bucket.barClass}`}
                          style={{ width: `${Math.max(pct, secs > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="studio-card p-4 sm:p-5 space-y-4 lg:col-span-5">
              <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>سجل الساعات اليومي الفعلي</span>
              </h3>

              {recentDays.length > 0 ? (
                <div className="space-y-3">
                  {recentDays.map(([dateStr, secs]) => (
                    <div key={dateStr} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <bdi dir="ltr" className="font-mono font-bold text-ink">
                          {dateStr}
                        </bdi>
                        <span className="text-xs font-semibold text-ink-muted tabular-nums">
                          {formatDurationAr(secs)}
                        </span>
                      </div>
                      <AnimatedProgressBar
                        valuePct={Math.round((secs / maxDaySeconds) * 100)}
                        label={`وقت الدراسة ليوم ${dateStr}`}
                        heightClass="h-2.5"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-muted leading-relaxed">
                  يبدأ العداد التلقائي بحساب دقائقك وساعاتك الفعلية فور تنقلك بين الدروس، الفيديو، الكتب، والاختبارات.
                </p>
              )}

              {(Object.values(telemetry?.videoWatchLogs ?? {}).length > 0 ||
                (telemetry?.recentEvents ?? []).length > 0) ? (
                <div className="pt-3 border-t border-border-hairline space-y-2">
                  <p className="text-xs font-extrabold text-ink">
                    آخر الفيديوهات والنشاطات التي يراقبها AI ({telemetry?.completedChallengeIds?.length ?? 0} تحديات):
                  </p>
                  <div className="space-y-1.5">
                    {Object.values(telemetry?.videoWatchLogs ?? {})
                      .sort((a, b) => b.lastWatchedAt.localeCompare(a.lastWatchedAt))
                      .slice(0, 3)
                      .map((log) => (
                        <div
                          key={log.resourceId}
                          className="rounded-lg bg-surface-muted/50 border border-border-hairline px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]"
                        >
                          <span className="font-semibold text-ink truncate">{log.titleAr}</span>
                          <span className="text-primary font-bold tabular-nums shrink-0">
                            {log.watchPct}%
                          </span>
                        </div>
                      ))}
                    {(telemetry?.recentEvents ?? []).slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-lg bg-surface-muted/30 px-2.5 py-1 flex items-center justify-between gap-2 text-[11px] text-ink-muted"
                      >
                        <span className="truncate">{ev.titleAr}</span>
                        {ev.detailAr ? (
                          <span className="font-semibold text-ink shrink-0">{ev.detailAr}</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          </div>

          {/* 6. All 12 Downloadable Study Workbooks PDF Archive + Free Books & Global Platforms Library */}
          <div data-tour="profile-workbooks-archive" className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* All 12 Study Workbooks PDF Archive */}
            <section
              aria-label="أرشيف ملفات الدراسة PDF للـ 12 درساً"
              className="studio-card p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <FileDown className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>ملفات الدراسة والتمارين ودليل الموقع (<bdi dir="ltr">PDF</bdi>)</span>
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => downloadSiteGuidePdf({ userName: state.settings.userName })}
                    className="studio-btn studio-btn-primary min-h-[36px] py-1 px-3 text-[11px]"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تحميل دليل شرح الموقع PDF</span>
                  </button>
                  {(['all', 'A0', 'A1', 'A2', 'B1'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={workbookCefrFilter === lvl}
                      onClick={() => setWorkbookCefrFilter(lvl)}
                      className={`studio-btn min-h-[34px] py-1 px-2.5 text-[11px] ${
                        workbookCefrFilter === lvl ? 'is-selected' : ''
                      }`}
                    >
                      {lvl === 'all' ? 'الكل' : lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="studio-scroll-strip overflow-y-auto overflow-x-hidden space-y-2 max-h-96 pe-1">
                {filteredWorkbooks.map((wb) => {
                  const matchedLesson = INTERACTIVE_LESSONS.find(
                    (l) => l.id === wb.lessonId,
                  );
                  const gate = state.lessonGates?.[wb.lessonId];
                  const isDone = Boolean(
                    gate?.quizPassed ||
                      (state.completedLessonIds ?? []).includes(wb.lessonId),
                  );
                  return (
                    <div
                      key={wb.lessonId}
                      className="rounded-xl border border-border-hairline bg-surface-muted/40 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs sm:text-sm font-bold text-ink truncate">
                          {wb.orderIndex}. {wb.titleAr}
                        </p>
                        <p className="text-xs text-ink-muted tabular-nums">
                          <bdi dir="ltr">{wb.cefrLevel}</bdi> · <bdi dir="ltr">{wb.roleplayMission.domainTag}</bdi>{' '}
                          {isDone ?'· متقن':''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => downloadWorkbookPdf(wb)}
                          className="studio-btn min-h-[38px] py-1 px-2.5 text-xs bg-surface border-primary-border text-primary"
                        >
                          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>تحميل PDF</span>
                        </button>
                        {matchedLesson ? (
                          <button
                            type="button"
                            onClick={() => onOpenLessonPage(matchedLesson, 2)}
                            className="studio-btn min-h-[38px] py-1 px-2.5 text-xs"
                          >
                            فتح
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Real Open Books, PDFs & Global Web Platforms Library */}
            <section
              aria-label="مكتبة الكتب والملفات المجانية والمنصات العالمية"
              className="studio-card p-4 sm:p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>الكتب المجانية والمنصات المفتوحة ({FREE_ENGLISH_BOOKS_LIBRARY.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="studio-btn studio-btn-ghost min-h-[38px] py-1 px-2.5 text-xs text-primary shrink-0"
                >
                  افتح الاستوديو الكامل
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={bookSearch}
                  onChange={(e) => setBookSearch(e.target.value)}
                  placeholder="ابحث (Cambridge, BBC, Breaking News, VOA, YouGlish)..."
                  aria-label="البحث في مكتبة الكتب والمنصات المجانية"
                  className="studio-input min-h-[38px] text-xs flex-1 min-w-[10rem]"
                />
                <div className="flex flex-wrap gap-1">
                  {(['all', 'A0', 'A1', 'A2', 'B1'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={bookCefrFilter === lvl}
                      onClick={() => setBookCefrFilter(lvl)}
                      className={`studio-btn min-h-[36px] py-1 px-2 text-[11px] ${
                        bookCefrFilter === lvl ? 'is-selected' : ''
                      }`}
                    >
                      {lvl === 'all' ? 'الكل' : lvl}
                    </button>
                  ))}
                </div>
              </div>

              {postVideoList.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-ink-muted">نتائج اختبارات الفهم بعد الفيديو:</p>
                  {postVideoList.slice(0, 3).map((check) => (
                    <div
                      key={check.resourceId}
                      className="rounded-xl border border-border-hairline bg-surface-muted/40 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-ink truncate">{check.videoTitleAr}</span>
                      <span
                        className={`studio-badge text-xs tabular-nums shrink-0 ${
                          check.passed
                            ? 'bg-success-tint text-success border-success-border'
                            : 'bg-warning-tint text-warning-hover border-warning-border'
                        }`}
                      >
                        {check.scorePct}% {check.passed ?'مفهوم':'للمراجعة'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="studio-scroll-strip overflow-y-auto overflow-x-hidden space-y-2 max-h-80 pe-1">
                {filteredBooks.map((book) => {
                  const isRead = readBookIds.has(book.id);
                  return (
                    <div
                      key={book.id}
                      className="rounded-xl border border-border-hairline bg-surface-muted/35 px-3.5 py-2.5 flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <a
                          href={book.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs sm:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1 max-w-full truncate"
                        >
                          <span className="truncate">{book.titleAr}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                        <p className="text-xs text-ink-muted">
                          <bdi dir="ltr">{book.cefrLevel}</bdi> · {book.sourceName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBookRead(book.id)}
                        className={`studio-btn min-h-[38px] py-1 px-2.5 text-xs shrink-0 ${
                          isRead ? 'is-selected' : ''
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isRead ?'مقروء':'علّم كمقروء'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-border-hairline flex flex-wrap items-center gap-2">
                {QUIZZES.slice(0, 3).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onOpenQuiz(q.id)}
                    className="studio-btn min-h-[38px] py-1 px-3 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{q.titleAr}</span>
                  </button>
                ))}
                <span className="text-xs text-ink-muted ms-auto flex items-center gap-1.5">
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{CURRICULUM_RESOURCES.length} مرجع فيديو</span>
                </span>
              </div>
            </section>
          </div>
        </>
      ) : (
        /* Inline Settings, AI Gateways, Backup & Supabase Cloud Sync */
        <SetupModal
          isOpen
          inlineMode
          initialSection={initialSettingsSection}
          state={state}
          strictStepLock={state.strictStepLock ?? true}
          onClose={() => setSubView('achievements')}
          onApplySettings={onApplySettings}
          onUpdateAudioSettings={onUpdateAudioSettings}
          onToggleStrictStepLock={onToggleStrictStepLock}
          onUpdatePlaylistLimit={onUpdatePlaylistLimit}
          onUpdateVideoTimeLimit={onUpdateVideoTimeLimit}
          onAddCustomResource={onAddCustomResource}
          onRemoveCustomResource={onRemoveCustomResource}
          onImportBackup={onImportBackup}
          onResetAll={onResetAll}
          cloudConnected={Boolean(cloudUser)}
          cloudIsAnonymous={Boolean(cloudUser?.is_anonymous)}
          cloudUserEmail={cloudUser?.email ?? null}
          cloudSyncStatus={cloudSyncStatus}
          cloudLastSyncedAt={cloudLastSyncedAt}
          cloudConfigVersion={cloudConfigVersion}
          onCloudConfigUpdated={onCloudConfigUpdated}
          onCloudSignIn={onCloudSignIn}
          onCloudSignUp={onCloudSignUp}
          onCloudStartInstantSync={onCloudStartInstantSync}
          onCloudLinkEmail={onCloudLinkEmail}
          onCloudSignOut={onCloudSignOut}
          onCloudPushNow={onCloudPushNow}
          onCloudPullNow={onCloudPullNow}
          onUpdateAiSettings={onUpdateAiSettings}
          onToggleMoaLite={onToggleMoaLite}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onSubmitPlacementAnswers={onSubmitPlacementAnswers}
          onReorderPlanByProgress={onReorderPlanByProgress}
        />
      )}
    </div>
  );
}

export default ProfilePage;
