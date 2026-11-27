import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Briefcase,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  CloudOff,
  Compass,
  FastForward,
  GraduationCap,
  Headphones,
  Keyboard,
  ListChecks,
  Lock,
  PlaySquare,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  UserCheck,
  Volume2,
} from 'lucide-react';
import type {
  LearnerProgressReport,
  LearningGoal,
  UserSettings,
} from '@/types/coach';
import { getAiProviderById } from '@/data/aiProviders';
import { LEARNING_GOAL_METADATA } from '@/data/curriculum';
import {
  getSelectedVoiceLabelAr,
  resolveNeuralFemaleVoice,
} from '@/utils/audio';
import { formatArabicDate, type ScheduleMetrics } from '@/utils/scheduler';
import { startAppOnboardingTour } from '@/utils/guidedTour';

export type ActiveTab =
  | 'today'
  | 'lessons'
  | 'studio'
  | 'quiz'
  | 'phonetics'
  | 'typing'
  | 'work'
  | 'ai'
  | 'timeline'
  | 'profile';

export type CloudSyncStatus = 'local' | 'ready' | 'syncing' | 'synced' | 'error';

export interface HeaderStatsProps {
  settings: UserSettings;
  metrics: ScheduleMetrics;
  progressReport?: LearnerProgressReport;
  strictStepLock?: boolean;
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  onOpenAiInfo?: () => void;
  onOpenSetup: () => void;
  onOpenCloudSetup?: () => void;
  onStartGuidedTour?: () => void;
  cloudConnected?: boolean;
  cloudIsAnonymous?: boolean;
  cloudUserEmail?: string | null;
  cloudSyncStatus?: CloudSyncStatus;
  onChangeSimulatedDate: (isoDate: string) => void;
  onConfirmTomorrowStart: () => void;
  onRescheduleDelay: (mode: 'auto_overdue' | 'simulate_delay') => void;
}

const QUICK_SIMULATION_DATES: Array<{
  iso: string;
  labelAr: string;
  hintAr: string;
}> = [
  { iso: '2026-11-27', labelAr: '٢٧ نوفمبر (التحضير)', hintAr: 'اليوم التمهيدي قبل البداية' },
  { iso: '2026-11-28', labelAr: 'بدء الخطة 28 نوفمبر', hintAr: 'انطلاق اليوم الأول' },
  { iso: '2026-12-05', labelAr: '٥ ديسمبر (بداية أ٢)', hintAr: 'انطلاق الأسبوع الثاني' },
  { iso: '2026-12-15', labelAr: '١٥ ديسمبر (أسبوع ٣)', hintAr: 'اختبار منتصف الخطة' },
  { iso: '2026-12-25', labelAr: '٢٥ ديسمبر (اليوم ٢٨)', hintAr: 'اختبار الختام وضغط الطوارئ' },
];

export function HeaderStats({
  settings,
  metrics,
  progressReport,
  strictStepLock = true,
  activeTab,
  onChangeTab,
  onOpenAiInfo,
  onOpenSetup,
  onOpenCloudSetup,
  onStartGuidedTour,
  cloudConnected,
  cloudIsAnonymous = false,
  cloudUserEmail,
  cloudSyncStatus = 'local',
  onChangeSimulatedDate,
  onConfirmTomorrowStart,
  onRescheduleDelay,
}: HeaderStatsProps) {
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const tabTrackRef = useRef<HTMLDivElement | null>(null);
  const [activePillRect, setActivePillRect] = useState<{
    offsetFromRight: number;
    width: number;
    ready: boolean;
  }>({ offsetFromRight: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const updatePill = () => {
      const track = tabTrackRef.current;
      if (!track) return;
      const activeBtn = track.querySelector<HTMLElement>(
        '[role="tab"][aria-selected="true"]',
      );
      if (!activeBtn) return;
      const trackRect = track.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setActivePillRect({
        offsetFromRight: Math.max(0, trackRect.right - btnRect.right),
        width: btnRect.width,
        ready: btnRect.width > 0,
      });
    };

    updatePill();
    const ro =
      typeof ResizeObserver !== 'undefined' && tabTrackRef.current
        ? new ResizeObserver(() => updatePill())
        : null;
    if (ro && tabTrackRef.current) {
      ro.observe(tabTrackRef.current);
    }
    window.addEventListener('resize', updatePill);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updatePill);
    };
  }, [activeTab]);

  useEffect(() => {
    const activeBtn = tabTrackRef.current?.querySelector<HTMLElement>(
      '[role="tab"][aria-selected="true"]',
    );
    activeBtn?.scrollIntoView?.({
      behavior: 'smooth',
      inline: 'nearest',
      block: 'nearest',
    });
  }, [activeTab]);

  const hasOverdue = metrics.overdueTasks > 0;
  const isCloudConnected = cloudConnected ?? Boolean(cloudUserEmail);
  const cloudStatusLabel = isCloudConnected
    ? cloudSyncStatus === 'syncing'
      ? 'جاري المزامنة...'
      : cloudSyncStatus === 'error'
        ? 'تعذرت المزامنة'
        : cloudIsAnonymous
          ? 'محفوظ سحابياً'
          : 'متصل بـ Supabase'
    : cloudSyncStatus === 'ready'
      ? 'فعّل المزامنة'
      : 'محلي';

  const isMasteryMode = settings.masteryMode !== false;
  const daysRemaining = metrics.daysRemaining ?? metrics.daysUntilInterview;
  const optionalDateEstimateText =
    daysRemaining === 0
      ? 'تاريخ التقدير الحالي'
      : daysRemaining === 1
        ? 'تقدير يوم واحد متبقٍ'
        : `تقدير اختياري: ${daysRemaining} يوم`;

  const resolvedGoal = (settings.learningGoal ??
    settings.interviewType ??
    'daily_fluency') as LearningGoal;
  const goalLabel = LEARNING_GOAL_METADATA[resolvedGoal]?.shortAr ?? 'تعلم الإنجليزية';
  const displayName = settings.userName || settings.studentName || 'حسام';
  const cefrLevel = progressReport?.currentCefrLevel ?? 'A0';
  const cefrLabelAr = progressReport?.currentCefrLabelAr ?? 'A0 · التأسيس من الصفر';
  const overallSuccessRatePct = progressReport?.overallSuccessRatePct ?? 0;
  const unlockedStepNumber = progressReport?.unlockedStepNumber ?? 1;
  const totalStepsCount = progressReport?.totalStepsCount ?? 12;
  const voicePreference = settings.audio?.voicePreference ?? 'female';
  const neuralVoice = resolveNeuralFemaleVoice(
    settings.audio?.accent ?? 'en-US',
    settings.audio?.preferredNeuralVoiceId,
  );
  const voiceLabelAr = getSelectedVoiceLabelAr(
    settings.audio?.accent ?? 'en-US',
    settings.audio?.preferredVoiceName,
    settings.audio?.preferredNeuralVoiceId,
  );
  const activeAiProvider = getAiProviderById(settings.aiTutor?.providerId ?? 'auto');
  const activeAiModel = settings.aiTutor?.model || activeAiProvider.defaultModel;
  const targetDate = settings.targetDate ?? settings.interviewDate ?? '2026-12-26';

  return (
    <header className="md:sticky md:top-0 z-30 border-b border-border-hairline bg-surface/95 backdrop-blur-md">
      <div className="studio-container py-2 sm:py-2.5 space-y-2">
        {/* Compact Top Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold text-ink leading-tight truncate">
                أكاديمية {displayName} لتعلم الإنجليزية
              </h1>
              <p className="hidden sm:block text-[11px] text-ink-muted truncate">
                {goalLabel} · نهاية المسار بالإتقان والإنجاز ·{' '}
                <bdi dir="ltr">A0 → B1</bdi>
                {!isMasteryMode ? (
                  <>
                    {' '}
                    · <span className="text-ink-subtle">{optionalDateEstimateText}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {/* Essential Compact Status Pills & Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div
              data-tour="header-status-pills"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => onChangeTab('today')}
                title={
                  strictStepLock
                    ? `${cefrLabelAr} — نظام القفل المتسلسل مفعّل`
                    : `${cefrLabelAr} — مسار ١٢ خطوة`
                }
                className="studio-badge cursor-pointer bg-primary-tint text-primary border-primary-border tabular-nums hover:bg-primary-tint/80 transition-colors"
              >
                {strictStepLock ? (
                  <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                ) : null}
                <span>
                  <bdi dir="ltr">{cefrLevel}</bdi> · خطوة{' '}
                  <bdi dir="ltr">
                    {unlockedStepNumber}/{totalStepsCount}
                  </bdi>
                </span>
              </button>

              <span
                title="نسبة النجاح الإجمالية ونقاط الخبرة"
                className="studio-badge bg-success-tint text-success border-success-border tabular-nums"
              >
                <bdi dir="ltr">{overallSuccessRatePct}%</bdi> ·{' '}
                <bdi dir="ltr">{metrics.xpPoints ?? 0} XP</bdi>
              </span>

              <button
                type="button"
                onClick={() => onChangeTab('phonetics')}
                title={`صوت النطق النشط: ${voiceLabelAr}`}
                className="hidden md:inline-flex studio-badge cursor-pointer bg-surface-muted text-ink border-border-hairline hover:border-primary hover:text-primary transition-colors"
              >
                <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>
                  {voicePreference === 'female' ? (
                    <bdi dir="ltr">{neuralVoice.shortName}</bdi>
                  ) : (
                    'صوت تلقائي'
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => (onOpenAiInfo ? onOpenAiInfo() : onChangeTab('ai'))}
                title={`محرك المعلم الذكي النشط: ${activeAiProvider.nameEn} (${activeAiModel})`}
                className="hidden lg:inline-flex studio-badge cursor-pointer bg-primary-tint/70 text-primary border-primary-border hover:bg-primary-tint transition-colors"
              >
                <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <bdi dir="ltr">{activeAiProvider.nameEn}</bdi> ·{' '}
                  <bdi dir="ltr" className="font-mono text-[10px] opacity-90">
                    {activeAiModel}
                  </bdi>
                </span>
              </button>

              <button
                type="button"
                onClick={() => (onOpenCloudSetup ? onOpenCloudSetup() : onOpenSetup())}
                title={
                  isCloudConnected
                    ? cloudUserEmail
                      ? `مزامنة سحابية نشطة للحساب ${cloudUserEmail}`
                      : 'المزامنة السحابية التلقائية نشطة على Supabase'
                    : 'اضغط لربط حساب Supabase والمزامنة السحابية'
                }
                className={`studio-badge cursor-pointer transition-colors ${
                  isCloudConnected
                    ? cloudSyncStatus === 'error'
                      ? 'bg-warning-tint text-warning-hover border-warning-border'
                      : 'bg-success-tint text-success border-success-border'
                    : cloudSyncStatus === 'ready'
                      ? 'bg-primary-tint text-primary border-primary-border'
                      : 'bg-surface-muted text-ink-muted border-border-strong hover:border-primary hover:text-primary'
                }`}
              >
                {isCloudConnected || cloudSyncStatus === 'ready' ? (
                  <Cloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{cloudStatusLabel}</span>
              </button>
            </div>

            <button
              type="button"
              data-tour="header-tour-launcher"
              aria-label="بدء جولة تعريفية تفاعلية للموقع"
              title="بدء جولة تعريفية تفاعلية للموقع"
              onClick={() => (onStartGuidedTour ?? startAppOnboardingTour)()}
              className="studio-btn py-1 px-2.5 text-xs border-primary-border bg-primary-tint/70 text-primary hover:bg-primary-tint hover:border-primary"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>جولة إرشادية</span>
            </button>

            <button
              type="button"
              aria-expanded={simulatorOpen}
              onClick={() => setSimulatorOpen((prev) => !prev)}
              className={`studio-btn py-1 px-2.5 text-xs ${
                simulatorOpen
                  ? 'is-selected'
                  : hasOverdue
                    ? 'studio-btn-warning'
                    : ''
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">محاكي الأيام</span>
              <span className="sm:hidden">التواريخ</span>
              {hasOverdue ? (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white tabular-nums">
                  {metrics.overdueTasks}
                </span>
              ) : null}
              {simulatorOpen ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSetup}
              className="studio-btn py-1 px-2.5 text-xs"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">الإعدادات والمصادر</span>
              <span className="sm:hidden">الإعدادات</span>
            </button>
          </div>
        </div>

        {/* Single-Line Scrollable Navigation Tabs with Morphing Sliding Pill */}
        <nav
          data-tour="header-nav-tabs"
          aria-label="أقسام المنصة الرئيسية"
          role="tablist"
          className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-xl bg-surface-muted p-1 border border-border-hairline"
        >
          <div ref={tabTrackRef} className="relative flex items-center gap-1 min-w-max">
            {activePillRect.ready ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 start-0 rounded-[var(--radius-md)] bg-primary-tint border border-primary shadow-[inset_0_0_0_1px_var(--primary)] transition-[transform,width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  width: `${activePillRect.width}px`,
                  transform: `translate3d(-${activePillRect.offsetFromRight}px, 0, 0)`,
                }}
              />
            ) : null}

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'today'}
              onClick={() => onChangeTab('today')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'today'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>اليوم مع معلمك</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'lessons'}
              onClick={() => onChangeTab('lessons')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'lessons'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الدروس</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'studio'}
              onClick={() => onChangeTab('studio')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'studio'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <PlaySquare className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الكتب والفيديو</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'quiz'}
              onClick={() => onChangeTab('quiz')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'quiz'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الاختبارات</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'phonetics'}
              onClick={() => onChangeTab('phonetics')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'phonetics'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>مختبر الأصوات</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'typing'}
              onClick={() => onChangeTab('typing')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'typing'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <Keyboard className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الكتابة السريعة</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'work'}
              onClick={() => onChangeTab('work')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'work'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                شغلي والنسب <bdi dir="ltr">%</bdi>
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ai'}
              onClick={() => onChangeTab('ai')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'ai'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <Bot className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                المعلم الذكي <bdi dir="ltr">AI</bdi>
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'timeline'}
              onClick={() => onChangeTab('timeline')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'timeline'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <ListChecks className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>الخطة الكاملة</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              onClick={() => onChangeTab('profile')}
              className={`relative z-10 studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                activeTab === 'profile'
                  ? activePillRect.ready
                    ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                    : 'is-selected'
                  : 'studio-btn-ghost'
              }`}
            >
              <UserCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>ملفي وساعاتي</span>
            </button>
          </div>
        </nav>

        {/* Always-Visible Slim Overdue Alert Strip (only when overdue exists) */}
        {hasOverdue && !simulatorOpen ? (
          <div className="rounded-xl border border-warning-border bg-warning-tint/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-ink">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
              <span>
                رُصدت {metrics.overdueTasks} مهام متأخرة عن تاريخ{' '}
                <bdi dir="ltr">{settings.currentDate}</bdi>
              </span>
            </span>
            <button
              type="button"
              onClick={() => onRescheduleDelay('auto_overdue')}
              className="studio-btn studio-btn-primary py-1 px-3 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>أعد جدولة المتأخرة ({metrics.overdueTasks})</span>
            </button>
          </div>
        ) : null}

        {/* Collapsible Simulator + Delay Drawer */}
        {simulatorOpen ? (
          <div
            className={`rounded-2xl border p-3.5 space-y-3 transition-colors ${
              hasOverdue
                ? 'border-warning-border bg-warning-tint/65'
                : 'border-border-strong bg-surface-muted/85'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                  <CalendarClock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {isMasteryMode ? (
                    <span>
                      نهاية المسار بالإتقان والإنجاز (<bdi dir="ltr">A0 → B1</bdi>)
                    </span>
                  ) : (
                    <span>
                      تقدير هدف اختياري: <bdi dir="ltr">{targetDate}</bdi> ({optionalDateEstimateText})
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>
                    التفرغ: {settings.dailyHours} ساعات/يوم (سعة {metrics.dailyCapacityMinutes} د)
                  </span>
                </span>
                <span className="tabular-nums">
                  الإنجاز:{' '}
                  <strong className="text-ink">
                    <bdi dir="ltr">{metrics.completionPct}%</bdi>
                  </strong>{' '}
                  (<bdi dir="ltr">{metrics.completedTasks} / {metrics.totalTasks}</bdi>)
                </span>
              </div>
              {metrics.delayedTasks > 0 && !hasOverdue ? (
                <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums">
                  {metrics.delayedTasks} مهام مؤجلة ومُعاد توزيعها
                </span>
              ) : !hasOverdue ? (
                <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                  الجدول منضبط
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink">
                    <CalendarDays className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <span>التاريخ النشط / محاكي التقدم:</span>
                  </span>
                  <span className="studio-badge bg-surface text-ink border-border-strong tabular-nums">
                    {formatArabicDate(settings.currentDate)} ·{' '}
                    <bdi dir="ltr">{settings.currentDate}</bdi>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {QUICK_SIMULATION_DATES.map((item) => {
                    const isActive = settings.currentDate === item.iso;
                    const isConfirmTomorrow = item.iso === '2026-11-28';
                    return (
                      <button
                        key={item.iso}
                        type="button"
                        title={item.hintAr}
                        aria-pressed={isActive}
                        onClick={() =>
                          isConfirmTomorrow
                            ? onConfirmTomorrowStart()
                            : onChangeSimulatedDate(item.iso)
                        }
                        className={`studio-btn text-xs py-1.5 px-2.5 ${
                          isActive ? 'is-selected' : ''
                        }`}
                      >
                        {item.labelAr}
                      </button>
                    );
                  })}

                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted ms-1">
                    <span>تاريخ مخصص:</span>
                    <input
                      type="date"
                      dir="ltr"
                      aria-label="تاريخ محاكاة مخصص"
                      value={settings.currentDate}
                      onChange={(e) => {
                        if (e.target.value) onChangeSimulatedDate(e.target.value);
                      }}
                      className="studio-input py-1 px-2 text-xs w-auto tabular-nums"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {hasOverdue ? (
                  <button
                    type="button"
                    onClick={() => onRescheduleDelay('auto_overdue')}
                    className="studio-btn studio-btn-primary text-xs shadow-sm"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>أعد جدولة المتأخرة ({metrics.overdueTasks})</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() =>
                    onRescheduleDelay(hasOverdue ? 'auto_overdue' : 'simulate_delay')
                  }
                  className="studio-btn studio-btn-warning text-xs"
                >
                  <FastForward className="h-4 w-4" aria-hidden="true" />
                  <span>
                    <bdi dir="ltr">Simulate / Report Delay</bdi> — أعد جدولة المواعيد
                  </span>
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export default HeaderStats;
