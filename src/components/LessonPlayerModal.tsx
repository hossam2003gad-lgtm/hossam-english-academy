import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Film,
  GraduationCap,
  GripVertical,
  Headphones,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  PhoneCall,
  Plus,
  RotateCcw,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AiChatMessage,
  AiLessonVerification,
  AiTutorSettings,
  AppState,
  AudioSettings,
  DetailedPronunciationDiagnosis,
  FsrsCardRecord,
  InteractiveLesson,
  LessonDraftProgress,
  LessonStageGateState,
  PostVideoComprehensionRecord,
  StudyTask,
  VideoResource,
} from '@/types/coach';
import { DEFAULT_AI_TUTOR_SETTINGS } from '@/data/aiProviders';
import {
  buildYouTubeEmbedAtTimeUrl,
  buildYouTubeEmbedUrl,
  getResourceById,
} from '@/data/curriculum';
import {
  buildWorkbookYouGlishUrl,
  getWorkbookByLessonId,
  type ClickableWordItem,
  type SemanticRole,
} from '@/data/interactiveWorkbooks';
import { getFreeBookById, getLessonTeacherPrescription } from '@/data/learningLibrary';
import {
  ALPHABET_LETTERS,
  getLessonByOrderIndex,
  getLessonCheckpoints,
  getLessonVideoBundle,
  resolveCheckpointVideoIndex,
  type LessonVideoBundleItem,
  type VideoCheckpointItem,
} from '@/data/lessons';
import { AiTutorChat } from '@/components/AiTutorChat';
import { EnglishQuestionHeader } from '@/components/EnglishQuestionHeader';
import { LiveVoiceCallModal } from '@/components/LiveVoiceCallModal';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import type { SocraticDiscussionEvaluation } from '@/utils/aiTutor';
import {
  createMicAudioMonitor,
  diagnosePronunciationIssues,
  getSpeechRecognitionCtor,
  normalizeSpeechWords,
  playFeedbackTone,
  playRecordedAudioUrl,
  speakEnglish,
  type MicAudioMonitor,
} from '@/utils/audio';
import { hasSeenGuidedTour, startLessonStepTour } from '@/utils/guidedTour';
import type { CreateFsrsCardInput } from '@/utils/scheduler';
import { downloadWorkbookPdf } from '@/utils/workbookPdf';

export interface LessonPlayerModalProps {
  isOpen: boolean;
  lesson: InteractiveLesson | null;
  initialStep?: LessonStep;
  state?: AppState;
  customResources?: VideoResource[];
  audio: AudioSettings;
  completedLessonIds: string[];
  masteredVocabIds: string[];
  aiVerifiedLessons?: Record<string, AiLessonVerification>;
  lessonDraft?: LessonDraftProgress;
  strictStepLock?: boolean;
  readBookIds?: string[];
  postVideoChecks?: Record<string, PostVideoComprehensionRecord>;
  renderMode?: 'page' | 'modal';
  onSaveLessonDraft?: (
    lessonId: string,
    draftPatch: Partial<LessonDraftProgress>,
  ) => void;
  onToggleLessonCompleted: (lessonId: string) => void;
  onToggleVocabMastered: (vocabId: string) => void;
  onToggleBookRead?: (bookId: string) => void;
  onRecordPostVideoCheck?: (
    record: PostVideoComprehensionRecord,
    adaptPlanRequestAr?: string,
  ) => void;
  onRecordPronunciationScore: (drillId: string, scorePct: number) => void;
  onRecordAiVerification?: (verification: AiLessonVerification) => void;
  onSaveAiVerification?: (verification: AiLessonVerification) => void;
  onToggleStrictStepLock?: (enabled?: boolean) => void;
  onOpenNextLesson?: (lesson: InteractiveLesson) => void;
  onOpenResourceVideo: (resourceId: string) => void;
  onOpenAiWithLesson: (lesson: InteractiveLesson) => void;
  onOpenQuiz: (quizId: string) => void;
  onClose: () => void;
  /** Optional v2 Classroom, FSRS & Live Voice hooks */
  lessonGate?: LessonStageGateState;
  fsrsCards?: FsrsCardRecord[];
  onUpdateLessonGate?: (
    lessonId: string,
    patch: Partial<LessonStageGateState>,
  ) => void;
  onAddFsrsCard?: (input: CreateFsrsCardInput) => void;
  onRecordMemoryError?: (error: {
    tag: string;
    exampleEn: string;
    correctionEn: string;
  }) => void;
  onAppendChatMessages?: (messages: AiChatMessage[]) => void;
  onUpdateAiSettings?: (patch: Partial<AiTutorSettings>) => void;
  onUpdateAudioSettings?: (patch: Partial<AudioSettings>) => void;
  onStartLiveVoiceCall?: (lesson: InteractiveLesson) => void;
}

type LessonStep = 1 | 2 | 3 | 4;

function isFormOrInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest(
      'input, textarea, select, button, a, summary, [contenteditable="true"], [role="button"], [role="tab"], [role="link"]',
    ),
  );
}

function PrimaryEnterKeyHint() {
  return (
    <kbd
      dir="ltr"
      className="inline-flex items-center rounded border border-white/35 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-current"
    >
      Enter
    </kbd>
  );
}

const SEMANTIC_ROLE_STYLES: Record<
  SemanticRole,
  { labelAr: string; badgeClass: string }
> = {
  subject: {
    labelAr: 'فاعل',
    badgeClass: 'border-primary-border bg-primary-tint text-primary',
  },
  verb: {
    labelAr: 'فعل',
    badgeClass: 'border-success-border bg-success-tint text-success',
  },
  connector: {
    labelAr: 'ربط',
    badgeClass: 'border-warning-border bg-warning-tint text-warning-hover',
  },
  object: {
    labelAr: 'مفعول/تكميل',
    badgeClass: 'border-border-strong bg-slate-tint text-slate-accent',
  },
  filler: {
    labelAr: 'عبارة طبيعية',
    badgeClass: 'border-border-hairline bg-surface-muted text-ink-muted',
  },
};

const BUNDLE_ROLE_LABELS: Record<LessonVideoBundleItem['role'], string> = {
  foundation_ar: '١. الشرح العربي التأسيسي',
  dialogue_immersion: '٢. حوار معلم أجنبي واقعي',
  native_technique: '٣. تقنية النطق الأصلي',
};

interface SortableTokenItem {
  id: string;
  word: string;
}

function SortableWordToken({
  item,
  onClick,
}: {
  item: SortableTokenItem;
  onClick: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      type="button"
      onClick={onClick}
      className={`studio-btn min-h-[40px] py-1.5 px-3 text-sm font-latin font-bold bg-surface cursor-grab active:cursor-grabbing ${
        isDragging ? 'ring-2 ring-primary opacity-80' : ''
      }`}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="h-3.5 w-3.5 text-ink-subtle shrink-0" aria-hidden="true" />
      <span>{item.word}</span>
    </button>
  );
}

export function LessonPlayerModal({
  isOpen,
  lesson,
  initialStep: requestedInitialStep,
  state,
  customResources = [],
  audio,
  completedLessonIds,
  masteredVocabIds,
  aiVerifiedLessons,
  lessonDraft,
  strictStepLock = true,
  readBookIds = [],
  renderMode = 'page',
  onSaveLessonDraft,
  onToggleLessonCompleted,
  onToggleVocabMastered,
  onToggleBookRead,
  onRecordPronunciationScore,
  onRecordAiVerification,
  onSaveAiVerification,
  onOpenNextLesson,
  onOpenResourceVideo,
  onOpenQuiz,
  onClose,
  lessonGate,
  fsrsCards,
  onUpdateLessonGate,
  onAddFsrsCard,
  onRecordMemoryError,
  onAppendChatMessages,
  onUpdateAiSettings,
  onUpdateAudioSettings,
  onStartLiveVoiceCall,
}: LessonPlayerModalProps) {
  const [step, setStep] = useState<LessonStep>(1);
  const [stepNoticeAr, setStepNoticeAr] = useState<string | null>(null);

  // Stage 1: Multi-Video Bundle + Edpuzzle Checkpoints
  const [activeBundleIdx, setActiveBundleIdx] = useState(0);
  const [videoSeekSec, setVideoSeekSec] = useState<number | undefined>(undefined);
  const [passedCheckpointIds, setPassedCheckpointIds] = useState<string[]>([]);
  const [checkpointChoices, setCheckpointChoices] = useState<Record<string, number>>({});
  const [stage1ManualConfirmed, setStage1ManualConfirmed] = useState(false);

  // Stage 2: Interactive Workbook + PDF + Click-to-Save FSRS + 4 Micro-Drills
  const [pdfDownloadedNotice, setPdfDownloadedNotice] = useState(false);
  const [discoverySelections, setDiscoverySelections] = useState<Record<string, string>>({});
  const [discoveryDiagChoice, setDiscoveryDiagChoice] = useState<number | null>(null);
  const [selectedWordPopup, setSelectedWordPopup] = useState<ClickableWordItem | null>(null);
  const [locallySavedFsrsIds, setLocallySavedFsrsIds] = useState<Record<string, boolean>>({});
  const [heardVocabIds, setHeardVocabIds] = useState<string[]>([]);

  // Drill 1: @dnd-kit Sentence Builder
  const [builderItemIdx, setBuilderItemIdx] = useState(0);
  const [sortableTokens, setSortableTokens] = useState<SortableTokenItem[]>([]);
  const [builderSolvedIds, setBuilderSolvedIds] = useState<Record<string, boolean>>({});
  const [builderLastChecked, setBuilderLastChecked] = useState<boolean | null>(null);

  // Drill 2: Audio Cloze
  const [clozeChoices, setClozeChoices] = useState<Record<string, string>>({});
  const [clozeSolvedIds, setClozeSolvedIds] = useState<Record<string, boolean>>({});

  // Drill 3: WhatsApp-Style Branching Dialogue
  const [branchTurnIdx, setBranchTurnIdx] = useState(0);
  const [branchHistory, setBranchHistory] = useState<
    Array<{
      turnId: string;
      partnerPromptEn: string;
      chosenTextEn: string;
      reactionEn: string;
      coachNoteAr: string;
      quality: 'optimal' | 'acceptable' | 'suboptimal';
    }>
  >([]);

  // Drill 4: Pimsleur Recall + Inline Shadowing Mic
  const [pimsleurShadowSolved, setPimsleurShadowSolved] = useState(false);
  const [listeningShadow, setListeningShadow] = useState(false);
  const [micLevelPct, setMicLevelPct] = useState(0);
  const [micPeakPct, setMicPeakPct] = useState(0);
  const [shadowDiag, setShadowDiag] =
    useState<DetailedPronunciationDiagnosis | null>(null);
  const [shadowRecordedUrl, setShadowRecordedUrl] = useState<string | null>(null);
  const [playingShadowRecording, setPlayingShadowRecording] = useState(false);
  const [micNoticeAr, setMicNoticeAr] = useState<string | null>(null);
  const [workbookCompletedLocal, setWorkbookCompletedLocal] = useState(false);

  // Stage 3: Socratic Chat & Live Voice Call
  const [localChatMsgs, setLocalChatMsgs] = useState<AiChatMessage[]>([]);
  const [socraticEval, setSocraticEval] =
    useState<SocraticDiscussionEvaluation | null>(null);
  const [liveVoiceOpen, setLiveVoiceOpen] = useState(false);

  const micMonitorRef = useRef<MicAudioMonitor | null>(null);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const recordedAudioRef = useRef<HTMLAudioElement | null>(null);
  const micPeakRef = useRef(0);

  const dndSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const verifiedMap = aiVerifiedLessons ?? state?.aiVerifiedLessons ?? {};
  const existingVerification = lesson ? verifiedMap[lesson.id] : undefined;
  const activeGate = lesson
    ? lessonGate ?? state?.lessonGates?.[lesson.id]
    : undefined;
  const workbook = useMemo(
    () => (lesson ? getWorkbookByLessonId(lesson.id) : undefined),
    [lesson?.id],
  );
  const videoBundle = useMemo(
    () => (lesson ? getLessonVideoBundle(lesson.id) : []),
    [lesson?.id],
  );
  const videoCheckpoints = useMemo(
    () => (lesson ? getLessonCheckpoints(lesson.id) : []),
    [lesson?.id],
  );

  // Reset per-lesson state cleanly when opening a new lesson
  useEffect(() => {
    if (!isOpen || !lesson) return;
    const savedDraft = state?.lessonDrafts?.[lesson.id] ?? lessonDraft;
    const savedVerif = verifiedMap[lesson.id];
    const gate = lessonGate ?? state?.lessonGates?.[lesson.id];
    const alreadyPassed = Boolean(savedVerif?.passed);

    const initPassedCheckpoints = gate?.videoCheckpointsPassed ?? [];
    const canReview = alreadyPassed || strictStepLock === false;

    const initStage1Done =
      canReview ||
      Boolean(gate && gate.videoWatchedPct >= 100) ||
      Boolean(savedDraft?.videoTakeawaysConfirmed) ||
      (videoCheckpoints.length > 0 &&
        initPassedCheckpoints.length >= Math.max(1, Math.ceil(videoCheckpoints.length * 0.7)));

    const initStage2Done =
      canReview ||
      Boolean(gate?.workbookStudied) ||
      Boolean(savedDraft?.tapSolved && savedDraft?.dictationSolved);

    const initStage3Done =
      canReview || Boolean(gate?.discussionPassed || alreadyPassed);

    let initialStep: LessonStep = requestedInitialStep ?? savedDraft?.lastStep ?? 1;
    if (initialStep === 4 && !initStage3Done) {
      initialStep = initStage2Done ? 3 : initStage1Done ? 2 : 1;
    }
    if (initialStep === 3 && !initStage2Done) {
      initialStep = initStage1Done ? 2 : 1;
    }
    if (initialStep === 2 && !initStage1Done) {
      initialStep = 1;
    }

    setStep(initialStep);
    setStepNoticeAr(null);
    setActiveBundleIdx(0);
    setVideoSeekSec(undefined);
    setPassedCheckpointIds(initPassedCheckpoints);
    setCheckpointChoices({});
    setStage1ManualConfirmed(Boolean(savedDraft?.videoTakeawaysConfirmed));

    setPdfDownloadedNotice(false);
    const defaultControls: Record<string, string> = {};
    workbook?.brilliantDiscovery.controls.forEach((ctrl) => {
      if (ctrl.options[0]) defaultControls[ctrl.id] = ctrl.options[0].value;
    });
    setDiscoverySelections(defaultControls);
    setDiscoveryDiagChoice(null);
    setSelectedWordPopup(null);
    setHeardVocabIds(savedDraft?.heardVocabIds ?? []);

    setBuilderItemIdx(0);
    setBuilderSolvedIds({});
    setBuilderLastChecked(null);
    setClozeChoices({});
    setClozeSolvedIds({});
    setBranchTurnIdx(0);
    setBranchHistory([]);
    setPimsleurShadowSolved(Boolean(savedDraft?.dictationSolved));
    setListeningShadow(false);
    setShadowDiag(null);
    setShadowRecordedUrl(null);
    setPlayingShadowRecording(false);
    setMicNoticeAr(null);
    setWorkbookCompletedLocal(Boolean(gate?.workbookStudied));
    setLocalChatMsgs([]);
    setSocraticEval(null);
    setLiveVoiceOpen(false);
  }, [isOpen, lesson?.id]);

  // Keep Sentence Builder sortable tokens synced with current builderItemIdx
  useEffect(() => {
    const item = workbook?.sentenceBuilderItems[builderItemIdx];
    if (!item) {
      setSortableTokens([]);
      return;
    }
    setSortableTokens(
      item.shuffledTokens.map((word, idx) => ({
        id: `${item.id}-tok-${idx}-${word}`,
        word,
      })),
    );
    setBuilderLastChecked(null);
  }, [workbook?.lessonId, builderItemIdx]);

  useEffect(() => {
    return () => {
      try {
        speechRecRef.current?.stop();
      } catch {
        // Ignore
      }
      micMonitorRef.current?.cleanup();
      recordedAudioRef.current?.pause();
    };
  }, []);

  const keyboardShortcutRef = useRef<{
    isOpen: boolean;
    lessonId: string;
    linkedQuizId?: string;
    step: LessonStep;
    liveVoiceOpen: boolean;
    renderMode: 'page' | 'modal';
    selectedWordPopupOpen: boolean;
    stage1Complete: boolean;
    stage2Complete: boolean;
    stage3Complete: boolean;
    hasNextSequentialLesson: boolean;
    canUnlockStep: (target: LessonStep) => boolean;
    navigateToStep: (target: LessonStep) => void;
    markWorkbookStudied: () => void;
    launchQuiz: () => void;
    openNextLesson: () => void;
    clearWordPopup: () => void;
    closeModal: () => void;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return;
      const ctx = keyboardShortcutRef.current;
      if (!ctx || !ctx.isOpen || ctx.liveVoiceOpen) return;

      if (document.querySelector('.driver-popover')) return;
      const dialogCount = document.querySelectorAll('[role="dialog"][aria-modal="true"]').length;
      if (ctx.renderMode === 'page' && dialogCount > 0) return;
      if (ctx.renderMode === 'modal' && dialogCount > 1) return;

      if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        if (ctx.selectedWordPopupOpen) {
          ctx.clearWordPopup();
        } else {
          ctx.closeModal();
        }
        return;
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        if (e.key === 'ArrowLeft') {
          if (ctx.step < 4) {
            e.preventDefault();
            const target = (ctx.step + 1) as LessonStep;
            if (ctx.canUnlockStep(target)) {
              ctx.navigateToStep(target);
            }
          }
          return;
        }
        if (e.key === 'ArrowRight') {
          if (ctx.step > 1) {
            e.preventDefault();
            ctx.navigateToStep((ctx.step - 1) as LessonStep);
          }
          return;
        }
      }

      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        if (isFormOrInteractiveTarget(e.target)) return;

        if (ctx.step === 1 && ctx.stage1Complete) {
          e.preventDefault();
          ctx.navigateToStep(2);
          return;
        }
        if (ctx.step === 2 && ctx.stage2Complete) {
          e.preventDefault();
          ctx.markWorkbookStudied();
          ctx.navigateToStep(3);
          return;
        }
        if (ctx.step === 3 && ctx.stage3Complete) {
          e.preventDefault();
          ctx.navigateToStep(4);
          return;
        }
        if (ctx.step === 4) {
          if (ctx.linkedQuizId) {
            e.preventDefault();
            ctx.launchQuiz();
          } else if (ctx.hasNextSequentialLesson) {
            e.preventDefault();
            ctx.openNextLesson();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const effectiveState = useMemo<AppState>(() => {
    if (state) {
      if (!onAppendChatMessages && localChatMsgs.length > 0) {
        return {
          ...state,
          aiChatHistory: [...(state.aiChatHistory ?? []), ...localChatMsgs],
        };
      }
      return state;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    return {
      version: 5,
      settings: {
        userName: 'حسام',
        currentLevel: 'A1-A2',
        learningGoal: 'daily_fluency',
        targetDate: todayIso,
        startDate: todayIso,
        currentDate: todayIso,
        dailyHours: 3,
        activeTrackIds: [],
        playlistLimits: {},
        videoTimeLimits: {},
        aiTutor: DEFAULT_AI_TUTOR_SETTINGS,
        audio,
      },
      customResources,
      tasks: [],
      watchedEpisodes: {},
      watchedSegments: {},
      quizProgress: {},
      rescheduleHistory: [],
      aiChatHistory: localChatMsgs,
      completedLessonIds,
      masteredVocabIds,
      aiVerifiedLessons: verifiedMap,
      strictStepLock,
      updatedAt: new Date().toISOString(),
    };
  }, [
    state,
    localChatMsgs,
    onAppendChatMessages,
    audio,
    customResources,
    completedLessonIds,
    masteredVocabIds,
    verifiedMap,
    strictStepLock,
  ]);

  const lessonTourAutoLaunchedRef = useRef(false);
  const currentLessonId = lesson?.id;
  const currentLessonOrderIndex = lesson?.orderIndex;

  useEffect(() => {
    if (!isOpen || !currentLessonId || currentLessonOrderIndex === undefined) return;
    if (lessonTourAutoLaunchedRef.current || hasSeenGuidedTour('lesson_workspace')) return;
    const timer = window.setTimeout(() => {
      if (lessonTourAutoLaunchedRef.current || hasSeenGuidedTour('lesson_workspace')) return;
      lessonTourAutoLaunchedRef.current = true;
      startLessonStepTour(step, { lessonOrderIndex: currentLessonOrderIndex });
    }, 700);
    return () => window.clearTimeout(timer);
  }, [isOpen, currentLessonId, currentLessonOrderIndex, step]);

  if (!isOpen || !lesson) {
    keyboardShortcutRef.current = null;
    return null;
  }

  const isCompleted =
    completedLessonIds.includes(lesson.id) || Boolean(existingVerification?.passed);
  const reviewModeUnlocked =
    Boolean(existingVerification?.passed) || strictStepLock === false;

  const prescription = getLessonTeacherPrescription(lesson);
  const primaryVideoRes = getResourceById(
    prescription.primaryVideoResourceId,
    customResources,
  );
  const prescribedBook = getFreeBookById(prescription.primaryBookId);
  const isPrescribedBookRead = Boolean(
    prescribedBook && readBookIds.includes(prescribedBook.id),
  );
  const nextSequentialLesson = getLessonByOrderIndex(lesson.orderIndex + 1);

  // Gate completion checks
  const requiredCheckpointsCount =
    videoCheckpoints.length > 0
      ? Math.max(1, Math.ceil(videoCheckpoints.length * 0.7))
      : 0;
  const stage1Complete =
    reviewModeUnlocked ||
    Boolean(activeGate && activeGate.videoWatchedPct >= 100) ||
    stage1ManualConfirmed ||
    (videoCheckpoints.length > 0 &&
      passedCheckpointIds.length >= requiredCheckpointsCount);

  const builderSolvedCount = Object.values(builderSolvedIds).filter(Boolean).length;
  const clozeSolvedCount = Object.values(clozeSolvedIds).filter(Boolean).length;
  const branchDone =
    !workbook ||
    branchHistory.length >= workbook.branchingDialogue.turns.length;

  const stage2DrillsScoreCount =
    (builderSolvedCount > 0 ? 1 : 0) +
    (clozeSolvedCount > 0 ? 1 : 0) +
    (branchDone ? 1 : 0) +
    (pimsleurShadowSolved ? 1 : 0);

  const stage2Complete =
    reviewModeUnlocked ||
    Boolean(activeGate?.workbookStudied) ||
    workbookCompletedLocal ||
    stage2DrillsScoreCount >= 3;

  const stage3Complete =
    reviewModeUnlocked ||
    Boolean(activeGate?.discussionPassed) ||
    Boolean(socraticEval?.passed) ||
    Boolean(existingVerification?.passed);

  const isStepUnlocked = (targetStep: LessonStep): boolean => {
    if (targetStep === 1) return true;
    if (targetStep === 2) return stage1Complete;
    if (targetStep === 3) return stage1Complete && stage2Complete;
    return stage1Complete && stage2Complete && stage3Complete;
  };

  const speakWithFemaleVoice = (text: string, customRate?: number) => {
    speakEnglish(text, {
      accent: audio.accent,
      rate: customRate ?? audio.rate,
      voicePreference: audio.voicePreference ?? 'female',
      preferredVoiceName: audio.preferredVoiceName,
      preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
    });
  };

  const persistDraft = (patch: Partial<LessonDraftProgress>) => {
    onSaveLessonDraft?.(lesson.id, {
      ...patch,
      lastStep: patch.lastStep ?? step,
    });
  };

  const handleNavigateStep = (targetStep: LessonStep) => {
    if (!isStepUnlocked(targetStep)) {
      playFeedbackTone('error', audio.soundEffects);
      setStepNoticeAr(
        targetStep === 2
          ? 'أجب عن نقاط الفهم التفاعلية في الفيديو (أو أكد إتمام المشاهدة) لفتح ملف الدراسة التفاعلي.'
          : targetStep === 3
            ? 'أكمل ٣ تمارين تفاعلية في كراسة الدرس (أو اعتمد الكراسة) لفتح المناقشة السقراطية والمكالمة الحية.'
            : 'أكمل المناقشة السقراطية أو المكالمة الصوتية الحية لفتح اختبار تقييم الدرس.',
      );
      return;
    }
    setStepNoticeAr(null);
    setStep(targetStep);
    persistDraft({ lastStep: targetStep });
  };

  keyboardShortcutRef.current = {
    isOpen,
    lessonId: lesson.id,
    linkedQuizId: lesson.linkedQuizId,
    step,
    liveVoiceOpen,
    renderMode,
    selectedWordPopupOpen: Boolean(selectedWordPopup),
    stage1Complete,
    stage2Complete,
    stage3Complete,
    hasNextSequentialLesson: Boolean(nextSequentialLesson && onOpenNextLesson),
    canUnlockStep: isStepUnlocked,
    navigateToStep: handleNavigateStep,
    markWorkbookStudied: () => onUpdateLessonGate?.(lesson.id, { workbookStudied: true }),
    launchQuiz: () => {
      if (!lesson.linkedQuizId) return;
      onUpdateLessonGate?.(lesson.id, { quizPassed: true, quizScorePct: 80 });
      onClose();
      onOpenQuiz(lesson.linkedQuizId);
    },
    openNextLesson: () => {
      if (nextSequentialLesson && onOpenNextLesson) {
        onOpenNextLesson(nextSequentialLesson);
      }
    },
    clearWordPopup: () => setSelectedWordPopup(null),
    closeModal: onClose,
  };

  // Stage 1 helpers
  const activeBundleItem = videoBundle[activeBundleIdx];
  const activeVideoEmbedUrl = activeBundleItem
    ? buildYouTubeEmbedAtTimeUrl(
        activeBundleItem.videoId,
        videoSeekSec ?? activeBundleItem.startSec,
        activeBundleItem.endSec,
      )
    : primaryVideoRes
      ? buildYouTubeEmbedUrl(primaryVideoRes)
      : '';

  const handleSelectCheckpoint = (cp: VideoCheckpointItem) => {
    const targetIdx = resolveCheckpointVideoIndex({ videoBundle }, cp);
    setActiveBundleIdx(targetIdx);
    setVideoSeekSec(cp.timeSec);
  };

  const handleAnswerCheckpoint = (cp: VideoCheckpointItem, optIdx: number) => {
    setCheckpointChoices((prev) => ({ ...prev, [cp.id]: optIdx }));
    const correct = optIdx === cp.correctIndex;
    playFeedbackTone(correct ? 'success' : 'error', audio.soundEffects);
    if (correct) {
      const nextPassed = passedCheckpointIds.includes(cp.id)
        ? passedCheckpointIds
        : [...passedCheckpointIds, cp.id];
      setPassedCheckpointIds(nextPassed);
      const reachedThreshold = nextPassed.length >= requiredCheckpointsCount;
      onUpdateLessonGate?.(lesson.id, {
        videoCheckpointsPassed: nextPassed,
        videoWatchedPct: reachedThreshold
          ? 100
          : Math.round((nextPassed.length / Math.max(1, videoCheckpoints.length)) * 100),
      });
      if (reachedThreshold) {
        persistDraft({ videoTakeawaysConfirmed: true });
      }
    }
  };

  // Stage 2 helpers
  const savedFsrsFrontSet = useMemo(() => {
    const set = new Set<string>();
    for (const c of fsrsCards ?? state?.fsrsCards ?? []) {
      set.add(c.frontEn.trim().toLowerCase());
    }
    return set;
  }, [fsrsCards, state?.fsrsCards]);

  const handleSaveWordToFsrs = (item: ClickableWordItem) => {
    const contrastStr = item.arabicContrastTip
      ? `${item.arabicContrastTip.pairLabel}: ${item.arabicContrastTip.tipAr}`
      : undefined;
    onAddFsrsCard?.({
      id: `fsrs-${item.id}`,
      frontEn: item.word,
      backAr: item.meaningAr,
      lessonId: lesson.id,
      kind: 'vocab',
      ipa: item.ipa,
      exampleEn: item.exampleEn,
      arabicContrastTip: contrastStr,
    });
    if (!masteredVocabIds.includes(item.id)) {
      onToggleVocabMastered(item.id);
    }
    setLocallySavedFsrsIds((prev) => ({
      ...prev,
      [item.id]: true,
      [item.word.toLowerCase()]: true,
    }));
    playFeedbackTone('success', audio.soundEffects);
  };

  const handleOpenWordBySurfaceText = (surfaceWord: string) => {
    if (!workbook) return;
    const clean = surfaceWord.toLowerCase().replace(/[^a-z']/g, '');
    if (!clean) return;
    const matched =
      workbook.clickableWordBank.find(
        (w) =>
          w.word.toLowerCase() === clean ||
          w.word.toLowerCase().split(/\s+/).includes(clean),
      ) ?? {
        id: `adhoc-${clean}`,
        word: surfaceWord.replace(/[.,!?;:"'()]/g, ''),
        ipa: `/${clean}/`,
        meaningAr: `كلمة من حوار الدرس "${lesson.titleAr}"`,
        exampleEn: surfaceWord,
        exampleAr: 'احفظها في بطاقات التكرار المتباعد FSRS للمراجعة.',
        partOfSpeech: 'phrase' as const,
      };
    setSelectedWordPopup(matched);
    speakWithFemaleVoice(matched.word, 0.85);
  };

  const renderClickableDialogueLine = (lineText: string, lineId: string) => {
    const tokens = lineText.split(/(\s+)/);
    return (
      <span dir="ltr" className="font-latin">
        {tokens.map((part, idx) => {
          if (/^\s+$/.test(part) || !/[A-Za-z]/.test(part)) {
            return <span key={`${lineId}-${idx}`}>{part}</span>;
          }
          const clean = part.toLowerCase().replace(/[^a-z']/g, '');
          const inBank = workbook?.clickableWordBank.some(
            (w) =>
              w.word.toLowerCase() === clean ||
              w.word.toLowerCase().split(/\s+/).includes(clean),
          );
          return (
            <button
              key={`${lineId}-${idx}`}
              type="button"
              onClick={() => handleOpenWordBySurfaceText(part)}
              className={`inline rounded px-0.5 transition-colors cursor-pointer ${
                inBank
                  ? 'underline decoration-primary decoration-2 underline-offset-4 font-bold text-primary hover:bg-primary-tint/50'
                  : 'hover:bg-surface-muted hover:text-primary'
              }`}
            >
              {part}
            </button>
          );
        })}
      </span>
    );
  };

  const handleDragEndSentenceBuilder = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setSortableTokens((items) => {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return items;
      return arrayMove(items, oldIndex, newIndex);
    });
    setBuilderLastChecked(null);
  };

  const handleTapSwapToken = (idx: number) => {
    setSortableTokens((items) => {
      if (items.length < 2) return items;
      const targetIdx = idx === items.length - 1 ? 0 : idx + 1;
      const next = arrayMove(items, idx, targetIdx);
      return next;
    });
    setBuilderLastChecked(null);
  };

  const handleCheckSentenceBuilder = () => {
    const item = workbook?.sentenceBuilderItems[builderItemIdx];
    if (!item) return;
    const built = normalizeSpeechWords(sortableTokens.map((t) => t.word).join(' ')).join(' ');
    const target = normalizeSpeechWords(item.targetSentenceEn).join(' ');
    const ok = Boolean(built) && built === target;
    setBuilderLastChecked(ok);
    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
    if (ok) {
      setBuilderSolvedIds((prev) => ({ ...prev, [item.id]: true }));
      persistDraft({ tapSolved: true });
      speakWithFemaleVoice(item.targetSentenceEn);
    }
  };

  const handleStartShadowingMic = async () => {
    const targetEn =
      workbook?.pimsleurRecallPrompt.targetResponseEn ?? lesson.dictationSentenceEn;
    if (listeningShadow) {
      try {
        speechRecRef.current?.stop();
      } catch {
        // Ignore
      }
      if (!speechRecRef.current && micMonitorRef.current) {
        const mon = await micMonitorRef.current.stop();
        const peak = Math.max(mon.peakLevelPct, micPeakRef.current);
        setShadowRecordedUrl(mon.audioUrl);
        setShadowDiag(diagnosePronunciationIssues(targetEn, '', peak));
        setPimsleurShadowSolved(true);
        setListeningShadow(false);
      }
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!micMonitorRef.current) {
      micMonitorRef.current = createMicAudioMonitor();
    }
    if (!Ctor && !micMonitorRef.current.isSupported) {
      setMicNoticeAr(
        'الميكروفون غير متاح في هذا المتصفح — يمكنك التحدث بصوت عالٍ ثم الضغط على «أتممت الاسترجاع الشفهي ».',
      );
      return;
    }

    setMicNoticeAr(null);
    setMicLevelPct(0);
    setMicPeakPct(0);
    micPeakRef.current = 0;
    setListeningShadow(true);

    const monStart = await micMonitorRef.current.start({
      onLevel: (lvl, peak) => {
        micPeakRef.current = peak;
        setMicLevelPct(lvl);
        setMicPeakPct(peak);
      },
    });

    if (!Ctor) {
      if (!monStart.started) {
        setListeningShadow(false);
        setMicNoticeAr(monStart.reasonAr ?? 'استخدم متصفح Chrome/Edge للتقييم الصوتي.');
      }
      return;
    }

    try {
      let handled = false;
      const rec = new Ctor();
      speechRecRef.current = rec;
      rec.lang = audio.accent;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = async (ev) => {
        handled = true;
        const spoken = ev.results?.[0]?.[0]?.transcript ?? '';
        const mon = micMonitorRef.current ? await micMonitorRef.current.stop() : null;
        const peak = Math.max(mon?.peakLevelPct ?? 0, micPeakRef.current);
        const diag = diagnosePronunciationIssues(targetEn, spoken, peak);
        setShadowRecordedUrl(mon?.audioUrl ?? null);
        setShadowDiag(diag);
        setPimsleurShadowSolved(true);
        onRecordPronunciationScore(`${lesson.id}-shadow`, diag.accuracyPct);
        persistDraft({ dictationSolved: true });
        playFeedbackTone(diag.accuracyPct >= 70 ? 'success' : 'step', audio.soundEffects);
        speechRecRef.current = null;
        setListeningShadow(false);
      };
      rec.onerror = async () => {
        if (handled) return;
        await micMonitorRef.current?.stop();
        speechRecRef.current = null;
        setListeningShadow(false);
        setMicNoticeAr('تعذر التقاط الصوت — يمكنك إعادة المحاولة أو تأكيد الاسترجاع الشفهي.');
      };
      rec.onend = async () => {
        if (!handled) {
          const mon = micMonitorRef.current ? await micMonitorRef.current.stop() : null;
          if (mon?.audioUrl || mon?.audioDetected) {
            setShadowRecordedUrl(mon.audioUrl);
            setShadowDiag(diagnosePronunciationIssues(targetEn, '', mon.peakLevelPct));
            setPimsleurShadowSolved(true);
          }
        }
        speechRecRef.current = null;
        setListeningShadow(false);
      };
      rec.start();
    } catch {
      await micMonitorRef.current?.stop();
      speechRecRef.current = null;
      setListeningShadow(false);
    }
  };

  // Brilliant discovery combination lookup (<100ms)
  const brilliantRule = useMemo(() => {
    if (!workbook) return undefined;
    const key = workbook.brilliantDiscovery.controls
      .map((c) => discoverySelections[c.id] ?? c.options[0]?.value ?? '')
      .join('+');
    return (
      workbook.brilliantDiscovery.previewRules.find((r) => r.combinationKey === key) ??
      workbook.brilliantDiscovery.previewRules[0]
    );
  }, [workbook, discoverySelections]);

  const activeWorkbookSummary = useMemo(() => {
    if (!workbook) return lesson.ruleExplanationAr;
    return `${workbook.titleEn} | Rule: ${workbook.grammarSummary.formulaPattern} | Key Words: ${workbook.clickableWordBank
      .slice(0, 6)
      .map((w) => w.word)
      .join(', ')}`;
  }, [workbook, lesson.ruleExplanationAr]);

  const lessonChatContext: StudyTask = {
    id: `classroom-${lesson.id}`,
    dayIndex: lesson.dayNumber,
    scheduledDate: state?.settings.currentDate ?? new Date().toISOString().slice(0, 10),
    slot: 'morning1',
    titleAr: lesson.titleAr,
    titleEn: lesson.titleEn,
    descriptionAr: `${lesson.goalAr} | ${lesson.correctFormEn}`,
    priority: 'high',
    estMinutes: workbook?.estimatedMinutes ?? 20,
    kind: 'practice',
    status: 'in_progress',
    completedEpisodes: [],
    completedMinutes: 0,
  };

  const handleSocraticCompleted = (evalRes: SocraticDiscussionEvaluation) => {
    setSocraticEval(evalRes);
    if (evalRes.passed) {
      onUpdateLessonGate?.(lesson.id, {
        discussionPassed: true,
        discussionTurns: evalRes.turnsEvaluated,
      });
      const handler = onRecordAiVerification ?? onSaveAiVerification;
      handler?.({
        lessonId: lesson.id,
        passed: true,
        scorePct: evalRes.scorePct,
        feedbackAr: evalRes.feedbackAr,
        correctedEn: lesson.correctFormEn,
        studentAnswerEn: evalRes.masteredConcepts.join(', ') || lesson.correctFormEn,
        verifiedAt: new Date().toISOString(),
      });
      playFeedbackTone('success', audio.soundEffects);
    }
    if (evalRes.recurringErrorTags.length > 0) {
      onRecordMemoryError?.({
        tag: evalRes.recurringErrorTags[0],
        exampleEn: lesson.commonMistakeEn,
        correctionEn: lesson.correctFormEn,
      });
    }
  };

  const isModalMode = renderMode === 'modal';

  return (
    <div
      className={
        isModalMode
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto animate-backdrop-fade'
          : 'w-full min-h-[75vh] space-y-4'
      }
      role={isModalMode ? 'dialog' : undefined}
      aria-modal={isModalMode ? 'true' : undefined}
      aria-labelledby="lesson-modal-title"
    >
      <div
        className={
          isModalMode
            ? 'studio-card w-full max-w-5xl max-h-[93vh] rounded-3xl flex flex-col overflow-hidden bg-surface animate-modal-pop'
            : 'studio-card min-h-[75vh] w-full rounded-3xl flex flex-col overflow-hidden bg-surface'
        }
      >
        {/* Focused Classroom Top Header */}
        <header className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6 border-b border-border-hairline bg-surface-muted/45">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={onClose}
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface"
              >
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>العودة للخطة</span>
              </button>
              <span className="studio-badge bg-primary text-primary-foreground border-primary tabular-nums">
                حجرة الدرس <bdi dir="ltr">{lesson.orderIndex} / 12</bdi> ·{' '}
                <bdi dir="ltr">{lesson.cefrLevel}</bdi>
              </span>
              <span className="studio-badge bg-surface text-ink border-border-hairline font-latin">
                <bdi dir="ltr">{lesson.titleEn}</bdi>
              </span>
              {isCompleted ? (
                <span className="studio-badge bg-success text-white border-success">
                  متقن
                </span>
              ) : null}
            </div>
            <h2
              id="lesson-modal-title"
              className="text-lg sm:text-2xl font-extrabold text-ink"
            >
              {lesson.titleAr}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">{lesson.goalAr}</p>
            <div className="pt-1 flex items-center gap-2.5 max-w-md">
              <AnimatedProgressBar
                valuePct={(step / 4) * 100}
                label="تقدم مراحل الحصة الدراسية"
                heightClass="h-2"
              />
              <span className="text-xs font-extrabold text-primary tabular-nums shrink-0">
                <bdi dir="ltr">{step}/4</bdi>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (onStartLiveVoiceCall) {
                  onStartLiveVoiceCall(lesson);
                } else {
                  setLiveVoiceOpen(true);
                }
              }}
              className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-3.5 text-xs"
            >
              <PhoneCall className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>ابدأ مكالمة صوتية حية</span>
            </button>
            <button
              type="button"
              data-tour="lesson-tour-btn"
              onClick={() => {
                lessonTourAutoLaunchedRef.current = true;
                startLessonStepTour(step, { lessonOrderIndex: lesson.orderIndex });
              }}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface border-primary-border text-primary"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>جولة الخطوة</span>
            </button>
            {isModalMode ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق حجرة الدرس"
                className="studio-btn studio-btn-ghost min-h-[40px] min-w-[40px] p-2 rounded-xl"
              >
                <X className="h-5 w-5" />
              </button>
            ) : null}
          </div>
        </header>

        {/* Strict 4-Stage Linear Stepper */}
        <nav
          aria-label="مراحل الحصة الدراسية الأربعة"
          data-tour="lesson-stepper-tabs"
          className="px-4 sm:px-6 py-3.5 border-b border-border-hairline bg-surface space-y-2.5"
        >
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {([1, 2, 3, 4] as const).map((n) => {
              const unlocked = isStepUnlocked(n);
              return (
                <div
                  key={n}
                  className={`h-1.5 rounded-full transition-colors ${
                    step === n
                      ? 'bg-primary'
                      : unlocked && step > n
                        ? 'bg-success'
                        : unlocked
                          ? 'bg-primary-border'
                          : 'bg-surface-subtle'
                  }`}
                />
              );
            })}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {(
              [
                { n: 1 as LessonStep, label: '١. حزمة الفيديوهات التفاعلية' },
                { n: 2 as LessonStep, label: '٢. ملف الدراسة والـ PDF' },
                { n: 3 as LessonStep, label: '٣. المناقشة والمكالمة الحية' },
                { n: 4 as LessonStep, label: '٤. اختبار تقييم الدرس' },
              ] as const
            ).map((item) => {
              const unlocked = isStepUnlocked(item.n);
              const active = step === item.n;
              return (
                <button
                  key={item.n}
                  type="button"
                  disabled={!unlocked}
                  aria-disabled={!unlocked}
                  data-step-tab={item.n}
                  data-locked={!unlocked ? 'true' : 'false'}
                  onClick={() => handleNavigateStep(item.n)}
                  aria-current={active ? 'step' : undefined}
                  className={`studio-btn min-h-[44px] w-full py-2 px-3 text-xs sm:text-sm justify-between ${
                    active
                      ? 'is-selected font-extrabold'
                      : unlocked
                        ? 'bg-surface text-ink border-border-strong'
                        : ''
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {unlocked ? (
                    item.n > 1 ? (
                      <Unlock className="h-3.5 w-3.5 text-success shrink-0" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    )
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-ink-muted shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Classroom Stage Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div key={step} className="space-y-5 animate-tab-enter">
            {stepNoticeAr ? (
              <div className="rounded-xl border border-warning-border bg-warning-tint px-4 py-3 text-xs font-bold text-ink">
                {stepNoticeAr}
              </div>
            ) : null}

            {/* ==============================================================
                STAGE 1: Multi-Video Bundle + Edpuzzle Checkpoints
                ============================================================== */}
            {step === 1 ? (
              <div className="space-y-5">
                <div className="rounded-2xl border border-primary-border bg-primary-tint/25 p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                      <Film className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                      <span>المرحلة ١: حزمة الفيديوهات التفاعلية (عربي تأسيسي + معلم أجنبي)</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-muted">
                      شاهد الشرح ثم أجب عن نقاط الفهم التفاعلية (<bdi dir="ltr">Edpuzzle Checkpoints</bdi>) لفتح ملف الدراسة التفاعلي.
                    </p>
                  </div>
                  <span className="studio-badge bg-surface text-primary border-primary-border tabular-nums">
                    نقاط الفهم المجتازة: <bdi dir="ltr">{passedCheckpointIds.length}/{videoCheckpoints.length || 1}</bdi>
                  </span>
                </div>

                {/* Video Bundle Tabs */}
                {videoBundle.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {videoBundle.map((item, idx) => {
                      const active = activeBundleIdx === idx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setActiveBundleIdx(idx);
                            setVideoSeekSec(undefined);
                          }}
                          aria-pressed={active}
                          className={`studio-card studio-card-interactive p-3.5 text-start space-y-1.5 ${
                            active ? 'is-selected' : 'bg-surface'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[10px]">
                              {BUNDLE_ROLE_LABELS[item.role]}
                            </span>
                            <span className="text-[11px] font-bold text-ink-muted tabular-nums">
                              ~{item.estMinutes} د
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-extrabold text-ink line-clamp-2">
                            {item.titleAr}
                          </p>
                          <p className="text-[11px] text-ink-muted truncate">
                            {item.channel} · {item.accentLabelAr}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Video Player */}
                  <div className="lg:col-span-7 space-y-3" data-tour="lesson-step1-video">
                    {activeVideoEmbedUrl ? (
                      <div className="studio-card overflow-hidden">
                        <div className="aspect-video w-full bg-slate-950">
                          <iframe
                            key={activeVideoEmbedUrl}
                            src={activeVideoEmbedUrl}
                            title={activeBundleItem?.titleAr ?? lesson.titleAr}
                            className="h-full w-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                          />
                        </div>
                        <div className="p-4 space-y-2 bg-surface-muted/35">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-ink">
                              {activeBundleItem?.titleAr ?? primaryVideoRes?.titleAr}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <a
                                href={
                                  activeBundleItem?.youtubeUrl ??
                                  primaryVideoRes?.youtubeUrl ??
                                  'https://www.youtube.com'
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="studio-btn py-1 px-2.5 text-xs"
                              >
                                <ExternalLink className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                <span>فتح في يوتيوب</span>
                              </a>
                              {activeBundleItem?.linkedResourceId || primaryVideoRes?.id ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenResourceVideo(
                                      activeBundleItem?.linkedResourceId ?? primaryVideoRes!.id,
                                    )
                                  }
                                  className="studio-btn py-1 px-2.5 text-xs"
                                >
                                  <span>استوديو الفيديو</span>
                                </button>
                              ) : null}
                            </div>
                          </div>
                          {activeBundleItem?.focusSummaryAr ? (
                            <p className="text-xs text-ink-muted">
                               {activeBundleItem.focusSummaryAr}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    ) : null}

                    {lesson.videoTakeawaysAr && lesson.videoTakeawaysAr.length > 0 ? (
                      <div className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 space-y-2">
                        <p className="text-xs font-extrabold text-ink">
                          خلاصات التركيز أثناء المشاهدة:
                        </p>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-ink-muted">
                          {lesson.videoTakeawaysAr.map((tip, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </div>

                  {/* Edpuzzle Interactive Checkpoints Column */}
                  <div className="lg:col-span-5 space-y-3" data-tour="lesson-step1-edpuzzle">
                    <div className="studio-card p-4 space-y-3 border-primary-border/70">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-ink flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                          <span>
                            نقاط الفهم التفاعلية (<bdi dir="ltr">Edpuzzle Checkpoints</bdi>)
                          </span>
                        </h4>
                        <span className="text-[11px] font-bold text-primary tabular-nums">
                          {passedCheckpointIds.length} / {videoCheckpoints.length}
                        </span>
                      </div>

                      {videoCheckpoints.map((cp, idx) => {
                        const chosen = checkpointChoices[cp.id];
                        const isPassed = passedCheckpointIds.includes(cp.id);
                        const mins = Math.floor(cp.timeSec / 60);
                        const secs = String(cp.timeSec % 60).padStart(2, '0');

                        return (
                          <div
                            key={cp.id}
                            className={`rounded-xl border p-3.5 space-y-2.5 ${
                              isPassed
                                ? 'border-success-border bg-success-tint/25'
                                : 'border-border-hairline bg-surface-muted/35'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => handleSelectCheckpoint(cp)}
                                className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px] tabular-nums cursor-pointer"
                              >
                                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>
                                  اقفز إلى <bdi dir="ltr">{mins}:{secs}</bdi> (نقطة {idx + 1})
                                </span>
                              </button>
                              {isPassed ? (
                                <span className="studio-badge bg-success text-white border-success text-[10px]">
                                  تم الاجتياز
                                </span>
                              ) : null}
                            </div>

                            <EnglishQuestionHeader
                              questionEn={cp.promptEn}
                              promptAr={cp.explanationAr}
                              hintEn={cp.explanationEn}
                              audio={audio}
                              resetKey={`${lesson.id}-${cp.id}`}
                              compact
                            />

                            <div dir="ltr" className="space-y-1.5">
                              {cp.options.map((opt, oIdx) => {
                                const pickedThis = chosen === oIdx;
                                const rightOpt = oIdx === cp.correctIndex;
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() => handleAnswerCheckpoint(cp, oIdx)}
                                    className={`studio-card-interactive w-full p-2.5 text-xs font-latin font-semibold text-start flex items-center justify-between gap-2 ${
                                      pickedThis && rightOpt
                                        ? 'border-success bg-success-tint/40 text-success'
                                        : pickedThis && !rightOpt
                                          ? 'border-danger bg-danger-tint/40 text-danger'
                                          : 'bg-surface text-ink'
                                    }`}
                                  >
                                    <bdi dir="ltr">{opt}</bdi>
                                    {pickedThis && rightOpt ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    ) : null}
                                  </button>
                                );
                              })}
                            </div>

                            {chosen !== undefined ? (
                              <p className="text-xs text-ink leading-relaxed pt-1 border-t border-border-hairline">
                                 {cp.explanationAr}
                              </p>
                            ) : null}
                          </div>
                        );
                      })}

                      <div className="pt-2 border-t border-border-hairline flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setStage1ManualConfirmed(true);
                            persistDraft({ videoTakeawaysConfirmed: true });
                            onUpdateLessonGate?.(lesson.id, { videoWatchedPct: 100 });
                            playFeedbackTone('step', audio.soundEffects);
                          }}
                          className={`studio-btn min-h-[42px] text-xs ${
                            stage1Complete ? 'is-selected' : 'bg-surface'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>
                            {stage1Complete
                              ?'تم فتح ملف الدراسة التفاعلي'
                              : 'أنهيت المشاهدة وأؤكد فهمي'}
                          </span>
                        </button>

                        {stage1Complete ? (
                          <button
                            type="button"
                            onClick={() => handleNavigateStep(2)}
                            className="studio-btn studio-btn-primary min-h-[42px] px-4 text-xs sm:text-sm"
                          >
                            <span>انتقل لملف الدراسة والـ PDF</span>
                            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <PrimaryEnterKeyHint />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* ==============================================================
                STAGE 2: Interactive Study Workbook & PDF
                ============================================================== */}
            {step === 2 ? (
              <div className="space-y-6">
                {/* Workbook Top Bar + Download PDF Button */}
                <div
                  data-tour="lesson-step2-workbook"
                  className="rounded-2xl border border-primary-border bg-primary-tint/30 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
                        المرحلة ٢ · ملف الدراسة التفاعلي
                      </span>
                      <span className="studio-badge bg-surface text-ink border-border-hairline text-xs tabular-nums">
                        التمارين المنجزة: <bdi dir="ltr">{stage2DrillsScoreCount} / 4</bdi>
                      </span>
                    </div>
                    <h3 className="text-base sm:text-xl font-extrabold text-ink">
                      {workbook?.titleAr ?? lesson.ruleTitleAr}
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-muted">
                      {workbook?.coreGoalAr ?? lesson.goalAr}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {workbook ? (
                      <button
                        type="button"
                        onClick={() => {
                          downloadWorkbookPdf(workbook);
                          setPdfDownloadedNotice(true);
                          playFeedbackTone('success', audio.soundEffects);
                        }}
                        className="studio-btn studio-btn-primary min-h-[44px] px-4 text-xs sm:text-sm"
                      >
                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>تحميل ملف الدراسة PDF</span>
                      </button>
                    ) : null}
                    {prescribedBook ? (
                      <a
                        href={prescribedBook.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="studio-btn min-h-[44px] px-3.5 text-xs bg-surface"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                        <span>{prescribedBook.sourceName}</span>
                      </a>
                    ) : null}
                    {prescribedBook && onToggleBookRead ? (
                      <button
                        type="button"
                        onClick={() => onToggleBookRead(prescribedBook.id)}
                        className={`studio-btn min-h-[44px] px-3 text-xs ${
                          isPrescribedBookRead ? 'is-selected' : 'bg-surface'
                        }`}
                      >
                        <span>{isPrescribedBookRead ?'قُرئ الكتاب':'تمت قراءة الكتاب'}</span>
                      </button>
                    ) : null}
                  </div>
                </div>

                {pdfDownloadedNotice ? (
                  <div
                    role="status"
                    className="rounded-xl border border-success-border bg-success-tint/40 px-4 py-2.5 text-xs font-bold text-success"
                  >
                     تم إنشاء وتحميل ملف الدراسة بصيغة PDF بنجاح (<bdi dir="ltr">{workbook?.lessonId}-workbook.pdf</bdi>)!
                  </div>
                ) : null}

                {/* Lesson 1 A-Z Interactive Explorer */}
                {lesson.orderIndex === 1 ? (
                  <details
                    open
                    className="rounded-2xl border border-primary-border/70 bg-surface p-4 space-y-3"
                  >
                    <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 min-h-[40px]">
                      <span className="text-sm sm:text-base font-extrabold text-ink">
                         مستكشف الحروف التفاعلي (<bdi dir="ltr">A–Z</bdi>) — اضغط أي حرف لتسمع نطقه
                      </span>
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                        الحروف المتحركة: <bdi dir="ltr">A E I O U</bdi>
                      </span>
                    </summary>
                    <div dir="ltr" className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-2 pt-1">
                      {ALPHABET_LETTERS.map((item) => (
                        <button
                          key={item.letter}
                          type="button"
                          onClick={() =>
                            speakWithFemaleVoice(`${item.letter}. ${item.sampleWordEn}`, 0.78)
                          }
                          className={`min-h-[52px] rounded-xl border p-2 text-center cursor-pointer transition-colors ${
                            item.isVowel
                              ? 'border-primary bg-primary-tint/50 text-primary'
                              : 'border-border-hairline bg-surface-muted/45 text-ink'
                          }`}
                        >
                          <span className="block text-base font-extrabold font-latin">
                            {item.letter}
                          </span>
                          <span className="block text-[10px] font-semibold text-ink-muted truncate">
                            {item.phoneticAr}
                          </span>
                        </button>
                      ))}
                    </div>
                  </details>
                ) : null}

                {/* 1. Grammar Summary + Brilliant.org Active Discovery Manipulator */}
                {workbook ? (
                  <section
                    className="studio-card p-5 space-y-4 border-primary-border/70"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                          Brilliant.org Active Discovery · الاستكشاف التفاعلي للقاعدة
                        </span>
                        <h4 className="text-base sm:text-lg font-extrabold text-ink mt-1">
                          {workbook.brilliantDiscovery.conceptTitleAr}
                        </h4>
                      </div>
                      <span
                        dir="ltr"
                        className="studio-badge bg-surface-muted text-ink border-border-hairline font-latin text-xs"
                      >
                        {workbook.grammarSummary.formulaPattern}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {workbook.grammarSummary.explanationAr}
                    </p>

                    {/* Interactive Controls (<100ms instant syntax preview) */}
                    <div className="rounded-2xl border border-primary-border bg-primary-tint/20 p-4 space-y-3.5">
                      <p dir="ltr" className="text-xs sm:text-sm font-latin font-bold text-ink">
                        {workbook.brilliantDiscovery.promptEn}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {workbook.brilliantDiscovery.controls.map((ctrl) => {
                          const currentVal =
                            discoverySelections[ctrl.id] ?? ctrl.options[0]?.value;
                          return (
                            <div key={ctrl.id} className="space-y-1.5">
                              <span className="text-xs font-extrabold text-ink block">
                                {ctrl.labelAr} (<bdi dir="ltr">{ctrl.labelEn}</bdi>)
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {ctrl.options.map((opt) => {
                                  const selected = currentVal === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      aria-pressed={selected}
                                      onClick={() =>
                                        setDiscoverySelections((prev) => ({
                                          ...prev,
                                          [ctrl.id]: opt.value,
                                        }))
                                      }
                                      className={`studio-btn py-1.5 px-3 text-xs ${
                                        selected ? 'is-selected' : 'bg-surface'
                                      }`}
                                    >
                                      <bdi dir="ltr">{opt.labelEn}</bdi> · {opt.labelAr}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {brilliantRule ? (
                        <div className="rounded-xl border border-primary-border bg-surface p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p dir="ltr" className="text-base sm:text-lg font-extrabold font-latin text-primary">
                              {brilliantRule.outputEn}
                            </p>
                            <button
                              type="button"
                              onClick={() => speakWithFemaleVoice(brilliantRule.outputEn)}
                              className="studio-btn studio-btn-primary py-1.5 px-3 text-xs shrink-0"
                            >
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>اسمع التركيب</span>
                            </button>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-ink">
                            {brilliantRule.translationAr}
                          </p>
                          <p className="text-xs text-ink-muted">
                             {brilliantRule.explanationAr} (<bdi dir="ltr" className="font-latin">{brilliantRule.explanationEn}</bdi>)
                          </p>
                        </div>
                      ) : null}

                      {/* Smart Distractor Diagnostic */}
                      <div className="rounded-xl border border-border-hairline bg-surface p-3.5 space-y-2.5">
                        <p dir="ltr" className="text-xs sm:text-sm font-bold font-latin text-ink">
                          Quick Check: {workbook.brilliantDiscovery.diagnosticQuestion.promptEn}
                        </p>
                        <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {workbook.brilliantDiscovery.diagnosticQuestion.options.map((opt, idx) => {
                            const picked = discoveryDiagChoice === idx;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setDiscoveryDiagChoice(idx);
                                  playFeedbackTone(
                                    opt.isCorrect ? 'success' : 'error',
                                    audio.soundEffects,
                                  );
                                }}
                                className={`studio-card-interactive p-2.5 text-xs font-latin font-semibold text-start ${
                                  picked
                                    ? opt.isCorrect
                                      ? 'border-success bg-success-tint/40 text-success'
                                      : 'border-danger bg-danger-tint/40 text-danger'
                                    : 'bg-surface-muted/40 text-ink'
                                }`}
                              >
                                <bdi dir="ltr">{opt.labelEn}</bdi>
                              </button>
                            );
                          })}
                        </div>
                        {discoveryDiagChoice !== null ? (
                          <p className="text-xs font-semibold text-ink pt-1">
                            {workbook.brilliantDiscovery.diagnosticQuestion.options[discoveryDiagChoice]?.distractorHintAr}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {/* Common Mistake vs Correct Form */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-xl border border-danger-border bg-danger-tint/40 p-3 space-y-1">
                        <span className="text-xs font-extrabold text-danger">
                           خطأ شائع تجنّبه:
                        </span>
                        <p dir="ltr" className="text-sm font-bold font-latin text-ink">
                          {workbook.grammarSummary.commonMistake.wrongEn}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {workbook.grammarSummary.commonMistake.whyAr}
                        </p>
                      </div>
                      <div className="rounded-xl border border-success-border bg-success-tint/40 p-3 space-y-1">
                        <span className="text-xs font-extrabold text-success">
                           الصياغة السليمة:
                        </span>
                        <p dir="ltr" className="text-sm font-bold font-latin text-ink">
                          {workbook.grammarSummary.commonMistake.correctEn}
                        </p>
                      </div>
                    </div>
                  </section>
                ) : null}

                {/* 2. Mango + Babbel Color-Coded Semantic Chunks */}
                {workbook ? (
                  <section className="studio-card p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                          Mango + Babbel · التجزئة اللونية لمعاني الجملة
                        </span>
                        <h4 className="text-base font-extrabold text-ink mt-1">
                          افهم كيف تبني الإنجليزية الجملة (مقارنة المعنى الحرفي بالمعنى الطبيعي)
                        </h4>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(['subject', 'verb', 'connector', 'object', 'filler'] as SemanticRole[]).map(
                          (role) => (
                            <span
                              key={role}
                              className={`studio-badge text-[10px] ${SEMANTIC_ROLE_STYLES[role].badgeClass}`}
                            >
                              {SEMANTIC_ROLE_STYLES[role].labelAr}
                            </span>
                          ),
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {workbook.semanticChunks.map((chunk) => (
                        <div
                          key={chunk.id}
                          className="rounded-2xl border border-border-hairline bg-surface-muted/35 p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span dir="ltr" className="text-xs font-extrabold font-latin text-primary">
                              {chunk.titleEn}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                speakWithFemaleVoice(
                                  chunk.tokens.map((t) => t.textEn).join(' '),
                                )
                              }
                              className="studio-btn py-1 px-2.5 text-xs bg-surface"
                            >
                              <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                              <span>استمع</span>
                            </button>
                          </div>

                          <div dir="ltr" className="flex flex-wrap items-stretch gap-2">
                            {chunk.tokens.map((tok, tIdx) => (
                              <div
                                key={`${chunk.id}-t-${tIdx}`}
                                className={`rounded-xl border px-2.5 py-1.5 text-center space-y-0.5 ${
                                  SEMANTIC_ROLE_STYLES[tok.role].badgeClass
                                }`}
                              >
                                <span className="block text-sm font-extrabold font-latin">
                                  {tok.textEn}
                                </span>
                                <span dir="rtl" className="block text-[10px] font-semibold opacity-90">
                                  {tok.literalAr}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="rounded-xl bg-surface border border-border-hairline px-3 py-2 text-xs space-y-0.5">
                            <p className="font-bold text-ink">
                              المعنى العربي الطبيعي: {chunk.naturalAr}
                            </p>
                            <p dir="ltr" className="text-ink-muted font-latin">
                              {chunk.usageContextEn}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* 3. Click-to-Save Reader (LingQ + Language Reactor) + Dialogue & Word Bank */}
                {workbook ? (
                  <section
                    data-tour="lesson-step2-fsrs"
                    className="studio-card p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                          LingQ + Language Reactor · القارئ التفاعلي وحفظ الكلمات FSRS
                        </span>
                        <h4 className="text-base font-extrabold text-ink mt-1">
                          اضغط على أي كلمة في الحوار أو بنك الكلمات لسماعها وحفظها في ذاكرتك
                        </h4>
                      </div>
                      <span className="text-xs font-bold text-ink-muted">
                        مشهد: {workbook.dialogueScript.sceneTitleAr}
                      </span>
                    </div>

                    {/* Interactive Dialogue Script */}
                    <div className="rounded-2xl border border-border-hairline bg-surface-muted/35 p-4 space-y-2.5">
                      {workbook.dialogueScript.lines.map((line) => (
                        <div
                          key={line.id}
                          className="rounded-xl border border-border-hairline bg-surface p-3 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                                {line.speaker}
                              </span>
                              <div className="text-sm sm:text-base">
                                {renderClickableDialogueLine(line.textEn, line.id)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakWithFemaleVoice(line.textEn)}
                              className="studio-btn py-1 px-2 text-xs shrink-0"
                            >
                              <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="text-xs text-ink-muted">{line.naturalAr}</p>
                        </div>
                      ))}
                    </div>

                    {/* Clickable Word Bank Chips */}
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-ink">
                        بنك كلمات الدرس (اضغط لفتح بطاقة النطق والحفظ في FSRS):
                      </p>
                      <div dir="ltr" className="flex flex-wrap gap-2">
                        {workbook.clickableWordBank.map((item) => {
                          const isSaved =
                            Boolean(locallySavedFsrsIds[item.id]) ||
                            savedFsrsFrontSet.has(item.word.trim().toLowerCase());
                          const isHeard = heardVocabIds.includes(item.id);
                          const selected = selectedWordPopup?.id === item.id;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSelectedWordPopup(item);
                                if (!isHeard) {
                                  setHeardVocabIds((prev) => [...prev, item.id]);
                                }
                                speakWithFemaleVoice(item.word, 0.85);
                              }}
                              className={`studio-btn py-1.5 px-3 text-xs font-latin font-bold ${
                                selected
                                  ? 'is-selected'
                                  : isSaved
                                    ? 'border-success-border bg-success-tint/35 text-success'
                                    : 'bg-surface'
                              }`}
                            >
                              <span>{item.word}</span>
                              <span className="text-[10px] opacity-75">{item.ipa}</span>
                              {isSaved ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Compact Click-to-Save Word Popover Card */}
                    {selectedWordPopup ? (
                      <div
                        role="region"
                        aria-label="تفاصيل الكلمة وحفظها في FSRS"
                        className="rounded-2xl border-2 border-primary bg-surface p-4 space-y-3 shadow-md animate-celebrate"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span dir="ltr" className="text-lg font-extrabold font-latin text-ink">
                                {selectedWordPopup.word}
                              </span>
                              <span dir="ltr" className="studio-badge bg-primary-tint text-primary border-primary-border font-latin text-xs">
                                {selectedWordPopup.ipa}
                              </span>
                              <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-[10px]">
                                {selectedWordPopup.partOfSpeech}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-primary">
                              {selectedWordPopup.meaningAr}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedWordPopup(null)}
                            aria-label="إغلاق تفاصيل الكلمة"
                            className="studio-btn studio-btn-ghost p-1.5 text-xs"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="rounded-xl bg-surface-muted/40 border border-border-hairline p-3 space-y-1">
                          <p dir="ltr" className="text-xs sm:text-sm font-latin font-semibold text-ink">
                            {selectedWordPopup.exampleEn}
                          </p>
                          <p className="text-xs text-ink-muted">{selectedWordPopup.exampleAr}</p>
                        </div>

                        {selectedWordPopup.arabicContrastTip ? (
                          <div className="rounded-xl border border-warning-border bg-warning-tint/40 p-3 text-xs space-y-0.5">
                            <p className="font-extrabold text-warning-hover">
                               تنبيه مخرج الصوت العربي (<bdi dir="ltr">{selectedWordPopup.arabicContrastTip.pairLabel}</bdi>):
                            </p>
                            <p className="text-ink">{selectedWordPopup.arabicContrastTip.tipAr}</p>
                          </div>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              speakWithFemaleVoice(
                                `${selectedWordPopup.word}. ${selectedWordPopup.exampleEn}`,
                              )
                            }
                            className="studio-btn py-1.5 px-3 text-xs"
                          >
                            <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            <span>استمع للنطق</span>
                          </button>
                          <a
                            href={buildWorkbookYouGlishUrl(selectedWordPopup.word)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="studio-btn py-1.5 px-3 text-xs"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            <span>YouGlish</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleSaveWordToFsrs(selectedWordPopup)}
                            className={`studio-btn ms-auto py-1.5 px-4 text-xs ${
                              locallySavedFsrsIds[selectedWordPopup.id] ||
                              savedFsrsFrontSet.has(selectedWordPopup.word.trim().toLowerCase())
                                ? 'is-selected'
                                : 'studio-btn-primary'
                            }`}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {locallySavedFsrsIds[selectedWordPopup.id] ||
                              savedFsrsFrontSet.has(selectedWordPopup.word.trim().toLowerCase())
                                ?'محفوظ في ذاكرتي FSRS'
                                : 'احفظ في ذاكرتي FSRS'}
                            </span>
                          </button>
                        </div>
                      </div>
                    ) : null}

                    {/* YouGlish Target Phrases Bar */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs font-bold text-ink-muted">
                        عبارات للاستماع من متحدثين أصليين (<bdi dir="ltr">YouGlish</bdi>):
                      </span>
                      {workbook.youglishPhrases.map((yp) => (
                        <a
                          key={yp.phrase}
                          href={yp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={yp.focusNoteAr}
                          className="studio-btn py-1 px-2.5 text-xs font-latin"
                        >
                          <bdi dir="ltr">{yp.phrase}</bdi>
                          <ExternalLink className="h-3 w-3 text-primary" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* 4. The 4 Interactive Micro-Drills */}
                {workbook ? (
                  <div data-tour="lesson-step2-drills" className="space-y-5">
                    {/* Drill 1: @dnd-kit/core Sentence Builder */}
                    {workbook.sentenceBuilderItems[builderItemIdx] ? (() => {
                      const sbItem = workbook.sentenceBuilderItems[builderItemIdx];
                      const solved = Boolean(builderSolvedIds[sbItem.id]);
                      return (
                        <section className="studio-card p-5 space-y-3.5 border-primary-border/70">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-sm sm:text-base font-extrabold text-ink">
                               التدريب ١: بناء الجملة بالسحب أو النقر (<bdi dir="ltr">@dnd-kit Sentence Builder</bdi>)
                            </h4>
                            {solved ? (
                              <span className="studio-badge bg-success text-white border-success text-xs">
                                صحيح
                              </span>
                            ) : null}
                          </div>

                          <p dir="ltr" className="text-xs sm:text-sm font-bold font-latin text-ink">
                            {sbItem.instructionEn}
                          </p>
                          <p className="text-xs text-ink-muted">
                            المعنى: {sbItem.translationAr} · اسحب الكلمات لإعادة ترتيبها (أو اضغط على الكلمة لنقلها).
                          </p>

                          <DndContext
                            sensors={dndSensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEndSentenceBuilder}
                          >
                            <SortableContext
                              items={sortableTokens.map((t) => t.id)}
                              strategy={horizontalListSortingStrategy}
                            >
                              <div
                                dir="ltr"
                                className="min-h-14 rounded-xl border-2 border-dashed border-primary-border bg-surface-muted/40 p-3 flex flex-wrap items-center gap-2"
                              >
                                {sortableTokens.map((tok, idx) => (
                                  <SortableWordToken
                                    key={tok.id}
                                    item={tok}
                                    onClick={() => handleTapSwapToken(idx)}
                                  />
                                ))}
                              </div>
                            </SortableContext>
                          </DndContext>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={handleCheckSentenceBuilder}
                              className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm"
                            >
                              تحقق من ترتيب الجملة
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSortableTokens(
                                  sbItem.shuffledTokens.map((word, idx) => ({
                                    id: `${sbItem.id}-reset-${idx}-${word}`,
                                    word,
                                  })),
                                )
                              }
                              className="studio-btn py-2 px-3 text-xs"
                            >
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>إعادة ضبط</span>
                            </button>
                            {workbook.sentenceBuilderItems.length > 1 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setBuilderItemIdx(
                                    (i) => (i + 1) % workbook.sentenceBuilderItems.length,
                                  )
                                }
                                className="studio-btn py-2 px-3 text-xs ms-auto"
                              >
                                جملة أخرى ({builderItemIdx + 1}/{workbook.sentenceBuilderItems.length})
                              </button>
                            ) : null}
                          </div>

                          {builderLastChecked !== null ? (
                            <p
                              role="status"
                              className={`text-xs font-bold ${
                                builderLastChecked ? 'text-success' : 'text-warning-hover'
                              }`}
                            >
                              {builderLastChecked
                                ?`ممتاز! ${sbItem.targetSentenceEn}`
                                : `حاول ترتيب الكلمات مجدداً — تلميح: ${sbItem.hintEn}`}
                            </p>
                          ) : null}
                        </section>
                      );
                    })() : null}

                    {/* Drill 2: Audio Cloze (Clozemaster) */}
                    <section className="studio-card p-5 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-ink">
                           التدريب ٢: الإكمال السمعي (<bdi dir="ltr">Clozemaster Audio Cloze</bdi>)
                        </h4>
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border text-xs tabular-nums">
                          {clozeSolvedCount} / {workbook.audioClozeItems.length}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {workbook.audioClozeItems.map((cItem) => {
                          const chosenWord = clozeChoices[cItem.id];
                          const isSolved = Boolean(clozeSolvedIds[cItem.id]);
                          const options = [cItem.missingWord, ...cItem.distractors].sort();
                          return (
                            <div
                              key={cItem.id}
                              className={`rounded-xl border p-3.5 space-y-2.5 ${
                                isSolved
                                  ? 'border-success-border bg-success-tint/25'
                                  : 'border-border-hairline bg-surface-muted/35'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p dir="ltr" className="text-sm font-bold font-latin text-ink">
                                  {cItem.maskedSentenceEn}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => speakWithFemaleVoice(cItem.spokenSentenceEn, 0.85)}
                                  aria-label="اسمع الجملة"
                                  className="studio-btn py-1 px-2 text-xs shrink-0"
                                >
                                  <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                </button>
                              </div>
                              <p className="text-xs text-ink-muted">{cItem.meaningAr}</p>
                              <div dir="ltr" className="flex flex-wrap gap-1.5">
                                {options.map((opt) => {
                                  const picked = chosenWord === opt;
                                  const right = opt === cItem.missingWord;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => {
                                        setClozeChoices((prev) => ({ ...prev, [cItem.id]: opt }));
                                        playFeedbackTone(
                                          right ? 'success' : 'error',
                                          audio.soundEffects,
                                        );
                                        if (right) {
                                          setClozeSolvedIds((prev) => ({
                                            ...prev,
                                            [cItem.id]: true,
                                          }));
                                        }
                                      }}
                                      className={`studio-btn py-1 px-3 text-xs font-latin font-bold ${
                                        picked
                                          ? right
                                            ? 'border-success bg-success-tint text-success'
                                            : 'border-danger bg-danger-tint text-danger'
                                          : 'bg-surface'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* Drill 3: WhatsApp-Style Branching Dialogue (Busuu) */}
                    <section className="studio-card p-5 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-ink flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>
                             التدريب ٣: محادثة تفاعلية متشعبة (<bdi dir="ltr">Busuu Branching Chat</bdi>)
                          </span>
                        </h4>
                        <span className="studio-badge bg-surface-muted text-ink border-border-hairline text-xs">
                          {workbook.branchingDialogue.partnerName} · {workbook.branchingDialogue.partnerRoleEn}
                        </span>
                      </div>

                      <div className="rounded-2xl border border-border-hairline bg-canvas/70 p-4 space-y-3">
                        {/* Opening Partner Message */}
                        <div className="flex justify-end">
                          <div className="max-w-md rounded-2xl border border-border-hairline bg-surface p-3 text-xs sm:text-sm space-y-1">
                            <p className="text-[10px] font-bold text-primary">
                              {workbook.branchingDialogue.partnerName}
                            </p>
                            <p dir="ltr" className="font-latin font-semibold text-ink">
                              {workbook.branchingDialogue.openingMessageEn}
                            </p>
                          </div>
                        </div>

                        {/* Completed Dialogue Bubbles */}
                        {branchHistory.map((h) => (
                          <div key={h.turnId} className="space-y-2">
                            <div className="flex justify-end">
                              <div className="max-w-md rounded-2xl border border-border-hairline bg-surface p-3 text-xs sm:text-sm">
                                <p dir="ltr" className="font-latin font-semibold text-ink">
                                  {h.partnerPromptEn}
                                </p>
                              </div>
                            </div>
                            <div className="flex justify-start">
                              <div className="max-w-md rounded-2xl bg-primary text-primary-foreground p-3 text-xs sm:text-sm space-y-1">
                                <p dir="ltr" className="font-latin font-bold">
                                  {h.chosenTextEn}
                                </p>
                                <p className="text-[11px] opacity-90">{h.coachNoteAr}</p>
                              </div>
                            </div>
                            <div className="flex justify-end">
                              <div className="max-w-md rounded-2xl border border-primary-border bg-primary-tint/25 p-3 text-xs sm:text-sm">
                                <p dir="ltr" className="font-latin text-ink">
                                  {h.reactionEn}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Active Turn Choices */}
                        {workbook.branchingDialogue.turns[branchTurnIdx] && !branchDone ? (() => {
                          const currentTurn = workbook.branchingDialogue.turns[branchTurnIdx];
                          return (
                            <div className="space-y-2.5 pt-2 border-t border-border-hairline">
                              <div className="flex items-center justify-between gap-2">
                                <p dir="ltr" className="text-xs sm:text-sm font-bold font-latin text-ink">
                                  {currentTurn.partnerPromptEn}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => speakWithFemaleVoice(currentTurn.partnerPromptEn)}
                                  className="studio-btn py-1 px-2 text-xs shrink-0"
                                >
                                  <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                </button>
                              </div>
                              <div dir="ltr" className="grid grid-cols-1 gap-2">
                                {currentTurn.choices.map((ch) => (
                                  <button
                                    key={ch.id}
                                    type="button"
                                    onClick={() => {
                                      setBranchHistory((prev) => [
                                        ...prev,
                                        {
                                          turnId: currentTurn.id,
                                          partnerPromptEn: currentTurn.partnerPromptEn,
                                          chosenTextEn: ch.textEn,
                                          reactionEn: ch.reactionEn,
                                          coachNoteAr: ch.gentleCoachNoteAr,
                                          quality: ch.quality,
                                        },
                                      ]);
                                      setBranchTurnIdx((i) => i + 1);
                                      playFeedbackTone(
                                        ch.quality === 'suboptimal' ? 'step' : 'success',
                                        audio.soundEffects,
                                      );
                                      speakWithFemaleVoice(ch.reactionEn);
                                    }}
                                    className="studio-card-interactive p-3 text-xs sm:text-sm font-latin font-semibold text-start bg-surface text-ink"
                                  >
                                    {ch.textEn}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })() : (
                          <div className="rounded-xl border border-success-border bg-success-tint/35 p-3 text-xs font-bold text-success flex items-center justify-between gap-2">
                            <span> أنهيت المحادثة التفاعلية المتشعبة بنجاح!</span>
                            <button
                              type="button"
                              onClick={() => {
                                setBranchTurnIdx(0);
                                setBranchHistory([]);
                              }}
                              className="studio-btn py-1 px-2.5 text-xs bg-surface text-ink"
                            >
                              إعادة المحادثة
                            </button>
                          </div>
                        )}
                      </div>
                    </section>

                    {/* Drill 4: Pimsleur Delayed Recall + Inline Shadowing */}
                    <section
                      className="studio-card p-5 space-y-3.5 border-primary-border/70"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm sm:text-base font-extrabold text-ink">
                           التدريب ٤: الاسترجاع السمعي وتقنية التظليل (<bdi dir="ltr">Pimsleur Recall + Shadowing</bdi>)
                        </h4>
                        {pimsleurShadowSolved ? (
                          <span className="studio-badge bg-success text-white border-success text-xs">
                            مكتمل
                          </span>
                        ) : null}
                      </div>

                      <div className="rounded-xl border border-border-hairline bg-surface-muted/40 p-4 space-y-2">
                        <p dir="ltr" className="text-xs sm:text-sm font-latin font-semibold text-ink">
                          {workbook.pimsleurRecallPrompt.delayedRecallPromptEn}
                        </p>
                        <p dir="ltr" className="text-sm sm:text-base font-extrabold font-latin text-primary">
                          Target: &ldquo;{workbook.pimsleurRecallPrompt.targetResponseEn}&rdquo;
                        </p>
                        <p className="text-xs text-ink-muted">
                           {workbook.pimsleurRecallPrompt.coachReminderAr}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            speakWithFemaleVoice(
                              workbook.pimsleurRecallPrompt.targetResponseEn,
                              0.75,
                            )
                          }
                          className="studio-btn py-2 px-3 text-xs"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                          <span>اسمع المعلمة (0.75x) للتظليل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleStartShadowingMic()}
                          className={`studio-btn py-2 px-4 text-xs ${
                            listeningShadow ? 'studio-btn-danger' : 'studio-btn-primary'
                          }`}
                        >
                          {listeningShadow ? (
                            <>
                              <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>إيقاف التسجيل...</span>
                            </>
                          ) : (
                            <>
                              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>تحدّث وظلّل بالمايك (Shadowing)</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPimsleurShadowSolved(true);
                            persistDraft({ dictationSolved: true });
                            playFeedbackTone('success', audio.soundEffects);
                          }}
                          className={`studio-btn py-2 px-3 text-xs ${
                            pimsleurShadowSolved ? 'is-selected' : ''
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>أتممت الاسترجاع الشفهي</span>
                        </button>
                      </div>

                      {listeningShadow ? (
                        <div className="rounded-xl border border-primary-border bg-primary-tint/30 p-3 space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold text-primary">
                            <span>مستشعر الميكروفون يستمع لتظليلك...</span>
                            <span>{micPeakPct >= 4 ?'تم التقاط الصوت':'تحدث الآن...'}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary transition-all duration-100"
                              style={{ width: `${Math.max(8, micLevelPct)}%` }}
                            />
                          </div>
                        </div>
                      ) : null}

                      {shadowDiag ? (
                        <div className="rounded-xl border border-primary-border bg-surface p-3.5 text-xs space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-primary">
                              نتيجة التظليل: <bdi dir="ltr">{shadowDiag.accuracyPct}%</bdi> — {shadowDiag.feedbackAr}
                            </span>
                            {shadowRecordedUrl ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (playingShadowRecording) {
                                    recordedAudioRef.current?.pause();
                                    setPlayingShadowRecording(false);
                                    return;
                                  }
                                  recordedAudioRef.current = playRecordedAudioUrl(shadowRecordedUrl, {
                                    onStart: () => setPlayingShadowRecording(true),
                                    onEnd: () => setPlayingShadowRecording(false),
                                  });
                                }}
                                className="studio-btn py-1 px-2.5 text-[11px]"
                              >
                                <Headphones className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                                <span>{playingShadowRecording ? 'إيقاف' : 'اسمع تسجيلك'}</span>
                              </button>
                            ) : null}
                          </div>
                          <div dir="ltr" className="flex flex-wrap gap-1.5">
                            {shadowDiag.wordBreakdown.map((wb, idx) => (
                              <span
                                key={`${wb.word}-${idx}`}
                                className={`px-2 py-0.5 rounded-lg border font-latin font-bold text-[11px] ${
                                  wb.status === 'matched'
                                    ? 'border-success-border bg-success-tint text-success'
                                    : wb.status === 'close'
                                      ? 'border-warning-border bg-warning-tint text-warning-hover'
                                      : 'border-danger-border bg-danger-tint text-danger'
                                }`}
                              >
                                {wb.status ==='matched'?`${wb.word}`: wb.status ==='close'?`~ ${wb.word}`:`${wb.word}`}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}

                      {micNoticeAr ? (
                        <p className="text-xs text-warning-hover font-semibold">{micNoticeAr}</p>
                      ) : null}
                    </section>
                  </div>
                ) : null}

                {/* Confirm Stage 2 & Proceed to Stage 3 */}
                <div className="rounded-2xl border border-primary-border bg-primary-tint/25 p-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setWorkbookCompletedLocal(true);
                      onUpdateLessonGate?.(lesson.id, { workbookStudied: true });
                      playFeedbackTone('success', audio.soundEffects);
                    }}
                    className={`studio-btn min-h-[44px] px-4 text-xs sm:text-sm ${
                      stage2Complete ? 'is-selected' : 'bg-surface'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {stage2Complete
                        ?'تم اعتماد كراسة الدرس بنجاح'
                        : 'اعتماد إتقان كراسة الدرس'}
                    </span>
                  </button>

                  {stage2Complete ? (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateLessonGate?.(lesson.id, { workbookStudied: true });
                        handleNavigateStep(3);
                      }}
                      className="studio-btn studio-btn-primary min-h-[44px] px-5 text-xs sm:text-sm"
                    >
                      <span>الانتقال إلى المناقشة والمكالمة الحية</span>
                      <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <PrimaryEnterKeyHint />
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* ==============================================================
                STAGE 3: Mandatory Socratic Discussion + Live Voice Call
                ============================================================== */}
            {step === 3 ? (
              <div className="space-y-5">
                <div
                  data-tour="lesson-step3-livevoice"
                  className="rounded-2xl border border-primary-border bg-primary-tint/30 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                      <Bot className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                      <span>المرحلة ٣: المناقشة السقراطية الإلزامية والمكالمة الصوتية الحية</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-muted">
                      ناقش محتوى الفيديو وملف الدراسة عبر <bdi dir="ltr">3–4</bdi> تبادلات مع معلمك (كتابةً أو بمكالمة صوتية حية) لفتح اختبار تقييم الدرس.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onStartLiveVoiceCall) {
                        onStartLiveVoiceCall(lesson);
                      } else {
                        setLiveVoiceOpen(true);
                      }
                    }}
                    className="studio-btn studio-btn-primary min-h-[44px] px-4 text-xs sm:text-sm shrink-0"
                  >
                    <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>ابدأ مكالمة صوتية حية الآن</span>
                  </button>
                </div>

                <div data-tour="lesson-step3-socratic">
                  <AiTutorChat
                    state={effectiveState}
                    activeLessonContext={lessonChatContext}
                    activeLesson={lesson}
                    activeWorkbookSummary={activeWorkbookSummary}
                    lessonGate={activeGate}
                    socraticMode
                    onAppendChatMessages={(msgs) => {
                      if (onAppendChatMessages) {
                        onAppendChatMessages(msgs);
                      } else {
                        setLocalChatMsgs((prev) => [...prev, ...msgs]);
                      }
                    }}
                    onUpdateAiSettings={(patch) => onUpdateAiSettings?.(patch)}
                    onUpdateAudioSettings={onUpdateAudioSettings}
                    onSocraticEvaluated={handleSocraticCompleted}
                    onOpenLiveVoiceCall={() => {
                      if (onStartLiveVoiceCall) {
                        onStartLiveVoiceCall(lesson);
                      } else {
                        setLiveVoiceOpen(true);
                      }
                    }}
                    onAddFsrsCard={onAddFsrsCard}
                    onRecordMemoryError={onRecordMemoryError}
                  />
                </div>

                {stage3Complete ? (
                  <div className="rounded-2xl border border-success-border bg-success-tint/40 p-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs sm:text-sm font-extrabold text-success">
                       ممتاز! اجتزت المناقشة السقراطية وتم فتح اختبار تقييم الدرس (المرحلة ٤)!
                    </p>
                    <button
                      type="button"
                      onClick={() => handleNavigateStep(4)}
                      className="studio-btn studio-btn-primary min-h-[44px] px-5 text-xs sm:text-sm"
                    >
                      <span>الانتقال إلى اختبار تقييم الدرس</span>
                      <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <PrimaryEnterKeyHint />
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* ==============================================================
                STAGE 4: Lesson Quiz Launch
                ============================================================== */}
            {step === 4 ? (
              <div className="space-y-5">
                <div
                  data-tour="lesson-step4-quiz"
                  className="studio-card border-success-border bg-success-tint/30 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <span className="studio-badge bg-success text-white border-success text-xs">
                        المرحلة ٤ · التقييم النهائي للدرس
                      </span>
                      <h3 className="text-lg sm:text-2xl font-extrabold text-ink">
                        جاهز لاختبار تقييم: {lesson.titleAr}
                      </h3>
                      <p className="text-xs sm:text-sm text-ink-muted">
                        أتممت الفيديوهات التفاعلية، ملف الدراسة والـ PDF، والمناقشة السقراطية بنجاح.
                      </p>
                    </div>
                    <GraduationCap className="h-10 w-10 text-primary shrink-0" aria-hidden="true" />
                  </div>

                  <div className="rounded-xl border border-border-hairline bg-surface p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="space-y-0.5">
                      <span className="font-bold text-ink-muted">١. الفيديوهات التفاعلية</span>
                      <p className="font-extrabold text-success">مكتمل</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="font-bold text-ink-muted">٢. كراسة الدراسة والـ PDF</span>
                      <p className="font-extrabold text-success">مكتمل</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="font-bold text-ink-muted">٣. المناقشة السقراطية</span>
                      <p className="font-extrabold text-success">
                        {socraticEval ?`اجتياز (${socraticEval.scorePct}%)`:'مكتمل'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {lesson.linkedQuizId ? (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateLessonGate?.(lesson.id, { quizPassed: true, quizScorePct: 80 });
                          onClose();
                          onOpenQuiz(lesson.linkedQuizId!);
                        }}
                        className="studio-btn studio-btn-primary min-h-[48px] px-6 text-sm sm:text-base"
                      >
                        <GraduationCap className="h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>ابدأ اختبار تقييم الدرس الآن</span>
                        <PrimaryEnterKeyHint />
                      </button>
                    ) : null}

                    {!isCompleted ? (
                      <button
                        type="button"
                        onClick={() => {
                          onToggleLessonCompleted(lesson.id);
                          playFeedbackTone('success', audio.soundEffects);
                        }}
                        className="studio-btn min-h-[48px] px-5 text-sm bg-surface"
                      >
                        <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
                        <span>توثيق إتمام الدرس</span>
                      </button>
                    ) : null}

                    {nextSequentialLesson && onOpenNextLesson ? (
                      <button
                        type="button"
                        onClick={() => onOpenNextLesson(nextSequentialLesson)}
                        className="studio-btn min-h-[48px] px-5 text-sm bg-surface"
                      >
                        <span>
                          الدرس التالي: <bdi dir="ltr">{nextSequentialLesson.orderIndex}</bdi>
                        </span>
                        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Sticky Classroom Footer */}
        <footer
          data-tour="lesson-step-footer"
          className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6 border-t border-border-strong bg-surface/95 backdrop-blur-sm"
        >
          <button
            type="button"
            disabled={step === 1}
            onClick={() => {
              const prevStep: LessonStep = step > 1 ? ((step - 1) as LessonStep) : 1;
              handleNavigateStep(prevStep);
            }}
            className="studio-btn min-h-[44px] py-2 px-4 text-xs sm:text-sm"
          >
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>المرحلة السابقة</span>
          </button>

          <div className="flex flex-col items-center text-center gap-1">
            <span className="text-xs font-extrabold text-ink-muted tabular-nums">
              مرحلة <bdi dir="ltr">{step} / 4</bdi>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
              <kbd
                dir="ltr"
                className="inline-flex items-center rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-ink"
              >
                Alt+سهم
              </kbd>
              <span>للتنقل بين المراحل</span>
              <span aria-hidden="true">·</span>
              <kbd
                dir="ltr"
                className="inline-flex items-center rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-ink"
              >
                Enter
              </kbd>
              <span>للمرحلة التالية</span>
            </span>
          </div>

          {step < 4 ? (
            <button
              type="button"
              disabled={!isStepUnlocked((step + 1) as LessonStep)}
              onClick={() => handleNavigateStep((step + 1) as LessonStep)}
              className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
            >
              {!isStepUnlocked((step + 1) as LessonStep) ? (
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span>المرحلة التالية</span>
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              {isStepUnlocked((step + 1) as LessonStep) ? <PrimaryEnterKeyHint /> : null}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
            >
              <span>إنهاء والعودة للخطة</span>
            </button>
          )}
        </footer>
      </div>

      {/* Classroom Live Voice Call Modal (fallback when parent hasn't overridden) */}
      <LiveVoiceCallModal
        isOpen={liveVoiceOpen}
        state={effectiveState}
        lesson={lesson}
        lessonContext={lessonChatContext}
        mode="daily_chat"
        activeWorkbookSummary={activeWorkbookSummary}
        onAppendChatMessages={(msgs) => {
          if (onAppendChatMessages) {
            onAppendChatMessages(msgs);
          } else {
            setLocalChatMsgs((prev) => [...prev, ...msgs]);
          }
        }}
        onUpdateAudioSettings={onUpdateAudioSettings}
        onSocraticComplete={handleSocraticCompleted}
        onClose={() => setLiveVoiceOpen(false)}
      />
    </div>
  );
}

export const LessonWorkspacePage = LessonPlayerModal;
