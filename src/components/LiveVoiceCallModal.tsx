import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  CheckCircle2,
  Keyboard,
  Languages,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  Send,
  Sparkles,
  Turtle,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  AiChatMessage,
  AiTutorMode,
  AppState,
  AudioSettings,
  InteractiveLesson,
  StudyTask,
  VideoResource,
  VoiceSessionMetrics,
} from '@/types/coach';
import {
  evaluateSocraticDiscussion,
  isFoundationalZeroBeginner,
  type SocraticDiscussionEvaluation,
} from '@/utils/aiTutor';
import { speakEnglish, stopSpeaking } from '@/utils/audio';
import {
  createLiveVoiceController,
  stripMarkdownFormatting,
  type LiveInputMode,
  type LiveTranscriptTurn,
  type LiveVoicePhase,
  type LiveVoiceSessionController,
  type LiveVoiceTrack,
} from '@/utils/liveVoiceEngine';
import { getDueFsrsCards } from '@/utils/scheduler';

export interface LiveVoiceCallModalProps {
  isOpen: boolean;
  state: AppState;
  lesson?: InteractiveLesson | null;
  lessonContext?: StudyTask | VideoResource | null;
  mode?: AiTutorMode;
  activeWorkbookSummary?: string;
  roleplayScenarioTitleEn?: string;
  inputMode?: LiveInputMode;
  onAppendChatMessages?: (messages: AiChatMessage[]) => void;
  onUpdateAudioSettings?: (patch: Partial<AudioSettings>) => void;
  onSocraticComplete?: (evaluation: SocraticDiscussionEvaluation) => void;
  onCallSummaryMetrics?: (summary: VoiceSessionMetrics) => void;
  onClose: () => void;
}

const TRACK_BADGE_META: Record<
  LiveVoiceTrack,
  { label: string; badgeClass: string; isLtr?: boolean }
> = {
  'livekit-webrtc': {
    label: 'LiveKit WebRTC Ultra-Low Latency',
    badgeClass: 'bg-success-tint text-success border-success-border',
    isLtr: true,
  },
  'gemini-live': {
    label: 'Gemini 3.8 Live',
    badgeClass: 'bg-primary text-primary-foreground border-primary',
    isLtr: true,
  },
  'hybrid-vad': {
    label: 'مكالمة مجانية + كاشف نهاية الجملة (EOU)',
    badgeClass: 'bg-primary-tint text-primary border-primary-border',
  },
};

const A2_PLUS_STARTER_STEMS = [
  "I'm doing well, thanks! How about you?",
  'In my opinion, daily practice helps a lot.',
  'Could you say that again a bit slower?',
] as const;

/** Isolates embedded English runs inside RTL Arabic lines so BiDi punctuation never scrambles. */
function renderRtlTextWithLtrIslands(rawText: string): ReactNode {
  const clean = stripMarkdownFormatting(rawText);
  if (!clean) return null;
  const parts = clean.split(
    /([A-Za-z][A-Za-z0-9'’.,!?:;\-/ ]*[A-Za-z0-9.!?]|[A-Za-z][A-Za-z0-9'’]*)/g,
  );
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/^[A-Za-z]/.test(part)) {
      return (
        <bdi key={idx} dir="ltr" className="font-latin font-medium">
          {part}
        </bdi>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function LiveVoiceCallModal({
  isOpen,
  state,
  lesson,
  lessonContext,
  mode = 'daily_chat',
  activeWorkbookSummary,
  roleplayScenarioTitleEn,
  inputMode: initialInputMode = 'hands_free',
  onAppendChatMessages,
  onSocraticComplete,
  onCallSummaryMetrics,
  onClose,
}: LiveVoiceCallModalProps) {
  const [phase, setPhase] = useState<LiveVoicePhase>('connecting');
  const [track, setTrack] = useState<LiveVoiceTrack>('hybrid-vad');
  const [trackLabelAr, setTrackLabelAr] = useState<string>('جاري تهيئة الصوت الحي...');
  const [turns, setTurns] = useState<LiveTranscriptTurn[]>([]);
  const [partialUserText, setPartialUserText] = useState('');
  const [partialAiText, setPartialAiText] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [inputMode, setInputMode] = useState<LiveInputMode>(initialInputMode);
  const [pushToTalkActive, setPushToTalkActive] = useState(false);
  const [isMuted, setIsMuted] = useState(initialInputMode === 'push_to_talk');
  const [showArabicTranscript, setShowArabicTranscript] = useState(true);
  const [bargeInActive, setBargeInActive] = useState(false);
  const [hesitant, setHesitant] = useState(false);
  const [useLocalKokoro, setUseLocalKokoro] = useState(false);
  const [noticeAr, setNoticeAr] = useState<string | null>(null);
  const [quickInput, setQuickInput] = useState('');
  const [endingEvalBusy, setEndingEvalBusy] = useState(false);
  const [replayingKey, setReplayingKey] = useState<string | null>(null);
  const [socraticSummary, setSocraticSummary] =
    useState<SocraticDiscussionEvaluation | null>(null);

  const controllerRef = useRef<LiveVoiceSessionController | null>(null);
  const bargeInTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const replayResumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const callStartedAtMsRef = useRef<number>(Date.now());
  const callSummaryReportedRef = useRef<boolean>(false);
  const inputModeRef = useRef<LiveInputMode>(initialInputMode);
  const pushToTalkActiveRef = useRef<boolean>(false);
  const isMutedRef = useRef<boolean>(initialInputMode === 'push_to_talk');
  const manualMutedRef = useRef<boolean>(initialInputMode === 'push_to_talk');
  const replayTokenRef = useRef<number>(0);
  const replayWasHandsFreeUnmutedRef = useRef<boolean>(false);

  const dailyMood = state.dailyMood ?? state.settings.dailyMood ?? 'steady';
  const activeTrackMeta = TRACK_BADGE_META[track];
  const activeBadgeText =
    phase === 'connecting' ? trackLabelAr : activeTrackMeta.label;
  const normalReplayRate = state.settings.audio?.rate ?? 0.95;

  const foundationalZero = useMemo(
    () => isFoundationalZeroBeginner(state, lesson ?? lessonContext),
    [state, lesson, lessonContext],
  );

  const starterChips = useMemo(() => {
    if (!foundationalZero) {
      return [...A2_PLUS_STARTER_STEMS];
    }
    const rawName = (state.settings.userName || '').trim();
    const englishName = /^[A-Za-z][A-Za-z0-9\s'-]*$/.test(rawName)
      ? rawName
      : 'Hossam';
    const chips: string[] = [];
    for (const card of lesson?.vocabCards ?? []) {
      const rawWord = card.wordEn.trim();
      if (!rawWord) continue;
      if (/^a,\s*e,\s*i,\s*o,\s*u$/i.test(rawWord)) continue;
      let candidate = rawWord.split('/')[0].trim();
      if (/^my name is$/i.test(candidate)) {
        candidate = `My name is ${englishName}`;
      } else if (/^name$/i.test(candidate)) {
        continue;
      }
      if (candidate && !chips.includes(candidate)) {
        chips.push(candidate);
      }
      if (chips.length >= 5) break;
    }
    if (chips.length > 0) return chips;
    return ['Book', 'Pen', 'Hello', `My name is ${englishName}`];
  }, [foundationalZero, lesson?.vocabCards, state.settings.userName]);

  const fsrsDueWords = useMemo(
    () =>
      getDueFsrsCards(state.fsrsCards ?? [])
        .slice(0, 6)
        .map((c) => `${c.frontEn} (${c.backAr})`),
    [state.fsrsCards],
  );

  const clearReplayResumeTimer = () => {
    if (replayResumeTimerRef.current !== null) {
      clearTimeout(replayResumeTimerRef.current);
      replayResumeTimerRef.current = null;
    }
  };

  const stopActiveReplay = (resumeMicIfNeeded = false) => {
    clearReplayResumeTimer();
    replayTokenRef.current += 1;
    stopSpeaking();
    setReplayingKey(null);
    if (
      resumeMicIfNeeded &&
      replayWasHandsFreeUnmutedRef.current &&
      inputModeRef.current === 'hands_free' &&
      !manualMutedRef.current
    ) {
      replayResumeTimerRef.current = setTimeout(() => {
        replayResumeTimerRef.current = null;
        if (inputModeRef.current === 'hands_free' && !manualMutedRef.current) {
          controllerRef.current?.setMuted(false);
          setIsMuted(false);
          isMutedRef.current = false;
        }
        replayWasHandsFreeUnmutedRef.current = false;
      }, 450);
    } else {
      replayWasHandsFreeUnmutedRef.current = false;
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const startingMode = initialInputMode;
    callStartedAtMsRef.current = Date.now();
    callSummaryReportedRef.current = false;
    inputModeRef.current = startingMode;
    pushToTalkActiveRef.current = false;
    isMutedRef.current = startingMode === 'push_to_talk';
    manualMutedRef.current = startingMode === 'push_to_talk';

    setPhase('connecting');
    setTurns([]);
    setPartialUserText('');
    setPartialAiText('');
    setMicLevel(0);
    setInputMode(startingMode);
    setPushToTalkActive(false);
    setIsMuted(startingMode === 'push_to_talk');
    setBargeInActive(false);
    setHesitant(false);
    setNoticeAr(null);
    setSocraticSummary(null);
    setEndingEvalBusy(false);
    setReplayingKey(null);

    const controller = createLiveVoiceController({
      state,
      mode,
      lesson,
      lessonContext,
      activeWorkbookSummary,
      dailyMood,
      fsrsDueWords,
      useLocalKokoro,
      inputMode: startingMode,
      roleplayScenarioTitleEn,
      onPhaseChange: setPhase,
      onTrackChange: (nextTrack, label) => {
        setTrack(nextTrack);
        setTrackLabelAr(label);
      },
      onTranscriptChange: setTurns,
      onLivePartialUserText: setPartialUserText,
      onLivePartialAssistantText: setPartialAiText,
      onMicLevel: setMicLevel,
      onHesitationChange: setHesitant,
      onNotice: setNoticeAr,
      onBargeIn: () => {
        setBargeInActive(true);
        if (bargeInTimerRef.current) clearTimeout(bargeInTimerRef.current);
        bargeInTimerRef.current = setTimeout(() => setBargeInActive(false), 1800);
      },
    });

    controllerRef.current = controller;
    void controller.start();

    return () => {
      if (bargeInTimerRef.current) clearTimeout(bargeInTimerRef.current);
      clearReplayResumeTimer();
      replayTokenRef.current += 1;
      stopSpeaking();
      void controller.stop();
      controllerRef.current = null;
    };
  }, [isOpen, useLocalKokoro, lesson?.id, mode, roleplayScenarioTitleEn]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length, partialUserText, partialAiText]);

  const startPushToTalk = () => {
    if (
      inputModeRef.current !== 'push_to_talk' ||
      pushToTalkActiveRef.current ||
      endingEvalBusy ||
      Boolean(socraticSummary)
    ) {
      return;
    }
    stopActiveReplay(false);
    pushToTalkActiveRef.current = true;
    setPushToTalkActive(true);
    setIsMuted(false);
    isMutedRef.current = false;
    controllerRef.current?.setPushToTalkActive(true);
  };

  const stopPushToTalk = () => {
    if (!pushToTalkActiveRef.current) return;
    pushToTalkActiveRef.current = false;
    setPushToTalkActive(false);
    setIsMuted(true);
    isMutedRef.current = true;
    controllerRef.current?.setPushToTalkActive(false);
  };

  useEffect(() => {
    if (!isOpen) return;

    const isSpaceKey = (e: KeyboardEvent) => e.code === 'Space' || e.key === ' ';
    const canCaptureSpace = (target: EventTarget | null): boolean => {
      const el = target as HTMLElement | null;
      if (!el) return true;
      if (
        el.tagName === 'INPUT' ||
        el.tagName === 'TEXTAREA' ||
        el.tagName === 'SELECT' ||
        el.isContentEditable
      ) {
        return false;
      }
      const interactive = el.closest('button, a');
      if (interactive && !interactive.closest('[data-ptt-hold-btn="true"]')) {
        return false;
      }
      return true;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        void handleEndCall();
        return;
      }
      if (
        inputModeRef.current === 'push_to_talk' &&
        !socraticSummary &&
        isSpaceKey(e) &&
        canCaptureSpace(e.target)
      ) {
        e.preventDefault();
        if (!e.repeat) {
          startPushToTalk();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (
        inputModeRef.current === 'push_to_talk' &&
        isSpaceKey(e) &&
        pushToTalkActiveRef.current
      ) {
        e.preventDefault();
        stopPushToTalk();
      }
    };

    const onReleaseAll = () => {
      if (pushToTalkActiveRef.current) {
        stopPushToTalk();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onReleaseAll);
    window.addEventListener('blur', onReleaseAll);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', onReleaseAll);
      window.removeEventListener('blur', onReleaseAll);
    };
  });

  if (!isOpen) return null;

  const handleSelectInputMode = (nextMode: LiveInputMode) => {
    if (nextMode === inputModeRef.current) return;
    stopActiveReplay(false);
    inputModeRef.current = nextMode;
    setInputMode(nextMode);
    pushToTalkActiveRef.current = false;
    setPushToTalkActive(false);
    const nextMuted = nextMode === 'push_to_talk';
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    manualMutedRef.current = nextMuted;
    controllerRef.current?.setInputMode(nextMode);
  };

  const handleToggleMute = () => {
    if (inputModeRef.current === 'push_to_talk') return;
    clearReplayResumeTimer();
    const nextMuted = controllerRef.current?.toggleMute() ?? !isMuted;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    manualMutedRef.current = nextMuted;
  };

  const handleInterrupt = () => {
    stopActiveReplay(false);
    controllerRef.current?.interruptPlayback();
    setBargeInActive(true);
    if (bargeInTimerRef.current) clearTimeout(bargeInTimerRef.current);
    bargeInTimerRef.current = setTimeout(() => setBargeInActive(false), 1800);
  };

  const handleSendQuickTurn = async (textOverride?: string) => {
    const text = (textOverride ?? quickInput).trim();
    if (!text) return;
    if (!textOverride) setQuickInput('');
    stopActiveReplay(false);
    await controllerRef.current?.sendTextTurn(text);
  };

  const handleReplayTurn = (turn: LiveTranscriptTurn, rate: number) => {
    const cleanText = stripMarkdownFormatting(turn.textEn);
    if (!cleanText) return;
    const key = `${turn.id}-${rate}`;

    if (replayingKey === key) {
      stopActiveReplay(true);
      return;
    }

    clearReplayResumeTimer();
    const token = ++replayTokenRef.current;

    if (!replayingKey) {
      replayWasHandsFreeUnmutedRef.current =
        inputModeRef.current === 'hands_free' && !isMutedRef.current;
    }

    controllerRef.current?.interruptPlayback();
    controllerRef.current?.setMuted(true);
    setIsMuted(true);
    isMutedRef.current = true;
    setReplayingKey(key);

    const finishReplay = () => {
      if (replayTokenRef.current !== token) return;
      setReplayingKey(null);
      if (
        replayWasHandsFreeUnmutedRef.current &&
        inputModeRef.current === 'hands_free' &&
        !manualMutedRef.current
      ) {
        replayResumeTimerRef.current = setTimeout(() => {
          replayResumeTimerRef.current = null;
          if (replayTokenRef.current !== token) return;
          if (inputModeRef.current === 'hands_free' && !manualMutedRef.current) {
            controllerRef.current?.setMuted(false);
            setIsMuted(false);
            isMutedRef.current = false;
          }
          replayWasHandsFreeUnmutedRef.current = false;
        }, 450);
      } else {
        replayWasHandsFreeUnmutedRef.current = false;
      }
    };

    speakEnglish(cleanText, {
      accent: state.settings.audio?.accent ?? 'en-US',
      rate,
      voicePreference: state.settings.audio?.voicePreference ?? 'female',
      preferredVoiceName: state.settings.audio?.preferredVoiceName,
      preferredNeuralVoiceId: state.settings.audio?.preferredNeuralVoiceId,
      onEnd: finishReplay,
      onError: finishReplay,
    });
  };

  const handleEndCall = async () => {
    if (endingEvalBusy) return;
    stopActiveReplay(false);
    pushToTalkActiveRef.current = false;
    setPushToTalkActive(false);

    const finalTurns = (await controllerRef.current?.stop()) ?? turns;
    controllerRef.current = null;

    if (finalTurns.length > 0 && !callSummaryReportedRef.current) {
      callSummaryReportedRef.current = true;
      const durationSec = Math.max(
        1,
        Math.round((Date.now() - callStartedAtMsRef.current) / 1000),
      );
      const spokeWordsCount = finalTurns
        .filter((t) => t.role === 'user')
        .reduce(
          (sum, t) =>
            sum + stripMarkdownFormatting(t.textEn).split(/\s+/).filter(Boolean).length,
          0,
        );
      const lessonId =
        lesson?.id ??
        (lessonContext && 'id' in lessonContext ? lessonContext.id : undefined);
      try {
        onCallSummaryMetrics?.({
          turnsCount: finalTurns.length,
          durationSec,
          spokeWordsCount,
          lessonId,
        });
      } catch {
        // Non-fatal callback error
      }
    }

    if (onAppendChatMessages && finalTurns.length > 0) {
      const mapped: AiChatMessage[] = finalTurns
        .map((t) => ({
          id: `call-${t.id}`,
          role: t.role,
          content: [t.textEn, t.textAr].filter(Boolean).join('\n'),
          createdAt: t.timestamp,
          mode,
          lessonTagAr: lesson?.titleAr ?? lessonContext?.titleAr,
        }))
        .filter((m) => m.content.trim().length > 0);
      if (mapped.length > 0) {
        onAppendChatMessages(mapped);
      }
    }

    const studentTurns = finalTurns.filter(
      (t) => t.role === 'user' && t.textEn.trim().length > 0,
    );
    if (lesson && studentTurns.length > 0 && !socraticSummary) {
      setEndingEvalBusy(true);
      try {
        const evalRes = await evaluateSocraticDiscussion({
          lesson,
          dialogueTurns: finalTurns.map((t) => ({
            role: t.role === 'user' ? 'student' : 'tutor',
            text: t.textEn || t.textAr || '',
          })),
          targetGrammarFocus: lesson.correctFormEn,
          state,
        });
        setSocraticSummary(evalRes);
        onSocraticComplete?.(evalRes);
        setEndingEvalBusy(false);
        return;
      } catch {
        setEndingEvalBusy(false);
      }
    }

    onClose();
  };

  const orbScale = 1 + Math.min(0.32, (micLevel / 100) * 0.32);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-voice-call-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 backdrop-blur-md p-3 sm:p-6 overflow-y-auto animate-backdrop-fade"
    >
      <div className="studio-card w-full max-w-3xl rounded-3xl bg-surface border border-border-hairline shadow-[var(--shadow-modal)] overflow-hidden flex flex-col max-h-[94vh] animate-modal-pop">
        {/* Top Call Status Header */}
        <header className="p-3.5 sm:px-5 border-b border-border-hairline bg-surface-muted/45 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-live-track={track}
                title={trackLabelAr}
                className={`studio-badge text-xs ${
                  phase === 'connecting'
                    ? 'bg-surface-muted text-ink border-border-hairline'
                    : activeTrackMeta.badgeClass
                }`}
              >
                <Radio className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {phase !== 'connecting' && activeTrackMeta.isLtr ? (
                  <bdi dir="ltr">{activeBadgeText}</bdi>
                ) : (
                  <span>{activeBadgeText}</span>
                )}
              </span>
              {bargeInActive ? (
                <span
                  role="status"
                  className="studio-badge bg-warning-tint text-warning-hover border-warning-border text-xs animate-celebrate"
                >
                  <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>مقاطعة فورية (Barge-In) — أستمع لك!</span>
                </span>
              ) : null}
            </div>
            <h2
              id="live-voice-call-title"
              className="text-base sm:text-lg font-extrabold text-ink truncate"
            >
              {lesson
                ? `مكالمة صوتية حية: ${lesson.titleAr}`
                : roleplayScenarioTitleEn
                  ? `محادثة صوتية تفاعلية: ${roleplayScenarioTitleEn}`
                  : 'مكالمة صوتية حية مع معلمك الشخصي'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Hands-Free vs Push-to-Talk Mode Toggle */}
            <div
              role="group"
              aria-label="وضع المايكروفون"
              className="inline-flex items-center rounded-xl border border-border-hairline bg-surface p-0.5 gap-0.5"
            >
              <button
                type="button"
                onClick={() => handleSelectInputMode('hands_free')}
                aria-pressed={inputMode === 'hands_free'}
                className={`studio-btn py-1 px-2.5 text-[11px] rounded-lg ${
                  inputMode === 'hands_free' ? 'is-selected' : 'border-transparent bg-transparent'
                }`}
              >
                <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>تلقائي (Hands-Free)</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectInputMode('push_to_talk')}
                aria-pressed={inputMode === 'push_to_talk'}
                className={`studio-btn py-1 px-2.5 text-[11px] rounded-lg ${
                  inputMode === 'push_to_talk' ? 'is-selected' : 'border-transparent bg-transparent'
                }`}
              >
                <Keyboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>اضغط للتحدث</span>
              </button>
            </div>

            <label className="studio-btn py-1.5 px-2.5 text-[11px] cursor-pointer">
              <input
                type="checkbox"
                checked={useLocalKokoro}
                onChange={(e) => setUseLocalKokoro(e.target.checked)}
                className="h-3.5 w-3.5 accent-primary rounded"
              />
              <span>صوت Kokoro المحلي المجاني</span>
            </label>
            <button
              type="button"
              onClick={() => setShowArabicTranscript((prev) => !prev)}
              aria-pressed={showArabicTranscript}
              className={`studio-btn py-1.5 px-3 text-xs ${
                showArabicTranscript ? 'is-selected' : ''
              }`}
            >
              <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{showArabicTranscript ? 'عربي + EN' : 'EN فقط'}</span>
            </button>
          </div>
        </header>

        {/* Center Orb + Coach Cues + Live Transcript (Single Clean Scroll Container) */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:px-5 sm:py-4 space-y-4">
          {/* Compact Reactive Voice Orb */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-1">
            <div className="relative flex items-center justify-center h-24 w-24 shrink-0">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-primary/10 border border-primary-border/40 transition-transform duration-150"
                style={{ transform: `scale(${orbScale + 0.12})` }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-2.5 rounded-full bg-primary/15 border border-primary-border/60 transition-transform duration-100"
                style={{ transform: `scale(${orbScale})` }}
              />
              <button
                type="button"
                data-ptt-hold-btn={inputMode === 'push_to_talk' ? 'true' : undefined}
                onClick={
                  inputMode === 'push_to_talk'
                    ? undefined
                    : phase === 'speaking'
                      ? handleInterrupt
                      : handleToggleMute
                }
                onPointerDown={
                  inputMode === 'push_to_talk'
                    ? (e) => {
                        e.preventDefault();
                        startPushToTalk();
                      }
                    : undefined
                }
                onPointerUp={inputMode === 'push_to_talk' ? () => stopPushToTalk() : undefined}
                onPointerCancel={
                  inputMode === 'push_to_talk' ? () => stopPushToTalk() : undefined
                }
                aria-label={
                  inputMode === 'push_to_talk'
                    ? 'اضغط مطولاً للتحدث وأفلت للإرسال'
                    : phase === 'speaking'
                      ? 'قاطع المعلم وتحدث الآن'
                      : isMuted
                        ? 'إلغاء كتم المايكروفون'
                        : 'كتم المايكروفون'
                }
                className={`relative z-10 h-16 w-16 rounded-full flex items-center justify-center shadow-lg transition-all cursor-pointer select-none ${
                  pushToTalkActive
                    ? 'bg-primary text-primary-foreground ring-4 ring-primary/35 scale-105'
                    : isMuted
                      ? 'bg-surface-muted text-ink-muted border-2 border-border-strong'
                      : phase === 'speaking'
                        ? 'bg-primary text-primary-foreground ring-4 ring-primary/25'
                        : phase === 'thinking'
                          ? 'bg-primary-tint text-primary border-2 border-primary'
                          : 'bg-primary text-primary-foreground'
                }`}
              >
                {pushToTalkActive ? (
                  <Mic className="h-7 w-7 animate-pulse" aria-hidden="true" />
                ) : isMuted ? (
                  <MicOff className="h-7 w-7" aria-hidden="true" />
                ) : phase === 'speaking' ? (
                  <Volume2 className="h-7 w-7 animate-pulse" aria-hidden="true" />
                ) : phase === 'thinking' || phase === 'connecting' ? (
                  <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
                ) : (
                  <Mic className="h-7 w-7" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="text-center sm:text-start space-y-1">
              <p className="text-sm font-extrabold text-ink">
                {phase === 'connecting'
                  ? 'جاري فتح قناة الصوت المباشرة...'
                  : replayingKey
                    ? 'إعادة تشغيل نطق المعلم (المايك متوقف مؤقتاً لمنع الصدى)'
                    : inputMode === 'push_to_talk'
                      ? pushToTalkActive
                        ? 'أتحدث الآن — أفلت للإرسال إلى المعلم'
                        : phase === 'speaking'
                          ? 'المعلم يتحدث — اضغط للتحدث لمقاطعته فوراً'
                          : phase === 'thinking'
                            ? 'المعلم يصوغ رده الطبيعي...'
                            : 'وضع الضغط للتحدث: اضغط مطولاً على الزر أو مفتاح Space'
                      : isMuted
                        ? 'المايكروفون مكتوم مؤقتاً'
                        : phase === 'speaking'
                          ? 'المعلم يتحدث — يمكنك مقاطعته في أي لحظة بالتحدث!'
                          : phase === 'thinking'
                            ? 'المعلم يصوغ رده الطبيعي...'
                            : 'أستمع لك الآن بحرية (Hands-Free)... تحدّث بالإنجليزية!'}
              </p>
              {noticeAr ? (
                <p className="text-xs font-semibold text-warning-hover">{noticeAr}</p>
              ) : (
                <p className="text-xs text-ink-muted">
                  {inputMode === 'push_to_talk'
                    ? 'اضغط للتحدث وأفلت لإرسال جملتك بدون أي تداخل مع صوت السماعة.'
                    : 'تحدث جملة قصيرة وانتظر لحظة للرد التلقائي بدون صدى أو تكرار.'}
                </p>
              )}
            </div>
          </div>

          {/* Level-Aware Quick Reply Starter Chips + Hesitation Reassurance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-primary-border bg-primary-tint/30 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px]">
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    {foundationalZero ? (
                      'التأسيس الهادئ: كلمات البداية'
                    ) : (
                      <>
                        إيقاع الطلاقة: <bdi dir="ltr">Answer → Add → Ask</bdi>
                      </>
                    )}
                  </span>
                </span>
              </div>
              <p className="text-xs text-ink leading-relaxed">
                {foundationalZero
                  ? 'اضغط على كلمة واحدة بسيطة لإرسالها أو اسمع نطق المعلم وكرّرها بهدوء.'
                  : '١. أجب باختصار ← ٢. أضف تفصيلة صغيرة ← ٣. اختم بسؤال بسيط للمعلم!'}
              </p>
              <div dir="ltr" className="flex flex-wrap gap-1.5 pt-0.5">
                {starterChips.map((stem) => (
                  <button
                    key={stem}
                    type="button"
                    onClick={() => void handleSendQuickTurn(stem)}
                    className="studio-btn py-1 px-2.5 text-[11px] font-latin bg-surface"
                  >
                    {stem}
                  </button>
                ))}
              </div>
            </div>

            <div
              role="status"
              className={`rounded-2xl border p-3.5 space-y-1.5 transition-colors ${
                hesitant
                  ? 'border-warning-border bg-warning-tint/45'
                  : 'border-border-hairline bg-surface-muted/40'
              }`}
            >
              <span className="text-xs font-extrabold text-ink block">
                {hesitant
                  ? 'لا تقلق من التردد يا حسام — خذ وقتك!'
                  : foundationalZero
                    ? 'تلميح البداية الهادئة:'
                    : 'تلميح التحدث الهادئ:'}
              </span>
              <p className="text-xs text-ink-muted leading-relaxed">
                {hesitant
                  ? foundationalZero
                    ? 'قل كلمة واحدة فقط مثل "Book" أو "Hello" وببطء تام — كل كلمة صحيحة هي خطوة كبيرة.'
                    : 'ابدأ بعبارة توقف طبيعية مثل "Let me think..." أو "Actually..." ثم قل جملة قصيرة من ٣–٥ كلمات.'
                  : foundationalZero
                    ? 'لا تحتاج لجمل طويلة الآن! استخدم زر "بطيء 0.75x" في أي رسالة لسماع مخارج الحروف بوضوح ثم كرّر كلمة واحدة.'
                    : 'إذا سمعت تصحيحاً بسيطاً (خطأ ← صحيح)، أعد نطق الجملة المصححة مرة واحدة بصوت مسموع أو استمع لها بسرعة 0.75x.'}
              </p>
            </div>
          </div>

          {/* Live Transcript Feed */}
          <div
            role="log"
            aria-live="polite"
            aria-label="النص المباشر للمكالمة الصوتية"
            className="rounded-2xl border border-border-hairline bg-canvas/60 p-4 space-y-3 min-h-[12rem]"
          >
            {turns.length === 0 && !partialUserText && !partialAiText ? (
              <p className="text-xs text-ink-muted text-center py-6">
                سيظهر هنا نص الحوار الفوري بالإنجليزية {showArabicTranscript ? 'والعربية' : ''} فور بدء التحدث...
              </p>
            ) : null}

            {turns.map((turn) => {
              const isUser = turn.role === 'user';
              const cleanEn = stripMarkdownFormatting(turn.textEn);
              const cleanAr = turn.textAr ? stripMarkdownFormatting(turn.textAr) : '';
              const normalKey = `${turn.id}-${normalReplayRate}`;
              const slowKey = `${turn.id}-0.75`;

              return (
                <div
                  key={turn.id}
                  className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm space-y-1.5 border ${
                      isUser
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-surface text-ink border-border-hairline'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] opacity-85">
                      <span className="font-bold">
                        {isUser ? state.settings.userName || 'حسام' : 'المعلم الشخصي AI'}
                      </span>
                      {turn.interrupted ? (
                        <span className="font-bold">[تمت المقاطعة]</span>
                      ) : turn.providerLabel ? (
                        <bdi dir="ltr">{turn.providerLabel}</bdi>
                      ) : null}
                    </div>

                    {cleanEn ? (
                      <p dir="ltr" className="font-latin font-semibold text-start break-words">
                        <bdi dir="ltr">{cleanEn}</bdi>
                      </p>
                    ) : null}

                    {showArabicTranscript && cleanAr ? (
                      <p
                        dir="rtl"
                        className={`text-xs pt-1.5 border-t text-start break-words leading-relaxed ${
                          isUser
                            ? 'border-primary-foreground/25 text-primary-foreground/95'
                            : 'border-border-hairline text-ink-muted'
                        }`}
                      >
                        {renderRtlTextWithLtrIslands(cleanAr)}
                      </p>
                    ) : null}

                    {!isUser && cleanEn ? (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleReplayTurn(turn, normalReplayRate)}
                          aria-pressed={replayingKey === normalKey}
                          className={`studio-btn py-1 px-2.5 text-[11px] min-h-[30px] ${
                            replayingKey === normalKey ? 'is-selected' : 'bg-surface-muted/60'
                          }`}
                        >
                          <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>استماع</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReplayTurn(turn, 0.75)}
                          aria-pressed={replayingKey === slowKey}
                          className={`studio-btn py-1 px-2.5 text-[11px] min-h-[30px] ${
                            replayingKey === slowKey ? 'is-selected' : 'bg-surface-muted/60'
                          }`}
                        >
                          <Turtle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            بطيء <bdi dir="ltr">0.75x</bdi>
                          </span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}

            {partialUserText ? (
              <div className="flex items-start">
                <div
                  dir="ltr"
                  className="rounded-xl border border-primary-border bg-primary-tint/30 px-3 py-2 text-xs font-latin text-ink text-start"
                >
                  <span className="font-bold text-primary me-1.5">Listening:</span>
                  <bdi dir="ltr">{stripMarkdownFormatting(partialUserText)}...</bdi>
                </div>
              </div>
            ) : null}

            {partialAiText ? (
              <div className="flex items-end justify-end">
                <div
                  dir="ltr"
                  className="rounded-xl border border-border-hairline bg-surface px-3 py-2 text-xs font-latin text-ink text-start"
                >
                  <bdi dir="ltr">{stripMarkdownFormatting(partialAiText)}...</bdi>
                </div>
              </div>
            ) : null}
            <div ref={scrollRef} />
          </div>

          {/* Socratic Automatic Check Feedback on Call End */}
          {socraticSummary ? (
            <div
              role="status"
              className={`rounded-2xl border p-4 space-y-2.5 ${
                socraticSummary.passed
                  ? 'border-success-border bg-success-tint/35'
                  : 'border-warning-border bg-warning-tint/35'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`h-5 w-5 ${
                      socraticSummary.passed ? 'text-success' : 'text-warning-hover'
                    }`}
                    aria-hidden="true"
                  />
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">
                    ملخص التقييم السقراطي للمكالمة ({socraticSummary.scorePct}%)
                  </h3>
                </div>
                <span
                  className={`studio-badge tabular-nums ${
                    socraticSummary.passed
                      ? 'bg-success text-white border-success'
                      : 'bg-warning text-white border-warning'
                  }`}
                >
                  {socraticSummary.passed ? 'اجتياز ناجح' : 'تحتاج جولة إضافية'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink leading-relaxed">
                {stripMarkdownFormatting(socraticSummary.feedbackAr)}
              </p>
              {socraticSummary.nextFollowUpEn ? (
                <p dir="ltr" className="text-xs font-latin font-bold text-primary">
                  Next Practice Prompt: {stripMarkdownFormatting(socraticSummary.nextFollowUpEn)}
                </p>
              ) : null}
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="studio-btn studio-btn-primary text-xs py-2 px-4"
                >
                  إغلاق نافذة المكالمة والمتابعة
                </button>
              </div>
            </div>
          ) : null}

          {/* Quiet-mode text turn fallback */}
          {!socraticSummary ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendQuickTurn();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                dir="ltr"
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                placeholder="Or type a quick English sentence to reply silently..."
                className="studio-input flex-1 text-xs sm:text-sm font-latin text-start min-h-[44px]"
              />
              <button
                type="submit"
                disabled={!quickInput.trim()}
                className="studio-btn studio-btn-primary min-h-[44px] px-4 text-xs shrink-0"
              >
                <Send className="h-4 w-4 rtl-flip" aria-hidden="true" />
                <span>أرسل</span>
              </button>
            </form>
          ) : null}
        </div>

        {/* Bottom Call Action Bar */}
        <footer className="p-4 sm:px-6 border-t border-border-hairline bg-surface-muted/45 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {inputMode === 'push_to_talk' ? (
              <button
                type="button"
                data-ptt-hold-btn="true"
                onPointerDown={(e) => {
                  e.preventDefault();
                  startPushToTalk();
                }}
                onPointerUp={() => stopPushToTalk()}
                onPointerCancel={() => stopPushToTalk()}
                aria-pressed={pushToTalkActive}
                className={`studio-btn min-h-[44px] px-5 text-xs sm:text-sm select-none ${
                  pushToTalkActive ? 'studio-btn-primary ring-2 ring-primary/30' : 'is-selected'
                }`}
              >
                <Mic className={`h-4 w-4 ${pushToTalkActive ? 'animate-pulse' : ''}`} aria-hidden="true" />
                <span>
                  {pushToTalkActive
                    ? 'أتحدث الآن — أفلت للإرسال'
                    : 'اضغط للتحدث — أفلت للإرسال'}
                </span>
                <bdi dir="ltr" className="text-[10px] opacity-80 ms-1">
                  [Space]
                </bdi>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleToggleMute}
                aria-pressed={isMuted}
                className={`studio-btn min-h-[44px] px-4 text-xs sm:text-sm ${
                  isMuted ? 'studio-btn-warning' : ''
                }`}
              >
                {isMuted ? (
                  <>
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                    <span>تشغيل المايك</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>كتم المايك</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleInterrupt}
              className="studio-btn min-h-[44px] px-4 text-xs sm:text-sm"
            >
              <Zap className="h-4 w-4 text-warning-hover" aria-hidden="true" />
              <span>قاطع وتكلم (Barge-In)</span>
            </button>
          </div>

          <button
            type="button"
            disabled={endingEvalBusy}
            onClick={() => void handleEndCall()}
            className="studio-btn studio-btn-danger min-h-[44px] px-5 text-xs sm:text-sm"
          >
            {endingEvalBusy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>جاري التقييم وحفظ الجلسة...</span>
              </>
            ) : (
              <>
                <PhoneOff className="h-4 w-4" aria-hidden="true" />
                <span>{socraticSummary ? 'إغلاق' : 'إنهاء المكالمة'}</span>
              </>
            )}
          </button>
        </footer>
      </div>
    </div>
  );
}

export default LiveVoiceCallModal;
