import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  Compass,
  Copy,
  FileDown,
  Film,
  GraduationCap,
  HardDrive,
  KeyRound,
  Layers,
  Link2,
  LogOut,
  Mic,
  Moon,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  Sun,
  Target,
  TrendingUp,
  UserCheck,
  Keyboard,
} from 'lucide-react';
import type {
  ActivityEventKind,
  AppState,
  EnglishLevel,
  TeacherDirective,
} from '@/types/coach';
import { ENGLISH_LEVEL_METADATA } from '@/data/curriculum';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import { TYPING_LESSONS } from '@/data/typingLessons';
import { isSupabaseConfigured } from '@/lib/supabase';
import { buildPathFromAppRoute } from '@/utils/appRouter';
import {
  fetchTeacherMonitorView,
  hashTeacherPin,
  rotateTeacherMonitorPin,
  submitTeacherDirectiveToCloud,
} from '@/utils/cloudSync';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startTeacherPortalGuidedTour,
} from '@/utils/guidedTour';
import {
  analyzeWeakSpots,
  applyTeacherDirectiveToState,
  createTeacherDirective,
  formatArabicDate,
  getDueFsrsCards,
  getLearnerProgressReport,
  getScheduleMetrics,
} from '@/utils/scheduler';
import {
  buildTeacherSummaryTextAr,
  downloadTeacherProgressPdf,
} from '@/utils/workbookPdf';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import type { TeacherMonitorSource } from '@/components/EntryRoleGate';

export interface TeacherMonitorPortalProps {
  studentState: AppState;
  source: TeacherMonitorSource;
  roomCode?: string;
  teacherPin?: string;
  teacherName?: string;
  lastSyncedAt?: string;
  theme?: 'light' | 'dark';
  onToggleTheme?: (nextTheme: 'light' | 'dark') => void;
  onUpdateStudentState: (nextState: AppState) => void;
  onRefreshFromCloud?: () => Promise<{
    ok: boolean;
    state?: AppState;
    errorAr?: string;
  }>;
  onSwitchToStudent: () => void;
  onSwitchRole?: () => void;
  onPinRotated?: (newPin: string, newPinHash: string) => void;
}

type InspectorTab = 'videos' | 'assessments' | 'timeline' | 'directive';

const FOCUS_SKILL_OPTIONS: string[] = [
  'نطق الحروف والأصوات (Phonics)',
  'المفردات وحفظ الكلمات (FSRS)',
  'الاستماع والفهم التفاعلي',
  'التحدث والمكالمة الصوتية الحية',
  'القواعد وبناء الجمل اليومية',
  'الكتابة السريعة بالكيبورد',
  'مصطلحات العمل والنسب المئوية (%)',
];

const EVENT_KIND_LABELS: Record<ActivityEventKind, string> = {
  video_progress: 'مشاهدة فيديو',
  video_completed: 'إتمام فيديو',
  book_read: 'قراءة كتاب',
  challenge_completed: 'تحدي تفاعلي',
  platform_visit: 'منصة خارجية',
  lesson_stage: 'مرحلة درس',
  quiz_completed: 'اختبار',
  typing_completed: 'كيبورد سريع',
  speaking_drill: 'تحدث ونطق',
  ai_tutor_turn: 'المعلم الذكي',
  plan_evolved: 'تطوير الخطة',
  tab_visit: 'تصفح قسم',
  teacher_directive: 'توجيه معلم',
};

function formatDurationAr(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  if (safe < 60) return `${safe} ثانية`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem > 0 ? `${mins} د ${rem} ث` : `${mins} دقيقة`;
}

function formatTimestampAr(iso?: string): string {
  if (!iso) return 'غير مسجل';
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(parsed));
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'true');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      return copied;
    }
  } catch {
    return false;
  }
  return false;
}

export function TeacherMonitorPortal({
  studentState,
  source,
  roomCode,
  teacherPin = '',
  teacherName: initialTeacherName,
  lastSyncedAt,
  theme = 'light',
  onToggleTheme,
  onUpdateStudentState,
  onRefreshFromCloud,
  onSwitchToStudent,
  onSwitchRole,
  onPinRotated,
}: TeacherMonitorPortalProps) {
  const [activeState, setActiveState] = useState<AppState>(studentState);
  const [activePin, setActivePin] = useState<string>(teacherPin);
  const [activeTab, setActiveTab] = useState<InspectorTab>('videos');
  const [timelineFilter, setTimelineFilter] = useState<
    'all' | ActivityEventKind
  >('all');

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshBanner, setRefreshBanner] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [copiedTarget, setCopiedTarget] = useState<
    'none' | 'whatsapp' | 'invite'
  >('none');

  // Directive composer state
  const orderedLessons = useMemo(
    () => [...INTERACTIVE_LESSONS].sort((a, b) => a.orderIndex - b.orderIndex),
    [],
  );
  const [teacherNameInput, setTeacherNameInput] = useState<string>(
    () =>
      initialTeacherName?.trim() ||
      studentState.teacherMonitor?.teacherNameAr?.trim() ||
      'المعلم المشرف',
  );
  const [messageAr, setMessageAr] = useState<string>('');
  const [priorityLessonId, setPriorityLessonId] = useState<string>(
    () => orderedLessons[0]?.id ?? 'lesson-1-alphabet-greetings',
  );
  const [focusSkillAr, setFocusSkillAr] = useState<string>(
    FOCUS_SKILL_OPTIONS[0],
  );
  const [recommendedLevel, setRecommendedLevel] = useState<'' | EnglishLevel>(
    '',
  );
  const [isSubmittingDirective, setIsSubmittingDirective] = useState(false);
  const [directiveFeedback, setDirectiveFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // PIN rotation state
  const [oldPinInput, setOldPinInput] = useState<string>('');
  const [newPinInput, setNewPinInput] = useState<string>('');
  const [confirmNewPinInput, setConfirmNewPinInput] = useState<string>('');
  const [isRotatingPin, setIsRotatingPin] = useState(false);
  const [pinFeedback, setPinFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    setActiveState(studentState);
  }, [studentState]);

  useEffect(() => {
    if (teacherPin) {
      setActivePin(teacherPin);
    }
  }, [teacherPin]);

  // Auto-trigger Teacher Portal Guided Tour on first visit
  useEffect(() => {
    if (hasSeenGuidedTour('teacher_portal')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenGuidedTour('teacher_portal') && !isGuidedTourActive()) {
        startTeacherPortalGuidedTour();
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, []);

  const effectiveRoomCode =
    roomCode?.trim() || activeState.teacherMonitor?.roomCode?.trim() || '';
  const cloudConfigured = isSupabaseConfigured();
  const studentName = activeState.settings.userName || 'حسام';

  const scheduleMetrics = useMemo(
    () => getScheduleMetrics(activeState),
    [activeState],
  );
  const progressReport = useMemo(
    () => getLearnerProgressReport(activeState),
    [activeState],
  );
  const weakSpotAnalysis = useMemo(
    () => analyzeWeakSpots(activeState),
    [activeState],
  );
  const dueFsrsCards = useMemo(
    () => getDueFsrsCards(activeState.fsrsCards ?? []),
    [activeState.fsrsCards],
  );
  const totalFsrsCards = activeState.fsrsCards?.length ?? 0;

  const activeMinutes = Math.round(
    (activeState.studyTelemetry?.totalActiveSeconds ?? 0) / 60,
  );
  const sessionsCount = activeState.studyTelemetry?.sessionsCount ?? 0;
  const activeDatesCount = activeState.studyTelemetry?.activeDates?.length ?? 0;

  const videoWatchLogs = useMemo(() => {
    return Object.values(activeState.studyTelemetry?.videoWatchLogs ?? {}).sort(
      (a, b) =>
        (Date.parse(b.lastWatchedAt || '') || 0) -
        (Date.parse(a.lastWatchedAt || '') || 0),
    );
  }, [activeState.studyTelemetry?.videoWatchLogs]);

  const postVideoChecks = activeState.studyTelemetry?.postVideoChecks ?? {};

  const { watched80PlusCount, inProgressVideosCount } = useMemo(() => {
    const completedSet = new Set(
      activeState.studyTelemetry?.completedVideoIds ?? [],
    );
    const counted80 = new Set<string>();
    let inProg = 0;

    for (const log of videoWatchLogs) {
      if (log.watchPct >= 80) {
        counted80.add(log.resourceId);
      } else if (log.watchPct > 0) {
        inProg += 1;
      }
    }
    for (const cid of completedSet) {
      counted80.add(cid);
    }

    return {
      watched80PlusCount: counted80.size,
      inProgressVideosCount: inProg,
    };
  }, [activeState.studyTelemetry?.completedVideoIds, videoWatchLogs]);

  const quizEntries = useMemo(() => {
    return Object.values(activeState.quizProgress ?? {}).sort(
      (a, b) =>
        (Date.parse(b.lastAttemptAt || '') || 0) -
        (Date.parse(a.lastAttemptAt || '') || 0),
    );
  }, [activeState.quizProgress]);

  const capstoneEntries = useMemo(
    () => Object.values(activeState.capstoneExams ?? {}),
    [activeState.capstoneExams],
  );
  const checkpointEntries = useMemo(
    () => Object.values(activeState.checkpointProgress ?? {}),
    [activeState.checkpointProgress],
  );
  const quizTitleMap = useMemo(
    () => new Map(QUIZZES.map((q) => [q.id, q.titleAr])),
    [],
  );

  const completedChallengeIds =
    activeState.studyTelemetry?.completedChallengeIds ?? [];
  const challengeScores = activeState.studyTelemetry?.challengeScores ?? {};
  const avgChallengeScorePct = useMemo(() => {
    const vals = Object.values(challengeScores).filter(
      (v) => typeof v === 'number' && Number.isFinite(v),
    );
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((sum, v) => sum + v, 0) / vals.length);
  }, [challengeScores]);

  const typingEntries = useMemo(() => {
    return Object.values(activeState.typingProgress ?? {}).sort(
      (a, b) => b.bestWpm - a.bestWpm,
    );
  }, [activeState.typingProgress]);
  const typingTitleMap = useMemo(
    () => new Map(TYPING_LESSONS.map((l) => [l.id, l.titleAr])),
    [],
  );
  const bestTypingWpm = useMemo(
    () => typingEntries.reduce((max, item) => Math.max(max, item.bestWpm), 0),
    [typingEntries],
  );
  const avgTypingAccuracy = useMemo(() => {
    if (typingEntries.length === 0) return 0;
    return Math.round(
      typingEntries.reduce((sum, item) => sum + item.bestAccuracyPct, 0) /
        typingEntries.length,
    );
  }, [typingEntries]);

  const pronunciationEntries = useMemo(
    () => Object.entries(activeState.pronunciationScores ?? {}),
    [activeState.pronunciationScores],
  );
  const recurringErrors = activeState.learnerMemory?.recurringErrors ?? [];

  const recentEvents = useMemo(() => {
    const raw = [...(activeState.studyTelemetry?.recentEvents ?? [])].sort(
      (a, b) =>
        (Date.parse(b.timestamp || '') || 0) -
        (Date.parse(a.timestamp || '') || 0),
    );
    if (timelineFilter === 'all') return raw;
    return raw.filter((evt) => evt.kind === timelineFilter);
  }, [activeState.studyTelemetry?.recentEvents, timelineFilter]);

  const directivesList = activeState.teacherDirectives ?? [];

  const inviteUrl = useMemo(() => {
    if (!effectiveRoomCode || typeof window === 'undefined') return '';
    return `${window.location.origin}${buildPathFromAppRoute({
      tab: 'today',
      entryRole: 'teacher',
      teacherRoom: effectiveRoomCode,
    })}`;
  }, [effectiveRoomCode]);

  const connectionMeta = useMemo(() => {
    if (source === 'cloud') {
      return {
        labelAr: 'مباشر عبر السحابة',
        badgeClass: 'border-success-border bg-success-tint text-success',
        Icon: Cloud,
      };
    }
    if (source === 'snapshot') {
      return {
        labelAr: 'نسخة سحابية منسوخة',
        badgeClass: 'border-primary-border bg-primary-tint text-primary',
        Icon: Share2,
      };
    }
    return {
      labelAr: 'المتصفح المحلي',
      badgeClass: 'border-border-strong bg-surface-muted text-ink-muted',
      Icon: HardDrive,
    };
  }, [source]);

  const handleRefreshStudent = async () => {
    setRefreshBanner(null);
    setIsRefreshing(true);
    try {
      if (onRefreshFromCloud) {
        const res = await onRefreshFromCloud();
        if (res.ok && res.state) {
          setActiveState(res.state);
          setRefreshBanner({
            ok: true,
            text: 'تم تحديث بيانات الطالب حسام بنجاح.',
          });
        } else {
          setRefreshBanner({
            ok: false,
            text: res.errorAr || 'تعذر تحديث البيانات من السحابة.',
          });
        }
        return;
      }

      if (source === 'cloud' && effectiveRoomCode && activePin && cloudConfigured) {
        const cloudRes = await fetchTeacherMonitorView(
          effectiveRoomCode,
          activePin,
        );
        if (cloudRes.ok && cloudRes.state) {
          const nextState: AppState = {
            ...cloudRes.state,
            teacherDirectives:
              cloudRes.teacherDirectives ?? cloudRes.state.teacherDirectives,
          };
          setActiveState(nextState);
          onUpdateStudentState(nextState);
          setRefreshBanner({
            ok: true,
            text: 'تم جلب أحدث بيانات الطالب حسام من السحابة.',
          });
        } else {
          setRefreshBanner({
            ok: false,
            text: cloudRes.errorAr || 'تعذر تحديث بيانات الغرفة السحابية.',
          });
        }
        return;
      }

      setActiveState(studentState);
      setRefreshBanner({
        ok: true,
        text: 'تم تحديث القراءة المحلية لبيانات الطالب حسام.',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCopyWhatsappSummary = async () => {
    const summaryText = buildTeacherSummaryTextAr(activeState);
    const ok = await copyTextSafely(summaryText);
    if (ok) {
      setCopiedTarget('whatsapp');
      window.setTimeout(() => setCopiedTarget('none'), 2200);
    }
  };

  const handleCopyInviteLink = async () => {
    if (!inviteUrl) return;
    const ok = await copyTextSafely(inviteUrl);
    if (ok) {
      setCopiedTarget('invite');
      window.setTimeout(() => setCopiedTarget('none'), 2200);
    }
  };

  const handleSendDirective = async (e: FormEvent) => {
    e.preventDefault();
    setDirectiveFeedback(null);

    const cleanMessage = messageAr.trim();
    if (!cleanMessage) {
      setDirectiveFeedback({
        ok: false,
        text: 'يرجى كتابة رسالة التوجيه أو الملاحظة للطالب حسام قبل الإرسال.',
      });
      return;
    }

    const cleanTeacherName = teacherNameInput.trim() || 'المعلم المشرف';
    const directive: TeacherDirective = createTeacherDirective({
      teacherName: cleanTeacherName,
      messageAr: cleanMessage,
      priorityLessonId: priorityLessonId || undefined,
      focusSkillAr: focusSkillAr.trim() || undefined,
      recommendedLevel: recommendedLevel || undefined,
    });

    setIsSubmittingDirective(true);
    try {
      const updatedLocal = applyTeacherDirectiveToState(activeState, directive);
      const nextState: AppState = {
        ...updatedLocal,
        teacherMonitor: updatedLocal.teacherMonitor
          ? {
              ...updatedLocal.teacherMonitor,
              teacherNameAr: cleanTeacherName,
              lastTeacherSeenAt: directive.createdAt,
            }
          : updatedLocal.teacherMonitor,
      };

      setActiveState(nextState);
      onUpdateStudentState(nextState);

      if (
        source === 'cloud' &&
        effectiveRoomCode &&
        activePin &&
        cloudConfigured
      ) {
        const cloudPush = await submitTeacherDirectiveToCloud(
          effectiveRoomCode,
          activePin,
          cleanTeacherName,
          directive,
        );
        if (cloudPush.ok) {
          const syncedDirectives = cloudPush.teacherDirectives ?? nextState.teacherDirectives;
          const syncedState: AppState = {
            ...nextState,
            teacherDirectives: syncedDirectives,
          };
          setActiveState(syncedState);
          onUpdateStudentState(syncedState);
          setDirectiveFeedback({
            ok: true,
            text: 'تم إرسال التوجيه وتحديث خطة حسام في السحابة والمنصة بنجاح.',
          });
        } else {
          setDirectiveFeedback({
            ok: false,
            text:
              cloudPush.errorAr ||
              'تم حفظ التوجيه محلياً، لكن تعذر إرساله للغرفة السحابية.',
          });
        }
      } else {
        setDirectiveFeedback({
          ok: true,
          text: 'تم إرسال التوجيه وتحديث خطة حسام بنجاح — سيظهر التكليف مباشرة في صفحته الرئيسية.',
        });
      }

      setMessageAr('');
    } finally {
      setIsSubmittingDirective(false);
    }
  };

  const handleRotatePin = async (e: FormEvent) => {
    e.preventDefault();
    setPinFeedback(null);

    const cleanOld = oldPinInput.trim() || activePin;
    const cleanNew = newPinInput.trim();
    const cleanConfirm = confirmNewPinInput.trim();

    if (!/^\d{4,6}$/.test(cleanNew)) {
      setPinFeedback({
        ok: false,
        text: 'يجب أن يتكون الرمز الجديد من ٤ إلى ٦ أرقام فقط.',
      });
      return;
    }
    if (cleanNew !== cleanConfirm) {
      setPinFeedback({
        ok: false,
        text: 'الرمز الجديد وتأكيده غير متطابقين.',
      });
      return;
    }

    setIsRotatingPin(true);
    try {
      const newHash = await hashTeacherPin(cleanNew);

      if (source === 'cloud' && effectiveRoomCode && cloudConfigured) {
        const res = await rotateTeacherMonitorPin(
          effectiveRoomCode,
          cleanOld,
          cleanNew,
        );
        if (!res.ok) {
          setPinFeedback({
            ok: false,
            text: res.errorAr || 'تعذر تحديث الرمز السري في السحابة.',
          });
          return;
        }
      }

      const nextState: AppState = {
        ...activeState,
        teacherMonitor: activeState.teacherMonitor
          ? {
              ...activeState.teacherMonitor,
              teacherPinHash: newHash,
            }
          : undefined,
        updatedAt: new Date().toISOString(),
      };
      setActiveState(nextState);
      setActivePin(cleanNew);
      onUpdateStudentState(nextState);
      onPinRotated?.(cleanNew, newHash);
      setOldPinInput('');
      setNewPinInput('');
      setConfirmNewPinInput('');
      setPinFeedback({
        ok: true,
        text: 'تم تغيير الرمز السري لبوابة المعلم بنجاح.',
      });
    } finally {
      setIsRotatingPin(false);
    }
  };

  const ConnectionIcon = connectionMeta.Icon;

  return (
    <div dir="rtl" className="min-h-screen bg-canvas text-ink pb-10">
      <div className="studio-container py-5 space-y-5">
        {/* Top Status & Reports Bar */}
        <header
          data-tour="teacher-portal-reports"
          className="studio-card p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-primary-border bg-primary-tint text-primary">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold text-ink">
                    دور المعلم المشرف · مراقبة حقيقية للطالب {studentName}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${connectionMeta.badgeClass}`}
                  >
                    <ConnectionIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{connectionMeta.labelAr}</span>
                  </span>
                  {effectiveRoomCode ? (
                    <span className="inline-flex items-center rounded-full border border-border-strong bg-surface-muted px-2.5 py-0.5 text-xs font-bold text-ink ltr-isolate">
                      {effectiveRoomCode}
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-ink-muted">
                  آخر تحديث لبيانات الطالب:{' '}
                  {formatTimestampAr(lastSyncedAt ?? activeState.updatedAt)}
                  {' · '}
                  تاريخ الخطة الحالي: {formatArabicDate(activeState.settings.currentDate)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRefreshStudent}
                disabled={isRefreshing}
                data-loading={isRefreshing ? 'true' : undefined}
                className="studio-btn min-h-[40px] px-3 text-xs font-bold"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>تحديث بيانات الطالب الآن</span>
              </button>

              <button
                type="button"
                onClick={() => downloadTeacherProgressPdf(activeState)}
                className="studio-btn min-h-[40px] px-3 text-xs font-bold"
              >
                <FileDown className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>تحميل تقرير PDF للمعلم</span>
              </button>

              <button
                type="button"
                onClick={handleCopyWhatsappSummary}
                className="studio-btn min-h-[40px] px-3 text-xs font-bold"
              >
                {copiedTarget === 'whatsapp' ? (
                  <>
                    <Check className="h-4 w-4 text-success" aria-hidden="true" />
                    <span>تم نسخ الملخص</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>نسخ ملخص واتساب</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => startTeacherPortalGuidedTour()}
                aria-label="بدء الجولة الإرشادية لبوابة المعلم"
                className="studio-btn min-h-[40px] px-3 text-xs"
              >
                <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>جولة البوابة</span>
              </button>

              {onToggleTheme ? (
                <button
                  type="button"
                  onClick={() =>
                    onToggleTheme(theme === 'dark' ? 'light' : 'dark')
                  }
                  aria-label={
                    theme === 'dark'
                      ? 'التبديل إلى الوضع النهاري'
                      : 'التبديل إلى الوضع الداكن'
                  }
                  className="studio-btn min-h-[40px] px-2.5 text-xs"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4 text-warning" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-primary" aria-hidden="true" />
                  )}
                </button>
              ) : null}

              <button
                type="button"
                data-testid="teacher-switch-to-student-btn"
                onClick={onSwitchToStudent}
                className="studio-btn studio-btn-primary min-h-[40px] px-3.5 text-xs font-bold"
              >
                <UserCheck className="h-4 w-4" aria-hidden="true" />
                <span>تبديل إلى حساب الطالب</span>
              </button>

              {onSwitchRole ? (
                <button
                  type="button"
                  onClick={onSwitchRole}
                  className="studio-btn studio-btn-ghost min-h-[40px] px-2.5 text-xs"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>بوابة الدخول</span>
                </button>
              ) : null}
            </div>
          </div>

          {refreshBanner ? (
            <div
              role="status"
              className={`rounded-xl border px-3 py-2 text-xs font-semibold flex items-center gap-2 ${
                refreshBanner.ok
                  ? 'border-success-border bg-success-tint text-success'
                  : 'border-danger-border bg-danger-tint text-danger'
              }`}
            >
              {refreshBanner.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{refreshBanner.text}</span>
            </div>
          ) : null}
        </header>

        {/* Live Student Metrics Cards */}
        <section
          data-tour="teacher-portal-overview"
          aria-label="ملخص مؤشرات الطالب الحية"
          className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4"
        >
          {/* 1. Completion % */}
          <div className="studio-card p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>نسبة الإنجاز</span>
              <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-ink tabular-nums">
              {scheduleMetrics.completionPct}%
            </p>
            <AnimatedProgressBar
              valuePct={scheduleMetrics.completionPct}
              label="نسبة إنجاز الخطة"
              heightClass="h-1.5"
            />
            <p className="text-[11px] text-ink-muted tabular-nums">
              المهام: {scheduleMetrics.completedTasks}/{scheduleMetrics.totalTasks} ·
              الدروس: {progressReport.completedStepsCount}/
              {progressReport.totalStepsCount}
            </p>
          </div>

          {/* 2. CEFR Detected Level */}
          <div className="studio-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>المستوى الفعلي (CEFR)</span>
              <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-primary tabular-nums">
              {activeState.placementResult?.detectedCefr ??
                progressReport.currentCefrLevel}
            </p>
            <p className="text-xs font-semibold text-ink">
              {activeState.placementResult
                ? `تحديد المستوى: ${activeState.placementResult.detectedBand}`
                : progressReport.currentCefrLabelAr}
            </p>
            <p className="text-[11px] text-ink-muted line-clamp-2">
              {activeState.placementResult?.diagnosisSummaryAr ??
                'يعرض المستوى المحقق عبر الدروس والاختبارات.'}
            </p>
          </div>

          {/* 3. Active Minutes */}
          <div className="studio-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>الدقائق الفعلية</span>
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-ink tabular-nums">
              {activeMinutes}{' '}
              <span className="text-sm font-bold text-ink-muted">دقيقة</span>
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              الجلسات: {sessionsCount} · الأيام النشطة: {activeDatesCount}
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              نقاط XP: {activeState.xpPoints ?? 0}
            </p>
          </div>

          {/* 4. Videos Watched */}
          <div className="studio-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>الفيديوهات المشاهدة</span>
              <Film className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-ink tabular-nums">
              {watched80PlusCount}{' '}
              <span className="text-sm font-bold text-ink-muted">مكتمل</span>
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              نسبة 80%+: {watched80PlusCount} · قيد المشاهدة:{' '}
              {inProgressVideosCount}
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              الكتب المقروءة: {activeState.studyTelemetry?.readBookIds.length ?? 0}
            </p>
          </div>

          {/* 5. Quizzes & Capstones Avg */}
          <div className="studio-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>متوسط الاختبارات</span>
              <Award className="h-4 w-4 text-success" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-ink tabular-nums">
              {progressReport.averageQuizScorePct}%
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              الاختبارات المجتازة: {scheduleMetrics.completedQuizzesCount}/
              {scheduleMetrics.totalQuizzesCount}
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              امتحانات المستوى: {capstoneEntries.filter((c) => c.passed).length}/
              {capstoneEntries.length}
            </p>
          </div>

          {/* 6. Challenges Completed */}
          <div className="studio-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>التحديات التفاعلية</span>
              <Target className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-ink tabular-nums">
              {completedChallengeIds.length}
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              {avgChallengeScorePct > 0
                ? `متوسط دقة التحديات: ${avgChallengeScorePct}%`
                : 'بانتظار إكمال التحديات التفاعلية'}
            </p>
          </div>

          {/* 7. Typing WPM */}
          <div className="studio-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>سرعة الكيبورد (WPM)</span>
              <Keyboard className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-ink tabular-nums">
              {bestTypingWpm}{' '}
              <span className="text-sm font-bold text-ink-muted">WPM</span>
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              الدقة المتوسطة: {avgTypingAccuracy}% · الدروس:{' '}
              {typingEntries.filter((t) => t.passed).length}/{TYPING_LESSONS.length}
            </p>
          </div>

          {/* 8. FSRS Cards Due */}
          <div className="studio-card p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>مراجعات FSRS المستحقة</span>
              <Layers className="h-4 w-4 text-warning" aria-hidden="true" />
            </div>
            <p className="text-2xl font-extrabold text-ink tabular-nums">
              {dueFsrsCards.length}
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              إجمالي البطاقات المحفوظة: {totalFsrsCards}
            </p>
            <p className="text-[11px] text-ink-muted tabular-nums">
              متوسط النطق: {progressReport.averagePronunciationScorePct}%
            </p>
          </div>
        </section>

        {/* Tabbed Deep Inspector */}
        <section
          data-tour="teacher-portal-inspector"
          className="studio-card p-4 sm:p-6 space-y-5"
        >
          <div
            role="tablist"
            aria-label="أقسام تدقيق المعلم"
            className="flex flex-wrap items-center gap-2 border-b border-border-hairline pb-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'videos'}
              onClick={() => setActiveTab('videos')}
              className="studio-btn min-h-[40px] px-3.5 text-xs sm:text-sm"
            >
              <Film className="h-4 w-4" aria-hidden="true" />
              <span>سجل الفيديوهات والمشاهدات</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'assessments'}
              onClick={() => setActiveTab('assessments')}
              className="studio-btn min-h-[40px] px-3.5 text-xs sm:text-sm"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>الاختبارات والتحدث والكيبورد</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'timeline'}
              onClick={() => setActiveTab('timeline')}
              className="studio-btn min-h-[40px] px-3.5 text-xs sm:text-sm"
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span>الجدول الزمني المباشر للنشاط</span>
            </button>

            <button
              type="button"
              role="tab"
              data-tour="teacher-portal-directive"
              data-testid="teacher-tab-directive"
              aria-selected={activeTab === 'directive'}
              onClick={() => setActiveTab('directive')}
              className="studio-btn min-h-[40px] px-3.5 text-xs sm:text-sm"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>توجيه وتعديل خطة حسام (حقيقي)</span>
            </button>
          </div>

          {/* Tab 1: Video Watch Logs & Post-Video Quizzes */}
          {activeTab === 'videos' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-ink">
                    تدقيق المشاهدات الفعلي لكل فيديو
                  </h2>
                  <p className="text-xs text-ink-muted">
                    يعرض نسبة المشاهدة الفعلية، سرعة التشغيل، الثواني المشاهدة،
                    ونتائج أسئلة الفهم بعد الفيديو (Edpuzzle).
                  </p>
                </div>
                <span className="rounded-full border border-border-strong bg-surface-muted px-3 py-1 text-xs font-bold text-ink tabular-nums">
                  إجمالي السجلات: {videoWatchLogs.length}
                </span>
              </div>

              {videoWatchLogs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border-strong bg-surface-muted p-6 text-center space-y-2">
                  <Film
                    className="h-8 w-8 mx-auto text-ink-subtle"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-bold text-ink">
                    لا توجد سجلات مشاهدة فيديو مسجلة بعد
                  </p>
                  <p className="text-xs text-ink-muted max-w-md mx-auto">
                    بمجرد أن يشاهد {studentName} أي درس فيديو في الاستوديو أو داخل
                    الدرس، ستظهر هنا النسبة الدقيقة وسرعة التشغيل ونتيجة الفحص.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {videoWatchLogs.map((log) => {
                    const postCheck = postVideoChecks[log.resourceId];
                    const lessonGate = Object.values(
                      activeState.lessonGates ?? {},
                    ).find((gate) =>
                      log.resourceId.includes(gate.lessonId) ||
                      log.titleAr.includes(gate.lessonId),
                    );
                    const pct = Math.min(100, Math.max(0, Math.round(log.watchPct)));

                    return (
                      <article
                        key={`${log.resourceId}-${log.episodeIndex ?? 'single'}-${log.segmentId ?? 'all'}`}
                        className="rounded-2xl border border-border-hairline bg-surface-muted/60 p-4 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <h3 className="text-sm font-bold text-ink">
                              {log.titleAr}
                            </h3>
                            <p className="text-[11px] text-ink-muted tabular-nums">
                              {log.episodeIndex ? `الحلقة ${log.episodeIndex} · ` : ''}
                              {log.segmentId ? `مقطع ${log.segmentId} · ` : ''}
                              آخر مشاهدة: {formatTimestampAr(log.lastWatchedAt)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                              pct >= 80
                                ? 'border-success-border bg-success-tint text-success'
                                : 'border-warning-border bg-warning-tint text-warning-hover'
                            }`}
                          >
                            {pct}%
                          </span>
                        </div>

                        <AnimatedProgressBar
                          valuePct={pct}
                          label={`نسبة مشاهدة ${log.titleAr}`}
                          heightClass="h-2"
                          fillClass={pct >= 80 ? 'bg-success' : 'bg-primary'}
                        />

                        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                          <div className="rounded-lg border border-border-hairline bg-surface px-2 py-1.5">
                            <p className="text-ink-muted">الوقت المشاهد</p>
                            <p className="font-bold text-ink tabular-nums">
                              {formatDurationAr(log.watchedSeconds)}
                            </p>
                          </div>
                          <div className="rounded-lg border border-border-hairline bg-surface px-2 py-1.5">
                            <p className="text-ink-muted">سرعة التشغيل</p>
                            <p className="font-bold text-ink tabular-nums ltr-isolate">
                              {log.playbackRate ? `${log.playbackRate}x` : '1x'}
                            </p>
                          </div>
                          <div className="rounded-lg border border-border-hairline bg-surface px-2 py-1.5">
                            <p className="text-ink-muted">فحص الفهم</p>
                            <p className="font-bold text-ink tabular-nums">
                              {postCheck
                                ? `${postCheck.scorePct}%`
                                : lessonGate && lessonGate.videoCheckpointsPassed.length > 0
                                  ? `${lessonGate.videoCheckpointsPassed.length} نقاط`
                                  : 'لم يُختبر'}
                            </p>
                          </div>
                        </div>

                        {postCheck?.teacherFeedbackAr ? (
                          <p className="rounded-lg border border-border-hairline bg-surface px-3 py-2 text-[11px] text-ink-muted">
                            تقييم الفهم: {postCheck.teacherFeedbackAr}
                          </p>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}

          {/* Tab 2: Assessments, Weak Spots, Pronunciation & Typing */}
          {activeTab === 'assessments' ? (
            <div className="space-y-6">
              {/* Weak spots & recurring errors */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-border-hairline bg-surface-muted/60 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className="h-4 w-4 text-warning"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-extrabold text-ink">
                      نقاط الضعف المرصودة حالياً
                    </h3>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {weakSpotAnalysis.summaryAr}
                  </p>
                  {weakSpotAnalysis.weakAreasAr.length > 0 ? (
                    <ul className="space-y-1.5">
                      {weakSpotAnalysis.weakAreasAr.map((area) => (
                        <li
                          key={area}
                          className="rounded-lg border border-warning-border bg-warning-tint px-3 py-1.5 text-xs font-semibold text-warning-hover"
                        >
                          {area}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs font-semibold text-success">
                      لا توجد نقاط ضعف حرجة مرصودة حالياً.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-border-hairline bg-surface-muted/60 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <BookOpen
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-extrabold text-ink">
                      الأخطاء المتكررة في ذاكرة المتعلم
                    </h3>
                  </div>
                  {recurringErrors.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      لم تتكرر أخطاء لغوية محفوظة في سجل المتعلم بعد.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {recurringErrors.slice(0, 8).map((err) => (
                        <li
                          key={`${err.tag}-${err.exampleEn}`}
                          className="rounded-xl border border-border-hairline bg-surface p-3 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-ink">{err.tag}</span>
                            <span className="rounded-full bg-danger-tint px-2 py-0.5 text-[11px] font-bold text-danger tabular-nums">
                              تكرر {err.count} مرات
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-muted ltr-isolate">
                            {err.exampleEn} {'->'} {err.correctionEn}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Quizzes & Capstones */}
              <div className="space-y-3">
                <h3 className="text-sm sm:text-base font-extrabold text-ink">
                  نتائج الاختبارات ونقاط التحقق
                </h3>
                {quizEntries.length === 0 &&
                capstoneEntries.length === 0 &&
                checkpointEntries.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-4 text-xs text-ink-muted">
                    لم تُسجّل محاولات اختبار حتى الآن.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {quizEntries.map((q) => (
                      <div
                        key={q.quizId}
                        className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-xs font-bold text-ink truncate">
                            {quizTitleMap.get(q.quizId) ?? q.quizId}
                          </p>
                          <p className="text-[11px] text-ink-muted tabular-nums">
                            المحاولات: {q.attemptsCount} · آخر محاولة:{' '}
                            {formatTimestampAr(q.lastAttemptAt)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                            q.completed
                              ? 'border-success-border bg-success-tint text-success'
                              : 'border-warning-border bg-warning-tint text-warning-hover'
                          }`}
                        >
                          {q.bestScorePct}%
                        </span>
                      </div>
                    ))}
                    {capstoneEntries.map((cap) => (
                      <div
                        key={cap.examId}
                        className="rounded-xl border border-primary-border bg-primary-tint/50 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-ink">
                            امتحان المستوى الشامل ({cap.levelGroup})
                          </span>
                          <span className="rounded-full border border-primary-border bg-surface px-2.5 py-0.5 text-xs font-extrabold text-primary tabular-nums">
                            {cap.bestScorePct}%
                          </span>
                        </div>
                        <p className="text-[11px] text-ink-muted tabular-nums">
                          استماع {cap.sectionScores.listeningPct}% · قراءة{' '}
                          {cap.sectionScores.readingPct}% · تحدث{' '}
                          {cap.sectionScores.oralPct}% · كتابة{' '}
                          {cap.sectionScores.writtenPct}%
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pronunciation & Typing */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Mic className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h3 className="text-sm font-extrabold text-ink">
                      سجل درجات النطق ({pronunciationEntries.length})
                    </h3>
                  </div>
                  {pronunciationEntries.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-4 text-xs text-ink-muted">
                      لم تُسجّل تقييمات نطق صوتية بعد.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pe-1">
                      {pronunciationEntries.slice(0, 12).map(([key, score]) => (
                        <div
                          key={key}
                          className="rounded-xl border border-border-hairline bg-surface-muted/50 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-semibold text-ink ltr-isolate truncate">
                            {key}
                          </span>
                          <span className="font-extrabold text-primary tabular-nums">
                            {Math.round(score)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Keyboard
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-extrabold text-ink">
                      تدريب الكيبورد السريع ({typingEntries.length})
                    </h3>
                  </div>
                  {typingEntries.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border-strong bg-surface-muted p-4 text-xs text-ink-muted">
                      لم يبدأ حسام اختبارات الكيبورد السريع بعد.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto pe-1">
                      {typingEntries.map((item) => (
                        <div
                          key={item.lessonId}
                          className="rounded-xl border border-border-hairline bg-surface-muted/50 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-semibold text-ink truncate">
                            {typingTitleMap.get(item.lessonId) ?? item.lessonId}
                          </span>
                          <span className="font-extrabold text-ink tabular-nums shrink-0">
                            {item.bestWpm} WPM · {item.bestAccuracyPct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : null}

          {/* Tab 3: Live Chronological Activity Log */}
          {activeTab === 'timeline' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-ink">
                    الجدول الزمني المباشر للنشاط
                  </h2>
                  <p className="text-xs text-ink-muted">
                    كل حدث دراسي فعلي مرتب من الأحدث للأقدم.
                  </p>
                </div>

                <select
                  aria-label="تصفية سجل النشاط حسب النوع"
                  value={timelineFilter}
                  onChange={(e) =>
                    setTimelineFilter(
                      e.target.value as 'all' | ActivityEventKind,
                    )
                  }
                  className="min-h-[38px] rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  <option value="all">كل الأنشطة</option>
                  {(Object.keys(EVENT_KIND_LABELS) as ActivityEventKind[]).map(
                    (kind) => (
                      <option key={kind} value={kind}>
                        {EVENT_KIND_LABELS[kind]}
                      </option>
                    ),
                  )}
                </select>
              </div>

              {recentEvents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border-strong bg-surface-muted p-6 text-center space-y-2">
                  <Activity
                    className="h-8 w-8 mx-auto text-ink-subtle"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-bold text-ink">
                    لا توجد أحداث مسجلة ضمن هذا التصنيف بعد
                  </p>
                </div>
              ) : (
                <ol className="space-y-2.5">
                  {recentEvents.map((evt) => (
                    <li
                      key={evt.id}
                      className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-primary-border bg-primary-tint px-2 py-0.5 text-[11px] font-bold text-primary">
                            {EVENT_KIND_LABELS[evt.kind] ?? evt.kind}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-ink">
                            {evt.titleAr}
                          </span>
                        </div>
                        {evt.detailAr ? (
                          <p className="text-xs text-ink-muted">{evt.detailAr}</p>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted shrink-0 tabular-nums">
                        {typeof evt.scorePct === 'number' ? (
                          <span className="rounded-md border border-success-border bg-success-tint px-2 py-0.5 font-bold text-success">
                            {evt.scorePct}%
                          </span>
                        ) : null}
                        {typeof evt.durationSec === 'number' &&
                        evt.durationSec > 0 ? (
                          <span className="rounded-md border border-border-hairline bg-surface px-2 py-0.5">
                            {formatDurationAr(evt.durationSec)}
                          </span>
                        ) : null}
                        <span>{formatTimestampAr(evt.timestamp)}</span>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ) : null}

          {/* Tab 4: Real Teacher Directive Composer, Invite Link & PIN Rotation */}
          {activeTab === 'directive' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Form: Send real directive */}
              <form
                onSubmit={handleSendDirective}
                className="lg:col-span-7 rounded-2xl border border-primary-border bg-surface-muted/40 p-4 sm:p-5 space-y-4"
              >
                <div className="space-y-1">
                  <h2 className="text-base sm:text-lg font-extrabold text-ink">
                    إرسال توجيه وتعديل خطة {studentName}
                  </h2>
                  <p className="text-xs text-ink-muted">
                    يُحفظ التوجيه فوراً ويُعيد ترتيب أولوية خطة حسام ليبدأ بالدرس
                    أو المهارة التي تحددها هنا.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="directive-teacher-name"
                      className="block text-xs font-bold text-ink"
                    >
                      اسم المعلم المشرف
                    </label>
                    <input
                      id="directive-teacher-name"
                      type="text"
                      value={teacherNameInput}
                      onChange={(e) => setTeacherNameInput(e.target.value)}
                      className="w-full min-h-[40px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-ink"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="directive-priority-lesson"
                      className="block text-xs font-bold text-ink"
                    >
                      الدرس ذو الأولوية (١–١٢)
                    </label>
                    <select
                      id="directive-priority-lesson"
                      value={priorityLessonId}
                      onChange={(e) => setPriorityLessonId(e.target.value)}
                      className="w-full min-h-[40px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-ink"
                    >
                      <option value="">بدون تحديد درس معين</option>
                      {orderedLessons.map((lesson) => (
                        <option key={lesson.id} value={lesson.id}>
                          {lesson.orderIndex}. {lesson.titleAr} ({lesson.cefrLevel})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="directive-focus-skill"
                      className="block text-xs font-bold text-ink"
                    >
                      مهارة التركيز المستهدفة
                    </label>
                    <select
                      id="directive-focus-skill"
                      value={focusSkillAr}
                      onChange={(e) => setFocusSkillAr(e.target.value)}
                      className="w-full min-h-[40px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-ink"
                    >
                      {FOCUS_SKILL_OPTIONS.map((skill) => (
                        <option key={skill} value={skill}>
                          {skill}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="directive-recommended-level"
                      className="block text-xs font-bold text-ink"
                    >
                      تعديل مستوى الخطة (اختياري)
                    </label>
                    <select
                      id="directive-recommended-level"
                      value={recommendedLevel}
                      onChange={(e) =>
                        setRecommendedLevel(
                          e.target.value as '' | EnglishLevel,
                        )
                      }
                      className="w-full min-h-[40px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-ink"
                    >
                      <option value="">إبقاء المستوى الحالي</option>
                      {(Object.keys(ENGLISH_LEVEL_METADATA) as EnglishLevel[]).map(
                        (lvl) => (
                          <option key={lvl} value={lvl}>
                            {ENGLISH_LEVEL_METADATA[lvl].labelAr} ({lvl})
                          </option>
                        ),
                      )}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="directive-message-ar"
                    className="block text-xs font-bold text-ink"
                  >
                    ملاحظة وتوجيه المعلم لحسام
                  </label>
                  <textarea
                    id="directive-message-ar"
                    data-testid="teacher-directive-message"
                    rows={3}
                    value={messageAr}
                    onChange={(e) => setMessageAr(e.target.value)}
                    placeholder="اكتب توجيهك بوضوح: مثلاً راجع نطق الحروف المتحركة في الدرس ١ ثم أعد الاختبار..."
                    className="w-full rounded-xl border border-border-strong bg-surface p-3 text-sm text-ink placeholder:text-ink-subtle"
                  />
                </div>

                {directiveFeedback ? (
                  <div
                    role="status"
                    className={`rounded-xl border px-3 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                      directiveFeedback.ok
                        ? 'border-success-border bg-success-tint text-success'
                        : 'border-danger-border bg-danger-tint text-danger'
                    }`}
                  >
                    {directiveFeedback.ok ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{directiveFeedback.text}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  data-testid="submit-teacher-directive-btn"
                  disabled={isSubmittingDirective}
                  data-loading={isSubmittingDirective ? 'true' : undefined}
                  className="studio-btn studio-btn-primary w-full min-h-[46px] text-sm font-bold"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSubmittingDirective
                      ? 'جاري إرسال التوجيه وتحديث الخطة...'
                      : 'إرسال التوجيه وتحديث خطة حسام الآن'}
                  </span>
                </button>
              </form>

              {/* Right Column: Invite link, PIN rotation, and sent directives */}
              <div className="lg:col-span-5 space-y-4">
                {/* Teacher Invite Link */}
                <div className="rounded-2xl border border-border-hairline bg-surface-muted/50 p-4 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Link2 className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h3 className="text-sm font-extrabold text-ink">
                      رابط دعوة المعلم المباشر
                    </h3>
                  </div>
                  {inviteUrl ? (
                    <>
                      <p
                        dir="ltr"
                        className="rounded-lg border border-border-hairline bg-surface px-2.5 py-2 text-[11px] font-mono text-ink-muted break-all"
                      >
                        {inviteUrl}
                      </p>
                      <button
                        type="button"
                        onClick={handleCopyInviteLink}
                        className="studio-btn w-full min-h-[38px] text-xs font-bold"
                      >
                        {copiedTarget === 'invite' ? (
                          <>
                            <Check
                              className="h-4 w-4 text-success"
                              aria-hidden="true"
                            />
                            <span>تم نسخ رابط دعوة المعلم</span>
                          </>
                        ) : (
                          <>
                            <Copy
                              className="h-4 w-4 text-primary"
                              aria-hidden="true"
                            />
                            <span>نسخ رابط دخول المعلم (?role=teacher&room=...)</span>
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-ink-muted">
                      فعّل غرفة المتابعة من إعدادات الطالب لإنشاء رابط دعوة
                      خاص بالمعلم.
                    </p>
                  )}
                </div>

                {/* PIN Rotation Form */}
                <form
                  onSubmit={handleRotatePin}
                  className="rounded-2xl border border-border-hairline bg-surface-muted/50 p-4 space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <KeyRound
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-extrabold text-ink">
                      تدوير وتغيير الرمز السري للمعلم
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="password"
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={6}
                      aria-label="الرمز السري الحالي"
                      value={oldPinInput}
                      onChange={(e) =>
                        setOldPinInput(e.target.value.replace(/[^\d]/g, ''))
                      }
                      placeholder="الحالي"
                      className="min-h-[38px] rounded-xl border border-border-strong bg-surface px-2.5 text-xs text-ink"
                    />
                    <input
                      type="password"
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={6}
                      aria-label="الرمز السري الجديد"
                      value={newPinInput}
                      onChange={(e) =>
                        setNewPinInput(e.target.value.replace(/[^\d]/g, ''))
                      }
                      placeholder="الجديد (٤–٦)"
                      className="min-h-[38px] rounded-xl border border-border-strong bg-surface px-2.5 text-xs text-ink"
                    />
                    <input
                      type="password"
                      dir="ltr"
                      inputMode="numeric"
                      maxLength={6}
                      aria-label="تأكيد الرمز السري الجديد"
                      value={confirmNewPinInput}
                      onChange={(e) =>
                        setConfirmNewPinInput(
                          e.target.value.replace(/[^\d]/g, ''),
                        )
                      }
                      placeholder="تأكيد الجديد"
                      className="min-h-[38px] rounded-xl border border-border-strong bg-surface px-2.5 text-xs text-ink"
                    />
                  </div>

                  {pinFeedback ? (
                    <p
                      role="status"
                      className={`text-xs font-semibold ${
                        pinFeedback.ok ? 'text-success' : 'text-danger'
                      }`}
                    >
                      {pinFeedback.text}
                    </p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={isRotatingPin}
                    className="studio-btn w-full min-h-[38px] text-xs font-bold"
                  >
                    {isRotatingPin
                      ? 'جاري تحديث الرمز...'
                      : 'تحديث الرمز السري للمعلم'}
                  </button>
                </form>

                {/* Recent Directives History */}
                <div className="rounded-2xl border border-border-hairline bg-surface-muted/50 p-4 space-y-2.5">
                  <h3 className="text-sm font-extrabold text-ink">
                    التوجيهات المرسلة ({directivesList.length})
                  </h3>
                  {directivesList.length === 0 ? (
                    <p className="text-xs text-ink-muted">
                      لم تُرسل توجيهات بعد. أرسل أول توجيه من النموذج المجاور.
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-60 overflow-y-auto pe-1">
                      {directivesList.map((dir) => (
                        <li
                          key={dir.id}
                          className="rounded-xl border border-border-hairline bg-surface p-3 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-ink">
                              {dir.teacherName}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                                dir.status === 'active'
                                  ? 'border-warning-border bg-warning-tint text-warning-hover'
                                  : 'border-success-border bg-success-tint text-success'
                              }`}
                            >
                              {dir.status === 'active'
                                ? 'نشط لدى الطالب'
                                : dir.status === 'completed'
                                  ? 'مكتمل'
                                  : 'تم الاطلاع'}
                            </span>
                          </div>
                          <p className="text-ink-muted">{dir.messageAr}</p>
                          <p className="text-[11px] text-ink-subtle">
                            {dir.focusSkillAr ? `${dir.focusSkillAr} · ` : ''}
                            {formatTimestampAr(dir.createdAt)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
