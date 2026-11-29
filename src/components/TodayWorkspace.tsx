import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Download,
  ExternalLink,
  FileText,
  Film,
  GraduationCap,
  Headphones,
  Link2,
  Loader2,
  Lock,
  MessageSquare,
  Mic,
  PhoneCall,
  Play,
  RefreshCw,
  Send,
  Sparkles,
  UserCheck,
  Volume2,
} from 'lucide-react';
import type {
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiLessonVerification,
  AiSourceAndLessonRecommendation,
  AppState,
  AudioSettings,
  CefrLevel,
  ChallengeResponseType,
  DailyMicroChallenge,
  DailyMood,
  InteractiveLesson,
  LearnerMemoryProfile,
  LearnerProgressReport,
  LessonStageGateState,
  PlacementDiagnosticResult,
  StreakFreezeState,
  StudyTask,
  TeacherAttachedResource,
  TeacherDirective,
  TeacherStudentChatMessage,
  VideoResource,
} from '@/types/coach';
import {
  CURRICULUM_RESOURCES,
  ENGLISH_LEVEL_METADATA,
  LEARNING_GOAL_METADATA,
  getLessonVideoBundle,
  getResourceById,
} from '@/data/curriculum';
import {
  CURATED_EXTERNAL_CHANNELS,
  DAILY_MICRO_CHALLENGES,
  getFreeBookById,
  getLessonTeacherPrescription,
} from '@/data/learningLibrary';
import {
  INTERACTIVE_LESSONS,
  getLessonById,
  getLessonByOrderIndex,
  getLessonForDay,
} from '@/data/lessons';
import {
  buildLocalAiSourceAndLessonRecommendation,
  rankSourcesAndPickNextLessonWithAi,
} from '@/utils/aiTutor';
import {
  addTeacherChatMessage,
  analyzeProgressAndEvolvePlan,
  evaluatePlacementAndReorderPlan,
  formatArabicDate,
  getArabicDayName,
  getDaySummaries,
  getFluencyRoadmapProgress,
  getLearnerProgressReport,
  getScheduleMetrics,
  reorderPlanByLiveProgress,
} from '@/utils/scheduler';
import {
  evaluateSpokenTranscript,
  extractEnglishForSpeech,
  getSpeechRecognitionCtor,
  playFeedbackTone,
  speakEnglish,
  type SpeechRecognitionCtor,
} from '@/utils/audio';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startAiObserverGuidedTour,
} from '@/utils/guidedTour';
import { SmartPlacementWizard } from '@/components/SetupModal';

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
  /** v2 optional enhancements */
  learnerMemory?: LearnerMemoryProfile;
  fsrsDueCount?: number;
  dailyMood?: DailyMood;
  streakDays?: number;
  streakFreeze?: StreakFreezeState;
  lessonGates?: Record<string, LessonStageGateState>;
  onChangeDailyMood?: (mood: DailyMood) => void;
  onOpenLiveVoice?: () => void;
  onOpenRoleplay?: () => void;
  onOpenFsrsReview?: () => void;
  onOpenFreeBooks?: () => void;
  onOpenStudioResource?: (
    resourceId: string,
    opts?: { episodeIndex?: number; segmentId?: string },
  ) => void;
  aiSourceRecommendation?: AiSourceAndLessonRecommendation;
  aiSourceFocusNote?: string;
  onChangeAiSourceFocusNote?: (note: string) => void;
  isRankingSources?: boolean;
  onRankSourcesWithAi?: (focusNoteAr?: string) => Promise<AiSourceAndLessonRecommendation>;
  onEvolvePlanFromActivity?: () => { summaryAr: string; nextLevel?: string };
  onCompleteMicroChallenge?: (
    challengeId: string,
    scorePct: number,
    xpReward: number,
    titleAr: string,
  ) => void;
  onOpenInteractiveChallenges?: () => void;
  onSubmitPlacementAnswers?: (
    answers: Record<string, number | 'unknown'>,
  ) => PlacementDiagnosticResult;
  onReorderPlanByProgress?: () => string;
  onAcknowledgeTeacherDirective?: (directiveId: string) => void;
  onRebalancePlanMicroCadence?: () => string | void;
  onSendTeacherChatMessage?: (text: string) => void;
  focusTeacherHubToken?: number;
}

const CEFR_RANK: Record<CefrLevel, number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
};

const CEFR_BADGE_STYLES: Record<CefrLevel, string> = {
  A0: 'bg-warning-tint text-warning-hover border-warning-border',
  A1: 'bg-primary-tint text-primary border-primary-border',
  A2: 'bg-slate-tint text-slate-accent border-border-strong',
  B1: 'bg-success-tint text-success border-success-border',
  B2: 'bg-primary-tint text-primary border-primary-border',
  C1: 'bg-success text-white border-success',
};

const CHALLENGE_TYPE_BADGES: Record<
  ChallengeResponseType,
  { labelAr: string; badgeClass: string }
> = {
  mcq: {
    labelAr: 'اختيار من متعدد',
    badgeClass: 'bg-surface-muted text-ink-muted border-border-hairline',
  },
  written: {
    labelAr: 'كتابي',
    badgeClass: 'bg-primary-tint text-primary border-primary-border',
  },
  oral: {
    labelAr: 'شفوي بالمايكروفون',
    badgeClass: 'bg-warning-tint text-warning-hover border-warning-border',
  },
  bilingual_bridge: {
    labelAr: 'دمج عربي-إنجليزي',
    badgeClass: 'bg-success-tint text-success border-success-border',
  },
};

function resolveChallengeType(ch: DailyMicroChallenge): ChallengeResponseType {
  if (ch.responseType) return ch.responseType;
  if (ch.bilingualBridgeArEn) return 'bilingual_bridge';
  return 'mcq';
}

function normalizeChallengeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:'"()[\]{}\-—–/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isWrittenAnswerMatch(
  input: string,
  ch: DailyMicroChallenge,
): boolean {
  const normInput = normalizeChallengeAnswer(input);
  if (!normInput) return false;
  const candidates =
    ch.acceptedAnswers && ch.acceptedAnswers.length > 0
      ? ch.acceptedAnswers
      : [ch.sampleAnswerEn, ch.options[ch.correctIndex]].filter(
          (v): v is string => Boolean(v && v.trim()),
        );
  return candidates.some((acc) => {
    const normAcc = normalizeChallengeAnswer(acc);
    return Boolean(normAcc && normInput === normAcc);
  });
}

function resolveOralTargetSpeech(ch: DailyMicroChallenge): string {
  if (ch.targetSpeechEn?.trim()) return ch.targetSpeechEn.trim();
  if (ch.sampleAnswerEn?.trim()) return ch.sampleAnswerEn.trim();
  const opt = ch.options[ch.correctIndex];
  if (opt?.trim()) return opt.trim();
  return extractEnglishForSpeech(ch.promptEn) || ch.promptEn;
}

const CEFR_SHORT_LABELS: Record<CefrLevel, string> = {
  A0: 'من الصفر',
  A1: 'مبتدئ أساسي',
  A2: 'تواصل يومي',
  B1: 'طلاقة متوسطة',
  B2: 'محادثات أجانب متقدمة',
  C1: 'طلاقة كاملة كالأجانب',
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
  onOpenLessonsDirectory,
  onOpenTimeline,
  onToggleTaskStatus,
  onDelayTask,
  learnerMemory,
  dailyMood,
  lessonGates,
  onOpenLiveVoice,
  onOpenStudioResource,
  aiSourceRecommendation,
  aiSourceFocusNote,
  onChangeAiSourceFocusNote,
  isRankingSources = false,
  onRankSourcesWithAi,
  onEvolvePlanFromActivity,
  onCompleteMicroChallenge,
  onOpenInteractiveChallenges,
  onSubmitPlacementAnswers,
  onReorderPlanByProgress,
  onAcknowledgeTeacherDirective,
  onRebalancePlanMicroCadence,
  onSendTeacherChatMessage,
  focusTeacherHubToken = 0,
}: TodayWorkspaceProps) {
  const effectiveMemory = learnerMemory ?? state.learnerMemory;
  const userName = effectiveMemory?.learnerName || state.settings.userName || 'حسام';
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
  const [localSourceFocusNote, setLocalSourceFocusNote] = useState('');
  const [localAiSourceRec, setLocalAiSourceRec] =
    useState<AiSourceAndLessonRecommendation | null>(null);
  const [localSourceRankingBusy, setLocalSourceRankingBusy] = useState(false);
  const [showPlacementWizard, setShowPlacementWizard] = useState(false);
  const [showExtraWorkspaceTools, setShowExtraWorkspaceTools] = useState(false);
  const [secondaryTab, setSecondaryTab] = useState<
    'ai_observer' | 'tasks' | 'sources' | 'fluency' | 'teacher_hub' | null
  >(null);
  const [starterChallengeIdx, setStarterChallengeIdx] = useState(0);
  const [reorderFeedbackAr, setReorderFeedbackAr] = useState<string | null>(null);
  const [microCadenceFeedbackAr, setMicroCadenceFeedbackAr] = useState<string | null>(null);
  const [teacherChatInput, setTeacherChatInput] = useState('');
  const [localFallbackChatMessages, setLocalFallbackChatMessages] = useState<
    TeacherStudentChatMessage[]
  >([]);
  const teacherHubSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!focusTeacherHubToken) return;
    setShowExtraWorkspaceTools(true);
    setSecondaryTab('teacher_hub');
    const timer = window.setTimeout(() => {
      teacherHubSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [focusTeacherHubToken]);

  useEffect(() => {
    if (secondaryTab !== 'ai_observer' || hasSeenGuidedTour('ai_observer')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenGuidedTour('ai_observer') && !isGuidedTourActive()) {
        startAiObserverGuidedTour();
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [secondaryTab]);

  const activeMood: DailyMood =
    dailyMood ?? state.dailyMood ?? state.settings.dailyMood ?? 'steady';

  const effectiveState = useMemo<AppState>(
    () => ({
      ...state,
      aiVerifiedLessons: aiVerifiedLessons ?? state.aiVerifiedLessons ?? {},
      strictStepLock: strictStepLock ?? state.strictStepLock ?? true,
    }),
    [state, aiVerifiedLessons, strictStepLock],
  );

  const sourceFocusNote = aiSourceFocusNote ?? localSourceFocusNote;
  const setSourceFocusNote = (val: string) => {
    if (onChangeAiSourceFocusNote) {
      onChangeAiSourceFocusNote(val);
    } else {
      setLocalSourceFocusNote(val);
    }
  };

  const allResourcesForRanker = useMemo(
    () => [...CURRICULUM_RESOURCES, ...(effectiveState.customResources ?? [])],
    [effectiveState.customResources],
  );
  const fallbackSourceRec = useMemo(
    () =>
      buildLocalAiSourceAndLessonRecommendation(
        effectiveState,
        sourceFocusNote.trim() || undefined,
        allResourcesForRanker,
        CURATED_EXTERNAL_CHANNELS,
      ),
    [effectiveState, sourceFocusNote, allResourcesForRanker],
  );
  const effectiveSourceRec =
    aiSourceRecommendation ?? localAiSourceRec ?? fallbackSourceRec;
  const sourceRankingBusy = isRankingSources || localSourceRankingBusy;

  const activePlanGoalShort =
    LEARNING_GOAL_METADATA[effectiveState.settings.learningGoal]?.shortAr ??
    effectiveState.settings.learningGoal;
  const activePlanLevelLabel =
    ENGLISH_LEVEL_METADATA[effectiveState.settings.currentLevel]?.labelAr ??
    effectiveState.settings.currentLevel;

  const aiRecommendedLesson =
    getLessonById(effectiveSourceRec.nextLesson.lessonId) ?? INTERACTIVE_LESSONS[0];
  const aiRecommendedVideo = getResourceById(
    effectiveSourceRec.topVideoResourceId,
    effectiveState.customResources,
  );
  const aiTopVideoRank = effectiveSourceRec.rankedVideoSources.find(
    (v) => v.resourceId === effectiveSourceRec.topVideoResourceId,
  );
  const aiRecommendedChannel = CURATED_EXTERNAL_CHANNELS.find(
    (ch) => ch.id === effectiveSourceRec.topExternalChannelId,
  );
  const aiTopChannelRank = effectiveSourceRec.rankedExternalChannels.find(
    (ch) => ch.channelId === effectiveSourceRec.topExternalChannelId,
  );

  const handleTriggerSourceRanking = async () => {
    if (sourceRankingBusy) return;
    const note = sourceFocusNote.trim() || undefined;
    if (onRankSourcesWithAi) {
      await onRankSourcesWithAi(sourceFocusNote);
      playFeedbackTone('success', audio.soundEffects);
      return;
    }
    setLocalSourceRankingBusy(true);
    try {
      const next = await rankSourcesAndPickNextLessonWithAi({
        state: effectiveState,
        userFocusNoteAr: note,
        resources: allResourcesForRanker,
        externalChannels: CURATED_EXTERNAL_CHANNELS,
      });
      setLocalAiSourceRec(next);
      playFeedbackTone('success', audio.soundEffects);
    } finally {
      setLocalSourceRankingBusy(false);
    }
  };

  const report = useMemo(
    () => progressReport ?? getLearnerProgressReport(effectiveState),
    [progressReport, effectiveState],
  );
  const planEvolution = useMemo(
    () => analyzeProgressAndEvolvePlan(effectiveState),
    [effectiveState],
  );
  const [evolveFeedbackAr, setEvolveFeedbackAr] = useState<string | null>(null);
  const [challengePick, setChallengePick] = useState<number | null>(null);
  const [challengeChecked, setChallengeChecked] = useState(false);
  const [challengeWrittenInput, setChallengeWrittenInput] = useState('');
  const [challengeWrittenPassed, setChallengeWrittenPassed] = useState(false);
  const [challengeShowHelpOptions, setChallengeShowHelpOptions] = useState(false);
  const [challengeOralTranscript, setChallengeOralTranscript] = useState('');
  const [challengeOralResult, setChallengeOralResult] = useState<{
    accuracyPct: number;
    passed: boolean;
    feedbackAr: string;
    usedManualConfirm?: boolean;
  } | null>(null);
  const [isChallengeListening, setIsChallengeListening] = useState(false);
  const [challengeSpeechNoticeAr, setChallengeSpeechNoticeAr] = useState<string | null>(null);
  const challengeRecognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  const stopChallengeRecognition = () => {
    try {
      challengeRecognitionRef.current?.stop();
    } catch {
      // ignore stop timing errors
    }
    challengeRecognitionRef.current = null;
    setIsChallengeListening(false);
  };

  useEffect(() => {
    return () => {
      try {
        challengeRecognitionRef.current?.stop();
      } catch {
        // ignore cleanup errors
      }
      challengeRecognitionRef.current = null;
    };
  }, []);

  const orderedStarterChallenges = useMemo(() => {
    const learnerRank = CEFR_RANK[report.currentCefrLevel] ?? 0;
    return [...DAILY_MICRO_CHALLENGES].sort((a, b) => {
      const rankA = CEFR_RANK[a.cefrLevel] ?? 0;
      const rankB = CEFR_RANK[b.cefrLevel] ?? 0;
      const distA = rankA > learnerRank ? 10 + (rankA - learnerRank) : learnerRank - rankA;
      const distB = rankB > learnerRank ? 10 + (rankB - learnerRank) : learnerRank - rankB;
      if (distA !== distB) return distA - distB;
      const goalA = a.learningGoals.includes(effectiveState.settings.learningGoal) ? 0 : 1;
      const goalB = b.learningGoals.includes(effectiveState.settings.learningGoal) ? 0 : 1;
      if (goalA !== goalB) return goalA - goalB;
      if (a.id === planEvolution.recommendedChallengeId) return -1;
      if (b.id === planEvolution.recommendedChallengeId) return 1;
      return 0;
    });
  }, [
    report.currentCefrLevel,
    effectiveState.settings.learningGoal,
    planEvolution.recommendedChallengeId,
  ]);
  const safeStarterIdx = Math.max(
    0,
    Math.min(starterChallengeIdx, Math.max(0, orderedStarterChallenges.length - 1)),
  );
  const recommendedChallenge =
    orderedStarterChallenges[safeStarterIdx] ?? DAILY_MICRO_CHALLENGES[0];

  useEffect(() => {
    stopChallengeRecognition();
    setChallengePick(null);
    setChallengeChecked(false);
    setChallengeWrittenInput('');
    setChallengeWrittenPassed(false);
    setChallengeShowHelpOptions(false);
    setChallengeOralTranscript('');
    setChallengeOralResult(null);
    setChallengeSpeechNoticeAr(null);
  }, [recommendedChallenge?.id]);
  const completedChallengeIds = useMemo(
    () => new Set(effectiveState.studyTelemetry?.completedChallengeIds ?? []),
    [effectiveState.studyTelemetry?.completedChallengeIds],
  );
  const fluencyRoadmap = useMemo(
    () => getFluencyRoadmapProgress(effectiveState),
    [effectiveState],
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
  const { activeUnlockedLesson, isCustomSwappedLesson } = useMemo(() => {
    const recentEvents = effectiveState.studyTelemetry?.recentEvents ?? [];
    const latestSwapped = recentEvents.find(
      (ev) => ev.kind === 'lesson_swapped' && ev.lessonId,
    );
    if (latestSwapped?.lessonId) {
      const matched = getLessonById(latestSwapped.lessonId);
      if (matched) {
        const swapTask = effectiveState.tasks.find(
          (t) => t.id === `task-lesson-swap-${matched.id}`,
        );
        if (!swapTask || swapTask.status !== 'completed') {
          return { activeUnlockedLesson: matched, isCustomSwappedLesson: true };
        }
      }
    }

    const taggedTask = effectiveState.tasks.find(
      (t) =>
        t.status !== 'completed' &&
        (t.id.startsWith('task-lesson-swap-') || t.id.startsWith('task-ai-teacher-')) &&
        t.notesAr,
    );
    if (taggedTask?.notesAr) {
      const idMatch = taggedTask.notesAr.match(/lesson-[a-z0-9-]+/i);
      if (idMatch) {
        const found = getLessonById(idMatch[0]);
        if (found) {
          return {
            activeUnlockedLesson: found,
            isCustomSwappedLesson: taggedTask.id.startsWith('task-lesson-swap-'),
          };
        }
      }
    }

    const fallbackLesson =
      getLessonByOrderIndex(report.unlockedStepNumber) ??
      getLessonForDay(activeDayNumber) ??
      INTERACTIVE_LESSONS[0];
    return {
      activeUnlockedLesson: fallbackLesson,
      isCustomSwappedLesson: false,
    };
  }, [
    effectiveState.studyTelemetry?.recentEvents,
    effectiveState.tasks,
    report.unlockedStepNumber,
    activeDayNumber,
  ]);

  const prescription = useMemo(
    () => getLessonTeacherPrescription(activeUnlockedLesson),
    [activeUnlockedLesson],
  );
  const prescribedVideo = getResourceById(
    prescription.primaryVideoResourceId,
    state.customResources,
  );
  const prescribedBook = getFreeBookById(prescription.primaryBookId);
  const videoBundle = useMemo(
    () => getLessonVideoBundle(activeUnlockedLesson.id),
    [activeUnlockedLesson.id],
  );

  const todayTasks = activeDay?.tasks ?? [];

  const activeGate =
    lessonGates?.[activeUnlockedLesson.id] ??
    state.lessonGates?.[activeUnlockedLesson.id];
  const activeDraft = state.lessonDrafts?.[activeUnlockedLesson.id];
  const isStrictLock = effectiveState.strictStepLock !== false;
  const isLessonPassed = Boolean(
    effectiveState.aiVerifiedLessons?.[activeUnlockedLesson.id]?.passed ||
      state.completedLessonIds?.includes(activeUnlockedLesson.id) ||
      activeGate?.quizPassed,
  );

  const stage1Done =
    isLessonPassed ||
    (activeGate
      ? activeGate.videoCheckpointsPassed.length > 0 || activeGate.videoWatchedPct >= 80
      : Boolean(activeDraft?.videoTakeawaysConfirmed));
  const stage2Done =
    isLessonPassed ||
    Boolean(
      activeGate?.workbookStudied ||
        (activeDraft?.tapSolved && activeDraft?.audioMatchSolved),
    );
  const stage3Done =
    isLessonPassed ||
    Boolean(
      activeGate?.discussionPassed ||
        (activeDraft &&
          activeDraft.practicedPhraseIndices.length > 0 &&
          activeDraft.dictationSolved),
    );
  const stage4Done = isLessonPassed || Boolean(activeGate?.quizPassed);

  const isListenOnlyLesson = Boolean(activeUnlockedLesson.isListenOnlyStage3);

  const lessonStages = useMemo(() => {
    const doneFlags = [stage1Done, stage2Done, stage3Done, stage4Done] as const;
    const firstPendingIdx = doneFlags.findIndex((d) => !d);
    const activeIdx = firstPendingIdx === -1 ? 3 : firstPendingIdx;

    const statusFor = (idx: 0 | 1 | 2 | 3): 'done' | 'active' | 'locked' => {
      if (doneFlags[idx]) return 'done';
      if (!isStrictLock || idx === activeIdx || idx === 0) return 'active';
      return idx <= activeIdx ? 'active' : 'locked';
    };

    return [
      {
        id: 'video_bundle' as const,
        step: 1 as const,
        order: 1,
        titleAr: '١. حزمة الفيديوهات التفاعلية',
        subtitleAr: `${Math.max(1, videoBundle.length)} فيديوهات (شرح عربي + حوار أصلي) مع فحص الفهم`,
        estMinutes: activeMood === 'tired' ? 6 : 10,
        status: statusFor(0),
        Icon: Film,
      },
      {
        id: 'study_workbook_pdf' as const,
        step: 2 as const,
        order: 2,
        titleAr: '٢. ملف الدراسة والـ PDF',
        subtitleAr: 'ورقة عمل PDF قابلة للتحميل + تراكيب ملونة + حفظ FSRS',
        estMinutes: activeMood === 'tired' ? 7 : 12,
        status: statusFor(1),
        Icon: FileText,
      },
      {
        id: 'discussion_live_voice' as const,
        step: 3 as const,
        order: 3,
        titleAr: isListenOnlyLesson
          ? '٣. استمع وكرّر بهدوء (بدون ضغط محادثة)'
          : '٣. مناقشة ومكالمة حية مع المعلم',
        subtitleAr: isListenOnlyLesson
          ? 'اسمع المعلم ينطق الكلمات واضغط سمعتها — بدون ضغط التحدث'
          : 'حوار سقراطي أو مكالمة صوتية حية فورية بدون قلق',
        estMinutes: activeMood === 'energized' ? 12 : 8,
        status: statusFor(2),
        Icon: isListenOnlyLesson ? Headphones : PhoneCall,
      },
      {
        id: 'lesson_evaluation' as const,
        step: 4 as const,
        order: 4,
        titleAr: '٤. تقييم الدرس',
        subtitleAr: 'اختبار عملي قصير يوثّق الإتقان ويفتح الخطوة التالية',
        estMinutes: 6,
        status: statusFor(3),
        Icon: GraduationCap,
      },
    ];
  }, [
    stage1Done,
    stage2Done,
    stage3Done,
    stage4Done,
    isStrictLock,
    videoBundle.length,
    activeMood,
    isListenOnlyLesson,
  ]);

  const completedStagesCount = lessonStages.filter((s) => s.status === 'done').length;
  const nextActiveStage =
    lessonStages.find((s) => s.status === 'active') ?? lessonStages[0];
  const totalSessionMinutes = lessonStages.reduce((sum, s) => sum + s.estMinutes, 0);

  const topRecurringError = effectiveMemory?.recurringErrors?.[0];

  const activeTeacherDirectives = useMemo<TeacherDirective[]>(() => {
    const list = (state.teacherDirectives ?? []).filter((d) => d.status === 'active');
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [state.teacherDirectives]);

  const handleTriggerMicroCadence = () => {
    const res = onRebalancePlanMicroCadence?.();
    setMicroCadenceFeedbackAr(
      typeof res === 'string' && res.trim()
        ? res
        : 'تم تحسين وتوازن خطتك اليومية في جلسات مركّزة قصيرة (20–30 دقيقة) مع تدفق متوازن.',
    );
    playFeedbackTone('success', audio.soundEffects);
  };

  const handleStartDirectiveTask = (directive: TeacherDirective) => {
    const targetLesson = directive.priorityLessonId
      ? getLessonById(directive.priorityLessonId)
      : undefined;
    if (targetLesson) {
      onOpenLessonModal(targetLesson, 1);
      return;
    }
    const targetResource = directive.priorityLessonId
      ? getResourceById(directive.priorityLessonId, state.customResources)
      : undefined;
    if (targetResource && onOpenStudioResource) {
      onOpenStudioResource(targetResource.id);
      return;
    }
    onOpenLessonModal(activeUnlockedLesson, nextActiveStage.step);
  };

  return (
    <div className="space-y-6">
      {/* 0. Active Teacher Directives Card */}
      {activeTeacherDirectives.length > 0 ? (
        <section
          aria-label="توجيه وتكليف جديد من معلمك المشرف"
          className="space-y-3"
        >
          {activeTeacherDirectives.map((directive) => {
            const priorityLesson = directive.priorityLessonId
              ? getLessonById(directive.priorityLessonId)
              : undefined;
            const priorityResource =
              !priorityLesson && directive.priorityLessonId
                ? getResourceById(directive.priorityLessonId, state.customResources)
                : undefined;

            return (
              <div
                key={directive.id}
                className="studio-card p-4 sm:p-5 border-primary-border bg-primary-tint/35 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="studio-badge bg-primary text-primary-foreground border-primary">
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>توجيه وتكليف جديد من معلمك المشرف</span>
                    </span>
                    <span className="studio-badge bg-surface text-ink border-border-hairline font-bold">
                      المعلم: {directive.teacherName || 'المعلم المشرف'}
                    </span>
                    {priorityLesson ? (
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                        الأولوية: {priorityLesson.titleAr}
                      </span>
                    ) : priorityResource ? (
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                        المصدر المقترح: {priorityResource.titleAr}
                      </span>
                    ) : null}
                    {directive.focusSkillAr ? (
                      <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border">
                        المهارة: {directive.focusSkillAr}
                      </span>
                    ) : null}
                    {directive.recommendedLevel ? (
                      <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums">
                        المستوى: <bdi dir="ltr">{directive.recommendedLevel}</bdi>
                      </span>
                    ) : null}
                  </div>
                </div>

                <p className="text-sm sm:text-base font-bold text-ink leading-relaxed">
                  {directive.messageAr}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleStartDirectiveTask(directive)}
                    className="studio-btn studio-btn-primary min-h-[42px] py-2 px-4 text-xs sm:text-sm"
                  >
                    <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>ابدأ التكليف المقترح الآن</span>
                  </button>
                  {onAcknowledgeTeacherDirective ? (
                    <button
                      type="button"
                      onClick={() => onAcknowledgeTeacherDirective(directive.id)}
                      className="studio-btn min-h-[42px] py-2 px-4 text-xs sm:text-sm bg-surface"
                    >
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
                      <span>تم الاطلاع</span>
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </section>
      ) : null}

      {/* 1. Calm 1-on-1 Hero Card — Minimal Buttons, Zero Emojis, Clear Next Action */}
      <section
        data-tour="today-hero-card"
        className="studio-card p-5 sm:p-6 bg-surface"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`studio-badge tabular-nums ${CEFR_BADGE_STYLES[activeUnlockedLesson.cefrLevel]}`}
              >
                <bdi dir="ltr">{activeUnlockedLesson.cefrLevel}</bdi> · {CEFR_SHORT_LABELS[activeUnlockedLesson.cefrLevel]}
              </span>
              <span className="font-bold text-primary tabular-nums">
                درسك الآن: خطوة <bdi dir="ltr">{activeUnlockedLesson.orderIndex} / 12</bdi>
              </span>
              {isCustomSwappedLesson ? (
                <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                  مختار حسب رغبتك اليوم
                </span>
              ) : null}
              {activeDay ? (
                <span className="text-ink-muted tabular-nums">
                  · {getArabicDayName(activeDay.date)} <bdi dir="ltr">{formatArabicDate(activeDay.date)}</bdi>
                </span>
              ) : null}
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-ink leading-snug">
              أهلاً {userName} — خطوتك الآن: التأسيس خطوة بخطوة
            </h2>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              <strong className="text-ink">{activeUnlockedLesson.titleAr}</strong> —{' '}
              {activeUnlockedLesson.goalAr}
            </p>
            {state.placementResult ? (
              <p className="text-xs text-primary font-semibold">
                {state.placementResult.diagnosisSummaryAr}
              </p>
            ) : topRecurringError || effectiveMemory?.lastCoachNoteAr ? (
              <p className="text-xs text-primary font-semibold">
                {effectiveMemory?.lastCoachNoteAr ??
                  `تركيز اليوم: ${topRecurringError?.tag}`}
              </p>
            ) : null}
          </div>

          {/* Clear, Simple Primary Actions (Only 2 choices so learning feels effortless) */}
          <div className="flex flex-col items-stretch sm:items-end gap-2 shrink-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onOpenLessonModal(activeUnlockedLesson, nextActiveStage.step)
                }
                className="studio-btn studio-btn-primary min-h-[50px] px-7 py-3 text-sm sm:text-base shadow-sm font-extrabold"
              >
                <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>ابدأ الدرس الآن</span>
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  isListenOnlyLesson
                    ? onOpenLessonModal(activeUnlockedLesson, 3)
                    : onOpenLiveVoice
                      ? onOpenLiveVoice()
                      : onOpenAiWithContext(null)
                }
                className="studio-btn min-h-[50px] py-2.5 px-4 text-xs sm:text-sm border-primary-border bg-primary-tint text-primary font-bold"
              >
                {isListenOnlyLesson ? (
                  <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isListenOnlyLesson ? 'اسمع وكرّر بهدوء' : 'تحدّث الآن صوتياً'}
                </span>
              </button>
            </div>
            <p className="text-xs text-ink-muted text-start sm:text-end">
              الخطوة التالية: <strong className="text-ink">{nextActiveStage.titleAr}</strong>
            </p>
          </div>
        </div>
      </section>

      {showPlacementWizard ? (
        <SmartPlacementWizard
          state={effectiveState}
          onEvaluatePlacement={(answers) => {
            const res = onSubmitPlacementAnswers
              ? onSubmitPlacementAnswers(answers)
              : evaluatePlacementAndReorderPlan(effectiveState, answers).result;
            playFeedbackTone('success', audio.soundEffects);
            return res;
          }}
          onClose={() => setShowPlacementWizard(false)}
        />
      ) : null}

      {/* 2. Sequential 4-Stage Lesson Flow (Strict LessonGate Locks) */}
      <section
        data-tour="today-teacher-roadmap"
        aria-label="مراحل الحصة المتسلسلة"
        className="studio-card p-4 sm:p-5 space-y-4 border-primary-border bg-primary-tint/35"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-base sm:text-lg font-extrabold text-ink">
              رحلة درسك الحالي بالترتيب (<bdi dir="ltr">~{totalSessionMinutes}</bdi> د)
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              تُفتح كل مرحلة تلقائياً بعد إتمام المرحلة التي تسبقها لضمان فهم حقيقي قبل الاختبار.
            </p>
          </div>
          <span className="studio-badge bg-surface text-ink border-border-strong text-xs tabular-nums">
            أنجزت <bdi dir="ltr">{completedStagesCount} / 4</bdi> مراحل
          </span>
        </div>

        <AnimatedProgressBar
          valuePct={(completedStagesCount / 4) * 100}
          label="تقدمك في مراحل الدرس الحالي"
          heightClass="h-2.5"
        />

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {lessonStages.map((stage, idx) => {
            const isDone = stage.status === 'done';
            const isActive = stage.status === 'active';
            const isLocked = stage.status === 'locked';
            const StageIcon = stage.Icon;

            return (
              <li
                key={stage.id}
                style={{ '--stagger': idx } as CSSProperties}
                className="animate-card-enter"
              >
                <button
                  type="button"
                  disabled={isLocked}
                  title={isLocked ? 'أكمل المرحلة السابقة أولاً لفتح هذه المرحلة' : undefined}
                  onClick={() => onOpenLessonModal(activeUnlockedLesson, stage.step)}
                  className={`w-full h-full rounded-2xl p-4 text-start flex flex-col justify-between gap-3 transition-all ${
                    isLocked
                      ? 'studio-card-locked cursor-not-allowed'
                      : isDone
                        ? 'border border-success-border bg-success-tint cursor-pointer studio-card-lift'
                        : isActive
                          ? 'border border-primary bg-surface ring-1 ring-primary/30 shadow-sm cursor-pointer studio-card-lift'
                          : 'border border-border-hairline bg-surface-muted cursor-pointer'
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
                          'مُنجز'
                        ) : isActive ? (
                          'متاح الآن'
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

                    <div className="flex items-start gap-2">
                      <StageIcon
                        className={`h-4 w-4 shrink-0 mt-0.5 ${
                          isLocked ? 'text-ink-muted' : 'text-primary'
                        }`}
                        aria-hidden="true"
                      />
                      <h4 className="text-sm font-extrabold text-ink leading-snug">
                        {stage.titleAr}
                      </h4>
                    </div>

                    <p className="text-xs text-ink-muted leading-relaxed">
                      {stage.subtitleAr}
                    </p>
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
                        <span>{isDone ? 'مراجعة المرحلة' : 'ابدأ الآن'}</span>
                        <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {/* Minimal Accompanying Book + Syllabus Link */}
        <div
          data-tour="today-prescription-trio"
          className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline text-xs text-ink-muted"
        >
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>
              المقرر المرافق:{' '}
              <strong className="text-ink">
                {prescribedBook?.titleAr ?? prescription.readingTitleAr}
              </strong>
            </span>
          </span>

          {onOpenLessonsDirectory ? (
            <button
              type="button"
              onClick={onOpenLessonsDirectory}
              className="studio-btn min-h-[36px] py-1 px-3 text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>تصفح الدروس (12)</span>
            </button>
          ) : null}
        </div>

      </section>

      {/* Collapsible Simple-Mode Gate for Challenge, Placement, Teacher Chat & Schedule Tools */}
      <section
        data-tour="today-ai-brain"
        aria-label="خيارات إضافية وتدريب سريع"
        className="studio-card p-3.5 sm:p-4 bg-surface space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="space-y-0.5">
            <h3 className="text-xs sm:text-sm font-extrabold text-ink">
              خيارات إضافية ومتابعة المعلم (اختياري)
            </h3>
            <p className="text-[11px] text-ink-muted">
              تحدي سريع لمستواك، تحديد المستوى، شات المعلم، وضبط الجدول الذكي
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={showPlacementWizard}
              onClick={() => setShowPlacementWizard((prev) => !prev)}
              className="studio-btn min-h-[38px] py-1.5 px-3 text-xs"
            >
              <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>{showPlacementWizard ? 'إخفاء تحديد المستوى' : 'تحديد المستوى'}</span>
            </button>

            <button
              type="button"
              data-testid="today-toggle-extra-tools-btn"
              aria-expanded={showExtraWorkspaceTools}
              onClick={() => setShowExtraWorkspaceTools((prev) => !prev)}
              className="studio-btn min-h-[38px] py-1.5 px-3.5 text-xs font-bold border-primary-border bg-primary-tint/50 text-primary"
            >
              {showExtraWorkspaceTools ? (
                <>
                  <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>إخفاء الأدوات الإضافية</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>عرض التحدي وأدوات المعلم</span>
                </>
              )}
            </button>
          </div>
        </div>

        {showExtraWorkspaceTools ? (
          <div className="space-y-5 pt-3 border-t border-border-hairline animate-accordion-down">
      {/* 3. ONE Calm Starter Quick Challenge (CEFR-aligned first, 1 at a time) */}
      {(() => {
        const ch = recommendedChallenge;
        const chMode = resolveChallengeType(ch);
        const typeBadge = CHALLENGE_TYPE_BADGES[chMode];
        const oralTarget = resolveOralTargetSpeech(ch);

        const resetQuickChallengeLocal = () => {
          stopChallengeRecognition();
          setChallengePick(null);
          setChallengeChecked(false);
          setChallengeWrittenInput('');
          setChallengeWrittenPassed(false);
          setChallengeShowHelpOptions(false);
          setChallengeOralTranscript('');
          setChallengeOralResult(null);
          setChallengeSpeechNoticeAr(null);
        };

        const handleStartQuickOral = () => {
          if (isChallengeListening) {
            stopChallengeRecognition();
            return;
          }
          stopChallengeRecognition();
          const Ctor = getSpeechRecognitionCtor();
          if (!Ctor) {
            setChallengeSpeechNoticeAr(
              'التعرّف الصوتي غير متاح في هذا المتصفح — استمع للنطق ببطء ثم اضغط «نطقتها بوضوح (تأكيد)».',
            );
            return;
          }
          try {
            const rec = new Ctor();
            rec.lang = 'en-US';
            rec.interimResults = true;
            rec.maxAlternatives = 1;
            challengeRecognitionRef.current = rec;
            setIsChallengeListening(true);
            setChallengeSpeechNoticeAr('جاري الاستماع باللغة الإنجليزية... تحدث بهدوء ووضوح.');

            let latestTranscript = '';
            rec.onresult = (ev) => {
              const parts: string[] = [];
              for (let i = 0; i < ev.results.length; i += 1) {
                const item = ev.results[i]?.[0]?.transcript;
                if (item) parts.push(item);
              }
              const spoken = parts.join(' ').trim();
              if (!spoken) return;
              latestTranscript = spoken;
              setChallengeOralTranscript(spoken);
              const evalRes = evaluateSpokenTranscript(oralTarget, spoken);
              const passed = evalRes.accuracyPct >= 60;
              setChallengeOralResult({
                accuracyPct: evalRes.accuracyPct,
                passed,
                feedbackAr: evalRes.feedbackAr,
              });
              if (passed) {
                setChallengeChecked(true);
              }
            };

            rec.onerror = (ev) => {
              setIsChallengeListening(false);
              challengeRecognitionRef.current = null;
              setChallengeSpeechNoticeAr(
                ev.error === 'not-allowed'
                  ? 'المايكروفون غير مسموح في المتصفح — يمكنك الضغط على «نطقتها بوضوح (تأكيد)».'
                  : 'تعذر التقاط الصوت من المايكروفون — جرّب مرة أخرى أو اضغط «نطقتها بوضوح (تأكيد)».',
              );
            };

            rec.onend = () => {
              setIsChallengeListening(false);
              challengeRecognitionRef.current = null;
              if (latestTranscript) {
                const evalRes = evaluateSpokenTranscript(oralTarget, latestTranscript);
                const passed = evalRes.accuracyPct >= 60;
                playFeedbackTone(passed ? 'success' : 'error', audio.soundEffects);
                if (passed && onCompleteMicroChallenge) {
                  onCompleteMicroChallenge(
                    ch.id,
                    evalRes.accuracyPct,
                    ch.xpReward,
                    ch.titleAr,
                  );
                }
                setChallengeSpeechNoticeAr(evalRes.feedbackAr);
              }
            };

            rec.start();
          } catch {
            setIsChallengeListening(false);
            challengeRecognitionRef.current = null;
            setChallengeSpeechNoticeAr(
              'تعذر تشغيل المايكروفون الآن — يمكنك الاستماع ثم تأكيد النطق يدوياً.',
            );
          }
        };

        return (
          <section
            aria-label="التحدي التفاعلي اليومي السريع"
            className="studio-card p-4 sm:p-5 bg-surface space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border text-xs">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>التحدي السريع لمستواك</span>
                </span>
                <span
                  data-testid="today-challenge-type-badge"
                  className={`studio-badge text-[11px] ${typeBadge.badgeClass}`}
                >
                  {typeBadge.labelAr}
                </span>
                <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-[11px] tabular-nums">
                  التحدي {safeStarterIdx + 1} من {orderedStarterChallenges.length} ·{' '}
                  <bdi dir="ltr">{ch.cefrLevel}</bdi> · +{ch.xpReward} XP
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeStarterIdx === 0}
                  onClick={() => {
                    setStarterChallengeIdx((prev) => Math.max(0, prev - 1));
                    resetQuickChallengeLocal();
                  }}
                  aria-label="التحدي السابق"
                  className="studio-btn min-h-[34px] py-1 px-2.5 text-xs"
                >
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>السابق</span>
                </button>
                <button
                  type="button"
                  disabled={safeStarterIdx >= orderedStarterChallenges.length - 1}
                  onClick={() => {
                    setStarterChallengeIdx((prev) =>
                      Math.min(orderedStarterChallenges.length - 1, prev + 1),
                    );
                    resetQuickChallengeLocal();
                  }}
                  aria-label="التحدي التالي"
                  className="studio-btn min-h-[34px] py-1 px-2.5 text-xs"
                >
                  <span>التالي</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm sm:text-base font-extrabold text-ink leading-snug">
                {ch.titleAr}
              </h3>
              <p className="text-xs text-ink-muted">{ch.promptAr}</p>
              <p dir="ltr" className="text-xs sm:text-sm font-latin font-bold text-ink pt-0.5">
                {ch.promptEn}
              </p>

              {ch.bilingualBridgeArEn ? (
                <div
                  data-testid="today-bilingual-bridge-box"
                  className="rounded-xl border border-success-border/70 bg-success-tint/20 p-3 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-success">
                      بيئة الدمج التدريجي عربي-إنجليزي
                    </span>
                    {extractEnglishForSpeech(ch.bilingualBridgeArEn) ? (
                      <button
                        type="button"
                        onClick={() =>
                          speakEnglish(extractEnglishForSpeech(ch.bilingualBridgeArEn!), {
                            accent: audio.accent,
                            rate: 0.85,
                            preferredVoiceName: audio.preferredVoiceName,
                            preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
                          })
                        }
                        className="studio-btn min-h-[30px] py-0.5 px-2 text-[11px] bg-surface"
                      >
                        <Volume2 className="h-3 w-3 text-primary shrink-0" aria-hidden="true" />
                        <span>استمع للنطق</span>
                      </button>
                    ) : null}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-ink leading-relaxed">
                    {ch.bilingualBridgeArEn}
                  </p>
                </div>
              ) : null}
            </div>

            {chMode === 'written' ? (
              <div className="space-y-2.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!challengeWrittenInput.trim()) return;
                    const ok = isWrittenAnswerMatch(challengeWrittenInput, ch);
                    setChallengeChecked(true);
                    setChallengeWrittenPassed(ok);
                    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
                    if (ok && onCompleteMicroChallenge) {
                      onCompleteMicroChallenge(ch.id, 100, ch.xpReward, ch.titleAr);
                    }
                  }}
                  className="flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    dir="ltr"
                    value={challengeWrittenInput}
                    onChange={(e) => setChallengeWrittenInput(e.target.value)}
                    placeholder="Type your English answer..."
                    aria-label="اكتب إجابتك بالإنجليزية"
                    className="studio-input min-h-[42px] text-xs sm:text-sm font-latin flex-1"
                  />
                  <button
                    type="submit"
                    disabled={!challengeWrittenInput.trim()}
                    className="studio-btn studio-btn-primary min-h-[42px] py-1.5 px-4 text-xs shrink-0"
                  >
                    <span>تحقق من الكتابة</span>
                  </button>
                </form>

                {challengeChecked ? (
                  <div
                    role="status"
                    className={`rounded-lg border p-2.5 text-xs ${
                      challengeWrittenPassed
                        ? 'border-success-border bg-success-tint/30 text-success font-bold'
                        : 'border-danger-border bg-danger-tint/30 text-danger font-semibold'
                    }`}
                  >
                    {challengeWrittenPassed
                      ? `إجابة كتابية صحيحة! تم احتساب +${ch.xpReward} XP.`
                      : `حاول مرة أخرى مع الانتباه للإملاء. تلميح: ${ch.hintAr}`}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-expanded={challengeShowHelpOptions}
                    onClick={() => setChallengeShowHelpOptions((prev) => !prev)}
                    className="studio-btn min-h-[34px] py-1 px-3 text-[11px]"
                  >
                    <span>
                      {challengeShowHelpOptions ? 'إخفاء خيارات مساعدة' : 'إظهار خيارات مساعدة'}
                    </span>
                  </button>
                </div>

                {challengeShowHelpOptions ? (
                  <div dir="ltr" className="space-y-1.5 pt-1">
                    {ch.options.map((opt, idx) => {
                      const picked = challengePick === idx;
                      const isRight = idx === ch.correctIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setChallengePick(idx);
                            setChallengeChecked(true);
                            const ok = idx === ch.correctIndex;
                            setChallengeWrittenPassed(ok);
                            if (ok) setChallengeWrittenInput(opt);
                            playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
                            if (ok && onCompleteMicroChallenge) {
                              onCompleteMicroChallenge(ch.id, 100, ch.xpReward, ch.titleAr);
                            }
                          }}
                          className={`studio-card-interactive w-full p-2.5 text-start text-xs sm:text-sm font-latin font-semibold ${
                            challengeChecked && isRight
                              ? 'border-success bg-success-tint/40 text-success'
                              : challengeChecked && picked && !isRight
                                ? 'border-danger bg-danger-tint/40 text-danger'
                                : picked
                                  ? 'is-selected border-primary bg-primary-tint/30'
                                  : 'bg-surface-muted/40 text-ink'
                          }`}
                        >
                          <bdi dir="ltr">{opt}</bdi>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : chMode === 'oral' ? (
              <div className="space-y-2.5">
                <div
                  dir="ltr"
                  className="rounded-xl border border-primary-border/50 bg-primary-tint/15 px-3.5 py-2.5 text-xs sm:text-sm font-latin font-bold text-ink"
                >
                  {oralTarget}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(oralTarget, {
                        accent: audio.accent,
                        rate: 0.75,
                        preferredVoiceName: audio.preferredVoiceName,
                        preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
                      })
                    }
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs bg-surface"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>استمع للنطق ببطء (0.75x)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStartQuickOral}
                    className={`studio-btn min-h-[38px] py-1.5 px-3 text-xs ${
                      isChallengeListening ? 'studio-btn-warning' : 'studio-btn-primary'
                    }`}
                  >
                    <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {isChallengeListening ? 'إيقاف الاستماع' : 'اختبار شفوي — انطق الآن'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stopChallengeRecognition();
                      setChallengeChecked(true);
                      setChallengeOralResult({
                        accuracyPct: 100,
                        passed: true,
                        feedbackAr: 'تم تأكيد النطق بوضوح — ممتاز!',
                        usedManualConfirm: true,
                      });
                      playFeedbackTone('success', audio.soundEffects);
                      if (onCompleteMicroChallenge) {
                        onCompleteMicroChallenge(ch.id, 100, ch.xpReward, ch.titleAr);
                      }
                    }}
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs bg-surface border-success-border text-success"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>نطقتها بوضوح (تأكيد)</span>
                  </button>
                </div>

                {challengeSpeechNoticeAr ? (
                  <p role="status" className="text-xs text-ink-muted bg-surface-muted/50 rounded-lg p-2">
                    {challengeSpeechNoticeAr}
                  </p>
                ) : null}

                {challengeOralTranscript || challengeOralResult ? (
                  <div
                    role="status"
                    className={`rounded-lg border p-2.5 text-xs space-y-1 ${
                      challengeOralResult?.passed
                        ? 'border-success-border bg-success-tint/30 text-ink'
                        : 'border-warning-border bg-warning-tint/30 text-ink'
                    }`}
                  >
                    {challengeOralTranscript ? (
                      <p>
                        سمعتك تقول:{' '}
                        <bdi dir="ltr" className="font-latin font-bold">
                          {challengeOralTranscript}
                        </bdi>
                      </p>
                    ) : null}
                    {challengeOralResult ? (
                      <p className="font-semibold">
                        تطابق النطق: {challengeOralResult.accuracyPct}% — {challengeOralResult.feedbackAr}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            ) : (
              <div dir="ltr" className="space-y-1.5">
                {ch.options.map((opt, idx) => {
                  const picked = challengePick === idx;
                  const isRight = idx === ch.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setChallengePick(idx);
                        setChallengeChecked(true);
                        const ok = idx === ch.correctIndex;
                        playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
                        if (ok && onCompleteMicroChallenge) {
                          onCompleteMicroChallenge(
                            ch.id,
                            100,
                            ch.xpReward,
                            ch.titleAr,
                          );
                        }
                      }}
                      className={`studio-card-interactive w-full p-2.5 text-start text-xs sm:text-sm font-latin font-semibold ${
                        challengeChecked && isRight
                          ? 'border-success bg-success-tint/40 text-success'
                          : challengeChecked && picked && !isRight
                            ? 'border-danger bg-danger-tint/40 text-danger'
                            : picked
                              ? 'is-selected border-primary bg-primary-tint/30'
                              : 'bg-surface-muted/40 text-ink'
                      }`}
                    >
                      <bdi dir="ltr">{opt}</bdi>
                    </button>
                  );
                })}
              </div>
            )}

            {challengeChecked ? (
              <p className="text-xs text-ink-muted bg-surface-muted/50 rounded-lg p-2.5">
                {ch.explanationAr}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-border-hairline">
              <span className="text-[11px] text-ink-muted">
                منجز: {completedChallengeIds.size}/{DAILY_MICRO_CHALLENGES.length} تحديات
              </span>
              {onOpenInteractiveChallenges ? (
                <button
                  type="button"
                  onClick={onOpenInteractiveChallenges}
                  className="studio-btn min-h-[36px] py-1 px-3 text-xs bg-primary-tint border-primary-border text-primary"
                >
                  <span>كل التحديات والتمارين المدمجة</span>
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </section>
        );
      })()}

      {/* 4. Secondary Sections Organized Behind Crisp Toggle Tabs (Zero Wall of Boxes) */}
      <section
        ref={teacherHubSectionRef}
        aria-label="أدوات المتابعة الذكية والجدول والمصادر"
        className="studio-card p-3.5 sm:p-4 bg-surface space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-ink-muted">
            أدوات المتابعة والجدول (افتح القسم الذي تحتاجه فقط):
          </span>
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="أقسام المتابعة الإضافية">
            {(
              [
                {
                  id: 'teacher_hub' as const,
                  label:
                    (effectiveState.teacherChatMessages?.length ?? 0) +
                      (effectiveState.teacherResources?.length ?? 0) >
                    0
                      ? `شات المعلم والمصادر المضافة (${
                          (effectiveState.teacherChatMessages?.length ?? 0) +
                          (effectiveState.teacherResources?.length ?? 0)
                        })`
                      : 'شات المعلم والمصادر المضافة',
                  Icon: MessageSquare,
                },
                {
                  id: 'ai_observer' as const,
                  label: 'المراقب الذكي AI وتعديل الخطة',
                  Icon: Brain,
                },
                {
                  id: 'tasks' as const,
                  label: `مهام اليوم (${todayTasks.length})`,
                  Icon: Clock,
                },
                {
                  id: 'sources' as const,
                  label: `أفضل مصادر خطتك (${activePlanGoalShort})`,
                  Icon: Sparkles,
                },
                {
                  id: 'fluency' as const,
                  label: `سُلّم الطلاقة (${fluencyRoadmap.overallFluencyPct}%)`,
                  Icon: Film,
                },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = secondaryTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={id === 'teacher_hub' ? 'today-teacher-hub-tab' : undefined}
                  data-tour={
                    id === 'ai_observer' && !active ? 'today-ai-brain' : undefined
                  }
                  onClick={() => setSecondaryTab((prev) => (prev === id ? null : id))}
                  className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs ${
                    active ? 'studio-btn-primary' : ''
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                  {active ? (
                    <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel A: AI Observer + Smart Progress Reorder + AI Session Adjuster */}
        {secondaryTab === 'ai_observer' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-border-hairline">
            <section
              data-tour="today-ai-observer"
              aria-label="المراقب الذكي لنشاطك وتطوير الخطة"
              className="studio-card p-4 sm:p-5 bg-surface space-y-3.5 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                    <Brain className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>المراقب الذكي لكل نشاطك في الموقع</span>
                  </span>
                  <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline tabular-nums">
                    {planEvolution.completedVideosCount} فيديو · {planEvolution.watchedMinutesTotal} د ·{' '}
                    {planEvolution.completedChallengesCount} تحدٍ
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {planEvolution.shouldUpgradeLevel && planEvolution.suggestedNextLevel ? (
                    <span className="studio-badge bg-success-tint text-success border-success-border text-[11px]">
                      جاهز للترقية إلى <bdi dir="ltr">{planEvolution.suggestedNextLevel}</bdi>
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => startAiObserverGuidedTour()}
                    className="studio-btn min-h-[34px] py-1 px-2.5 text-[11px] border-primary-border text-primary"
                  >
                    <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>جولة المراقب الذكي</span>
                  </button>
                </div>
              </div>

              <div data-tour="today-ai-observer-highlights" className="space-y-2">
                <p className="text-xs sm:text-sm font-bold text-ink leading-relaxed">
                  {planEvolution.observedSummaryAr}
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {planEvolution.watchedVideosSummaryAr}
                </p>

                <ul className="space-y-1 text-[11px] text-ink-muted">
                  {planEvolution.activityHighlightsAr.slice(0, 3).map((hl, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div
                data-tour="today-ai-observer-evolve"
                className="rounded-xl border border-border-hairline bg-surface-muted/45 p-3 space-y-2.5"
              >
                <p className="text-xs text-ink leading-relaxed">
                  <strong className="text-primary">تطوير الخطة: </strong>
                  {planEvolution.upgradeReasonAr}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const summaryAr = onReorderPlanByProgress
                        ? onReorderPlanByProgress()
                        : reorderPlanByLiveProgress(effectiveState).summaryAr;
                      setReorderFeedbackAr(summaryAr);
                      playFeedbackTone('success', audio.soundEffects);
                    }}
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs bg-surface border-primary-border text-primary"
                  >
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>إعادة ترتيب الخطة بذكاء حسب تقدمي الفعلي</span>
                  </button>
                  {onEvolvePlanFromActivity ? (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onEvolvePlanFromActivity();
                        setEvolveFeedbackAr(res.summaryAr);
                        playFeedbackTone('success', audio.soundEffects);
                      }}
                      className="studio-btn studio-btn-primary min-h-[38px] py-1.5 px-3 text-xs shrink-0"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {planEvolution.shouldUpgradeLevel && planEvolution.suggestedNextLevel
                          ? `ترقية الخطة إلى ${planEvolution.suggestedNextLevel}`
                          : 'طوّر خطتي ومصادرها الآن'}
                      </span>
                    </button>
                  ) : null}
                  {onRebalancePlanMicroCadence ? (
                    <button
                      type="button"
                      onClick={handleTriggerMicroCadence}
                      className="studio-btn min-h-[38px] py-1.5 px-3 text-xs bg-surface border-primary-border text-primary"
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>تحسين وتوازن الخطة اليومية (جلسات مركّزة قصيرة)</span>
                    </button>
                  ) : null}
                </div>
              </div>

              {reorderFeedbackAr ? (
                <p role="status" className="text-xs font-bold text-primary">
                  {reorderFeedbackAr}
                </p>
              ) : null}
              {evolveFeedbackAr ? (
                <p role="status" className="text-xs font-bold text-success">
                  {evolveFeedbackAr}
                </p>
              ) : null}
              {microCadenceFeedbackAr ? (
                <p role="status" className="text-xs font-bold text-primary">
                  {microCadenceFeedbackAr}
                </p>
              ) : null}
            </section>

            {onThinkAndModifyPlan ? (
              <section
                data-tour="today-ai-brain"
                aria-label="العقل المفكر لتعديل الخطة بالذكاء الاصطناعي"
                className="studio-card p-4 sm:p-5 border-primary-border bg-primary-tint/40 space-y-3.5 lg:col-span-5"
              >
                <div className="space-y-1">
                  <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
                    <span>عقل واحد موحّد AI</span>
                  </span>
                  <h3 className="text-base font-extrabold text-ink">
                    اطلب من معلمك تعديل جلستك فوراً
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    يحلّل درجات الاختبارات والنطق ويُعدّل المهام تلقائياً.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    'ركّز غداً على مصطلحات التداول XAUUSD',
                    'خفف حمل اليوم',
                    'مراجعة في الـ AI و FastAPI',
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
                    placeholder="مثال: خفف اليوم / اقترح محادثة للنطق..."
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
                    className="rounded-xl border border-primary-border bg-surface p-3 text-xs space-y-1"
                  >
                    <p className="font-extrabold text-primary">
                      {effectiveAiBrainDecision.headlineAr}
                    </p>
                    <p className="text-ink-muted leading-relaxed">
                      {effectiveAiBrainDecision.reasoningAr}
                    </p>
                  </div>
                ) : null}
              </section>
            ) : null}
          </div>
        ) : null}

        {/* Panel B: Full Daily Tasks List */}
        {secondaryTab === 'tasks' ? (
          <section
            id="today-scheduled-tasks"
            className="pt-2 border-t border-border-hairline space-y-4"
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
              <div className="flex flex-wrap items-center gap-2">
                {onRebalancePlanMicroCadence ? (
                  <button
                    type="button"
                    onClick={handleTriggerMicroCadence}
                    className="studio-btn min-h-[40px] py-1.5 px-3 text-xs border-primary-border bg-primary-tint text-primary"
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>تحسين وتوازن الخطة اليومية (جلسات مركّزة قصيرة)</span>
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onOpenTimeline}
                  className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
                >
                  <span>عرض الجدول الزمني</span>
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {microCadenceFeedbackAr ? (
              <p role="status" className="text-xs font-bold text-primary">
                {microCadenceFeedbackAr}
              </p>
            ) : null}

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
                        ? 'border-success-border bg-success-tint/50'
                        : 'border-border-hairline bg-surface-muted'
                    }`}
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{task.estMinutes} د</span>
                        </span>
                        {isCompleted ? (
                          <span className="text-success font-bold">منجز</span>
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
                        <span>{isCompleted ? 'تراجع' : 'تم'}</span>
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
        ) : null}

        {/* Panel C: In-App AI Source Ranker & Next Lesson Pick */}
        {secondaryTab === 'sources' ? (
          <section
            aria-label="توصية المعلم الذكي لأفضل درس وفيديو ومنصة الآن"
            className="pt-2 border-t border-border-hairline space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="studio-badge bg-primary text-primary-foreground border-primary">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>المعلم الذكي — أفضل درس ومصدر لك الآن</span>
                  </span>
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                    {activePlanGoalShort} · <bdi dir="ltr">{effectiveState.settings.currentLevel}</bdi>
                  </span>
                  <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-[11px]">
                    {effectiveSourceRec.usedFallback
                      ? 'تحليل فوري حسب خطتك'
                      : `توجيه AI (${effectiveSourceRec.model})`}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-ink">
                  {effectiveSourceRec.headlineAr}
                </h3>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {effectiveSourceRec.summaryAr}
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleTriggerSourceRanking();
                }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 lg:min-w-[24rem]"
              >
                <input
                  type="text"
                  value={sourceFocusNote}
                  onChange={(e) => setSourceFocusNote(e.target.value)}
                  aria-label="اكتب تركيزك أو هدفك المخصص للترشيح الذكي"
                  placeholder="ملاحظة هدف مخصص (مثال: عمل وتداول أو استماع سريع)..."
                  className="studio-input min-h-[40px] text-xs flex-1"
                />
                <button
                  type="submit"
                  disabled={sourceRankingBusy}
                  className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-3 text-xs shrink-0"
                >
                  {sourceRankingBusy ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>جاري الترتيب...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>أعد الترتيب والاختيار بالـ AI</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-xl border border-primary-border/70 bg-primary-tint/25 p-3.5 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-extrabold text-primary">١. الدرس التالي الأنسب</span>
                    <span className="studio-badge bg-surface text-ink border-border-hairline tabular-nums">
                      خطوة {effectiveSourceRec.nextLesson.orderIndex} ·{' '}
                      <bdi dir="ltr">{effectiveSourceRec.nextLesson.cefrLevel}</bdi>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                    {effectiveSourceRec.nextLesson.titleAr}
                  </p>
                  <p className="text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                    {effectiveSourceRec.nextLesson.reasonAr}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLessonModal(
                      aiRecommendedLesson,
                      effectiveSourceRec.nextLesson.suggestedStep,
                    )
                  }
                  className="studio-btn studio-btn-primary min-h-[38px] py-1.5 px-3 text-xs w-full"
                >
                  <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>افتح الدرس الآن (مرحلة {effectiveSourceRec.nextLesson.suggestedStep})</span>
                </button>
              </div>

              <div className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3.5 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-extrabold text-primary">٢. أفضل فيديو يوتيوب الآن</span>
                    {aiTopVideoRank ? (
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums">
                        {aiTopVideoRank.score}% تطابق
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-ink leading-snug line-clamp-2">
                    {aiRecommendedVideo?.titleAr ?? effectiveSourceRec.topVideoResourceId}
                  </p>
                  <p className="text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                    {aiRecommendedVideo?.channel ? `${aiRecommendedVideo.channel} · ` : ''}
                    {effectiveSourceRec.topVideoEpisodeIndex
                      ? `الحلقة المرشّحة #${effectiveSourceRec.topVideoEpisodeIndex} · `
                      : ''}
                    {effectiveSourceRec.topVideoReasonAr}
                  </p>
                </div>
                {onOpenStudioResource && aiRecommendedVideo ? (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenStudioResource(aiRecommendedVideo.id, {
                        episodeIndex: effectiveSourceRec.topVideoEpisodeIndex,
                        segmentId: effectiveSourceRec.topVideoSegmentId,
                      })
                    }
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs w-full bg-surface"
                  >
                    <Film className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>شاهد في استوديو الفيديو</span>
                  </button>
                ) : null}
              </div>

              <div className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3.5 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-extrabold text-primary">٣. أفضل منصة مجانية مرافقة</span>
                    {aiTopChannelRank ? (
                      <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums">
                        {aiTopChannelRank.score}%
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                    <bdi dir="ltr">{aiRecommendedChannel?.name ?? activePlanLevelLabel}</bdi>
                  </p>
                  <p className="text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                    {effectiveSourceRec.topExternalChannelReasonAr}
                  </p>
                </div>
                {aiRecommendedChannel ? (
                  <a
                    href={aiRecommendedChannel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs w-full bg-surface"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>افتح المنصة الآن</span>
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* Panel D: Progressive Native-Conversation Fluency Ladder */}
        {secondaryTab === 'fluency' ? (
          <div className="pt-2 border-t border-border-hairline rounded-xl bg-surface p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-extrabold text-ink">
                  سُلّم الطلاقة الكاملة عبر محادثات الأجانب (<bdi dir="ltr">A0 → B1 → B2 → C1</bdi>)
                </p>
                <p className="text-[11px] text-ink-muted">
                  كل مستوى يتدرّج بك من الشرح البسيط إلى بودكاست ومقابلات الأجانب الحقيقية (<bdi dir="ltr">{fluencyRoadmap.overallFluencyPct}%</bdi> نحو <bdi dir="ltr">C1</bdi>).
                </p>
              </div>
              {fluencyRoadmap.nextRecommendedResourceId && onOpenStudioResource ? (
                <button
                  type="button"
                  onClick={() => onOpenStudioResource(fluencyRoadmap.nextRecommendedResourceId!)}
                  className="studio-btn min-h-[38px] py-1.5 px-3 text-xs bg-primary-tint border-primary-border text-primary"
                >
                  <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>فيديوهات محادثة الأجانب ({fluencyRoadmap.currentFluencyLevel})</span>
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {fluencyRoadmap.tiers.map((tier) => {
                const isCurrent = tier.level === fluencyRoadmap.currentFluencyLevel;
                return (
                  <button
                    key={tier.level}
                    type="button"
                    title={tier.goalAr}
                    onClick={() =>
                      tier.recommendedResourceId && onOpenStudioResource?.(tier.recommendedResourceId)
                    }
                    className={`studio-badge text-[11px] transition-colors cursor-pointer ${
                      tier.completed
                        ? 'bg-success-tint text-success border-success-border'
                        : isCurrent
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-surface-muted text-ink-muted border-border-hairline hover:border-primary-border'
                    }`}
                  >
                    <bdi dir="ltr">{tier.level}</bdi>
                    <span className="tabular-nums">({tier.completionPct}%)</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Panel E: Teacher <-> Student Chat + Teacher-Added Resources Placed by AI */}
        {secondaryTab === 'teacher_hub' ? (
          <div
            data-testid="today-teacher-hub-panel"
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-border-hairline"
          >
            {/* 1. Direct Teacher <-> Student Chat */}
            <section
              aria-label="شات المعلم والطالب المباشر"
              className="studio-card p-4 bg-surface-muted/35 space-y-3 lg:col-span-6 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <h3 className="text-sm sm:text-base font-extrabold text-ink">
                      شات المعلم والطالب المباشر
                    </h3>
                  </div>
                  <span className="studio-badge bg-surface text-ink-muted border-border-hairline text-[11px] tabular-nums">
                    {(effectiveState.teacherChatMessages?.length ?? 0) +
                      localFallbackChatMessages.length}{' '}
                    رسالة
                  </span>
                </div>

                {(() => {
                  const messagesList = [
                    ...(effectiveState.teacherChatMessages ?? []),
                    ...localFallbackChatMessages.filter(
                      (lm) =>
                        !(effectiveState.teacherChatMessages ?? []).some(
                          (sm) => sm.id === lm.id,
                        ),
                    ),
                  ];

                  if (messagesList.length === 0) {
                    return (
                      <p className="rounded-xl border border-dashed border-border-strong bg-surface p-3.5 text-xs text-ink-muted leading-relaxed">
                        لا توجد رسائل بعد — اكتب سؤالك أو ملاحظتك لمعلمك المشرف وسيرد عليك هنا.
                      </p>
                    );
                  }

                  return (
                    <ul
                      data-testid="student-teacher-chat-list"
                      className="space-y-2 max-h-72 overflow-y-auto pe-1"
                    >
                      {messagesList.map((msg) => {
                        const isTeacher = msg.senderRole === 'teacher';
                        return (
                          <li
                            key={msg.id}
                            className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                              isTeacher
                                ? 'border-primary-border bg-primary-tint/35'
                                : 'border-border-hairline bg-surface'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-ink">
                                {msg.senderName}
                              </span>
                              <span className="text-[11px] text-ink-muted">
                                {isTeacher ? 'المعلم المشرف' : 'حسام'} ·{' '}
                                <bdi dir="ltr">
                                  {msg.createdAt.slice(11, 16) || msg.createdAt.slice(0, 10)}
                                </bdi>
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-ink leading-relaxed whitespace-pre-line">
                              {msg.text}
                            </p>
                            {msg.attachmentTitle || msg.attachmentUrl ? (
                              <div className="pt-1">
                                {msg.attachmentUrl &&
                                /^(?:https?:\/\/|data:)/i.test(
                                  msg.attachmentUrl.trim(),
                                ) ? (
                                  <a
                                    href={msg.attachmentUrl.trim()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-primary-border bg-surface px-2.5 py-1 text-[11px] font-bold text-primary hover:underline"
                                  >
                                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    <span>{msg.attachmentTitle || 'فتح المرفق'}</span>
                                  </a>
                                ) : msg.attachmentTitle ? (
                                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-hairline bg-surface px-2.5 py-1 text-[11px] font-bold text-ink-muted">
                                    <Link2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                                    <span>{msg.attachmentTitle}</span>
                                  </span>
                                ) : null}
                              </div>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  );
                })()}
              </div>

              <form
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  const clean = teacherChatInput.trim();
                  if (!clean) return;
                  if (onSendTeacherChatMessage) {
                    onSendTeacherChatMessage(clean);
                  } else {
                    const updated = addTeacherChatMessage(effectiveState, {
                      senderRole: 'student',
                      senderName: userName,
                      text: clean,
                    });
                    const newest =
                      updated.teacherChatMessages?.[
                        updated.teacherChatMessages.length - 1
                      ];
                    if (newest) {
                      setLocalFallbackChatMessages((prev) => [...prev, newest]);
                    }
                  }
                  setTeacherChatInput('');
                  playFeedbackTone('success', audio.soundEffects);
                }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-border-hairline"
              >
                <input
                  type="text"
                  data-testid="student-teacher-chat-input"
                  value={teacherChatInput}
                  onChange={(e) => setTeacherChatInput(e.target.value)}
                  placeholder="اكتب رسالة أو ردّاً لمعلمك المشرف..."
                  aria-label="اكتب رسالة أو ردّاً لمعلمك المشرف"
                  className="studio-input min-h-[42px] text-xs sm:text-sm flex-1"
                />
                <button
                  type="submit"
                  data-testid="student-teacher-chat-send"
                  disabled={!teacherChatInput.trim()}
                  className="studio-btn studio-btn-primary min-h-[42px] px-4 text-xs font-bold shrink-0"
                >
                  <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>إرسال للمعلم</span>
                </button>
              </form>
            </section>

            {/* 2. Teacher-Added Resources & Files Placed by AI */}
            <section
              aria-label="المصادر والملفات المضافة من المعلم والمرتبطة بالخطة"
              className="studio-card p-4 bg-surface-muted/35 space-y-3 lg:col-span-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">
                    مصادر وملفات المعلم (موضعة بالـ AI)
                  </h3>
                </div>
                <span className="studio-badge bg-surface text-ink-muted border-border-hairline text-[11px] tabular-nums">
                  {(effectiveState.teacherResources ?? []).length} مصدر
                </span>
              </div>

              {(effectiveState.teacherResources ?? []).length === 0 ? (
                <p className="rounded-xl border border-dashed border-border-strong bg-surface p-3.5 text-xs text-ink-muted leading-relaxed">
                  لم يُضف المعلم المشرف ملفات أو روابط إضافية بعد. عند إضافتها سيحدد الذكاء الاصطناعي اليوم والدرس الأنسب لها وتظهر لك هنا مباشرة.
                </p>
              ) : (
                <ul
                  data-testid="today-teacher-resources-list"
                  className="space-y-2.5 max-h-80 overflow-y-auto pe-1"
                >
                  {(effectiveState.teacherResources ?? []).map(
                    (item: TeacherAttachedResource) => {
                      const targetLesson = getLessonById(item.aiTargetLessonId);
                      const kindLabelAr =
                        item.kind === 'youtube'
                          ? 'فيديو يوتيوب'
                          : item.kind === 'pdf_file'
                            ? 'ملف PDF / تدريب'
                            : item.kind === 'audio_note'
                              ? 'ملاحظة صوتية'
                              : 'رابط / مقال';
                      const safeUrl =
                        item.url && /^https?:\/\//i.test(item.url.trim())
                          ? item.url.trim()
                          : undefined;
                      const safeDataUrl =
                        item.fileDataUrl && /^data:/i.test(item.fileDataUrl.trim())
                          ? item.fileDataUrl.trim()
                          : undefined;
                      const matchingStudioRes =
                        item.kind === 'youtube' && safeUrl
                          ? (effectiveState.customResources ?? []).find(
                              (cr) =>
                                cr.youtubeUrl === safeUrl ||
                                (cr.tags?.includes('teacher-added') &&
                                  cr.titleAr === item.titleAr),
                            )
                          : undefined;

                      return (
                        <li
                          key={item.id}
                          className="rounded-xl border border-border-hairline bg-surface p-3.5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-extrabold text-ink">
                              {item.titleAr}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-[11px]">
                                {kindLabelAr}
                              </span>
                              <span
                                className={`studio-badge text-[11px] ${CEFR_BADGE_STYLES[item.aiTargetCefr]}`}
                              >
                                <bdi dir="ltr">{item.aiTargetCefr}</bdi>
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="studio-badge bg-primary-tint text-primary border-primary-border font-bold">
                              وضعها AI في: اليوم {item.aiPlacedDayNumber} · درس{' '}
                              {targetLesson
                                ? `${targetLesson.orderIndex} (${targetLesson.titleAr})`
                                : item.aiTargetLessonId}
                            </span>
                          </div>

                          <p className="text-xs text-ink-muted leading-relaxed">
                            {item.aiPlacementReasonAr}
                          </p>
                          {item.notesAr ? (
                            <p className="text-[11px] text-ink leading-relaxed">
                              ملاحظة المعلم ({item.addedByTeacherName}): {item.notesAr}
                            </p>
                          ) : null}

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {matchingStudioRes && onOpenStudioResource ? (
                              <button
                                type="button"
                                onClick={() => onOpenStudioResource(matchingStudioRes.id)}
                                className="studio-btn studio-btn-primary min-h-[36px] py-1 px-3 text-xs"
                              >
                                <Film className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>افتح في الاستوديو</span>
                              </button>
                            ) : null}

                            {safeDataUrl ? (
                              <a
                                href={safeDataUrl}
                                download={item.fileName || `${item.titleAr}.pdf`}
                                className="studio-btn studio-btn-primary min-h-[36px] py-1 px-3 text-xs"
                              >
                                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>تحميل / فتح الملف</span>
                              </a>
                            ) : safeUrl ? (
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="studio-btn min-h-[36px] py-1 px-3 text-xs bg-surface border-primary-border text-primary"
                              >
                                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>فتح الرابط</span>
                              </a>
                            ) : null}

                            {targetLesson ? (
                              <button
                                type="button"
                                onClick={() => onOpenLessonModal(targetLesson, 1)}
                                className="studio-btn min-h-[36px] py-1 px-3 text-xs"
                              >
                                <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                                <span>افتح الدرس المرتبط</span>
                              </button>
                            ) : null}
                          </div>
                        </li>
                      );
                    },
                  )}
                </ul>
              )}
            </section>
          </div>
        ) : null}
      </section>
          </div>
        ) : null}
      </section>
    </div>
  );
}

export default TodayWorkspace;
