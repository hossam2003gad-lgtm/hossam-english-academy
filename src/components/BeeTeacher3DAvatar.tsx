import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { getActiveFullscreenElement } from '@/utils/fullscreen';
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Move,
  PauseCircle,
  PhoneCall,
  Pin,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AppState,
  EntryRole,
  InteractiveLesson,
} from '@/types/coach';
import type {
  HeaSiteCommandPayload,
  HeaStudentActionPayload,
  HeaVideoControlPayload,
  HeaVideoGuardAlertPayload,
  HeaVideoTelemetryPayload,
  VideoCheckpointItem,
} from '@/data/curriculum';
import {
  INTERACTIVE_LESSONS,
  getLessonById,
  getLessonByOrderIndex,
  type InteractiveLessonV2,
} from '@/data/lessons';
import {
  askBeeAssistant,
  buildRoleWelcomeSummaryAr,
} from '@/utils/aiTutor';
import {
  evaluateSpokenTranscript,
  extractEnglishForSpeech,
  getSpeechPlaybackState,
  getSpeechRecognitionCtor,
  normalizeSpeechWords,
  playFeedbackTone,
  speakBilingualText,
  stopSpeaking,
  subscribeSpeechPlayback,
} from '@/utils/audio';
import { dismissActiveGuidedTour } from '@/utils/guidedTour';
import {
  canAccessLessonForLearner,
  getLearnerProgressReport,
  getLessonTrackCategoryAr,
  switchTodayLessonByPreference,
  upsertFsrsCardInState,
  type CreateFsrsCardInput,
} from '@/utils/scheduler';

export type BeeTeacherTabTarget =
  | 'videos'
  | 'assessments'
  | 'timeline'
  | 'directive'
  | 'chat_reports';

export interface BeeTeacher3DAvatarProps {
  state: AppState;
  role: EntryRole;
  onUpdateState: (next: AppState) => void;
  onOpenTodayLesson?: (lesson: InteractiveLesson) => void;
  onNavigateTeacherTab?: (tab: BeeTeacherTabTarget) => void;
  onExecuteSiteCommand?: (cmd: HeaSiteCommandPayload) => void;
  onSaveFsrsCard?: (input: {
    frontEn: string;
    backAr: string;
    lessonId: string;
    exampleEn?: string;
  }) => void;
}

interface BeeThreadMessage {
  id: string;
  sender: 'bee' | 'user';
  textAr: string;
  speakEn?: string;
  actionTakenAr?: string;
  highlightsAr?: string[];
  createdAt: string;
}

interface ActiveVideoState {
  payload: HeaVideoTelemetryPayload;
  lastUpdated: number;
}

type FocusQuestionMode = 'mcq' | 'written' | 'oral';

interface VideoFocusSession {
  checkpoint: VideoCheckpointItem;
  lesson: InteractiveLessonV2;
  videoTitleAr: string;
  timestampSec: number;
  source: 'auto' | 'manual' | 'challenge';
}

interface ActiveSpeechRecognitionHandle {
  stop: () => void;
  abort?: () => void;
}

const BEE_SIZE = 108;
const BEE_HEIGHT = 126;
const VIEWPORT_PAD = 14;
const HEADER_SAFE_TOP = 76;
const BOTTOM_SAFE_GAP = 142;
const VIDEO_PLAYER_SELECTOR =
  '[data-tour="studio-video-player"], [data-tour="lesson-step1-video"]';

type NahoolPose = 'idle' | 'flying' | 'speaking' | 'teaching_video' | 'pointing';

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
}

function formatSecondsMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSec) ? totalSec : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function normalizeWrittenText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSafeViewportBounds(): {
  vw: number;
  vh: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  if (typeof window === 'undefined') {
    return { vw: 1280, vh: 800, minX: 16, maxX: 1170, minY: 80, maxY: 660 };
  }
  const vw = Math.max(320, window.innerWidth);
  const vh = Math.max(480, window.innerHeight);
  return {
    vw,
    vh,
    minX: VIEWPORT_PAD,
    maxX: Math.max(VIEWPORT_PAD, vw - BEE_SIZE - VIEWPORT_PAD),
    minY: HEADER_SAFE_TOP,
    maxY: Math.max(HEADER_SAFE_TOP, vh - BOTTOM_SAFE_GAP),
  };
}

function buildRoamWaypoints(vw: number, vh: number): Array<{ x: number; y: number }> {
  const minX = VIEWPORT_PAD;
  const maxX = Math.max(minX, vw - BEE_SIZE - VIEWPORT_PAD);
  const minY = HEADER_SAFE_TOP + 12;
  const maxY = Math.max(minY, vh - BOTTOM_SAFE_GAP - 22);

  return [
    { x: minX + 8, y: maxY - 26 },
    { x: minX + 12, y: clamp(vh * 0.4, minY, maxY) },
    { x: maxX - 10, y: clamp(vh * 0.48, minY, maxY) },
    { x: maxX - 8, y: maxY - 26 },
    { x: clamp(vw * 0.14, minX, maxX), y: maxY - 16 },
  ];
}

function findDomAnchorPos(
  selector: string,
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  preferTopEdge = true,
): { x: number; y: number } | null {
  if (typeof document === 'undefined') return null;
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width < 40 || rect.height < 40) return null;
  if (rect.bottom < HEADER_SAFE_TOP || rect.top > window.innerHeight - 40) {
    return null;
  }
  const targetX = clamp(rect.right - BEE_SIZE - 14, bounds.minX, bounds.maxX);
  const rawY = preferTopEdge
    ? rect.top + 14
    : rect.bottom - BEE_HEIGHT - 12;
  const targetY = clamp(rawY, bounds.minY, bounds.maxY);
  return { x: targetX, y: targetY };
}

function resolveCurrentTodayLesson(state: AppState): InteractiveLessonV2 {
  const latestSwapped = (state.studyTelemetry?.recentEvents ?? []).find(
    (ev) => ev.kind === 'lesson_swapped' && ev.lessonId,
  );
  if (latestSwapped?.lessonId) {
    const matched = getLessonById(latestSwapped.lessonId);
    if (matched) return matched;
  }

  const taggedTask = state.tasks.find(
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

  const report = getLearnerProgressReport(state);
  return (
    getLessonByOrderIndex(report.unlockedStepNumber) ??
    INTERACTIVE_LESSONS[0]
  );
}

function buildFallbackLessonCheckpoint(
  lesson: InteractiveLessonV2,
  currentTimeSec: number,
): VideoCheckpointItem {
  const primaryPhrase = lesson.speakingPhrases[0];
  const keyPhraseEn = primaryPhrase?.en || lesson.correctFormEn;
  const keyPhraseMeaningAr = primaryPhrase?.ar || lesson.titleAr;
  const breakdownText =
    Array.isArray(lesson.simpleBreakdownAr) && lesson.simpleBreakdownAr.length > 0
      ? lesson.simpleBreakdownAr.join(' · ')
      : lesson.goalAr;
  return {
    id: `nahool-fallback-${lesson.id}`,
    videoIdOrIndex: 0,
    timeSec: Math.max(0, Math.floor(currentTimeSec)),
    promptEn: `How do you say "${keyPhraseMeaningAr}" accurately in English?`,
    options: [
      keyPhraseEn,
      'I am go now without rule',
      'Skip this step completely',
    ],
    correctIndex: 0,
    explanationEn: `${keyPhraseEn} is the accurate natural expression for this lesson.`,
    explanationAr: breakdownText,
    focusNoteAr: lesson.whyItMattersAr ?? lesson.goalAr,
    keyPhraseEn,
    keyPhraseMeaningAr,
    checkpointMode: 'mcq',
    acceptedAnswers: [keyPhraseEn],
  };
}

function resolveCandidateCheckpoints(
  activeVideo: ActiveVideoState | null,
  fallbackLesson: InteractiveLessonV2,
  telemetryOverride?: HeaVideoTelemetryPayload | null,
): VideoCheckpointItem[] {
  const payload = telemetryOverride ?? activeVideo?.payload;
  const lessonCheckpoints: VideoCheckpointItem[] =
    (payload?.checkpoints && payload.checkpoints.length > 0
      ? payload.checkpoints
      : payload?.lessonId
        ? getLessonById(payload.lessonId)?.videoCheckpoints
        : undefined) ?? fallbackLesson.videoCheckpoints;

  if (lessonCheckpoints.length === 0) {
    return [buildFallbackLessonCheckpoint(fallbackLesson, payload?.currentTimeSec ?? 30)];
  }

  if (
    payload?.videoId &&
    lessonCheckpoints.some(
      (cp: VideoCheckpointItem) =>
        typeof cp.videoIdOrIndex === 'string' && cp.videoIdOrIndex === payload.videoId,
    )
  ) {
    return lessonCheckpoints.filter(
      (cp: VideoCheckpointItem) => cp.videoIdOrIndex === payload.videoId,
    );
  }

  return lessonCheckpoints;
}

function pickCheckpointForFocus(
  checkpoints: VideoCheckpointItem[],
  passedSet: Set<string>,
  currentTimeSec: number,
): VideoCheckpointItem {
  const unanswered = checkpoints.filter((cp) => !passedSet.has(cp.id));
  const pool = unanswered.length > 0 ? unanswered : checkpoints;

  const nearby = pool
    .filter((cp) => cp.timeSec >= currentTimeSec - 15 && cp.timeSec <= currentTimeSec + 60)
    .sort((a, b) => Math.abs(a.timeSec - currentTimeSec) - Math.abs(b.timeSec - currentTimeSec));

  if (nearby.length > 0) return nearby[0];

  const sortedByDistance = [...pool].sort(
    (a, b) => Math.abs(a.timeSec - currentTimeSec) - Math.abs(b.timeSec - currentTimeSec),
  );
  return sortedByDistance[0] ?? pool[0];
}

function buildBilingualFocusTipAr(
  cp: VideoCheckpointItem,
  lesson: InteractiveLesson,
): string {
  const isStarter = lesson.cefrLevel === 'A0' || lesson.cefrLevel === 'A1';
  if (cp.keyPhraseEn) {
    const meaning = cp.keyPhraseMeaningAr || cp.explanationAr;
    return isStarter
      ? `تلميح نحول الثنائي (${lesson.cefrLevel}): ركّز على عبارة "${cp.keyPhraseEn}" ومعناها ببساطة: ${meaning}.`
      : `تلميح نحول (${lesson.cefrLevel}): العبارة المفتاحية هي "${cp.keyPhraseEn}" — ${meaning}.`;
  }
  const enHint = cp.explanationEn || extractEnglishForSpeech(cp.promptEn);
  return isStarter && enHint
    ? `تلميح نحول الثنائي (${lesson.cefrLevel}): ${enHint} — يعني ببساطة: ${cp.explanationAr}`
    : `تلميح نحول (${lesson.cefrLevel}): ${cp.explanationAr}`;
}

function resolveCheckpointFsrsPayload(
  cp: VideoCheckpointItem,
  lesson: InteractiveLesson,
): { frontEn: string; backAr: string; exampleEn: string } {
  const correctOpt = cp.options[cp.correctIndex] ?? '';
  const extractedFromOpt = extractEnglishForSpeech(correctOpt);
  const extractedFromPrompt = extractEnglishForSpeech(cp.promptEn);
  const frontEn = (
    cp.keyPhraseEn?.trim() ||
    extractedFromOpt ||
    extractedFromPrompt ||
    lesson.correctFormEn
  ).slice(0, 120);
  const backAr = (
    cp.keyPhraseMeaningAr?.trim() ||
    cp.explanationAr ||
    lesson.titleAr
  ).trim();
  return {
    frontEn,
    backAr,
    exampleEn: cp.promptEn,
  };
}

function resolveCheckpointTargetSpeech(
  cp: VideoCheckpointItem,
  lesson: InteractiveLesson,
): string {
  const candidate =
    cp.keyPhraseEn?.trim() ||
    extractEnglishForSpeech(cp.options[cp.correctIndex] ?? '') ||
    extractEnglishForSpeech(cp.promptEn) ||
    lesson.speakingPhrases[0]?.en ||
    lesson.correctFormEn;
  return candidate.trim();
}

function isWrittenCheckpointAnswerValid(
  userInput: string,
  cp: VideoCheckpointItem,
): boolean {
  const normalizedInput = normalizeWrittenText(userInput);
  if (!normalizedInput) return false;
  const spokenInputNorm = normalizeSpeechWords(userInput).join(' ');

  const candidates = [
    ...(cp.acceptedAnswers ?? []),
    cp.keyPhraseEn ?? '',
    cp.options[cp.correctIndex] ?? '',
  ]
    .map((item) => item.trim())
    .filter(Boolean);

  for (const candidate of candidates) {
    const normCand = normalizeWrittenText(candidate);
    if (!normCand) continue;
    if (normalizedInput === normCand) return true;
    const spokenCand = normalizeSpeechWords(candidate).join(' ');
    if (spokenInputNorm && spokenCand && spokenInputNorm === spokenCand) {
      return true;
    }

    const candWords = normCand.split(' ').filter(Boolean);
    const inputWords = normalizedInput.split(' ').filter(Boolean);
    if (candWords.length >= 4 && inputWords.length >= 2) {
      const stopWords = new Set(['the', 'a', 'an', 'is', 'are', 'to', 'of', 'in', 'on', 'and', 'or']);
      const meaningfulCand = candWords.filter((w) => !stopWords.has(w));
      const targetList = meaningfulCand.length > 0 ? meaningfulCand : candWords;
      const inputSet = new Set(inputWords);
      const hits = targetList.filter((w) => inputSet.has(w)).length;
      if (hits / targetList.length >= 0.72) {
        return true;
      }
    }
  }

  return false;
}

const STUDENT_QUICK_CHIPS = [
  'شو درس اليوم؟',
  'نصائح لتحسين لغتي ولفظي',
  'كبر الفيديو مع نحول',
] as const;

const NAHOOL_LIVING_TOUR_STEPS: Array<{
  titleAr: string;
  bodyAr: string;
  speakEn: string;
  selectors: string[];
}> = [
  {
    titleAr: '١. معلمك الحي ودرس اليوم المسموح',
    bodyAr:
      'أهلاً بك يا بطل! أنا نحول — معلمك الحي 3D. من هنا تتابع درس اليوم، ولا أسمح بالقفز لمستوى أعلى حتى تتقن مستواك، لكن يمكنك التبديل بين مواضيع نفس المستوى (حروف، أرقام، قواعد).',
    speakEn: 'Welcome! I am Nahool your living 3D teacher. Let us master each level step by step!',
    selectors: ['[data-tour="daily-hero-card"]', '[data-tour="lesson-step1-video"]', '[data-testid="bee-teacher-avatar-trigger"]'],
  },
  {
    titleAr: '٢. شريط التنقل والأدوات الكاملة',
    bodyAr:
      'من الشريط العلوي تتنقل بين حصتي الآن، مختبر الكيبورد السريع، وتقدمك — ويمكنك أن تطلب مني فتح أي صفحة أو فيديو مباشرة بالشات أو الصوت!',
    speakEn: 'You can ask me anytime to open any page, lesson, or video hands-free!',
    selectors: ['[data-tour="header-nav-tabs"]', '[data-tour="header-status-pills"]'],
  },
  {
    titleAr: '٣. تحاور معي بالصوت وافحص نطقك',
    bodyAr:
      'اضغط زر «اسمعني وتفاعل» الأخضر واختر وضع «فحص نطقي الآن» لتتكلم بالإنجليزية فأقيّم مخارج حروفك (مثل P و V و TH) وأعطيك نصائح عملية لتحسين لغتك.',
    speakEn: 'Click listen to me and switch to pronunciation check so I can hear your English and coach you!',
    selectors: ['[data-testid="nahool-listen-to-me-pill"]', '[data-testid="bee-teacher-avatar-trigger"]'],
  },
  {
    titleAr: '٤. حماية الفيديو والتكبير بدون اختفاء نحول',
    bodyAr:
      'أثناء مشاهدة الفيديو أمنع تخطي الشرح (المقدمة فقط مسموحة) وأمنع التسريع فوق 1x، كما يمكنك الضغط على «تكبير مع نحول» لتكبر الفيديو دون أن أختفي!',
    speakEn: 'Use enlarge with Nahool so I stay right above your video guarding your learning!',
    selectors: ['[data-tour="studio-video-player"]', '[data-tour="lesson-step1-video"]', '[data-tour="header-teacher-portal"]'],
  },
];

const TEACHER_QUICK_CHIPS = [
  'هل حسام نشط الآن؟',
  'أعطني ملخص التقرير',
  'نقاط ضعف حسام',
  'اقترح مصدر للطالب',
] as const;

export function BeeTeacher3DAvatar({
  state,
  role,
  onUpdateState,
  onOpenTodayLesson,
  onNavigateTeacherTab,
  onExecuteSiteCommand,
  onSaveFsrsCard,
}: BeeTeacher3DAvatarProps) {
  const initialBounds = getSafeViewportBounds();
  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: initialBounds.minX + 10,
    y: clamp(initialBounds.vh - 188, initialBounds.minY, initialBounds.maxY),
  }));
  const [isPinned, setIsPinned] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showDrawerExtras, setShowDrawerExtras] = useState(false);
  const [fullscreenHost, setFullscreenHost] = useState<Element | null>(() =>
    getActiveFullscreenElement(),
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncFs = () => setFullscreenHost(getActiveFullscreenElement());
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      document.removeEventListener('webkitfullscreenchange', syncFs);
    };
  }, []);
  const [greetingDismissed, setGreetingDismissed] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [continuousVoiceMode, setContinuousVoiceMode] = useState(false);
  const [micLang, setMicLang] = useState<'ar-SA' | 'en-US'>('ar-SA');
  const [voiceCoachMode, setVoiceCoachMode] = useState<'dialogue' | 'pronunciation_check'>('dialogue');
  const [interimSpeechText, setInterimSpeechText] = useState('');
  const [nahoolTourStep, setNahoolTourStep] = useState<number | null>(null);
  const [liveReactionToast, setLiveReactionToast] = useState<{
    kind: 'guard' | 'action';
    titleAr: string;
    detailAr: string;
    tipAr?: string;
  } | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [nahoolPose, setNahoolPose] = useState<NahoolPose>('idle');
  const [targetDockPos, setTargetDockPos] = useState<{ x: number; y: number } | null>(null);
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [voiceNoticeAr, setVoiceNoticeAr] = useState<string | null>(null);
  const [localSpeaking, setLocalSpeaking] = useState(false);
  const [globalSpeechActive, setGlobalSpeechActive] = useState(
    () => getSpeechPlaybackState().isSpeaking,
  );
  const [pupilOffset, setPupilOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [bankTilt, setBankTilt] = useState<{ yaw: number; pitch: number }>({
    yaw: 0,
    pitch: 0,
  });

  // Live video companion & focus mode state
  const [activeVideo, setActiveVideo] = useState<ActiveVideoState | null>(null);
  const [focusSession, setFocusSession] = useState<VideoFocusSession | null>(null);
  const [focusQuestionMode, setFocusQuestionMode] = useState<FocusQuestionMode>('mcq');
  const [focusSelectedOptionIdx, setFocusSelectedOptionIdx] = useState<number | null>(null);
  const [focusWrittenInput, setFocusWrittenInput] = useState('');
  const [focusOralTranscript, setFocusOralTranscript] = useState('');
  const [focusOralAccuracyPct, setFocusOralAccuracyPct] = useState<number | null>(null);
  const [focusOralFeedbackAr, setFocusOralFeedbackAr] = useState<string | null>(null);
  const [isFocusMicListening, setIsFocusMicListening] = useState(false);
  const [focusFeedback, setFocusFeedback] = useState<{
    kind: 'success' | 'error' | 'info';
    messageAr: string;
  } | null>(null);
  const [savedFsrsCheckpointIds, setSavedFsrsCheckpointIds] = useState<Record<string, boolean>>({});
  const [localPassedCheckpointIds, setLocalPassedCheckpointIds] = useState<string[]>([]);

  const posRef = useRef(pos);
  posRef.current = pos;

  const didDragRef = useRef(false);
  const dragSessionRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const waypointIndexRef = useRef(1);
  const recognitionRef = useRef<ActiveSpeechRecognitionHandle | null>(null);
  const focusRecognitionRef = useRef<ActiveSpeechRecognitionHandle | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);
  const lastWelcomedRoleRef = useRef<EntryRole | null>(null);
  const autoTriggeredCheckpointIdsRef = useRef<Set<string>>(new Set());
  const isDispatchingVideoControlRef = useRef(false);
  const poseTimeoutRef = useRef<number | null>(null);
  const videoScrollTimerRef = useRef<number | null>(null);
  const videoAnchorTimerRef = useRef<number | null>(null);
  const continuousMicTimerRef = useRef<number | null>(null);
  const nahoolPoseRef = useRef<NahoolPose>(nahoolPose);
  nahoolPoseRef.current = nahoolPose;
  const isVideoEngagedRef = useRef(false);
  isVideoEngagedRef.current = Boolean(
    (role === 'student' && activeVideo?.payload.isPlaying) || focusSession,
  );
  const isChatOpenRef = useRef(isChatOpen);
  isChatOpenRef.current = isChatOpen;
  const isListeningRef = useRef(isListening);
  isListeningRef.current = isListening;
  const continuousVoiceModeRef = useRef(continuousVoiceMode);
  continuousVoiceModeRef.current = continuousVoiceMode;
  const voiceCoachModeRef = useRef(voiceCoachMode);
  voiceCoachModeRef.current = voiceCoachMode;
  const reactionToastTimerRef = useRef<number | null>(null);
  const micSilenceTimerRef = useRef<number | null>(null);
  const micBufferTextRef = useRef<string>('');
  const micManualActionRef = useRef<'none' | 'cancel' | 'send'>('none');
  const startMicSessionRef = useRef<() => void>(() => {});

  const lessonAccessEntries = useMemo(() => {
    const ordered = [...INTERACTIVE_LESSONS].sort((a, b) => a.orderIndex - b.orderIndex);
    const items = ordered.map((lesson) => ({
      lesson,
      access: canAccessLessonForLearner(state, lesson),
      trackAr: getLessonTrackCategoryAr(lesson),
    }));
    return {
      unlockedCefrLevel: items[0]?.access.unlockedCefrLevel ?? 'A0',
      allowed: items.filter((item) => item.access.allowed),
      locked: items.filter((item) => !item.access.allowed),
    };
  }, [state]);

  const welcomeSummary = useMemo(
    () => buildRoleWelcomeSummaryAr(state, role),
    [state, role],
  );
  const activeTodayLesson = useMemo(
    () => resolveCurrentTodayLesson(state),
    [state],
  );

  const [messages, setMessages] = useState<BeeThreadMessage[]>(() => [
    {
      id: `nahool-welcome-${role}-${Date.now()}`,
      sender: 'bee',
      textAr: `${welcomeSummary.greetingAr}\n${welcomeSummary.summaryAr}`,
      speakEn: welcomeSummary.speakTextEn,
      highlightsAr: welcomeSummary.highlightsAr,
      createdAt: new Date().toISOString(),
    },
  ]);

  const audioPrefs = state.settings.audio;
  const isSpeaking = localSpeaking || globalSpeechActive;

  useEffect(() => {
    return subscribeSpeechPlayback((playback) => {
      setGlobalSpeechActive(playback.isSpeaking);
    });
  }, []);

  const scheduleAutoResumeMicIfContinuous = useCallback(() => {
    if (
      typeof window === 'undefined' ||
      !continuousVoiceModeRef.current ||
      !isChatOpenRef.current
    ) {
      return;
    }
    if (continuousMicTimerRef.current !== null) {
      window.clearTimeout(continuousMicTimerRef.current);
    }
    // Wait cleanly 950ms after Nahool finishes speaking, and NEVER toggle off an already-active mic!
    continuousMicTimerRef.current = window.setTimeout(() => {
      continuousMicTimerRef.current = null;
      const playbackNow = getSpeechPlaybackState();
      if (
        continuousVoiceModeRef.current &&
        isChatOpenRef.current &&
        !isListeningRef.current &&
        !recognitionRef.current &&
        !playbackNow.isSpeaking &&
        !playbackNow.isLoading
      ) {
        startMicSessionRef.current();
      }
    }, 950);
  }, []);

  const speakBeeText = useCallback(
    (
      englishHint?: string,
      arabicText?: string,
      options?: {
        useNeuralTts?: boolean;
        rateOverride?: number;
        speakArabicFirst?: boolean;
      },
    ) => {
      // Unify voice output strictly with written chat content (prefer full chat message over separate hint)
      const exactTextToSpeak = (
        (arabicText && arabicText.trim()) ||
        (englishHint && englishHint.trim()) ||
        ''
      )
        .replace(/\s+/g, ' ')
        .trim();

      if (!exactTextToSpeak) return;

      // Never leave active microphone open while Nahool speaks so it won't cut off or echo
      if (micSilenceTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(micSilenceTimerRef.current);
        micSilenceTimerRef.current = null;
      }
      if (recognitionRef.current) {
        micManualActionRef.current = 'cancel';
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore stop errors
        }
        setIsListening(false);
        setInterimSpeechText('');
      }

      stopSpeaking();
      if (continuousMicTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(continuousMicTimerRef.current);
        continuousMicTimerRef.current = null;
      }

      const started = speakBilingualText(exactTextToSpeak, {
        accent: audioPrefs?.accent ?? 'en-US',
        rate: options?.rateOverride ?? audioPrefs?.rate ?? 0.95,
        voicePreference: audioPrefs?.voicePreference ?? 'female',
        preferredVoiceName: audioPrefs?.preferredVoiceName,
        preferredNeuralVoiceId: audioPrefs?.preferredNeuralVoiceId,
        useNeuralTts: options?.useNeuralTts ?? true,
        onStart: () => setLocalSpeaking(true),
        onEnd: () => {
          setLocalSpeaking(false);
          scheduleAutoResumeMicIfContinuous();
        },
        onError: () => setLocalSpeaking(false),
      });

      if (!started) {
        setLocalSpeaking(false);
      }
    },
    [audioPrefs, scheduleAutoResumeMicIfContinuous],
  );

  const clearVideoDockTimers = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (videoScrollTimerRef.current !== null) {
      window.clearTimeout(videoScrollTimerRef.current);
      videoScrollTimerRef.current = null;
    }
    if (videoAnchorTimerRef.current !== null) {
      window.clearTimeout(videoAnchorTimerRef.current);
      videoAnchorTimerRef.current = null;
    }
  }, []);

  const flyAndPoseToward = useCallback(
    (pose: NahoolPose, selector?: string, durationMs = 2200) => {
      setNahoolPose(pose);
      if (selector) {
        const bounds = getSafeViewportBounds();
        const anchor = findDomAnchorPos(selector, bounds, true);
        if (anchor) {
          setTargetDockPos(anchor);
        } else if (!isVideoEngagedRef.current) {
          setTargetDockPos(null);
        }
      }
      if (typeof window !== 'undefined') {
        if (poseTimeoutRef.current !== null) {
          window.clearTimeout(poseTimeoutRef.current);
        }
        poseTimeoutRef.current = window.setTimeout(() => {
          poseTimeoutRef.current = null;
          setNahoolPose((curr) => (curr === 'pointing' ? 'idle' : curr));
          if (!isVideoEngagedRef.current) {
            setTargetDockPos(null);
          }
        }, durationMs);
      }
    },
    [],
  );

  const executeSiteCommand = useCallback(
    (cmd: HeaSiteCommandPayload) => {
      clearVideoDockTimers();
      dismissActiveGuidedTour();

      if (typeof window !== 'undefined' && cmd.action !== 'start_tour') {
        const winFlags = window as unknown as {
          __heaSuppressMediaTourUntil?: number;
          __heaSuppressLessonTourUntil?: number;
        };
        const until = Date.now() + 3500;
        winFlags.__heaSuppressMediaTourUntil = until;
        winFlags.__heaSuppressLessonTourUntil = until;
      }

      const isVideoDockCmd =
        (cmd.action === 'open_studio_tab' && cmd.studioTab === 'videos') ||
        cmd.action === 'play_video' ||
        cmd.action === 'video_control';

      if (isVideoDockCmd) {
        if (typeof window !== 'undefined') {
          if (poseTimeoutRef.current !== null) {
            window.clearTimeout(poseTimeoutRef.current);
            poseTimeoutRef.current = null;
          }
          // Suppress first-visit media_studio auto-tour so Step 1 doesn't scroll back to top
          (
            window as unknown as { __heaSuppressMediaTourUntil?: number }
          ).__heaSuppressMediaTourUntil = Date.now() + 2500;
        }
        setNahoolPose('teaching_video');
        const immediateAnchor = findDomAnchorPos(
          cmd.focusTargetSelector ?? VIDEO_PLAYER_SELECTOR,
          getSafeViewportBounds(),
          true,
        );
        if (immediateAnchor) {
          setTargetDockPos(immediateAnchor);
        }
      } else {
        flyAndPoseToward(
          'pointing',
          cmd.focusTargetSelector ?? '[data-tour="header-nav-tabs"]',
          1700,
        );
      }

      if (onExecuteSiteCommand) {
        onExecuteSiteCommand(cmd);
      } else if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent<HeaSiteCommandPayload>('hea:site-command', {
            detail: cmd,
          }),
        );
      }

      if (typeof window !== 'undefined' && isVideoDockCmd) {
        // Wait for App.tsx scrollTo to finish, then center the video player and dock onto its top-right edge
        videoScrollTimerRef.current = window.setTimeout(() => {
          videoScrollTimerRef.current = null;
          const videoEl = document.querySelector<HTMLElement>(VIDEO_PLAYER_SELECTOR);
          if (videoEl) {
            videoEl.scrollIntoView({ behavior: 'auto', block: 'center' });
            videoAnchorTimerRef.current = window.setTimeout(() => {
              videoAnchorTimerRef.current = null;
              const bounds = getSafeViewportBounds();
              const anchor = findDomAnchorPos(VIDEO_PLAYER_SELECTOR, bounds, true);
              if (anchor) {
                setTargetDockPos(anchor);
                setNahoolPose('teaching_video');
              }
            }, 60);
          }
        }, 420);
      }
    },
    [clearVideoDockTimers, flyAndPoseToward, onExecuteSiteCommand],
  );

  const dispatchVideoControl = useCallback((detail: HeaVideoControlPayload) => {
    if (typeof window === 'undefined') return;
    isDispatchingVideoControlRef.current = true;
    try {
      window.dispatchEvent(
        new CustomEvent<HeaVideoControlPayload>('hea:video-control', { detail }),
      );
    } finally {
      isDispatchingVideoControlRef.current = false;
    }
  }, []);

  const emitCheckpointPassed = useCallback((lessonId: string, checkpointId: string) => {
    setLocalPassedCheckpointIds((prev) =>
      prev.includes(checkpointId) ? prev : [...prev, checkpointId],
    );
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('hea:video-checkpoint-passed', {
          detail: { lessonId, checkpointId },
        }),
      );
    }
  }, []);

  const openFocusForCheckpoint = useCallback(
    (
      checkpoint: VideoCheckpointItem,
      source: 'auto' | 'manual' | 'challenge',
      telemetryOverride?: HeaVideoTelemetryPayload | null,
    ) => {
      focusRecognitionRef.current?.stop();
      setIsFocusMicListening(false);

      const telemetryPayload = telemetryOverride ?? activeVideo?.payload ?? null;
      const targetLesson =
        (telemetryPayload?.lessonId ? getLessonById(telemetryPayload.lessonId) : undefined) ??
        activeTodayLesson;
      const timestampSec = Math.max(
        0,
        Math.floor(telemetryPayload?.currentTimeSec ?? checkpoint.timeSec),
      );
      const videoTitleAr = telemetryPayload?.titleAr?.trim() || targetLesson.titleAr;

      let initialMode: FocusQuestionMode = 'mcq';
      if (source === 'challenge') {
        initialMode = checkpoint.checkpointMode === 'oral' ? 'oral' : 'written';
      } else if (checkpoint.checkpointMode === 'written') {
        initialMode = 'written';
      } else if (checkpoint.checkpointMode === 'oral') {
        initialMode = 'oral';
      }

      dispatchVideoControl({
        action: 'pause',
        reasonAr: 'توقيف ذكي من نحول للتركيز وطرح سؤال',
      });
      flyAndPoseToward(
        'teaching_video',
        VIDEO_PLAYER_SELECTOR,
        3600,
      );
      playFeedbackTone('step', audioPrefs?.soundEffects ?? true);

      if (voiceEnabled) {
        const noteTextAr =
          checkpoint.focusNoteAr || checkpoint.explanationAr || targetLesson.goalAr;
        const promptEn =
          checkpoint.keyPhraseEn || checkpoint.promptEn || targetLesson.correctFormEn;
        speakBeeText(promptEn, noteTextAr, {
          useNeuralTts: false,
          speakArabicFirst: true,
        });
      }

      setFocusQuestionMode(initialMode);
      setFocusSelectedOptionIdx(null);
      setFocusWrittenInput('');
      setFocusOralTranscript('');
      setFocusOralAccuracyPct(null);
      setFocusOralFeedbackAr(null);
      setFocusFeedback(null);
      setFocusSession({
        checkpoint,
        lesson: targetLesson,
        videoTitleAr,
        timestampSec,
        source,
      });
    },
    [
      activeTodayLesson,
      activeVideo,
      audioPrefs?.soundEffects,
      dispatchVideoControl,
      flyAndPoseToward,
      speakBeeText,
      voiceEnabled,
    ],
  );

  const handleTriggerManualFocus = useCallback(
    (
      source: 'manual' | 'challenge' = 'manual',
      hints?: {
        lessonId?: string;
        checkpointId?: string;
        currentTimeSec?: number;
        telemetryOverride?: HeaVideoTelemetryPayload | null;
      },
    ) => {
      const payload = hints?.telemetryOverride ?? activeVideo?.payload ?? null;
      const targetLesson =
        (hints?.lessonId ? getLessonById(hints.lessonId) : undefined) ??
        (payload?.lessonId ? getLessonById(payload.lessonId) : undefined) ??
        activeTodayLesson;
      const candidates = resolveCandidateCheckpoints(
        activeVideo,
        targetLesson,
        hints?.telemetryOverride,
      );
      const passedSet = new Set<string>([
        ...(payload?.passedCheckpointIds ?? []),
        ...(state.lessonGates?.[targetLesson.id]?.videoCheckpointsPassed ?? []),
        ...localPassedCheckpointIds,
      ]);

      const explicitCp = hints?.checkpointId
        ? candidates.find((cp) => cp.id === hints.checkpointId)
        : undefined;
      const chosen =
        explicitCp ??
        pickCheckpointForFocus(
          candidates,
          passedSet,
          hints?.currentTimeSec ?? payload?.currentTimeSec ?? 0,
        );

      openFocusForCheckpoint(chosen, source, payload);
    },
    [
      activeTodayLesson,
      activeVideo,
      localPassedCheckpointIds,
      openFocusForCheckpoint,
      state.lessonGates,
    ],
  );

  // Welcome fresh on mount / role switch
  useEffect(() => {
    if (lastWelcomedRoleRef.current === role) return;
    const isRoleSwitch = lastWelcomedRoleRef.current !== null;
    lastWelcomedRoleRef.current = role;

    setGreetingDismissed(false);

    if (isRoleSwitch) {
      setMessages((prev) => [
        ...prev.slice(-14),
        {
          id: `nahool-welcome-${role}-${Date.now()}`,
          sender: 'bee',
          textAr: `${welcomeSummary.greetingAr}\n${welcomeSummary.summaryAr}`,
          speakEn: welcomeSummary.speakTextEn,
          highlightsAr: welcomeSummary.highlightsAr,
          createdAt: new Date().toISOString(),
        },
      ]);
    }

    if (voiceEnabled) {
      speakBeeText(undefined, `${welcomeSummary.greetingAr} ${welcomeSummary.summaryAr}`, {
        useNeuralTts: true,
      });
    }
  }, [role, welcomeSummary, voiceEnabled, speakBeeText]);

  // Subscribe to live video telemetry and optional external focus triggers
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleTelemetry = (event: Event) => {
      const custom = event as CustomEvent<HeaVideoTelemetryPayload>;
      if (!custom.detail || typeof custom.detail.currentTimeSec !== 'number') return;
      setActiveVideo({
        payload: custom.detail,
        lastUpdated: Date.now(),
      });
    };

    const handleExternalFocus = (event: Event) => {
      if (role !== 'student') return;
      const custom = event as CustomEvent<
        Partial<HeaVideoTelemetryPayload> & {
          checkpointId?: string;
        }
      >;
      const detail = custom.detail;
      const telemetryOverride =
        detail && typeof detail.currentTimeSec === 'number' && typeof detail.titleAr === 'string'
          ? (detail as HeaVideoTelemetryPayload)
          : undefined;
      if (telemetryOverride) {
        setActiveVideo({
          payload: telemetryOverride,
          lastUpdated: Date.now(),
        });
      }
      handleTriggerManualFocus('manual', {
        lessonId: detail?.lessonId,
        checkpointId: detail?.checkpointId,
        currentTimeSec: detail?.currentTimeSec,
        telemetryOverride,
      });
    };

    const handleExternalPauseControl = (event: Event) => {
      if (isDispatchingVideoControlRef.current || role !== 'student') return;
      const custom = event as CustomEvent<HeaVideoControlPayload>;
      if (
        custom.detail?.action === 'pause' &&
        custom.detail.reasonAr &&
        (custom.detail.reasonAr.includes('تركيز') ||
          custom.detail.reasonAr.includes('نحول'))
      ) {
        setFocusSession((current) => {
          if (current) return current;
          handleTriggerManualFocus('manual');
          return current;
        });
      }
    };

    window.addEventListener('hea:video-telemetry', handleTelemetry);
    window.addEventListener('hea:video-focus-request', handleExternalFocus);
    window.addEventListener('hea:video-control', handleExternalPauseControl);
    return () => {
      window.removeEventListener('hea:video-telemetry', handleTelemetry);
      window.removeEventListener('hea:video-focus-request', handleExternalFocus);
      window.removeEventListener('hea:video-control', handleExternalPauseControl);
    };
  }, [role, handleTriggerManualFocus]);

  // Smart auto-pause when live playback crosses an unanswered checkpoint within [cp.timeSec, cp.timeSec + 5]
  useEffect(() => {
    if (role !== 'student') return;
    if (!activeVideo || !activeVideo.payload.isPlaying) return;
    if (focusSession) return;

    const payload = activeVideo.payload;
    const targetLesson =
      (payload.lessonId ? getLessonById(payload.lessonId) : undefined) ??
      activeTodayLesson;
    const candidates = resolveCandidateCheckpoints(activeVideo, targetLesson);
    const t = payload.currentTimeSec;

    const passedSet = new Set<string>([
      ...(payload.passedCheckpointIds ?? []),
      ...(state.lessonGates?.[targetLesson.id]?.videoCheckpointsPassed ?? []),
      ...localPassedCheckpointIds,
    ]);

    const crossed = candidates.find(
      (cp) =>
        !passedSet.has(cp.id) &&
        !autoTriggeredCheckpointIdsRef.current.has(cp.id) &&
        t >= cp.timeSec &&
        t <= cp.timeSec + 5,
    );

    if (crossed) {
      autoTriggeredCheckpointIdsRef.current.add(crossed.id);
      openFocusForCheckpoint(crossed, 'auto', payload);
    }
  }, [
    role,
    activeVideo,
    focusSession,
    activeTodayLesson,
    state.lessonGates,
    localPassedCheckpointIds,
    openFocusForCheckpoint,
  ]);

  // Summon Nahool from header CTA & auto-collapse untouched greeting bubble cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onSummon = () => {
      setGreetingDismissed(true);
      setIsChatOpen(true);
      playFeedbackTone('step', audioPrefs?.soundEffects ?? true);
      if (voiceEnabled && welcomeSummary.speakTextEn) {
        speakBeeText(welcomeSummary.speakTextEn, welcomeSummary.greetingAr, {
          speakArabicFirst: true,
        });
      }
    };
    window.addEventListener('hea:summon-nahool', onSummon);
    return () => window.removeEventListener('hea:summon-nahool', onSummon);
  }, [audioPrefs?.soundEffects, speakBeeText, voiceEnabled, welcomeSummary]);

  useEffect(() => {
    if (greetingDismissed || isHovered || isChatOpen || focusSession) return;
    const timer = window.setTimeout(() => {
      setGreetingDismissed(true);
    }, 11500);
    return () => window.clearTimeout(timer);
  }, [greetingDismissed, isHovered, isChatOpen, focusSession]);

  // Dock Nahool directly onto active video player while playing or focused
  useEffect(() => {
    if (role !== 'student') return;
    if (activeVideo?.payload.isPlaying || focusSession) {
      let rafId = 0;
      const syncAnchor = () => {
        const bounds = getSafeViewportBounds();
        const videoAnchor = findDomAnchorPos(VIDEO_PLAYER_SELECTOR, bounds, true);
        if (videoAnchor) {
          if (poseTimeoutRef.current !== null) {
            window.clearTimeout(poseTimeoutRef.current);
            poseTimeoutRef.current = null;
          }
          setTargetDockPos((prev) =>
            prev &&
            Math.abs(prev.x - videoAnchor.x) < 2 &&
            Math.abs(prev.y - videoAnchor.y) < 2
              ? prev
              : videoAnchor,
          );
        } else {
          setTargetDockPos(null);
        }
        setNahoolPose('teaching_video');
      };

      const scheduleSync = () => {
        if (rafId) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          syncAnchor();
        });
      };

      syncAnchor();
      const settleTimer1 = window.setTimeout(syncAnchor, 140);
      const settleTimer2 = window.setTimeout(syncAnchor, 420);
      window.addEventListener('scroll', scheduleSync, { passive: true, capture: true });
      window.addEventListener('resize', scheduleSync, { passive: true });
      return () => {
        if (rafId) window.cancelAnimationFrame(rafId);
        window.clearTimeout(settleTimer1);
        window.clearTimeout(settleTimer2);
        window.removeEventListener('scroll', scheduleSync, { capture: true });
        window.removeEventListener('resize', scheduleSync);
      };
    } else if (!focusSession) {
      setTargetDockPos(null);
      setNahoolPose((curr) => (curr === 'teaching_video' ? 'idle' : curr));
    }
  }, [
    role,
    activeVideo?.payload.isPlaying,
    activeVideo?.payload.resourceId,
    activeVideo?.payload.videoId,
    focusSession,
  ]);
  // Keep chat scrolled to newest turn
  useEffect(() => {
    if (!isChatOpen || !chatScrollRef.current) return;
    chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [messages, isChatOpen, isThinking]);

  // Clamp Nahool inside viewport on resize
  useEffect(() => {
    const handleResize = () => {
      const bounds = getSafeViewportBounds();
      setPos((prev) => ({
        x: clamp(prev.x, bounds.minX, bounds.maxX),
        y: clamp(prev.y, bounds.minY, bounds.maxY),
      }));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cursor-tracking glowing eyes
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const centerX = posRef.current.x + BEE_SIZE / 2;
      const centerY = posRef.current.y + 28;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const norm = Math.min(1, dist / 220);
      const px = Number(((dx / dist) * 3.1 * norm).toFixed(2));
      const py = Number(((dy / dist) * 2.4 * norm).toFixed(2));
      setPupilOffset({ x: px, y: py });
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  // Smooth free-roam flight loop + responsive docking toward video or site controls
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (
      reduced ||
      isPinned ||
      (isHovered && !targetDockPos) ||
      isDragging ||
      (isChatOpen && !targetDockPos)
    ) {
      if (reduced && targetDockPos && !isPinned && !isDragging) {
        setPos(targetDockPos);
      }
      setBankTilt({ yaw: 0, pitch: 0 });
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let dwellMs = 0;
    let lastDomVerifyMs = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (
        targetDockPos &&
        !isVideoEngagedRef.current &&
        nahoolPoseRef.current === 'teaching_video' &&
        now - lastDomVerifyMs >= 300
      ) {
        lastDomVerifyMs = now;
        if (!document.querySelector<HTMLElement>(VIDEO_PLAYER_SELECTOR)) {
          setTargetDockPos(null);
          setNahoolPose('idle');
          return;
        }
      }

      const bounds = getSafeViewportBounds();
      const waypoints = buildRoamWaypoints(bounds.vw, bounds.vh);
      const target = targetDockPos ?? waypoints[waypointIndexRef.current % waypoints.length];
      const current = posRef.current;

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const dist = Math.hypot(dx, dy);

      if (dist < (targetDockPos ? 6 : 14)) {
        if (!targetDockPos) {
          dwellMs += dt * 1000;
          if (dwellMs >= 2600) {
            dwellMs = 0;
            waypointIndexRef.current =
              (waypointIndexRef.current + 1) % waypoints.length;
          }
        }
        setBankTilt({ yaw: 0, pitch: 0 });
      } else {
        const speed = targetDockPos ? clamp(dist * 4.2, 480, 1800) : 38;
        const step = Math.min(dist, speed * dt);
        const vx = (dx / dist) * step;
        const vy = (dy / dist) * step;
        const bobY = Math.sin(now / 650) * 0.22;

        setPos({
          x: clamp(current.x + vx, bounds.minX, bounds.maxX),
          y: clamp(current.y + vy + bobY, bounds.minY, bounds.maxY),
        });
        setBankTilt({
          yaw: clamp((dx / Math.max(60, dist)) * 16, -16, 16),
          pitch: clamp((dy / Math.max(60, dist)) * -9, -9, 9),
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPinned, isHovered, isDragging, isChatOpen, targetDockPos]);

  // Pointer drag & drop handlers
  useEffect(() => {
    const handleGlobalMove = (e: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;
      const dx = e.clientX - session.startX;
      const dy = e.clientY - session.startY;
      if (!didDragRef.current && Math.hypot(dx, dy) >= 5) {
        didDragRef.current = true;
        setIsDragging(true);
      }
      if (didDragRef.current) {
        const bounds = getSafeViewportBounds();
        setPos({
          x: clamp(session.originX + dx, bounds.minX, bounds.maxX),
          y: clamp(session.originY + dy, bounds.minY, bounds.maxY),
        });
      }
    };

    const handleGlobalUp = () => {
      if (!dragSessionRef.current) return;
      const moved = didDragRef.current;
      dragSessionRef.current = null;
      setIsDragging(false);
      if (moved) {
        if (!isVideoEngagedRef.current) {
          setTargetDockPos(null);
          setNahoolPose((curr) => (curr === 'teaching_video' ? 'idle' : curr));
        }
      } else {
        setIsChatOpen((prev) => {
          const next = !prev;
          if (next) setGreetingDismissed(true);
          return next;
        });
      }
    };

    window.addEventListener('pointermove', handleGlobalMove);
    window.addEventListener('pointerup', handleGlobalUp);
    window.addEventListener('pointercancel', handleGlobalUp);
    return () => {
      window.removeEventListener('pointermove', handleGlobalMove);
      window.removeEventListener('pointerup', handleGlobalUp);
      window.removeEventListener('pointercancel', handleGlobalUp);
    };
  }, []);

  // Subscribe to Nahool Living Guided Tour, Video Guard Alerts, and All Student Site Actions
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStartLivingTour = () => {
      dismissActiveGuidedTour();
      setGreetingDismissed(true);
      setLiveReactionToast(null);
      setNahoolTourStep(0);
    };

    const handleVideoGuardAlert = (event: Event) => {
      const detail = (event as CustomEvent<HeaVideoGuardAlertPayload>).detail;
      if (!detail?.messageAr || role !== 'student') return;
      if (reactionToastTimerRef.current !== null) {
        window.clearTimeout(reactionToastTimerRef.current);
      }
      setGreetingDismissed(true);
      setLiveReactionToast({
        kind: 'guard',
        titleAr:
          detail.kind === 'speed_blocked'
            ? 'حماية السرعة من نحول (حد أقصى 1x)'
            : detail.kind === 'intro_skipped'
              ? 'تخطي المقدمة فقط'
              : 'حماية الشرح من نحول',
        detailAr: detail.messageAr,
        tipAr: 'شاهد الشرح بالترتيب وسيفتح معك التقييم بسهولة.',
      });
      flyAndPoseToward('teaching_video', VIDEO_PLAYER_SELECTOR, 4200);
      playFeedbackTone(detail.kind === 'intro_skipped' ? 'step' : 'error', audioPrefs?.soundEffects ?? true);
      setMessages((prev) => [
        ...prev.slice(-18),
        {
          id: `nahool-guard-${Date.now()}`,
          sender: 'bee',
          textAr: detail.messageAr,
          speakEn: detail.speakEn,
          actionTakenAr:
            detail.kind === 'speed_blocked'
              ? 'إرجاع السرعة إلى 1x'
              : detail.kind === 'intro_skipped'
                ? 'تخطي المقدمة فقط'
                : 'منع تخطي الشرح الأساسي',
          createdAt: new Date().toISOString(),
        },
      ]);
      if (voiceEnabled) {
        speakBeeText(detail.speakEn, detail.messageAr, { speakArabicFirst: true });
      }
      reactionToastTimerRef.current = window.setTimeout(() => {
        setLiveReactionToast(null);
      }, 6500);
    };

    const handleStudentActionReaction = (event: Event) => {
      const detail = (event as CustomEvent<HeaStudentActionPayload>).detail;
      if (!detail?.labelAr || role !== 'student') return;
      if (reactionToastTimerRef.current !== null) {
        window.clearTimeout(reactionToastTimerRef.current);
      }
      setGreetingDismissed(true);
      setLiveReactionToast({
        kind: 'action',
        titleAr: `نحول يتابعك: ${detail.labelAr}`,
        detailAr: detail.detailAr,
        tipAr: detail.coachingTipAr,
      });
      flyAndPoseToward(
        detail.passed === false ? 'pointing' : 'speaking',
        '[data-tour="daily-hero-card"], [data-tour="studio-video-player"], [data-tour="header-status-pills"]',
        3200,
      );
      setMessages((prev) => [
        ...prev.slice(-18),
        {
          id: `nahool-react-${Date.now()}`,
          sender: 'bee',
          textAr: `${detail.labelAr} — ${detail.detailAr}${detail.coachingTipAr ? `\nنصيحة نحول: ${detail.coachingTipAr}` : ''}`,
          actionTakenAr: detail.passed === false ? 'توجيه وتشجيع نحول' : 'تشجيع نحول الحي',
          createdAt: new Date().toISOString(),
        },
      ]);
      reactionToastTimerRef.current = window.setTimeout(() => {
        setLiveReactionToast(null);
      }, 5500);
    };

    window.addEventListener('hea:start-nahool-tour', handleStartLivingTour);
    window.addEventListener('hea:video-guard-alert', handleVideoGuardAlert);
    window.addEventListener('hea:student-action', handleStudentActionReaction);
    return () => {
      window.removeEventListener('hea:start-nahool-tour', handleStartLivingTour);
      window.removeEventListener('hea:video-guard-alert', handleVideoGuardAlert);
      window.removeEventListener('hea:student-action', handleStudentActionReaction);
      if (reactionToastTimerRef.current !== null) {
        window.clearTimeout(reactionToastTimerRef.current);
      }
    };
  }, [audioPrefs?.soundEffects, flyAndPoseToward, role, speakBeeText, voiceEnabled]);

  // Synchronize DOM spotlight & Nahool flight during Nahool Living Guided Tour
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const clearHighlights = () => {
      document
        .querySelectorAll('[data-nahool-tour-active="true"]')
        .forEach((el) => el.removeAttribute('data-nahool-tour-active'));
    };

    if (nahoolTourStep === null) {
      clearHighlights();
      return;
    }

    const stepDef = NAHOOL_LIVING_TOUR_STEPS[nahoolTourStep];
    if (!stepDef) {
      clearHighlights();
      setNahoolTourStep(null);
      return;
    }

    clearHighlights();
    let matchedSelector: string | undefined;
    for (const sel of stepDef.selectors) {
      const targetEl = document.querySelector<HTMLElement>(sel);
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        if (rect.width > 10 && rect.height > 10) {
          targetEl.setAttribute('data-nahool-tour-active', 'true');
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          matchedSelector = sel;
          break;
        }
      }
    }

    flyAndPoseToward('pointing', matchedSelector, 5500);
    if (voiceEnabled) {
      speakBeeText(stepDef.speakEn, stepDef.bodyAr, { speakArabicFirst: true });
    }

    return () => {
      clearHighlights();
    };
  }, [nahoolTourStep, flyAndPoseToward, speakBeeText, voiceEnabled]);

  // Close focus card or drawer on Escape & cleanup speech recognition on unmount
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (focusSession) {
        focusRecognitionRef.current?.stop();
        setIsFocusMicListening(false);
        setFocusSession(null);
      } else if (isChatOpen) {
        setIsChatOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [isChatOpen, focusSession]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      focusRecognitionRef.current?.stop();
      clearVideoDockTimers();
      if (typeof window !== 'undefined') {
        if (poseTimeoutRef.current !== null) {
          window.clearTimeout(poseTimeoutRef.current);
          poseTimeoutRef.current = null;
        }
        if (continuousMicTimerRef.current !== null) {
          window.clearTimeout(continuousMicTimerRef.current);
          continuousMicTimerRef.current = null;
        }
        if (micSilenceTimerRef.current !== null) {
          window.clearTimeout(micSilenceTimerRef.current);
          micSilenceTimerRef.current = null;
        }
      }
    };
  }, [clearVideoDockTimers]);

  const handleBeePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    didDragRef.current = false;
    dragSessionRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
    };
  };

  const handleToggleVoice = () => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeaking();
        setLocalSpeaking(false);
      } else {
        playFeedbackTone('step', audioPrefs?.soundEffects ?? true);
      }
      return next;
    });
  };

  const handleSendPromptRef = useRef<
    (overrideText?: string, opts?: { fromVoiceMic?: boolean }) => Promise<void>
  >(async () => {});

  const commitPendingSpeechNow = useCallback(() => {
    if (micSilenceTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(micSilenceTimerRef.current);
      micSilenceTimerRef.current = null;
    }
    const textToSend = micBufferTextRef.current.trim();
    micBufferTextRef.current = '';
    setInterimSpeechText('');
    setInputText('');
    if (recognitionRef.current) {
      micManualActionRef.current = 'send';
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    if (textToSend) {
      void handleSendPromptRef.current(textToSend, { fromVoiceMic: true });
    }
  }, []);

  const cancelListeningNow = useCallback(() => {
    if (micSilenceTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(micSilenceTimerRef.current);
      micSilenceTimerRef.current = null;
    }
    micBufferTextRef.current = '';
    setInterimSpeechText('');
    micManualActionRef.current = 'cancel';
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort?.();
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startMicListeningOnly = useCallback(() => {
    setVoiceEnabled(true);
    if (isListeningRef.current || recognitionRef.current) {
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceNoticeAr(
        'متصفحك لا يدعم التعرف التلقائي عبر Web Speech — استخدم زر «مكالمة حية» أو اكتب أي جملة إنجليزية وسيفحصها نحول ويرد عليك بنفس النص صوتياً.',
      );
      window.setTimeout(() => chatInputRef.current?.focus(), 60);
      return;
    }
    if (isSpeaking) {
      stopSpeaking();
      setLocalSpeaking(false);
    }

    const activeLang =
      voiceCoachModeRef.current === 'pronunciation_check' ? 'en-US' : micLang;
    const silenceHoldMs =
      voiceCoachModeRef.current === 'pronunciation_check' ? 2600 : 2100;

    const startRec = () => {
      if (isListeningRef.current || recognitionRef.current) return;
      try {
        const rec = new Ctor();
        rec.lang = activeLang;
        rec.continuous = true;
        rec.interimResults = true;
        rec.maxAlternatives = 1;
        micBufferTextRef.current = '';
        micManualActionRef.current = 'none';

        rec.onresult = (event) => {
          const resultsArr = event.results;
          if (!resultsArr || resultsArr.length === 0) return;
          const allPieces: string[] = [];
          for (let i = 0; i < resultsArr.length; i += 1) {
            const item = resultsArr[i] as {
              isFinal?: boolean;
              [idx: number]: { transcript?: string } | undefined;
            };
            const piece = item?.[0]?.transcript?.trim() ?? '';
            if (piece) {
              allPieces.push(piece);
            }
          }
          const combined = allPieces.join(' ').replace(/\s+/g, ' ').trim();
          if (!combined) return;

          micBufferTextRef.current = combined;
          setInterimSpeechText(combined);

          // Reset patient silence timer on every word/pause so Nahool NEVER interrupts mid-sentence!
          if (micSilenceTimerRef.current !== null && typeof window !== 'undefined') {
            window.clearTimeout(micSilenceTimerRef.current);
          }
          micSilenceTimerRef.current = window.setTimeout(() => {
            micSilenceTimerRef.current = null;
            commitPendingSpeechNow();
          }, silenceHoldMs);
        };

        rec.onerror = (errEvent: unknown) => {
          if (micSilenceTimerRef.current !== null && typeof window !== 'undefined') {
            window.clearTimeout(micSilenceTimerRef.current);
            micSilenceTimerRef.current = null;
          }
          recognitionRef.current = null;
          setIsListening(false);
          const pending = micBufferTextRef.current.trim();
          micBufferTextRef.current = '';
          setInterimSpeechText('');
          const errCode = (errEvent as { error?: string })?.error;
          if (errCode === 'aborted' || micManualActionRef.current !== 'none') {
            return;
          }
          if (pending) {
            void handleSendPromptRef.current(pending, { fromVoiceMic: true });
            return;
          }
          if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
            setVoiceNoticeAr(
              'إذن المايكروفون محظور في المتصفح — اضغط أيقونة القفل بجانب رابط الموقع واسمح بالمايكروفون ثم أعد المحاولة.',
            );
          } else if (errCode === 'no-speech') {
            setVoiceNoticeAr(
              'لم يلتقط المايكروفون كلاماً — اقترب وتحدث بصوت واضح أو جرّب وضع «فحص نطقي الآن».',
            );
          } else if (errCode === 'audio-capture') {
            setVoiceNoticeAr(
              'لا يوجد مايكروفون متصل أو هناك تطبيق آخر يستخدمه حالياً.',
            );
          } else {
            setVoiceNoticeAr(
              'تعذر التعرف السحابي بالمتصفح — يمكنك فتح «مكالمة حية» أو كتابة عبارتك هنا.',
            );
          }
        };

        rec.onend = () => {
          recognitionRef.current = null;
          setIsListening(false);
          if (micManualActionRef.current === 'cancel') {
            return;
          }
          const remaining = micBufferTextRef.current.trim();
          if (remaining && micManualActionRef.current === 'none') {
            if (micSilenceTimerRef.current !== null && typeof window !== 'undefined') {
              window.clearTimeout(micSilenceTimerRef.current);
            }
            micSilenceTimerRef.current = window.setTimeout(() => {
              micSilenceTimerRef.current = null;
              commitPendingSpeechNow();
            }, 650);
          }
        };

        recognitionRef.current = rec;
        setVoiceNoticeAr(null);
        setInterimSpeechText('');
        setIsListening(true);
        rec.start();
      } catch {
        recognitionRef.current = null;
        setIsListening(false);
        setVoiceNoticeAr('تعذر تشغيل المايكروفون.');
      }
    };

    // Wait cleanly so TTS playback stops completely before opening the mic
    window.setTimeout(startRec, isSpeaking ? 260 : 40);
  }, [commitPendingSpeechNow, isSpeaking, micLang]);

  startMicSessionRef.current = startMicListeningOnly;

  const handleToggleMic = useCallback(() => {
    if (isListeningRef.current || recognitionRef.current) {
      if (micBufferTextRef.current.trim()) {
        commitPendingSpeechNow();
      } else {
        cancelListeningNow();
      }
      return;
    }
    startMicListeningOnly();
  }, [cancelListeningNow, commitPendingSpeechNow, startMicListeningOnly]);

  const handleActivateListenAndInteract = useCallback(() => {
    dismissActiveGuidedTour();
    setGreetingDismissed(true);
    setIsChatOpen(true);
    setVoiceEnabled(true);
    setContinuousVoiceMode(true);
    playFeedbackTone('step', audioPrefs?.soundEffects ?? true);
    if (isListeningRef.current || recognitionRef.current) {
      handleToggleMic();
    } else {
      window.setTimeout(() => {
        startMicSessionRef.current();
      }, 90);
    }
  }, [audioPrefs?.soundEffects, handleToggleMic]);

  const handleLessonSelectChange = (lessonId: string) => {
    if (!lessonId) return;
    const { nextState, selectedLesson, confirmationAr, wasBlocked } =
      switchTodayLessonByPreference(state, lessonId);
    if (wasBlocked) {
      playFeedbackTone('error', audioPrefs?.soundEffects ?? true);
      setMessages((prev) => [
        ...prev.slice(-18),
        {
          id: `nahool-lock-${Date.now()}`,
          sender: 'bee',
          textAr: confirmationAr,
          speakEn: 'This lesson is in a higher locked level. Choose any topic within your current level!',
          actionTakenAr: 'حماية التدرج — الدرس مقفل في مستوى أعلى',
          createdAt: new Date().toISOString(),
        },
      ]);
      return;
    }

    onUpdateState(nextState);
    playFeedbackTone('success', audioPrefs?.soundEffects ?? true);

    const chatConfirmText = confirmationAr;
    setMessages((prev) => [
      ...prev.slice(-18),
      {
        id: `nahool-swap-${Date.now()}`,
        sender: 'bee',
        textAr: chatConfirmText,
        actionTakenAr: `تم تحديث درس اليوم إلى: ${selectedLesson.titleAr} (${selectedLesson.cefrLevel})`,
        createdAt: new Date().toISOString(),
      },
    ]);
    if (voiceEnabled) {
      speakBeeText(undefined, chatConfirmText);
    }
  };

  const handleSendPrompt = async (
    overrideText?: string,
    opts?: { fromVoiceMic?: boolean },
  ) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || isThinking) return;
    dismissActiveGuidedTour();
    setInterimSpeechText('');

    if (!overrideText) {
      setInputText('');
    }
    setVoiceNoticeAr(null);

    if (role === 'student' && text === 'ركّز معي بالفيديو') {
      const speakLine = 'Let us pause and focus on this key moment together!';
      setMessages((prev) => [
        ...prev.slice(-18),
        {
          id: `user-${Date.now()}`,
          sender: 'user',
          textAr: text,
          createdAt: new Date().toISOString(),
        },
        {
          id: `nahool-${Date.now() + 1}`,
          sender: 'bee',
          textAr:
            'أوقفت لك الفيديو وفتحت بطاقة التركيز الذكي من نحول مع المعلومة والسؤال التفاعلي.',
          speakEn: speakLine,
          actionTakenAr: 'تفعيل وضع التركيز على الفيديو مع نحول',
          createdAt: new Date().toISOString(),
        },
      ]);
      handleTriggerManualFocus('manual');
      return;
    }

    if (role === 'student' && text === 'تحدي شفوي/كتابي') {
      const speakLine = 'Awesome! Let us try a quick written or spoken challenge now.';
      setMessages((prev) => [
        ...prev.slice(-18),
        {
          id: `user-${Date.now()}`,
          sender: 'user',
          textAr: text,
          createdAt: new Date().toISOString(),
        },
        {
          id: `nahool-${Date.now() + 1}`,
          sender: 'bee',
          textAr:
            'جهزت لك تحدياً سريعاً من درسنا الحالي؛ يمكنك كتابة الإجابة بالإنجليزية أو التبديل للنطق الشفوي بالمايكروفون.',
          speakEn: speakLine,
          actionTakenAr: 'فتح تحدي نحول الكتابي والشفوي',
          createdAt: new Date().toISOString(),
        },
      ]);
      handleTriggerManualFocus('challenge');
      return;
    }

    if (role === 'student' && text === 'ابدأ الدرس الآن') {
      const targetLesson = activeTodayLesson;
      const startChatText = `هيا نبدأ الآن مع درس: ${targetLesson.titleAr} (${targetLesson.cefrLevel}).`;
      setMessages((prev) => [
        ...prev.slice(-18),
        {
          id: `user-${Date.now()}`,
          sender: 'user',
          textAr: text,
          createdAt: new Date().toISOString(),
        },
        {
          id: `nahool-${Date.now() + 1}`,
          sender: 'bee',
          textAr: startChatText,
          actionTakenAr: `فتح ${targetLesson.titleAr}`,
          createdAt: new Date().toISOString(),
        },
      ]);
      if (voiceEnabled) {
        speakBeeText(undefined, startChatText);
      }
      onOpenTodayLesson?.(targetLesson);
      return;
    }

    const userBubble: BeeThreadMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: 'user',
      textAr: text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev.slice(-18), userBubble]);
    setIsThinking(true);

    const activeTargetEn =
      activeTodayLesson.speakingPhrases[0]?.en || activeTodayLesson.correctFormEn;

    try {
      const res = await askBeeAssistant(state, role, text, {
        fromVoiceMic: opts?.fromVoiceMic,
        voiceCoachMode: voiceCoachModeRef.current === 'pronunciation_check',
        targetPhraseEn: activeTargetEn,
      });
      if (res.updatedState) {
        onUpdateState(res.updatedState);
        playFeedbackTone('success', audioPrefs?.soundEffects ?? true);
      } else if (res.siteCommand) {
        executeSiteCommand(res.siteCommand);
        playFeedbackTone('success', audioPrefs?.soundEffects ?? true);
      } else {
        playFeedbackTone('step', audioPrefs?.soundEffects ?? true);
      }

      const beeBubble: BeeThreadMessage = {
        id: `nahool-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sender: 'bee',
        textAr: res.replyAr,
        actionTakenAr: res.actionTakenAr,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev.slice(-18), beeBubble]);

      if (voiceEnabled) {
        speakBeeText(undefined, res.replyAr);
      }

      if (
        res.siteCommand?.action === 'video_control' &&
        res.siteCommand.videoControl?.action === 'pause' &&
        role === 'student'
      ) {
        handleTriggerManualFocus('manual');
      }
    } finally {
      setIsThinking(false);
    }
  };

  handleSendPromptRef.current = handleSendPrompt;

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    void handleSendPrompt();
  };

  // Focus card interactive handlers
  const handleSelectFocusMcq = (optIdx: number) => {
    if (!focusSession) return;
    const cp = focusSession.checkpoint;
    setFocusSelectedOptionIdx(optIdx);
    const isCorrect = optIdx === cp.correctIndex;
    playFeedbackTone(isCorrect ? 'success' : 'error', audioPrefs?.soundEffects ?? true);

    if (isCorrect) {
      setFocusFeedback({
        kind: 'success',
        messageAr: `أحسنت! إجابة صحيحة — ${cp.explanationAr}`,
      });
      emitCheckpointPassed(focusSession.lesson.id, cp.id);
      if (voiceEnabled) {
        speakBeeText(cp.keyPhraseEn || cp.explanationEn);
      }
    } else {
      setFocusFeedback({
        kind: 'error',
        messageAr: 'محاولة قريبة — راجع تركيز نحول على المعلومة بالأعلى ثم جرّب خياراً آخر.',
      });
    }
  };

  const handleSubmitFocusWritten = (e: FormEvent) => {
    e.preventDefault();
    if (!focusSession) return;
    const cp = focusSession.checkpoint;
    const trimmed = focusWrittenInput.trim();
    if (!trimmed) return;

    const ok = isWrittenCheckpointAnswerValid(trimmed, cp);
    playFeedbackTone(ok ? 'success' : 'error', audioPrefs?.soundEffects ?? true);

    if (ok) {
      setFocusFeedback({
        kind: 'success',
        messageAr: `ممتاز في الكتابة! إجابتك دقيقة — ${cp.explanationAr}`,
      });
      emitCheckpointPassed(focusSession.lesson.id, cp.id);
    } else {
      const sample = cp.acceptedAnswers?.[0] || cp.keyPhraseEn || cp.options[cp.correctIndex];
      setFocusFeedback({
        kind: 'error',
        messageAr: `قريبة جداً! اكتبها مثل: "${sample}" ثم تحقق مرة أخرى.`,
      });
    }
  };

  const handleToggleFocusOralMic = () => {
    if (!focusSession) return;
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setFocusOralFeedbackAr(
        'المايكروفون غير متاح في هذا المتصفح — استمع للنطق البطيء (0.75x) ثم اضغط زر التأكيد بالأسفل.',
      );
      return;
    }
    if (isFocusMicListening) {
      focusRecognitionRef.current?.stop();
      setIsFocusMicListening(false);
      return;
    }

    const targetSpeech = resolveCheckpointTargetSpeech(
      focusSession.checkpoint,
      focusSession.lesson,
    );

    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        setFocusOralTranscript(transcript);
        const evalRes = evaluateSpokenTranscript(targetSpeech, transcript);
        setFocusOralAccuracyPct(evalRes.accuracyPct);
        setFocusOralFeedbackAr(evalRes.feedbackAr);

        if (evalRes.accuracyPct >= 60) {
          playFeedbackTone('success', audioPrefs?.soundEffects ?? true);
          setFocusFeedback({
            kind: 'success',
            messageAr: `نطق رائع (${evalRes.accuracyPct}٪)! ${focusSession.checkpoint.explanationAr}`,
          });
          emitCheckpointPassed(focusSession.lesson.id, focusSession.checkpoint.id);
        } else {
          playFeedbackTone('step', audioPrefs?.soundEffects ?? true);
          setFocusFeedback({
            kind: 'info',
            messageAr: `التقطنا "${transcript}" (${evalRes.accuracyPct}٪) — اسمعها بسرعة 0.75x وأعد المحاولة أو أكد إذا نطقتها بوضوح.`,
          });
        }
      };
      rec.onerror = () => {
        setIsFocusMicListening(false);
        setFocusOralFeedbackAr('تعذر التقاط الصوت من المايكروفون — يمكنك استخدام زر التأكيد اليدوي.');
      };
      rec.onend = () => setIsFocusMicListening(false);
      focusRecognitionRef.current = rec;
      setFocusOralFeedbackAr(null);
      setIsFocusMicListening(true);
      rec.start();
    } catch {
      setIsFocusMicListening(false);
      setFocusOralFeedbackAr('تعذر فتح المايكروفون الآن.');
    }
  };

  const handleConfirmOralFallback = () => {
    if (!focusSession) return;
    playFeedbackTone('success', audioPrefs?.soundEffects ?? true);
    setFocusFeedback({
      kind: 'success',
      messageAr: `أحسنت! تم اعتماد التدريب الشفوي للقطة بنجاح — ${focusSession.checkpoint.explanationAr}`,
    });
    emitCheckpointPassed(focusSession.lesson.id, focusSession.checkpoint.id);
  };

  const handleRewind10Seconds = () => {
    if (!focusSession) return;
    const baseTime =
      activeVideo?.payload.currentTimeSec ?? focusSession.timestampSec ?? focusSession.checkpoint.timeSec;
    const rewindSec = Math.max(0, Math.floor(baseTime - 10));
    dispatchVideoControl({
      action: 'seek',
      seconds: rewindSec,
      reasonAr: 'إعادة آخر ١٠ ثوانٍ مع نحول',
    });
    dispatchVideoControl({
      action: 'play',
      reasonAr: 'تشغيل بعد إعادة ١٠ ثوانٍ',
    });
    playFeedbackTone('step', audioPrefs?.soundEffects ?? true);
    setFocusFeedback({
      kind: 'info',
      messageAr: `تمت إعادة الفيديو إلى الدقيقة ${formatSecondsMMSS(rewindSec)} وتشغيل المقطع لتثبيت الفهم.`,
    });
  };

  const handleSaveFocusPhraseToFsrs = () => {
    if (!focusSession) return;
    const cp = focusSession.checkpoint;
    const { frontEn, backAr, exampleEn } = resolveCheckpointFsrsPayload(
      cp,
      focusSession.lesson,
    );
    const targetLessonId = activeVideo?.payload.lessonId ?? focusSession.lesson.id;

    if (onSaveFsrsCard) {
      onSaveFsrsCard({
        frontEn,
        backAr,
        lessonId: targetLessonId,
        exampleEn,
      });
    } else {
      const fsrsPayload: CreateFsrsCardInput = {
        id: `fsrs-nahool-${cp.id}`,
        frontEn,
        backAr,
        lessonId: targetLessonId,
        exampleEn,
        kind: 'chunk',
      };
      onUpdateState(upsertFsrsCardInState(state, fsrsPayload));
    }

    setSavedFsrsCheckpointIds((prev) => ({ ...prev, [cp.id]: true }));
    playFeedbackTone('success', audioPrefs?.soundEffects ?? true);
    setFocusFeedback({
      kind: 'success',
      messageAr: `تم حفظ عبارة "${frontEn}" في دفتر نحول للمراجعة المتباعدة (FSRS).`,
    });
  };

  const handleResumeVideoFromFocus = () => {
    focusRecognitionRef.current?.stop();
    setIsFocusMicListening(false);
    dispatchVideoControl({
      action: 'play',
      reasonAr: 'استئناف المشاهدة بعد التركيز مع نحول',
    });
    setFocusSession(null);
  };

  // Compute safe placement for greeting bubble & chat drawer relative to Nahool position
  const bounds = getSafeViewportBounds();
  const isBeeInLowerHalf = pos.y > bounds.vh * 0.45;
  const isBeeOnLeftSide = pos.x < bounds.vw * 0.5;
  const BEE_WIDGET_HEIGHT = activeVideo ? 192 : 172;

  const bubbleWidth = Math.min(292, bounds.vw - 24);
  const bubblePositionStyle: CSSProperties =
    bounds.vw >= 520
      ? {
          position: 'fixed',
          zIndex: 42,
          width: bubbleWidth,
          left: clamp(
            isBeeOnLeftSide ? pos.x + BEE_SIZE + 14 : pos.x - bubbleWidth - 14,
            12,
            Math.max(12, bounds.vw - bubbleWidth - 12),
          ),
          ...(isBeeInLowerHalf
            ? {
                bottom: clamp(
                  bounds.vh - (pos.y + BEE_WIDGET_HEIGHT),
                  86,
                  Math.max(86, bounds.vh - 210),
                ),
              }
            : {
                top: clamp(
                  pos.y - 8,
                  HEADER_SAFE_TOP,
                  Math.max(HEADER_SAFE_TOP, bounds.vh - 200),
                ),
              }),
        }
      : isBeeInLowerHalf
        ? {
            position: 'fixed',
            zIndex: 42,
            width: bubbleWidth,
            left: clamp(
              isBeeOnLeftSide ? pos.x : pos.x + BEE_SIZE - bubbleWidth,
              12,
              Math.max(12, bounds.vw - bubbleWidth - 12),
            ),
            bottom: clamp(bounds.vh - pos.y + 8, 86, Math.max(86, bounds.vh - 210)),
          }
        : {
            position: 'fixed',
            zIndex: 42,
            width: bubbleWidth,
            left: clamp(
              isBeeOnLeftSide ? pos.x : pos.x + BEE_SIZE - bubbleWidth,
              12,
              Math.max(12, bounds.vw - bubbleWidth - 12),
            ),
            top: clamp(
              pos.y + BEE_WIDGET_HEIGHT + 8,
              HEADER_SAFE_TOP,
              Math.max(HEADER_SAFE_TOP, bounds.vh - 190),
            ),
          };

  const drawerWidth = Math.min(420, bounds.vw - 24);
  const drawerHeightEstimate = Math.min(580, bounds.vh - HEADER_SAFE_TOP - 20);
  const drawerStyle: CSSProperties =
    bounds.vw >= 580
      ? {
          position: 'fixed',
          zIndex: 45,
          width: drawerWidth,
          maxHeight: drawerHeightEstimate,
          left: clamp(
            isBeeOnLeftSide ? pos.x + BEE_SIZE + 14 : pos.x - drawerWidth - 14,
            12,
            Math.max(12, bounds.vw - drawerWidth - 12),
          ),
          top: clamp(
            pos.y + BEE_SIZE - drawerHeightEstimate,
            HEADER_SAFE_TOP,
            Math.max(HEADER_SAFE_TOP, bounds.vh - drawerHeightEstimate - 14),
          ),
        }
      : {
          position: 'fixed',
          zIndex: 45,
          width: drawerWidth,
          maxHeight: drawerHeightEstimate,
          left: 12,
          bottom: 12,
        };

  const eyeStyle = {
    '--pupil-x': `${pupilOffset.x}px`,
    '--pupil-y': `${pupilOffset.y}px`,
  } as CSSProperties;

  const rigTiltStyle: CSSProperties = isDragging
    ? {}
    : {
        transform: `rotateY(${bankTilt.yaw.toFixed(1)}deg) rotateX(${bankTilt.pitch.toFixed(1)}deg)`,
      };

  const liveVideoTimeLabel = activeVideo
    ? formatSecondsMMSS(activeVideo.payload.currentTimeSec)
    : null;

  const focusCp = focusSession?.checkpoint ?? null;
  const focusFsrsPreview = focusSession
    ? resolveCheckpointFsrsPayload(focusSession.checkpoint, focusSession.lesson)
    : null;
  const isFocusPhraseAlreadySaved = Boolean(
    focusCp &&
      (savedFsrsCheckpointIds[focusCp.id] ||
        (focusFsrsPreview &&
          (state.fsrsCards ?? []).some(
            (card) =>
              card.id === `fsrs-nahool-${focusCp.id}` ||
              card.frontEn.toLowerCase() === focusFsrsPreview.frontEn.toLowerCase(),
          ))),
  );

  const nahoolOverlayRoot = (
    <div
      dir="ltr"
      data-testid="bee-teacher-3d-root"
      className={
        fullscreenHost
          ? 'fixed inset-0 pointer-events-none z-[9999] overflow-hidden'
          : 'fixed inset-0 pointer-events-none z-[55] overflow-hidden'
      }
    >
      {/* Floating Animated 3D Nahool Character */}
      <div
        style={{
          zIndex: 43,
          transform: `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`,
        }}
        className="group fixed top-0 left-0 pointer-events-auto flex flex-col items-center"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
      >
        <button
          type="button"
          data-testid="bee-teacher-avatar-trigger"
          aria-label="نحول — المعلم الذكي 3D — اضغط للمحادثة الصوتية والنصية أو اسحب للتحريك"
          aria-expanded={isChatOpen}
          onPointerDown={handleBeePointerDown}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsChatOpen((prev) => {
                const next = !prev;
                if (next) setGreetingDismissed(true);
                return next;
              });
            }
          }}
          className="relative flex flex-col items-center bg-transparent border-0 p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-3xl cursor-grab active:cursor-grabbing touch-none"
        >
          <div className="bee-3d-stage" style={eyeStyle}>
            <div
              className="bee-3d-rig"
              data-pose={
                focusSession ||
                activeVideo?.payload.isPlaying ||
                nahoolPose === 'teaching_video'
                  ? 'teaching_video'
                  : isSpeaking
                    ? 'speaking'
                    : nahoolPose
              }
              data-speaking={isSpeaking ? 'true' : 'false'}
              data-dragging={isDragging ? 'true' : 'false'}
              data-hovered={isHovered ? 'true' : 'false'}
            >
              <div
                className="relative w-full h-full"
                style={{ transformStyle: 'preserve-3d', ...rigTiltStyle }}
              >
                {isSpeaking ? (
                  <>
                    <span className="bee-3d-voice-halo" aria-hidden="true" />
                    <span
                      className="bee-3d-voice-halo bee-3d-voice-halo-secondary"
                      aria-hidden="true"
                    />
                  </>
                ) : null}

                <span className="bee-3d-shadow" aria-hidden="true" />

                {/* Pearlescent Double 3D Fluttering Wings */}
                <div className="bee-3d-wings" aria-hidden="true">
                  <span className="bee-3d-wing bee-3d-wing-hind-left" />
                  <span className="bee-3d-wing bee-3d-wing-hind-right" />
                  <span className="bee-3d-wing bee-3d-wing-left" />
                  <span className="bee-3d-wing bee-3d-wing-right" />
                </div>

                {/* Volumetric Honey-Bee Tail Behind Humanoid Teacher Torso */}
                <span className="bee-3d-stinger" aria-hidden="true" />
                <div className="bee-3d-abdomen" aria-hidden="true">
                  <span className="bee-3d-stripe bee-3d-stripe-1" />
                  <span className="bee-3d-stripe bee-3d-stripe-2" />
                </div>

                {/* Articulated Legs & Tiny Teacher Shoes */}
                <div className="bee-3d-legs" aria-hidden="true">
                  <span className="bee-3d-leg">
                    <span className="bee-3d-shoe" />
                  </span>
                  <span className="bee-3d-leg bee-3d-leg-right">
                    <span className="bee-3d-shoe" />
                  </span>
                </div>

                {/* Anthropomorphic Teacher Body Torso + Vest & Golden Tie */}
                <div className="bee-3d-torso" aria-hidden="true">
                  <span className="bee-3d-vest" />
                  <span className="bee-3d-shirt-v" />
                  <span className="bee-3d-tie" />
                  <span className="bee-3d-torso-stripe" />
                </div>

                {/* Left Articulated Arm & Hand Holding Open Book */}
                <div className="bee-3d-arm bee-3d-arm-left" aria-hidden="true">
                  <span className="bee-3d-hand">
                    <span className="bee-3d-prop">
                      <span className="bee-3d-book" />
                    </span>
                  </span>
                </div>

                {/* Right Articulated Arm & Hand Holding Golden Teacher Pointer Baton */}
                <div className="bee-3d-arm bee-3d-arm-right" aria-hidden="true">
                  <span className="bee-3d-hand">
                    <svg
                      viewBox="0 0 24 24"
                      className="bee-3d-pointer drop-shadow-sm"
                      fill="none"
                    >
                      <path
                        d="M4 20L16 8"
                        stroke="#92400e"
                        strokeWidth="2.3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M17.5 2.5L18.8 5.7L22 6.1L19.6 8.3L20.3 11.5L17.5 9.8L14.7 11.5L15.4 8.3L13 6.1L16.2 5.7L17.5 2.5Z"
                        fill="#fbbf24"
                        stroke="#b45309"
                        strokeWidth="1"
                      />
                    </svg>
                  </span>
                </div>

                {/* Expressive 3D Head, Bobbing Antennae, Glasses & Cursor Pupils */}
                <div className="bee-3d-head" aria-hidden="true">
                  <span className="bee-3d-antenna bee-3d-antenna-left" />
                  <span className="bee-3d-antenna bee-3d-antenna-right" />

                  <div className="bee-3d-eyes">
                    <span className="bee-3d-eye">
                      <span className="bee-3d-pupil" />
                    </span>
                    <span className="bee-3d-eye">
                      <span className="bee-3d-pupil" />
                    </span>
                  </div>

                  <div className="bee-3d-glasses">
                    <span className="bee-3d-lens" />
                    <span className="bee-3d-glasses-bridge" />
                    <span className="bee-3d-lens" />
                  </div>

                  <span className="bee-3d-cheek bee-3d-cheek-left" />
                  <span className="bee-3d-cheek bee-3d-cheek-right" />

                  <span
                    className="bee-3d-mouth"
                    data-speaking={isSpeaking ? 'true' : 'false'}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Crisp Mini Label Pill */}
          <span
            dir="rtl"
            className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-warning-border bg-surface/95 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-extrabold text-ink shadow-sm"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isSpeaking
                  ? 'bg-warning animate-pulse'
                  : 'bg-success'
              }`}
              aria-hidden="true"
            />
            <span>نحول 3D</span>
            {isSpeaking ? (
              <span
                className="inline-flex items-end gap-0.5 h-3 text-warning-hover"
                aria-hidden="true"
              >
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className="voice-wave-bar"
                    style={{ '--bar-idx': idx, height: '10px' } as CSSProperties}
                  />
                ))}
              </span>
            ) : null}
          </span>
        </button>

        {/* Live Video Telemetry Pill */}
        {activeVideo && liveVideoTimeLabel ? (
          <span
            dir="rtl"
            className="mt-1 inline-flex items-center gap-1 rounded-full border border-primary-border bg-primary-tint/95 px-2 py-0.5 text-[10px] font-extrabold text-primary shadow-xs"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                activeVideo.payload.isPlaying ? 'bg-success animate-pulse' : 'bg-warning'
              }`}
              aria-hidden="true"
            />
            <Video className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>نحول يتابع الفيديو: {liveVideoTimeLabel}</span>
          </span>
        ) : null}

        {/* Prominent Listen & Interact Live Voice CTA Pill */}
        {role === 'student' ? (
          <button
            type="button"
            dir="rtl"
            data-testid="nahool-listen-to-me-pill"
            onClick={handleActivateListenAndInteract}
            title={
              isListening
                ? 'نحول يستمع لصوتك الآن — اضغط لإيقاف الاستماع'
                : 'اضغط ليسمعك نحول ويتفاعل معك صوتياً مباشرة'
            }
            className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold shadow-sm transition-all ${
              isListening
                ? 'border-danger bg-danger text-white animate-pulse'
                : 'border-success-border bg-success text-white hover:bg-success-hover'
            }`}
          >
            {isListening ? (
              <MicOff className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <Mic className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{isListening ? 'نحول يسمعك الآن' : 'اسمعني وتفاعل'}</span>
          </button>
        ) : null}

        {/* Quick Pin / Free-Roam Micro-Button */}
        <button
          type="button"
          dir="rtl"
          data-testid="bee-pin-toggle-pill"
          onClick={() => setIsPinned((prev) => !prev)}
          title={isPinned ? 'تفعيل التحليق الحر لنحول' : 'تثبيت نحول بالمكان'}
          className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-xs transition-opacity ${
            isHovered || isPinned
              ? 'opacity-100'
              : 'opacity-85 group-hover:opacity-100 focus-visible:opacity-100'
          } ${
            isPinned
              ? 'border-primary-border bg-primary-tint text-primary'
              : 'border-border-strong bg-surface/90 text-ink-muted hover:text-ink'
          }`}
        >
          {isPinned ? (
            <>
              <Pin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>مثبّت</span>
            </>
          ) : (
            <>
              <Move className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>تحليق حر</span>
            </>
          )}
        </button>

        {/* Subtle Quick Video Focus Trigger Pill (when chat drawer is closed) */}
        {!isChatOpen && role === 'student' ? (
          <button
            type="button"
            dir="rtl"
            data-testid="nahool-video-focus-trigger"
            onClick={() => handleTriggerManualFocus('manual')}
            title={
              activeVideo
                ? 'أوقف الفيديو واسألني الآن'
                : 'ركّز معي في الفيديو واختبر فهمك لدرس اليوم'
            }
            className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold shadow-xs transition-all ${
              activeVideo
                ? 'border-warning-border bg-warning-tint text-warning-hover hover:bg-warning/20 opacity-100'
                : isHovered
                  ? 'border-primary-border bg-surface/95 text-primary opacity-100'
                  : 'border-border-strong bg-surface/85 text-ink-muted hover:text-primary opacity-80 group-hover:opacity-100 focus-visible:opacity-100'
            }`}
          >
            <PauseCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              {activeVideo ? 'أوقف الفيديو واسألني الآن' : 'ركّز معي في الفيديو'}
            </span>
          </button>
        ) : null}
      </div>

      {/* Floating Non-Intrusive Greeting Bubble */}
      {!isChatOpen && !greetingDismissed && !focusSession ? (
        <aside
          dir="rtl"
          style={bubblePositionStyle}
          data-testid="bee-greeting-bubble"
          aria-live="polite"
          className="pointer-events-auto bee-greeting-bubble rounded-2xl p-3 animate-modal-pop"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-warning-hover">
              <Sparkles className="h-3.5 w-3.5 text-warning shrink-0" aria-hidden="true" />
              <span>نحول — المعلم الذكي 3D</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="استماع لملخص الترحيب من نحول"
                onClick={() =>
                  speakBeeText(welcomeSummary.speakTextEn, welcomeSummary.summaryAr)
                }
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-primary transition-colors"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="إغلاق رسالة الترحيب"
                onClick={() => setGreetingDismissed(true)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-ink transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {activeVideo && liveVideoTimeLabel ? (
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-primary-border bg-primary-tint px-2 py-0.5 text-[10px] font-extrabold text-primary">
              <Video className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>نحول يتابع الفيديو: {liveVideoTimeLabel}</span>
            </div>
          ) : null}

          <p className="mt-1 text-xs font-extrabold text-ink leading-snug">
            {welcomeSummary.greetingAr}
          </p>
          <p className="mt-1 text-[11px] font-medium text-ink-muted leading-relaxed line-clamp-3">
            {welcomeSummary.summaryAr}
          </p>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setGreetingDismissed(true);
                setIsChatOpen(true);
              }}
              className="studio-btn studio-btn-primary py-1 px-2.5 text-[11px] font-bold rounded-xl"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>تحدّث مع نحول</span>
            </button>
            {role === 'student' && onOpenTodayLesson ? (
              <button
                type="button"
                onClick={() => onOpenTodayLesson(activeTodayLesson)}
                className="studio-btn py-1 px-2 text-[11px] font-bold rounded-xl"
              >
                <Play className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>افتح الدرس</span>
              </button>
            ) : null}
          </div>
        </aside>
      ) : null}

      {/* Sleek Floating Voice + Text Chat Card */}
      {isChatOpen ? (
        <section
          dir="rtl"
          role="dialog"
          aria-label="مساعد نحول — المعلم الذكي 3D"
          data-testid="bee-teacher-chat-panel"
          style={drawerStyle}
          className="pointer-events-auto bee-glass-drawer rounded-2xl flex flex-col overflow-hidden animate-modal-pop"
        >
          {/* Top Bar */}
          <header className="px-3.5 py-2.5 border-b border-border-hairline bg-surface-muted/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-warning-tint border border-warning-border text-warning-hover">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-extrabold text-ink truncate">
                  نحول — المعلم الذكي 3D
                </h2>
                {activeVideo && liveVideoTimeLabel ? (
                  <p className="text-[11px] font-bold text-primary truncate flex items-center gap-1">
                    <Video className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>نحول يتابع الفيديو: {liveVideoTimeLabel}</span>
                  </p>
                ) : (
                  <p className="text-[11px] text-ink-muted truncate">
                    {role === 'student'
                      ? 'رفيقك الذكي · صوت وشات وتغيير الدرس ومتابعة الفيديو'
                      : 'مساعد المعلم · ملخص حي وتقارير فورية'}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-pressed={voiceEnabled}
                onClick={handleToggleVoice}
                title={
                  voiceEnabled ? 'صوت نحول: مفعّل' : 'صوت نحول: صامت'
                }
                className={`studio-btn py-1 px-2 text-[11px] rounded-lg min-h-[30px] ${
                  voiceEnabled
                    ? 'border-primary-border bg-primary-tint text-primary'
                    : ''
                }`}
              >
                {voiceEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {voiceEnabled ? 'صوت نحول: مفعّل' : 'صوت نحول: صامت'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={!isPinned}
                onClick={() => setIsPinned((prev) => !prev)}
                title={isPinned ? 'تحليق حر' : 'تثبيت بالمكان'}
                className={`studio-btn py-1 px-2 text-[11px] rounded-lg min-h-[30px] ${
                  isPinned
                    ? 'border-warning-border bg-warning-tint text-warning-hover'
                    : ''
                }`}
              >
                {isPinned ? (
                  <Pin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Move className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {isPinned ? 'مثبّت' : 'تحليق حر'}
                </span>
              </button>

              <button
                type="button"
                aria-label="إغلاق نافذة نحول"
                onClick={() => setIsChatOpen(false)}
                className="studio-btn studio-btn-ghost p-1.5 rounded-lg min-h-[30px]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Role-Specific Interactive Quick Controls */}
          <div className="px-3.5 py-2.5 border-b border-border-hairline bg-surface/80 space-y-2">
            {role === 'student' ? (
              <>
                {/* Live Video Focus Companion Strip */}
                <div
                  className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 ${
                    activeVideo
                      ? 'border-warning-border bg-warning-tint/60'
                      : 'border-border-hairline bg-surface-muted/60'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-1.5 text-[11px]">
                    <Video
                      className={`h-3.5 w-3.5 shrink-0 ${
                        activeVideo ? 'text-warning-hover' : 'text-primary'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate font-bold text-ink">
                      {activeVideo && liveVideoTimeLabel
                        ? `نحول يتابع الفيديو: ${liveVideoTimeLabel} · ${activeVideo.payload.titleAr}`
                        : `وضع التركيز الفوري: ${activeTodayLesson.titleAr}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-testid="nahool-video-focus-trigger"
                    onClick={() => handleTriggerManualFocus('manual')}
                    className="studio-btn shrink-0 py-1 px-2.5 text-[11px] font-extrabold rounded-lg border-warning-border bg-warning-tint text-warning-hover hover:bg-warning/20"
                  >
                    <PauseCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {activeVideo ? 'أوقف الفيديو واسألني الآن' : 'ركّز معي في الفيديو'}
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {STUDENT_QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => void handleSendPrompt(chip)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        chip === 'نصائح لتحسين لغتي ولفظي'
                          ? 'border-primary bg-primary text-primary-foreground hover:bg-primary-hover'
                          : chip === 'كبر الفيديو مع نحول'
                            ? 'border-warning-border bg-warning-tint text-warning-hover hover:bg-warning/20'
                            : 'border-border-strong bg-surface-muted text-ink hover:border-primary-border hover:bg-primary-tint hover:text-primary'
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {/* Voice Conversation & Real Pronunciation Check Strip */}
                <div
                  data-testid="nahool-voice-coach-strip"
                  className="rounded-xl border border-success-border/60 bg-success-tint/35 p-2 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex flex-wrap items-center gap-1">
                      <button
                        type="button"
                        data-testid="nahool-mode-dialogue"
                        aria-pressed={voiceCoachMode === 'dialogue'}
                        onClick={() => {
                          setVoiceCoachMode('dialogue');
                          setMicLang('ar-SA');
                        }}
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold transition-colors ${
                          voiceCoachMode === 'dialogue'
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border-strong bg-surface text-ink-muted hover:text-ink'
                        }`}
                      >
                        حوار صوتي (AR/EN)
                      </button>
                      <button
                        type="button"
                        data-testid="nahool-mode-pronunciation"
                        aria-pressed={voiceCoachMode === 'pronunciation_check'}
                        onClick={() => {
                          setVoiceCoachMode('pronunciation_check');
                          setMicLang('en-US');
                          setVoiceEnabled(true);
                        }}
                        className={`rounded-lg border px-2 py-0.5 text-[10px] font-extrabold transition-colors ${
                          voiceCoachMode === 'pronunciation_check'
                            ? 'border-success bg-success text-white'
                            : 'border-border-strong bg-surface text-ink-muted hover:text-ink'
                        }`}
                      >
                        فحص نطقي الآن (EN)
                      </button>
                    </div>
                    <button
                      type="button"
                      data-testid="nahool-open-live-call-btn"
                      onClick={() => executeSiteCommand({ action: 'open_live_voice' })}
                      className="inline-flex items-center gap-1 rounded-lg border border-primary-border bg-surface px-2 py-0.5 text-[10px] font-extrabold text-primary hover:bg-primary-tint"
                    >
                      <PhoneCall className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>مكالمة حية</span>
                    </button>
                  </div>

                  {voiceCoachMode === 'pronunciation_check' ? (
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] bg-surface/90 rounded-lg px-2 py-1 border border-border-hairline">
                      <div className="min-w-0">
                        <span className="text-ink-muted font-bold">انطق بالإنجليزية لأفحصك: </span>
                        <bdi dir="ltr" className="font-latin font-extrabold text-ink">
                          {activeTodayLesson.speakingPhrases[0]?.en || activeTodayLesson.correctFormEn}
                        </bdi>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const targetEn =
                            activeTodayLesson.speakingPhrases[0]?.en ||
                            activeTodayLesson.correctFormEn;
                          setVoiceEnabled(true);
                          speakBeeText(targetEn);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-primary-border bg-primary-tint px-1.5 py-0.5 text-[10px] font-bold text-primary shrink-0"
                      >
                        <Volume2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>اسمع النطق أولاً</span>
                      </button>
                    </div>
                  ) : null}

                  {isListening || interimSpeechText ? (
                    <div
                      data-testid="nahool-live-interim"
                      className="rounded-lg border border-primary-border bg-surface px-2.5 py-1.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold text-primary">
                        <span>
                          نحول يسمعك بصبر ولن يقاطعك — أكمل كلامك براحتك...
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          {interimSpeechText ? (
                            <button
                              type="button"
                              data-testid="nahool-send-speech-now-btn"
                              onClick={commitPendingSpeechNow}
                              className="rounded-md border border-success-border bg-success text-white px-2 py-0.5 text-[10px] font-bold"
                            >
                              أرسل الآن
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={cancelListeningNow}
                            className="rounded-md border border-border-strong bg-surface-muted text-ink-muted px-1.5 py-0.5 text-[10px] font-bold"
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                      {interimSpeechText ? (
                        <p className="text-[11px] font-bold text-ink break-words">
                          <bdi dir="auto">{interimSpeechText}</bdi>
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="bee-lesson-switcher"
                    className="text-[11px] font-extrabold text-ink-muted whitespace-nowrap flex items-center gap-1"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>تغيير درس اليوم ({lessonAccessEntries.unlockedCefrLevel}):</span>
                  </label>
                  <select
                    id="bee-lesson-switcher"
                    data-testid="bee-lesson-switcher"
                    value={activeTodayLesson.id}
                    onChange={(e) => handleLessonSelectChange(e.target.value)}
                    className="studio-input py-1 px-2 text-xs font-bold min-h-[32px]"
                  >
                    <optgroup
                      label={`المتاح في مستواك (${lessonAccessEntries.unlockedCefrLevel})`}
                    >
                      {lessonAccessEntries.allowed.map(({ lesson, trackAr }) => (
                        <option key={lesson.id} value={lesson.id}>
                          {lesson.cefrLevel} · {trackAr} · اليوم {lesson.dayNumber}: {lesson.titleAr}
                        </option>
                      ))}
                    </optgroup>
                    {lessonAccessEntries.locked.length > 0 ? (
                      <optgroup label="مستويات أعلى — مقفلة حتى إتمام مستواك">
                        {lessonAccessEntries.locked.map(({ lesson, trackAr }) => (
                          <option key={lesson.id} value={lesson.id} disabled>
                            {lesson.cefrLevel} · مقفل ({trackAr}) · اليوم {lesson.dayNumber}: {lesson.titleAr}
                          </option>
                        ))}
                      </optgroup>
                    ) : null}
                  </select>
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {TEACHER_QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => void handleSendPrompt(chip)}
                      className="rounded-full border border-border-strong bg-surface-muted px-2.5 py-1 text-[11px] font-bold text-ink hover:border-primary-border hover:bg-primary-tint hover:text-primary transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                {onNavigateTeacherTab ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIsChatOpen(false);
                      onNavigateTeacherTab('chat_reports');
                    }}
                    className="studio-btn studio-btn-primary w-full py-1.5 px-3 text-xs font-bold rounded-xl"
                  >
                    <BarChart3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>افتح التقارير والشات الكامل</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>

          {/* Messages Thread */}
          <div
            ref={chatScrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 min-h-[150px] max-h-[250px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-start' : 'items-end'
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-primary text-primary-foreground rounded-se-sm font-semibold'
                      : 'bg-surface-muted border border-border-hairline text-ink rounded-ss-sm'
                  }`}
                >
                  <p>{msg.textAr}</p>

                  {msg.highlightsAr && msg.highlightsAr.length > 0 ? (
                    <ul className="mt-2 space-y-1 border-t border-border-hairline pt-1.5 text-[11px] text-ink-muted">
                      {msg.highlightsAr.map((hl, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2
                            className="h-3 w-3 text-success mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {msg.actionTakenAr ? (
                    <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-success-tint border border-success-border px-2 py-0.5 text-[10px] font-bold text-success">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{msg.actionTakenAr}</span>
                    </div>
                  ) : null}

                  {msg.sender === 'bee' ? (
                    <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-border-hairline/70 pt-1">
                      <button
                        type="button"
                        onClick={() => speakBeeText(undefined, msg.textAr)}
                        aria-label="استماع لنفس نص هذه الرسالة بصوت نحول"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                      >
                        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>استماع لنفس النص</span>
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {isThinking ? (
              <div className="flex items-center gap-2 text-xs text-ink-muted px-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" />
                <span>نحول يفكر ويجهز الرد...</span>
              </div>
            ) : null}
          </div>

          {voiceNoticeAr ? (
            <div className="px-3.5 py-1.5 bg-warning-tint border-t border-warning-border text-[11px] font-bold text-warning-hover">
              {voiceNoticeAr}
            </div>
          ) : null}

          {/* Voice + Text Input Footer */}
          <div className="px-3 py-1.5 border-t border-border-hairline bg-surface-muted/45 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
            <button
              type="button"
              aria-pressed={continuousVoiceMode}
              onClick={() => setContinuousVoiceMode((prev) => !prev)}
              data-testid="nahool-continuous-voice-toggle"
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-bold transition-colors ${
                continuousVoiceMode
                  ? 'border-success-border bg-success-tint text-success'
                  : 'border-border-strong bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              <Mic className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>
                {continuousVoiceMode ? 'حوار مستمر: مفعّل' : 'حوار مستمر'}
              </span>
            </button>

            {role === 'student' ? (
              <button
                type="button"
                aria-expanded={showDrawerExtras}
                onClick={() => setShowDrawerExtras((prev) => !prev)}
                className="rounded-lg border border-border-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink-muted hover:text-primary"
              >
                {showDrawerExtras ? 'إخفاء الاختصارات' : 'اختصارات سريعة'}
              </button>
            ) : null}

            {role === 'student' && showDrawerExtras ? (
              <div className="w-full flex flex-wrap items-center gap-1 pt-1">
                {(
                  [
                    { label: 'دروس', cmd: { action: 'navigate_tab', tab: 'lessons' } as const },
                    { label: 'فيديو', cmd: { action: 'play_video', autoplay: true } as const },
                    { label: 'تحديات', cmd: { action: 'open_studio_tab', tab: 'studio', studioTab: 'challenges' } as const },
                    { label: 'كيبورد', cmd: { action: 'navigate_tab', tab: 'typing' } as const },
                    { label: 'رجوع', cmd: { action: 'browser_action', browserOp: 'back' } as const },
                    { label: 'مظهر', cmd: { action: 'toggle_theme' } as const },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    data-testid={`nahool-nav-${item.label}`}
                    onClick={() => executeSiteCommand(item.cmd)}
                    className="rounded-lg border border-border-strong bg-surface px-2 py-0.5 text-[10px] font-bold text-ink hover:border-primary-border hover:bg-primary-tint hover:text-primary shrink-0 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <form
            onSubmit={handleSubmitForm}
            className="p-2.5 border-t border-border-hairline bg-surface flex items-center gap-1.5"
          >
            <button
              type="button"
              data-testid="nahool-mic-primary-btn"
              onClick={handleActivateListenAndInteract}
              aria-pressed={isListening}
              aria-label={isListening ? 'إيقاف الاستماع' : 'اسمعني وتفاعل'}
              title={
                isListening
                  ? 'نحول يستمع لك الآن — اضغط للإيقاف'
                  : 'اضغط ليسمعك نحول ويتفاعل معك صوتياً'
              }
              className={`studio-btn px-2.5 py-1.5 rounded-xl min-h-[36px] text-[11px] font-extrabold shrink-0 ${
                isListening
                  ? 'border-danger bg-danger text-white animate-pulse'
                  : 'border-success-border bg-success-tint text-success hover:bg-success hover:text-white'
              }`}
            >
              {isListening ? (
                <MicOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{isListening ? 'يستمع الآن' : 'اسمعني وتفاعل'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setMicLang((prev) => (prev === 'ar-SA' ? 'en-US' : 'ar-SA'))
              }
              title="لغة المايكروفون (عربي / إنجليزي)"
              className="studio-btn py-1 px-1.5 text-[10px] font-extrabold rounded-lg min-h-[36px] shrink-0"
            >
              <bdi dir="ltr">{micLang === 'ar-SA' ? 'AR' : 'EN'}</bdi>
            </button>

            <input
              ref={chatInputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                role === 'student'
                  ? 'اسأل نحول أو اطلب تغيير الدرس أو التركيز في الفيديو...'
                  : 'اسأل نحول عن نشاط حسام أو التقرير...'
              }
              className="studio-input py-1.5 px-2.5 text-xs min-h-[36px]"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              aria-label="إرسال إلى نحول"
              className="studio-btn studio-btn-primary p-2 rounded-xl min-h-[36px] shrink-0"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </form>
        </section>
      ) : null}

      {/* Non-Blocking Live Reaction & Video Guard Alert Toast */}
      {!isChatOpen && liveReactionToast && !focusSession && nahoolTourStep === null ? (
        <aside
          dir="rtl"
          style={bubblePositionStyle}
          data-testid="nahool-live-reaction-toast"
          role="status"
          aria-live="assertive"
          className={`pointer-events-auto bee-greeting-bubble rounded-2xl p-3 animate-modal-pop border-2 ${
            liveReactionToast.kind === 'guard'
              ? 'border-warning bg-surface'
              : 'border-success bg-surface'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div
              className={`flex items-center gap-1.5 text-xs font-extrabold ${
                liveReactionToast.kind === 'guard' ? 'text-warning-hover' : 'text-success'
              }`}
            >
              {liveReactionToast.kind === 'guard' ? (
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{liveReactionToast.titleAr}</span>
            </div>
            <button
              type="button"
              onClick={() => setLiveReactionToast(null)}
              aria-label="إغلاق تنبيه نحول"
              className="rounded-md p-0.5 text-ink-subtle hover:text-ink"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1.5 text-xs font-bold text-ink leading-relaxed">
            {liveReactionToast.detailAr}
          </p>
          {liveReactionToast.tipAr ? (
            <p className="mt-1 text-[11px] text-primary font-semibold flex items-start gap-1">
              <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{liveReactionToast.tipAr}</span>
            </p>
          ) : null}
          <div className="mt-2 flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                setLiveReactionToast(null);
                setIsChatOpen(true);
              }}
              className="studio-btn studio-btn-primary py-1 px-2.5 text-[11px] font-bold rounded-xl"
            >
              <span>ناقش مع نحول</span>
            </button>
          </div>
        </aside>
      ) : null}

      {/* Nahool Living Non-Blocking Guided Tour Card */}
      {nahoolTourStep !== null && NAHOOL_LIVING_TOUR_STEPS[nahoolTourStep] ? (
        <aside
          dir="rtl"
          role="dialog"
          aria-label="جولة نحول الإرشادية الحية"
          data-testid="nahool-living-tour-card"
          style={bubblePositionStyle}
          className="pointer-events-auto bee-glass-drawer rounded-2xl p-3.5 border-2 border-warning shadow-2xl animate-modal-pop"
        >
          {(() => {
            const currentTour = NAHOOL_LIVING_TOUR_STEPS[nahoolTourStep];
            const isLast = nahoolTourStep >= NAHOOL_LIVING_TOUR_STEPS.length - 1;
            return (
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-warning-hover">
                    <Sparkles className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
                    <span>{currentTour.titleAr}</span>
                  </div>
                  <button
                    type="button"
                    data-testid="nahool-tour-close-btn"
                    onClick={() => setNahoolTourStep(null)}
                    aria-label="إنهاء جولة نحول"
                    className="rounded-md p-0.5 text-ink-subtle hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-xs text-ink leading-relaxed font-medium">
                  {currentTour.bodyAr}
                </p>
                <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-border-hairline">
                  <span className="text-[10px] font-extrabold text-ink-muted tabular-nums">
                    جولة نحول الحية · {nahoolTourStep + 1} / {NAHOOL_LIVING_TOUR_STEPS.length}
                  </span>
                  <div className="flex items-center gap-1">
                    {nahoolTourStep > 0 ? (
                      <button
                        type="button"
                        onClick={() => setNahoolTourStep((prev) => (prev ? prev - 1 : 0))}
                        className="studio-btn py-1 px-2 text-[11px] font-bold rounded-lg"
                      >
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>السابق</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      data-testid="nahool-tour-next-btn"
                      onClick={() => {
                        if (isLast) {
                          setNahoolTourStep(null);
                        } else {
                          setNahoolTourStep((prev) => (prev !== null ? prev + 1 : null));
                        }
                      }}
                      className="studio-btn studio-btn-primary py-1 px-2.5 text-[11px] font-extrabold rounded-lg"
                    >
                      <span>{isLast ? 'فهمت · لنبدأ!' : 'التالي'}</span>
                      {!isLast ? <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </aside>
      ) : null}

      {/* Nahool Smart Video Focus Overlay / Panel */}
      {focusSession && focusCp ? (
        <div
          dir="rtl"
          className="pointer-events-auto fixed inset-0 z-[48] flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-3 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleResumeVideoFromFocus();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="نحول أوقف الفيديو للتركيز معك"
            data-testid="nahool-video-focus-card"
            className="w-full max-w-[500px] max-h-[88vh] overflow-y-auto rounded-2xl border border-warning-border bg-surface p-4 sm:p-5 shadow-2xl space-y-3.5 animate-modal-pop"
          >
            {/* (a) Focus Badge + Video Title + Timestamp */}
            <header className="flex items-start justify-between gap-2 border-b border-border-hairline pb-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-warning-border bg-warning-tint px-2.5 py-0.5 text-[11px] font-extrabold text-warning-hover">
                    <PauseCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>نحول أوقف الفيديو للتركيز معك</span>
                  </span>
                  <span className="inline-flex items-center rounded-full border border-primary-border bg-primary-tint px-2 py-0.5 text-[11px] font-extrabold text-primary tabular-nums">
                    {formatSecondsMMSS(focusSession.timestampSec)}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border-strong bg-surface-muted px-2 py-0.5 text-[10px] font-extrabold text-ink-muted">
                    {focusSession.lesson.cefrLevel}
                  </span>
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                  {focusSession.videoTitleAr}
                </h3>
              </div>

              <button
                type="button"
                aria-label="إغلاق بطاقة التركيز ومتابعة الفيديو"
                onClick={handleResumeVideoFromFocus}
                className="studio-btn studio-btn-ghost p-1.5 rounded-lg min-h-[32px] shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            {/* (b) Nahool's Focused Concept Note + Bilingual Tip */}
            <div className="rounded-xl border border-primary-border/70 bg-primary-tint/35 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>تركيز نحول على المعلومة</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakBeeText(
                      resolveCheckpointTargetSpeech(focusCp, focusSession.lesson),
                      focusCp.explanationEn,
                      { rateOverride: 0.75 },
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                >
                  <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>استمع ببطء (0.75x)</span>
                </button>
              </div>
              <p className="text-xs font-bold text-ink leading-relaxed">
                {focusCp.focusNoteAr || focusCp.explanationAr}
              </p>
              <p className="text-[11px] font-medium text-ink-muted leading-relaxed">
                {buildBilingualFocusTipAr(focusCp, focusSession.lesson)}
              </p>
            </div>

            {/* (c) Interactive Mini-Question (MCQ / Written / Oral) */}
            <div className="rounded-xl border border-border-strong bg-surface-muted/40 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-ink">
                  اختبر فهمك للقطة الآن
                </span>
                <div
                  role="tablist"
                  aria-label="تبديل نمط الإجابة: إجابة كتابية / اختيار / نطق شفوي"
                  className="inline-flex items-center rounded-lg border border-border-strong bg-surface p-0.5 gap-0.5"
                >
                  {(
                    [
                      { id: 'mcq', label: 'اختيار' },
                      { id: 'written', label: 'إجابة كتابية' },
                      { id: 'oral', label: 'تحدي شفوي' },
                    ] as const
                  ).map((modeTab) => (
                    <button
                      key={modeTab.id}
                      type="button"
                      role="tab"
                      aria-selected={focusQuestionMode === modeTab.id}
                      onClick={() => {
                        setFocusQuestionMode(modeTab.id);
                        setFocusFeedback(null);
                      }}
                      className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                        focusQuestionMode === modeTab.id
                          ? 'bg-primary text-primary-foreground'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {modeTab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-start justify-between gap-2 rounded-lg bg-surface p-2.5 border border-border-hairline">
                <p
                  dir="ltr"
                  className="text-xs sm:text-sm font-bold text-ink font-latin leading-snug"
                >
                  {focusCp.promptEn}
                </p>
                <button
                  type="button"
                  aria-label="استماع لسؤال نحول"
                  onClick={() => speakBeeText(focusCp.promptEn)}
                  className="studio-btn p-1.5 rounded-lg min-h-[28px] shrink-0"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {focusQuestionMode === 'mcq' ? (
                <div className="space-y-1.5">
                  {focusCp.options.map((opt, idx) => {
                    const isPicked = focusSelectedOptionIdx === idx;
                    const isCorrect = idx === focusCp.correctIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        dir="ltr"
                        onClick={() => handleSelectFocusMcq(idx)}
                        className={`w-full text-left rounded-xl border px-3 py-2 text-xs font-bold transition-colors flex items-center justify-between gap-2 ${
                          isPicked
                            ? isCorrect
                              ? 'border-success bg-success-tint text-success'
                              : 'border-danger bg-danger-tint text-danger'
                            : 'border-border-strong bg-surface hover:border-primary-border hover:bg-primary-tint/40 text-ink'
                        }`}
                      >
                        <span className="font-latin">{opt}</span>
                        {isPicked && isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {focusQuestionMode === 'written' ? (
                <form onSubmit={handleSubmitFocusWritten} className="space-y-2">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      data-testid="nahool-written-answer-input"
                      value={focusWrittenInput}
                      onChange={(e) => setFocusWrittenInput(e.target.value)}
                      placeholder="Type your English answer here..."
                      className="studio-input py-2 px-3 text-xs font-latin flex-1 min-h-[38px]"
                    />
                    <button
                      type="submit"
                      disabled={!focusWrittenInput.trim()}
                      className="studio-btn studio-btn-primary py-2 px-3 text-xs font-extrabold rounded-xl min-h-[38px]"
                    >
                      تحقق من الكتابة
                    </button>
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    اكتب الكلمة أو العبارة بالإنجليزية (لا يشترط حساسية الأحرف الكبيرة).
                  </p>
                </form>
              ) : null}

              {focusQuestionMode === 'oral' ? (
                <div className="space-y-2">
                  <div className="rounded-lg border border-border-hairline bg-surface p-2.5">
                    <span className="text-[10px] font-bold text-ink-muted block mb-1">
                      الجملة المستهدفة للنطق:
                    </span>
                    <p dir="ltr" className="text-xs sm:text-sm font-extrabold text-primary font-latin">
                      {resolveCheckpointTargetSpeech(focusCp, focusSession.lesson)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        speakBeeText(
                          resolveCheckpointTargetSpeech(focusCp, focusSession.lesson),
                          undefined,
                          { rateOverride: 0.75 },
                        )
                      }
                      className="studio-btn py-1.5 px-2.5 text-xs font-bold rounded-xl"
                    >
                      <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>استمع ببطء (0.75x)</span>
                    </button>

                    <button
                      type="button"
                      data-testid="nahool-oral-mic-btn"
                      onClick={handleToggleFocusOralMic}
                      className={`studio-btn py-1.5 px-3 text-xs font-bold rounded-xl ${
                        isFocusMicListening
                          ? 'border-danger bg-danger-tint text-danger animate-pulse'
                          : 'border-primary-border bg-primary-tint text-primary'
                      }`}
                    >
                      {isFocusMicListening ? (
                        <MicOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {isFocusMicListening ? 'إيقاف المايك' : 'انطق الآن بالمايك'}
                      </span>
                    </button>

                    <button
                      type="button"
                      data-testid="nahool-oral-confirm-btn"
                      onClick={handleConfirmOralFallback}
                      className="studio-btn py-1.5 px-2.5 text-xs font-bold rounded-xl border-success-border bg-success-tint text-success"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>نطقتها بوضوح (تأكيد)</span>
                    </button>
                  </div>

                  {focusOralTranscript ? (
                    <div className="rounded-lg border border-border-hairline bg-surface p-2 text-[11px] space-y-0.5">
                      <p className="font-bold text-ink">
                        ما سمعه نحول: <bdi dir="ltr">{focusOralTranscript}</bdi>
                        {focusOralAccuracyPct !== null ? ` (${focusOralAccuracyPct}٪)` : ''}
                      </p>
                      {focusOralFeedbackAr ? (
                        <p className="text-ink-muted">{focusOralFeedbackAr}</p>
                      ) : null}
                    </div>
                  ) : focusOralFeedbackAr ? (
                    <p className="text-[11px] font-bold text-warning-hover">
                      {focusOralFeedbackAr}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {focusFeedback ? (
                <div
                  className={`rounded-xl border px-3 py-2 text-xs font-bold leading-relaxed ${
                    focusFeedback.kind === 'success'
                      ? 'border-success-border bg-success-tint text-success'
                      : focusFeedback.kind === 'error'
                        ? 'border-danger/50 bg-danger-tint text-danger'
                        : 'border-primary-border bg-primary-tint text-primary'
                  }`}
                >
                  {focusFeedback.messageAr}
                </div>
              ) : null}
            </div>

            {/* (d, e, f) 3 Smart Video Innovation Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                data-testid="nahool-rewind-10s-btn"
                onClick={handleRewind10Seconds}
                className="studio-btn py-2 px-2.5 text-xs font-bold rounded-xl justify-center"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>إعادة آخر ١٠ ثوانٍ</span>
              </button>

              <button
                type="button"
                data-testid="nahool-save-fsrs-btn"
                onClick={handleSaveFocusPhraseToFsrs}
                className={`studio-btn py-2 px-2.5 text-xs font-bold rounded-xl justify-center ${
                  isFocusPhraseAlreadySaved
                    ? 'border-success-border bg-success-tint text-success'
                    : 'border-primary-border bg-primary-tint text-primary'
                }`}
              >
                {isFocusPhraseAlreadySaved ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>تم الحفظ بدفتر نحول</span>
                  </>
                ) : (
                  <>
                    <BookMarked className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>حفظ بدفتر نحول (FSRS)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-testid="nahool-resume-video-btn"
                onClick={handleResumeVideoFromFocus}
                className="studio-btn studio-btn-primary py-2 px-3 text-xs font-extrabold rounded-xl justify-center"
              >
                <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>أكمل مشاهدة الفيديو</span>
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );

  if (fullscreenHost && typeof document !== 'undefined') {
    return createPortal(nahoolOverlayRoot, fullscreenHost);
  }
  return nahoolOverlayRoot;
}
