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
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Move,
  Pin,
  Play,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AppState,
  EntryRole,
  InteractiveLesson,
} from '@/types/coach';
import { INTERACTIVE_LESSONS, getLessonById, getLessonByOrderIndex } from '@/data/lessons';
import {
  askBeeAssistant,
  buildRoleWelcomeSummaryAr,
} from '@/utils/aiTutor';
import {
  extractEnglishForSpeech,
  getSpeechPlaybackState,
  playFeedbackTone,
  speakEnglish,
  stopSpeaking,
  subscribeSpeechPlayback,
} from '@/utils/audio';
import {
  getLearnerProgressReport,
  switchTodayLessonByPreference,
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

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  0?: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  results?: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

const BEE_SIZE = 92;
const VIEWPORT_PAD = 14;
const HEADER_SAFE_TOP = 76;
const BOTTOM_SAFE_GAP = 108;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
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
  const maxY = Math.max(minY, vh - BOTTOM_SAFE_GAP - 26);

  return [
    { x: minX + 8, y: maxY - 24 },
    { x: minX + 12, y: clamp(vh * 0.42, minY, maxY) },
    { x: maxX - 10, y: clamp(vh * 0.52, minY, maxY) },
    { x: maxX - 8, y: maxY - 24 },
    { x: clamp(vw * 0.14, minX, maxX), y: maxY - 12 },
  ];
}

function resolveCurrentTodayLesson(state: AppState): InteractiveLesson {
  // recentEvents is newest-first ([nextEvent, ...prevEvents])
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

const STUDENT_QUICK_CHIPS = [
  'شو درس اليوم؟',
  'بدي درس أسهل',
  'بدي محادثة يومية',
  'ابدأ الدرس الآن',
] as const;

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
  const [greetingDismissed, setGreetingDismissed] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [micLang, setMicLang] = useState<'ar-SA' | 'en-US'>('ar-SA');
  const [isListening, setIsListening] = useState(false);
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
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const lastWelcomedRoleRef = useRef<EntryRole | null>(null);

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
      id: `bee-welcome-${role}-${Date.now()}`,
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

  const speakBeeText = useCallback(
    (
      englishHint?: string,
      arabicFallback?: string,
      options?: { useNeuralTts?: boolean },
    ) => {
      const englishCandidate =
        (englishHint && englishHint.trim()) ||
        (arabicFallback ? extractEnglishForSpeech(arabicFallback) : '');

      stopSpeaking();

      if (englishCandidate) {
        const started = speakEnglish(englishCandidate, {
          accent: audioPrefs?.accent ?? 'en-US',
          rate: audioPrefs?.rate ?? 0.95,
          voicePreference: audioPrefs?.voicePreference ?? 'female',
          preferredVoiceName: audioPrefs?.preferredVoiceName,
          preferredNeuralVoiceId: audioPrefs?.preferredNeuralVoiceId,
          useNeuralTts: options?.useNeuralTts ?? true,
          onStart: () => setLocalSpeaking(true),
          onEnd: () => setLocalSpeaking(false),
          onError: () => setLocalSpeaking(false),
        });
        if (!started) {
          setLocalSpeaking(false);
        }
        return;
      }

      if (
        arabicFallback &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window &&
        typeof SpeechSynthesisUtterance !== 'undefined'
      ) {
        try {
          const utterance = new SpeechSynthesisUtterance(arabicFallback);
          utterance.lang = 'ar-SA';
          utterance.rate = 1.0;
          utterance.pitch = 1.06;
          utterance.onstart = () => setLocalSpeaking(true);
          utterance.onend = () => setLocalSpeaking(false);
          utterance.onerror = () => setLocalSpeaking(false);
          window.speechSynthesis.speak(utterance);
        } catch {
          setLocalSpeaking(false);
        }
      }
    },
    [audioPrefs],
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
          id: `bee-welcome-${role}-${Date.now()}`,
          sender: 'bee',
          textAr: `${welcomeSummary.greetingAr}\n${welcomeSummary.summaryAr}`,
          speakEn: welcomeSummary.speakTextEn,
          highlightsAr: welcomeSummary.highlightsAr,
          createdAt: new Date().toISOString(),
        },
      ]);
    }

    if (voiceEnabled && welcomeSummary.speakTextEn) {
      // Avoid unprompted network TTS fetches on mount; browser speech fallback stays quiet if blocked
      speakBeeText(welcomeSummary.speakTextEn, undefined, {
        useNeuralTts: false,
      });
    }
  }, [role, welcomeSummary, voiceEnabled, speakBeeText]);

  // Keep chat scrolled to newest turn
  useEffect(() => {
    if (!isChatOpen || !chatScrollRef.current) return;
    chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
  }, [messages, isChatOpen, isThinking]);

  // Clamp Bee inside viewport on resize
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

  // Smooth free-roam flight loop along safe viewport edges
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || isPinned || isHovered || isDragging || isChatOpen) {
      setBankTilt({ yaw: 0, pitch: 0 });
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let dwellMs = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const bounds = getSafeViewportBounds();
      const waypoints = buildRoamWaypoints(bounds.vw, bounds.vh);
      const target = waypoints[waypointIndexRef.current % waypoints.length];
      const current = posRef.current;

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 14) {
        dwellMs += dt * 1000;
        if (dwellMs >= 2600) {
          dwellMs = 0;
          waypointIndexRef.current =
            (waypointIndexRef.current + 1) % waypoints.length;
        }
        setBankTilt({ yaw: 0, pitch: 0 });
      } else {
        const speed = 34; // calm gentle flight px/s
        const step = Math.min(dist, speed * dt);
        const vx = (dx / dist) * step;
        const vy = (dy / dist) * step;
        const bobY = Math.sin(now / 650) * 0.22;

        setPos({
          x: clamp(current.x + vx, bounds.minX, bounds.maxX),
          y: clamp(current.y + vy + bobY, bounds.minY, bounds.maxY),
        });
        setBankTilt({
          yaw: clamp((dx / Math.max(80, dist)) * 14, -14, 14),
          pitch: clamp((dy / Math.max(80, dist)) * -8, -8, 8),
        });
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPinned, isHovered, isDragging, isChatOpen]);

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
      if (!moved) {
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

  // Close drawer on Escape & cleanup speech recognition on unmount
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isChatOpen) {
        setIsChatOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      recognitionRef.current?.stop();
    };
  }, [isChatOpen]);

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

  const handleToggleMic = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceNoticeAr(
        'المايكروفون الصوتي غير مدعوم في هذا المتصفح — يمكنك الكتابة في الشات مباشرة.',
      );
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = micLang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInputText('');
          void handleSendPrompt(transcript);
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceNoticeAr('تعذر التقاط الصوت من المايكروفون.');
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      setVoiceNoticeAr(null);
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
      setVoiceNoticeAr('تعذر تشغيل المايكروفون.');
    }
  };

  const handleLessonSelectChange = (lessonId: string) => {
    if (!lessonId) return;
    const { nextState, selectedLesson, confirmationAr } =
      switchTodayLessonByPreference(state, lessonId);
    onUpdateState(nextState);
    playFeedbackTone('success', audioPrefs?.soundEffects ?? true);

    const speakConfirm = `Great choice! Today's lesson is now ${selectedLesson.titleEn}.`;
    setMessages((prev) => [
      ...prev.slice(-18),
      {
        id: `bee-swap-${Date.now()}`,
        sender: 'bee',
        textAr: confirmationAr,
        speakEn: speakConfirm,
        actionTakenAr: `تم تحديث درس اليوم إلى: ${selectedLesson.titleAr}`,
        createdAt: new Date().toISOString(),
      },
    ]);
    if (voiceEnabled) {
      speakBeeText(speakConfirm);
    }
  };

  const handleSendPrompt = async (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || isThinking) return;

    if (!overrideText) {
      setInputText('');
    }
    setVoiceNoticeAr(null);

    if (role === 'student' && text === 'ابدأ الدرس الآن') {
      const targetLesson = activeTodayLesson;
      const speakLine = `Let's start ${targetLesson.titleEn} right now!`;
      setMessages((prev) => [
        ...prev.slice(-18),
        {
          id: `user-${Date.now()}`,
          sender: 'user',
          textAr: text,
          createdAt: new Date().toISOString(),
        },
        {
          id: `bee-${Date.now() + 1}`,
          sender: 'bee',
          textAr: `هيا نبدأ الآن مع درس: ${targetLesson.titleAr} (${targetLesson.cefrLevel}).`,
          speakEn: speakLine,
          actionTakenAr: `فتح ${targetLesson.titleAr}`,
          createdAt: new Date().toISOString(),
        },
      ]);
      if (voiceEnabled) {
        speakBeeText(speakLine);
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

    try {
      const res = await askBeeAssistant(state, role, text);
      if (res.updatedState) {
        onUpdateState(res.updatedState);
        playFeedbackTone('success', audioPrefs?.soundEffects ?? true);
      } else {
        playFeedbackTone('step', audioPrefs?.soundEffects ?? true);
      }

      const beeBubble: BeeThreadMessage = {
        id: `bee-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sender: 'bee',
        textAr: res.replyAr,
        speakEn: res.speakEn,
        actionTakenAr: res.actionTakenAr,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev.slice(-18), beeBubble]);

      if (voiceEnabled) {
        speakBeeText(res.speakEn, res.replyAr);
      }
    } finally {
      setIsThinking(false);
    }
  };

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    void handleSendPrompt();
  };

  // Compute safe placement for greeting bubble & chat drawer relative to Bee position
  const bounds = getSafeViewportBounds();
  const isBeeInLowerHalf = pos.y > bounds.vh * 0.45;
  const isBeeOnLeftSide = pos.x < bounds.vw * 0.5;
  const BEE_WIDGET_HEIGHT = 152;

  const bubbleWidth = Math.min(286, bounds.vw - 24);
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
                  16,
                  Math.max(16, bounds.vh - 200),
                ),
              }
            : {
                top: clamp(
                  pos.y - 8,
                  HEADER_SAFE_TOP,
                  Math.max(HEADER_SAFE_TOP, bounds.vh - 190),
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
            bottom: clamp(bounds.vh - pos.y + 8, 16, Math.max(16, bounds.vh - 200)),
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
              Math.max(HEADER_SAFE_TOP, bounds.vh - 180),
            ),
          };

  const drawerWidth = Math.min(410, bounds.vw - 24);
  const drawerHeightEstimate = Math.min(540, bounds.vh - HEADER_SAFE_TOP - 24);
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

  return (
    <div
      dir="ltr"
      data-testid="bee-teacher-3d-root"
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
    >
      {/* Floating Animated 3D Bee Teacher Character */}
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
          aria-label="النحلة المعلمة 3D AI — اضغط للمحادثة الصوتية والنصية أو اسحب للتحريك"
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

                {/* Volumetric Tail & Striped Golden-Amber Abdomen */}
                <span className="bee-3d-stinger" aria-hidden="true" />
                <div className="bee-3d-abdomen" aria-hidden="true">
                  <span className="bee-3d-stripe bee-3d-stripe-1" />
                  <span className="bee-3d-stripe bee-3d-stripe-2" />
                </div>

                {/* Plush Thorax + Teacher Collar */}
                <div className="bee-3d-thorax" aria-hidden="true">
                  <span className="bee-3d-collar" />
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

                {/* Teacher Book + Pointer Wand SVG Prop */}
                <div className="bee-3d-prop" aria-hidden="true">
                  <div className="bee-3d-book" />
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4 -mt-6 -ms-2.5 drop-shadow-sm"
                    fill="none"
                  >
                    <path
                      d="M4 20L15 9"
                      stroke="#92400e"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M17 3L18.4 6.2L21.8 6.6L19.2 8.9L19.9 12.2L17 10.4L14.1 12.2L14.8 8.9L12.2 6.6L15.6 6.2L17 3Z"
                      fill="#fbbf24"
                      stroke="#b45309"
                      strokeWidth="1"
                    />
                  </svg>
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
            <span>النحلة 3D</span>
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

        {/* Quick Pin / Free-Roam Micro-Button */}
        <button
          type="button"
          dir="rtl"
          data-testid="bee-pin-toggle-pill"
          onClick={() => setIsPinned((prev) => !prev)}
          title={isPinned ? 'تفعيل التحليق الحر' : 'تثبيت النحلة بالمكان'}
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
      </div>

      {/* Floating Non-Intrusive Greeting Bubble */}
      {!isChatOpen && !greetingDismissed ? (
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
              <span>النحلة المعلمة 3D AI</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="استماع لملخص الترحيب"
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
              <span>تحدّث وغيّر الدرس</span>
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
          aria-label="مساعد النحلة المعلمة 3D AI"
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
                  النحلة المعلمة 3D AI
                </h2>
                <p className="text-[11px] text-ink-muted truncate">
                  {role === 'student'
                    ? 'مساعدتك الذكية · صوت وشات وتغيير الدرس'
                    : 'مساعدة المعلم · ملخص حي وتقارير فورية'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-pressed={voiceEnabled}
                onClick={handleToggleVoice}
                title={
                  voiceEnabled ? 'صوت النحلة: مفعّل' : 'صوت النحلة: صامت'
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
                  {voiceEnabled ? 'صوت النحلة: مفعّل' : 'صوت النحلة: صامت'}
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
                  {isPinned ? 'تثبيت بالمكان' : 'تحليق حر'}
                </span>
              </button>

              <button
                type="button"
                aria-label="إغلاق نافذة النحلة المعلمة"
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
                <div className="flex flex-wrap items-center gap-1.5">
                  {STUDENT_QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => void handleSendPrompt(chip)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        chip === 'ابدأ الدرس الآن'
                          ? 'border-primary bg-primary text-primary-foreground hover:bg-primary-hover'
                          : 'border-border-strong bg-surface-muted text-ink hover:border-primary-border hover:bg-primary-tint hover:text-primary'
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="bee-lesson-switcher"
                    className="text-[11px] font-extrabold text-ink-muted whitespace-nowrap flex items-center gap-1"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>تغيير درس اليوم:</span>
                  </label>
                  <select
                    id="bee-lesson-switcher"
                    data-testid="bee-lesson-switcher"
                    value={activeTodayLesson.id}
                    onChange={(e) => handleLessonSelectChange(e.target.value)}
                    className="studio-input py-1 px-2 text-xs font-bold min-h-[32px]"
                  >
                    {INTERACTIVE_LESSONS.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.cefrLevel} · اليوم {lesson.dayNumber}: {lesson.titleAr}
                      </option>
                    ))}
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
            className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 min-h-[170px] max-h-[260px]"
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
                        onClick={() => speakBeeText(msg.speakEn, msg.textAr)}
                        aria-label="استماع لصوت النحلة على هذه الرسالة"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                      >
                        <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>استماع</span>
                      </button>
                      {msg.speakEn ? (
                        <span
                          dir="ltr"
                          className="text-[10px] text-ink-subtle font-latin truncate max-w-[170px]"
                        >
                          {msg.speakEn}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {isThinking ? (
              <div className="flex items-center gap-2 text-xs text-ink-muted px-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" />
                <span>النحلة المعلمة تفكر وتجهّز الرد...</span>
              </div>
            ) : null}
          </div>

          {voiceNoticeAr ? (
            <div className="px-3.5 py-1.5 bg-warning-tint border-t border-warning-border text-[11px] font-bold text-warning-hover">
              {voiceNoticeAr}
            </div>
          ) : null}

          {/* Voice + Text Input Footer */}
          <form
            onSubmit={handleSubmitForm}
            className="p-2.5 border-t border-border-hairline bg-surface flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={handleToggleMic}
              aria-pressed={isListening}
              aria-label={isListening ? 'إيقاف المايكروفون' : 'تحدث بالمايكروفون'}
              title={
                isListening
                  ? 'جاري الاستماع — اضغط للإيقاف'
                  : 'تحدث بالمايكروفون مع النحلة'
              }
              className={`studio-btn p-2 rounded-xl min-h-[36px] shrink-0 ${
                isListening
                  ? 'border-danger bg-danger-tint text-danger animate-pulse'
                  : ''
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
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
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                role === 'student'
                  ? 'اكتب سؤالك أو رغبتك في تغيير الدرس...'
                  : 'اسأل عن نشاط حسام أو التقرير...'
              }
              className="studio-input py-1.5 px-2.5 text-xs min-h-[36px]"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isThinking}
              aria-label="إرسال للنحلة المعلمة"
              className="studio-btn studio-btn-primary p-2 rounded-xl min-h-[36px] shrink-0"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </form>
        </section>
      ) : null}
    </div>
  );
}
