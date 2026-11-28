import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bot,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  Cloud,
  CloudOff,
  Compass,
  FastForward,
  FileDown,
  Keyboard,
  MessageSquare,
  Moon,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  UserCheck,
  Volume2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { downloadSiteGuidePdf } from '@/utils/workbookPdf';
import type {
  DailyMood,
  EntryRole,
  LearnerProgressReport,
  LearningGoal,
  StreakFreezeState,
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
  | 'typing'
  | 'profile'
  | 'lessons'
  | 'studio'
  | 'quiz'
  | 'phonetics'
  | 'work'
  | 'ai'
  | 'timeline';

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
  /** v2 optional enhancements */
  fsrsDueCount?: number;
  streakDays?: number;
  streakFreeze?: StreakFreezeState;
  dailyMood?: DailyMood;
  theme?: 'light' | 'dark';
  onToggleTheme?: (nextTheme: 'light' | 'dark') => void;
  onChangeDailyMood?: (mood: DailyMood) => void;
  onOpenFsrsReview?: () => void;
  onOpenLiveVoice?: () => void;
  activeRole?: EntryRole;
  hasTeacherAlert?: boolean;
  teacherUpdatesCount?: number;
  onOpenTeacherMessages?: () => void;
  onSwitchRole?: () => void;
}

const THEME_STORAGE_KEY = 'hossam-english-theme';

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

interface NavTabItem {
  id: 'today' | 'typing' | 'profile';
  labelAr: string;
  Icon: LucideIcon;
}

const PRIMARY_NAV_TABS: NavTabItem[] = [
  { id: 'today', labelAr: '١. حصتي الآن', Icon: Sparkles },
  { id: 'typing', labelAr: '٢. الكيبورد السريع', Icon: Keyboard },
  { id: 'profile', labelAr: '٣. تقدمي والامتحانات الشاملة', Icon: Award },
];

function readInitialTheme(): 'light' | 'dark' {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark') return 'dark';
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
        ? 'dark'
        : 'light';
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

function applyThemeToDocument(nextTheme: 'light' | 'dark') {
  if (typeof document !== 'undefined') {
    if (nextTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', nextTheme === 'dark' ? '#0b1220' : '#1d4ed8');
    }
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    }
  } catch {
    // Ignore storage errors
  }
}

export function HeaderStats({
  settings,
  metrics,
  progressReport,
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
  theme,
  onToggleTheme,
  activeRole = 'student',
  hasTeacherAlert = false,
  teacherUpdatesCount = 0,
  onOpenTeacherMessages,
  onSwitchRole,
}: HeaderStatsProps) {
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [internalTheme, setInternalTheme] = useState<'light' | 'dark'>(readInitialTheme);

  const resolvedTheme = theme ?? internalTheme;

  useEffect(() => {
    if (theme) {
      applyThemeToDocument(theme);
    }
  }, [theme]);

  const tabTrackRef = useRef<HTMLDivElement | null>(null);
  const toolsButtonRef = useRef<HTMLButtonElement | null>(null);
  const toolsPopoverRef = useRef<HTMLDivElement | null>(null);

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
      if (!activeBtn) {
        setActivePillRect({ offsetFromRight: 0, width: 0, ready: false });
        return;
      }
      const trackRect = track.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      setActivePillRect({
        offsetFromRight: Math.max(0, trackRect.right - btnRect.right),
        width: btnRect.width,
        ready: btnRect.width > 0,
      });
    };

    updatePill();
    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        if (!cancelled) updatePill();
      });
    }

    const ro =
      typeof ResizeObserver !== 'undefined' && tabTrackRef.current
        ? new ResizeObserver(() => updatePill())
        : null;
    if (ro && tabTrackRef.current) {
      ro.observe(tabTrackRef.current);
    }
    window.addEventListener('resize', updatePill);
    return () => {
      cancelled = true;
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

  useEffect(() => {
    if (!toolsMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (
        toolsPopoverRef.current?.contains(target) ||
        toolsButtonRef.current?.contains(target)
      ) {
        return;
      }
      setToolsMenuOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setToolsMenuOpen(false);
        toolsButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [toolsMenuOpen]);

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

  const handleToggleThemeClick = () => {
    const nextTheme: 'light' | 'dark' = resolvedTheme === 'dark' ? 'light' : 'dark';
    setInternalTheme(nextTheme);
    applyThemeToDocument(nextTheme);
    onToggleTheme?.(nextTheme);
  };

  return (
    <header className="md:sticky md:top-0 z-30 border-b border-border-hairline bg-surface/95 backdrop-blur-md">
      <div className="studio-container py-2.5 space-y-2.5">
        {/* Row 1: Calm Minimal Top Bar — Brand | Status + 3 Controls */}
        <div className="relative flex flex-wrap items-center justify-between gap-2.5">
          {/* Zone 1 (Start in RTL): Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold text-ink leading-tight truncate">
                أكاديمية {displayName} لتعلم الإنجليزية
              </h1>
              <p className="hidden sm:block text-xs text-ink-muted truncate">
                {goalLabel} · نهاية المسار بالإتقان والإنجاز ·{' '}
                <bdi dir="ltr">A0 → B1</bdi>
                {!isMasteryMode ? (
                  <>
                    {' '}
                    · <span className="text-ink-muted">{optionalDateEstimateText}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>

          {/* Zone 2 & 3: Compact Level Indicator + ONLY 3 Clean Controls */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            <div
              data-tour="header-status-pills"
              className="flex items-center gap-2"
            >
              <span className="hidden md:inline-flex items-center rounded-full border border-border-hairline bg-surface-muted px-3 py-1 text-xs font-bold text-ink-muted tabular-nums">
                <bdi dir="ltr">{cefrLevel}</bdi> · درس{' '}
                <bdi dir="ltr">
                  {unlockedStepNumber}/{totalStepsCount}
                </bdi>
              </span>

              {/* Light / Dark Focus Toggle */}
              <button
                type="button"
                onClick={handleToggleThemeClick}
                aria-pressed={resolvedTheme === 'dark'}
                aria-label={
                  resolvedTheme === 'dark'
                    ? 'التبديل إلى الوضع النهاري'
                    : 'التبديل إلى وضع التركيز الداكن'
                }
                title={resolvedTheme === 'dark' ? 'الوضع النهاري الهادئ' : 'وضع التركيز الليلي'}
                className="studio-btn min-h-[38px] py-1 px-2.5 rounded-full text-xs font-bold"
              >
                {resolvedTheme === 'dark' ? (
                  <Sun className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {resolvedTheme === 'dark' ? 'نهاري' : 'داكن'}
                </span>
              </button>
            </div>

            {/* Teacher Chat & Resources Indicator Pill */}
            <button
              type="button"
              data-testid="header-nahool-summon-btn"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('hea:summon-nahool'));
                }
              }}
              title="استدعاء نحول للمحادثة الصوتية والتحكم الذكي بالموقع"
              className="studio-btn min-h-[38px] py-1 px-2.5 rounded-full text-xs font-extrabold border-warning-border bg-warning-tint text-warning-hover hover:bg-warning/20 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>نحول · صوت وتحكم</span>
            </button>

            {teacherUpdatesCount > 0 ? (
              <button
                type="button"
                data-testid="header-teacher-messages-pill"
                onClick={() => {
                  if (onOpenTeacherMessages) {
                    onOpenTeacherMessages();
                  } else {
                    onChangeTab('today');
                  }
                }}
                title="عرض شات المعلم والمصادر المضافة في الرئيسية"
                className="studio-btn min-h-[38px] py-1 px-2.5 rounded-full text-xs font-bold border-primary-border bg-primary-tint text-primary whitespace-nowrap"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>رسائل المعلم</span>
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground tabular-nums">
                  {teacherUpdatesCount}
                </span>
              </button>
            ) : null}

            {/* Teacher / Role Switcher Pill */}
            {onSwitchRole ? (
              <button
                type="button"
                data-tour="header-switch-role"
                onClick={onSwitchRole}
                title={
                  activeRole === 'teacher'
                    ? 'الوضع الحالي: المعلم المشرف — اضغط لتبديل الدور'
                    : 'تبديل الدور للدخول كطالب أو معلم مشرف'
                }
                className={`studio-btn min-h-[38px] py-1.5 px-3 rounded-full text-xs font-bold whitespace-nowrap ${
                  hasTeacherAlert
                    ? 'border-primary-border bg-primary-tint text-primary'
                    : ''
                }`}
              >
                <UserCheck className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>المعلم / تبديل الدور</span>
                {hasTeacherAlert ? (
                  <span
                    className="inline-flex h-2 w-2 rounded-full bg-primary ring-2 ring-primary/25 shrink-0"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            ) : null}

            {/* Guided Tour Replay */}
            <button
              type="button"
              data-tour="header-tour-launcher"
              aria-label="بدء جولة تعريفية تفاعلية للموقع"
              title="بدء جولة تعريفية تفاعلية للموقع"
              onClick={() => (onStartGuidedTour ?? startAppOnboardingTour)()}
              className="studio-btn min-h-[38px] py-1.5 px-3 text-xs border-primary-border bg-primary-tint text-primary font-bold whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>جولة إرشادية</span>
            </button>

            {/* Zone 3: الإعدادات والأدوات Popover */}
            <button
              ref={toolsButtonRef}
              type="button"
              aria-expanded={toolsMenuOpen}
              aria-haspopup="menu"
              onClick={() => setToolsMenuOpen((prev) => !prev)}
              className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs whitespace-nowrap ${
                toolsMenuOpen || simulatorOpen
                  ? 'is-selected'
                  : hasOverdue
                    ? 'studio-btn-warning'
                    : ''
              }`}
            >
              <SlidersHorizontal
                className="h-3.5 w-3.5 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>الإعدادات والأدوات</span>
              {hasOverdue ? (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white tabular-nums">
                  {metrics.overdueTasks}
                </span>
              ) : null}
              {toolsMenuOpen ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Progressive Disclosure Popover for Tools & Settings */}
          {toolsMenuOpen ? (
            <div
              ref={toolsPopoverRef}
              role="menu"
              aria-label="قائمة الإعدادات والأدوات"
              className="absolute inset-x-0 sm:inset-x-auto sm:end-0 top-full mt-2 sm:w-80 z-40 rounded-2xl border border-border-strong bg-surface p-2.5 shadow-[var(--shadow-modal)] space-y-1.5 animate-accordion-down"
            >
              <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-border-hairline">
                <span className="text-xs font-extrabold text-ink">أدوات المعلم والإعدادات</span>
                <button
                  type="button"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    if (onOpenCloudSetup) {
                      onOpenCloudSetup();
                    } else {
                      onOpenSetup();
                    }
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-ink-muted hover:text-primary cursor-pointer"
                >
                  {isCloudConnected || cloudSyncStatus === 'ready' ? (
                    <Cloud className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                  ) : (
                    <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{cloudStatusLabel}</span>
                </button>
              </div>

              <button
                type="button"
                role="menuitem"
                title={`صوت النطق النشط: ${voiceLabelAr}`}
                onClick={() => {
                  setToolsMenuOpen(false);
                  onChangeTab('phonetics');
                }}
                className="w-full min-h-[44px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Volume2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    صوت المعلمة:{' '}
                    <strong className="text-ink">
                      {voicePreference === 'female' ? (
                        <bdi dir="ltr">{neuralVoice.shortName}</bdi>
                      ) : (
                        'صوت تلقائي'
                      )}
                    </strong>
                  </span>
                </span>
                <span className="text-xs text-primary font-bold shrink-0">تغيير</span>
              </button>

              <button
                type="button"
                role="menuitem"
                title={`محرك المعلم الذكي النشط: ${activeAiProvider.nameEn} (${activeAiModel})`}
                onClick={() => {
                  setToolsMenuOpen(false);
                  if (onOpenAiInfo) {
                    onOpenAiInfo();
                  } else {
                    onChangeTab('ai');
                  }
                }}
                className="w-full min-h-[44px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Bot className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    الموجّه والذكاء الاصطناعي:{' '}
                    <bdi dir="ltr" className="font-bold text-primary">
                      {activeAiProvider.nameEn}
                    </bdi>
                  </span>
                </span>
                <bdi dir="ltr" className="font-mono text-xs text-ink-muted truncate max-w-[7rem]">
                  {activeAiModel}
                </bdi>
              </button>

              <button
                type="button"
                role="menuitem"
                aria-expanded={simulatorOpen}
                onClick={() => {
                  setSimulatorOpen((prev) => !prev);
                  setToolsMenuOpen(false);
                }}
                className={`w-full min-h-[44px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold transition-colors cursor-pointer ${
                  simulatorOpen
                    ? 'bg-primary-tint text-primary'
                    : hasOverdue
                      ? 'bg-warning-tint text-warning-hover hover:opacity-95'
                      : 'text-ink hover:bg-surface-muted'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>محاكي الأيام</span>
                  {hasOverdue ? (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white tabular-nums">
                      {metrics.overdueTasks}
                    </span>
                  ) : null}
                </span>
                <span className="text-xs text-ink-muted tabular-nums">
                  <bdi dir="ltr">{settings.currentDate}</bdi>
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setToolsMenuOpen(false);
                  downloadSiteGuidePdf({ userName: settings.userName });
                }}
                className="w-full min-h-[44px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <FileDown className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>دليل شرح الموقع الكامل</span>
                </span>
                <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[10px]">
                  <bdi dir="ltr">PDF</bdi>
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setToolsMenuOpen(false);
                  onOpenSetup();
                }}
                className="w-full min-h-[44px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-start text-xs font-semibold text-ink hover:bg-surface-muted transition-colors cursor-pointer border-t border-border-hairline pt-2.5"
              >
                <span className="inline-flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>الإعدادات والكتب</span>
                </span>
                <span className="text-xs text-ink-muted">المفاتيح والمزامنة</span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Row 2: Calm 3-Tab Navigation with Morphing Sliding Pill */}
        <nav
          data-tour="header-nav-tabs"
          aria-label="أقسام المنصة الرئيسية"
          role="tablist"
          className="studio-scroll-strip rounded-xl bg-surface-muted px-1.5 border border-border-hairline"
        >
          <div ref={tabTrackRef} className="relative flex items-center gap-1.5 min-w-max sm:w-full">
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

            {PRIMARY_NAV_TABS.map(({ id, labelAr, Icon }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setToolsMenuOpen(false);
                    onChangeTab(id);
                  }}
                  className={`relative z-10 studio-btn min-h-[44px] sm:flex-1 snap-start shrink-0 whitespace-nowrap gap-2 text-xs sm:text-sm py-2 px-4 border-transparent ${
                    isSelected
                      ? activePillRect.ready
                        ? '!bg-transparent !border-transparent !shadow-none text-primary font-extrabold'
                        : 'is-selected'
                      : 'studio-btn-ghost text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{labelAr}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Always-Visible Slim Overdue Alert Strip (only when overdue exists) */}
        {hasOverdue && !simulatorOpen ? (
          <div className="rounded-xl border border-warning-border bg-warning-tint px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 font-bold text-ink">
              <AlertTriangle className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
              <span>
                رُصدت {metrics.overdueTasks} مهام متأخرة عن تاريخ{' '}
                <bdi dir="ltr">{settings.currentDate}</bdi>
              </span>
            </span>
            <button
              type="button"
              onClick={() => onRescheduleDelay('auto_overdue')}
              className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-3 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>أعد جدولة المتأخرة ({metrics.overdueTasks})</span>
            </button>
          </div>
        ) : null}

        {/* Collapsible Simulator + Delay Drawer */}
        {simulatorOpen ? (
          <div
            className={`rounded-2xl border p-4 space-y-3 transition-colors ${
              hasOverdue
                ? 'border-warning-border bg-warning-tint'
                : 'border-border-strong bg-surface-muted'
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

              <div className="flex items-center gap-2">
                {metrics.delayedTasks > 0 && !hasOverdue ? (
                  <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums">
                    {metrics.delayedTasks} مهام مؤجلة ومُعاد توزيعها
                  </span>
                ) : !hasOverdue ? (
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                    الجدول منضبط
                  </span>
                ) : null}

                <button
                  type="button"
                  aria-label="إغلاق محاكي الأيام"
                  onClick={() => setSimulatorOpen(false)}
                  className="studio-btn min-h-[36px] py-1 px-2.5 text-xs"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إغلاق</span>
                </button>
              </div>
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

                <div className="flex flex-wrap items-center gap-2">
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
                        className={`studio-btn min-h-[40px] text-xs py-1.5 px-3 ${
                          isActive ? 'is-selected' : ''
                        }`}
                      >
                        {item.labelAr}
                      </button>
                    );
                  })}

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-muted ms-1">
                    <span>تاريخ مخصص:</span>
                    <input
                      type="date"
                      dir="ltr"
                      aria-label="تاريخ محاكاة مخصص"
                      value={settings.currentDate}
                      onChange={(e) => {
                        if (e.target.value) onChangeSimulatedDate(e.target.value);
                      }}
                      className="studio-input py-1.5 px-2.5 text-xs w-auto min-h-[40px] tabular-nums"
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {hasOverdue ? (
                  <button
                    type="button"
                    onClick={() => onRescheduleDelay('auto_overdue')}
                    className="studio-btn studio-btn-primary min-h-[44px] text-xs shadow-sm"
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
                  className="studio-btn studio-btn-warning min-h-[44px] text-xs"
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
