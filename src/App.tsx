import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { ArrowRight } from 'lucide-react';
import type {
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiChatMessage,
  AiLessonVerification,
  AiSourceAndLessonRecommendation,
  AiTutorMode,
  AiTutorSettings,
  AppState,
  AudioSettings,
  CapstoneExamProgress,
  DailyMood,
  DaySummary,
  EntryRole,
  EpisodeRange,
  InteractiveLesson,
  LessonDraftProgress,
  LessonStageGateState,
  PeriodicCheckpointProgress,
  PlacementDiagnosticResult,
  PostVideoComprehensionRecord,
  QuizProgress,
  RescheduleResult,
  StudyActivityBucket,
  StudyTask,
  TeacherDirective,
  TeacherMonitorConfig,
  UserSettings,
  VideoResource,
  VideoTimeRange,
  VoiceSessionMetrics,
} from '@/types/coach';
import {
  CURRICULUM_RESOURCES,
  PACE_PRESETS,
  emitNahoolStudentAction,
  type HeaSiteCommandPayload,
} from '@/data/curriculum';
import {
  INTERACTIVE_LESSONS,
  getLessonById,
  getLessonByOrderIndex,
} from '@/data/lessons';
import { TYPING_LESSONS } from '@/data/typingLessons';
import {
  CAPSTONE_LEVEL_EXAMS,
  PERIODIC_CHECKPOINT_QUIZZES,
  QUIZZES,
} from '@/data/quizzes';
import { isSupabaseConfigured } from '@/lib/supabase';
import {
  ensureDefaultTeacherMonitorConfig,
  fetchTeacherMonitorView,
  getCurrentSession,
  linkEmailPasswordToCloudAccount,
  onCloudAuthStateChange,
  pullCloudState,
  pushCloudState,
  reconcileStates,
  signInAnonymouslyCloud,
  signInWithEmail,
  signOutCloud,
  signUpWithEmail,
  upsertStudentMonitorSnapshot,
  type CloudAuthResult,
  type CloudSignOutResult,
  type PushCloudStateResult,
} from '@/utils/cloudSync';

const CLOUD_OPT_OUT_KEY = 'hossam_english_cloud_opt_out_v1';
const THEME_STORAGE_KEY = 'hea-theme-v2';
const LEGACY_THEME_STORAGE_KEY = 'hossam-english-theme';
const SESSION_ROLE_KEY = 'hea-session-role-v1';
const REMEMBER_STUDENT_KEY = 'hea-remember-student-v1';

import {
  acknowledgeTeacherDirective,
  adaptScheduleToProgress,
  addCustomResource,
  addDays,
  addTeacherChatMessage,
  analyzeWeakSpots,
  applyAiBrainPlanChanges,
  applyPlanEvolution,
  applyStreakFreezeIfNeeded,
  applyTeacherDirectiveToState,
  canAccessLessonForLearner,
  generateWeeklyGrowthReport,
  getCurrentStreakDays,
  getDaySummaries,
  getDueFsrsCards,
  getLearnerProgressReport,
  getScheduleMetrics,
  markSegmentWatched,
  mergeTeacherChatMessages,
  mergeTeacherResources,
  rebalancePlanMicroCadence,
  recordActiveStudySeconds,
  recordAiLessonVerification,
  recordCapstoneExamProgress,
  recordChallengeCompletion,
  recordCheckpointProgress,
  recordExternalPlatformVisit,
  recordLearnerMemoryError,
  recordPostVideoComprehension,
  recordPronunciationScore,
  recordQuizResult,
  recordSiteActivityEvent,
  recordTypingResult,
  recordVideoWatchProgress,
  recordVoiceSessionTelemetry,
  removeCustomResource,
  reorderPlanByLiveProgress,
  rescheduleOnDelay,
  reviewFsrsCardInState,
  saveLessonDraft,
  setDailyMood,
  toggleBookReadStatus,
  toggleEpisodeWatched,
  toggleLessonCompleted,
  toggleStrictStepLock,
  toggleTaskStatus,
  toggleVocabMastered,
  updateAiTutorSettings,
  updateAudioSettings,
  updateLessonStageGate,
  updatePlaylistLimit,
  updateSettingsAndRebalance,
  updateStudentPresenceState,
  updateVideoTimeLimit,
  upsertFsrsCardInState,
  evaluatePlacementAndReorderPlan,
  type CreateFsrsCardInput,
  type VideoWatchUpdateInput,
} from '@/utils/scheduler';
import {
  buildLocalAiSourceAndLessonRecommendation,
  rankSourcesAndPickNextLessonWithAi,
  thinkAndModifyScheduleWithAi,
  type SocraticDiscussionEvaluation,
} from '@/utils/aiTutor';
import { CURATED_EXTERNAL_CHANNELS } from '@/data/learningLibrary';
import {
  dismissActiveGuidedTour,
  hasSeenGuidedTour,
  isGuidedTourActive,
  markGuidedTourSeen,
} from '@/utils/guidedTour';
import {
  importBackupJson,
  loadAppState,
  resetAppState,
  saveAppState,
  type ImportBackupResult,
} from '@/utils/storage';
import {
  HeaderStats,
  type ActiveTab,
  type CloudSyncStatus,
} from '@/components/HeaderStats';
import { TodayWorkspace } from '@/components/TodayWorkspace';
import { PronunciationLab } from '@/components/PronunciationLab';
import { LessonWorkspacePage } from '@/components/LessonPlayerModal';
import { LessonsDirectoryPage } from '@/components/LessonsDirectoryPage';
import { ProfilePage } from '@/components/ProfilePage';
import { ScheduleTimeline } from '@/components/ScheduleTimeline';
import { type SetupSection } from '@/components/SetupModal';
import { YouTubeStudio } from '@/components/YouTubeStudio';
import { QuizEngine, type AssessmentPyramidMode } from '@/components/QuizEngine';
import { AiTutorChat } from '@/components/AiTutorChat';
import { WorkEnglishHub } from '@/components/WorkEnglishHub';
import { TypingSpeedLab } from '@/components/TypingSpeedLab';
import { LiveVoiceCallModal } from '@/components/LiveVoiceCallModal';
import { EntryRoleGate, type EnterTeacherPayload } from '@/components/EntryRoleGate';
import { TeacherMonitorPortal } from '@/components/TeacherMonitorPortal';
import {
  BeeTeacher3DAvatar,
  type BeeTeacherTabTarget,
} from '@/components/BeeTeacher3DAvatar';
import { AppVersionFooter } from '@/components/AppVersionFooter';
import { SpeakingVoiceBar } from '@/components/MotionPrimitives';
import {
  buildPathFromAppRoute,
  buildRouteSignature,
  getDocumentTitleForRoute,
  getSafeBaseRouteForHost,
  isManagedHistoryState,
  isNonRootOrSubdomainRoute,
  parseAppRouteFromLocation,
  resolveSubdomainInitialRoute,
  type AppRouteState,
  type LessonStep,
} from '@/utils/appRouter';

function readInitialAppRoute(): AppRouteState {
  if (typeof window === 'undefined') {
    return { tab: 'today' };
  }
  return parseAppRouteFromLocation(
    window.location.pathname,
    window.location.search,
    window.location.hostname,
  );
}

function readInitialAppTheme(): 'light' | 'dark' {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const v2 = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (v2 === 'dark' || v2 === 'light') return v2;
      const legacy = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
      if (legacy === 'dark' || legacy === 'light') return legacy;
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

function readRememberStudentFlag(): boolean {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(REMEMBER_STUDENT_KEY) === '1';
    }
  } catch {
    // Ignore storage errors
  }
  return false;
}

function readInitialEntryRole(initialRoute: AppRouteState): EntryRole | null {
  if (initialRoute.entryRole === 'teacher') {
    return null;
  }
  try {
    if (typeof window !== 'undefined') {
      if (window.sessionStorage?.getItem(SESSION_ROLE_KEY) === 'student') {
        return 'student';
      }
      if (window.localStorage?.getItem(REMEMBER_STUDENT_KEY) === '1') {
        return 'student';
      }
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

const STUDENT_TAB_LABELS: Record<ActiveTab, string> = {
  today: 'صفحة حصتي الآن',
  lessons: 'خريطة الدروس التفاعلية',
  studio: 'استوديو الفيديو والتحديات',
  typing: 'مختبر الكتابة السريعة بالكيبورد',
  quiz: 'الاختبارات والامتحانات الشاملة',
  ai: 'محادثة المعلم الذكي AI',
  work: 'إنجليزية العمل والتداول والذكاء الاصطناعي',
  phonetics: 'مختبر النطق والصوتيات',
  timeline: 'الجدول الزمني للخطة',
  profile: 'تقدمي وإعدادات الخطة',
};

function resolveActiveTodayLesson(
  targetState: AppState,
  unlockedStepNumber: number,
): InteractiveLesson {
  const recentEvents = targetState.studyTelemetry?.recentEvents ?? [];
  const latestSwapped = recentEvents.find(
    (ev) => ev.kind === 'lesson_swapped' && ev.lessonId,
  );
  if (latestSwapped?.lessonId) {
    const matched = getLessonById(latestSwapped.lessonId);
    if (matched) {
      const swapTask = targetState.tasks.find(
        (t) => t.id === `task-lesson-swap-${matched.id}`,
      );
      if (!swapTask || swapTask.status !== 'completed') {
        return matched;
      }
    }
  }

  const taggedTask = targetState.tasks.find(
    (t) =>
      t.status !== 'completed' &&
      (t.id.startsWith('task-lesson-swap-') || t.id.startsWith('task-ai-teacher-')) &&
      t.notesAr,
  );
  if (taggedTask?.notesAr) {
    const idMatch = taggedTask.notesAr.match(/lesson-[a-z0-9-]+/i);
    if (idMatch) {
      const found = getLessonById(idMatch[0]);
      if (found) return found;
    }
  }

  return getLessonByOrderIndex(unlockedStepNumber) ?? INTERACTIVE_LESSONS[0];
}

function buildTeacherSyncSignature(targetState: AppState): string {
  const watchedEps = Object.values(targetState.watchedEpisodes ?? {}).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  const watchedSegs = Object.values(targetState.watchedSegments ?? {}).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  const completedTasksCount = targetState.tasks.filter(
    (t) => t.status === 'completed',
  ).length;
  const watchLogsSig = Object.entries(
    targetState.studyTelemetry?.videoWatchLogs ?? {},
  )
    .map(([id, log]) => `${id}:${Math.round(log.watchPct)}`)
    .sort()
    .join(',');
  const directivesSig = (targetState.teacherDirectives ?? [])
    .map((d) => `${d.id}:${d.status}:${d.updatedAt}`)
    .join(',');
  const chatMessages = targetState.teacherChatMessages ?? [];
  const chatSig = `${chatMessages.length}:${chatMessages[chatMessages.length - 1]?.id ?? ''}`;
  const teacherResources = targetState.teacherResources ?? [];
  const resourcesSig = `${teacherResources.length}:${teacherResources[0]?.id ?? ''}`;
  const presenceBucket = targetState.studentPresence?.lastSeenAt
    ? Math.floor((Date.parse(targetState.studentPresence.lastSeenAt) || 0) / 25_000)
    : 0;
  const presenceSig = targetState.studentPresence
    ? `${targetState.studentPresence.isOnline ? '1' : '0'}:${targetState.studentPresence.currentTabAr}:${targetState.studentPresence.currentLessonTitleAr ?? ''}:${presenceBucket}`
    : '';

  return [
    targetState.teacherMonitor?.roomCode ?? '',
    targetState.teacherMonitor?.teacherPinHash ?? '',
    targetState.teacherMonitor?.cloudShareEnabled ? '1' : '0',
    targetState.settings.learningGoal,
    targetState.settings.currentLevel,
    targetState.tasks.length,
    completedTasksCount,
    (targetState.completedLessonIds ?? []).length,
    Object.keys(targetState.aiVerifiedLessons ?? {}).length,
    Object.keys(targetState.quizProgress ?? {}).length,
    Object.keys(targetState.checkpointProgress ?? {}).length,
    Object.keys(targetState.capstoneExams ?? {}).length,
    (targetState.studyTelemetry?.completedChallengeIds ?? []).length,
    (targetState.studyTelemetry?.completedVideoIds ?? []).length,
    (targetState.studyTelemetry?.readBookIds ?? []).length,
    Object.keys(targetState.typingProgress ?? {}).length,
    Object.keys(targetState.pronunciationScores ?? {}).length,
    watchedEps,
    watchedSegs,
    watchLogsSig,
    directivesSig,
    chatSig,
    resourcesSig,
    presenceSig,
    Math.floor((targetState.studyTelemetry?.totalActiveSeconds ?? 0) / 60),
  ].join('|');
}

function mergeIncomingRemoteDirectives(
  prevState: AppState,
  remoteDirectives: TeacherDirective[],
): AppState {
  if (!remoteDirectives || remoteDirectives.length === 0) return prevState;
  let nextState = prevState;
  const existingMap = new Map(
    (nextState.teacherDirectives ?? []).map((d) => [d.id, d]),
  );

  for (const remote of remoteDirectives) {
    const local = existingMap.get(remote.id);
    if (!local) {
      if (remote.status === 'active') {
        nextState = applyTeacherDirectiveToState(nextState, remote);
      } else {
        nextState = {
          ...nextState,
          teacherDirectives: [remote, ...(nextState.teacherDirectives ?? [])].slice(
            0,
            25,
          ),
        };
      }
      existingMap.set(remote.id, remote);
      continue;
    }

    const remoteTs = Date.parse(remote.updatedAt || '') || 0;
    const localTs = Date.parse(local.updatedAt || '') || 0;
    if (remoteTs > localTs && remote.status !== local.status) {
      nextState = {
        ...nextState,
        teacherDirectives: (nextState.teacherDirectives ?? []).map((d) =>
          d.id === remote.id ? remote : d,
        ),
      };
      existingMap.set(remote.id, remote);
    }
  }

  return nextState;
}

function resolveFsrsAsOfDate(currentDate?: string): Date {
  const wallNowMs = Date.now();
  if (currentDate && /^\d{4}-\d{2}-\d{2}$/.test(currentDate)) {
    const todayIso = new Date(wallNowMs).toISOString().slice(0, 10);
    if (currentDate > todayIso) {
      return new Date(`${currentDate}T23:59:59.999Z`);
    }
  }
  return new Date(wallNowMs);
}

function buildAiSourcePlanSignature(targetState: AppState): string {
  const watchedEpsCount = Object.values(targetState.watchedEpisodes ?? {}).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  const watchedSegsCount = Object.values(targetState.watchedSegments ?? {}).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  return [
    targetState.settings.learningGoal,
    targetState.settings.currentLevel,
    targetState.settings.pacePreset ?? 'balanced',
    targetState.settings.dailyHours,
    (targetState.settings.activeTrackIds ?? []).join(','),
    (targetState.completedLessonIds ?? []).length,
    Object.keys(targetState.aiVerifiedLessons ?? {}).length,
    watchedEpsCount,
    watchedSegsCount,
    Object.keys(targetState.studyTelemetry?.postVideoChecks ?? {}).length,
    Object.keys(targetState.studyTelemetry?.videoWatchLogs ?? {}).length,
    (targetState.studyTelemetry?.completedChallengeIds ?? []).length,
    Object.keys(targetState.quizProgress ?? {}).length,
    Object.keys(targetState.pronunciationScores ?? {}).length,
  ].join('|');
}

function SubViewReturnBar({
  titleAr,
  returnTab,
  onReturn,
}: {
  titleAr: string;
  returnTab: 'today' | 'profile';
  onReturn: () => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border-hairline bg-surface px-4 py-2.5 shadow-sm">
      <button
        type="button"
        onClick={onReturn}
        className="studio-btn min-h-[38px] py-1 px-3 text-xs bg-surface-muted"
      >
        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          {returnTab === 'profile'
            ? 'العودة إلى تقدمي والامتحانات الشاملة'
            : 'العودة إلى حصتي الآن'}
        </span>
      </button>
      <span className="text-xs sm:text-sm font-extrabold text-ink">{titleAr}</span>
    </div>
  );
}

export function App() {
  const initialRouteRef = useRef<AppRouteState | null>(null);
  if (!initialRouteRef.current) {
    initialRouteRef.current = readInitialAppRoute();
  }
  const initialRoute = initialRouteRef.current;

  const [state, setState] = useState<AppState>(() => loadAppState());
  const [entryRole, setEntryRole] = useState<EntryRole | null>(() =>
    readInitialEntryRole(initialRoute),
  );
  const [teacherGateHint, setTeacherGateHint] = useState<{
    mode: 'choose' | 'teacher';
    roomCode?: string;
  } | null>(() =>
    initialRoute.entryRole === 'teacher'
      ? { mode: 'teacher', roomCode: initialRoute.teacherRoom }
      : null,
  );
  const [teacherSession, setTeacherSession] = useState<EnterTeacherPayload | null>(
    null,
  );
  const [rememberStudent, setRememberStudent] = useState<boolean>(() =>
    readRememberStudentFlag(),
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(readInitialAppTheme);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialRoute.tab);
  const [subViewReturnTab, setSubViewReturnTab] = useState<'today' | 'profile'>(
    initialRoute.tab === 'profile' ? 'profile' : 'today',
  );
  const [profileSubView, setProfileSubView] = useState<'achievements' | 'settings'>(
    initialRoute.profileSubView ?? 'achievements',
  );
  const [activeLessonModal, setActiveLessonModal] =
    useState<InteractiveLesson | null>(() =>
      initialRoute.lessonId ? getLessonById(initialRoute.lessonId) ?? null : null,
    );
  const [activeLessonInitialStep, setActiveLessonInitialStep] = useState<
    LessonStep | undefined
  >(initialRoute.lessonStep);
  const [lessonPopForcedStep, setLessonPopForcedStep] = useState<
    LessonStep | undefined
  >(undefined);
  const [lessonRouteRevision, setLessonRouteRevision] = useState(0);
  const [studioResourceId, setStudioResourceId] = useState<string | undefined>(
    initialRoute.studioResourceId,
  );
  const [studioInitialTab, setStudioInitialTab] = useState<'videos' | 'books' | 'challenges'>('videos');
  const [studioTaskId, setStudioTaskId] = useState<string | undefined>(undefined);
  const [studioEpisodeHint, setStudioEpisodeHint] = useState<number | undefined>(undefined);
  const [studioSegmentHint, setStudioSegmentHint] = useState<string | undefined>(undefined);
  const [aiSourceFocusNote, setAiSourceFocusNote] = useState<string>('');
  const [isRankingSources, setIsRankingSources] = useState(false);
  const [manualAiSourceRec, setManualAiSourceRec] = useState<{
    signature: string;
    rec: AiSourceAndLessonRecommendation;
  } | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | undefined>(() =>
    (!initialRoute.quizMode || initialRoute.quizMode === 'units') &&
    initialRoute.quizId
      ? initialRoute.quizId
      : QUIZZES[0]?.id,
  );
  const [quizAssessmentMode, setQuizAssessmentMode] =
    useState<AssessmentPyramidMode>(initialRoute.quizMode ?? 'units');
  const [activeCheckpointId, setActiveCheckpointId] = useState<string | undefined>(() =>
    initialRoute.quizMode === 'checkpoints' && initialRoute.quizId
      ? initialRoute.quizId
      : PERIODIC_CHECKPOINT_QUIZZES[0]?.id,
  );
  const [activeCapstoneId, setActiveCapstoneId] = useState<string | undefined>(() =>
    initialRoute.quizMode === 'capstone' && initialRoute.quizId
      ? initialRoute.quizId
      : CAPSTONE_LEVEL_EXAMS[0]?.id,
  );
  const [activeTypingLessonId, setActiveTypingLessonId] = useState<
    string | undefined
  >(initialRoute.typingLessonId);
  const [aiLessonContext, setAiLessonContext] = useState<
    StudyTask | VideoResource | null
  >(null);
  const [liveVoiceState, setLiveVoiceState] = useState<{
    isOpen: boolean;
    lesson?: InteractiveLesson | null;
    lessonContext?: StudyTask | VideoResource | null;
    mode?: AiTutorMode;
    roleplayScenarioTitleEn?: string;
  }>(() => {
    if (!initialRoute.openVoice) return { isOpen: false };
    return {
      isOpen: true,
      lesson: initialRoute.lessonId
        ? getLessonById(initialRoute.lessonId) ?? undefined
        : undefined,
      mode: state.settings.aiTutor?.defaultMode ?? 'daily_chat',
    };
  });
  const [focusAiInfoToken, setFocusAiInfoToken] = useState(0);
  const [focusTeacherHubToken, setFocusTeacherHubToken] = useState(0);
  const [teacherPortalTabRequest, setTeacherPortalTabRequest] = useState<
    { tab: BeeTeacherTabTarget; nonce: number } | undefined
  >(undefined);
  const [setupSection, setSetupSection] = useState<SetupSection>(
    initialRoute.setupSection ?? 'general',
  );
  const [showRescheduleBanner, setShowRescheduleBanner] = useState(false);

  // Supabase Cloud Sync State
  const [cloudConfigVersion, setCloudConfigVersion] = useState(0);
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>(() =>
    isSupabaseConfigured() ? 'ready' : 'local',
  );
  const [cloudLastSyncedAt, setCloudLastSyncedAt] = useState<string | null>(null);

  const latestStateRef = useRef(state);
  latestStateRef.current = state;
  const teacherSessionRef = useRef(teacherSession);
  teacherSessionRef.current = teacherSession;
  const skipNextPushRef = useRef(false);
  const syncedUserIdRef = useRef<string | null>(null);
  const lastFreezeCheckedDateRef = useRef<string | null>(null);
  const ensuredTeacherMonitorRef = useRef(false);
  const lastTeacherSyncSigRef = useRef<string>('');

  // Router & Browser History API state refs
  const observedLessonStepRef = useRef<LessonStep | undefined>(
    initialRoute.lessonId
      ? initialRoute.lessonStep ??
        state.lessonDrafts?.[initialRoute.lessonId]?.lastStep ??
        1
      : undefined,
  );
  const activeLessonModalIdRef = useRef<string | null>(
    activeLessonModal?.id ?? null,
  );
  activeLessonModalIdRef.current = activeLessonModal?.id ?? null;
  const hasInitializedHistoryRef = useRef(false);
  const lastSyncedSignatureRef = useRef<string>('');
  const suppressedPushSignatureRef = useRef<string | null>(null);

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : '';
  const isVoiceSubdomain = useMemo(
    () => Boolean(resolveSubdomainInitialRoute(currentHostname).openVoice),
    [currentHostname],
  );

  const currentRoute = useMemo<AppRouteState>(() => {
    const route: AppRouteState = {
      tab: activeTab,
    };
    if (activeTab === 'profile') {
      route.profileSubView = profileSubView;
      if (profileSubView === 'settings' && setupSection !== 'general') {
        route.setupSection = setupSection;
      }
    }
    if (activeTab === 'typing' && activeTypingLessonId) {
      route.typingLessonId = activeTypingLessonId;
    }
    if (activeTab === 'studio' && studioResourceId) {
      route.studioResourceId = studioResourceId;
    }
    if (activeTab === 'quiz') {
      if (quizAssessmentMode !== 'units') {
        route.quizMode = quizAssessmentMode;
        const id =
          quizAssessmentMode === 'checkpoints'
            ? activeCheckpointId
            : activeCapstoneId;
        if (id) route.quizId = id;
      } else if (activeQuizId && activeQuizId !== QUIZZES[0]?.id) {
        route.quizId = activeQuizId;
      }
    }
    if (activeLessonModal) {
      route.lessonId = activeLessonModal.id;
      if (activeLessonInitialStep) {
        route.lessonStep = activeLessonInitialStep;
      }
    }
    if (liveVoiceState.isOpen) {
      route.openVoice = true;
    } else if (isVoiceSubdomain && activeTab === 'today' && !activeLessonModal) {
      route.openVoice = false;
    }
    if (entryRole === 'teacher') {
      route.entryRole = 'teacher';
      const room = teacherSession?.roomCode ?? state.teacherMonitor?.roomCode;
      if (room) {
        route.teacherRoom = room;
      }
    } else if (entryRole === null && teacherGateHint?.mode === 'teacher') {
      route.entryRole = 'teacher';
      if (teacherGateHint.roomCode) {
        route.teacherRoom = teacherGateHint.roomCode;
      }
    }
    return route;
  }, [
    activeTab,
    profileSubView,
    setupSection,
    activeTypingLessonId,
    studioResourceId,
    quizAssessmentMode,
    activeCheckpointId,
    activeCapstoneId,
    activeQuizId,
    activeLessonModal,
    activeLessonInitialStep,
    liveVoiceState.isOpen,
    isVoiceSubdomain,
    entryRole,
    teacherSession?.roomCode,
    state.teacherMonitor?.roomCode,
    teacherGateHint,
  ]);

  const applyRouteToAppState = useCallback(
    (targetRoute: AppRouteState, fallbackLessonStep?: LessonStep) => {
      if (targetRoute.openVoice) {
        const voiceLesson = targetRoute.lessonId
          ? getLessonById(targetRoute.lessonId) ?? undefined
          : undefined;
        setLiveVoiceState((prev) => ({
          ...prev,
          isOpen: true,
          lesson: voiceLesson ?? prev.lesson,
          mode:
            prev.mode ??
            latestStateRef.current.settings.aiTutor?.defaultMode ??
            'daily_chat',
        }));
      } else {
        setLiveVoiceState({ isOpen: false });
      }

      if (targetRoute.lessonId) {
        const resolvedLesson = getLessonById(targetRoute.lessonId) ?? null;
        if (resolvedLesson) {
          const resolvedStep: LessonStep =
            targetRoute.lessonStep ?? fallbackLessonStep ?? 1;
          const sameLessonOpen = activeLessonModalIdRef.current === resolvedLesson.id;
          const stepChanged = observedLessonStepRef.current !== resolvedStep;
          if (sameLessonOpen && stepChanged) {
            setLessonPopForcedStep(resolvedStep);
            setLessonRouteRevision((rev) => rev + 1);
          } else {
            setLessonPopForcedStep(undefined);
          }
          observedLessonStepRef.current = resolvedStep;
          setActiveLessonInitialStep(targetRoute.lessonStep);
          setActiveLessonModal(resolvedLesson);
        } else {
          observedLessonStepRef.current = undefined;
          setLessonPopForcedStep(undefined);
          setActiveLessonInitialStep(undefined);
          setActiveLessonModal(null);
        }
      } else {
        observedLessonStepRef.current = undefined;
        setLessonPopForcedStep(undefined);
        setActiveLessonInitialStep(undefined);
        setActiveLessonModal(null);
      }

      setActiveTab(targetRoute.tab);
      if (targetRoute.tab === 'profile') {
        setProfileSubView(targetRoute.profileSubView ?? 'achievements');
        setSetupSection(targetRoute.setupSection ?? 'general');
        setSubViewReturnTab('profile');
      } else if (targetRoute.tab === 'today') {
        setSubViewReturnTab('today');
      }

      if (targetRoute.tab === 'typing') {
        setActiveTypingLessonId(targetRoute.typingLessonId);
      }

      if (targetRoute.tab === 'studio' && targetRoute.studioResourceId) {
        setStudioResourceId(targetRoute.studioResourceId);
        setStudioTaskId(undefined);
      }

      if (targetRoute.tab === 'quiz') {
        const nextMode = targetRoute.quizMode ?? 'units';
        setQuizAssessmentMode(nextMode);
        if (nextMode === 'checkpoints' && targetRoute.quizId) {
          setActiveCheckpointId(targetRoute.quizId);
        } else if (nextMode === 'capstone' && targetRoute.quizId) {
          setActiveCapstoneId(targetRoute.quizId);
        } else if (targetRoute.quizId) {
          setActiveQuizId(targetRoute.quizId);
        }
      }

      if (targetRoute.entryRole === 'teacher') {
        setTeacherGateHint({
          mode: 'teacher',
          roomCode: targetRoute.teacherRoom,
        });
        if (!teacherSessionRef.current) {
          setEntryRole(null);
        }
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  // Update contextual <title> matching active section
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const typingTitle =
      activeTab === 'typing' && activeTypingLessonId
        ? TYPING_LESSONS.find((l) => l.id === activeTypingLessonId)?.titleAr
        : undefined;
    document.title = getDocumentTitleForRoute(currentRoute, {
      lessonTitleAr: activeLessonModal?.titleAr,
      typingLessonTitleAr: typingTitle,
    });
  }, [currentRoute, activeLessonModal?.titleAr, activeTab, activeTypingLessonId]);

  // Synchronize view transitions with Browser History API (pushState / replaceState)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.history) return;
    const hostname = window.location.hostname;
    const nextPath = buildPathFromAppRoute(currentRoute, hostname);
    const nextSig = buildRouteSignature(currentRoute, hostname);
    const resolvedStepForState = currentRoute.lessonId
      ? currentRoute.lessonStep ?? observedLessonStepRef.current ?? 1
      : undefined;

    if (!hasInitializedHistoryRef.current) {
      hasInitializedHistoryRef.current = true;
      const alreadyManaged = isManagedHistoryState(window.history.state);

      if (!alreadyManaged && isNonRootOrSubdomainRoute(currentRoute, hostname)) {
        const baseRoute = getSafeBaseRouteForHost(hostname);
        const basePath = buildPathFromAppRoute(baseRoute, hostname);
        window.history.replaceState(
          { __heaManaged: true, __heaBase: true, route: baseRoute },
          '',
          basePath,
        );
        if (currentRoute.lessonId && currentRoute.openVoice) {
          const lessonOnlyRoute: AppRouteState = {
            ...currentRoute,
            openVoice: false,
          };
          window.history.pushState(
            {
              __heaManaged: true,
              resolvedLessonStep: resolvedStepForState,
              route: lessonOnlyRoute,
            },
            '',
            buildPathFromAppRoute(lessonOnlyRoute, hostname),
          );
        }
        window.history.pushState(
          {
            __heaManaged: true,
            resolvedLessonStep: resolvedStepForState,
            route: currentRoute,
          },
          '',
          nextPath,
        );
      } else {
        window.history.replaceState(
          {
            __heaManaged: true,
            __heaBase: !isNonRootOrSubdomainRoute(currentRoute, hostname),
            resolvedLessonStep: resolvedStepForState,
            route: currentRoute,
          },
          '',
          nextPath,
        );
      }

      lastSyncedSignatureRef.current = nextSig;
      return;
    }

    if (suppressedPushSignatureRef.current === nextSig) {
      suppressedPushSignatureRef.current = null;
      lastSyncedSignatureRef.current = nextSig;
      return;
    }
    suppressedPushSignatureRef.current = null;

    if (nextSig === lastSyncedSignatureRef.current) {
      return;
    }

    const currentBrowserPath = `${window.location.pathname}${window.location.search}`;
    lastSyncedSignatureRef.current = nextSig;

    if (currentBrowserPath === nextPath) {
      window.history.replaceState(
        {
          __heaManaged: true,
          resolvedLessonStep: resolvedStepForState,
          route: currentRoute,
        },
        '',
        nextPath,
      );
      return;
    }

    window.history.pushState(
      {
        __heaManaged: true,
        resolvedLessonStep: resolvedStepForState,
        route: currentRoute,
      },
      '',
      nextPath,
    );
  }, [currentRoute]);

  // Step backward / forward cleanly on browser popstate without leaving the website
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = (event: PopStateEvent) => {
      const hostname = window.location.hostname;
      const managed = isManagedHistoryState(event.state) ? event.state : null;
      const targetRoute = managed
        ? managed.route
        : parseAppRouteFromLocation(
            window.location.pathname,
            window.location.search,
            hostname,
          );
      const targetSig = buildRouteSignature(targetRoute, hostname);
      suppressedPushSignatureRef.current = targetSig;
      lastSyncedSignatureRef.current = targetSig;
      applyRouteToAppState(targetRoute, managed?.resolvedLessonStep);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [applyRouteToAppState]);

  // Persist every state change in localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Sync Cloud Sapphire theme (Light/Dark) to <html> & localStorage
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', theme === 'dark' ? '#0b1220' : '#1d4ed8');
      }
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
        window.localStorage.setItem(LEGACY_THEME_STORAGE_KEY, theme);
      }
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Register PWA Service Worker cleanly in production builds without breaking Vite dev/test
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      import.meta.env.PROD
    ) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silent no-op when SW registration is blocked or unavailable
      });
    }
  }, []);

  // Automatic Streak Freeze Guard on active study date change
  useEffect(() => {
    const activeDate = state.settings.currentDate;
    if (!activeDate || lastFreezeCheckedDateRef.current === activeDate) return;
    lastFreezeCheckedDateRef.current = activeDate;
    setState((prev) => {
      const outcome = applyStreakFreezeIfNeeded(prev, prev.settings.currentDate);
      return outcome.freezeApplied ? outcome.state : prev;
    });
  }, [state.settings.currentDate]);

  const triggerNahoolLivingTour = (reason: 'auto' | 'manual' = 'manual') => {
    dismissActiveGuidedTour();
    markGuidedTourSeen('app_onboarding');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('hea:start-nahool-tour', {
          detail: { scope: 'app_onboarding', reason },
        }),
      );
    }
  };

  // Auto-launch Nahool's non-blocking living tour once on first visit to Today tab (Student mode only)
  useEffect(() => {
    if (
      entryRole !== 'student' ||
      activeTab !== 'today' ||
      activeLessonModal ||
      hasSeenGuidedTour('app_onboarding')
    ) {
      return;
    }

    const timerId = window.setTimeout(() => {
      if (!hasSeenGuidedTour('app_onboarding') && !isGuidedTourActive()) {
        triggerNahoolLivingTour('auto');
      }
    }, 950);

    return () => window.clearTimeout(timerId);
  }, [entryRole, activeTab, activeLessonModal]);

  // Automatic real-time study hours & minutes telemetry heartbeat (15s active ticks while visible)
  useEffect(() => {
    if (
      entryRole !== 'student' ||
      typeof window === 'undefined' ||
      typeof document === 'undefined'
    ) {
      return;
    }
    const bucketForView: StudyActivityBucket = activeLessonModal
      ? 'lessons'
      : activeTab === 'studio'
        ? 'video_books'
        : activeTab === 'quiz'
          ? 'quizzes'
          : activeTab === 'phonetics'
            ? 'speaking'
            : activeTab === 'typing'
              ? 'typing'
              : activeTab === 'ai'
                ? 'ai_tutor'
                : 'general';

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        const todayIso = new Date().toISOString().slice(0, 10);
        setState((prev) => recordActiveStudySeconds(prev, bucketForView, 15, todayIso));
      }
    }, 15_000);

    return () => window.clearInterval(intervalId);
  }, [entryRole, activeTab, activeLessonModal]);

  // Ensure default Teacher Monitor config (roomCode + SHA-256 PIN hash) exists in state
  useEffect(() => {
    if (ensuredTeacherMonitorRef.current) return;
    if (state.teacherMonitor?.roomCode && state.teacherMonitor?.teacherPinHash) {
      ensuredTeacherMonitorRef.current = true;
      return;
    }
    ensuredTeacherMonitorRef.current = true;
    let cancelled = false;
    void ensureDefaultTeacherMonitorConfig(
      state.teacherMonitor,
      state.settings.userName || state.settings.studentName || 'حسام',
    ).then((cfg) => {
      if (cancelled) return;
      setState((prev) => {
        if (prev.teacherMonitor?.roomCode && prev.teacherMonitor?.teacherPinHash) {
          return prev;
        }
        return {
          ...prev,
          teacherMonitor: cfg,
        };
      });
    });
    return () => {
      cancelled = true;
    };
  }, [state.teacherMonitor, state.settings.userName, state.settings.studentName]);

  // Listen to Teacher Monitor config/sync events dispatched from SetupModal inside ProfilePage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleTeacherMonitorUpdate = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          teacherMonitor: TeacherMonitorConfig;
          remoteDirectives?: TeacherDirective[];
        }>
      ).detail;
      if (!detail?.teacherMonitor) return;
      setState((prev) => {
        let next: AppState = {
          ...prev,
          teacherMonitor: detail.teacherMonitor,
          updatedAt: new Date().toISOString(),
        };
        if (detail.remoteDirectives && detail.remoteDirectives.length > 0) {
          next = mergeIncomingRemoteDirectives(next, detail.remoteDirectives);
        }
        return next;
      });
    };
    window.addEventListener('hea:teacher-monitor-update', handleTeacherMonitorUpdate);
    return () => {
      window.removeEventListener('hea:teacher-monitor-update', handleTeacherMonitorUpdate);
    };
  }, []);

  const teacherSyncSignature = useMemo(
    () => buildTeacherSyncSignature(state),
    [state],
  );

  const flushTeacherMonitorSyncNow = useCallback((targetState?: AppState) => {
    const snapshotState = targetState ?? latestStateRef.current;
    const currentMonitor = snapshotState.teacherMonitor;
    if (
      !currentMonitor?.cloudShareEnabled ||
      !currentMonitor.roomCode ||
      !currentMonitor.teacherPinHash ||
      !isSupabaseConfigured()
    ) {
      return;
    }
    lastTeacherSyncSigRef.current = buildTeacherSyncSignature(snapshotState);
    void upsertStudentMonitorSnapshot(
      currentMonitor.roomCode,
      currentMonitor.teacherPinHash,
      snapshotState,
    ).then((res) => {
      if (!res.ok) return;
      setState((prev) => {
        let next = prev;
        if (res.teacherDirectives && res.teacherDirectives.length > 0) {
          next = mergeIncomingRemoteDirectives(next, res.teacherDirectives);
        }
        if (res.teacherChatMessages && res.teacherChatMessages.length > 0) {
          const mergedChat = mergeTeacherChatMessages(
            next.teacherChatMessages,
            res.teacherChatMessages,
          );
          if (
            mergedChat.length !== (next.teacherChatMessages ?? []).length ||
            JSON.stringify(mergedChat) !==
              JSON.stringify(next.teacherChatMessages ?? [])
          ) {
            next = { ...next, teacherChatMessages: mergedChat };
          }
        }
        if (res.teacherResources && res.teacherResources.length > 0) {
          const mergedRes = mergeTeacherResources(
            next.teacherResources,
            res.teacherResources,
          );
          if (
            mergedRes.length !== (next.teacherResources ?? []).length ||
            JSON.stringify(mergedRes) !==
              JSON.stringify(next.teacherResources ?? [])
          ) {
            next = { ...next, teacherResources: mergedRes };
          }
        }
        const syncedAt = res.updatedAt ?? new Date().toISOString();
        const nextMonitor: TeacherMonitorConfig | undefined = next.teacherMonitor
          ? {
              ...next.teacherMonitor,
              lastSyncedToTeacherAt: syncedAt,
              ...(res.teacherName ? { teacherNameAr: res.teacherName } : {}),
              ...(res.lastTeacherSeenAt
                ? { lastTeacherSeenAt: res.lastTeacherSeenAt }
                : {}),
            }
          : next.teacherMonitor;

        if (
          next === prev &&
          prev.teacherMonitor?.lastSyncedToTeacherAt === syncedAt &&
          prev.teacherMonitor?.teacherNameAr === nextMonitor?.teacherNameAr &&
          prev.teacherMonitor?.lastTeacherSeenAt === nextMonitor?.lastTeacherSeenAt
        ) {
          return prev;
        }
        const updatedState: AppState = {
          ...next,
          teacherMonitor: nextMonitor,
        };
        lastTeacherSyncSigRef.current = buildTeacherSyncSignature(updatedState);
        return updatedState;
      });
    });
  }, []);

  // Debounced background sync to Teacher Monitor Room when cloudShareEnabled + Supabase configured
  useEffect(() => {
    if (entryRole !== 'student') return;
    const monitor = state.teacherMonitor;
    if (
      !monitor?.cloudShareEnabled ||
      !monitor.roomCode ||
      !monitor.teacherPinHash ||
      !isSupabaseConfigured()
    ) {
      return;
    }
    if (teacherSyncSignature === lastTeacherSyncSigRef.current) {
      return;
    }

    const timerId = window.setTimeout(() => {
      flushTeacherMonitorSyncNow();
    }, 1800);

    return () => window.clearTimeout(timerId);
  }, [
    entryRole,
    teacherSyncSignature,
    state.teacherMonitor,
    cloudConfigVersion,
    flushTeacherMonitorSyncNow,
  ]);

  const performPullAndReconcile = useCallback(
    async (
      userId: string,
    ): Promise<{ ok: boolean; summaryAr?: string; errorAr?: string }> => {
      setCloudSyncStatus('syncing');
      const pulled = await pullCloudState(userId);
      if (!pulled.ok) {
        setCloudSyncStatus('error');
        return { ok: false, errorAr: pulled.errorAr };
      }

      if (pulled.notFound || !pulled.state) {
        const pushed = await pushCloudState(userId, latestStateRef.current);
        if (!pushed.ok) {
          setCloudSyncStatus('error');
          return { ok: false, errorAr: pushed.errorAr };
        }
        setCloudSyncStatus('synced');
        setCloudLastSyncedAt(pushed.updatedAt ?? new Date().toISOString());
        return {
          ok: true,
          summaryAr: 'تم رفع خطتك المحلية إلى السحابة وإنشاء نسختك السحابية الأولى.',
        };
      }

      const reconciled = reconcileStates(
        latestStateRef.current,
        pulled.state,
        pulled.updatedAt,
      );

      if (reconciled.winner === 'cloud') {
        skipNextPushRef.current = true;
        setState(reconciled.state);
        setCloudSyncStatus('synced');
        setCloudLastSyncedAt(pulled.updatedAt ?? reconciled.state.updatedAt);
        return { ok: true, summaryAr: reconciled.summaryAr };
      }

      if (reconciled.winner === 'merged') {
        setState(reconciled.state);
      }

      const pushed = await pushCloudState(userId, reconciled.state);
      if (!pushed.ok) {
        setCloudSyncStatus('error');
        return { ok: false, errorAr: pushed.errorAr };
      }

      setCloudSyncStatus('synced');
      setCloudLastSyncedAt(pushed.updatedAt ?? new Date().toISOString());
      return { ok: true, summaryAr: reconciled.summaryAr };
    },
    [],
  );

  // Initialize Supabase session on mount & when config updates
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      syncedUserIdRef.current = null;
      setCloudUser(null);
      setCloudSyncStatus('local');
      return;
    }

    let cancelled = false;
    setCloudSyncStatus((prev) => (prev === 'local' ? 'ready' : prev));

    void getCurrentSession().then(async (res) => {
      if (cancelled) return;
      if (res.ok && res.user) {
        setCloudUser(res.user);
        if (syncedUserIdRef.current !== res.user.id) {
          syncedUserIdRef.current = res.user.id;
          void performPullAndReconcile(res.user.id);
        }
      } else {
        const optedOut =
          typeof window !== 'undefined' &&
          window.localStorage.getItem(CLOUD_OPT_OUT_KEY) === '1';
        if (!optedOut) {
          const anonRes = await signInAnonymouslyCloud();
          if (cancelled) return;
          if (anonRes.ok && anonRes.user) {
            setCloudUser(anonRes.user);
            if (syncedUserIdRef.current !== anonRes.user.id) {
              syncedUserIdRef.current = anonRes.user.id;
              void performPullAndReconcile(anonRes.user.id);
            }
            return;
          }
        }
        syncedUserIdRef.current = null;
        setCloudUser(null);
        setCloudSyncStatus('ready');
      }
    });

    const unsubscribe = onCloudAuthStateChange((_session, user) => {
      if (cancelled) return;
      if (!user) {
        syncedUserIdRef.current = null;
        setCloudUser(null);
        setCloudSyncStatus(isSupabaseConfigured() ? 'ready' : 'local');
        return;
      }
      setCloudUser(user);
      if (syncedUserIdRef.current !== user.id) {
        syncedUserIdRef.current = user.id;
        void performPullAndReconcile(user.id);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [cloudConfigVersion, performPullAndReconcile]);

  // Debounced auto-push to Supabase whenever local state mutates while signed in
  useEffect(() => {
    if (!cloudUser || !isSupabaseConfigured()) return;

    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    const userId = cloudUser.id;
    const timerId = window.setTimeout(() => {
      setCloudSyncStatus('syncing');
      void pushCloudState(userId, latestStateRef.current).then((res) => {
        if (res.ok) {
          setCloudSyncStatus('synced');
          setCloudLastSyncedAt(res.updatedAt ?? new Date().toISOString());
        } else {
          setCloudSyncStatus('error');
        }
      });
    }, 1200);

    return () => window.clearTimeout(timerId);
  }, [state, cloudUser, cloudConfigVersion]);

  const allResources = useMemo(() => {
    const byId = new Map<string, VideoResource>();
    for (const r of CURRICULUM_RESOURCES) byId.set(r.id, r);
    for (const r of state.customResources) byId.set(r.id, r);
    return Array.from(byId.values());
  }, [state.customResources]);

  const daySummaries = useMemo(() => getDaySummaries(state), [state]);
  const metrics = useMemo(() => getScheduleMetrics(state), [state]);
  const progressReport = useMemo(() => getLearnerProgressReport(state), [state]);
  const adaptiveAnalysis = useMemo(() => analyzeWeakSpots(state), [state]);
  const fsrsDueCount = useMemo(
    () =>
      getDueFsrsCards(
        state.fsrsCards ?? [],
        resolveFsrsAsOfDate(state.settings.currentDate),
      ).length,
    [state.fsrsCards, state.settings.currentDate],
  );
  const streakDays = useMemo(
    () => getCurrentStreakDays(state, state.settings.currentDate),
    [state],
  );
  const weeklyReport = useMemo(() => generateWeeklyGrowthReport(state), [state]);
  const currentUnlockedLesson = useMemo(
    () => resolveActiveTodayLesson(state, progressReport.unlockedStepNumber),
    [state, progressReport.unlockedStepNumber],
  );

  // Real-time Student Presence Heartbeat (initial, view change, 25s visible interval, pagehide offline)
  useEffect(() => {
    if (
      entryRole !== 'student' ||
      typeof window === 'undefined' ||
      typeof document === 'undefined'
    ) {
      return;
    }

    const currentTabAr = activeLessonModal
      ? 'داخل الدرس التفاعلي'
      : STUDENT_TAB_LABELS[activeTab] ?? 'صفحة حصتي الآن';
    const currentLessonTitleAr =
      activeLessonModal?.titleAr ??
      (activeTab === 'today' ? currentUnlockedLesson.titleAr : undefined);

    const pushPresenceOnline = () => {
      if (document.visibilityState === 'hidden') return;
      setState((prev) =>
        updateStudentPresenceState(prev, {
          isOnline: true,
          currentTabAr,
          currentLessonTitleAr,
        }),
      );
    };

    pushPresenceOnline();

    const heartbeatIntervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        pushPresenceOnline();
      }
    }, 25_000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        pushPresenceOnline();
      }
    };

    const handlePageHide = () => {
      const offlineState = updateStudentPresenceState(latestStateRef.current, {
        isOnline: false,
        currentTabAr,
        currentLessonTitleAr,
      });
      saveAppState(offlineState);
      setState(offlineState);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);

    return () => {
      window.clearInterval(heartbeatIntervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
    };
  }, [entryRole, activeTab, activeLessonModal, currentUnlockedLesson.titleAr]);

  const activeStudioTask = useMemo(
    () => state.tasks.find((t) => t.id === studioTaskId),
    [state.tasks, studioTaskId],
  );

  const applyRescheduleOutcome = (result: RescheduleResult): RescheduleResult => {
    setState(result.state);
    setShowRescheduleBanner(true);
    return result;
  };

  const handleAdaptScheduleToProgress = (): AdaptivePlanAnalysis => {
    const result = adaptScheduleToProgress(state);
    setState(result.state);
    return result.analysis;
  };

  const handleThinkAndModifyPlan = async (
    userRequestAr?: string,
  ): Promise<AiBrainPlanDecision> => {
    const decision = await thinkAndModifyScheduleWithAi({
      state: latestStateRef.current,
      userRequestAr,
    });
    const applied = applyAiBrainPlanChanges(latestStateRef.current, decision);
    setState(applied.state);
    return decision;
  };

  const aiSourcePlanSignature = useMemo(
    () => buildAiSourcePlanSignature(state),
    [state],
  );

  const localAiSourceRec = useMemo(
    () =>
      buildLocalAiSourceAndLessonRecommendation(
        state,
        aiSourceFocusNote.trim() || undefined,
        allResources,
        CURATED_EXTERNAL_CHANNELS,
      ),
    [state, aiSourceFocusNote, allResources],
  );

  const activeAiSourceRec = useMemo(
    () =>
      manualAiSourceRec && manualAiSourceRec.signature === aiSourcePlanSignature
        ? manualAiSourceRec.rec
        : localAiSourceRec,
    [manualAiSourceRec, aiSourcePlanSignature, localAiSourceRec],
  );

  const handleRankSourcesAndPickNext = async (
    focusNoteAr?: string,
  ): Promise<AiSourceAndLessonRecommendation> => {
    const resolvedNote =
      typeof focusNoteAr === 'string' ? focusNoteAr : aiSourceFocusNote;
    if (typeof focusNoteAr === 'string') {
      setAiSourceFocusNote(focusNoteAr);
    }
    setIsRankingSources(true);
    try {
      const current = latestStateRef.current;
      const byId = new Map<string, VideoResource>();
      for (const r of CURRICULUM_RESOURCES) byId.set(r.id, r);
      for (const r of current.customResources) byId.set(r.id, r);

      const rec = await rankSourcesAndPickNextLessonWithAi({
        state: current,
        userFocusNoteAr: resolvedNote.trim() || undefined,
        resources: Array.from(byId.values()),
        externalChannels: CURATED_EXTERNAL_CHANNELS,
      });

      setManualAiSourceRec({
        signature: buildAiSourcePlanSignature(current),
        rec,
      });
      return rec;
    } finally {
      setIsRankingSources(false);
    }
  };

  // Date Simulation & Delay Handlers
  const handleChangeSimulatedDate = (isoDate: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        currentDate: isoDate,
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleConfirmTomorrowStart = () => {
    const result = updateSettingsAndRebalance(state, {
      currentDate: '2026-11-28',
      startDate:
        state.settings.startDate > '2026-11-28'
          ? '2026-11-28'
          : state.settings.startDate,
    });
    setState({
      ...result.state,
      lastReschedule: {
        ...(result.state.lastReschedule ?? {
          id: `confirm-start-${Date.now()}`,
          timestamp: new Date().toISOString(),
          trigger: 'settings_change',
          detailsAr: [],
          shiftedTasksCount: 0,
          trimmedTasksCount: 0,
          compressionMode: false,
          overCapacityWarning: false,
        }),
        summaryAr:
          'تم تأكيد انطلاق الخطة غداً السبت ٢٨ نوفمبر ٢٠٢٦! اليوم الأول نشط وجاهز لبدء الصباح ١.',
      },
    });
    setShowRescheduleBanner(true);
  };

  const handleHeaderReschedule = (mode: 'auto_overdue' | 'simulate_delay') => {
    if (mode === 'auto_overdue' || metrics.overdueTasks > 0) {
      applyRescheduleOutcome(
        rescheduleOnDelay(state, {
          mode: 'auto_overdue',
          reasonAr: 'معالجة المهام المتأخرة عن التاريخ النشط',
        }),
      );
      return;
    }

    const firstIncompleteDay = daySummaries.find((d) =>
      d.tasks.some((t) => t.status !== 'completed'),
    );
    if (firstIncompleteDay) {
      applyRescheduleOutcome(
        rescheduleOnDelay(state, {
          mode: 'delay_day',
          dayIndex: firstIncompleteDay.dayIndex,
          date: firstIncompleteDay.date,
          reasonAr: `محاكاة تأجيل اليوم ${firstIncompleteDay.dayIndex} وإعادة التوازن`,
        }),
      );
    } else {
      applyRescheduleOutcome(rescheduleOnDelay(state, { mode: 'auto_overdue' }));
    }
  };

  // Timeline & Task Mutations
  const handleToggleTaskStatus = (taskId: string) => {
    setState((prev) => toggleTaskStatus(prev, taskId));
  };

  const handleDelayTask = (taskId: string, reasonAr?: string) => {
    applyRescheduleOutcome(
      rescheduleOnDelay(state, {
        mode: 'delay_task',
        taskId,
        reasonAr: reasonAr ?? 'تأجيل الجلسة من الجدول اليومي',
      }),
    );
  };

  const handleDelayDay = (day: DaySummary) => {
    applyRescheduleOutcome(
      rescheduleOnDelay(state, {
        mode: 'delay_day',
        dayIndex: day.dayIndex,
        date: day.date,
        reasonAr: `تأجيل المهام المتبقية في اليوم ${day.dayIndex}`,
      }),
    );
  };

  const handleToggleTheme = (nextTheme?: 'light' | 'dark') => {
    setTheme((prev) => nextTheme ?? (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeDailyMood = (mood: DailyMood) => {
    setState((prev) => setDailyMood(prev, mood, prev.settings.currentDate));
  };

  const handleAddFsrsCard = (input: CreateFsrsCardInput) => {
    setState((prev) => upsertFsrsCardInState(prev, input));
  };

  const handleRateFsrsCard = (cardId: string, rating: 1 | 2 | 3 | 4) => {
    setState((prev) =>
      reviewFsrsCardInState(
        prev,
        cardId,
        rating,
        resolveFsrsAsOfDate(prev.settings.currentDate),
      ),
    );
  };

  const handleUpdateLessonGate = (
    lessonId: string,
    patch: Partial<LessonStageGateState>,
  ) => {
    setState((prev) => updateLessonStageGate(prev, lessonId, patch));
  };

  const handleRecordCheckpoint = (progress: PeriodicCheckpointProgress) => {
    setState((prev) => recordCheckpointProgress(prev, progress));
  };

  const handleRecordCapstone = (progress: CapstoneExamProgress) => {
    setState((prev) => recordCapstoneExamProgress(prev, progress));
  };

  const handleTriggerStreakFreeze = () => {
    setState((prev) => {
      const outcome = applyStreakFreezeIfNeeded(prev, prev.settings.currentDate);
      return outcome.state;
    });
  };

  const handleRecordMemoryError = (error: {
    tag: string;
    exampleEn: string;
    correctionEn: string;
  }) => {
    setState((prev) => recordLearnerMemoryError(prev, error));
  };

  const handleToggleMoaLite = (enabled: boolean) => {
    setState((prev) => {
      const next = updateAiTutorSettings(prev, { moaLiteEnabled: enabled });
      return {
        ...next,
        moaLiteEnabled: enabled,
        settings: {
          ...next.settings,
          moaLiteEnabled: enabled,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleOpenLiveVoiceCall = (options?: {
    lesson?: InteractiveLesson | null;
    lessonContext?: StudyTask | VideoResource | null;
    mode?: AiTutorMode;
    roleplayScenarioTitleEn?: string;
  }) => {
    setLiveVoiceState({
      isOpen: true,
      lesson: options?.lesson ?? activeLessonModal ?? currentUnlockedLesson,
      lessonContext: options?.lessonContext ?? aiLessonContext,
      mode: options?.mode ?? state.settings.aiTutor?.defaultMode ?? 'daily_chat',
      roleplayScenarioTitleEn: options?.roleplayScenarioTitleEn,
    });
  };

  const handleLiveVoiceSocraticComplete = (
    evaluation: SocraticDiscussionEvaluation,
  ) => {
    const targetLesson =
      liveVoiceState.lesson ?? activeLessonModal ?? currentUnlockedLesson;
    if (!targetLesson) return;
    setState((prev) => {
      let next = prev;
      if (evaluation.passed) {
        next = updateLessonStageGate(next, targetLesson.id, {
          discussionPassed: true,
          discussionTurns: evaluation.turnsEvaluated,
        });
        next = recordAiLessonVerification(next, {
          lessonId: targetLesson.id,
          passed: true,
          scorePct: evaluation.scorePct,
          feedbackAr: evaluation.feedbackAr,
          correctedEn: targetLesson.correctFormEn,
          studentAnswerEn:
            evaluation.masteredConcepts.join(', ') || targetLesson.correctFormEn,
          verifiedAt: new Date().toISOString(),
        });
      }
      if (evaluation.recurringErrorTags.length > 0) {
        next = recordLearnerMemoryError(next, {
          tag: evaluation.recurringErrorTags[0],
          exampleEn: targetLesson.commonMistakeEn,
          correctionEn: targetLesson.correctFormEn,
        });
      }
      return next;
    });
  };

  const clearActiveLessonState = () => {
    observedLessonStepRef.current = undefined;
    setLessonPopForcedStep(undefined);
    setActiveLessonInitialStep(undefined);
    setActiveLessonModal(null);
  };

  const logTabActivity = (nextTab: ActiveTab) => {
    setState((prev) =>
      recordSiteActivityEvent(prev, {
        kind: 'tab_visit',
        titleAr: `انتقلت إلى ${STUDENT_TAB_LABELS[nextTab] ?? nextTab}`,
        routeTab: nextTab,
      }),
    );
  };

  const openSubView = (nextTab: ActiveTab, returnTo?: 'today' | 'profile') => {
    dismissActiveGuidedTour();
    clearActiveLessonState();
    if (returnTo) {
      setSubViewReturnTab(returnTo);
    } else if (activeTab === 'profile') {
      setSubViewReturnTab('profile');
    } else if (activeTab === 'today') {
      setSubViewReturnTab('today');
    }
    if (nextTab === 'studio') {
      setStudioInitialTab('videos');
    }
    setActiveTab(nextTab);
    logTabActivity(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeTab = (nextTab: ActiveTab) => {
    dismissActiveGuidedTour();
    clearActiveLessonState();
    if (nextTab === 'profile') {
      setProfileSubView('achievements');
      setSubViewReturnTab('profile');
    } else if (nextTab === 'today') {
      setSubViewReturnTab('today');
    } else if (activeTab === 'profile') {
      setSubViewReturnTab('profile');
    } else if (activeTab === 'today') {
      setSubViewReturnTab('today');
    }
    if (nextTab === 'studio') {
      setStudioInitialTab('videos');
    }
    setActiveTab(nextTab);
    logTabActivity(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLessonPage = (
    lesson: InteractiveLesson,
    initialStep?: 1 | 2 | 3 | 4,
  ) => {
    const savedStep = latestStateRef.current.lessonDrafts?.[lesson.id]?.lastStep;
    observedLessonStepRef.current = initialStep ?? savedStep ?? 1;
    setLessonPopForcedStep(undefined);
    setActiveLessonInitialStep(initialStep);
    setActiveLessonModal(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVideoTask = (task: StudyTask) => {
    clearActiveLessonState();
    setStudioResourceId(task.resourceId);
    setStudioTaskId(task.id);
    setStudioEpisodeHint(undefined);
    setStudioSegmentHint(undefined);
    setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickOpenResource = (
    resourceId: string,
    opts?: { episodeIndex?: number; segmentId?: string },
  ) => {
    clearActiveLessonState();
    setStudioResourceId(resourceId);
    setStudioTaskId(undefined);
    setStudioEpisodeHint(opts?.episodeIndex);
    setStudioSegmentHint(opts?.segmentId);
    setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuizTask = (quizId: string) => {
    clearActiveLessonState();
    setQuizAssessmentMode('units');
    setActiveQuizId(quizId);
    setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCheckpointQuiz = (
    checkpointId: string,
    returnTo: 'today' | 'profile' = 'profile',
  ) => {
    clearActiveLessonState();
    setQuizAssessmentMode('checkpoints');
    setActiveCheckpointId(checkpointId);
    setSubViewReturnTab(returnTo);
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCapstoneExam = (
    examId: string,
    returnTo: 'today' | 'profile' = 'profile',
  ) => {
    clearActiveLessonState();
    setQuizAssessmentMode('capstone');
    setActiveCapstoneId(examId);
    setSubViewReturnTab(returnTo);
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleBookRead = (bookId: string) => {
    setState((prev) => toggleBookReadStatus(prev, bookId));
  };

  const handleRecordPostVideoCheck = (
    record: PostVideoComprehensionRecord,
    adaptPlanRequestAr?: string,
  ) => {
    setState((prev) => recordPostVideoComprehension(prev, record));
    if (adaptPlanRequestAr?.trim()) {
      void handleThinkAndModifyPlan(adaptPlanRequestAr);
    }
  };

  // AI Tutor Handlers
  const handleOpenAiTutor = (context?: StudyTask | VideoResource | null) => {
    clearActiveLessonState();
    setAiLessonContext(context ?? null);
    setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
    setActiveTab('ai');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAiWithLesson = (lesson: InteractiveLesson) => {
    const linkedRes = lesson.linkedResourceId
      ? CURRICULUM_RESOURCES.find((r) => r.id === lesson.linkedResourceId)
      : undefined;
    if (linkedRes) {
      handleOpenAiTutor({
        ...linkedRes,
        titleAr: `${lesson.titleAr} — ${lesson.ruleTitleAr}`,
        descriptionAr: `${lesson.goalAr} (تطبيق: ${lesson.correctFormEn})`,
      });
      return;
    }
    handleOpenAiTutor({
      id: `lesson-ctx-${lesson.id}`,
      dayIndex: lesson.dayNumber,
      scheduledDate: state.settings.currentDate,
      slot: 'evening1',
      titleAr: `${lesson.titleAr} — ${lesson.ruleTitleAr}`,
      titleEn: lesson.titleEn,
      descriptionAr: `${lesson.goalAr}. المثال الصحيح: ${lesson.correctFormEn}`,
      priority: 'high',
      estMinutes: 20,
      kind: 'practice',
      status: 'pending',
      completedEpisodes: [],
      completedMinutes: 0,
    });
  };

  // Interactive Lesson, Vocab, Pronunciation & Audio Handlers
  const handleToggleLessonCompleted = (lessonId: string) => {
    setState((prev) => toggleLessonCompleted(prev, lessonId));
  };

  const handleRecordAiVerification = (verification: AiLessonVerification) => {
    setState((prev) => recordAiLessonVerification(prev, verification));
  };

  const handleToggleStrictStepLock = (enabled?: boolean) => {
    setState((prev) => toggleStrictStepLock(prev, enabled));
  };

  const handleSaveLessonDraft = (
    lessonId: string,
    draftPatch: Partial<LessonDraftProgress>,
  ) => {
    setState((prev) => saveLessonDraft(prev, lessonId, draftPatch));
    if (
      activeLessonModal &&
      activeLessonModal.id === lessonId &&
      draftPatch.lastStep !== undefined
    ) {
      const isPureStepNavigation =
        Object.keys(draftPatch).length === 1 &&
        draftPatch.lastStep !== observedLessonStepRef.current;
      if (isPureStepNavigation) {
        observedLessonStepRef.current = draftPatch.lastStep;
        setLessonPopForcedStep(undefined);
        setActiveLessonInitialStep(draftPatch.lastStep);
      } else {
        observedLessonStepRef.current = draftPatch.lastStep;
      }
    }
  };

  const handleOpenAiInfo = () => {
    clearActiveLessonState();
    setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
    setActiveTab('ai');
    setFocusAiInfoToken((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleVocabMastered = (vocabId: string) => {
    setState((prev) => toggleVocabMastered(prev, vocabId));
  };

  const handleRecordPronunciationScore = (drillId: string, scorePct: number) => {
    setState((prev) => {
      let next = recordPronunciationScore(prev, drillId, scorePct);
      next = recordSiteActivityEvent(next, {
        kind: 'speaking_drill',
        titleAr: `تدريب نطق (${drillId})`,
        detailAr: `دقة النطق: ${Math.round(scorePct)}%`,
        routeTab: 'phonetics',
        scorePct,
      });
      return next;
    });
  };

  const handleRecordTypingResult = (
    lessonId: string,
    wpm: number,
    accuracyPct: number,
  ) => {
    setState((prev) => {
      let next = recordTypingResult(prev, lessonId, wpm, accuracyPct);
      next = recordSiteActivityEvent(next, {
        kind: 'typing_completed',
        titleAr: `تدريب كيبورد (${lessonId})`,
        detailAr: `${wpm} WPM · دقة ${accuracyPct}%`,
        routeTab: 'typing',
        scorePct: accuracyPct,
      });
      return next;
    });
    emitNahoolStudentAction({
      type: 'typing_completed',
      labelAr: `أنهيت تدريب الكتابة (${wpm} WPM)`,
      detailAr: `دقة ${accuracyPct}% في درس ${lessonId}.`,
      scorePct: accuracyPct,
      passed: accuracyPct >= 80,
      coachingTipAr:
        accuracyPct >= 85
          ? 'سرعة ودقة ممتازة بالأصابع! ركّز الآن على نطق الكلمات التي كتبتها بصوتك.'
          : 'ركز على الدقة قبل السرعة ولا تنظر إلى لوحة المفاتيح.',
    });
  };

  const handleUpdateAudioSettings = (patch: Partial<AudioSettings>) => {
    setState((prev) => updateAudioSettings(prev, patch));
  };

  const handleApplyPacePreset = (preset: 'light' | 'balanced' | 'intensive') => {
    const info = PACE_PRESETS[preset];
    const nextTargetDate = addDays(state.settings.startDate, info.daysCount);
    handleApplySettings({
      pacePreset: preset,
      dailyHours: info.dailyHours,
      targetDate: nextTargetDate,
      interviewDate: nextTargetDate,
    });
  };

  const handleAppendChatMessages = (messages: AiChatMessage[]) => {
    if (messages.length === 0) return;
    setState((prev) => {
      const next: AppState = {
        ...prev,
        aiChatHistory: [...(prev.aiChatHistory ?? []), ...messages].slice(-100),
        updatedAt: new Date().toISOString(),
      };
      const userMsg = [...messages].reverse().find((m) => m.role === 'user');
      if (userMsg) {
        return recordSiteActivityEvent(next, {
          kind: 'ai_tutor_turn',
          titleAr: 'حوار مع المعلم الذكي AI',
          detailAr: userMsg.content.slice(0, 70),
          routeTab: 'ai',
        });
      }
      return next;
    });
  };

  const handleClearChatHistory = () => {
    setState((prev) => ({
      ...prev,
      aiChatHistory: [],
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateAiSettings = (patch: Partial<AiTutorSettings>) => {
    setState((prev) => {
      const next = updateAiTutorSettings(prev, patch);
      if (typeof patch.moaLiteEnabled === 'boolean') {
        return {
          ...next,
          moaLiteEnabled: patch.moaLiteEnabled,
          settings: {
            ...next.settings,
            moaLiteEnabled: patch.moaLiteEnabled,
          },
          updatedAt: new Date().toISOString(),
        };
      }
      return next;
    });
  };

  // YouTube Studio & Quiz Callbacks
  const handleUpdatePlaylistLimit = (
    resourceId: string,
    range: EpisodeRange,
    options?: { activateTrack?: boolean },
  ): RescheduleResult => {
    const result = updatePlaylistLimit(state, resourceId, range, options);
    return applyRescheduleOutcome(result);
  };

  const handleUpdateVideoTimeLimit = (
    resourceId: string,
    range: VideoTimeRange,
    options?: { activateTrack?: boolean },
  ): RescheduleResult => {
    const result = updateVideoTimeLimit(state, resourceId, range, options);
    return applyRescheduleOutcome(result);
  };

  const handleToggleEpisodeWatched = (
    resourceId: string,
    episodeIndex: number,
    watched?: boolean,
  ) => {
    setState((prev) => {
      let next = toggleEpisodeWatched(prev, resourceId, episodeIndex, watched);
      if (watched !== false) {
        next = recordSiteActivityEvent(next, {
          kind: 'video_completed',
          titleAr: `أتممت حلقة فيديو #${episodeIndex} في ${resourceId}`,
          routeTab: 'studio',
          resourceId,
        });
      }
      return next;
    });
  };

  const handleToggleSegmentWatched = (
    resourceId: string,
    segmentId: string,
    watched?: boolean,
  ) => {
    setState((prev) => {
      let next = markSegmentWatched(prev, resourceId, segmentId, watched ?? true);
      if (watched !== false) {
        next = recordSiteActivityEvent(next, {
          kind: 'video_completed',
          titleAr: `أكملت مقطعاً من فيديو في الاستوديو`,
          routeTab: 'studio',
          resourceId,
        });
      }
      return next;
    });
  };

  const handleRecordVideoWatchProgress = (update: VideoWatchUpdateInput) => {
    setState((prev) => recordVideoWatchProgress(prev, update));
  };

  const handleCompleteChallenge = (
    challengeId: string,
    scorePct: number,
    xpReward: number,
    titleAr: string,
  ) => {
    setState((prev) => recordChallengeCompletion(prev, challengeId, scorePct, xpReward, titleAr));
    emitNahoolStudentAction({
      type: 'challenge_completed',
      labelAr: titleAr,
      detailAr: `حصلت على ${scorePct}% و+${xpReward} نقطة XP في التحدي.`,
      scorePct,
      passed: scorePct >= 70,
      coachingTipAr:
        scorePct >= 80
          ? 'أداء ممتاز! جرّب نطق الإجابة بالمايكروفون مع نحول لتثبيت مخارج الحروف.'
          : 'محاولة جيدة! راجع التصحيح ثم كرّر الجملة بصوتك.',
    });
  };

  const handleVisitExternalPlatform = (channelId: string, name: string) => {
    setState((prev) => recordExternalPlatformVisit(prev, channelId, name));
  };

  const handleEvolvePlanFromActivity = (): { summaryAr: string; nextLevel?: string } => {
    const result = applyPlanEvolution(latestStateRef.current);
    setState(result.state);
    setShowRescheduleBanner(true);
    return { summaryAr: result.summaryAr, nextLevel: result.nextLevel };
  };

  const handleCompleteTask = (taskId: string) => {
    setState((prev) => toggleTaskStatus(prev, taskId, 'completed'));
  };

  const handleAddCustomResource = (
    resource: VideoResource,
    options?: { scheduleImmediately?: boolean },
  ): RescheduleResult => {
    const result = addCustomResource(state, resource, options);
    return applyRescheduleOutcome(result);
  };

  const handleRemoveCustomResource = (resourceId: string): RescheduleResult => {
    const result = removeCustomResource(state, resourceId);
    return applyRescheduleOutcome(result);
  };

  const handleSaveQuizProgress = (progress: QuizProgress) => {
    setState((prev) => {
      let next = recordQuizResult(prev, progress);
      const linkedLesson = INTERACTIVE_LESSONS.find(
        (l) => l.linkedQuizId === progress.quizId,
      );
      if (linkedLesson) {
        next = updateLessonStageGate(next, linkedLesson.id, {
          quizPassed: progress.completed,
          quizScorePct: progress.bestScorePct,
        });
      }
      return next;
    });
    emitNahoolStudentAction({
      type: progress.bestScorePct >= 70 ? 'quiz_passed' : 'quiz_retry',
      labelAr: progress.bestScorePct >= 70 ? 'اجتياز اختبار التقييم' : 'نتيجة اختبار تحتاج تعزيز',
      detailAr: `نتيجتك ${progress.bestScorePct}% في الاختبار.`,
      scorePct: progress.bestScorePct,
      passed: progress.bestScorePct >= 70,
      coachingTipAr:
        progress.bestScorePct >= 70
          ? 'أحسنت يا بطل! مستواك يتقدم بثبات نحو الخطوة التالية.'
          : 'لا بأس أبداً — افتح نحول واسأله عن النقاط التي أخطأت فيها وسيشرحها لك ببساطة.',
    });
  };

  const handleCompleteLinkedQuizTask = (quizId: string) => {
    setState((prev) => {
      let next = prev;
      for (const t of prev.tasks) {
        if (t.kind === 'quiz' && t.quizId === quizId && t.status !== 'completed') {
          next = toggleTaskStatus(next, t.id, 'completed');
        }
      }
      return next;
    });
  };

  // Inline Profile Settings Navigation (replaces popup modal cleanly)
  const handleOpenSetup = (section: SetupSection = 'general') => {
    clearActiveLessonState();
    setSetupSection(section);
    setProfileSubView('settings');
    setSubViewReturnTab('profile');
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplySettings = (patch: Partial<UserSettings>): RescheduleResult => {
    const result = updateSettingsAndRebalance(state, patch);
    return applyRescheduleOutcome(result);
  };

  const handleSubmitPlacementAnswers = (
    answers: Record<string, number | 'unknown'>,
  ): PlacementDiagnosticResult => {
    const { nextState, result } = evaluatePlacementAndReorderPlan(
      latestStateRef.current,
      answers,
    );
    setState(nextState);
    setShowRescheduleBanner(true);
    return result;
  };

  const handleReorderPlanByProgress = (): string => {
    const { nextState, summaryAr } = reorderPlanByLiveProgress(
      latestStateRef.current,
    );
    setState(nextState);
    setShowRescheduleBanner(true);
    return summaryAr;
  };

  const handleAcknowledgeTeacherDirective = (directiveId: string) => {
    setState((prev) => acknowledgeTeacherDirective(prev, directiveId, 'acknowledged'));
  };

  const handleRebalancePlanMicroCadence = (): string => {
    const next = rebalancePlanMicroCadence(latestStateRef.current);
    setState(next);
    setShowRescheduleBanner(true);
    return (
      next.lastReschedule?.summaryAr ??
      'تم تحسين وتوازن خطتك اليومية في جلسات مركّزة قصيرة (<= 30 دقيقة).'
    );
  };

  const handleVoiceCallSummaryMetrics = (metrics: VoiceSessionMetrics) => {
    setState((prev) => recordVoiceSessionTelemetry(prev, metrics));
  };

  const handleEnterStudent = ({ rememberOnDevice }: { rememberOnDevice: boolean }) => {
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage?.setItem(SESSION_ROLE_KEY, 'student');
        if (rememberOnDevice) {
          window.localStorage?.setItem(REMEMBER_STUDENT_KEY, '1');
        } else {
          window.localStorage?.removeItem(REMEMBER_STUDENT_KEY);
        }
      }
    } catch {
      // Ignore storage errors
    }
    setRememberStudent(rememberOnDevice);
    setTeacherSession(null);
    setTeacherGateHint(null);
    setEntryRole('student');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnterTeacher = (payload: EnterTeacherPayload) => {
    let resolvedPayload = payload;
    const payloadRoom = payload.roomCode?.trim().toUpperCase();
    const localRoom = latestStateRef.current.teacherMonitor?.roomCode
      ?.trim()
      .toUpperCase();
    if (
      payload.source === 'cloud' &&
      payloadRoom &&
      localRoom &&
      payloadRoom === localRoom
    ) {
      const reconciled = reconcileStates(
        latestStateRef.current,
        payload.studentState,
        payload.lastSyncedAt,
      );
      resolvedPayload = {
        ...payload,
        studentState: reconciled.state,
      };
    }
    setTeacherSession(resolvedPayload);
    setTeacherGateHint(null);
    setEntryRole('teacher');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchRole = () => {
    dismissActiveGuidedTour();
    if (entryRole === 'student') {
      flushTeacherMonitorSyncNow(latestStateRef.current);
    }
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage?.removeItem(SESSION_ROLE_KEY);
        window.localStorage?.removeItem(REMEMBER_STUDENT_KEY);
      }
    } catch {
      // Ignore storage errors
    }
    setRememberStudent(false);
    setTeacherSession(null);
    setTeacherGateHint(null);
    setLiveVoiceState({ isOpen: false });
    setEntryRole(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchFromTeacherToStudent = () => {
    dismissActiveGuidedTour();
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage?.setItem(SESSION_ROLE_KEY, 'student');
      }
    } catch {
      // Ignore storage errors
    }
    setTeacherSession(null);
    setTeacherGateHint(null);
    setEntryRole('student');
    setSubViewReturnTab('today');
    setActiveTab('today');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTeacherUpdateStudentState = (nextStudentState: AppState) => {
    setTeacherSession((prev) =>
      prev ? { ...prev, studentState: nextStudentState } : prev,
    );
    const activeSource = teacherSessionRef.current?.source;
    if (activeSource === 'local') {
      setState((prev) => ({
        ...nextStudentState,
        settings: {
          ...nextStudentState.settings,
          aiTutor: {
            ...nextStudentState.settings.aiTutor,
            apiKeys:
              nextStudentState.settings.aiTutor?.apiKeys &&
              Object.keys(nextStudentState.settings.aiTutor.apiKeys).length > 0
                ? nextStudentState.settings.aiTutor.apiKeys
                : prev.settings.aiTutor?.apiKeys ?? {},
          },
        },
      }));
    } else if (
      activeSource === 'cloud' &&
      teacherSessionRef.current?.roomCode &&
      teacherSessionRef.current.roomCode.trim().toUpperCase() ===
        latestStateRef.current.teacherMonitor?.roomCode?.trim().toUpperCase()
    ) {
      setState((prev) => {
        const reconciled = reconcileStates(
          prev,
          nextStudentState,
          nextStudentState.updatedAt,
        ).state;
        return {
          ...reconciled,
          settings: {
            ...reconciled.settings,
            aiTutor: {
              ...reconciled.settings.aiTutor,
              apiKeys:
                prev.settings.aiTutor?.apiKeys &&
                Object.keys(prev.settings.aiTutor.apiKeys).length > 0
                  ? prev.settings.aiTutor.apiKeys
                  : reconciled.settings.aiTutor?.apiKeys ?? {},
            },
          },
        };
      });
    }
  };

  const handleSendStudentTeacherChatMessage = (text: string) => {
    const nextState = addTeacherChatMessage(latestStateRef.current, {
      senderRole: 'student',
      senderName: latestStateRef.current.settings.userName || 'حسام',
      text,
    });
    latestStateRef.current = nextState;
    setState(nextState);
    saveAppState(nextState);
    flushTeacherMonitorSyncNow(nextState);
  };

  const handleOpenTeacherMessagesFromHeader = () => {
    dismissActiveGuidedTour();
    clearActiveLessonState();
    setSubViewReturnTab('today');
    setActiveTab('today');
    setFocusTeacherHubToken((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBeeUpdateState = (nextState: AppState) => {
    latestStateRef.current = nextState;
    setState(nextState);
    saveAppState(nextState);
    if (entryRole === 'student') {
      flushTeacherMonitorSyncNow(nextState);
    }
  };

  const handleBeeOpenTodayLesson = (lesson: InteractiveLesson) => {
    handleOpenLessonPage(lesson, 1);
  };

  const handleBeeNavigateTeacherTab = (tab: BeeTeacherTabTarget) => {
    setTeacherPortalTabRequest((prev) => ({
      tab,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const handleExecuteNahoolSiteCommand = (cmd: HeaSiteCommandPayload) => {
    dismissActiveGuidedTour();
    switch (cmd.action) {
      case 'navigate_tab':
        if (cmd.tab) {
          handleChangeTab(cmd.tab);
        }
        break;
      case 'open_studio_tab':
        clearActiveLessonState();
        setStudioInitialTab(cmd.studioTab ?? 'challenges');
        setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
        setActiveTab('studio');
        logTabActivity('studio');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'open_today_lesson':
        handleOpenLessonPage(currentUnlockedLesson, cmd.lessonStep ?? 1);
        break;
      case 'open_lesson': {
        const targetLesson =
          (cmd.lessonId
            ? INTERACTIVE_LESSONS.find((l) => l.id === cmd.lessonId)
            : undefined) ?? currentUnlockedLesson;
        if (!canAccessLessonForLearner(latestStateRef.current, targetLesson).allowed) {
          break;
        }
        if (
          cmd.focusTargetSelector === 'smart-page-open' &&
          activeLessonModal?.id === targetLesson.id
        ) {
          handleChangeTab('lessons');
          break;
        }
        handleOpenLessonPage(targetLesson, cmd.lessonStep ?? 1);
        break;
      }
      case 'play_video': {
        const requestedResourceId =
          cmd.resourceId ??
          activeLessonModal?.linkedResourceId ??
          currentUnlockedLesson.linkedResourceId;
        const requestedLesson = cmd.lessonId
          ? INTERACTIVE_LESSONS.find((l) => l.id === cmd.lessonId)
          : undefined;
        if (
          requestedLesson &&
          !canAccessLessonForLearner(latestStateRef.current, requestedLesson).allowed
        ) {
          break;
        }
        if (
          activeLessonModal &&
          (!requestedLesson || activeLessonModal.id === requestedLesson.id)
        ) {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(
              new CustomEvent('hea:lesson-stage-command', { detail: { step: 1 } }),
            );
            window.dispatchEvent(
              new CustomEvent('hea:lesson-video-autoplay', { detail: { autoplay: true } }),
            );
            window.setTimeout(() => {
              window.dispatchEvent(
                new CustomEvent('hea:video-control', {
                  detail: {
                    action: 'play',
                    reasonAr: 'تشغيل الفيديو بأمر نحول',
                  },
                }),
              );
            }, 180);
          }
          break;
        }
        clearActiveLessonState();
        setStudioInitialTab('videos');
        if (requestedResourceId) {
          setStudioResourceId(requestedResourceId);
        }
        setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
        setActiveTab('studio');
        logTabActivity('studio');
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            window.dispatchEvent(
              new CustomEvent('hea:studio-play-video', {
                detail: {
                  resourceId: requestedResourceId,
                  videoQuery: cmd.videoQuery,
                  autoplay: cmd.autoplay ?? true,
                },
              }),
            );
            window.dispatchEvent(
              new CustomEvent('hea:video-control', {
                detail: {
                  action: 'play',
                  reasonAr: 'تشغيل الفيديو بأمر نحول',
                },
              }),
            );
          }, 350);
        }
        break;
      }
      case 'lesson_stage': {
        const targetStep = cmd.lessonStep ?? 1;
        if (!activeLessonModal) {
          handleOpenLessonPage(currentUnlockedLesson, targetStep);
        } else if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('hea:lesson-stage-command', {
              detail: { step: targetStep },
            }),
          );
        }
        break;
      }
      case 'browser_action':
        if (typeof window !== 'undefined') {
          if (cmd.browserOp === 'back') {
            if (window.history.length > 1) {
              window.history.back();
            } else {
              handleChangeTab('today');
            }
          } else if (cmd.browserOp === 'forward') {
            window.history.forward();
          } else if (cmd.browserOp === 'scroll_down') {
            window.scrollBy({
              top: Math.max(320, Math.round(window.innerHeight * 0.72)),
              behavior: 'smooth',
            });
          } else if (cmd.browserOp === 'scroll_up') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
        break;
      case 'open_live_voice':
        handleOpenLiveVoiceCall({
          lesson: activeLessonModal ?? currentUnlockedLesson,
          mode: 'daily_chat',
        });
        break;
      case 'open_fsrs_review':
        clearActiveLessonState();
        setProfileSubView('achievements');
        setSubViewReturnTab('profile');
        setActiveTab('profile');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'video_theater':
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('hea:video-theater', {
              detail: { open: cmd.theaterOpen ?? true },
            }),
          );
        }
        break;
      case 'toggle_theme':
        handleToggleTheme(cmd.theme);
        break;
      case 'start_tour':
        triggerNahoolLivingTour('manual');
        break;
      case 'switch_role':
        handleSwitchRole();
        break;
      case 'navigate_teacher_tab':
        handleBeeNavigateTeacherTab(cmd.teacherTab ?? 'chat_reports');
        break;
      case 'video_control':
        if (cmd.videoControl && typeof window !== 'undefined') {
          if (activeTab !== 'studio' && !activeLessonModal) {
            clearActiveLessonState();
            setStudioInitialTab('videos');
            setSubViewReturnTab(activeTab === 'profile' ? 'profile' : 'today');
            setActiveTab('studio');
            logTabActivity('studio');
            window.setTimeout(() => {
              window.dispatchEvent(
                new CustomEvent('hea:video-control', {
                  detail: cmd.videoControl,
                }),
              );
            }, 350);
          } else {
            window.dispatchEvent(
              new CustomEvent('hea:video-control', {
                detail: cmd.videoControl,
              }),
            );
          }
        }
        break;
    }
  };

  const nahoolSiteCommandHandlerRef = useRef(handleExecuteNahoolSiteCommand);
  nahoolSiteCommandHandlerRef.current = handleExecuteNahoolSiteCommand;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onSiteCommand = (event: Event) => {
      const detail = (event as CustomEvent<HeaSiteCommandPayload>).detail;
      if (detail?.action) {
        nahoolSiteCommandHandlerRef.current(detail);
      }
    };
    window.addEventListener('hea:site-command', onSiteCommand);
    return () => window.removeEventListener('hea:site-command', onSiteCommand);
  }, []);

  const handleImportBackup = (jsonText: string): ImportBackupResult => {
    const res = importBackupJson(jsonText);
    if (res.ok) {
      setState(res.state);
      setShowRescheduleBanner(false);
    }
    return res;
  };

  const handleResetAll = () => {
    const fresh = resetAppState();
    setState(fresh);
    setStudioResourceId(undefined);
    setStudioTaskId(undefined);
    setActiveQuizId(QUIZZES[0]?.id);
    setAiLessonContext(null);
    setShowRescheduleBanner(false);
  };

  // Cloud Sync UI Handlers
  const handleCloudConfigUpdated = () => {
    syncedUserIdRef.current = null;
    setCloudConfigVersion((v) => v + 1);
  };

  const handleCloudSignIn = async (
    email: string,
    password: string,
  ): Promise<CloudAuthResult> => {
    const res = await signInWithEmail(email, password);
    if (res.ok && res.user) {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(CLOUD_OPT_OUT_KEY);
      }
      syncedUserIdRef.current = res.user.id;
      setCloudUser(res.user);
      const syncRes = await performPullAndReconcile(res.user.id);
      return {
        ...res,
        messageAr: syncRes.ok
          ? syncRes.summaryAr ?? res.messageAr
          : syncRes.errorAr ?? res.messageAr,
      };
    }
    return res;
  };

  const handleCloudSignUp = async (
    email: string,
    password: string,
  ): Promise<CloudAuthResult> => {
    const res = await signUpWithEmail(email, password);
    if (res.ok && res.session && res.user) {
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(CLOUD_OPT_OUT_KEY);
      }
      syncedUserIdRef.current = res.user.id;
      setCloudUser(res.user);
      const pushed = await pushCloudState(res.user.id, latestStateRef.current);
      if (pushed.ok) {
        setCloudSyncStatus('synced');
        setCloudLastSyncedAt(pushed.updatedAt ?? new Date().toISOString());
      }
    }
    return res;
  };

  const handleCloudStartInstantSync = async (): Promise<CloudAuthResult> => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(CLOUD_OPT_OUT_KEY);
    }
    const res = await signInAnonymouslyCloud();
    if (res.ok && res.user) {
      syncedUserIdRef.current = res.user.id;
      setCloudUser(res.user);
      const syncRes = await performPullAndReconcile(res.user.id);
      return {
        ...res,
        messageAr: syncRes.ok
          ? syncRes.summaryAr ?? res.messageAr
          : syncRes.errorAr ?? res.messageAr,
      };
    }
    return res;
  };

  const handleCloudLinkEmail = async (
    email: string,
    password: string,
  ): Promise<CloudAuthResult> => {
    const res = await linkEmailPasswordToCloudAccount(email, password);
    if (res.ok && res.user) {
      setCloudUser(res.user);
    }
    return res;
  };

  const handleCloudSignOut = async (): Promise<CloudSignOutResult> => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CLOUD_OPT_OUT_KEY, '1');
    }
    const res = await signOutCloud();
    if (res.ok) {
      syncedUserIdRef.current = null;
      setCloudUser(null);
      setCloudSyncStatus(isSupabaseConfigured() ? 'ready' : 'local');
    }
    return res;
  };

  const handleCloudPushNow = async (): Promise<PushCloudStateResult> => {
    if (!cloudUser) {
      return { ok: false, errorAr: 'يرجى تسجيل الدخول أولاً.' };
    }
    setCloudSyncStatus('syncing');
    const res = await pushCloudState(cloudUser.id, latestStateRef.current);
    if (res.ok) {
      setCloudSyncStatus('synced');
      setCloudLastSyncedAt(res.updatedAt ?? new Date().toISOString());
    } else {
      setCloudSyncStatus('error');
    }
    return res;
  };

  const handleCloudPullNow = async (): Promise<{
    ok: boolean;
    summaryAr?: string;
    errorAr?: string;
  }> => {
    if (!cloudUser) {
      return { ok: false, errorAr: 'يرجى تسجيل الدخول أولاً.' };
    }
    return performPullAndReconcile(cloudUser.id);
  };

  const resolvedHeaderTab: 'today' | 'typing' | 'profile' =
    activeLessonModal || activeTab === 'today'
      ? 'today'
      : activeTab === 'typing'
        ? 'typing'
        : activeTab === 'profile'
          ? 'profile'
          : subViewReturnTab;

  const activeTeacherDirectivesCount = useMemo(
    () =>
      (state.teacherDirectives ?? []).filter((d) => d.status === 'active').length,
    [state.teacherDirectives],
  );

  if (entryRole === null || (entryRole === 'teacher' && !teacherSession)) {
    return (
      <EntryRoleGate
        localState={state}
        initialMode={teacherGateHint?.mode ?? 'choose'}
        initialRoomCode={teacherGateHint?.roomCode}
        initialRememberStudent={rememberStudent}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onEnterStudent={handleEnterStudent}
        onEnterTeacher={handleEnterTeacher}
      />
    );
  }

  if (entryRole === 'teacher' && teacherSession) {
    return (
      <>
        <TeacherMonitorPortal
          studentState={teacherSession.studentState}
          source={teacherSession.source}
          roomCode={teacherSession.roomCode ?? state.teacherMonitor?.roomCode}
          teacherPin={teacherSession.teacherPin}
          teacherName={teacherSession.teacherName}
          lastSyncedAt={teacherSession.lastSyncedAt}
          theme={theme}
          requestedTab={teacherPortalTabRequest}
          onToggleTheme={handleToggleTheme}
          onUpdateStudentState={handleTeacherUpdateStudentState}
          onRefreshFromCloud={
            teacherSession.source === 'cloud' &&
            (teacherSession.roomCode ?? state.teacherMonitor?.roomCode) &&
            teacherSession.teacherPin
              ? async () => {
                  const targetRoom =
                    teacherSession.roomCode ?? state.teacherMonitor?.roomCode ?? '';
                  const res = await fetchTeacherMonitorView(
                    targetRoom,
                    teacherSession.teacherPin,
                  );
                  if (res.ok && res.state) {
                    const baseCloudState: AppState = {
                      ...res.state,
                      teacherDirectives:
                        res.teacherDirectives ?? res.state.teacherDirectives,
                      ...(res.studentPresence
                        ? { studentPresence: res.studentPresence }
                        : {}),
                      teacherChatMessages: mergeTeacherChatMessages(
                        res.state.teacherChatMessages,
                        res.teacherChatMessages,
                      ),
                      teacherResources: mergeTeacherResources(
                        res.state.teacherResources,
                        res.teacherResources,
                      ),
                    };
                    const localRoom = latestStateRef.current.teacherMonitor?.roomCode
                      ?.trim()
                      .toUpperCase();
                    const mergedState =
                      localRoom && localRoom === targetRoom.trim().toUpperCase()
                        ? reconcileStates(
                            latestStateRef.current,
                            baseCloudState,
                            res.updatedAt,
                          ).state
                        : baseCloudState;
                    handleTeacherUpdateStudentState(mergedState);
                    return { ok: true, state: mergedState };
                  }
                  return { ok: false, errorAr: res.errorAr };
                }
              : undefined
          }
          onSwitchToStudent={handleSwitchFromTeacherToStudent}
          onSwitchRole={handleSwitchRole}
          onPinRotated={(newPin, newPinHash) => {
            setTeacherSession((prev) =>
              prev
                ? {
                    ...prev,
                    teacherPin: newPin,
                    studentState: prev.studentState.teacherMonitor
                      ? {
                          ...prev.studentState,
                          teacherMonitor: {
                            ...prev.studentState.teacherMonitor,
                            teacherPinHash: newPinHash,
                          },
                        }
                      : prev.studentState,
                  }
                : prev,
            );
          }}
        />
        <BeeTeacher3DAvatar
          state={teacherSession.studentState}
          role="teacher"
          onUpdateState={handleTeacherUpdateStudentState}
          onNavigateTeacherTab={handleBeeNavigateTeacherTab}
          onExecuteSiteCommand={handleExecuteNahoolSiteCommand}
        />
      </>
    );
  }

  return (
    <div dir="rtl" className="min-h-dvh flex flex-col bg-canvas text-ink">
      <HeaderStats
        settings={state.settings}
        metrics={metrics}
        progressReport={progressReport}
        strictStepLock={state.strictStepLock ?? true}
        activeTab={resolvedHeaderTab}
        onChangeTab={handleChangeTab}
        onOpenAiInfo={() => {
          handleOpenAiInfo();
        }}
        onOpenSetup={() => handleOpenSetup('general')}
        onOpenCloudSetup={() => handleOpenSetup('cloud')}
        onStartGuidedTour={() => triggerNahoolLivingTour('manual')}
        cloudConnected={Boolean(cloudUser)}
        cloudIsAnonymous={Boolean(cloudUser?.is_anonymous)}
        cloudUserEmail={cloudUser?.email ?? null}
        cloudSyncStatus={cloudSyncStatus}
        onChangeSimulatedDate={handleChangeSimulatedDate}
        onConfirmTomorrowStart={handleConfirmTomorrowStart}
        onRescheduleDelay={handleHeaderReschedule}
        fsrsDueCount={fsrsDueCount}
        streakDays={streakDays}
        streakFreeze={state.streakFreeze}
        dailyMood={state.dailyMood ?? state.settings.dailyMood ?? 'steady'}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onChangeDailyMood={handleChangeDailyMood}
        onOpenFsrsReview={() => {
          clearActiveLessonState();
          setProfileSubView('achievements');
          setSubViewReturnTab('profile');
          setActiveTab('profile');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenLiveVoice={() =>
          handleOpenLiveVoiceCall({
            lesson: activeLessonModal ?? currentUnlockedLesson,
            mode: 'daily_chat',
          })
        }
        activeRole="student"
        hasTeacherAlert={
          activeTeacherDirectivesCount > 0 || Boolean(teacherGateHint?.roomCode)
        }
        teacherUpdatesCount={
          (state.teacherChatMessages?.length ?? 0) +
          (state.teacherResources?.length ?? 0)
        }
        onOpenTeacherMessages={handleOpenTeacherMessagesFromHeader}
        onSwitchRole={handleSwitchRole}
      />

      <main
        className="studio-container flex-1 py-5 sm:py-6"
        data-weekly-minutes={weeklyReport.totalMinutes}
        data-weekly-lessons={weeklyReport.lessonsCompleted}
      >
        <div
          key={
            activeLessonModal
              ? `lesson-${activeLessonModal.id}-${lessonRouteRevision}`
              : activeTab
          }
          className="animate-tab-enter"
        >
        {activeLessonModal ? (
          <LessonWorkspacePage
            isOpen
            renderMode="page"
            lesson={activeLessonModal}
            initialStep={lessonPopForcedStep ?? activeLessonInitialStep}
            state={state}
            customResources={state.customResources}
            audio={
              state.settings.audio ?? {
                accent: 'en-US',
                rate: 0.95,
                soundEffects: true,
                voicePreference: 'female',
              }
            }
            completedLessonIds={state.completedLessonIds ?? []}
            masteredVocabIds={state.masteredVocabIds ?? []}
            aiVerifiedLessons={state.aiVerifiedLessons ?? {}}
            lessonDraft={state.lessonDrafts?.[activeLessonModal.id]}
            strictStepLock={state.strictStepLock ?? true}
            readBookIds={state.studyTelemetry?.readBookIds ?? []}
            postVideoChecks={state.studyTelemetry?.postVideoChecks ?? {}}
            onSaveLessonDraft={handleSaveLessonDraft}
            onToggleLessonCompleted={handleToggleLessonCompleted}
            onToggleVocabMastered={handleToggleVocabMastered}
            onToggleBookRead={handleToggleBookRead}
            onRecordPostVideoCheck={handleRecordPostVideoCheck}
            onRecordPronunciationScore={handleRecordPronunciationScore}
            onRecordAiVerification={handleRecordAiVerification}
            onToggleStrictStepLock={handleToggleStrictStepLock}
            onOpenNextLesson={(nextLesson) => {
              const savedStep =
                latestStateRef.current.lessonDrafts?.[nextLesson.id]?.lastStep;
              observedLessonStepRef.current = savedStep ?? 1;
              setLessonPopForcedStep(undefined);
              setActiveLessonInitialStep(undefined);
              setActiveLessonModal(nextLesson);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenResourceVideo={handleQuickOpenResource}
            onOpenAiWithLesson={handleOpenAiWithLesson}
            onOpenQuiz={handleOpenQuizTask}
            onClose={() => {
              clearActiveLessonState();
            }}
            lessonGate={state.lessonGates?.[activeLessonModal.id]}
            fsrsCards={state.fsrsCards ?? []}
            onUpdateLessonGate={handleUpdateLessonGate}
            onAddFsrsCard={handleAddFsrsCard}
            onRecordMemoryError={handleRecordMemoryError}
            onAppendChatMessages={handleAppendChatMessages}
            onUpdateAiSettings={handleUpdateAiSettings}
            onUpdateAudioSettings={handleUpdateAudioSettings}
            onStartLiveVoiceCall={(lesson) =>
              handleOpenLiveVoiceCall({ lesson, mode: 'daily_chat' })
            }
          />
        ) : (
        <>
        {activeTab === 'today' ? (
          <TodayWorkspace
            state={state}
            aiVerifiedLessons={state.aiVerifiedLessons ?? {}}
            strictStepLock={state.strictStepLock ?? true}
            progressReport={progressReport}
            adaptiveAnalysis={adaptiveAnalysis}
            lastAdaptiveUpdate={state.lastAdaptiveUpdate}
            lastAiBrainDecision={state.lastAiBrainDecision}
            onAdaptScheduleToProgress={handleAdaptScheduleToProgress}
            onThinkAndModifyPlan={handleThinkAndModifyPlan}
            onToggleStrictStepLock={handleToggleStrictStepLock}
            onOpenLessonModal={handleOpenLessonPage}
            onOpenTaskInStudio={(resId, task) => {
              setStudioResourceId(resId);
              setStudioTaskId(task.id);
              setSubViewReturnTab('today');
              setActiveTab('studio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenQuiz={handleOpenQuizTask}
            onOpenAiWithContext={(ctx) => handleOpenAiTutor(ctx)}
            onOpenPronunciationLab={() => openSubView('phonetics', 'today')}
            onOpenWorkHub={() => openSubView('work', 'today')}
            onOpenTypingLab={() => handleChangeTab('typing')}
            onOpenLessonsDirectory={() => openSubView('lessons', 'today')}
            onOpenProfile={() => handleChangeTab('profile')}
            onOpenTimeline={() => openSubView('timeline', 'today')}
            onToggleTaskStatus={handleToggleTaskStatus}
            onDelayTask={(taskId, reason) => handleDelayTask(taskId, reason)}
            onApplyPacePreset={handleApplyPacePreset}
            onUpdateAudioSettings={handleUpdateAudioSettings}
            learnerMemory={state.learnerMemory}
            fsrsDueCount={fsrsDueCount}
            dailyMood={state.dailyMood ?? state.settings.dailyMood ?? 'steady'}
            streakDays={streakDays}
            streakFreeze={state.streakFreeze}
            lessonGates={state.lessonGates}
            onChangeDailyMood={handleChangeDailyMood}
            onOpenLiveVoice={() =>
              handleOpenLiveVoiceCall({
                lesson: currentUnlockedLesson,
                mode: 'daily_chat',
              })
            }
            onOpenRoleplay={() => {
              handleUpdateAiSettings({ defaultMode: 'roleplay' });
              openSubView('ai', 'today');
            }}
            onOpenFsrsReview={() => handleChangeTab('profile')}
            onOpenFreeBooks={() => handleChangeTab('profile')}
            onOpenStudioResource={(resourceId, opts) =>
              handleQuickOpenResource(resourceId, opts)
            }
            aiSourceRecommendation={activeAiSourceRec}
            aiSourceFocusNote={aiSourceFocusNote}
            onChangeAiSourceFocusNote={setAiSourceFocusNote}
            isRankingSources={isRankingSources}
            onRankSourcesWithAi={handleRankSourcesAndPickNext}
            onEvolvePlanFromActivity={handleEvolvePlanFromActivity}
            onCompleteMicroChallenge={handleCompleteChallenge}
            onOpenInteractiveChallenges={() => {
              clearActiveLessonState();
              setStudioInitialTab('challenges');
              setSubViewReturnTab('today');
              setActiveTab('studio');
              logTabActivity('studio');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSubmitPlacementAnswers={handleSubmitPlacementAnswers}
            onReorderPlanByProgress={handleReorderPlanByProgress}
            onAcknowledgeTeacherDirective={handleAcknowledgeTeacherDirective}
            onRebalancePlanMicroCadence={handleRebalancePlanMicroCadence}
            onSendTeacherChatMessage={handleSendStudentTeacherChatMessage}
            focusTeacherHubToken={focusTeacherHubToken}
          />
        ) : null}

        {activeTab === 'lessons' ? (
          <>
            <SubViewReturnBar
              titleAr="خريطة المنهج التفاعلي (١٢ خطوة · A0 → B1)"
              returnTab={subViewReturnTab}
              onReturn={() => handleChangeTab(subViewReturnTab)}
            />
            <LessonsDirectoryPage
              state={state}
              aiVerifiedLessons={state.aiVerifiedLessons ?? {}}
              strictStepLock={state.strictStepLock ?? true}
              onOpenLessonPage={handleOpenLessonPage}
              onOpenLibrary={() => openSubView('studio', subViewReturnTab)}
              onToggleStrictStepLock={handleToggleStrictStepLock}
              onOpenCheckpointQuiz={(checkpointId) =>
                handleOpenCheckpointQuiz(checkpointId, subViewReturnTab)
              }
              aiRecommendation={activeAiSourceRec}
              isRankingSources={isRankingSources}
              onRankSourcesWithAi={handleRankSourcesAndPickNext}
              onOpenStudioResource={(resourceId, opts) =>
                handleQuickOpenResource(resourceId, opts)
              }
            />
          </>
        ) : null}

        {activeTab === 'work' ? (
          <>
            <SubViewReturnBar
              titleAr="إنجليزية العمل والنسب المئوية (%)"
              returnTab={subViewReturnTab}
              onReturn={() => handleChangeTab(subViewReturnTab)}
            />
            <WorkEnglishHub
              state={state}
              onToggleVocabMastered={handleToggleVocabMastered}
              onRecordPronunciationScore={handleRecordPronunciationScore}
              onOpenQuiz={handleOpenQuizTask}
              onOpenResourceInStudio={handleQuickOpenResource}
              onOpenAiWithContext={(ctx) => handleOpenAiTutor(ctx)}
            />
          </>
        ) : null}

        {activeTab === 'phonetics' ? (
          <>
            <SubViewReturnBar
              titleAr="مختبر النطق والصوتيات الإنجليزية"
              returnTab={subViewReturnTab}
              onReturn={() => handleChangeTab(subViewReturnTab)}
            />
            <PronunciationLab
              state={state}
              audio={
                state.settings.audio ?? {
                  accent: 'en-US',
                  rate: 0.95,
                  soundEffects: true,
                }
              }
              masteredVocabIds={state.masteredVocabIds ?? []}
              pronunciationScores={state.pronunciationScores ?? {}}
              onUpdateAudioSettings={handleUpdateAudioSettings}
              onToggleVocabMastered={handleToggleVocabMastered}
              onRecordPronunciationScore={handleRecordPronunciationScore}
              onAddFsrsCard={handleAddFsrsCard}
              onStartLiveVoiceCall={() =>
                handleOpenLiveVoiceCall({
                  lesson: currentUnlockedLesson,
                  mode: 'daily_chat',
                })
              }
            />
          </>
        ) : null}

        {activeTab === 'typing' ? (
          <TypingSpeedLab
            audio={
              state.settings.audio ?? {
                accent: 'en-US',
                rate: 0.95,
                soundEffects: true,
                voicePreference: 'female',
              }
            }
            typingProgress={state.typingProgress ?? {}}
            onRecordTypingResult={handleRecordTypingResult}
            initialLessonId={activeTypingLessonId ?? TYPING_LESSONS[0]?.id}
            onSelectTypingLesson={(lessonId) => {
              const currentEffectiveId =
                activeTypingLessonId ?? TYPING_LESSONS[0]?.id;
              if (lessonId === currentEffectiveId) return;
              setActiveTypingLessonId(lessonId);
            }}
          />
        ) : null}

        {activeTab === 'timeline' ? (
          <>
            <SubViewReturnBar
              titleAr="الجدول الزمني الذكي للخطة"
              returnTab={subViewReturnTab}
              onReturn={() => handleChangeTab(subViewReturnTab)}
            />
            <ScheduleTimeline
              state={state}
              resources={allResources}
              daySummaries={daySummaries}
              lastReschedule={state.lastReschedule}
              strictStepLock={state.strictStepLock ?? true}
              aiVerifiedLessons={state.aiVerifiedLessons ?? {}}
              progressReport={progressReport}
              adaptiveAnalysis={adaptiveAnalysis}
              lastAdaptiveUpdate={state.lastAdaptiveUpdate}
              lastAiBrainDecision={state.lastAiBrainDecision}
              onAdaptScheduleToProgress={handleAdaptScheduleToProgress}
              onThinkAndModifyPlan={handleThinkAndModifyPlan}
              showBanner={showRescheduleBanner}
              onDismissBanner={() => setShowRescheduleBanner(false)}
              onOpenVideoTask={handleOpenVideoTask}
              onOpenQuizTask={(quizId) => handleOpenQuizTask(quizId)}
              onToggleTaskStatus={handleToggleTaskStatus}
              onDelayTask={(taskId) => handleDelayTask(taskId)}
              onDelayDay={handleDelayDay}
              onOpenSetup={handleOpenSetup}
              onQuickOpenResource={handleQuickOpenResource}
              onOpenAiTutor={handleOpenAiTutor}
              onOpenInteractiveLesson={(lesson) => handleOpenLessonPage(lesson)}
            />
          </>
        ) : null}

        {activeTab === 'studio' ? (
          <YouTubeStudio
            resources={allResources}
            activeResourceId={studioResourceId}
            activeTask={activeStudioTask}
            tasks={state.tasks}
            settings={state.settings}
            watchedEpisodes={state.watchedEpisodes}
            watchedSegments={state.watchedSegments}
            state={state}
            readBookIds={state.studyTelemetry?.readBookIds ?? []}
            postVideoChecks={state.studyTelemetry?.postVideoChecks ?? {}}
            lessonGates={state.lessonGates}
            onUpdateLessonGate={handleUpdateLessonGate}
            onToggleBookRead={handleToggleBookRead}
            onRecordPostVideoCheck={handleRecordPostVideoCheck}
            onSelectResource={(resId) => {
              setStudioResourceId(resId);
              setStudioTaskId(undefined);
              setStudioEpisodeHint(undefined);
              setStudioSegmentHint(undefined);
            }}
            onSelectQuiz={(quizId) => handleOpenQuizTask(quizId)}
            onUpdatePlaylistLimit={(resId, range) =>
              handleUpdatePlaylistLimit(resId, range)
            }
            onUpdateVideoTimeLimit={(resId, range) =>
              handleUpdateVideoTimeLimit(resId, range)
            }
            onToggleEpisodeWatched={handleToggleEpisodeWatched}
            onToggleSegmentWatched={handleToggleSegmentWatched}
            onCompleteTask={handleCompleteTask}
            onDelayTask={(taskId, reason) => handleDelayTask(taskId, reason)}
            onAddCustomResource={(res) =>
              handleAddCustomResource(res, { scheduleImmediately: true })
            }
            onClose={() => handleChangeTab(subViewReturnTab)}
            aiRecommendation={activeAiSourceRec}
            aiFocusNote={aiSourceFocusNote}
            onChangeAiFocusNote={setAiSourceFocusNote}
            isRankingSources={isRankingSources}
            onRankSourcesWithAi={handleRankSourcesAndPickNext}
            onOpenLesson={handleOpenLessonPage}
            initialEpisodeIndex={studioEpisodeHint}
            initialSegmentId={studioSegmentHint}
            initialStudioTab={studioInitialTab}
            onVideoWatchProgress={handleRecordVideoWatchProgress}
            onStartLiveVoiceForVideo={(videoRes, episode) =>
              handleOpenLiveVoiceCall({
                lesson: currentUnlockedLesson,
                lessonContext: episode
                  ? {
                      ...videoRes,
                      titleAr: `${videoRes.titleAr} — الحلقة #${episode.index}: ${episode.titleAr ?? episode.title}`,
                    }
                  : videoRes,
                mode: 'daily_chat',
              })
            }
            onSaveVideoMomentToFsrs={(card) => {
              handleAddFsrsCard({
                id: `chunk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                frontEn: card.frontEn,
                backAr: card.backAr,
                lessonId: card.lessonId,
                kind: 'chunk',
                exampleEn: card.exampleEn,
              });
            }}
            onCompleteChallenge={handleCompleteChallenge}
            onVisitExternalPlatform={handleVisitExternalPlatform}
          />
        ) : null}

        {activeTab === 'quiz' ? (
          <QuizEngine
            quizzes={QUIZZES}
            activeQuizId={activeQuizId}
            quizProgress={state.quizProgress}
            audio={state.settings.audio}
            onSelectQuiz={(quizId) => setActiveQuizId(quizId)}
            onSaveQuizProgress={handleSaveQuizProgress}
            onCompleteLinkedTask={handleCompleteLinkedQuizTask}
            onClose={() => handleChangeTab(subViewReturnTab)}
            appState={state}
            checkpoints={PERIODIC_CHECKPOINT_QUIZZES}
            checkpointProgress={state.checkpointProgress ?? {}}
            capstoneExams={CAPSTONE_LEVEL_EXAMS}
            capstoneProgress={state.capstoneExams ?? {}}
            initialAssessmentMode={quizAssessmentMode}
            activeCheckpointId={activeCheckpointId}
            activeCapstoneId={activeCapstoneId}
            onSelectCheckpoint={(checkpointId) => setActiveCheckpointId(checkpointId)}
            onSaveCheckpointProgress={handleRecordCheckpoint}
            onSelectCapstoneExam={(examId) => setActiveCapstoneId(examId)}
            onSaveCapstoneProgress={handleRecordCapstone}
            learnerName={state.settings.userName || 'حسام'}
          />
        ) : null}

        {activeTab === 'ai' ? (
          <AiTutorChat
            state={state}
            activeLessonContext={aiLessonContext}
            focusAiInfoToken={focusAiInfoToken}
            onClearLessonContext={() => setAiLessonContext(null)}
            onAppendChatMessages={handleAppendChatMessages}
            onClearChatHistory={handleClearChatHistory}
            onUpdateAiSettings={handleUpdateAiSettings}
            onUpdateAudioSettings={handleUpdateAudioSettings}
            onThinkAndModifyPlan={handleThinkAndModifyPlan}
            onClose={() => handleChangeTab(subViewReturnTab)}
            activeLesson={currentUnlockedLesson}
            lessonGate={state.lessonGates?.[currentUnlockedLesson.id]}
            socraticMode={state.settings.aiTutor?.defaultMode === 'lesson_quiz'}
            onSocraticEvaluated={handleLiveVoiceSocraticComplete}
            onOpenLiveVoiceCall={(opts) =>
              handleOpenLiveVoiceCall({
                lesson: currentUnlockedLesson,
                mode: opts?.mode,
                roleplayScenarioTitleEn: opts?.roleplayScenarioTitleEn,
              })
            }
            onAddFsrsCard={handleAddFsrsCard}
            onRecordMemoryError={handleRecordMemoryError}
          />
        ) : null}

        {activeTab === 'profile' ? (
          <ProfilePage
            state={state}
            initialSettingsSection={setupSection}
            initialSubView={profileSubView}
            onOpenLessonPage={handleOpenLessonPage}
            onOpenQuiz={handleOpenQuizTask}
            onOpenLibrary={() => openSubView('studio', 'profile')}
            onToggleBookRead={handleToggleBookRead}
            onApplySettings={handleApplySettings}
            onUpdateAudioSettings={handleUpdateAudioSettings}
            onToggleStrictStepLock={handleToggleStrictStepLock}
            onUpdatePlaylistLimit={handleUpdatePlaylistLimit}
            onUpdateVideoTimeLimit={handleUpdateVideoTimeLimit}
            onAddCustomResource={(res, options) =>
              handleAddCustomResource(res, options ?? { scheduleImmediately: true })
            }
            onRemoveCustomResource={handleRemoveCustomResource}
            onImportBackup={handleImportBackup}
            onResetAll={handleResetAll}
            cloudUser={cloudUser}
            cloudSyncStatus={cloudSyncStatus}
            cloudLastSyncedAt={cloudLastSyncedAt}
            cloudConfigVersion={cloudConfigVersion}
            onCloudConfigUpdated={handleCloudConfigUpdated}
            onCloudSignIn={handleCloudSignIn}
            onCloudSignUp={handleCloudSignUp}
            onCloudStartInstantSync={handleCloudStartInstantSync}
            onCloudLinkEmail={handleCloudLinkEmail}
            onCloudSignOut={handleCloudSignOut}
            onCloudPushNow={handleCloudPushNow}
            onCloudPullNow={handleCloudPullNow}
            onRateFsrsCard={handleRateFsrsCard}
            onStartCheckpointQuiz={(checkpointId) =>
              handleOpenCheckpointQuiz(checkpointId, 'profile')
            }
            onStartCapstoneExam={(examId) =>
              handleOpenCapstoneExam(examId, 'profile')
            }
            onOpenRoleplay={() => {
              handleUpdateAiSettings({ defaultMode: 'roleplay' });
              openSubView('ai', 'profile');
            }}
            onOpenWorkHub={() => openSubView('work', 'profile')}
            onOpenLessonsDirectory={() => openSubView('lessons', 'profile')}
            onOpenTimeline={() => openSubView('timeline', 'profile')}
            onOpenLiveVoice={() =>
              handleOpenLiveVoiceCall({
                lesson: currentUnlockedLesson,
                mode: 'daily_chat',
              })
            }
            onTriggerStreakFreeze={handleTriggerStreakFreeze}
            onSaveQuizProgress={handleSaveQuizProgress}
            onSaveCheckpointProgress={handleRecordCheckpoint}
            onSaveCapstoneProgress={handleRecordCapstone}
            onUpdateAiSettings={handleUpdateAiSettings}
            onToggleMoaLite={handleToggleMoaLite}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSubmitPlacementAnswers={handleSubmitPlacementAnswers}
            onReorderPlanByProgress={handleReorderPlanByProgress}
          />
        ) : null}
        </>
        )}
        </div>
      </main>

      <AppVersionFooter />

      {liveVoiceState.isOpen ? (
        <LiveVoiceCallModal
          isOpen={liveVoiceState.isOpen}
          state={state}
          lesson={liveVoiceState.lesson ?? currentUnlockedLesson}
          lessonContext={liveVoiceState.lessonContext ?? aiLessonContext}
          mode={
            liveVoiceState.mode ??
            state.settings.aiTutor?.defaultMode ??
            'daily_chat'
          }
          roleplayScenarioTitleEn={liveVoiceState.roleplayScenarioTitleEn}
          onAppendChatMessages={handleAppendChatMessages}
          onUpdateAudioSettings={handleUpdateAudioSettings}
          onSocraticComplete={handleLiveVoiceSocraticComplete}
          onCallSummaryMetrics={handleVoiceCallSummaryMetrics}
          onClose={() => setLiveVoiceState({ isOpen: false })}
        />
      ) : null}

      <BeeTeacher3DAvatar
        state={state}
        role="student"
        onUpdateState={handleBeeUpdateState}
        onOpenTodayLesson={handleBeeOpenTodayLesson}
        onExecuteSiteCommand={handleExecuteNahoolSiteCommand}
        onSaveFsrsCard={(cardInput) =>
          handleAddFsrsCard({
            id: `fsrs-nahool-${cardInput.lessonId}-${
              cardInput.frontEn
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '')
                .slice(0, 32) || String(Date.now())
            }`,
            kind: 'chunk',
            ...cardInput,
          })
        }
      />

      <SpeakingVoiceBar />
    </div>
  );
}

export default App;
