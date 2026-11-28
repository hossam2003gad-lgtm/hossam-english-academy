import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  Compass,
  Copy,
  ExternalLink,
  FileDown,
  FileText,
  Film,
  FolderPlus,
  GraduationCap,
  HardDrive,
  Keyboard,
  Layers,
  Link2,
  LogOut,
  MessageSquare,
  Mic,
  Moon,
  Paperclip,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  Upload,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  ActivityEventKind,
  AppState,
  EnglishLevel,
  TeacherAttachedResource,
  TeacherDirective,
} from '@/types/coach';
import { ENGLISH_LEVEL_METADATA } from '@/data/curriculum';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import { TYPING_LESSONS } from '@/data/typingLessons';
import { isSupabaseConfigured } from '@/lib/supabase';
import { buildPathFromAppRoute } from '@/utils/appRouter';
import {
  DEFAULT_TEACHER_PIN,
  fetchTeacherMonitorView,
  submitTeacherChatMessageToCloud,
  submitTeacherDirectiveToCloud,
  submitTeacherResourceToCloud,
  upsertStudentMonitorSnapshot,
} from '@/utils/cloudSync';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startTeacherPortalGuidedTour,
} from '@/utils/guidedTour';
import { analyzeAndPlaceTeacherResourceWithAi } from '@/utils/aiTutor';
import {
  addTeacherChatMessage,
  analyzeWeakSpots,
  applyTeacherDirectiveToState,
  createTeacherDirective,
  formatArabicDate,
  getDueFsrsCards,
  getFluencyRoadmapProgress,
  getLearnerProgressReport,
  getScheduleMetrics,
  mergeTeacherChatMessages,
  mergeTeacherDirectives,
  mergeTeacherResources,
} from '@/utils/scheduler';
import {
  buildTeacherSummaryTextAr,
  downloadTeacherProgressPdf,
} from '@/utils/workbookPdf';
import { AppVersionFooter } from '@/components/AppVersionFooter';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import type { TeacherMonitorSource } from '@/components/EntryRoleGate';

export type TeacherPortalInspectorTab =
  | 'videos'
  | 'assessments'
  | 'timeline'
  | 'directive'
  | 'chat_reports';

export interface TeacherMonitorPortalProps {
  studentState: AppState;
  source: TeacherMonitorSource;
  roomCode?: string;
  teacherPin?: string;
  teacherName?: string;
  lastSyncedAt?: string;
  theme?: 'light' | 'dark';
  requestedTab?: {
    tab: TeacherPortalInspectorTab;
    nonce: number;
  };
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

type InspectorTab = TeacherPortalInspectorTab;

const PRESENCE_ACTIVE_WINDOW_MS = 95_000;
const CLOUD_AUTO_POLL_INTERVAL_MS = 25_000;
const MAX_TEACHER_UPLOAD_BYTES = 400 * 1024;

const RESOURCE_KIND_META: Record<
  TeacherAttachedResource['kind'],
  { labelAr: string; badgeClass: string }
> = {
  youtube: {
    labelAr: 'فيديو يوتيوب',
    badgeClass: 'border-danger-border bg-danger-tint text-danger',
  },
  article_link: {
    labelAr: 'رابط ومقال تعليمي',
    badgeClass: 'border-primary-border bg-primary-tint text-primary',
  },
  pdf_file: {
    labelAr: 'ملف مرفق',
    badgeClass: 'border-success-border bg-success-tint text-success',
  },
  audio_note: {
    labelAr: 'ملاحظة صوتية',
    badgeClass: 'border-warning-border bg-warning-tint text-warning-hover',
  },
};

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
  teacher_chat: 'رسالة معلم وطالب',
  teacher_resource: 'مصدر معلم بالـ AI',
  lesson_swapped: 'تبديل درس اليوم',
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

function mergeSyncedTeacherState(
  localState: AppState,
  remoteState: AppState,
  remoteDirectives?: TeacherDirective[],
): AppState {
  const mergedDirectives = mergeTeacherDirectives(
    remoteDirectives ?? remoteState.teacherDirectives,
    localState.teacherDirectives,
  );
  const mergedChat = mergeTeacherChatMessages(
    remoteState.teacherChatMessages,
    localState.teacherChatMessages,
  );
  const mergedResources = mergeTeacherResources(
    remoteState.teacherResources,
    localState.teacherResources,
  );
  const remotePresenceTs = remoteState.studentPresence?.lastSeenAt
    ? Date.parse(remoteState.studentPresence.lastSeenAt) || 0
    : 0;
  const localPresenceTs = localState.studentPresence?.lastSeenAt
    ? Date.parse(localState.studentPresence.lastSeenAt) || 0
    : 0;
  const studentPresence =
    remotePresenceTs >= localPresenceTs
      ? remoteState.studentPresence ?? localState.studentPresence
      : localState.studentPresence;

  return {
    ...remoteState,
    teacherDirectives: mergedDirectives,
    teacherChatMessages: mergedChat,
    teacherResources: mergedResources,
    ...(studentPresence ? { studentPresence } : {}),
  };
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
  requestedTab,
  onToggleTheme,
  onUpdateStudentState,
  onRefreshFromCloud,
  onSwitchToStudent,
  onSwitchRole,
  onPinRotated: _onPinRotated,
}: TeacherMonitorPortalProps) {
  const [activeState, setActiveState] = useState<AppState>(studentState);
  const [activePin, setActivePin] = useState<string>(teacherPin || DEFAULT_TEACHER_PIN);
  const [activeTab, setActiveTab] = useState<InspectorTab>(
    requestedTab?.tab ?? 'videos',
  );
  const [timelineFilter, setTimelineFilter] = useState<
    'all' | ActivityEventKind
  >('all');
  const [presenceNowMs, setPresenceNowMs] = useState<number>(() => Date.now());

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

  // Two-way Teacher <-> Student chat state
  const [chatText, setChatText] = useState<string>('');
  const [chatAttachmentId, setChatAttachmentId] = useState<string>('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatFeedback, setChatFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  // Teacher resource & file uploader + AI placement state
  const [resourceTitleAr, setResourceTitleAr] = useState<string>('');
  const [resourceKind, setResourceKind] =
    useState<TeacherAttachedResource['kind']>('youtube');
  const [resourceUrl, setResourceUrl] = useState<string>('');
  const [resourceNotesAr, setResourceNotesAr] = useState<string>('');
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [uploadedFileDataUrl, setUploadedFileDataUrl] = useState<string>('');
  const [isPlacingResource, setIsPlacingResource] = useState(false);
  const [resourceFeedback, setResourceFeedback] = useState<{
    ok: boolean;
    text: string;
    placedResource?: TeacherAttachedResource;
  } | null>(null);

  const inspectorSectionRef = useRef<HTMLElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const resourceFileInputRef = useRef<HTMLInputElement | null>(null);
  const isAutoPollingRef = useRef(false);
  const activeStateRef = useRef(activeState);
  activeStateRef.current = activeState;

  useEffect(() => {
    setActiveState(studentState);
    setPresenceNowMs(Date.now());
  }, [studentState]);

  useEffect(() => {
    if (teacherPin) {
      setActivePin(teacherPin);
    }
  }, [teacherPin]);

  useEffect(() => {
    if (!requestedTab?.tab) return;
    setActiveTab(requestedTab.tab);
    inspectorSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }, [requestedTab?.tab, requestedTab?.nonce]);

  // Keep live presence window (< 95_000ms) reactive even while idle
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const id = window.setInterval(() => {
      setPresenceNowMs(Date.now());
    }, 15_000);
    return () => window.clearInterval(id);
  }, []);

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
  const fluencyRoadmap = useMemo(
    () => getFluencyRoadmapProgress(activeState),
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
  const lessonByIdMap = useMemo(
    () => new Map(INTERACTIVE_LESSONS.map((l) => [l.id, l])),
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
  const teacherChatMessages = useMemo(
    () => activeState.teacherChatMessages ?? [],
    [activeState.teacherChatMessages],
  );
  const teacherResourcesList = useMemo(
    () => activeState.teacherResources ?? [],
    [activeState.teacherResources],
  );

  // Live student presence calculation
  const studentPresence = activeState.studentPresence;
  const isStudentOnlineNow = useMemo(() => {
    if (!studentPresence?.isOnline || !studentPresence.lastSeenAt) {
      return false;
    }
    const parsedMs = Date.parse(studentPresence.lastSeenAt);
    if (!Number.isFinite(parsedMs)) return false;
    return presenceNowMs - parsedMs < PRESENCE_ACTIVE_WINDOW_MS;
  }, [studentPresence, presenceNowMs]);

  // 6 skill report bars for comprehensive teacher overview
  const skillReportBars = useMemo(() => {
    const reviewedOrActiveFsrs = (activeState.fsrsCards ?? []).filter(
      (c) => c.reps > 0 || c.state !== 0,
    ).length;
    const masteredVocabCount = activeState.masteredVocabIds?.length ?? 0;
    const vocabPct =
      totalFsrsCards > 0
        ? Math.min(
            100,
            Math.round(
              ((reviewedOrActiveFsrs + Math.min(masteredVocabCount, totalFsrsCards)) /
                (totalFsrsCards * 1.5)) *
                100,
            ),
          )
        : masteredVocabCount > 0
          ? Math.min(100, masteredVocabCount * 12)
          : 0;

    const listeningPct =
      videoWatchLogs.length > 0
        ? Math.round(
            videoWatchLogs.reduce(
              (sum, log) => sum + Math.min(100, Math.max(0, log.watchPct)),
              0,
            ) / videoWatchLogs.length,
          )
        : watched80PlusCount > 0
          ? 100
          : 0;

    const typingPct = typingEntries.length > 0 ? avgTypingAccuracy : 0;
    const challengePct =
      completedChallengeIds.length > 0
        ? avgChallengeScorePct || Math.min(100, completedChallengeIds.length * 25)
        : 0;

    return [
      {
        id: 'phonetics',
        labelAr: 'الصوتيات',
        pct: progressReport.averagePronunciationScorePct,
        detailAr:
          pronunciationEntries.length > 0
            ? `${pronunciationEntries.length} تقييم نطق`
            : 'بانتظار تسجيل نطق',
      },
      {
        id: 'vocab_fsrs',
        labelAr: 'المفردات FSRS',
        pct: vocabPct,
        detailAr: `${totalFsrsCards} بطاقة (${dueFsrsCards.length} مستحقة) · ${masteredVocabCount} كلمة`,
      },
      {
        id: 'quizzes',
        labelAr: 'الاختبارات',
        pct: progressReport.averageQuizScorePct,
        detailAr: `${scheduleMetrics.completedQuizzesCount}/${scheduleMetrics.totalQuizzesCount} اختبار مجتاز`,
      },
      {
        id: 'listening_video',
        labelAr: 'الاستماع والفيديو',
        pct: listeningPct,
        detailAr: `${watched80PlusCount} مكتمل · ${videoWatchLogs.length} سجل`,
      },
      {
        id: 'typing',
        labelAr: 'الكتابة والكيبورد',
        pct: typingPct,
        detailAr:
          typingEntries.length > 0
            ? `${bestTypingWpm} WPM · ${typingEntries.filter((t) => t.passed).length}/${TYPING_LESSONS.length} دروس`
            : 'لم تبدأ دروس الكيبورد بعد',
      },
      {
        id: 'challenges',
        labelAr: 'التحديات',
        pct: challengePct,
        detailAr: `${completedChallengeIds.length} تحدي مكتمل`,
      },
    ];
  }, [
    activeState.fsrsCards,
    activeState.masteredVocabIds?.length,
    avgChallengeScorePct,
    avgTypingAccuracy,
    bestTypingWpm,
    completedChallengeIds.length,
    dueFsrsCards.length,
    progressReport.averagePronunciationScorePct,
    progressReport.averageQuizScorePct,
    pronunciationEntries.length,
    scheduleMetrics.completedQuizzesCount,
    scheduleMetrics.totalQuizzesCount,
    totalFsrsCards,
    typingEntries,
    videoWatchLogs,
    watched80PlusCount,
  ]);

  useEffect(() => {
    if (activeTab === 'chat_reports' && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeTab, teacherChatMessages.length]);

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

  const performCloudRefresh = useCallback(
    async (silent: boolean) => {
      if (silent && isAutoPollingRef.current) return;
      if (silent) {
        isAutoPollingRef.current = true;
      } else {
        setRefreshBanner(null);
        setIsRefreshing(true);
      }

      try {
        if (onRefreshFromCloud) {
          const res = await onRefreshFromCloud();
          if (res.ok && res.state) {
            const merged = mergeSyncedTeacherState(
              activeStateRef.current,
              res.state,
              res.state.teacherDirectives,
            );
            setActiveState(merged);
            setPresenceNowMs(Date.now());
            if (!silent) {
              setRefreshBanner({
                ok: true,
                text: 'تم تحديث بيانات الطالب حسام بنجاح.',
              });
            }
          } else if (!silent) {
            setRefreshBanner({
              ok: false,
              text: res.errorAr || 'تعذر تحديث البيانات من السحابة.',
            });
          }
          return;
        }

        if (
          source === 'cloud' &&
          effectiveRoomCode &&
          activePin &&
          cloudConfigured
        ) {
          const cloudRes = await fetchTeacherMonitorView(
            effectiveRoomCode,
            activePin,
          );
          if (cloudRes.ok && cloudRes.state) {
            const merged = mergeSyncedTeacherState(
              activeStateRef.current,
              cloudRes.state,
              cloudRes.teacherDirectives,
            );
            setActiveState(merged);
            setPresenceNowMs(Date.now());
            onUpdateStudentState(merged);
            if (!silent) {
              setRefreshBanner({
                ok: true,
                text: 'تم جلب أحدث بيانات الطالب حسام من السحابة.',
              });
            }
          } else if (!silent) {
            setRefreshBanner({
              ok: false,
              text: cloudRes.errorAr || 'تعذر تحديث بيانات الغرفة السحابية.',
            });
          }
          return;
        }

        if (!silent) {
          setActiveState(studentState);
          setPresenceNowMs(Date.now());
          setRefreshBanner({
            ok: true,
            text: 'تم تحديث القراءة المحلية لبيانات الطالب حسام.',
          });
        }
      } finally {
        if (silent) {
          isAutoPollingRef.current = false;
        } else {
          setIsRefreshing(false);
        }
      }
    },
    [
      activePin,
      cloudConfigured,
      effectiveRoomCode,
      onRefreshFromCloud,
      onUpdateStudentState,
      source,
      studentState,
    ],
  );

  // Auto-poll cloud refresh cleanly every 25s when connected to Supabase cloud room
  useEffect(() => {
    if (source !== 'cloud' || typeof window === 'undefined') return;
    const canPollCloud =
      Boolean(onRefreshFromCloud) ||
      Boolean(effectiveRoomCode && activePin && cloudConfigured);
    if (!canPollCloud) return;

    const intervalId = window.setInterval(() => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden'
      ) {
        return;
      }
      void performCloudRefresh(true);
    }, CLOUD_AUTO_POLL_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [
    activePin,
    cloudConfigured,
    effectiveRoomCode,
    onRefreshFromCloud,
    performCloudRefresh,
    source,
  ]);

  const handleRefreshStudent = async () => {
    await performCloudRefresh(false);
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
          const syncedDirectives =
            cloudPush.teacherDirectives ?? nextState.teacherDirectives;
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

  const handleSendTeacherChat = async (e: FormEvent) => {
    e.preventDefault();
    setChatFeedback(null);

    const attachedResource = chatAttachmentId
      ? teacherResourcesList.find((r) => r.id === chatAttachmentId)
      : undefined;
    const cleanText = chatText.trim();

    if (!cleanText && !attachedResource) {
      setChatFeedback({
        ok: false,
        text: 'اكتب رسالة للطالب حسام أو اختر مصدراً مرفقاً قبل الإرسال.',
      });
      return;
    }

    const cleanTeacherName = teacherNameInput.trim() || 'المعلم المشرف';
    setIsSendingChat(true);
    try {
      const nextState = addTeacherChatMessage(activeState, {
        senderRole: 'teacher',
        senderName: cleanTeacherName,
        text: cleanText,
        attachmentTitle: attachedResource?.titleAr,
        attachmentUrl: attachedResource?.url || attachedResource?.fileDataUrl,
      });

      const latestMsg =
        nextState.teacherChatMessages?.[
          nextState.teacherChatMessages.length - 1
        ];

      setActiveState(nextState);
      onUpdateStudentState(nextState);
      setChatText('');
      setChatAttachmentId('');

      if (
        latestMsg &&
        source === 'cloud' &&
        effectiveRoomCode &&
        activePin &&
        cloudConfigured
      ) {
        const cloudRes = await submitTeacherChatMessageToCloud(
          effectiveRoomCode,
          activePin,
          latestMsg,
          nextState,
        );
        if (cloudRes.ok) {
          if (Array.isArray(cloudRes.teacherChatMessages)) {
            const mergedChat = mergeTeacherChatMessages(
              cloudRes.teacherChatMessages,
              nextState.teacherChatMessages,
            );
            const syncedState: AppState = {
              ...nextState,
              teacherChatMessages: mergedChat,
            };
            setActiveState(syncedState);
            onUpdateStudentState(syncedState);
          }
          setChatFeedback({
            ok: true,
            text: 'تم إرسال رسالتك للطالب حسام ومزامنتها سحابياً بنجاح.',
          });
        } else {
          setChatFeedback({
            ok: false,
            text:
              cloudRes.errorAr ||
              'تم حفظ الرسالة محلياً، لكن تعذر إرسالها للغرفة السحابية.',
          });
        }
      } else {
        setChatFeedback({
          ok: true,
          text: 'تم إرسال الرسالة وستظهر مباشرة في صفحة الطالب حسام.',
        });
      }
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleResourceFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setResourceFeedback(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size >= MAX_TEACHER_UPLOAD_BYTES) {
      setUploadedFileName('');
      setUploadedFileDataUrl('');
      e.target.value = '';
      setResourceFeedback({
        ok: false,
        text: `حجم الملف (${Math.round(file.size / 1024)} كيلوبايت) يتجاوز الحد الآمن (أقل من 400 كيلوبايت). اختر ملفاً أصغر أو أدخل رابطاً مباشراً للملف.`,
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        setResourceFeedback({
          ok: false,
          text: 'تعذر قراءة الملف المختار. جرب ملفاً آخر بصيغة PDF أو TXT أو MD.',
        });
        return;
      }
      setUploadedFileName(file.name);
      setUploadedFileDataUrl(result);
      setResourceKind('pdf_file');
      if (!resourceTitleAr.trim()) {
        const stem = file.name.replace(/\.[^/.]+$/, '').trim();
        if (stem) setResourceTitleAr(stem);
      }
    };
    reader.onerror = () => {
      setResourceFeedback({
        ok: false,
        text: 'حدث خطأ أثناء قراءة الملف من جهازك.',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleClearUploadedFile = () => {
    setUploadedFileName('');
    setUploadedFileDataUrl('');
    if (resourceFileInputRef.current) {
      resourceFileInputRef.current.value = '';
    }
  };

  const handleAddAndPlaceTeacherResource = async (e: FormEvent) => {
    e.preventDefault();
    setResourceFeedback(null);

    const cleanTitle =
      resourceTitleAr.trim() ||
      uploadedFileName.replace(/\.[^/.]+$/, '').trim();
    const cleanUrl = resourceUrl.trim();
    const cleanNotes = resourceNotesAr.trim();

    if (!cleanTitle) {
      setResourceFeedback({
        ok: false,
        text: 'يرجى إدخال عنوان المصدر أو اختيار ملف أولاً.',
      });
      return;
    }

    if (resourceKind === 'youtube' && !cleanUrl) {
      setResourceFeedback({
        ok: false,
        text: 'يرجى إدخال رابط فيديو أو قائمة يوتيوب عند اختيار نوع «فيديو يوتيوب».',
      });
      return;
    }

    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl)) {
      setResourceFeedback({
        ok: false,
        text: 'الرابط يجب أن يبدأ بـ https:// أو http:// بشكل صحيح.',
      });
      return;
    }

    const cleanTeacherName = teacherNameInput.trim() || 'المعلم المشرف';
    setIsPlacingResource(true);
    try {
      const result = await analyzeAndPlaceTeacherResourceWithAi(activeState, {
        titleAr: cleanTitle,
        kind: resourceKind,
        url: cleanUrl || undefined,
        fileDataUrl: uploadedFileDataUrl || undefined,
        fileName: uploadedFileName || undefined,
        notesAr: cleanNotes || undefined,
        addedByTeacherName: cleanTeacherName,
      });

      let nextState = result.nextState;
      setActiveState(nextState);
      onUpdateStudentState(nextState);

      if (
        source === 'cloud' &&
        effectiveRoomCode &&
        activePin &&
        cloudConfigured
      ) {
        const cloudRes = await submitTeacherResourceToCloud(
          effectiveRoomCode,
          activePin,
          result.placedResource,
          nextState,
        );
        if (cloudRes.ok) {
          if (Array.isArray(cloudRes.teacherResources)) {
            nextState = {
              ...nextState,
              teacherResources: mergeTeacherResources(
                cloudRes.teacherResources,
                nextState.teacherResources,
              ),
            };
          }
          if (
            cloudRes.usedSnapshotFallback === false &&
            nextState.teacherMonitor?.teacherPinHash
          ) {
            await upsertStudentMonitorSnapshot(
              effectiveRoomCode,
              nextState.teacherMonitor.teacherPinHash,
              nextState,
            );
          }
          setActiveState(nextState);
          onUpdateStudentState(nextState);
        }
      }

      setResourceFeedback({
        ok: true,
        text: result.explanationAr,
        placedResource: result.placedResource,
      });

      setResourceTitleAr('');
      setResourceUrl('');
      setResourceNotesAr('');
      handleClearUploadedFile();
    } catch {
      setResourceFeedback({
        ok: false,
        text: 'تعذر تحليل موضع المصدر بالذكاء الاصطناعي. حاول مجدداً.',
      });
    } finally {
      setIsPlacingResource(false);
    }
  };

  const handleShareResourceInChat = (resource: TeacherAttachedResource) => {
    setChatAttachmentId(resource.id);
    setActiveTab('chat_reports');
    inspectorSectionRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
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
              <div className="space-y-1.5">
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

                {/* Live Student Online / Active Presence Badge */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    data-testid="teacher-live-presence-badge"
                    aria-live="polite"
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
                      isStudentOnlineNow
                        ? 'border-success-border bg-success-tint text-success'
                        : 'border-border-strong bg-surface-muted text-ink-muted'
                    }`}
                  >
                    {isStudentOnlineNow ? (
                      <>
                        <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-success" />
                        </span>
                        <Wifi className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          نشط الآن في الموقع · يتصفح:{' '}
                          {studentPresence?.currentTabAr || 'حصتي الآن'}
                          {studentPresence?.currentLessonTitleAr
                            ? ` · ${studentPresence.currentLessonTitleAr}`
                            : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <span
                          className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-ink-subtle"
                          aria-hidden="true"
                        />
                        <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {studentPresence?.lastSeenAt
                            ? `غير متصل حالياً · آخر ظهور: ${formatTimestampAr(studentPresence.lastSeenAt)}${studentPresence.currentTabAr ? ` (${studentPresence.currentTabAr})` : ''}`
                            : 'غير متصل حالياً · بانتظار دخول الطالب'}
                        </span>
                      </>
                    )}
                  </span>

                  {typeof studentPresence?.sessionMinutesToday === 'number' &&
                  studentPresence.sessionMinutesToday > 0 ? (
                    <span className="inline-flex items-center rounded-full border border-border-hairline bg-surface-muted px-2.5 py-0.5 text-[11px] font-bold text-ink-muted tabular-nums">
                      جلسة اليوم: {studentPresence.sessionMinutesToday} دقيقة
                    </span>
                  ) : null}
                </div>

                <p className="text-xs text-ink-muted">
                  آخر تحديث لبيانات الطالب:{' '}
                  {formatTimestampAr(lastSyncedAt ?? activeState.updatedAt)}
                  {' · '}
                  تاريخ الخطة الحالي: {formatArabicDate(activeState.settings.currentDate)}
                  {source === 'cloud' ? ' · تحديث تلقائي كل ٢٥ ثانية' : ''}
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
          ref={inspectorSectionRef}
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
              data-testid="teacher-tab-videos"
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
              data-testid="teacher-tab-assessments"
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
              data-testid="teacher-tab-timeline"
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

            <button
              type="button"
              role="tab"
              data-testid="teacher-tab-chat-reports"
              aria-selected={activeTab === 'chat_reports'}
              onClick={() => setActiveTab('chat_reports')}
              className="studio-btn min-h-[40px] px-3.5 text-xs sm:text-sm"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>شات وتقارير المعلم</span>
              {teacherChatMessages.length > 0 ? (
                <span className="rounded-full border border-primary-border bg-primary-tint px-1.5 py-0.5 text-[10px] font-extrabold text-primary tabular-nums">
                  {teacherChatMessages.length}
                </span>
              ) : null}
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

                {/* Direct Passwordless Notice */}
                <div className="rounded-2xl border border-primary-border/60 bg-primary-tint/20 p-3.5 text-xs text-ink leading-relaxed">
                  الدخول لبوابة المعلم مفتوح مباشرة بدون كلمة سر لتسهيل متابعة
                  حسام ومشاركة رابط الدعوة مع المشرف بضغطة واحدة.
                </div>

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

          {/* Tab 5: Live Teacher <-> Student Chat & Visual Comprehensive Reports */}
          {activeTab === 'chat_reports' ? (
            <div
              data-testid="teacher-chat-reports-panel"
              className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start"
            >
              {/* Left/Top: Visual Progress Report Card */}
              <div className="xl:col-span-6 rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 sm:p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart3
                      className="h-5 w-5 text-primary"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold text-ink">
                        التقرير البصري الشامل لتقدم {studentName}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        ملخص المهارات الست، تقدم المستويات (A0 → C1)، وسجل
                        المشاهدات ونقاط الضعف.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      data-testid="chat-reports-download-pdf-btn"
                      onClick={() => downloadTeacherProgressPdf(activeState)}
                      className="studio-btn min-h-[36px] px-3 text-xs font-bold"
                    >
                      <FileDown
                        className="h-3.5 w-3.5 text-primary"
                        aria-hidden="true"
                      />
                      <span>تحميل تقرير PDF للمعلم</span>
                    </button>
                    <button
                      type="button"
                      data-testid="chat-reports-copy-whatsapp-btn"
                      onClick={handleCopyWhatsappSummary}
                      className="studio-btn min-h-[36px] px-3 text-xs font-bold"
                    >
                      {copiedTarget === 'whatsapp' ? (
                        <>
                          <Check
                            className="h-3.5 w-3.5 text-success"
                            aria-hidden="true"
                          />
                          <span>تم نسخ الملخص</span>
                        </>
                      ) : (
                        <>
                          <Copy
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                          <span>نسخ ملخص واتساب</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 6 Skill Bars */}
                <div className="space-y-3">
                  <h3 className="text-xs sm:text-sm font-extrabold text-ink">
                    توزيع المهارات الست (من السجل الفعلي)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {skillReportBars.map((skill) => (
                      <div
                        key={skill.id}
                        className="rounded-xl border border-border-hairline bg-surface p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-ink">
                            {skill.labelAr}
                          </span>
                          <span className="font-extrabold text-primary tabular-nums">
                            {skill.pct}%
                          </span>
                        </div>
                        <AnimatedProgressBar
                          valuePct={skill.pct}
                          label={skill.labelAr}
                          heightClass="h-1.5"
                          fillClass={
                            skill.pct >= 75 ? 'bg-success' : 'bg-primary'
                          }
                        />
                        <p className="text-[11px] text-ink-muted tabular-nums">
                          {skill.detailAr}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* A0 -> C1 Completion Breakdown */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-extrabold text-ink">
                      خريطة الإنجاز عبر المستويات (A0 → C1)
                    </h3>
                    <span className="text-[11px] font-bold text-primary tabular-nums">
                      الطلاقة الكلية: {fluencyRoadmap.overallFluencyPct}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {fluencyRoadmap.tiers.map((tier) => (
                      <div
                        key={tier.level}
                        className={`rounded-xl border p-2.5 space-y-1.5 ${
                          tier.completed
                            ? 'border-success-border bg-success-tint/40'
                            : tier.unlocked
                              ? 'border-primary-border bg-surface'
                              : 'border-border-hairline bg-surface-muted/60 opacity-85'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-xs">
                          <span className="font-extrabold text-ink ltr-isolate">
                            {tier.level}
                          </span>
                          <span className="font-bold text-primary tabular-nums">
                            {tier.completionPct}%
                          </span>
                        </div>
                        <AnimatedProgressBar
                          valuePct={tier.completionPct}
                          label={`تقدم مستوى ${tier.level}`}
                          heightClass="h-1.5"
                          fillClass={
                            tier.completed ? 'bg-success' : 'bg-primary'
                          }
                        />
                        <p className="text-[10px] text-ink-muted truncate">
                          {tier.titleAr}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Video Watch Table Summary */}
                <div className="space-y-2">
                  <h3 className="text-xs sm:text-sm font-extrabold text-ink">
                    ملخص جدول مشاهدات الفيديو ({videoWatchLogs.length})
                  </h3>
                  {videoWatchLogs.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border-strong bg-surface p-3 text-xs text-ink-muted">
                      لم تُسجّل مشاهدات فيديو حتى الآن.
                    </p>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-border-hairline bg-surface">
                      <table className="w-full text-right text-xs">
                        <thead className="border-b border-border-hairline bg-surface-muted/60 text-[11px] text-ink-muted">
                          <tr>
                            <th className="px-3 py-2 font-bold">الفيديو</th>
                            <th className="px-2 py-2 font-bold">النسبة</th>
                            <th className="px-2 py-2 font-bold">المدة</th>
                            <th className="px-2 py-2 font-bold">السرعة</th>
                            <th className="px-2 py-2 font-bold">الفحص</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-hairline">
                          {videoWatchLogs.slice(0, 6).map((log) => {
                            const check = postVideoChecks[log.resourceId];
                            const pct = Math.min(
                              100,
                              Math.max(0, Math.round(log.watchPct)),
                            );
                            return (
                              <tr
                                key={`tbl-${log.resourceId}-${log.episodeIndex ?? 's'}-${log.segmentId ?? 'a'}`}
                              >
                                <td className="px-3 py-2 font-semibold text-ink max-w-[160px] truncate">
                                  {log.titleAr}
                                </td>
                                <td className="px-2 py-2 font-bold tabular-nums text-primary">
                                  {pct}%
                                </td>
                                <td className="px-2 py-2 text-ink-muted tabular-nums">
                                  {formatDurationAr(log.watchedSeconds)}
                                </td>
                                <td className="px-2 py-2 text-ink-muted tabular-nums ltr-isolate">
                                  {log.playbackRate ? `${log.playbackRate}x` : '1x'}
                                </td>
                                <td className="px-2 py-2 tabular-nums">
                                  {check ? `${check.scorePct}%` : '-'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Weak Spots Summary */}
                <div className="space-y-2">
                  <h3 className="text-xs sm:text-sm font-extrabold text-ink">
                    نقاط الضعف والأخطاء المتكررة ({weakSpotAnalysis.weakAreasAr.length})
                  </h3>
                  {weakSpotAnalysis.weakAreasAr.length === 0 &&
                  recurringErrors.length === 0 ? (
                    <p className="rounded-xl border border-success-border bg-success-tint/50 px-3 py-2 text-xs font-semibold text-success">
                      أداء الطالب متوازن حالياً بدون نقاط ضعف حرجة.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {weakSpotAnalysis.weakAreasAr.slice(0, 4).map((area) => (
                        <li
                          key={area}
                          className="rounded-lg border border-warning-border bg-warning-tint px-3 py-1.5 text-xs font-semibold text-warning-hover"
                        >
                          {area}
                        </li>
                      ))}
                      {recurringErrors.slice(0, 3).map((err) => (
                        <li
                          key={`weak-${err.tag}-${err.exampleEn}`}
                          className="rounded-lg border border-border-hairline bg-surface px-3 py-1.5 text-xs text-ink-muted flex items-center justify-between gap-2"
                        >
                          <span className="font-semibold text-ink">
                            {err.tag}
                          </span>
                          <span className="text-[11px] ltr-isolate">
                            {err.exampleEn} {'->'} {err.correctionEn}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Right/Main: Live Teacher <-> Student Chat */}
              <div
                data-testid="teacher-direct-chat-card"
                className="xl:col-span-6 rounded-2xl border border-primary-border bg-surface-muted/30 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare
                      className="h-5 w-5 text-primary"
                      aria-hidden="true"
                    />
                    <div>
                      <h2 className="text-base sm:text-lg font-extrabold text-ink">
                        محادثة مباشرة مع الطالب {studentName}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        تواصل مباشر ثنائي الاتجاه مع إمكانية إرفاق أي مصدر أضفته
                        للخطة.
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-border-strong bg-surface px-2.5 py-0.5 text-xs font-bold text-ink tabular-nums">
                    {teacherChatMessages.length} رسالة
                  </span>
                </div>

                {/* Chat Thread */}
                <div
                  ref={chatScrollRef}
                  data-testid="teacher-chat-messages-list"
                  className="rounded-xl border border-border-hairline bg-surface p-3 sm:p-4 max-h-[380px] min-h-[220px] overflow-y-auto space-y-2.5"
                >
                  {teacherChatMessages.length === 0 ? (
                    <div className="h-full min-h-[180px] flex flex-col items-center justify-center text-center space-y-2 px-4">
                      <MessageSquare
                        className="h-7 w-7 text-ink-subtle"
                        aria-hidden="true"
                      />
                      <p className="text-xs sm:text-sm font-bold text-ink">
                        لا توجد رسائل محادثة مباشرة بعد
                      </p>
                      <p className="text-xs text-ink-muted max-w-sm">
                        أرسل رسالة ترحيب أو متابعة لـ {studentName} من الصندوق
                        أدناه وستظهر فوراً في صفحة الطالب الرئيسية.
                      </p>
                    </div>
                  ) : (
                    teacherChatMessages.map((msg) => {
                      const isTeacher = msg.senderRole === 'teacher';
                      return (
                        <div
                          key={msg.id}
                          className={`rounded-xl border p-3 space-y-1.5 text-xs ${
                            isTeacher
                              ? 'border-primary-border bg-primary-tint/45 ms-4'
                              : 'border-success-border bg-success-tint/40 me-4'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-extrabold ${
                                isTeacher ? 'text-primary' : 'text-success'
                              }`}
                            >
                              {isTeacher ? 'المعلم' : 'الطالب'} ·{' '}
                              {msg.senderName}
                            </span>
                            <span className="text-[11px] text-ink-subtle tabular-nums">
                              {formatTimestampAr(msg.createdAt)}
                            </span>
                          </div>
                          <p className="text-ink whitespace-pre-wrap leading-relaxed">
                            {msg.text}
                          </p>
                          {msg.attachmentTitle || msg.attachmentUrl ? (
                            <div className="pt-1">
                              {msg.attachmentUrl ? (
                                <a
                                  href={msg.attachmentUrl}
                                  target={
                                    msg.attachmentUrl.startsWith('data:')
                                      ? undefined
                                      : '_blank'
                                  }
                                  rel={
                                    msg.attachmentUrl.startsWith('data:')
                                      ? undefined
                                      : 'noopener noreferrer'
                                  }
                                  download={
                                    msg.attachmentUrl.startsWith('data:')
                                      ? msg.attachmentTitle || 'resource'
                                      : undefined
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface px-2.5 py-1 text-[11px] font-bold text-primary hover:underline"
                                >
                                  <Paperclip
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {msg.attachmentTitle || 'فتح المرفق'}
                                  </span>
                                  <ExternalLink
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                </a>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-surface px-2.5 py-1 text-[11px] font-bold text-ink-muted">
                                  <Paperclip
                                    className="h-3 w-3 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>{msg.attachmentTitle}</span>
                                </span>
                              )}
                            </div>
                          ) : null}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Chat Composer */}
                <form
                  onSubmit={handleSendTeacherChat}
                  data-testid="teacher-chat-form"
                  className="space-y-3"
                >
                  {teacherResourcesList.length > 0 ? (
                    <div className="space-y-1">
                      <label
                        htmlFor="teacher-chat-attachment"
                        className="block text-xs font-bold text-ink"
                      >
                        إرفاق مصدر مضاف من المعلم (اختياري)
                      </label>
                      <select
                        id="teacher-chat-attachment"
                        data-testid="teacher-chat-attach-select"
                        value={chatAttachmentId}
                        onChange={(e) => setChatAttachmentId(e.target.value)}
                        className="w-full min-h-[38px] rounded-xl border border-border-strong bg-surface px-3 py-1.5 text-xs text-ink"
                      >
                        <option value="">بدون مرفق</option>
                        {teacherResourcesList.map((res) => (
                          <option key={res.id} value={res.id}>
                            {res.titleAr} (اليوم {res.aiPlacedDayNumber} ·{' '}
                            {res.aiTargetCefr})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  <div className="space-y-1">
                    <label
                      htmlFor="teacher-chat-message-input"
                      className="block text-xs font-bold text-ink"
                    >
                      رسالة جديدة للطالب {studentName}
                    </label>
                    <textarea
                      id="teacher-chat-message-input"
                      data-testid="teacher-chat-input"
                      rows={3}
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      onKeyDown={(e) => {
                        if (
                          e.key === 'Enter' &&
                          !e.shiftKey &&
                          !e.nativeEvent.isComposing
                        ) {
                          e.preventDefault();
                          void handleSendTeacherChat(
                            e as unknown as FormEvent,
                          );
                        }
                      }}
                      placeholder={`اكتب رسالتك المباشرة إلى ${studentName} (مثال: أحسنت في درس اليوم، راجع المرفق قبل التمرين القادم)...`}
                      className="w-full rounded-xl border border-border-strong bg-surface p-3 text-sm text-ink placeholder:text-ink-subtle"
                    />
                  </div>

                  {chatFeedback ? (
                    <div
                      role="status"
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold flex items-center gap-2 ${
                        chatFeedback.ok
                          ? 'border-success-border bg-success-tint text-success'
                          : 'border-danger-border bg-danger-tint text-danger'
                      }`}
                    >
                      {chatFeedback.ok ? (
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
                      <span>{chatFeedback.text}</span>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    data-testid="teacher-chat-send-btn"
                    disabled={isSendingChat}
                    data-loading={isSendingChat ? 'true' : undefined}
                    className="studio-btn studio-btn-primary w-full min-h-[44px] text-sm font-bold"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isSendingChat
                        ? 'جاري إرسال الرسالة...'
                        : 'إرسال رسالة مباشرة للطالب'}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </section>

        {/* Teacher Resource & File Uploader + AI Plan Placement */}
        <section
          data-testid="teacher-resource-uploader-section"
          className="studio-card p-4 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-border bg-primary-tint text-primary">
                <FolderPlus className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-ink">
                  إضافة مصدر أو ملف للطالب + تحديد موضعه بالـ AI
                </h2>
                <p className="text-xs text-ink-muted">
                  أضف رابط فيديو يوتيوب، مقالاً تعليمياً، أو ملف PDF/نصي ليقوم
                  المساعد الذكي بتحديد اليوم والدرس الأنسب له في خطة {studentName}.
                </p>
              </div>
            </div>
            <span className="rounded-full border border-border-strong bg-surface-muted px-3 py-1 text-xs font-bold text-ink tabular-nums">
              المصادر المضافة: {teacherResourcesList.length}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Form: Add resource or upload file */}
            <form
              onSubmit={handleAddAndPlaceTeacherResource}
              data-testid="teacher-resource-form"
              className="lg:col-span-6 rounded-2xl border border-primary-border bg-surface-muted/40 p-4 sm:p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="teacher-resource-title"
                    className="block text-xs font-bold text-ink"
                  >
                    عنوان المصدر أو الملف
                  </label>
                  <input
                    id="teacher-resource-title"
                    data-testid="teacher-resource-title-input"
                    type="text"
                    value={resourceTitleAr}
                    onChange={(e) => setResourceTitleAr(e.target.value)}
                    placeholder="مثال: English Phonics Practice Sheet"
                    className="w-full min-h-[40px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-ink placeholder:text-ink-subtle"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="teacher-resource-kind"
                    className="block text-xs font-bold text-ink"
                  >
                    نوع المصدر
                  </label>
                  <select
                    id="teacher-resource-kind"
                    data-testid="teacher-resource-kind-select"
                    value={resourceKind}
                    onChange={(e) =>
                      setResourceKind(
                        e.target.value as TeacherAttachedResource['kind'],
                      )
                    }
                    className="w-full min-h-[40px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-ink"
                  >
                    <option value="youtube">فيديو يوتيوب (youtube)</option>
                    <option value="article_link">
                      رابط مقال أو موقع (article_link)
                    </option>
                    <option value="pdf_file">
                      ملف PDF أو مستند (pdf_file)
                    </option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="teacher-resource-url"
                  className="block text-xs font-bold text-ink"
                >
                  رابط المصدر (URL — مطلوب ليوتيوب أو الروابط)
                </label>
                <input
                  id="teacher-resource-url"
                  data-testid="teacher-resource-url-input"
                  type="url"
                  dir="ltr"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://..."
                  className="w-full min-h-[40px] rounded-xl border border-border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-ink placeholder:text-ink-subtle"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="teacher-resource-file"
                  className="block text-xs font-bold text-ink"
                >
                  أو رفع ملف من جهازك (PDF / TXT / MD / DOC — أقل من 400 كيلوبايت)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="teacher-resource-file"
                    className="studio-btn min-h-[38px] px-3 text-xs font-bold cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>اختيار ملف</span>
                  </label>
                  <input
                    ref={resourceFileInputRef}
                    id="teacher-resource-file"
                    data-testid="teacher-resource-file-input"
                    type="file"
                    accept=".pdf,.txt,.md,.doc,.docx"
                    onChange={handleResourceFileChange}
                    className="sr-only"
                  />
                  {uploadedFileName ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-success-border bg-success-tint px-2.5 py-1 text-[11px] font-bold text-success">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="ltr-isolate">{uploadedFileName}</span>
                      <button
                        type="button"
                        onClick={handleClearUploadedFile}
                        aria-label="إزالة الملف المختار"
                        className="rounded-full p-0.5 hover:bg-surface"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ) : (
                    <span className="text-[11px] text-ink-muted">
                      لا يوجد ملف مرفوع حالياً
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="teacher-resource-notes"
                  className="block text-xs font-bold text-ink"
                >
                  ملاحظات المعلم (تساعد الـ AI على وضع المصدر في الدرس الدقيق)
                </label>
                <textarea
                  id="teacher-resource-notes"
                  data-testid="teacher-resource-notes-input"
                  rows={2}
                  value={resourceNotesAr}
                  onChange={(e) => setResourceNotesAr(e.target.value)}
                  placeholder="مثال: تدريب عملي على نطق P/B والحروف المتحركة لدرس البداية A0..."
                  className="w-full rounded-xl border border-border-strong bg-surface p-3 text-xs sm:text-sm text-ink placeholder:text-ink-subtle"
                />
              </div>

              {resourceFeedback ? (
                <div
                  role="status"
                  data-testid="teacher-resource-ai-banner"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs space-y-1 ${
                    resourceFeedback.ok
                      ? 'border-success-border bg-success-tint text-success'
                      : 'border-danger-border bg-danger-tint text-danger'
                  }`}
                >
                  <div className="flex items-start gap-2 font-bold">
                    {resourceFeedback.ok ? (
                      <Sparkles
                        className="h-4 w-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="h-4 w-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span>{resourceFeedback.text}</span>
                  </div>
                  {resourceFeedback.placedResource ? (
                    <p className="text-[11px] font-semibold ps-6">
                      الموضع المعتمد: اليوم{' '}
                      {resourceFeedback.placedResource.aiPlacedDayNumber} ·{' '}
                      {lessonByIdMap.get(
                        resourceFeedback.placedResource.aiTargetLessonId,
                      )?.titleAr ??
                        resourceFeedback.placedResource.aiTargetLessonId}{' '}
                      ({resourceFeedback.placedResource.aiTargetCefr})
                    </p>
                  ) : null}
                </div>
              ) : null}

              <button
                type="submit"
                data-testid="teacher-resource-submit-btn"
                disabled={isPlacingResource}
                data-loading={isPlacingResource ? 'true' : undefined}
                className="studio-btn studio-btn-primary w-full min-h-[46px] text-sm font-bold"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {isPlacingResource
                    ? 'جاري تحليل المحتوى وتحديد موضعه بالـ AI...'
                    : 'إضافة وتحليل موضعها بالخطة بالـ AI'}
                </span>
              </button>
            </form>

            {/* List of AI-placed Teacher Resources */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-ink">
                  المصادر والملفات المضافة والموضوعة بالـ AI (
                  {teacherResourcesList.length})
                </h3>
              </div>

              {teacherResourcesList.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border-strong bg-surface-muted p-6 text-center space-y-2">
                  <FileText
                    className="h-8 w-8 mx-auto text-ink-subtle"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-bold text-ink">
                    لم تُضف مصادر أو ملفات بعد
                  </p>
                  <p className="text-xs text-ink-muted max-w-md mx-auto">
                    أضف أي فيديو أو رابط أو ورقة عمل من النموذج المجاور وسيحدد
                    الذكاء الاصطناعي اليوم والدرس المناسبين لـ {studentName}
                    تلقائياً.
                  </p>
                </div>
              ) : (
                <ul
                  data-testid="teacher-resources-list"
                  className="space-y-3 max-h-[480px] overflow-y-auto pe-1"
                >
                  {teacherResourcesList.map((res) => {
                    const kindMeta = RESOURCE_KIND_META[res.kind] ?? {
                      labelAr: res.kind,
                      badgeClass:
                        'border-border-strong bg-surface-muted text-ink-muted',
                    };
                    const targetLesson = lessonByIdMap.get(res.aiTargetLessonId);
                    const openHref = res.url || res.fileDataUrl;

                    return (
                      <li
                        key={res.id}
                        className="rounded-2xl border border-border-hairline bg-surface-muted/50 p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-ink">
                                {res.titleAr}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${kindMeta.badgeClass}`}
                              >
                                {kindMeta.labelAr}
                              </span>
                            </div>
                            <p className="text-[11px] text-ink-subtle">
                              أضافها: {res.addedByTeacherName} ·{' '}
                              {formatTimestampAr(res.createdAt)}
                              {res.fileName ? ` · الملف: ${res.fileName}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl border border-primary-border bg-primary-tint/50 px-3 py-2 text-xs space-y-1">
                          <p className="font-extrabold text-primary flex items-center gap-1.5">
                            <Sparkles
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              وضعها AI في: اليوم {res.aiPlacedDayNumber} ·{' '}
                              {targetLesson?.titleAr ?? res.aiTargetLessonId} (
                              {res.aiTargetCefr})
                            </span>
                          </p>
                          <p className="text-ink-muted leading-relaxed">
                            {res.aiPlacementReasonAr}
                          </p>
                        </div>

                        {res.notesAr ? (
                          <p className="text-xs text-ink-muted">
                            ملاحظة المعلم: {res.notesAr}
                          </p>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          {openHref ? (
                            <a
                              href={openHref}
                              target={
                                openHref.startsWith('data:')
                                  ? undefined
                                  : '_blank'
                              }
                              rel={
                                openHref.startsWith('data:')
                                  ? undefined
                                  : 'noopener noreferrer'
                              }
                              download={
                                openHref.startsWith('data:')
                                  ? res.fileName || `${res.titleAr}.pdf`
                                  : undefined
                              }
                              className="studio-btn min-h-[34px] px-3 text-xs font-bold"
                            >
                              <ExternalLink
                                className="h-3.5 w-3.5 text-primary"
                                aria-hidden="true"
                              />
                              <span>
                                {openHref.startsWith('data:')
                                  ? 'تحميل / فتح الملف'
                                  : 'فتح المصدر'}
                              </span>
                            </a>
                          ) : null}

                          <button
                            type="button"
                            onClick={() => handleShareResourceInChat(res)}
                            className="studio-btn min-h-[34px] px-3 text-xs font-bold"
                          >
                            <Paperclip
                              className="h-3.5 w-3.5 text-primary"
                              aria-hidden="true"
                            />
                            <span>إرفاق في شات الطالب</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>

        <AppVersionFooter
          compact
          noteAr="بوابة متابعة وإشراف المعلم الفورية"
        />
      </div>
    </div>
  );
}
