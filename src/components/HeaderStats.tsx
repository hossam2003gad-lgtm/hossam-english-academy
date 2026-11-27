import {
  AlertTriangle,
  Award,
  Bot,
  Briefcase,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Cloud,
  CloudOff,
  FastForward,
  GraduationCap,
  Headphones,
  ListChecks,
  Lock,
  PlaySquare,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  LearnerProgressReport,
  LearningGoal,
  UserSettings,
} from '@/types/coach';
import { getAiProviderById } from '@/data/aiProviders';
import { LEARNING_GOAL_METADATA } from '@/data/curriculum';
import { getSelectedVoiceLabelAr } from '@/utils/audio';
import { formatArabicDate, type ScheduleMetrics } from '@/utils/scheduler';

export type ActiveTab =
  | 'today'
  | 'work'
  | 'timeline'
  | 'phonetics'
  | 'studio'
  | 'quiz'
  | 'ai';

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
  cloudConnected,
  cloudIsAnonymous = false,
  cloudUserEmail,
  cloudSyncStatus = 'local',
  onChangeSimulatedDate,
  onConfirmTomorrowStart,
  onRescheduleDelay,
}: HeaderStatsProps) {
  const completedHours = Math.round((metrics.completedMinutes / 60) * 10) / 10;
  const totalHours = Math.round((metrics.totalMinutes / 60) * 10) / 10;
  const hasOverdue = metrics.overdueTasks > 0;
  const isCloudConnected = cloudConnected ?? Boolean(cloudUserEmail);
  const cloudStatusLabel = isCloudConnected
    ? cloudSyncStatus === 'syncing'
      ? 'جاري المزامنة مع Supabase...'
      : cloudSyncStatus === 'error'
        ? 'Supabase · تعذرت المزامنة'
        : cloudIsAnonymous
          ? 'محفوظ سحابياً (Supabase)'
          : 'متصل بـ Supabase'
    : cloudSyncStatus === 'ready'
      ? 'Supabase جاهز · فعّل المزامنة'
      : 'حفظ محلي';
  const daysRemaining = metrics.daysRemaining ?? metrics.daysUntilInterview;
  const countdownText =
    daysRemaining === 0
      ? 'يوم الهدف والتقييم النهائي!'
      : daysRemaining === 1
        ? 'يوم واحد متبقٍ'
        : `${daysRemaining} أيام متبقية`;

  const resolvedGoal = (settings.learningGoal ??
    settings.interviewType ??
    'daily_fluency') as LearningGoal;
  const goalLabel = `هدف: ${LEARNING_GOAL_METADATA[resolvedGoal]?.shortAr ?? 'تعلم الإنجليزية'}`;
  const displayName = settings.userName || settings.studentName || 'حسام';
  const cefrLevel = progressReport?.currentCefrLevel ?? 'A0';
  const cefrLabelAr = progressReport?.currentCefrLabelAr ?? 'A0 · التأسيس من الصفر';
  const overallSuccessRatePct = progressReport?.overallSuccessRatePct ?? 0;
  const unlockedStepNumber = progressReport?.unlockedStepNumber ?? 1;
  const totalStepsCount = progressReport?.totalStepsCount ?? 12;
  const voicePreference = settings.audio?.voicePreference ?? 'female';
  const voiceLabelAr = getSelectedVoiceLabelAr(
    settings.audio?.accent ?? 'en-US',
    settings.audio?.preferredVoiceName,
  );
  const activeAiProvider = getAiProviderById(settings.aiTutor?.providerId ?? 'auto');
  const activeAiModel = settings.aiTutor?.model || activeAiProvider.defaultModel;
  /** Resolved target date — use targetDate if available, fall back to interviewDate */
  const targetDate = settings.targetDate ?? settings.interviewDate ?? '2026-12-26';

  return (
    <header className="border-b border-border-hairline bg-surface/95 backdrop-blur-sm">
      <div className="studio-container py-4 sm:py-5 space-y-4">
        {/* Top Masthead Row */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-extrabold text-ink leading-snug">
                  مرحباً {displayName} — خطتك لتعلم الإنجليزية
                </h1>
              </div>
              <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                {goalLabel}
              </span>
              <span
                title={cefrLabelAr}
                className="studio-badge bg-slate-tint text-slate-accent border-border-strong font-extrabold"
              >
                المستوى: <bdi dir="ltr">{cefrLevel}</bdi>
              </span>
              <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums">
                نسبة نجاحي: <bdi dir="ltr">{overallSuccessRatePct}%</bdi>
              </span>
              <button
                type="button"
                onClick={() => onChangeTab('today')}
                title={
                  strictStepLock
                    ? 'نظام القفل المتسلسل مفعّل — افتح مسار الخطوات'
                    : 'مسار التعلم من ١٢ خطوة'
                }
                className="studio-badge cursor-pointer bg-primary-tint text-primary border-primary-border tabular-nums hover:bg-primary-tint/80 transition-colors"
              >
                {strictStepLock ? (
                  <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                ) : null}
                <span>
                  الخطوة <bdi dir="ltr">{unlockedStepNumber}/{totalStepsCount}</bdi>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTab('phonetics')}
                title={`صوت النطق النشط: ${voiceLabelAr}`}
                className="studio-badge cursor-pointer bg-surface-muted text-ink border-border-hairline hover:border-primary hover:text-primary transition-colors"
              >
                <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>
                  صوت المعلمة: {voicePreference === 'female' ? 'أنثى' : 'تلقائي'}
                </span>
              </button>
              <span className="studio-badge bg-warning-tint text-warning border-warning-border tabular-nums">
                <bdi dir="ltr">{metrics.xpPoints ?? 0} XP</bdi>
              </span>
              <button
                type="button"
                onClick={() => (onOpenAiInfo ? onOpenAiInfo() : onChangeTab('ai'))}
                title={`محرك المعلم الذكي النشط: ${activeAiProvider.nameEn} (${activeAiModel}) — اضغط لمعرفة كيف يعمل مجاناً`}
                className="studio-badge cursor-pointer bg-primary-tint/70 text-primary border-primary-border hover:bg-primary-tint transition-colors"
              >
                <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <bdi dir="ltr">{activeAiProvider.nameEn}</bdi> ·{' '}
                  <bdi dir="ltr" className="font-mono text-[11px]">
                    {activeAiModel}
                  </bdi>{' '}
                  · مجاني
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
                      ? 'bg-warning-tint text-warning-hover border-warning-border hover:bg-warning-tint'
                      : 'bg-success-tint text-success border-success-border hover:bg-primary-tint'
                    : cloudSyncStatus === 'ready'
                      ? 'bg-primary-tint text-primary border-primary-border hover:bg-primary-tint/80'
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
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              أكاديمية حسام الشخصية لمدة <bdi dir="ltr">4</bdi> أسابيع من الصفر (<bdi dir="ltr">A0</bdi>)
              حتى <bdi dir="ltr">B1</bdi> عبر مسار خطوة بخطوة، بوابة تصحيح <bdi dir="ltr">AI</bdi>،
              صوت معلمة أنثى واضح، ومراجع يوتيوب صافية.
            </p>
          </div>

          {/* Primary Navigation Tabs + Setup Trigger */}
          <div className="flex flex-wrap items-center gap-2">
            <nav
              aria-label="أقسام المنصة الرئيسية"
              role="tablist"
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-surface-muted p-1 border border-border-hairline"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'today'}
                onClick={() => onChangeTab('today')}
                className={`studio-btn text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                  activeTab === 'today' ? 'is-selected' : 'studio-btn-ghost'
                }`}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>اليوم مع معلمك</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'timeline'}
                onClick={() => onChangeTab('timeline')}
                className={`studio-btn text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                  activeTab === 'timeline' ? 'is-selected' : 'studio-btn-ghost'
                }`}
              >
                <ListChecks className="h-4 w-4" aria-hidden="true" />
                <span>الخطة الكاملة</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'phonetics'}
                onClick={() => onChangeTab('phonetics')}
                className={`studio-btn text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                  activeTab === 'phonetics' ? 'is-selected' : 'studio-btn-ghost'
                }`}
              >
                <Headphones className="h-4 w-4" aria-hidden="true" />
                <span>مختبر الأصوات</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'work'}
                onClick={() => onChangeTab('work')}
                className={`studio-btn text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                  activeTab === 'work' ? 'is-selected' : 'studio-btn-ghost'
                }`}
              >
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                <span>شغلي والنسب %</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'studio'}
                onClick={() => onChangeTab('studio')}
                className={`studio-btn text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                  activeTab === 'studio' ? 'is-selected' : 'studio-btn-ghost'
                }`}
              >
                <PlaySquare className="h-4 w-4" aria-hidden="true" />
                <span>استوديو الفيديو</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'quiz'}
                onClick={() => onChangeTab('quiz')}
                className={`studio-btn text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                  activeTab === 'quiz' ? 'is-selected' : 'studio-btn-ghost'
                }`}
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>الاختبارات</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'ai'}
                onClick={() => onChangeTab('ai')}
                className={`studio-btn text-xs sm:text-sm py-1.5 px-3 border-transparent ${
                  activeTab === 'ai' ? 'is-selected' : 'studio-btn-ghost'
                }`}
              >
                <Bot className="h-4 w-4" aria-hidden="true" />
                <span>المعلم الذكي <bdi dir="ltr">AI</bdi></span>
              </button>
            </nav>

            <button
              type="button"
              onClick={onOpenSetup}
              className="studio-btn text-xs sm:text-sm py-2 px-3.5"
            >
              <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>الإعدادات والمصادر</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* 1. Target Date Countdown */}
          <div className="studio-card p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">العد التنازلي للهدف</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-tint text-primary">
                <CalendarClock className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
              {countdownText}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-ink-muted">
              <span>
                التاريخ المستهدف: <strong className="text-ink">{formatArabicDate(targetDate)}</strong>
              </span>
              <bdi dir="ltr" className="font-semibold text-primary tabular-nums">
                {targetDate}
              </bdi>
            </div>
          </div>

          {/* 2. Overall Completion */}
          <div className="studio-card p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">نسبة الإنجاز الكلية</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-success-tint text-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
                {metrics.completionPct}%
              </span>
              <span className="text-xs font-semibold text-ink-muted tabular-nums">
                {metrics.completedTasks} / {metrics.totalTasks} مهمة
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={metrics.completionPct}
              aria-label="نسبة إنجاز خطة حسام التعليمية"
              className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
            >
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${metrics.completionPct}%` }}
              />
            </div>
            <p className="text-[11px] text-ink-subtle tabular-nums">
              أُنجز <strong className="text-ink">{completedHours}</strong> من أصل{' '}
              <strong className="text-ink">{totalHours}</strong> ساعة تعلم
            </p>
          </div>

          {/* 3. Daily Hours Target */}
          <div className="studio-card p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">هدف التفرغ اليومي</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-tint text-slate-accent">
                <Clock className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
                {settings.dailyHours}
              </span>
              <span className="text-sm font-bold text-ink-muted">ساعات / يوم</span>
            </div>
            <div className="text-xs text-ink-muted tabular-nums space-y-0.5">
              <p>
                السعة اليومية: <strong className="text-ink">{metrics.dailyCapacityMinutes}</strong> د
                (سقف طوارئ <strong className="text-ink">{metrics.maxDailyCapacityMinutes}</strong> د)
              </p>
              <p className="text-[11px] text-ink-subtle">
                بداية الخطة: {formatArabicDate(settings.startDate)} (<bdi dir="ltr">{settings.startDate}</bdi>)
              </p>
            </div>
          </div>

          {/* 4. Learner Success Rate, CEFR & Quiz Average */}
          <div className="studio-card p-3.5 sm:p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-ink-muted">نسبة نجاحي والمستوى</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-warning-tint text-warning">
                <Award className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
                {overallSuccessRatePct}%
              </span>
              <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px] tabular-nums">
                <bdi dir="ltr">{cefrLevel}</bdi> · خطوة {unlockedStepNumber}/{totalStepsCount}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-ink-subtle tabular-nums">
                متوسط الاختبارات: <strong className="text-ink">{metrics.averageQuizScorePct}%</strong> (
                {metrics.completedQuizzesCount}/{metrics.totalQuizzesCount})
              </span>
              <button
                type="button"
                onClick={() => onChangeTab('quiz')}
                className="text-xs font-bold text-primary hover:underline shrink-0"
              >
                افتح الاختبارات
              </button>
            </div>
          </div>
        </div>

        {/* Prominent Delay Rescheduler + Date Simulation Switcher Bar */}
        <div
          className={`rounded-2xl border p-3.5 sm:p-4 transition-colors ${
            hasOverdue
              ? 'border-warning-border bg-warning-tint/65'
              : 'border-border-strong bg-surface-muted/75'
          }`}
        >
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            {/* Simulated / Active Date Switcher */}
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-ink">
                  <CalendarDays className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>التاريخ النشط / محاكي التقدم:</span>
                </span>
                <span className="studio-badge bg-surface text-ink border-border-strong tabular-nums">
                  {formatArabicDate(settings.currentDate)} ·{' '}
                  <bdi dir="ltr">{settings.currentDate}</bdi>
                </span>
                {hasOverdue ? (
                  <span className="studio-badge bg-warning text-primary-foreground tabular-nums">
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      رُصدت {metrics.overdueTasks} مهام متأخرة عن الموعد
                    </span>
                  </span>
                ) : metrics.delayedTasks > 0 ? (
                  <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums">
                    {metrics.delayedTasks} مهام مؤجلة ومُعاد توزيعها
                  </span>
                ) : (
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                    الجدول منضبط
                  </span>
                )}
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

            {/* Prominent Simulate / Report Delay Action Bar */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {hasOverdue ? (
                <button
                  type="button"
                  onClick={() => onRescheduleDelay('auto_overdue')}
                  className="studio-btn studio-btn-primary text-xs sm:text-sm shadow-sm"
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
                className="studio-btn studio-btn-warning text-xs sm:text-sm"
              >
                <FastForward className="h-4 w-4" aria-hidden="true" />
                <span>
                  <bdi dir="ltr">Simulate / Report Delay</bdi> — أعد جدولة المواعيد
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default HeaderStats;
