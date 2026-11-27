import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Compass,
  ExternalLink,
  Film,
  GraduationCap,
  Headphones,
  HelpCircle,
  Loader2,
  Lock,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Unlock,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AiLessonVerification,
  AppState,
  AudioSettings,
  DetailedPronunciationDiagnosis,
  InteractiveLesson,
  LessonDraftProgress,
  PostVideoComprehensionRecord,
  VideoResource,
} from '@/types/coach';
import { DEFAULT_AI_TUTOR_SETTINGS } from '@/data/aiProviders';
import { buildYouTubeEmbedUrl, getResourceById } from '@/data/curriculum';
import { getFreeBookById, getLessonTeacherPrescription } from '@/data/learningLibrary';
import { ALPHABET_LETTERS, getLessonByOrderIndex } from '@/data/lessons';
import { getFingerGuideForChar } from '@/data/typingLessons';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import {
  diagnoseSpokenWithAi,
  evaluatePostVideoUnderstandingWithAi,
  verifyStudentAnswerWithAi,
  type PostVideoUnderstandingEvaluation,
  type SpokenAiDiagnosisResult,
} from '@/utils/aiTutor';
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
import { EnglishQuestionHeader } from '@/components/EnglishQuestionHeader';
import { hasSeenGuidedTour, startLessonStepTour } from '@/utils/guidedTour';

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
  /** Read free books/files IDs & post-video checks for integrated Step 2 tracking */
  readBookIds?: string[];
  postVideoChecks?: Record<string, PostVideoComprehensionRecord>;
  /** Render flat as a full dedicated Lesson Page without modal backdrop */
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
}

type LessonStep = 1 | 2 | 3 | 4;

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
  postVideoChecks = {},
  renderMode = 'page',
  onSaveLessonDraft,
  onToggleLessonCompleted,
  onToggleVocabMastered,
  onToggleBookRead,
  onRecordPostVideoCheck,
  onRecordPronunciationScore,
  onRecordAiVerification,
  onSaveAiVerification,
  onOpenNextLesson,
  onOpenResourceVideo,
  onOpenAiWithLesson,
  onOpenQuiz,
  onClose,
}: LessonPlayerModalProps) {
  const [step, setStep] = useState<LessonStep>(1);
  const [stepNoticeAr, setStepNoticeAr] = useState<string | null>(null);

  // Step 1 inner completion tracking
  const [heardVocabIds, setHeardVocabIds] = useState<string[]>([]);
  const [selectedWordIndices, setSelectedWordIndices] = useState<number[]>([]);
  const [tapChecked, setTapChecked] = useState<boolean | null>(null);
  const [audioMatchChoice, setAudioMatchChoice] = useState<number | null>(null);
  const [audioMatchSolved, setAudioMatchSolved] = useState(false);
  const [showAudioArabicHelp, setShowAudioArabicHelp] = useState(false);

  // Step 2 inner completion tracking (Video + Free Book Reading + Post-Video Comprehension Quiz)
  const [videoTakeawaysConfirmed, setVideoTakeawaysConfirmed] = useState(false);
  const [selectedVideoChoice, setSelectedVideoChoice] = useState<'primary' | 'alternative'>('primary');
  const [videoQuizAnswers, setVideoQuizAnswers] = useState<Record<string, number>>({});
  const [videoSummaryInput, setVideoSummaryInput] = useState('');
  const [videoEvalBusy, setVideoEvalBusy] = useState(false);
  const [videoEvalResult, setVideoEvalResult] =
    useState<PostVideoUnderstandingEvaluation | null>(null);

  // Step 3 inner completion tracking
  const [practicedPhraseIndices, setPracticedPhraseIndices] = useState<number[]>([]);
  const [dictationInput, setDictationInput] = useState('');
  const [dictationChecked, setDictationChecked] = useState<boolean | null>(null);
  const [showDictationHint, setShowDictationHint] = useState(false);
  const [listeningPhraseIdx, setListeningPhraseIdx] = useState<number | null>(null);
  const [micLevelPct, setMicLevelPct] = useState(0);
  const [micPeakPct, setMicPeakPct] = useState(0);
  const [micRecordedUrls, setMicRecordedUrls] = useState<
    Record<number, { audioUrl: string | null; audioDetected: boolean; peakLevelPct: number }>
  >({});
  const [playingRecordedIdx, setPlayingRecordedIdx] = useState<number | null>(null);
  const [micResults, setMicResults] = useState<
    Record<number, DetailedPronunciationDiagnosis>
  >({});
  const [aiDeepDiag, setAiDeepDiag] = useState<
    Record<number, { loading: boolean; result?: SpokenAiDiagnosisResult }>
  >({});
  const [micNoticeAr, setMicNoticeAr] = useState<string | null>(null);

  // Step 4 AI Verification Gate state
  const [aiAnswerInput, setAiAnswerInput] = useState('');
  const [aiUsedMic, setAiUsedMic] = useState(false);
  const [aiListeningMic, setAiListeningMic] = useState(false);
  const [aiSubmitting, setAiSubmitting] = useState(false);
  const [aiVerificationResult, setAiVerificationResult] =
    useState<AiLessonVerification | null>(null);
  const [showAiSample, setShowAiSample] = useState(false);
  const [showAiRuleHint, setShowAiRuleHint] = useState(false);
  const [celebrateUnlock, setCelebrateUnlock] = useState(false);

  const voicePreference = audio.voicePreference ?? 'female';
  const prevStep2UnlockedRef = useRef(false);
  const prevStep3UnlockedRef = useRef(false);
  const prevStep4UnlockedRef = useRef(false);
  const micMonitorRef = useRef<MicAudioMonitor | null>(null);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const recordedAudioRef = useRef<HTMLAudioElement | null>(null);
  const micPeakRef = useRef(0);

  const verifiedMap = aiVerifiedLessons ?? state?.aiVerifiedLessons ?? {};
  const existingVerification = lesson ? verifiedMap[lesson.id] : undefined;

  const latestDraftSnapshotRef = useRef<{
    lessonId: string | null;
    dictationInput: string;
    aiAnswerInput: string;
    step: LessonStep;
    dirtyText: boolean;
  }>({
    lessonId: null,
    dictationInput: '',
    aiAnswerInput: '',
    step: 1,
    dirtyText: false,
  });

  useEffect(() => {
    latestDraftSnapshotRef.current.lessonId = lesson?.id ?? null;
    latestDraftSnapshotRef.current.dictationInput = dictationInput;
    latestDraftSnapshotRef.current.aiAnswerInput = aiAnswerInput;
    latestDraftSnapshotRef.current.step = step;
  }, [lesson?.id, dictationInput, aiAnswerInput, step]);

  useEffect(() => {
    if (!isOpen || !lesson) return;
    const savedVerif = verifiedMap[lesson.id];
    const savedDraft = state?.lessonDrafts?.[lesson.id] ?? lessonDraft;
    const alreadyPassed = Boolean(savedVerif?.passed);

    const initHeard = savedDraft?.heardVocabIds ?? [];
    const initTapSolved = alreadyPassed || Boolean(savedDraft?.tapSolved);
    const initAudioSolved =
      alreadyPassed ||
      !lesson.audioMatchTask ||
      Boolean(savedDraft?.audioMatchSolved);
    const initVideoConfirmed =
      alreadyPassed || Boolean(savedDraft?.videoTakeawaysConfirmed);
    const initPracticed = savedDraft?.practicedPhraseIndices ?? [];
    const initDictationSolved =
      alreadyPassed || Boolean(savedDraft?.dictationSolved);

    const masteredNow = new Set(masteredVocabIds);
    const heardNow = new Set(initHeard);
    const allCardsDone =
      lesson.vocabCards.length === 0 ||
      lesson.vocabCards.every(
        (c) => masteredNow.has(c.id) || heardNow.has(c.id),
      );
    const canReview = alreadyPassed;
    const canStep2 = canReview || (allCardsDone && initTapSolved && initAudioSolved);
    const canStep3 = canReview || (canStep2 && initVideoConfirmed);
    const canStep4 =
      canReview ||
      (canStep3 && initPracticed.length > 0 && initDictationSolved);

    let initialStep: LessonStep = requestedInitialStep ?? savedDraft?.lastStep ?? 1;
    if (initialStep === 4 && !canStep4) initialStep = canStep3 ? 3 : canStep2 ? 2 : 1;
    if (initialStep === 3 && !canStep3) initialStep = canStep2 ? 2 : 1;
    if (initialStep === 2 && !canStep2) initialStep = 1;

    setStep(initialStep);
    setStepNoticeAr(null);
    setHeardVocabIds(initHeard);
    setSelectedWordIndices([]);
    setTapChecked(initTapSolved ? true : null);
    setAudioMatchChoice(
      initAudioSolved && lesson.audioMatchTask
        ? lesson.audioMatchTask.correctIndex
        : null,
    );
    setAudioMatchSolved(initAudioSolved);
    setVideoTakeawaysConfirmed(initVideoConfirmed);
    setSelectedVideoChoice('primary');
    setVideoQuizAnswers({});
    setVideoSummaryInput('');
    setVideoEvalBusy(false);
    setVideoEvalResult(null);
    setPracticedPhraseIndices(initPracticed);
    setDictationInput(
      savedDraft?.dictationInput ||
        (alreadyPassed ? lesson.dictationSentenceEn : ''),
    );
    setDictationChecked(initDictationSolved ? true : null);
    setShowDictationHint(false);
    setListeningPhraseIdx(null);
    setMicLevelPct(0);
    setMicPeakPct(0);
    micPeakRef.current = 0;
    setMicRecordedUrls({});
    setPlayingRecordedIdx(null);
    setMicResults({});
    setAiDeepDiag({});
    setMicNoticeAr(null);
    try {
      speechRecRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    speechRecRef.current = null;
    micMonitorRef.current?.cleanup();
    recordedAudioRef.current?.pause();
    recordedAudioRef.current = null;
    setAiAnswerInput(
      savedVerif?.studentAnswerEn || savedDraft?.aiAnswerInput || '',
    );
    setAiUsedMic(false);
    setAiListeningMic(false);
    setAiSubmitting(false);
    setAiVerificationResult(savedVerif ?? null);
    setShowAiSample(false);
    setShowAiRuleHint(false);
    setCelebrateUnlock(false);

    latestDraftSnapshotRef.current.dirtyText = false;
    prevStep2UnlockedRef.current = canStep2;
    prevStep3UnlockedRef.current = canStep3;
    prevStep4UnlockedRef.current = canStep4;
  }, [isOpen, lesson?.id]);

  useEffect(() => {
    if (isOpen) return;
    try {
      speechRecRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    speechRecRef.current = null;
    micMonitorRef.current?.cleanup();
    recordedAudioRef.current?.pause();
    recordedAudioRef.current = null;
    setListeningPhraseIdx(null);
    setAiListeningMic(false);
    setPlayingRecordedIdx(null);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      try {
        speechRecRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      micMonitorRef.current?.cleanup();
      recordedAudioRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const snap = latestDraftSnapshotRef.current;
        if (snap.lessonId && snap.dirtyText && onSaveLessonDraft) {
          onSaveLessonDraft(snap.lessonId, {
            dictationInput: snap.dictationInput,
            aiAnswerInput: snap.aiAnswerInput,
            lastStep: snap.step,
          });
        }
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, onSaveLessonDraft]);

  const effectiveState = useMemo<AppState>(() => {
    if (state) return state;
    const todayIso = new Date().toISOString().slice(0, 10);
    return {
      version: 4,
      settings: {
        userName: 'حسام',
        currentLevel: 'A1-A2',
        learningGoal: 'daily_fluency',
        targetDate: todayIso,
        startDate: todayIso,
        currentDate: todayIso,
        dailyHours: 2,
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
      completedLessonIds,
      masteredVocabIds,
      aiVerifiedLessons: verifiedMap,
      strictStepLock,
      updatedAt: new Date().toISOString(),
    };
  }, [
    state,
    audio,
    customResources,
    completedLessonIds,
    masteredVocabIds,
    verifiedMap,
    strictStepLock,
  ]);

  const masteredSet = new Set(masteredVocabIds);
  const heardSet = new Set(heardVocabIds);
  const lessonVocabCards = lesson?.vocabCards ?? [];
  const vocabReviewedCount = lessonVocabCards.filter(
    (card) => masteredSet.has(card.id) || heardSet.has(card.id),
  ).length;
  const allVocabReviewed =
    lessonVocabCards.length === 0 || vocabReviewedCount >= lessonVocabCards.length;
  const tapTaskSolved = !lesson?.tapBuilderTask || tapChecked === true;
  const audioTaskSolved = !lesson?.audioMatchTask || audioMatchSolved;

  const reviewModeUnlocked = Boolean(existingVerification?.passed);

  const step2Unlocked =
    Boolean(isOpen && lesson) &&
    (reviewModeUnlocked || (allVocabReviewed && tapTaskSolved && audioTaskSolved));
  const step3Unlocked =
    Boolean(isOpen && lesson) &&
    (reviewModeUnlocked || (step2Unlocked && videoTakeawaysConfirmed));
  const speakingPracticedDone =
    practicedPhraseIndices.length > 0 || Object.keys(micResults).length > 0;
  const step4Unlocked =
    Boolean(isOpen && lesson) &&
    (reviewModeUnlocked ||
      (step3Unlocked && speakingPracticedDone && dictationChecked === true));

  // Announce newly unlocked step gently in an effect (strictly before early return)
  useEffect(() => {
    if (!isOpen || !lesson) return;
    if (step2Unlocked && !prevStep2UnlockedRef.current) {
      prevStep2UnlockedRef.current = true;
      playFeedbackTone('step', audio.soundEffects);
    }
    if (step3Unlocked && !prevStep3UnlockedRef.current) {
      prevStep3UnlockedRef.current = true;
      playFeedbackTone('step', audio.soundEffects);
    }
    if (step4Unlocked && !prevStep4UnlockedRef.current) {
      prevStep4UnlockedRef.current = true;
      playFeedbackTone('step', audio.soundEffects);
    }
  }, [isOpen, lesson, step2Unlocked, step3Unlocked, step4Unlocked, audio.soundEffects]);

  const lessonTourAutoLaunchedRef = useRef(false);
  const currentLessonId = lesson?.id;
  const currentLessonOrderIndex = lesson?.orderIndex;

  useEffect(() => {
    if (!isOpen || !currentLessonId || currentLessonOrderIndex === undefined) {
      return;
    }
    if (lessonTourAutoLaunchedRef.current || hasSeenGuidedTour('lesson_workspace')) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (lessonTourAutoLaunchedRef.current || hasSeenGuidedTour('lesson_workspace')) {
        return;
      }
      lessonTourAutoLaunchedRef.current = true;
      startLessonStepTour(step, { lessonOrderIndex: currentLessonOrderIndex });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isOpen, currentLessonId, currentLessonOrderIndex, step]);

  if (!isOpen || !lesson) return null;

  const isCompleted =
    completedLessonIds.includes(lesson.id) || Boolean(existingVerification?.passed);
  const prescription = getLessonTeacherPrescription(lesson);
  const primaryVideoRes = getResourceById(
    prescription.primaryVideoResourceId,
    customResources,
  );
  const alternativeVideoRes = getResourceById(
    prescription.alternativeVideoResourceId,
    customResources,
  );
  const activeStep2VideoRes =
    selectedVideoChoice === 'alternative' && alternativeVideoRes
      ? alternativeVideoRes
      : primaryVideoRes ?? alternativeVideoRes;
  const prescribedBook = getFreeBookById(prescription.primaryBookId);
  const isPrescribedBookRead = Boolean(
    prescribedBook && readBookIds.includes(prescribedBook.id),
  );
  const savedPostVideoCheck = activeStep2VideoRes
    ? postVideoChecks[activeStep2VideoRes.id]
    : undefined;
  const nextSequentialLesson = getLessonByOrderIndex(lesson.orderIndex + 1);

  const isStepUnlocked = (targetStep: LessonStep): boolean => {
    if (targetStep === 1) return true;
    if (targetStep === 2) return step2Unlocked;
    if (targetStep === 3) return step3Unlocked;
    return step4Unlocked;
  };

  const persistDraft = (patch: Partial<LessonDraftProgress>) => {
    if (!onSaveLessonDraft) return;
    onSaveLessonDraft(lesson.id, {
      ...patch,
      lastStep: patch.lastStep ?? step,
    });
  };

  const handleCloseModal = () => {
    if (latestDraftSnapshotRef.current.dirtyText) {
      persistDraft({
        dictationInput,
        aiAnswerInput,
        lastStep: step,
      });
    } else if (onSaveLessonDraft && (heardVocabIds.length > 0 || tapChecked || videoTakeawaysConfirmed || practicedPhraseIndices.length > 0 || dictationChecked)) {
      persistDraft({ lastStep: step });
    }
    onClose();
  };

  const markVocabHeard = (cardId: string) => {
    const next = heardVocabIds.includes(cardId)
      ? heardVocabIds
      : [...heardVocabIds, cardId];
    setHeardVocabIds(next);
    if (next !== heardVocabIds) {
      persistDraft({ heardVocabIds: next });
    }
  };

  const markPhrasePracticed = (idx: number) => {
    const next = practicedPhraseIndices.includes(idx)
      ? practicedPhraseIndices
      : [...practicedPhraseIndices, idx];
    setPracticedPhraseIndices(next);
    if (next !== practicedPhraseIndices) {
      persistDraft({ practicedPhraseIndices: next });
    }
  };

  const speakWithFemaleVoice = (text: string, customRate?: number) => {
    speakEnglish(text, {
      accent: audio.accent,
      rate: customRate ?? audio.rate,
      voicePreference,
      preferredVoiceName: audio.preferredVoiceName,
      preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
    });
  };

  const handleToggleWordTile = (bankIdx: number) => {
    setTapChecked(null);
    setSelectedWordIndices((prev) => {
      if (prev.includes(bankIdx)) {
        return prev.filter((i) => i !== bankIdx);
      }
      const word = lesson.tapBuilderTask?.wordBank[bankIdx];
      if (word) {
        speakWithFemaleVoice(word);
      }
      return [...prev, bankIdx];
    });
  };

  const handleCheckTapBuilder = () => {
    if (!lesson.tapBuilderTask) return;
    const builtSentence = selectedWordIndices
      .map((idx) => lesson.tapBuilderTask!.wordBank[idx])
      .join(' ');
    const normalizedBuilt = normalizeSpeechWords(builtSentence).join(' ');
    const normalizedTarget = normalizeSpeechWords(
      lesson.tapBuilderTask.targetSentenceEn,
    ).join(' ');

    const ok = Boolean(normalizedBuilt) && normalizedBuilt === normalizedTarget;
    setTapChecked(ok);
    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
    if (ok) {
      persistDraft({ tapSolved: true });
      speakWithFemaleVoice(lesson.tapBuilderTask.targetSentenceEn);
    }
  };

  const handleSelectAudioMatch = (optionIdx: number) => {
    if (!lesson.audioMatchTask) return;
    setAudioMatchChoice(optionIdx);
    const ok = optionIdx === lesson.audioMatchTask.correctIndex;
    setAudioMatchSolved(ok);
    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
    if (ok) {
      persistDraft({ audioMatchSolved: true });
    }
  };

  const handleToggleRecordedPlayback = (
    phraseIdx: number,
    audioUrl: string | null,
  ) => {
    if (!audioUrl) return;
    if (playingRecordedIdx === phraseIdx) {
      recordedAudioRef.current?.pause();
      setPlayingRecordedIdx(null);
      return;
    }
    recordedAudioRef.current?.pause();
    const player = playRecordedAudioUrl(audioUrl, {
      onStart: () => setPlayingRecordedIdx(phraseIdx),
      onEnd: () =>
        setPlayingRecordedIdx((prev) => (prev === phraseIdx ? null : prev)),
      onError: () => {
        setPlayingRecordedIdx(null);
        setMicNoticeAr('تعذر تشغيل تسجيلك الصوتي في المتصفح الحالي.');
      },
    });
    recordedAudioRef.current = player;
  };

  const handleRunAiDiagnosis = async (
    phraseIdx: number,
    targetEn: string,
    diag: DetailedPronunciationDiagnosis,
  ) => {
    setAiDeepDiag((prev) => ({ ...prev, [phraseIdx]: { loading: true } }));
    try {
      const result = await diagnoseSpokenWithAi({
        targetEn,
        spokenEn: diag.spokenNormalized || targetEn,
        peakLevelPct: diag.peakLevelPct,
        state: effectiveState,
        lessonContextAr: lesson.titleAr,
      });
      setAiDeepDiag((prev) => ({
        ...prev,
        [phraseIdx]: { loading: false, result },
      }));
    } catch {
      setAiDeepDiag((prev) => ({ ...prev, [phraseIdx]: { loading: false } }));
    }
  };

  const startMicCheck = async (phraseIdx: number, targetEn: string) => {
    if (listeningPhraseIdx === phraseIdx) {
      try {
        speechRecRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      if (!speechRecRef.current && micMonitorRef.current) {
        const mon = await micMonitorRef.current.stop();
        const peak = Math.max(mon.peakLevelPct, micPeakRef.current);
        const diag = diagnosePronunciationIssues(targetEn, '', peak);
        setMicRecordedUrls((prev) => ({
          ...prev,
          [phraseIdx]: {
            audioUrl: mon.audioUrl,
            audioDetected: mon.audioDetected,
            peakLevelPct: peak,
          },
        }));
        setMicResults((prev) => ({ ...prev, [phraseIdx]: diag }));
        markPhrasePracticed(phraseIdx);
        setListeningPhraseIdx(null);
      }
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!micMonitorRef.current) {
      micMonitorRef.current = createMicAudioMonitor();
    }
    if (!Ctor && !micMonitorRef.current.isSupported) {
      setMicNoticeAr(
        'تقييم الميكروفون (SpeechRecognition) مدعوم في Chrome و Edge. يمكنك الاستماع للنطق والضغط على "نطقتُها بصوت عالٍ ✓".',
      );
      return;
    }

    setMicNoticeAr(null);
    setMicLevelPct(0);
    setMicPeakPct(0);
    micPeakRef.current = 0;
    setAiDeepDiag((prev) => {
      const next = { ...prev };
      delete next[phraseIdx];
      return next;
    });
    setListeningPhraseIdx(phraseIdx);

    const monitorStart = await micMonitorRef.current.start({
      onLevel: (lvl, peak) => {
        micPeakRef.current = peak;
        setMicLevelPct(lvl);
        setMicPeakPct(peak);
      },
    });

    if (!Ctor) {
      if (!monitorStart.started) {
        setListeningPhraseIdx(null);
        setMicNoticeAr(
          monitorStart.reasonAr ??
            'تقييم الميكروفون (SpeechRecognition) مدعوم في Chrome و Edge.',
        );
      }
      return;
    }

    try {
      let handledResult = false;
      const rec = new Ctor();
      speechRecRef.current = rec;
      rec.lang = audio.accent;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = async (event) => {
        handledResult = true;
        const spoken = event.results?.[0]?.[0]?.transcript ?? '';
        const mon = micMonitorRef.current
          ? await micMonitorRef.current.stop()
          : null;
        const peak = Math.max(mon?.peakLevelPct ?? 0, micPeakRef.current);
        const evalRes = diagnosePronunciationIssues(targetEn, spoken, peak);
        setMicRecordedUrls((prev) => ({
          ...prev,
          [phraseIdx]: {
            audioUrl: mon?.audioUrl ?? null,
            audioDetected: Boolean(mon?.audioDetected || evalRes.audioDetected),
            peakLevelPct: peak,
          },
        }));
        setMicResults((prev) => ({ ...prev, [phraseIdx]: evalRes }));
        markPhrasePracticed(phraseIdx);
        onRecordPronunciationScore(
          `${lesson.id}-p-${phraseIdx}`,
          evalRes.accuracyPct,
        );
        playFeedbackTone(
          evalRes.accuracyPct >= 75 ? 'success' : 'step',
          audio.soundEffects,
        );
        speechRecRef.current = null;
        setListeningPhraseIdx(null);
      };

      rec.onerror = async () => {
        if (handledResult) return;
        const mon = micMonitorRef.current
          ? await micMonitorRef.current.stop()
          : null;
        if (mon?.audioUrl || mon?.audioDetected) {
          const fallbackDiag = diagnosePronunciationIssues(
            targetEn,
            '',
            mon.peakLevelPct,
          );
          setMicRecordedUrls((prev) => ({
            ...prev,
            [phraseIdx]: {
              audioUrl: mon.audioUrl,
              audioDetected: mon.audioDetected,
              peakLevelPct: mon.peakLevelPct,
            },
          }));
          setMicResults((prev) => ({ ...prev, [phraseIdx]: fallbackDiag }));
          markPhrasePracticed(phraseIdx);
        } else {
          setMicNoticeAr('تعذر سماع الصوت — تحقق من صلاحية المايكروفون.');
        }
        speechRecRef.current = null;
        setListeningPhraseIdx(null);
      };

      rec.onend = async () => {
        if (!handledResult) {
          const mon = micMonitorRef.current
            ? await micMonitorRef.current.stop()
            : null;
          if (mon?.audioUrl || mon?.audioDetected) {
            const fallbackDiag = diagnosePronunciationIssues(
              targetEn,
              '',
              mon.peakLevelPct,
            );
            setMicRecordedUrls((prev) => ({
              ...prev,
              [phraseIdx]: {
                audioUrl: mon.audioUrl,
                audioDetected: mon.audioDetected,
                peakLevelPct: mon.peakLevelPct,
              },
            }));
            setMicResults((prev) => ({ ...prev, [phraseIdx]: fallbackDiag }));
            markPhrasePracticed(phraseIdx);
          }
        }
        speechRecRef.current = null;
        setListeningPhraseIdx(null);
      };

      rec.start();
    } catch {
      await micMonitorRef.current.stop();
      speechRecRef.current = null;
      setListeningPhraseIdx(null);
      setMicNoticeAr('تعذر بدء المايكروفون في هذا المتصفح.');
    }
  };

  const startAiGateMic = async () => {
    if (aiListeningMic) {
      try {
        speechRecRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      await micMonitorRef.current?.stop();
      speechRecRef.current = null;
      setAiListeningMic(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNoticeAr(
        'إملاء الميكروفون مدعوم في Chrome و Edge. يمكنك كتابة إجابتك بالإنجليزية في الخانة أدناه.',
      );
      return;
    }

    if (!micMonitorRef.current) {
      micMonitorRef.current = createMicAudioMonitor();
    }
    setMicNoticeAr(null);
    setMicLevelPct(0);
    setMicPeakPct(0);
    micPeakRef.current = 0;
    setAiListeningMic(true);

    void micMonitorRef.current.start({
      onLevel: (lvl, peak) => {
        micPeakRef.current = peak;
        setMicLevelPct(lvl);
        setMicPeakPct(peak);
      },
    });

    try {
      const rec = new Ctor();
      speechRecRef.current = rec;
      rec.lang = audio.accent;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = async (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? '';
        await micMonitorRef.current?.stop();
        if (spoken.trim()) {
          setAiAnswerInput((prev) =>
            prev.trim() ? `${prev.trim()} ${spoken.trim()}` : spoken.trim(),
          );
          setAiUsedMic(true);
          playFeedbackTone('step', audio.soundEffects);
        }
        speechRecRef.current = null;
        setAiListeningMic(false);
      };
      rec.onerror = async () => {
        await micMonitorRef.current?.stop();
        speechRecRef.current = null;
        setAiListeningMic(false);
        setMicNoticeAr('تعذر تسجيل الصوت — تأكد من إذن المايكروفون.');
      };
      rec.onend = async () => {
        await micMonitorRef.current?.stop();
        speechRecRef.current = null;
        setAiListeningMic(false);
      };
      rec.start();
    } catch {
      await micMonitorRef.current.stop();
      speechRecRef.current = null;
      setAiListeningMic(false);
      setMicNoticeAr('تعذر تشغيل المايكروفون حالياً.');
    }
  };

  const handleCheckDictation = () => {
    if (!dictationInput.trim()) return;
    const target = normalizeSpeechWords(lesson.dictationSentenceEn).join(' ');
    const user = normalizeSpeechWords(dictationInput).join(' ');
    const ok = target === user;
    setDictationChecked(ok);
    latestDraftSnapshotRef.current.dirtyText = false;
    persistDraft({ dictationInput, dictationSolved: ok });
    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
  };

  const handleSubmitAiVerification = async () => {
    if (!aiAnswerInput.trim() || aiSubmitting) return;
    setAiSubmitting(true);
    setCelebrateUnlock(false);
    try {
      const verification = await verifyStudentAnswerWithAi({
        lesson,
        studentAnswerEn: aiAnswerInput,
        mode: aiUsedMic ? 'speech' : 'text',
        state: effectiveState,
      });
      setAiVerificationResult(verification);
      latestDraftSnapshotRef.current.dirtyText = false;
      persistDraft({ aiAnswerInput, lastStep: 4 });
      if (verification.passed) {
        const handler = onRecordAiVerification ?? onSaveAiVerification;
        if (handler) {
          handler(verification);
        } else if (!isCompleted) {
          onToggleLessonCompleted(lesson.id);
        }
        setCelebrateUnlock(true);
        playFeedbackTone('success', audio.soundEffects);
      } else {
        playFeedbackTone('error', audio.soundEffects);
      }
    } finally {
      setAiSubmitting(false);
    }
  };

  const handleNavigateStep = (targetStep: LessonStep) => {
    if (!isStepUnlocked(targetStep)) {
      playFeedbackTone('error', audio.soundEffects);
      setStepNoticeAr(
        targetStep === 2
          ? 'أكمل مراجعة الكلمات + ترتيب الجملة + التطابق السمعي في الخطوة ١ لفتح الخطوة ٢.'
          : targetStep === 3
            ? 'أكمل الخطوة ٢ واضغط "فهمت خلاصات الفيديو ✓" لفتح الخطوة ٣.'
            : 'أكمل التدريب الصوتي وتحدي الإملاء في الخطوة ٣ لفتح اختبار الذكاء الاصطناعي.',
      );
      return;
    }
    setStepNoticeAr(null);
    setStep(targetStep);
    persistDraft({ lastStep: targetStep });
  };

  const getNextStepRequirementHintAr = (): string | null => {
    if (step === 1 && !step2Unlocked) {
      const missing: string[] = [];
      if (!allVocabReviewed) {
        missing.push(`سماع/حفظ الكلمات (${vocabReviewedCount}/${lesson.vocabCards.length})`);
      }
      if (!tapTaskSolved) missing.push('ترتيب الجملة');
      if (!audioTaskSolved) missing.push('التطابق السمعي');
      return `لفتح الخطوة ٢، أكمل: ${missing.join(' + ')}`;
    }
    if (step === 2 && !step3Unlocked) {
      return 'أجب واجتز اختبار فهم الفيديو (70%+) لفتح الخطوة ٣';
    }
    if (step === 3 && !step4Unlocked) {
      const missing: string[] = [];
      if (!speakingPracticedDone) missing.push('التدرب على نطق عبارة واحدة');
      if (dictationChecked !== true) missing.push('إتمام تحدي الإملاء');
      return `لفتح اختبار AI، أكمل: ${missing.join(' + ')}`;
    }
    return null;
  };

  const nextHintAr = getNextStepRequirementHintAr();
  const isModalMode = renderMode === 'modal';

  return (
    <div
      className={
        isModalMode
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-ink/55 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto animate-backdrop-fade'
          : 'space-y-4'
      }
      role={isModalMode ? 'dialog' : undefined}
      aria-modal={isModalMode ? 'true' : undefined}
      aria-labelledby="lesson-modal-title"
    >
      <div
        className={
          isModalMode
            ? 'studio-card w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden bg-surface animate-modal-pop'
            : 'studio-card w-full flex flex-col overflow-hidden bg-surface'
        }
      >
        {/* Dedicated Full-Page Lesson Header */}
        <header className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6 border-b border-border-hairline bg-surface-muted/45">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleCloseModal}
                className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs bg-surface"
              >
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>العودة للدروس</span>
              </button>
              <span className="studio-badge bg-primary text-primary-foreground border-primary tabular-nums">
                صفحة الدرس <bdi dir="ltr">{lesson.orderIndex} / 12</bdi> ·{' '}
                <bdi dir="ltr">{lesson.cefrLevel}</bdi>
              </span>
              <span className="studio-badge bg-surface text-ink border-border-hairline font-latin">
                <bdi dir="ltr">{lesson.titleEn}</bdi>
              </span>
              {existingVerification?.passed ? (
                <span className="studio-badge bg-success text-white border-success tabular-nums">
                  موثق بالـ AI ✓ (<bdi dir="ltr">{existingVerification.scorePct}%</bdi>)
                </span>
              ) : isCompleted ? (
                <span className="studio-badge bg-success text-white border-success">
                  منجز ✓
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
            <div className="pt-1.5 flex items-center gap-2.5 max-w-md">
              <AnimatedProgressBar
                valuePct={(step / 4) * 100}
                label="تقدم مراحل الدرس الحالي"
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
              data-tour="lesson-tour-btn"
              onClick={() => {
                lessonTourAutoLaunchedRef.current = true;
                startLessonStepTour(step, { lessonOrderIndex: lesson.orderIndex });
              }}
              className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5 text-xs bg-surface border-primary-border text-primary hover:bg-primary-tint/40"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>جولة شرح هذه الخطوة</span>
            </button>
            {isModalMode ? (
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="إغلاق نافذة الدرس"
                className="studio-btn studio-btn-ghost min-h-[44px] min-w-[44px] p-2 rounded-xl shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            ) : null}
          </div>
        </header>

        {/* 4-Step Locked Tabs with Progress Connector Clarity */}
        <nav
          aria-label="خطوات الدرس التفاعلي"
          data-tour="lesson-stepper-tabs"
          className="px-4 sm:px-6 py-3.5 border-b border-border-hairline bg-surface space-y-2.5"
        >
          <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
            {([1, 2, 3, 4] as const).map((n) => {
              const unlocked = isStepUnlocked(n);
              const doneOrCurrent = step >= n;
              return (
                <div
                  key={n}
                  className={`h-1.5 rounded-full transition-colors ${
                    step === n
                      ? 'bg-primary'
                      : unlocked && doneOrCurrent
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
                { n: 1 as LessonStep, label: '١. الشرح والكلمات والترتيب' },
                { n: 2 as LessonStep, label: '٢. الفيديو والخلاصات' },
                { n: 3 as LessonStep, label: '٣. التحدث والإملاء' },
                { n: 4 as LessonStep, label: '٤. اختبار AI للفتح' },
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div key={step} className="space-y-5 animate-tab-enter">
          {stepNoticeAr ? (
            <div className="rounded-xl border border-warning-border bg-warning-tint px-3.5 py-2.5 text-xs font-bold text-ink animate-celebrate">
              {stepNoticeAr}
            </div>
          ) : null}

          {/* ================= STEP 1 ================= */}
          {step === 1 ? (
            <div className="space-y-5">
              {/* Step 1 Unlock Checklist */}
              <div className="rounded-2xl border border-border-hairline bg-surface-muted/50 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-ink">
                  مطلوب لإتمام الخطوة ١ وفتح الفيديو:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`studio-badge tabular-nums ${
                      allVocabReviewed
                        ? 'bg-success-tint text-success border-success-border'
                        : 'bg-surface text-ink-muted border-border-hairline'
                    }`}
                  >
                    {allVocabReviewed ? '✅' : '○'} اسمع الكلمات{' '}
                    <bdi dir="ltr">
                      {vocabReviewedCount}/{lesson.vocabCards.length}
                    </bdi>
                  </span>
                  {lesson.tapBuilderTask ? (
                    <span
                      className={`studio-badge ${
                        tapTaskSolved
                          ? 'bg-success-tint text-success border-success-border'
                          : 'bg-surface text-ink-muted border-border-hairline'
                      }`}
                    >
                      {tapTaskSolved ? '✅' : '○'} ترتيب الجملة
                    </span>
                  ) : null}
                  {lesson.audioMatchTask ? (
                    <span
                      className={`studio-badge ${
                        audioTaskSolved
                          ? 'bg-success-tint text-success border-success-border'
                          : 'bg-surface text-ink-muted border-border-hairline'
                      }`}
                    >
                      {audioTaskSolved ? '✅' : '○'} التطابق السمعي
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Grammar / Skill Rule Box with Rich Beginner Breakdown */}
              <div
                data-tour="lesson-step1-rule"
                className="rounded-2xl border border-primary-border bg-primary-tint/35 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px]">
                      الشرح المبسط للدرس
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                      <span>{lesson.ruleTitleAr}</span>
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakWithFemaleVoice(lesson.correctFormEn, 0.85)}
                      className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>اسمع المثال بالصوت</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        persistDraft({
                          lastStep: step,
                          dictationInput,
                          aiAnswerInput,
                        });
                        onClose();
                        onOpenAiWithLesson(lesson);
                      }}
                      className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs"
                    >
                      <Bot className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>اشرح لي أكثر مع AI</span>
                    </button>
                  </div>
                </div>

                {lesson.whyItMattersAr ? (
                  <div className="rounded-xl border border-primary-border/60 bg-surface/95 px-3.5 py-2.5 text-xs sm:text-sm text-ink leading-relaxed">
                    <strong className="text-primary">لماذا هذا مهم لك؟ </strong>
                    {lesson.whyItMattersAr}
                  </div>
                ) : null}

                <p className="text-sm sm:text-base text-ink leading-relaxed">
                  {lesson.ruleExplanationAr}
                </p>

                {lesson.simpleBreakdownAr && lesson.simpleBreakdownAr.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {lesson.simpleBreakdownAr.map((point, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-border-hairline bg-surface p-3.5 text-xs sm:text-sm text-ink leading-relaxed studio-card-lift animate-card-enter"
                        style={{ '--stagger': idx } as React.CSSProperties}
                      >
                        {point}
                      </div>
                    ))}
                  </div>
                ) : null}

                {lesson.pronunciationSecretAr ? (
                  <div className="rounded-xl border border-warning-border/70 bg-warning-tint/45 px-3.5 py-2.5 text-xs sm:text-sm text-ink leading-relaxed">
                    <strong className="text-warning-hover">💡 سر النطق بالعربي: </strong>
                    {lesson.pronunciationSecretAr}
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 items-stretch">
                  <div className="rounded-xl border border-danger-border bg-danger-tint/45 p-3.5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-extrabold text-danger">
                      ❌ خطأ شائع تجنّبه:
                    </span>
                    <div className="min-h-[40px] flex items-center">
                      <p dir="ltr" className="text-sm font-bold text-ink font-latin text-start">
                        {lesson.commonMistakeEn}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-success-border bg-success-tint/45 p-3.5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-extrabold text-success">
                      ✅ التعبير الطبيعي الصحيح:
                    </span>
                    <div className="min-h-[40px] flex items-center justify-between gap-2">
                      <p dir="ltr" className="text-sm font-bold text-ink font-latin text-start">
                        {lesson.correctFormEn}
                      </p>
                      <button
                        type="button"
                        onClick={() => speakWithFemaleVoice(lesson.correctFormEn)}
                        aria-label="استمع للجملة الصحيحة"
                        className="studio-btn min-h-[40px] min-w-[40px] p-2 text-xs shrink-0 bg-surface"
                      >
                        <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Beginner A–Z Explorer + Vocab Flashcards */}
              <div data-tour="lesson-step1-vocab" className="space-y-5">
              {/* Interactive Beginner A–Z Explorer embedded right inside Lesson 1 */}
              {lesson.orderIndex === 1 ? (
                <details
                  open
                  className="rounded-2xl border border-primary-border/70 bg-surface p-4 space-y-3"
                >
                  <summary className="cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 min-h-[40px]">
                    <span className="text-sm sm:text-base font-extrabold text-ink flex items-center gap-2">
                      <span>🔤 مستكشف الحروف التفاعلي (<bdi dir="ltr">A–Z</bdi>) — اضغط أي حرف لتسمع نطقه</span>
                    </span>
                    <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                      الأخضر = الحروف المتحركة الخمسة <bdi dir="ltr">A E I O U</bdi>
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
                        title={`${item.letter} (${item.phoneticAr}) — ${item.sampleWordEn} (${item.sampleMeaningAr})`}
                        className={`min-h-[54px] rounded-xl border p-2 text-center transition-all studio-card-lift cursor-pointer ${
                          item.isVowel
                            ? 'border-primary bg-primary-tint/50 text-primary'
                            : 'border-border-hairline bg-surface-muted/45 text-ink hover:border-primary/50'
                        }`}
                      >
                        <span className="block text-base font-extrabold font-latin leading-tight">
                          {item.letter}
                        </span>
                        <span className="block text-[11px] font-semibold text-ink-muted truncate">
                          {item.phoneticAr}
                        </span>
                        <span className="block text-[11px] font-latin text-ink-muted truncate">
                          {item.sampleWordEn}
                        </span>
                      </button>
                    ))}
                  </div>
                </details>
              ) : null}

              {/* Vocab Flashcards */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-ink flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>مفردات اليوم بالصوت واللفظ العربي</span>
                  </h4>
                  <span className="text-xs font-semibold text-ink-muted">
                    استمع أو علّم على كل بطاقة (<bdi dir="ltr">{vocabReviewedCount}/{lesson.vocabCards.length}</bdi>)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {lesson.vocabCards.map((card) => {
                    const isMastered = masteredSet.has(card.id);
                    const isReviewed = isMastered || heardSet.has(card.id);
                    return (
                      <div
                        key={card.id}
                        className={`rounded-2xl border p-4 space-y-2.5 flex flex-col justify-between ${
                          isReviewed
                            ? 'border-success-border bg-success-tint/30'
                            : 'border-border-hairline bg-surface-muted/45'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1 text-start">
                              <p className="text-base font-extrabold text-ink font-latin break-words">
                                <bdi dir="ltr">{card.wordEn}</bdi>
                              </p>
                              <p className="text-xs text-primary font-semibold mt-0.5">
                                النطق: {card.phoneticAr}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                markVocabHeard(card.id);
                                if (!isMastered) {
                                  playFeedbackTone('success', audio.soundEffects);
                                }
                                onToggleVocabMastered(card.id);
                              }}
                              aria-pressed={isMastered}
                              className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0 ${
                                isMastered ? 'is-selected' : 'bg-surface'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{isMastered ? 'أتقنتها ✓' : 'حفظتُها'}</span>
                            </button>
                          </div>

                          <p className="text-sm font-bold text-ink">{card.meaningAr}</p>

                          <div className="rounded-xl bg-surface p-3 border border-border-hairline space-y-1">
                            <p
                              dir="ltr"
                              className="text-xs sm:text-sm font-medium text-ink font-latin"
                            >
                              {card.exampleEn}
                            </p>
                            <p className="text-xs text-ink-muted">{card.exampleAr}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              markVocabHeard(card.id);
                              speakWithFemaleVoice(
                                `${card.wordEn}. ${card.exampleEn}`,
                                0.7,
                              );
                            }}
                            className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs bg-surface"
                          >
                            <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>بطيء 0.7x</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              markVocabHeard(card.id);
                              speakWithFemaleVoice(
                                `${card.wordEn}. ${card.exampleEn}`,
                              );
                            }}
                            className="studio-btn studio-btn-primary min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs"
                          >
                            <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>نطق طبيعي</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              </div>

              {/* Step 1 Interactive Exercises (Tap-Word Sentence Builder + Audio Match) */}
              {lesson.tapBuilderTask || lesson.audioMatchTask ? (
                <div data-tour="lesson-step1-exercises" className="space-y-5">
              {/* Duolingo-Style Tap-Word Sentence Builder */}
              {lesson.tapBuilderTask ? (
                <section
                  aria-label="تمرين ترتيب الجملة"
                  className="rounded-2xl border border-primary-border bg-surface p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-extrabold text-ink">
                      🧩 تمرين بناء الجملة (اضغط الكلمات بالترتيب الصحيح)
                    </h4>
                    {tapChecked ? (
                      <span className="studio-badge bg-success text-white border-success">
                        ممتاز ✓
                      </span>
                    ) : null}
                  </div>
                  <EnglishQuestionHeader
                    questionEn={
                      lesson.tapBuilderTask.promptEn ??
                      'Order the tiles below to form a natural English sentence:'
                    }
                    promptAr={lesson.tapBuilderTask.promptAr}
                    hintEn={lesson.tapBuilderTask.hintEn}
                    speechText={
                      lesson.tapBuilderTask.promptEn ?? lesson.tapBuilderTask.targetSentenceEn
                    }
                    audio={audio}
                    resetKey={`${lesson.id}-tap`}
                    compact
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        speakWithFemaleVoice(
                          lesson.tapBuilderTask!.targetSentenceEn,
                          0.7,
                        )
                      }
                      className="studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>اسمع الجملة للمساعدة (0.7x)</span>
                    </button>
                  </div>

                  {/* Built Answer Tray */}
                  <div
                    dir="ltr"
                    className="min-h-14 rounded-xl border-2 border-dashed border-border-strong bg-surface-muted/50 p-3 flex flex-wrap items-center gap-2"
                  >
                    {selectedWordIndices.length === 0 ? (
                      <span className="text-xs font-medium text-ink-muted font-latin">
                        Tap the English word tiles below in order...
                      </span>
                    ) : (
                      selectedWordIndices.map((bankIdx) => (
                        <button
                          key={`chosen-${bankIdx}`}
                          type="button"
                          onClick={() => handleToggleWordTile(bankIdx)}
                          className="studio-btn min-h-[40px] py-1.5 px-3 text-sm font-latin font-bold is-selected"
                        >
                          {lesson.tapBuilderTask!.wordBank[bankIdx]}
                        </button>
                      ))
                    )}
                  </div>

                  {/* Word Bank Tiles */}
                  <div dir="ltr" className="flex flex-wrap items-center gap-2 pt-1">
                    {lesson.tapBuilderTask.wordBank.map((word, idx) => {
                      const isUsed = selectedWordIndices.includes(idx);
                      return (
                        <button
                          key={`bank-${idx}-${word}`}
                          type="button"
                          disabled={isUsed}
                          onClick={() => handleToggleWordTile(idx)}
                          className="studio-btn min-h-[40px] py-1.5 px-3.5 text-sm font-latin font-semibold"
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={selectedWordIndices.length === 0}
                      onClick={handleCheckTapBuilder}
                      className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                    >
                      تحقق من الترتيب ✓
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWordIndices([]);
                        setTapChecked(null);
                      }}
                      className="studio-btn studio-btn-ghost min-h-[44px] py-2 px-3 text-xs sm:text-sm"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>إعادة الترتيب</span>
                    </button>
                  </div>

                  {tapChecked !== null ? (
                    <div
                      className={`rounded-xl border p-3.5 text-xs sm:text-sm font-bold ${
                        tapChecked
                          ? 'border-success-border bg-success-tint text-success'
                          : 'border-warning-border bg-warning-tint text-ink'
                      }`}
                    >
                      {tapChecked ? (
                        <span>
                          رائع يا حسام! كوّنت الجملة بشكل سليم:{' '}
                          <bdi dir="ltr" className="font-latin">
                            {lesson.tapBuilderTask.targetSentenceEn}
                          </bdi>
                        </span>
                      ) : (
                        <span>
                          الترتيب يحتاج تعديلاً — أعد ترتيب الكلمات لتكوين الجملة السليمة.
                        </span>
                      )}
                    </div>
                  ) : null}
                </section>
              ) : null}

              {/* Audio Word Match */}
              {lesson.audioMatchTask ? (
                <section
                  aria-label="تمرين التطابق السمعي"
                  className="rounded-2xl border border-border-hairline bg-surface p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-extrabold text-ink">
                      🎧 تحدي السماع والتمييز
                    </h4>
                    {audioMatchSolved ? (
                      <span className="studio-badge bg-success text-white border-success">
                        إجابة صحيحة ✓
                      </span>
                    ) : null}
                  </div>
                  <EnglishQuestionHeader
                    questionEn={
                      lesson.audioMatchTask.promptEn ??
                      'Listen to the teacher and choose the matching phrase:'
                    }
                    promptAr={lesson.audioMatchTask.promptAr}
                    hintEn={lesson.audioMatchTask.hintEn}
                    speechText={lesson.audioMatchTask.spokenWordEn}
                    audio={audio}
                    resetKey={`${lesson.id}-audio`}
                    compact
                    onToggleArabicHelp={setShowAudioArabicHelp}
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        speakWithFemaleVoice(lesson.audioMatchTask!.spokenWordEn, 0.7)
                      }
                      className="studio-btn min-h-[44px] py-2 px-3.5 text-xs"
                    >
                      <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>استمع ببطء 0.7x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakWithFemaleVoice(lesson.audioMatchTask!.spokenWordEn)
                      }
                      className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                    >
                      <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>اسمع الكلمة بصوت المعلمة</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    {lesson.audioMatchTask.options.map((opt, idx) => {
                      const isChosen = audioMatchChoice === idx;
                      const isRightOption = idx === lesson.audioMatchTask!.correctIndex;
                      return (
                        <button
                          key={`${opt.wordEn}-${idx}`}
                          type="button"
                          onClick={() => handleSelectAudioMatch(idx)}
                          aria-pressed={isChosen}
                          className={`studio-card-interactive min-h-[48px] p-3.5 text-start flex items-center justify-between gap-2 ${
                            isChosen && isRightOption
                              ? 'border-success bg-success-tint/40'
                              : isChosen && !isRightOption
                                ? 'border-danger bg-danger-tint/40'
                                : 'bg-surface'
                          }`}
                        >
                          <div>
                            <p
                              dir="ltr"
                              className="text-sm font-extrabold text-ink font-latin"
                            >
                              {opt.wordEn}
                            </p>
                            {showAudioArabicHelp || audioMatchSolved ? (
                              <p className="text-xs text-ink-muted">{opt.meaningAr}</p>
                            ) : null}
                          </div>
                          {isChosen && isRightOption ? (
                            <CheckCircle2
                              className="h-4 w-4 text-success shrink-0"
                              aria-hidden="true"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </section>
              ) : null}
                </div>
              ) : null}

              {step2Unlocked ? (
                <div className="rounded-xl border border-success-border bg-success-tint/40 p-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-bold text-success">
                    🎉 أحسنت! تم فتح الخطوة ٢ (الفيديو المرجعي والخلاصات).
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNavigateStep(2)}
                    className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                  >
                    <span>الانتقال إلى الخطوة ٢</span>
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* ================= STEP 2: Video + Reading Book + Post-Video Quiz ================= */}
          {step === 2 ? (
            <div className="space-y-5">
              {/* 2A. Personal Teacher Video Prescription + Embedded Player */}
              <div
                data-tour="lesson-step2-video"
                className="rounded-2xl border border-border-strong bg-surface p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                      <Film className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                      <span>شاهد فيديو الحصة (اختيار المعلم الشخصي)</span>
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5">
                      {prescription.teacherIntroAr}
                    </p>
                  </div>

                  {alternativeVideoRes && primaryVideoRes ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedVideoChoice('primary')}
                        className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs ${
                          selectedVideoChoice === 'primary' ? 'is-selected' : ''
                        }`}
                      >
                        الأساسي ({primaryVideoRes.channel})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedVideoChoice('alternative')}
                        className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs ${
                          selectedVideoChoice === 'alternative' ? 'is-selected' : ''
                        }`}
                      >
                        بديل عالمي ({alternativeVideoRes.channel})
                      </button>
                    </div>
                  ) : null}
                </div>

                {activeStep2VideoRes ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-ink">{activeStep2VideoRes.titleAr}</span>
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                        {activeStep2VideoRes.channel}
                      </span>
                    </div>

                    <div className="aspect-video w-full overflow-hidden rounded-xl border border-border-hairline bg-slate-950">
                      <iframe
                        key={activeStep2VideoRes.id}
                        src={buildYouTubeEmbedUrl(activeStep2VideoRes)}
                        title={activeStep2VideoRes.titleAr}
                        className="h-full w-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={activeStep2VideoRes.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                        <span>فتح على يوتيوب</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          persistDraft({
                            lastStep: 2,
                            videoTakeawaysConfirmed,
                            dictationInput,
                            aiAnswerInput,
                          });
                          onOpenResourceVideo(activeStep2VideoRes.id);
                        }}
                        className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5 text-xs"
                      >
                        <Film className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                        <span>أو افتح في مكتبة الفيديو والكتب</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* 2B. Teacher's Prescribed Reading File & Free Internet Book */}
              <div
                data-tour="lesson-step2-book"
                className="rounded-2xl border border-primary-border/70 bg-primary-tint/20 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-base font-extrabold text-ink flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                    <span>{prescription.readingTitleAr}</span>
                  </h4>
                  {prescribedBook ? (
                    <span className="studio-badge bg-surface text-primary border-primary-border text-[11px]">
                      {prescribedBook.sourceName}
                    </span>
                  ) : null}
                </div>

                <div className="rounded-xl bg-surface border border-border-hairline p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin">
                      {prescription.readingSnippetEn}
                    </p>
                    <button
                      type="button"
                      onClick={() => speakEnglish(prescription.readingSnippetEn, audio)}
                      className="studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>اسمع القراءة</span>
                    </button>
                  </div>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {prescription.readingGuideAr}
                  </p>
                </div>

                {prescribedBook ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <a
                      href={prescribedBook.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>افتح الكتاب المجاني: {prescribedBook.titleAr}</span>
                    </a>
                    {onToggleBookRead ? (
                      <button
                        type="button"
                        onClick={() => onToggleBookRead(prescribedBook.id)}
                        className={`studio-btn min-h-[44px] py-2 px-3.5 text-xs ${
                          isPrescribedBookRead ? 'is-selected' : 'bg-surface'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{isPrescribedBookRead ? 'تمت قراءة الملف والكتاب ✓' : 'أتممت القراءة ✓'}</span>
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {lesson.videoTakeawaysAr && lesson.videoTakeawaysAr.length > 0 ? (
                <div className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 sm:p-5 space-y-3">
                  <h4 className="text-sm sm:text-base font-bold text-ink">
                    أهم الخلاصات التي نركّز عليها:
                  </h4>
                  <ul className="space-y-2">
                    {lesson.videoTakeawaysAr.map((tip, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-ink leading-relaxed"
                      >
                        <CheckCircle2
                          className="h-4 w-4 text-success shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* 2C. Post-Video Comprehension Check ("ماذا فهمت من الفيديو؟" + خطة تتغير تلقائياً) */}
              <div
                data-tour="lesson-step2-quiz"
                className="rounded-2xl border border-primary-border/80 bg-surface p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-base font-extrabold text-ink flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                      <span>اختبار ما بعد الفيديو: أخبر معلمك ماذا فهمت</span>
                    </h4>
                    <p className="text-xs text-ink-muted">
                      أجب عن الأسئلة السريعة واكتب جملة عما فهمته ليقيّمك المعلم الشخصي ويعدّل خطتك إذا لزم الأمر.
                    </p>
                  </div>
                  {savedPostVideoCheck ? (
                    <span
                      className={`studio-badge tabular-nums ${
                        savedPostVideoCheck.passed
                          ? 'bg-success-tint text-success border-success-border'
                          : 'bg-warning-tint text-warning-hover border-warning-border'
                      }`}
                    >
                      النتيجة السابقة: {savedPostVideoCheck.scorePct}%
                    </span>
                  ) : null}
                </div>

                <div className="space-y-3">
                  {prescription.videoQuizQuestions.map((vq, qIdx) => {
                    const picked = videoQuizAnswers[vq.id];
                    return (
                      <div
                        key={vq.id}
                        className="rounded-xl border border-border-hairline bg-surface-muted/40 p-3.5 space-y-2.5"
                      >
                        <EnglishQuestionHeader
                          questionNumberLabel={`${qIdx + 1}.`}
                          questionEn={vq.questionEn}
                          promptAr={vq.questionAr}
                          hintEn={vq.hintEn}
                          hintAr={vq.explanationAr}
                          audio={audio}
                          resetKey={`${lesson.id}-${vq.id}`}
                          compact
                        />
                        <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {vq.options.map((opt, oIdx) => {
                            const selected = picked === oIdx;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() =>
                                  setVideoQuizAnswers((prev) => ({
                                    ...prev,
                                    [vq.id]: oIdx,
                                  }))
                                }
                                className={`studio-card-interactive min-h-[44px] p-3 text-xs font-latin font-semibold text-start ${
                                  selected ? 'is-selected border-primary bg-primary-tint/35' : 'bg-surface'
                                }`}
                              >
                                <bdi dir="ltr">{opt}</bdi>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor={`video-summary-${lesson.id}`}
                    className="block text-xs font-bold text-ink"
                  >
                    لخّص ماذا فهمت من الفيديو بجملة أو جملتين (بالعربية أو الإنجليزية):
                  </label>
                  <textarea
                    id={`video-summary-${lesson.id}`}
                    rows={2}
                    value={videoSummaryInput}
                    onChange={(e) => setVideoSummaryInput(e.target.value)}
                    placeholder="Example: 5 vowels (A E I O U), and say My name is Hossam..."
                    className="studio-input text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={
                      videoEvalBusy ||
                      prescription.videoQuizQuestions.some(
                        (q) => videoQuizAnswers[q.id] === undefined,
                      )
                    }
                    onClick={async () => {
                      if (videoEvalBusy) return;
                      setVideoEvalBusy(true);
                      try {
                        const qs = prescription.videoQuizQuestions;
                        let correct = 0;
                        const missedAr: string[] = [];
                        for (const q of qs) {
                          if (videoQuizAnswers[q.id] === q.correctIndex) {
                            correct += 1;
                          } else {
                            missedAr.push(q.questionAr);
                          }
                        }
                        const quizPct =
                          qs.length > 0 ? Math.round((correct / qs.length) * 100) : 80;
                        const evaluation = await evaluatePostVideoUnderstandingWithAi({
                          videoTitleAr: activeStep2VideoRes?.titleAr ?? lesson.titleAr,
                          lessonTitleAr: lesson.titleAr,
                          studentSummary: videoSummaryInput,
                          quizScorePct: quizPct,
                          missedQuestionsAr: missedAr,
                          state: effectiveState,
                        });
                        setVideoEvalResult(evaluation);
                        const unlockedNow = evaluation.passed || reviewModeUnlocked;
                        setVideoTakeawaysConfirmed(unlockedNow);
                        persistDraft({
                          videoTakeawaysConfirmed: unlockedNow,
                          lastStep: 2,
                        });
                        if (onRecordPostVideoCheck && activeStep2VideoRes) {
                          onRecordPostVideoCheck(
                            {
                              resourceId: activeStep2VideoRes.id,
                              lessonId: lesson.id,
                              videoTitleAr: activeStep2VideoRes.titleAr,
                              scorePct: evaluation.scorePct,
                              passed: evaluation.passed,
                              studentSummary: videoSummaryInput.trim() || undefined,
                              teacherFeedbackAr: evaluation.teacherFeedbackAr,
                              completedAt: new Date().toISOString(),
                            },
                            evaluation.shouldAdaptSchedule
                              ? evaluation.recommendedPlanRequestAr
                              : undefined,
                          );
                        }
                        playFeedbackTone(
                          evaluation.passed ? 'success' : 'step',
                          audio.soundEffects,
                        );
                      } finally {
                        setVideoEvalBusy(false);
                      }
                    }}
                    className="studio-btn studio-btn-primary min-h-[44px] py-2.5 px-4 text-xs sm:text-sm"
                  >
                    {videoEvalBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>المعلم يقيّم فهمك ويحدث الخطة...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>تحقق من فهمي للفيديو وافتح الخطوة ٣</span>
                      </>
                    )}
                  </button>

                  {prescription.videoQuizQuestions.some(
                    (q) => videoQuizAnswers[q.id] === undefined,
                  ) ? (
                    <span className="text-xs font-bold text-warning-hover flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>أجب على كل أسئلة الفهم أعلاه لتتمكن من إرسال الفحص</span>
                    </span>
                  ) : null}
                </div>

                {videoEvalResult ? (
                  <div
                    role="status"
                    className={`rounded-xl border p-3.5 space-y-1.5 text-xs sm:text-sm ${
                      videoEvalResult.passed
                        ? 'border-success-border bg-success-tint/35 text-ink'
                        : 'border-warning-border bg-warning-tint/45 text-ink'
                    }`}
                  >
                    <p className="font-extrabold">
                      نتيجة فهم الفيديو: {videoEvalResult.scorePct}%{' '}
                      {videoEvalResult.passed ? '🎉 ممتاز!' : '📌 تم إضافة مراجعة في خطتك'}
                    </p>
                    <p className="leading-relaxed">{videoEvalResult.teacherFeedbackAr}</p>
                    {videoEvalResult.shouldAdaptSchedule && videoEvalResult.recommendedPlanRequestAr ? (
                      <p className="text-xs font-bold text-primary">
                        🧠 تحديث الخطة التلقائي: {videoEvalResult.recommendedPlanRequestAr}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {step3Unlocked ? (
                <div className="rounded-xl border border-success-border bg-success-tint/40 p-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-bold text-success">
                    🎉 رائع! تم فتح الخطوة ٣ (التحدث بالمايك والإملاء العملي).
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNavigateStep(3)}
                    className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                  >
                    <span>الانتقال إلى الخطوة ٣</span>
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* ================= STEP 3 ================= */}
          {step === 3 ? (
            <div className="space-y-5">
              {micNoticeAr ? (
                <div className="rounded-xl border border-warning-border bg-warning-tint px-3.5 py-2.5 text-xs text-ink font-semibold">
                  {micNoticeAr}
                </div>
              ) : null}

              {/* Speaking Aloud Drills */}
              <div
                data-tour="lesson-step3-speaking"
                className="rounded-2xl border border-border-strong bg-surface p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                    <Mic className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
                    <span>اسمع وكرّر بصوت عالٍ + فحص الميكروفون</span>
                  </h3>
                  <span
                    className={`studio-badge text-xs ${
                      speakingPracticedDone
                        ? 'bg-success-tint text-success border-success-border'
                        : 'bg-surface-muted text-ink-muted border-border-hairline'
                    }`}
                  >
                    {speakingPracticedDone
                      ? '✅ تم التدرب الصوتي'
                      : 'تدرّب على عبارة واحدة على الأقل'}
                  </span>
                </div>

                <div className="space-y-3">
                  {lesson.speakingPhrases.map((phrase, idx) => {
                    const isListening = listeningPhraseIdx === idx;
                    const micRes = micResults[idx];
                    const recordedInfo = micRecordedUrls[idx];
                    const aiDiag = aiDeepDiag[idx];
                    const isPracticed = practicedPhraseIndices.includes(idx);
                    return (
                      <div
                        key={idx}
                        className={`rounded-2xl border p-4 space-y-2.5 ${
                          isPracticed
                            ? 'border-success-border bg-success-tint/25'
                            : 'border-border-hairline bg-surface-muted/45'
                        }`}
                      >
                        <p
                          dir="ltr"
                          className="text-sm sm:text-base font-bold text-ink font-latin"
                        >
                          {phrase.en}
                        </p>
                        <p className="text-xs text-primary font-semibold">
                          النطق التقريبي: {phrase.phoneticAr}
                        </p>
                        <p className="text-xs text-ink-muted">{phrase.ar}</p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              markPhrasePracticed(idx);
                              speakWithFemaleVoice(phrase.en, 0.7);
                            }}
                            className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs bg-surface"
                          >
                            <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>بطيء 0.7x</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              markPhrasePracticed(idx);
                              speakWithFemaleVoice(phrase.en);
                            }}
                            className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs bg-surface"
                          >
                            <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>اسمع المعلمة 👩</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void startMicCheck(idx, phrase.en)}
                            aria-pressed={isListening}
                            className={`studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs ${
                              isListening
                                ? 'bg-danger text-white border-danger'
                                : 'studio-btn-primary'
                            }`}
                          >
                            {isListening ? (
                              <>
                                <MicOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>إيقاف التسجيل...</span>
                              </>
                            ) : (
                              <>
                                <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>جرّب نطقك بالمايك</span>
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              markPhrasePracticed(idx);
                              playFeedbackTone('step', audio.soundEffects);
                            }}
                            aria-pressed={isPracticed}
                            className={`studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3 text-xs ${
                              isPracticed ? 'is-selected' : 'bg-surface'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isPracticed ? 'تم التكرار ✓' : 'نطقتُها بصوت عالٍ'}</span>
                          </button>
                        </div>

                        {isListening ? (
                          <div
                            role="status"
                            className="rounded-xl border border-primary-border bg-primary-tint/35 p-3 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-primary flex items-center gap-1.5">
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-full bg-danger animate-pulse"
                                  aria-hidden="true"
                                />
                                <span>مستشعر الصوت يستمع لك...</span>
                              </span>
                              <span
                                className={`studio-badge text-[11px] tabular-nums ${
                                  micPeakPct >= 4
                                    ? 'bg-success-tint text-success border-success-border'
                                    : 'bg-surface text-ink-muted border-border-hairline'
                                }`}
                              >
                                {micPeakPct >= 4
                                  ? '✓ تم التقاط صوتك بنجاح'
                                  : 'تحدث الآن بوضوح...'}
                              </span>
                            </div>
                            <div
                              aria-label="مستوى التقاط الميكروفون"
                              className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden"
                            >
                              <div
                                className={`h-full rounded-full transition-all duration-100 ${
                                  micPeakPct >= 4 ? 'bg-success' : 'bg-primary'
                                }`}
                                style={{ width: `${Math.max(8, micLevelPct)}%` }}
                              />
                            </div>
                          </div>
                        ) : null}

                        {micRes ? (
                          <div
                            className={`rounded-xl border p-3.5 text-xs space-y-2.5 ${
                              micRes.accuracyPct >= 75
                                ? 'border-success-border bg-success-tint/35'
                                : 'border-warning-border bg-warning-tint/35'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="studio-badge bg-surface text-ink border-border-hairline tabular-nums">
                                  دقة النطق: <bdi dir="ltr">{micRes.accuracyPct}%</bdi>
                                </span>
                                {micRes.audioDetected || recordedInfo?.audioDetected ? (
                                  <span className="studio-badge bg-success-tint text-success border-success-border">
                                    ✓ تم التقاط صوتك بنجاح
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => speakWithFemaleVoice(phrase.en)}
                                  className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface"
                                >
                                  <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                                  <span>اسمع المعلمة 👩</span>
                                </button>
                                {recordedInfo?.audioUrl ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleRecordedPlayback(
                                        idx,
                                        recordedInfo.audioUrl,
                                      )
                                    }
                                    className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs ${
                                      playingRecordedIdx === idx ? 'is-selected' : 'bg-surface'
                                    }`}
                                  >
                                    <Headphones className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                                    <span>
                                      {playingRecordedIdx === idx
                                        ? 'إيقاف تسجيلك'
                                        : 'اسمع تسجيلك 🎧'}
                                    </span>
                                  </button>
                                ) : null}
                                <button
                                  type="button"
                                  disabled={Boolean(aiDiag?.loading)}
                                  onClick={() =>
                                    void handleRunAiDiagnosis(idx, phrase.en, micRes)
                                  }
                                  className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface"
                                >
                                  {aiDiag?.loading ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
                                  ) : (
                                    <Bot className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                                  )}
                                  <span>تحليل أدق من المعلم الذكي AI</span>
                                </button>
                              </div>
                            </div>

                            <p className="font-bold text-ink">{micRes.feedbackAr}</p>

                            {micRes.wordBreakdown.length > 0 ? (
                              <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                                {micRes.wordBreakdown.map((wb, wIdx) => (
                                  <span
                                    key={`${wb.word}-${wIdx}`}
                                    title={wb.phoneticTipAr}
                                    className={`px-2 py-0.5 rounded-lg border font-latin font-bold text-xs ${
                                      wb.status === 'matched'
                                        ? 'border-success-border bg-success-tint text-success'
                                        : wb.status === 'close'
                                          ? 'border-warning-border bg-warning-tint text-warning-hover'
                                          : 'border-danger-border bg-danger-tint text-danger'
                                    }`}
                                  >
                                    {wb.status === 'matched'
                                      ? `✓ ${wb.word}`
                                      : wb.status === 'close'
                                        ? `~ ${wb.word}${wb.heardWord ? ` (${wb.heardWord})` : ''}`
                                        : `✗ ${wb.word}`}
                                  </span>
                                ))}
                              </div>
                            ) : null}

                            {micRes.issuesSummaryAr.length > 0 ? (
                              <ul className="space-y-1 text-ink-muted pt-1 border-t border-border-hairline">
                                {micRes.issuesSummaryAr.map((issue, iIdx) => (
                                  <li key={iIdx}>• {issue}</li>
                                ))}
                              </ul>
                            ) : null}

                            {micRes.spokenNormalized ? (
                              <p dir="ltr" className="text-ink-muted font-latin">
                                Heard: &ldquo;{micRes.spokenNormalized}&rdquo;
                              </p>
                            ) : null}

                            {aiDiag?.result ? (
                              <div className="rounded-lg border border-primary-border bg-surface p-2.5 space-y-1">
                                <div className="flex items-center justify-between gap-2 text-xs font-bold text-primary">
                                  <span>تحليل المعلم الذكي للنطق:</span>
                                  <bdi dir="ltr">{aiDiag.result.model}</bdi>
                                </div>
                                <p className="text-xs text-ink whitespace-pre-line leading-relaxed">
                                  {aiDiag.result.aiCoachFeedbackAr}
                                </p>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dictation Exercise */}
              <div
                data-tour="lesson-step3-dictation"
                className="rounded-2xl border border-primary-border bg-primary-tint/25 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm sm:text-base font-extrabold text-ink">
                    ✍️ تحدي الإملاء السمعي لهذا الدرس
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowDictationHint((prev) => !prev)}
                    className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface"
                  >
                    <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{showDictationHint ? 'إخفاء التلميح' : 'تلميح'}</span>
                  </button>
                </div>

                {showDictationHint ? (
                  <p className="text-xs text-primary font-semibold">
                    تلميح: {lesson.dictationHintAr}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      speakWithFemaleVoice(lesson.dictationSentenceEn, 0.7)
                    }
                    className="studio-btn studio-btn-primary min-h-[44px] py-2 px-3.5 text-xs"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>استمع ببطء 0.7x</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakWithFemaleVoice(lesson.dictationSentenceEn)}
                    className="studio-btn min-h-[44px] py-2 px-3.5 text-xs bg-surface"
                  >
                    <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>استمع بسرعة عادية</span>
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={dictationInput}
                    onChange={(e) => {
                      setDictationInput(e.target.value);
                      latestDraftSnapshotRef.current.dirtyText = true;
                      setDictationChecked(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && dictationInput.trim()) {
                        e.preventDefault();
                        handleCheckDictation();
                      }
                    }}
                    placeholder="Write the English sentence you hear..."
                    className="studio-input min-h-[44px] flex-1 text-start font-latin"
                  />
                  <button
                    type="button"
                    onClick={handleCheckDictation}
                    disabled={!dictationInput.trim()}
                    className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm shrink-0"
                  >
                    تحقق من الإملاء
                  </button>
                </div>

                {dictationChecked !== true &&
                dictationInput.length < lesson.dictationSentenceEn.length ? (
                  (() => {
                    const nextDictChar =
                      lesson.dictationSentenceEn[dictationInput.length];
                    const guide = nextDictChar
                      ? getFingerGuideForChar(nextDictChar)
                      : null;
                    return guide ? (
                      <div className="rounded-xl border border-primary-border/60 bg-surface px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                        <span>
                          ⌨️ تلميح الكيبورد بالإصبع الصحيح: الحرف التالي{' '}
                          <bdi dir="ltr" className="font-mono font-bold text-primary">
                            [{guide.requiresShift ? `Shift + ${guide.baseKey}` : guide.charLabel === ' ' ? 'Space' : guide.charLabel}]
                          </bdi>{' '}
                          ← <strong className="text-ink">{guide.handAr} · {guide.fingerAr}</strong>
                        </span>
                      </div>
                    ) : null;
                  })()
                ) : null}

                {dictationChecked !== null ? (
                  <div
                    className={`rounded-xl border p-3.5 text-xs sm:text-sm ${
                      dictationChecked
                        ? 'border-success-border bg-success-tint text-success'
                        : 'border-warning-border bg-warning-tint text-ink'
                    }`}
                  >
                    {dictationChecked ? (
                      <p className="font-bold">
                        ممتاز! كتبت الجملة الإنجليزية بدقة ١٠٠٪ ✅
                      </p>
                    ) : (
                      <div className="space-y-2">
                        <p className="font-bold">قريبة جداً! قارن كلماتك بالجملة الصحيحة:</p>
                        <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                          {(() => {
                            const expected = normalizeSpeechWords(
                              lesson.dictationSentenceEn,
                            );
                            const actualCounts = new Map<string, number>();
                            for (const w of normalizeSpeechWords(dictationInput)) {
                              actualCounts.set(w, (actualCounts.get(w) ?? 0) + 1);
                            }
                            return expected.map((word, idx) => {
                              const rem = actualCounts.get(word) ?? 0;
                              const matched = rem > 0;
                              if (matched) {
                                actualCounts.set(word, rem - 1);
                              }
                              return (
                                <span
                                  key={`${word}-${idx}`}
                                  className={`px-2 py-0.5 rounded-lg border font-latin font-bold text-xs ${
                                    matched
                                      ? 'border-success-border bg-success-tint text-success'
                                      : 'border-danger-border bg-danger-tint text-danger'
                                  }`}
                                >
                                  {matched ? '✓' : '✗'} {word}
                                </span>
                              );
                            });
                          })()}
                        </div>
                        <p dir="ltr" className="font-latin font-bold text-ink">
                          {lesson.dictationSentenceEn}
                        </p>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {/* AI Practice Bridge */}
              <div className="rounded-2xl border border-border-hairline bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-ink">
                    هل تريد التدرب أكثر في محادثة مفتوحة قبل الاختبار؟
                  </p>
                  <p className="text-xs text-ink-muted">
                    يمكنك فتح المعلم الذكي AI بسياق هذا الدرس أو الانتقال مباشرة لاجتياز بوابة الخطوة ٤.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    persistDraft({
                      lastStep: step,
                      dictationInput,
                      aiAnswerInput,
                    });
                    onClose();
                    onOpenAiWithLesson(lesson);
                  }}
                  className="studio-btn min-h-[44px] py-2 px-4 text-xs shrink-0"
                >
                  <Bot className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>محادثة AI جانبية</span>
                </button>
              </div>

              {step4Unlocked ? (
                <div className="rounded-xl border border-success-border bg-success-tint/40 p-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm font-bold text-success">
                    🤖 ممتاز! أصبحت بوابة اختبار الـ AI (الخطوة ٤) جاهزة الآن.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNavigateStep(4)}
                    className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                  >
                    <span>الانتقال إلى اختبار AI</span>
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* ================= STEP 4: AI VERIFICATION GATE ================= */}
          {step === 4 ? (
            <div className="space-y-4">
              <div
                data-tour="lesson-step4-aigate"
                className="rounded-2xl border border-primary-border bg-primary-tint/30 p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="studio-badge bg-primary text-primary-foreground border-primary">
                    <Bot className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>بوابة اختبار والتحقق بالـ AI قبل فتح الدرس التالي</span>
                  </span>
                  <span className="text-xs font-bold text-ink-muted tabular-nums">
                    درجة النجاح المطلوبة: <bdi dir="ltr">70%+</bdi>
                  </span>
                </div>

                <EnglishQuestionHeader
                  questionEn={lesson.aiVerificationPromptEn}
                  promptAr={lesson.aiVerificationPromptAr}
                  hintEn={`Write 1–3 natural sentences applying today's pattern: "${lesson.correctFormEn}".`}
                  hintAr={lesson.ruleExplanationAr}
                  audio={audio}
                  resetKey={`${lesson.id}-aigate`}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAiSample((prev) => !prev)}
                    className="studio-btn min-h-[40px] py-1.5 px-3 text-xs text-primary bg-surface"
                  >
                    <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {showAiSample ? 'إخفاء المثال المساعد' : 'عرض مثال استرشادي'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAiRuleHint((prev) => !prev)}
                    className="studio-btn min-h-[40px] py-1.5 px-3 text-xs text-ink bg-surface"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      {showAiRuleHint ? 'إخفاء القاعدة' : 'تذكير سريع بالقاعدة'}
                    </span>
                  </button>
                </div>

                {showAiSample ? (
                  <div className="rounded-xl border border-border-hairline bg-surface p-3.5 text-xs sm:text-sm space-y-1">
                    <p className="font-bold text-ink-muted">نموذج إجابة مشابه:</p>
                    <p dir="ltr" className="font-latin font-semibold text-ink">
                      {lesson.aiVerificationSampleEn}
                    </p>
                  </div>
                ) : null}

                {showAiRuleHint ? (
                  <div className="rounded-xl border border-primary-border bg-surface p-3.5 text-xs sm:text-sm space-y-1.5">
                    <p className="font-extrabold text-primary">
                      {lesson.ruleTitleAr}
                    </p>
                    <p className="text-ink-muted leading-relaxed">
                      {lesson.ruleExplanationAr}
                    </p>
                    <p dir="ltr" className="font-latin font-bold text-ink">
                      ✓ {lesson.correctFormEn}
                    </p>
                  </div>
                ) : null}

                {lesson.vocabCards.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-bold text-ink-muted">
                      كلمات مساعدة من الدرس (اضغط لإدراجها في إجابتك):
                    </p>
                    <div dir="ltr" className="flex flex-wrap items-center gap-2">
                      {lesson.vocabCards.slice(0, 6).map((card) => (
                        <button
                          key={`ai-chip-${card.id}`}
                          type="button"
                          onClick={() => {
                            const nextVal = aiAnswerInput.trim()
                              ? `${aiAnswerInput.trimEnd()} ${card.wordEn}`
                              : card.wordEn;
                            setAiAnswerInput(nextVal);
                            latestDraftSnapshotRef.current.dirtyText = true;
                          }}
                          className="studio-btn min-h-[40px] py-1.5 px-3 text-xs font-latin font-semibold bg-surface"
                        >
                          + {card.wordEn}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="space-y-2.5 pt-1">
                  <label
                    htmlFor="ai-gate-answer"
                    className="block text-xs font-bold text-ink"
                  >
                    اكتب أو أمْلِ إجابتك بالإنجليزية هنا:
                  </label>
                  <textarea
                    id="ai-gate-answer"
                    dir="ltr"
                    rows={3}
                    value={aiAnswerInput}
                    onChange={(e) => {
                      setAiAnswerInput(e.target.value);
                      latestDraftSnapshotRef.current.dirtyText = true;
                      setAiUsedMic(false);
                    }}
                    placeholder="Write your English answer here..."
                    className="studio-input text-start font-latin"
                  />

                  {micNoticeAr ? (
                    <p className="text-xs text-warning-hover font-semibold">
                      {micNoticeAr}
                    </p>
                  ) : null}

                  {aiListeningMic ? (
                    <div
                      role="status"
                      className="rounded-xl border border-primary-border bg-primary-tint/35 p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-primary flex items-center gap-1.5">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full bg-danger animate-pulse"
                            aria-hidden="true"
                          />
                          <span>مستشعر الصوت يستمع لك...</span>
                        </span>
                        <span
                          className={`studio-badge text-[11px] tabular-nums ${
                            micPeakPct >= 4
                              ? 'bg-success-tint text-success border-success-border'
                              : 'bg-surface text-ink-muted border-border-hairline'
                          }`}
                        >
                          {micPeakPct >= 4
                            ? '✓ تم التقاط صوتك بنجاح'
                            : 'تحدث الآن بوضوح...'}
                        </span>
                      </div>
                      <div
                        aria-label="مستوى صوت الميكروفون"
                        className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden"
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-100 ${
                            micPeakPct >= 4 ? 'bg-success' : 'bg-primary'
                          }`}
                          style={{ width: `${Math.max(8, micLevelPct)}%` }}
                        />
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => void startAiGateMic()}
                      aria-pressed={aiListeningMic}
                      className={`studio-btn min-h-[44px] py-2 px-4 text-xs sm:text-sm ${
                        aiListeningMic ? 'bg-danger text-white border-danger' : 'bg-surface'
                      }`}
                    >
                      {aiListeningMic ? (
                        <>
                          <MicOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>إيقاف التسجيل...</span>
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                          <span>إملاء بالمايك</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={!aiAnswerInput.trim() || aiSubmitting}
                      data-loading={aiSubmitting ? 'true' : undefined}
                      onClick={() => void handleSubmitAiVerification()}
                      className="studio-btn studio-btn-primary min-h-[44px] py-2 px-5 text-xs sm:text-sm"
                    >
                      {aiSubmitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>جاري تقييم إجابتك...</span>
                        </>
                      ) : (
                        <>
                          <Bot className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>أرسل للـ AI للتصحيح والتقييم 🤖</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* AI Grading Result Card */}
              {aiVerificationResult ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-2xl border p-5 space-y-3 ${
                    aiVerificationResult.passed
                      ? 'border-success-border bg-success-tint/45'
                      : 'border-warning-border bg-warning-tint/45'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {aiVerificationResult.passed ? (
                        <CheckCircle2
                          className="h-5 w-5 text-success shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="h-5 w-5 text-warning shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <h4 className="text-base font-extrabold text-ink">
                        {aiVerificationResult.passed
                          ? 'مبروك يا حسام! اجتزت بوابة الـ AI بنجاح 🎉'
                          : 'الدرس التالي ما زال مقفلاً — حاول التحسين وإعادة الإرسال'}
                      </h4>
                    </div>
                    <span
                      className={`studio-badge text-sm tabular-nums ${
                        aiVerificationResult.passed
                          ? 'bg-success text-white border-success'
                          : 'bg-warning text-white border-warning'
                      }`}
                    >
                      النتيجة: <bdi dir="ltr">{aiVerificationResult.scorePct}%</bdi>
                    </span>
                  </div>

                  {celebrateUnlock ? (
                    <div className="rounded-xl border border-success-border bg-surface px-3.5 py-2 text-xs font-extrabold text-success flex items-center gap-2">
                      <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        +50 XP! تم توثيق الخطوة {lesson.orderIndex} وفتح الخطوة التالية لك تلقائياً!
                      </span>
                    </div>
                  ) : null}

                  <p className="text-sm text-ink leading-relaxed">
                    {aiVerificationResult.feedbackAr}
                  </p>

                  {aiVerificationResult.correctedEn ? (
                    <div className="rounded-xl border border-border-hairline bg-surface p-3.5 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-primary">
                          الصياغة الإنجليزية الطبيعية:
                        </span>
                        <p
                          dir="ltr"
                          className="text-sm font-bold text-ink font-latin"
                        >
                          {aiVerificationResult.correctedEn}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakWithFemaleVoice(aiVerificationResult.correctedEn!)
                        }
                        className="studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0"
                      >
                        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>اسمع النطق</span>
                      </button>
                    </div>
                  ) : null}

                  {aiVerificationResult.passed ? (
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {nextSequentialLesson && onOpenNextLesson ? (
                        <button
                          type="button"
                          onClick={() => onOpenNextLesson(nextSequentialLesson)}
                          className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                        >
                          <span>
                            انتقل للخطوة <bdi dir="ltr">{nextSequentialLesson.orderIndex}</bdi> المفتوحة الآن
                          </span>
                          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </button>
                      ) : null}
                      {lesson.linkedQuizId ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenQuiz(lesson.linkedQuizId!);
                          }}
                          className="studio-btn min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                        >
                          <GraduationCap
                            className="h-4 w-4 text-primary shrink-0"
                            aria-hidden="true"
                          />
                          <span>فتح اختبار الدرس التفاعلي</span>
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
          </div>
        </div>

        {/* Sticky Footer Navigation */}
        <footer
          data-tour="lesson-step-footer"
          className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6 border-t border-border-strong bg-surface/95 backdrop-blur-sm"
        >
          <button
            type="button"
            disabled={step === 1}
            onClick={() => {
              const prevStep: LessonStep =
                step > 1 ? ((step - 1) as LessonStep) : 1;
              setStep(prevStep);
              persistDraft({ lastStep: prevStep });
            }}
            className="studio-btn min-h-[44px] py-2 px-4 text-xs sm:text-sm"
          >
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>الخطوة السابقة</span>
          </button>

          <div className="flex flex-col items-center text-center gap-0.5">
            <span className="text-xs font-extrabold text-ink-muted tabular-nums">
              خطوة <bdi dir="ltr">{step} / 4</bdi>
            </span>
            {nextHintAr ? (
              <span className="text-xs font-bold text-warning-hover">
                {nextHintAr}
              </span>
            ) : null}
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
              <span>الخطوة التالية</span>
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCloseModal}
              className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-xs sm:text-sm"
            >
              <span>إنهاء والعودة للدروس</span>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

export const LessonWorkspacePage = LessonPlayerModal;
