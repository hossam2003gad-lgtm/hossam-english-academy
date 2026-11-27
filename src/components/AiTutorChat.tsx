import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  Headphones,
  Info,
  KeyRound,
  Layers,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  PhoneCall,
  Plus,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import type {
  AiBrainPlanDecision,
  AiChatMessage,
  AiProviderId,
  AiTutorMode,
  AiTutorSettings,
  AppState,
  AudioSettings,
  InteractiveLesson,
  LessonStageGateState,
  StudyTask,
  VideoResource,
} from '@/types/coach';
import {
  AI_PROVIDERS,
  AI_TUTOR_MODES,
  AUTO_FREE_ROUTER_PIPELINE,
  CHINESE_FREE_GATEWAY_GUIDE,
  DEFAULT_AI_TUTOR_SETTINGS,
  FREE_API_KEY_GUIDE,
  GITHUB_FREE_LLM_REPOS,
  RETIRED_PROVIDER_NOTICES,
  buildMergedKeyPoolMap,
  getAiProviderById,
  parseApiKeyPool,
  summarizeApiKeyPool,
} from '@/data/aiProviders';
import { ENGLISH_LEVEL_METADATA, LEARNING_GOAL_METADATA } from '@/data/curriculum';
import {
  TUTOR_AFFECTIVE_SKILLS,
  detectLearnerHesitation,
  evaluateSocraticDiscussion,
  sendAiTutorMessage,
  testAiProviderConnection,
  type SocraticDiscussionEvaluation,
  type TestProviderConnectionResult,
} from '@/utils/aiTutor';
import {
  NEURAL_FEMALE_VOICES,
  getSelectedVoiceLabelAr,
  playFeedbackTone,
  resolveNeuralFemaleVoice,
  speakEnglish,
  stopSpeaking,
} from '@/utils/audio';
import { getDueFsrsCards, getScheduleMetrics, type CreateFsrsCardInput } from '@/utils/scheduler';
import { LiveVoiceCallModal } from '@/components/LiveVoiceCallModal';

export interface AiTutorChatProps {
  state: AppState;
  activeLessonContext?: StudyTask | VideoResource | null;
  focusAiInfoToken?: number;
  onClearLessonContext?: () => void;
  onAppendChatMessages: (messages: AiChatMessage[]) => void;
  onClearChatHistory?: () => void;
  onUpdateAiSettings: (patch: Partial<AiTutorSettings>) => void;
  onUpdateAudioSettings?: (patch: Partial<AudioSettings>) => void;
  onThinkAndModifyPlan?: (userRequestAr?: string) => Promise<AiBrainPlanDecision>;
  onClose?: () => void;
  /** Optional v2 Socratic & Roleplay classroom props */
  activeLesson?: InteractiveLesson | null;
  activeWorkbookSummary?: string;
  lessonGate?: LessonStageGateState;
  socraticMode?: boolean;
  onSocraticEvaluated?: (evaluation: SocraticDiscussionEvaluation) => void;
  onOpenLiveVoiceCall?: (options?: {
    mode?: AiTutorMode;
    roleplayScenarioTitleEn?: string;
  }) => void;
  onAddFsrsCard?: (input: CreateFsrsCardInput) => void;
  onRecordMemoryError?: (error: {
    tag: string;
    exampleEn: string;
    correctionEn: string;
  }) => void;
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

interface StarterChip {
  id: string;
  mode: AiTutorMode;
  enPrompt: string;
  arLabel: string;
}

interface RoleplayMissionSpec {
  id: string;
  domainTag: string;
  titleAr: string;
  titleEn: string;
  openingPromptEn: string;
  hintAr: string;
  sampleUpgradeEn: string;
  sampleUpgradeAr: string;
}

const ROLEPLAY_MISSIONS: RoleplayMissionSpec[] = [
  {
    id: 'rp-cafe-airport',
    domainTag: 'Airport/Cafe',
    titleAr: 'مقهى ومطار يومي (سفر وطلب)',
    titleEn: 'Airport Check-In & Coffee Order',
    openingPromptEn:
      "Let's roleplay: You are a friendly barista or airline check-in agent. Greet me and ask what I need, and coach my Answer -> Add -> Ask replies.",
    hintAr: 'استخدم Could I have..., please? ثم أضف تفصيلة واسأل سؤالاً لطيفاً.',
    sampleUpgradeEn: 'Could I get an iced latte with oat milk to go, please? Also, do you have Wi-Fi?',
    sampleUpgradeAr: 'صياغة طبيعية مهذبة لطلب القهوة + سؤال متابعة سريع.',
  },
  {
    id: 'rp-standup',
    domainTag: 'Daily Standup',
    titleAr: 'اجتماع برمجي يومي (FastAPI & React)',
    titleEn: 'Daily Engineering Standup (FastAPI + React)',
    openingPromptEn:
      "Let's roleplay a 3-turn engineering standup! Ask me what I shipped yesterday on our FastAPI and React app, what I am building today, and any blockers.",
    hintAr: 'اربط الماضي البسيط (Yesterday I fixed...) بالمضارع/المستقبل (Today I am going to...).',
    sampleUpgradeEn: 'Yesterday I resolved the API latency spike, and today I am shipping the React cache layer.',
    sampleUpgradeAr: 'صياغة مهندس برمجيات موجزة وواضحة للاجتماع اليومي.',
  },
  {
    id: 'rp-tech-interview',
    domainTag: 'Tech Interview',
    titleAr: 'مقابلة تقنية وذكاء اصطناعي (LLMs & Agents)',
    titleEn: 'AI & Backend Technical Interview',
    openingPromptEn:
      "Let's roleplay a short AI engineer interview. Ask me to explain how I reduce LLM latency and handle API rate limits in production.",
    hintAr: 'استخدم مصطلحات: latency, prompt, fallback router, rate limit 429.',
    sampleUpgradeEn: 'I keep prompts concise and route across multiple free providers with a 45-second cooldown.',
    sampleUpgradeAr: 'جملة تقنية احترافية تشرح إدارة نماذج الذكاء الاصطناعي.',
  },
  {
    id: 'rp-devops',
    domainTag: 'Linux/Docker Ops',
    titleAr: 'إدارة السيرفرات (Linux / Docker / Cloudflare)',
    titleEn: 'VPS, Docker & Cloudflare Incident Sync',
    openingPromptEn:
      "Let's roleplay a server ops check-in. Ask me about our Ubuntu VPS uptime, Docker containers, and Cloudflare SSL protection.",
    hintAr: 'تنطق النسبة المئوية 99.9% هكذا: ninety-nine point nine percent.',
    sampleUpgradeEn: 'Uptime stayed at ninety-nine point nine percent behind Cloudflare WAF with zero dropped packets.',
    sampleUpgradeAr: 'تعبير عملي دقيق لتقارير الخوادم والشبكات.',
  },
  {
    id: 'rp-xauusd',
    domainTag: 'XAUUSD Analysis',
    titleAr: 'مراجعة صفقات الذهب (XAUUSD & SMC)',
    titleEn: 'XAUUSD Gold Trading & Risk Review',
    openingPromptEn:
      "Let's roleplay a trading desk review! Ask me about my XAUUSD setup, liquidity sweep confirmation, risk-to-reward ratio, and max drawdown.",
    hintAr: 'اذكر نسبة المخاطرة بوضوح مثل one percent risk و one-to-three reward ratio.',
    sampleUpgradeEn: 'I waited for a clean liquidity sweep on XAUUSD and risked one percent for a one-to-three target.',
    sampleUpgradeAr: 'صياغة تداول احترافية واضحة تشرح الانضباط وإدارة المخاطر.',
  },
];

const STARTER_CHIPS: StarterChip[] = [
  {
    id: 'chip-intro',
    mode: 'daily_chat',
    enPrompt: 'Introduce yourself to me',
    arLabel: 'عرّفني بنفسك وابدأ التعارف',
  },
  {
    id: 'chip-correct',
    mode: 'grammar_fix',
    enPrompt: 'Correct: I am work here since two years',
    arLabel: 'صحّح: I am work here since two years',
  },
  {
    id: 'chip-quiz',
    mode: 'lesson_quiz',
    enPrompt: "Quiz me on today's lesson",
    arLabel: 'اختبرني في درس اليوم',
  },
  {
    id: 'chip-coffee',
    mode: 'roleplay',
    enPrompt: "Let's practice ordering coffee",
    arLabel: 'تمثيل موقف: طلب قهوة',
  },
  {
    id: 'chip-percent',
    mode: 'grammar_fix',
    enPrompt: 'How do I read 0.25%, 12.5%, and 99.9% uptime naturally in English?',
    arLabel: 'قراءة النسب % والأرقام العشرية في شغلي',
  },
  {
    id: 'chip-trading',
    mode: 'daily_chat',
    enPrompt:
      'Teach me English phrases for XAUUSD trading, liquidity sweep, 1:3 ratio, and drawdown.',
    arLabel: 'مصطلحات التداول والذهب XAUUSD',
  },
  {
    id: 'chip-ai-dev',
    mode: 'daily_chat',
    enPrompt:
      'Teach me practical English for AI prompts, tokens, Python FastAPI, React, Docker, Nginx, and Cloudflare.',
    arLabel: 'مصطلحات الـ AI والبرمجة والشبكات',
  },
];

function isArabicDominant(text: string): boolean {
  const arabicMatches = text.match(/[\u0600-\u06FF]/g) ?? [];
  const latinMatches = text.match(/[A-Za-z]/g) ?? [];
  return arabicMatches.length >= latinMatches.length && arabicMatches.length > 0;
}

/** Parses clean inline **bold** segments while stripping distracting raw asterisks from tutor replies. */
function renderCleanMarkdownSegments(text: string): Array<{ text: string; bold: boolean }> {
  const normalized = text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,4}\s+/gm, '')
    .trim();
  const segments: Array<{ text: string; bold: boolean }> = [];
  const boldRegex = /\*\*([^*]+)\*\*/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = boldRegex.exec(normalized)) !== null) {
    if (match.index > lastIdx) {
      const plain = normalized
        .slice(lastIdx, match.index)
        .replace(/(^|[\s("'])\*([^*\n]+)\*(?=$|[\s.,!?;:)"'])/g, '$1$2')
        .replace(/\*/g, '');
      if (plain) segments.push({ text: plain, bold: false });
    }
    const boldInner = match[1].replace(/\*/g, '').trim();
    if (boldInner) segments.push({ text: boldInner, bold: true });
    lastIdx = boldRegex.lastIndex;
  }

  if (lastIdx < normalized.length) {
    const tail = normalized
      .slice(lastIdx)
      .replace(/(^|[\s("'])\*([^*\n]+)\*(?=$|[\s.,!?;:)"'])/g, '$1$2')
      .replace(/\*/g, '');
    if (tail) segments.push({ text: tail, bold: false });
  }

  return segments.length > 0 ? segments : [{ text: normalized.replace(/\*/g, ''), bold: false }];
}

function hasLatinLetters(text: string): boolean {
  return /[A-Za-z]{2,}/.test(text);
}

const EMOJI_STRIP_REGEX = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D]/gu;

function extractEnglishForSpeech(content: string): { text: string; lang: string } {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const englishLines = lines.filter((line) => {
    const clean = line.replace(EMOJI_STRIP_REGEX, '').trim();
    if (!clean) return false;
    const latin = (clean.match(/[A-Za-z]/g) ?? []).length;
    const arabic = (clean.match(/[\u0600-\u06FF]/g) ?? []).length;
    return latin > arabic && latin >= 4;
  });

  if (englishLines.length > 0) {
    return {
      text: englishLines
        .join('. ')
        .replace(EMOJI_STRIP_REGEX, '')
        .replace(/"/g, '')
        .trim(),
      lang: 'en-US',
    };
  }

  const quotedEnglish = content.match(/"([A-Za-z0-9\s,'’.!?-]+)"/g);
  if (quotedEnglish && quotedEnglish.length > 0) {
    return {
      text: quotedEnglish.map((q) => q.replace(/"/g, '')).join('. '),
      lang: 'en-US',
    };
  }

  return {
    text: content.replace(EMOJI_STRIP_REGEX, '').trim(),
    lang: isArabicDominant(content) ? 'ar-SA' : 'en-US',
  };
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function formatMessageTime(iso: string): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function AiTutorChat({
  state,
  activeLessonContext,
  focusAiInfoToken,
  onClearLessonContext,
  onAppendChatMessages,
  onClearChatHistory,
  onUpdateAiSettings,
  onUpdateAudioSettings,
  onThinkAndModifyPlan,
  onClose,
  activeLesson,
  activeWorkbookSummary,
  lessonGate,
  socraticMode = false,
  onSocraticEvaluated,
  onOpenLiveVoiceCall,
  onAddFsrsCard,
}: AiTutorChatProps) {
  const aiSettings = state.settings.aiTutor ?? DEFAULT_AI_TUTOR_SETTINGS;
  const userName = state.settings.userName || 'حسام';
  const activeProvider = useMemo(
    () => getAiProviderById(aiSettings.providerId),
    [aiSettings.providerId],
  );
  const visibleProviders = useMemo(
    () => AI_PROVIDERS.filter((p) => !p.hiddenInUi),
    [],
  );
  const keyPoolStats = useMemo(
    () => summarizeApiKeyPool(aiSettings.apiKeys),
    [aiSettings.apiKeys],
  );
  const metrics = useMemo(() => getScheduleMetrics(state), [state]);
  const chatHistory = state.aiChatHistory ?? [];
  const audioPrefs = state.settings.audio;
  const voicePreference = audioPrefs?.voicePreference ?? 'female';
  const preferredVoiceName = audioPrefs?.preferredVoiceName;
  const preferredNeuralVoiceId = audioPrefs?.preferredNeuralVoiceId;
  const activeNeuralVoice = resolveNeuralFemaleVoice(
    audioPrefs?.accent ?? 'en-US',
    preferredNeuralVoiceId,
  );
  const activeVoiceLabelAr = getSelectedVoiceLabelAr(
    audioPrefs?.accent ?? 'en-US',
    preferredVoiceName,
    preferredNeuralVoiceId,
  );

  const [mode, setMode] = useState<AiTutorMode>(aiSettings.defaultMode ?? 'daily_chat');
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showAiInfoCard, setShowAiInfoCard] = useState(false);
  const [showProvidersDrawer, setShowProvidersDrawer] = useState(false);
  const [showSkillsDrawer, setShowSkillsDrawer] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState<string>(
    aiSettings.apiKeys?.[aiSettings.providerId] ?? '',
  );
  const activeProviderKeyCount = useMemo(
    () => parseApiKeyPool(apiKeyDraft).length,
    [apiKeyDraft],
  );
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] =
    useState<TestProviderConnectionResult | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [voiceNoticeAr, setVoiceNoticeAr] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceDialogueMode, setVoiceDialogueMode] = useState(false);
  const [isBrainThinking, setIsBrainThinking] = useState(false);
  const [brainDecisionBanner, setBrainDecisionBanner] =
    useState<AiBrainPlanDecision | null>(state.lastAiBrainDecision ?? null);
  const [lastLiveModelInfo, setLastLiveModelInfo] = useState<{
    providerId: AiProviderId;
    model: string;
  } | null>(null);

  // v2 Socratic, Roleplay Mission, Native Upgrade & Fallback Live Call state
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);
  const [upgradeBusy, setUpgradeBusy] = useState(false);
  const [nativeUpgradeCard, setNativeUpgradeCard] = useState<{
    missionTitleAr: string;
    upgradeReply: string;
    savedFsrs?: boolean;
  } | null>(null);
  const [socraticBusy, setSocraticBusy] = useState(false);
  const [socraticEval, setSocraticEval] =
    useState<SocraticDiscussionEvaluation | null>(null);
  const [internalLiveCallOpen, setInternalLiveCallOpen] = useState(false);

  const dailyMood = state.dailyMood ?? state.settings.dailyMood ?? 'steady';
  const lastUserMessage = useMemo(() => {
    for (let i = chatHistory.length - 1; i >= 0; i -= 1) {
      if (chatHistory[i].role === 'user') return chatHistory[i].content;
    }
    return '';
  }, [chatHistory]);
  const hesitationDetected = useMemo(
    () => detectLearnerHesitation(inputText || lastUserMessage, dailyMood),
    [inputText, lastUserMessage, dailyMood],
  );

  const fsrsDueWords = useMemo(
    () =>
      getDueFsrsCards(state.fsrsCards ?? [])
        .slice(0, 6)
        .map((c) => `${c.frontEn} (${c.backAr})`),
    [state.fsrsCards],
  );

  const lessonStudentTurnsCount = useMemo(() => {
    if (!activeLesson && !socraticMode) return 0;
    const tag = activeLesson?.titleAr ?? activeLessonContext?.titleAr;
    const filtered = tag
      ? chatHistory.filter((m) => m.role === 'user' && (!m.lessonTagAr || m.lessonTagAr === tag))
      : chatHistory.filter((m) => m.role === 'user');
    return Math.max(filtered.length, lessonGate?.discussionTurns ?? 0);
  }, [activeLesson, socraticMode, activeLessonContext?.titleAr, chatHistory, lessonGate?.discussionTurns]);

  const latestAssistantMeta = useMemo(() => {
    for (let i = chatHistory.length - 1; i >= 0; i -= 1) {
      const m = chatHistory[i];
      if (m.role === 'assistant' && (m.providerId || m.model)) {
        return {
          providerId: m.providerId ?? 'auto',
          model: m.model ?? '',
        };
      }
    }
    return null;
  }, [chatHistory]);

  const effectiveLastProviderId =
    lastLiveModelInfo?.providerId ?? latestAssistantMeta?.providerId ?? null;
  const effectiveLastModel =
    lastLiveModelInfo?.model ?? latestAssistantMeta?.model ?? null;

  const aiInfoCardRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const speechSynthSupported =
    typeof window !== 'undefined' &&
    ('speechSynthesis' in window || typeof Audio !== 'undefined');
  const speechRecSupported = useMemo(() => getSpeechRecognitionCtor() !== null, []);

  useEffect(() => {
    if (!focusAiInfoToken) return;
    setShowAiInfoCard(true);
    aiInfoCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [focusAiInfoToken]);

  useEffect(() => {
    setApiKeyDraft(aiSettings.apiKeys?.[aiSettings.providerId] ?? '');
    setConnectionResult(null);
  }, [aiSettings.providerId, aiSettings.apiKeys]);

  useEffect(() => {
    if (aiSettings.defaultMode) {
      setMode(aiSettings.defaultMode);
    }
  }, [aiSettings.defaultMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chatHistory.length, isSending]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const speakMessage = (msgId: string, content: string, rateOverride?: number) => {
    if (!speechSynthSupported) {
      setVoiceNoticeAr('النطق الصوتي التلقائي غير متاح في هذا المتصفح.');
      return;
    }

    stopSpeaking();
    if (speakingMessageId === msgId && !rateOverride) {
      setSpeakingMessageId(null);
      return;
    }

    const { text, lang } = extractEnglishForSpeech(content);
    if (!text) return;

    const rate = rateOverride ?? audioPrefs?.rate ?? 0.95;
    const accent = lang === 'en-US' ? (audioPrefs?.accent ?? 'en-US') : 'en-US';

    setSpeakingMessageId(msgId);
    setVoiceNoticeAr(null);
    if (lang.startsWith('en')) {
      const started = speakEnglish(text, {
        accent,
        rate,
        voicePreference,
        preferredVoiceName,
        preferredNeuralVoiceId,
        onEnd: () => setSpeakingMessageId(null),
        onError: () => {
          setSpeakingMessageId(null);
          setVoiceNoticeAr('تعذر تشغيل الصوت في المتصفح الحالي.');
        },
      });
      if (!started) {
        setSpeakingMessageId(null);
      }
      return;
    }

    try {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        setSpeakingMessageId(null);
        setVoiceNoticeAr('النطق الصوتي التلقائي غير متاح في هذا المتصفح.');
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = 1.04;
      utterance.onend = () => setSpeakingMessageId(null);
      utterance.onerror = () => setSpeakingMessageId(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingMessageId(null);
      setVoiceNoticeAr('تعذر تشغيل الصوت في المتصفح الحالي.');
    }
  };

  const handleToggleMicrophone = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceNoticeAr('إدخال المايكروفون (SpeechRecognition) غير مدعوم في هذا المتصفح.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = audioPrefs?.accent ?? 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          if (voiceDialogueMode) {
            void handleSendMessage(transcript);
          } else {
            setInputText((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
          }
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNoticeAr('تعذر التقاط الصوت من المايكروفون — تأكد من منح الإذن.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      setVoiceNoticeAr(null);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNoticeAr('تعذر بدء المايكروفون.');
    }
  };

  const handleModeChange = (nextMode: AiTutorMode) => {
    setMode(nextMode);
    onUpdateAiSettings({ defaultMode: nextMode });
  };

  const handleSendMessage = async (
    overrideText?: string,
    overrideMode?: AiTutorMode,
  ) => {
    const textToSend = (overrideText ?? inputText).trim();
    const activeMode = overrideMode ?? mode;
    if (!textToSend || isSending) return;

    if (!overrideText) {
      setInputText('');
    }
    if (overrideMode && overrideMode !== mode) {
      handleModeChange(overrideMode);
    }

    const userMsg: AiChatMessage = {
      id: `user-msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      content: textToSend,
      createdAt: new Date().toISOString(),
      mode: activeMode,
      lessonTagAr: activeLesson?.titleAr ?? activeLessonContext?.titleAr,
    };

    onAppendChatMessages([userMsg]);
    setIsSending(true);
    setVoiceNoticeAr(null);

    try {
      const result = await sendAiTutorMessage({
        userMessage: textToSend,
        state,
        mode: activeMode,
        history: [...chatHistory, userMsg],
        lessonContext: activeLessonContext,
        taskRole: socraticMode || activeLesson ? 'workbook-socratic' : undefined,
        dailyMood,
        hesitationDetected: detectLearnerHesitation(textToSend, dailyMood),
        learnerMemory: state.learnerMemory,
        activeWorkbookSummary,
        fsrsDueWords,
      });

      const enrichedAssistantMsg: AiChatMessage = result.fallbackNoticeAr
        ? {
            ...result.assistantMessage,
            lessonTagAr: result.assistantMessage.lessonTagAr ?? result.fallbackNoticeAr,
          }
        : result.assistantMessage;

      onAppendChatMessages([enrichedAssistantMsg]);
      setLastLiveModelInfo({
        providerId: result.providerId,
        model: result.model,
      });
      playFeedbackTone('step', state.settings.audio?.soundEffects ?? true);

      if ((aiSettings.autoSpeak || voiceDialogueMode) && speechSynthSupported) {
        speakMessage(enrichedAssistantMsg.id, enrichedAssistantMsg.content);
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleEvaluateSocratic = async () => {
    if (!activeLesson || socraticBusy) return;
    setSocraticBusy(true);
    try {
      const turns = chatHistory
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-10)
        .map((m) => ({
          role: m.role === 'user' ? ('student' as const) : ('tutor' as const),
          text: m.content,
        }));
      const evalRes = await evaluateSocraticDiscussion({
        lesson: activeLesson,
        dialogueTurns: turns,
        targetGrammarFocus: activeLesson.correctFormEn,
        state,
      });
      setSocraticEval(evalRes);
      onSocraticEvaluated?.(evalRes);
      playFeedbackTone(
        evalRes.passed ? 'success' : 'step',
        state.settings.audio?.soundEffects ?? true,
      );
    } finally {
      setSocraticBusy(false);
    }
  };

  const handleLaunchRoleplayMission = (mission: RoleplayMissionSpec) => {
    setSelectedMissionId(mission.id);
    setNativeUpgradeCard(null);
    void handleSendMessage(mission.openingPromptEn, 'roleplay');
  };

  const handleGenerateNativeUpgrade = async () => {
    const mission =
      ROLEPLAY_MISSIONS.find((m) => m.id === selectedMissionId) ?? ROLEPLAY_MISSIONS[0];
    setUpgradeBusy(true);
    try {
      const recentStudentLines = chatHistory
        .filter((m) => m.role === 'user')
        .slice(-3)
        .map((m) => m.content)
        .join(' | ');
      const prompt = [
        `Give Hossam a concise Native Upgrade Suggestion card for roleplay "${mission.titleEn}".`,
        recentStudentLines
          ? `Student recent lines: "${recentStudentLines}".`
          : 'Student practiced opening lines.',
        'Format briefly: (1) Native Upgrade sentence in English, (2) Why natives prefer it (1 Arabic sentence), (3) Answer -> Add -> Ask tip.',
      ].join(' ');

      const res = await sendAiTutorMessage({
        userMessage: prompt,
        state,
        mode: 'roleplay',
        history: chatHistory.slice(-6),
        taskRole: 'roleplay-upgrade',
        moaLite: true,
        dailyMood,
      });

      const replyText =
        res.reply ||
        `Native Upgrade: ${mission.sampleUpgradeEn}\n ${mission.sampleUpgradeAr}`;
      setNativeUpgradeCard({
        missionTitleAr: mission.titleAr,
        upgradeReply: replyText,
      });
      playFeedbackTone('success', state.settings.audio?.soundEffects ?? true);
    } finally {
      setUpgradeBusy(false);
    }
  };

  const handleLaunchLiveVoice = () => {
    const mission = ROLEPLAY_MISSIONS.find((m) => m.id === selectedMissionId);
    if (onOpenLiveVoiceCall) {
      onOpenLiveVoiceCall({
        mode,
        roleplayScenarioTitleEn: mission?.titleEn,
      });
    } else {
      setInternalLiveCallOpen(true);
    }
  };

  const handleRunAiBrainModify = async (customReq?: string) => {
    if (!onThinkAndModifyPlan || isBrainThinking) return;
    setIsBrainThinking(true);
    try {
      const decision = await onThinkAndModifyPlan(
        customReq ?? (inputText.trim() || undefined),
      );
      setBrainDecisionBanner(decision);
      playFeedbackTone('success', state.settings.audio?.soundEffects ?? true);
    } finally {
      setIsBrainThinking(false);
    }
  };

  const handleSelectProvider = (providerId: AiProviderId) => {
    const info = getAiProviderById(providerId);
    setConnectionResult(null);
    onUpdateAiSettings({
      providerId,
      model: info.defaultModel,
    });
  };

  const handleSaveApiKey = (nextKey: string) => {
    setApiKeyDraft(nextKey);
    onUpdateAiSettings({
      apiKeys: {
        ...aiSettings.apiKeys,
        [aiSettings.providerId]: nextKey,
      },
    });
  };

  const handleNormalizeApiKeyOnBlur = () => {
    const cleaned = parseApiKeyPool(apiKeyDraft).join('\n');
    if (cleaned !== apiKeyDraft) {
      setApiKeyDraft(cleaned);
      onUpdateAiSettings({
        apiKeys: {
          ...aiSettings.apiKeys,
          [aiSettings.providerId]: cleaned,
        },
      });
    }
  };

  const handleClearApiKey = () => {
    setApiKeyDraft('');
    setConnectionResult(null);
    onUpdateAiSettings({
      apiKeys: {
        ...aiSettings.apiKeys,
        [aiSettings.providerId]: '',
      },
    });
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionResult(null);
    try {
      const result = await testAiProviderConnection(
        aiSettings.providerId,
        aiSettings.model || activeProvider.defaultModel,
        apiKeyDraft.trim() || aiSettings.apiKeys?.[aiSettings.providerId],
        undefined,
        buildMergedKeyPoolMap(aiSettings.apiKeys),
      );
      setConnectionResult(result);
      if (result.ok) {
        setLastLiveModelInfo({
          providerId: result.providerId,
          model: result.model,
        });
      }
    } finally {
      setTestingConnection(false);
    }
  };

  const currentLevelLabel =
    ENGLISH_LEVEL_METADATA[state.settings.currentLevel]?.labelAr ??
    state.settings.currentLevel;
  const currentGoalLabel =
    LEARNING_GOAL_METADATA[state.settings.learningGoal]?.labelAr ??
    state.settings.learningGoal;
  const activeModelName = aiSettings.model || activeProvider.defaultModel;
  const selectedMission = ROLEPLAY_MISSIONS.find((m) => m.id === selectedMissionId);

  return (
    <section
      aria-label="المعلم الذكي بالذكاء الاصطناعي لتدريب حسام"
      className="space-y-5"
    >
      {/* v2 Socratic Discussion Progress Card (when inside Classroom or Socratic mode) */}
      {(socraticMode || activeLesson) ? (
        <div className="studio-card border-primary-border bg-primary-tint/35 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>المناقشة السقراطية الإلزامية (3–4 تبادلات لفتح الاختبار)</span>
                </span>
                <span className="studio-badge bg-surface text-ink border-border-hairline text-xs tabular-nums">
                  التبادلات الحالية: <bdi dir="ltr">{lessonStudentTurnsCount} / 3+</bdi>
                </span>
                {lessonGate?.discussionPassed || socraticEval?.passed ? (
                  <span className="studio-badge bg-success-tint text-success border-success-border text-xs">
                     تم اجتياز المناقشة
                  </span>
                ) : null}
              </div>
              {activeLesson ? (
                <p className="text-xs sm:text-sm text-ink-muted">
                  ركّز في حوارك على نمط الدرس:{' '}
                  <bdi dir="ltr" className="font-latin font-bold text-ink">
                    {activeLesson.correctFormEn}
                  </bdi>
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLaunchLiveVoice}
                className="studio-btn studio-btn-primary text-xs sm:text-sm py-2 px-3.5"
              >
                <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>ابدأ مكالمة صوتية حية الآن</span>
              </button>
              {activeLesson ? (
                <button
                  type="button"
                  disabled={socraticBusy}
                  onClick={() => void handleEvaluateSocratic()}
                  className="studio-btn text-xs sm:text-sm py-2 px-3.5"
                >
                  {socraticBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  )}
                  <span>قيّم المناقشة السقراطية</span>
                </button>
              ) : null}
            </div>
          </div>

          {socraticEval ? (
            <div
              role="status"
              className={`rounded-xl border p-3 text-xs sm:text-sm space-y-1.5 ${
                socraticEval.passed
                  ? 'border-success-border bg-success-tint/45 text-ink'
                  : 'border-warning-border bg-warning-tint/45 text-ink'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold">
                  نتيجة التقييم السقراطي: <bdi dir="ltr">{socraticEval.scorePct}%</bdi>
                </span>
                <span className="studio-badge bg-surface text-ink border-border-hairline text-[11px]">
                  <bdi dir="ltr">{socraticEval.model}</bdi>
                </span>
              </div>
              <p className="leading-relaxed">{socraticEval.feedbackAr}</p>
              {socraticEval.nextFollowUpEn ? (
                <p dir="ltr" className="font-latin font-semibold text-primary">
                  Follow-up: {socraticEval.nextFollowUpEn}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Transparent AI Transparency Card ("Merged AI Router") */}
      <div
        id="ai-tutor-info-card"
        ref={aiInfoCardRef}
        className="studio-card border-primary-border bg-primary-tint/45 p-4 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Info className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-ink">
                  الموجه المدمج متعدد المفاتيح (<bdi dir="ltr">Merged AI Router</bdi>)
                </h2>
                <span className="studio-badge bg-surface text-primary border-primary-border text-[11px]">
                  <bdi dir="ltr">{activeProvider.nameEn}</bdi> ·{' '}
                  <bdi dir="ltr">{activeModelName}</bdi>
                </span>
                {keyPoolStats.totalKeys > 0 ? (
                  <span className="studio-badge bg-success-tint text-success border-success-border text-[11px] tabular-nums">
                    مجمّع نشط: {keyPoolStats.totalKeys} مفتاح ({keyPoolStats.providerCount} مزود)
                  </span>
                ) : null}
                {effectiveLastModel ? (
                  <span className="studio-badge bg-success-tint text-success border-success-border text-[11px]">
                    آخر موديل نشط:{' '}
                    <bdi dir="ltr">
                      {effectiveLastProviderId} · {effectiveLastModel}
                    </bdi>
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-ink-muted">
                سلسلة التشغيل التلقائي:{' '}
                <bdi dir="ltr" className="font-semibold text-ink">
                  {keyPoolStats.totalKeys > 0
                    ? `مفاتيحك المدمجة (${keyPoolStats.totalKeys})`
                    : 'مفاتيحك المدمجة (اختيارية)'}
                </bdi>{' '}
                ← <bdi dir="ltr">Zhipu GLM / SiliconFlow / Cerebras / Groq / Gemini</bdi> ←{' '}
                <bdi dir="ltr">Pollinations / Kilo / LLM7</bdi> + المدرب المحلي
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-expanded={showAiInfoCard}
            onClick={() => setShowAiInfoCard((prev) => !prev)}
            className="studio-btn text-xs py-1.5 px-3 shrink-0"
          >
            <span>{showAiInfoCard ? 'إخفاء سلسلة التوجيه' : 'تفاصيل السلسلة'}</span>
            {showAiInfoCard ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Always-scannable Ranked Best Free AI API Keys in 2026 + Chinese Gateways */}
        <div className="rounded-xl border border-border-hairline bg-surface p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-extrabold text-ink flex items-center gap-1.5">
              <KeyRound className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>أفضل مفاتيح API المجانية في 2026 (بوابات عالمية + صينية مجانية)</span>
            </h3>
            <span className="text-[11px] text-ink-muted">
              مفاتيح شخصية اختيارية تزيد السرعة وتُحفظ محلياً في متصفحك فقط
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {FREE_API_KEY_GUIDE.map((item) => {
              const isSelected = aiSettings.providerId === item.providerId;
              return (
                <div
                  key={`${item.rank}-${item.providerId}`}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2 transition-colors ${
                    isSelected
                      ? 'border-primary bg-primary-tint/25'
                      : 'border-border-hairline bg-surface-muted/35'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="studio-badge bg-primary text-primary-foreground text-[10px] py-0 px-2 tabular-nums">
                        #<bdi dir="ltr">{item.rank}</bdi>
                      </span>
                      <span className="studio-badge bg-surface text-primary border-primary-border text-[10px]">
                        {item.badgeAr}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-ink">
                      {item.nameAr}
                    </p>
                    <p className="text-[11px] text-ink-muted leading-snug">
                      {item.whyBestForHossamAr}
                    </p>
                    <p className="text-[10px] text-ink-subtle">
                      النماذج:{' '}
                      <bdi dir="ltr" className="font-mono">
                        {item.recommendedModels.slice(0, 2).join(' · ')}
                      </bdi>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border-hairline">
                    <a
                      href={item.signupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-btn py-1 px-2.5 text-[11px]"
                    >
                      <span>{item.isBuiltInKeyless ? 'الدليل المرجعي' : 'احصل على مفتاح مجاني'}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectProvider(item.providerId);
                        if (!item.isBuiltInKeyless) {
                          setShowProvidersDrawer(true);
                        }
                      }}
                      className={`studio-btn py-1 px-2.5 text-[11px] ms-auto ${
                        isSelected ? 'is-selected' : 'studio-btn-primary'
                      }`}
                    >
                      {isSelected ?'مُفعّل الآن':'استخدم هذا المزود'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chinese OpenAI-Compatible Gateways Strip */}
          {CHINESE_FREE_GATEWAY_GUIDE.length > 0 ? (
            <div className="rounded-lg border border-primary-border/60 bg-primary-tint/20 p-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="font-extrabold text-ink">
                  بوابات AI الصينية المجانية المتوافقة مع OpenAI (<bdi dir="ltr">Zhipu GLM · SiliconFlow · ModelScope · DashScope · DeepSeek · Moonshot</bdi>):
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {CHINESE_FREE_GATEWAY_GUIDE.map((gw) => {
                  const selected = aiSettings.providerId === gw.providerId;
                  return (
                    <button
                      key={gw.providerId}
                      type="button"
                      onClick={() => {
                        handleSelectProvider(gw.providerId);
                        setShowProvidersDrawer(true);
                      }}
                      className={`studio-btn py-1 px-2.5 text-[11px] ${
                        selected ? 'is-selected' : 'bg-surface'
                      }`}
                    >
                      <bdi dir="ltr">{gw.nameEn}</bdi>
                      <span className="text-[10px] text-ink-muted">
                        (<bdi dir="ltr">{gw.recommendedModels[0]}</bdi>)
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Scannable GitHub Free AI & Google AI Studio Projects Bar */}
          <div className="rounded-lg border border-border-hairline bg-surface-muted/40 p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-ink">
                مشاريع GitHub مفتوحة المصدر و <bdi dir="ltr">Google AI Studio</bdi> المجانية:
              </span>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-primary hover:underline inline-flex items-center gap-1"
              >
                <bdi dir="ltr">aistudio.google.com/app/apikey</bdi>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {GITHUB_FREE_LLM_REPOS.map((repo) => (
                <a
                  key={`quick-repo-${repo.id}`}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={repo.summaryAr}
                  className="studio-btn py-1 px-2 text-[11px]"
                >
                  <bdi dir="ltr">{repo.name}</bdi>
                  <ExternalLink className="h-3 w-3 text-primary" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {RETIRED_PROVIDER_NOTICES.map((notice) => (
            <div
              key={notice.id}
              className="rounded-lg border border-warning-border bg-warning-tint/45 px-3 py-2 flex items-start gap-2 text-[11px] text-ink"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-warning-hover shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-warning-hover">تنبيه 2026:</strong> {notice.noteAr}
              </span>
            </div>
          ))}
        </div>

        {showAiInfoCard ? (
          <div className="space-y-3 pt-2 border-t border-primary-border/60">
            <p className="text-xs sm:text-sm text-ink leading-relaxed">
              يعمل <bdi dir="ltr" className="font-bold text-primary">Merged Auto Free Router</bdi> عبر{' '}
              <bdi dir="ltr" className="font-mono font-semibold text-ink">
                /api/chat
              </bdi>{' '}
              بحيث يدمج جميع مفاتيح <bdi dir="ltr">API</bdi> المجانية في <bdi dir="ltr">Groq, Gemini, Cerebras, Zhipu, SiliconFlow, ModelScope, DashScope, DeepSeek, Moonshot, OpenRouter, Mistral</bdi> ويدوّرها تلقائياً عند بلوغ حد <bdi dir="ltr">429</bdi>، ثم يكمل عبر البوابات المفتوحة (<bdi dir="ltr">Pollinations, Kilo, LLM7</bdi>) والمدرب المحلي الذكي.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {AUTO_FREE_ROUTER_PIPELINE.map((stage) => (
                <div
                  key={stage.order}
                  className="rounded-xl border border-border-hairline bg-surface p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px] tabular-nums">
                      المرحلة {stage.order}
                    </span>
                    <span className="text-[11px] font-bold text-ink">
                      <bdi dir="ltr">{stage.providerName}</bdi>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {stage.models.slice(0, 2).map((modelId) => (
                      <span
                        key={modelId}
                        className="rounded-md bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono text-ink-muted"
                      >
                        <bdi dir="ltr">{modelId}</bdi>
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-ink-muted leading-snug">{stage.quotaAr}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-ink-muted">
                <ShieldCheck className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
                <span>أي مفتاح شخصي تُدخله يُحفظ في متصفحك محلياً فقط ولا يُرفع لأي طرف ثالث.</span>
              </span>
              <button
                type="button"
                onClick={() => setShowProvidersDrawer(true)}
                className="studio-btn text-xs py-1 px-3"
              >
                <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>تبديل الموديل أو إضافة مفتاح مجاني</span>
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Top Header, Context Summary, Affective Indicators & 8 Skills */}
      <div className="studio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-tint text-primary border border-primary-border">
              <Bot className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-ink">
                  المعلم الذكي — يتابع مع {userName}
                </h2>
                <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                  {activeProvider.nameAr}
                </span>
              </div>
              <p className="text-sm text-ink-muted">
                مدربك الشخصي للمحادثة، التصحيح التفاعلي، المكالمات الصوتية الحية، وتمثيل مواقف الحياة والعمل
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLaunchLiveVoice}
              className="studio-btn studio-btn-primary text-xs sm:text-sm"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>ابدأ مكالمة صوتية حية </span>
            </button>

            <button
              type="button"
              onClick={() => setShowProvidersDrawer((prev) => !prev)}
              aria-expanded={showProvidersDrawer}
              className={`studio-btn text-xs sm:text-sm ${
                showProvidersDrawer ? 'is-selected' : ''
              }`}
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              <span>إعدادات الموديلات ومفاتيح API المجانية</span>
              {showProvidersDrawer ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="studio-btn studio-btn-ghost text-sm"
              >
                العودة
              </button>
            ) : null}
          </div>
        </div>

        {/* Live Student Context + Affective & Hesitation Indicators */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="studio-badge bg-slate-tint text-slate-accent border-border-strong">
            المستوى: {currentLevelLabel}
          </span>
          <span className="studio-badge bg-surface-muted text-ink border-border-hairline">
            الهدف: {currentGoalLabel}
          </span>
          {hesitationDetected ? (
            <span
              role="status"
              className="studio-badge bg-warning-tint text-warning-hover border-warning-border"
            >
               تم رصد تردد — وضع التبسيط والتشجيع نشط
            </span>
          ) : null}
          <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums">
            المهام المنجزة: {metrics.completedTasks} / {metrics.totalTasks} ({metrics.completionPct}%)
          </span>
          <span className="studio-badge bg-surface-muted text-ink-subtle border-border-hairline">
            الموديل النشط:{' '}
            <bdi dir="ltr" className="font-bold text-ink">
              {activeModelName}
            </bdi>
          </span>
          <span className="studio-badge bg-primary-tint/70 text-primary border-primary-border">
            <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              صوت المعلمة: {voicePreference === 'female' ? 'أنثى' : 'تلقائي'} (
              {activeVoiceLabelAr})
            </span>
          </span>
        </div>

        {/* 8 Active Pedagogical Skills Strip */}
        <div className="rounded-xl border border-border-hairline bg-surface-muted/35 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-ink flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>٨ مهارات تعليمية مفعّلة في عقل المعلم الموحد (8 Active Affective Skills):</span>
            </span>
            <button
              type="button"
              onClick={() => setShowSkillsDrawer((prev) => !prev)}
              className="studio-btn py-1 px-2.5 text-[11px]"
            >
              {showSkillsDrawer ? 'إخفاء التفاصيل' : 'عرض وصف المهارات'}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TUTOR_AFFECTIVE_SKILLS.map((skill) => (
              <span
                key={skill.id}
                title={skill.directive}
                className="studio-badge bg-surface text-ink border-border-hairline text-[11px]"
              >
                <bdi dir="ltr">{skill.titleEn}</bdi>
              </span>
            ))}
          </div>
          {showSkillsDrawer ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border-hairline">
              {TUTOR_AFFECTIVE_SKILLS.map((skill) => (
                <div
                  key={`desc-${skill.id}`}
                  className="rounded-lg border border-border-hairline bg-surface p-2.5 text-[11px] space-y-0.5"
                >
                  <p className="font-bold text-primary">
                    <bdi dir="ltr">{skill.titleEn}</bdi>
                  </p>
                  <p dir="ltr" className="text-ink-muted font-latin">
                    {skill.directive}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Active Lesson Context Handoff Banner */}
        {activeLessonContext ? (
          <div className="rounded-xl border border-primary-border bg-primary-tint/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-primary">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                الدرس المرتبط حالياً للتدريب: {activeLessonContext.titleAr}
                {activeLessonContext.titleEn ? (
                  <>
                    {' '}
                    (<bdi dir="ltr">{activeLessonContext.titleEn}</bdi>)
                  </>
                ) : null}
              </span>
            </div>
            {onClearLessonContext ? (
              <button
                type="button"
                onClick={onClearLessonContext}
                className="studio-btn studio-btn-ghost text-xs py-1 px-2.5"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إلغاء ربط الدرس</span>
              </button>
            ) : null}
          </div>
        ) : null}

        {/* Collapsible Free LLM Providers & API Keys Drawer */}
        {showProvidersDrawer ? (
          <div
            aria-label="إعدادات الموديلات ومفاتيح API المجانية"
            className="rounded-2xl border border-border-strong bg-surface-muted/60 p-4 sm:p-5 space-y-5"
          >
            {/* GitHub Verified Directories Banner */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4 text-primary shrink-0"
                  aria-hidden="true"
                >
                  <path d="M12 0.5C5.37 0.5 0 5.87 0 12.5c0 5.31 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58 0-.29-.01-1.05-.02-2.06-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22 0 1.6-.01 2.89-.01 3.28 0 .32.22.7.82.58A12.01 12.01 0 0 0 24 12.5C24 5.87 18.63 0.5 12 0.5Z" />
                </svg>
                <span>أدلة المصدر المفتوح لمتابعة حدود API المجانية (2026):</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {GITHUB_FREE_LLM_REPOS.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-card studio-card-interactive p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-sm font-bold text-primary">
                        <bdi dir="ltr">{repo.name}</bdi>
                      </p>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        {repo.summaryAr}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            {/* Provider Selector Grid (includes Zhipu GLM, SiliconFlow, ModelScope, DashScope, DeepSeek, Moonshot, Groq, Gemini, Cerebras) */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">
                  اختر مزود الذكاء الاصطناعي أو أضف عدة مفاتيح ليتم دمجها تلقائياً:
                </h3>
                {keyPoolStats.totalKeys > 0 ? (
                  <span className="studio-badge bg-success-tint text-success border-success-border text-[11px] tabular-nums">
                    المجمّع المدمج: {keyPoolStats.totalKeys} مفتاح عبر {keyPoolStats.providerCount} مزودين
                  </span>
                ) : null}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {visibleProviders.map((prov) => {
                  const selected = prov.id === aiSettings.providerId;
                  const savedCount = parseApiKeyPool(aiSettings.apiKeys?.[prov.id]).length;
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => handleSelectProvider(prov.id)}
                      aria-pressed={selected}
                      className={`studio-card studio-card-interactive p-3 text-start flex flex-col justify-between gap-2 ${
                        selected ? 'is-selected' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="text-xs font-bold text-ink leading-snug">
                          {prov.nameAr}
                        </span>
                        {savedCount > 0 ? (
                          <span
                            className="inline-flex items-center gap-1 rounded-full bg-success-tint border border-success-border px-1.5 py-0.5 text-[10px] font-bold text-success shrink-0 tabular-nums"
                            aria-label={`${savedCount} مفتاح محفوظ`}
                          >
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            <span>{savedCount > 1 ? savedCount :''}</span>
                          </span>
                        ) : null}
                      </div>
                      <div className="space-y-1">
                        <span
                          className={`studio-badge text-[11px] ${
                            !prov.requiresKey
                              ? 'bg-primary-tint text-primary border-primary-border'
                              : 'bg-surface-muted text-ink-muted border-border-hairline'
                          }`}
                        >
                          {prov.badgeAr}
                        </span>
                        <p className="text-[11px] text-ink-subtle line-clamp-2">
                          {prov.rateLimitAr}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Provider Configuration Panel */}
            <div className="studio-card p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm sm:text-base font-bold text-ink">
                      {activeProvider.nameAr}
                    </h4>
                    <span className="studio-badge bg-slate-tint text-slate-accent border-border-strong">
                      <bdi dir="ltr">{activeProvider.nameEn}</bdi>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-muted">
                    {activeProvider.descriptionAr}
                  </p>
                  <p className="text-xs text-ink-subtle">{activeProvider.signupNoteAr}</p>
                </div>

                {activeProvider.getKeyUrl ? (
                  <a
                    href={activeProvider.getKeyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="studio-btn studio-btn-primary text-xs shrink-0"
                  >
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>احصل على مفتاح مجاني</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-end">
                <div>
                  <label
                    htmlFor="ai-model-select"
                    className="block text-xs font-bold text-ink-muted mb-1"
                  >
                    الموديل المستخدم
                  </label>
                  <select
                    id="ai-model-select"
                    value={aiSettings.model || activeProvider.defaultModel}
                    onChange={(e) => onUpdateAiSettings({ model: e.target.value })}
                    className="studio-input text-sm"
                  >
                    {activeProvider.availableModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.labelAr} ({m.id})
                      </option>
                    ))}
                  </select>
                </div>

                {activeProvider.id !== 'local' && activeProvider.id !== 'auto' ? (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1">
                      <label
                        htmlFor="ai-provider-key-input"
                        className="text-xs font-bold text-ink-muted"
                      >
                        {activeProvider.requiresKey
                          ? 'مفتاح أو عدة مفاتيح API (افصل بسطر جديد أو فاصلة — تُدمج تلقائياً)'
                          : 'توكن مجاني اختياري (يعمل بدونه عبر البروكسي)'}
                      </label>
                      {activeProviderKeyCount > 0 ? (
                        <span className="studio-badge bg-success-tint text-success border-success-border text-[10px] py-0 px-2 tabular-nums">
                          {activeProviderKeyCount} مفتاح نشط
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-start gap-2">
                      <textarea
                        id="ai-provider-key-input"
                        dir="ltr"
                        rows={2}
                        value={apiKeyDraft}
                        onChange={(e) => handleSaveApiKey(e.target.value)}
                        onBlur={handleNormalizeApiKeyOnBlur}
                        placeholder={`Paste 1 or more ${activeProvider.nameEn} API keys (one per line or comma-separated)...`}
                        style={
                          !showApiKey
                            ? ({ WebkitTextSecurity: 'disc' } as CSSProperties)
                            : undefined
                        }
                        className="studio-input text-sm font-latin text-start flex-1 min-h-[54px] resize-y"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey((prev) => !prev)}
                        aria-label={showApiKey ? 'إخفاء المفاتيح' : 'إظهار المفاتيح'}
                        className="studio-btn p-2.5 shrink-0"
                      >
                        {showApiKey ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                      {apiKeyDraft ? (
                        <button
                          type="button"
                          onClick={handleClearApiKey}
                          aria-label="مسح المفاتيح"
                          className="studio-btn studio-btn-ghost p-2.5 shrink-0 text-danger"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : activeProvider.id === 'auto' ? (
                  <div className="rounded-xl border border-primary-border bg-primary-tint/50 px-3.5 py-2.5 text-xs text-primary space-y-1">
                    <p className="font-bold">
                      {keyPoolStats.totalKeys > 0
                        ? `وضع الدمج مفعّل الآن: ${keyPoolStats.totalKeys} مفتاح شخصي مدمج + البوابات المجانية!`
                        : 'يعمل فوراً بدون مفتاح — وإذا أضفت مفتاحاً في Groq أو Gemini أو Zhipu أو SiliconFlow سينضم للمجمّع تلقائياً!'}
                    </p>
                    {keyPoolStats.providers.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {keyPoolStats.providers.map((entry) => (
                          <span
                            key={entry.providerId}
                            className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-bold text-ink border border-primary-border tabular-nums"
                          >
                            <bdi dir="ltr">{getAiProviderById(entry.providerId).nameEn}</bdi>:{' '}
                            {entry.count}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="rounded-xl border border-primary-border bg-primary-tint/50 px-3.5 py-2.5 text-xs text-primary font-semibold">
                    المدرب المحلي يعمل دائماً بدون إنترنت أو مفاتيح!
                  </div>
                )}
              </div>

              {/* Test Connection + Auto-Speak + Clear Chat */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-hairline pt-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={testingConnection}
                    data-loading={testingConnection ? 'true' : undefined}
                    onClick={handleTestConnection}
                    className="studio-btn studio-btn-primary text-xs sm:text-sm"
                  >
                    <Wifi className="h-4 w-4" aria-hidden="true" />
                    <span>{testingConnection ? 'جارٍ اختبار الاتصال...' : 'اختبار الاتصال'}</span>
                  </button>

                  <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(aiSettings.autoSpeak)}
                      onChange={(e) =>
                        onUpdateAiSettings({ autoSpeak: e.target.checked })
                      }
                      className="h-4 w-4 accent-primary rounded"
                    />
                    <span>نطق ردود المعلم بالإنجليزية تلقائياً</span>
                  </label>
                </div>

                {onClearChatHistory && chatHistory.length > 0 ? (
                  <button
                    type="button"
                    onClick={onClearChatHistory}
                    className="studio-btn studio-btn-ghost text-xs text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>مسح سجل المحادثة</span>
                  </button>
                ) : null}
              </div>

              {connectionResult ? (
                <div
                  role="status"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
                    connectionResult.ok
                      ? 'border-success-border bg-success-tint/60 text-success'
                      : 'border-warning-border bg-warning-tint text-warning-hover'
                  }`}
                >
                  {connectionResult.ok ? (
                    <div className="space-y-1">
                      <p className="font-bold">
                        تم الاتصال بنجاح بـ <bdi dir="ltr">{connectionResult.model}</bdi>!
                      </p>
                      {connectionResult.replyPreview ? (
                        <p dir="ltr" className="font-latin text-start text-ink">
                          <bdi dir="ltr">{connectionResult.replyPreview}</bdi>
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <p className="font-semibold">{connectionResult.errorAr}</p>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Practice Modes + Roleplay Mission Selector + Voice Dialogue Mode + AI Brain */}
      <div className="studio-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="أوضاع التدريب مع المعلم الذكي">
            {AI_TUTOR_MODES.map((m) => {
              const selected = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleModeChange(m.id)}
                  className={`studio-btn text-xs sm:text-sm py-1.5 px-3.5 ${
                    selected ? 'is-selected' : ''
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{m.labelAr}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !voiceDialogueMode;
                setVoiceDialogueMode(next);
                if (next && !aiSettings.autoSpeak) {
                  onUpdateAiSettings({ autoSpeak: true });
                }
              }}
              aria-pressed={voiceDialogueMode}
              className={`studio-btn text-xs py-1.5 px-3 ${
                voiceDialogueMode ? 'studio-btn-primary' : ''
              }`}
            >
              <Headphones className="h-4 w-4" aria-hidden="true" />
              <span>وضع الحوار الصوتي التفاعلي </span>
            </button>

            <button
              type="button"
              onClick={() => onUpdateAiSettings({ autoSpeak: !aiSettings.autoSpeak })}
              aria-pressed={Boolean(aiSettings.autoSpeak)}
              className="studio-btn studio-btn-ghost text-xs py-1.5 px-3"
            >
              {aiSettings.autoSpeak ? (
                <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{aiSettings.autoSpeak ? 'النطق التلقائي مفعّل' : 'تفعيل النطق التلقائي'}</span>
            </button>
          </div>
        </div>

        {/* Real-Life & Career Roleplay Mission Selector */}
        <div className="rounded-xl border border-primary-border/60 bg-primary-tint/20 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-ink flex items-center gap-1.5">
              <Briefcase className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>مهام تمثيل الأدوار الحقيقية والمهنية (Roleplay Missions):</span>
            </span>
            <button
              type="button"
              disabled={upgradeBusy}
              onClick={() => void handleGenerateNativeUpgrade()}
              className="studio-btn py-1 px-2.5 text-[11px] bg-surface"
            >
              {upgradeBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              )}
              <span>إنهاء المهمة + بطاقة Native Upgrade</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ROLEPLAY_MISSIONS.map((m) => {
              const active = selectedMissionId === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={isSending}
                  onClick={() => handleLaunchRoleplayMission(m)}
                  aria-pressed={active}
                  className={`studio-btn py-1 px-2.5 text-[11px] ${
                    active ? 'is-selected' : 'bg-surface'
                  }`}
                >
                  <span>{m.titleAr}</span>
                </button>
              );
            })}
          </div>

          {selectedMission ? (
            <p className="text-[11px] text-ink-muted">
               تلميح المهمة: {selectedMission.hintAr}
            </p>
          ) : null}

          {nativeUpgradeCard ? (
            <div
              role="status"
              className="rounded-xl border border-success-border bg-surface p-3.5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="studio-badge bg-success-tint text-success border-success-border text-xs">
                   Native Upgrade Suggestion — {nativeUpgradeCard.missionTitleAr}
                </span>
                {onAddFsrsCard && !nativeUpgradeCard.savedFsrs ? (
                  <button
                    type="button"
                    onClick={() => {
                      const mission =
                        ROLEPLAY_MISSIONS.find((m) => m.id === selectedMissionId) ??
                        ROLEPLAY_MISSIONS[0];
                      onAddFsrsCard({
                        id: `fsrs-rp-${mission.id}-${Date.now()}`,
                        frontEn: mission.sampleUpgradeEn,
                        backAr: mission.sampleUpgradeAr,
                        lessonId: activeLesson?.id ?? 'roleplay-general',
                        kind: 'chunk',
                      });
                      setNativeUpgradeCard((prev) =>
                        prev ? { ...prev, savedFsrs: true } : prev,
                      );
                    }}
                    className="studio-btn py-1 px-2.5 text-[11px]"
                  >
                    <Plus className="h-3 w-3 text-primary" aria-hidden="true" />
                    <span>احفظ في ذاكرتي FSRS</span>
                  </button>
                ) : nativeUpgradeCard.savedFsrs ? (
                  <span className="text-[11px] font-bold text-success">
                    تم الحفظ في FSRS
                  </span>
                ) : null}
              </div>
              <p className="text-xs sm:text-sm text-ink whitespace-pre-line leading-relaxed">
                {renderCleanMarkdownSegments(nativeUpgradeCard.upgradeReply).map((seg, segIdx) =>
                  seg.bold ? (
                    <strong key={segIdx} className="font-extrabold">
                      {seg.text}
                    </strong>
                  ) : (
                    <span key={segIdx}>{seg.text}</span>
                  ),
                )}
              </p>
            </div>
          ) : null}
        </div>

        {/* Neural Female Voice Bar + AI Thinking Brain Quick Action */}
        <div className="rounded-xl border border-border-hairline bg-surface-muted/35 p-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-ink-muted flex items-center gap-1">
              <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>صوت المعلمة:</span>
            </span>
            {NEURAL_FEMALE_VOICES.map((voice) => {
              const selected = activeNeuralVoice.id === voice.id;
              return (
                <button
                  key={`chat-voice-${voice.id}`}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onUpdateAudioSettings?.({
                      voicePreference: 'female',
                      accent: voice.accent,
                      preferredNeuralVoiceId: voice.id,
                    })
                  }
                  className={`studio-btn py-1 px-2 text-[11px] ${
                    selected ? 'is-selected' : ''
                  }`}
                >
                  <bdi dir="ltr">{voice.shortName}</bdi>
                </button>
              );
            })}
          </div>

          {onThinkAndModifyPlan ? (
            <button
              type="button"
              disabled={isBrainThinking}
              data-loading={isBrainThinking ? 'true' : undefined}
              onClick={() => void handleRunAiBrainModify()}
              className="studio-btn studio-btn-primary text-xs py-1.5 px-3 shrink-0"
            >
              {isBrainThinking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Brain className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {isBrainThinking
                  ? 'العقل المفكر يحلّل خطتك...'
                  :'العقل المفكر AI — عدّل خطتي بذكاء'}
              </span>
            </button>
          ) : null}
        </div>

        {voiceDialogueMode ? (
          <div
            role="status"
            className="rounded-xl border border-primary-border bg-primary-tint/35 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <span className="font-bold text-ink">
               الحوار الصوتي التفاعلي نشط بصوت{''}
              <strong className="text-primary">
                <bdi dir="ltr">{activeNeuralVoice.shortName}</bdi>
              </strong>{' '}
              — اضغط المايك، تكلّم بالإنجليزية، وسأرسل جملتك وأردّ عليك صوتياً فوراً!
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLaunchLiveVoice}
                className="studio-btn py-1 px-3 text-xs bg-surface"
              >
                <PhoneCall className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>افتح المكالمة الحية الكاملة</span>
              </button>
              <button
                type="button"
                onClick={handleToggleMicrophone}
                disabled={!speechRecSupported && !isListening}
                className={`studio-btn py-1 px-3 text-xs ${
                  isListening ? 'studio-btn-danger' : 'studio-btn-primary'
                }`}
              >
                {isListening ?'إيقاف الاستماع':'تحدث الآن بالمايك'}
              </button>
            </div>
          </div>
        ) : null}

        {brainDecisionBanner ? (
          <div
            role="status"
            className="rounded-xl border border-success-border bg-success-tint/30 px-3.5 py-2.5 text-xs space-y-1"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-success">
                 العقل المفكر عدّل خطتك: {brainDecisionBanner.headlineAr}
              </span>
              <span className="studio-badge bg-surface text-ink border-border-hairline text-[10px]">
                {brainDecisionBanner.focusDomainAr}
              </span>
            </div>
            <p className="text-ink leading-relaxed">{brainDecisionBanner.reasoningAr}</p>
          </div>
        ) : null}

        {/* Quick Starter Chips */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-ink-subtle">
              اقتراحات بداية سريعة (اضغط للإرسال الفوري):
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeLessonContext ? (
              <button
                type="button"
                disabled={isSending}
                onClick={() =>
                  handleSendMessage(
                    `Let's practice my current lesson: "${activeLessonContext.titleEn || activeLessonContext.titleAr}". Please give me 2 simple phrases and ask me one question.`,
                    'daily_chat',
                  )
                }
                className="studio-btn studio-btn-primary text-xs py-1.5 px-3"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تدرّب على هذا الدرس معي الآن</span>
              </button>
            ) : null}

            {STARTER_CHIPS.slice(0, 4).map((chip) => (
              <button
                key={chip.id}
                type="button"
                disabled={isSending}
                onClick={() => handleSendMessage(chip.enPrompt, chip.mode)}
                className="studio-btn text-xs py-1.5 px-3 flex items-center gap-1.5"
              >
                <span>{chip.arLabel}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] font-bold text-primary">
              شغلك والنسب <bdi dir="ltr">%</bdi>:
            </span>
            {STARTER_CHIPS.slice(4).map((chip) => (
              <button
                key={chip.id}
                type="button"
                disabled={isSending}
                onClick={() => handleSendMessage(chip.enPrompt, chip.mode)}
                className="studio-btn bg-primary-tint/40 border-primary-border text-xs py-1 px-2.5 flex items-center gap-1.5"
              >
                <span>{chip.arLabel}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Conversation Window */}
      <div className="studio-card overflow-hidden flex flex-col">
        <div
          role="log"
          aria-live="polite"
          aria-label="سجل المحادثة مع المعلم الذكي"
          className="p-4 sm:p-5 space-y-4 max-h-[32rem] min-h-[18rem] overflow-y-auto bg-canvas/50"
        >
          {chatHistory.length === 0 ? (
            <div className="rounded-2xl border border-primary-border bg-surface p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-primary font-bold">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
                <span>أهلاً بك يا {userName}! معلمك الذكي جاهز للبدء.</span>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">
                اكتب أي جملة بالإنجليزية (أو ابدأ مكالمة صوتية حية)، وسأساعدك باستخدام إيقاع{' '}
                <bdi dir="ltr" className="font-bold text-primary">
                  Answer → Add → Ask
                </bdi>{' '}
                حسب خطتك ومستواك ({state.settings.currentLevel}).
              </p>
              <div dir="ltr" className="rounded-xl bg-surface-muted/80 border border-border-hairline p-3 text-sm font-latin text-ink text-start">
                <bdi dir="ltr">
                  Hi {userName}! Ready to practice? Tell me how your day is going or share one sentence in English!
                </bdi>
              </div>
            </div>
          ) : (
            chatHistory.map((msg) => {
              const isUser = msg.role === 'user';
              const isSpeaking = speakingMessageId === msg.id;
              const lines = msg.content.split(/\r?\n/);

              return (
                <article
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`w-full max-w-3xl rounded-2xl p-4 space-y-2.5 shadow-sm border ${
                      isUser
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-surface text-ink border-border-hairline'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-bold ${
                            isUser ? 'text-primary-foreground' : 'text-primary'
                          }`}
                        >
                          {isUser ? userName : 'المعلم الذكي AI'}
                        </span>
                        {!isUser && msg.providerId ? (
                          <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-[10px]">
                            <bdi dir="ltr">
                              {msg.providerId === 'local'
                                ? 'Offline Coach'
                                : `${msg.providerId}${msg.model ? ` · ${msg.model}` : ''}`}
                            </bdi>
                          </span>
                        ) : null}
                        {msg.usedFallback ? (
                          <span className="studio-badge bg-warning-tint text-warning border-warning-border text-[10px]">
                            بديل ذكي تلقائي
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {!isUser ? (
                          <>
                            <button
                              type="button"
                              onClick={() => speakMessage(msg.id, msg.content, 0.7)}
                              title="استمع بالسرعة البطيئة لتتبع كل كلمة"
                              className="studio-btn py-1 px-2 text-[11px] tabular-nums"
                            >
                              <Volume2 className="h-3 w-3" aria-hidden="true" />
                              <span>0.7x</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => speakMessage(msg.id, msg.content)}
                              aria-pressed={isSpeaking}
                              className={`studio-btn py-1 px-2.5 text-xs ${
                                isSpeaking ? 'is-selected' : ''
                              }`}
                            >
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isSpeaking ?'إيقاف الصوت':'استمع'}</span>
                            </button>
                          </>
                        ) : null}
                        <span
                          className={`tabular-nums ${
                            isUser ? 'text-primary-foreground/80' : 'text-ink-subtle'
                          }`}
                        >
                          {formatMessageTime(msg.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-sm sm:text-base leading-relaxed">
                      {lines.map((line, i) => {
                        const trimmedLine = line.trim();
                        if (!trimmedLine) {
                          return <div key={i} className="h-1" aria-hidden="true" />;
                        }
                        const arabicLine = isArabicDominant(trimmedLine);
                        const latinLine = !arabicLine && hasLatinLetters(trimmedLine);
                        const parsedSegments = renderCleanMarkdownSegments(trimmedLine);
                        const contentNodes = parsedSegments.map((seg, segIdx) =>
                          seg.bold ? (
                            <strong key={segIdx} className="font-extrabold">
                              {seg.text}
                            </strong>
                          ) : (
                            <span key={segIdx}>{seg.text}</span>
                          ),
                        );
                        return (
                          <p
                            key={i}
                            dir={latinLine ? 'ltr' : arabicLine ? 'rtl' : 'auto'}
                            className={`break-words ${
                              latinLine ? 'font-latin text-start' : 'text-start'
                            }`}
                          >
                            {latinLine ? (
                              <bdi dir="ltr">{contentNodes}</bdi>
                            ) : (
                              contentNodes
                            )}
                          </p>
                        );
                      })}
                    </div>

                    {!isUser && msg.usedFallback && msg.lessonTagAr ? (
                      <p className="text-[11px] text-ink-subtle border-t border-border-hairline pt-2">
                        {msg.lessonTagAr}
                      </p>
                    ) : null}
                  </div>
                </article>
              );
            })
          )}

          {isSending ? (
            <div className="flex items-end flex-col">
              <div
                role="status"
                className="rounded-2xl border border-primary-border bg-primary-tint/50 px-4 py-3 text-sm font-semibold text-primary flex items-center gap-2"
              >
                <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
                <span>المعلم الذكي يراجع رسالتك ويكتب الرد...</span>
              </div>
            </div>
          ) : null}

          <div ref={messagesEndRef} />
        </div>

        {voiceNoticeAr ? (
          <div
            role="status"
            className="border-t border-warning-border bg-warning-tint px-4 py-2 text-xs font-semibold text-warning-hover"
          >
            {voiceNoticeAr}
          </div>
        ) : null}

        {/* Composer Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSendMessage();
          }}
          className="border-t border-border-hairline bg-surface p-3.5 sm:p-4 space-y-2.5"
        >
          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-end">
            <div className="flex-1">
              <label htmlFor="ai-tutor-composer" className="sr-only">
                اكتب رسالتك أو جملتك بالإنجليزية للمعلم الذكي
              </label>
              <textarea
                id="ai-tutor-composer"
                dir="auto"
                rows={2}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendMessage();
                  }
                }}
                placeholder="اكتب جملتك بالإنجليزية للتصحيح أو الدردشة (مثل: Hi, I am Hossam...) أو اسأل بالعربي..."
                className="studio-input text-sm sm:text-base resize-none"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleMicrophone}
                aria-pressed={isListening}
                aria-label={
                  speechRecSupported
                    ? isListening
                      ? 'إيقاف التسجيل الصوتي'
                      : 'تحدث بالإنجليزية بالمايكروفون'
                    : 'المايكروفون غير مدعوم في هذا المتصفح'
                }
                title={
                  speechRecSupported
                    ? 'تحدث بالإنجليزية'
                    : 'التعرف الصوتي غير مدعوم في هذا المتصفح'
                }
                disabled={!speechRecSupported && !isListening}
                className={`studio-btn px-3 py-2.5 ${
                  isListening ? 'studio-btn-danger' : ''
                }`}
              >
                {isListening ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="text-xs sm:hidden">
                  {isListening ? 'إيقاف' : 'تحدث'}
                </span>
              </button>

              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                data-loading={isSending ? 'true' : undefined}
                className="studio-btn studio-btn-primary px-4 py-2.5 flex-1 sm:flex-initial"
              >
                <Send className="h-4 w-4 rtl-flip" aria-hidden="true" />
                <span>إرسال</span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-ink-subtle">
            اضغط <bdi dir="ltr">Enter</bdi> للإرسال أو <bdi dir="ltr">Shift + Enter</bdi> لسطر جديد، أو اضغط{' '}
            <button
              type="button"
              onClick={handleLaunchLiveVoice}
              className="font-bold text-primary hover:underline"
            >
              ابدأ مكالمة صوتية حية
            </button>{' '}
            للتحدث بدون لوحة مفاتيح.
          </p>
        </form>
      </div>

      {/* Built-in Fallback LiveVoiceCallModal when parent hasn't wired a global launcher */}
      <LiveVoiceCallModal
        isOpen={internalLiveCallOpen}
        state={state}
        lesson={activeLesson}
        lessonContext={activeLessonContext}
        mode={mode}
        activeWorkbookSummary={activeWorkbookSummary}
        roleplayScenarioTitleEn={selectedMission?.titleEn}
        onAppendChatMessages={onAppendChatMessages}
        onUpdateAudioSettings={onUpdateAudioSettings}
        onSocraticComplete={(evalRes) => {
          setSocraticEval(evalRes);
          onSocraticEvaluated?.(evalRes);
        }}
        onClose={() => setInternalLiveCallOpen(false)}
      />
    </section>
  );
}

export default AiTutorChat;
