import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Languages,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  Zap,
} from 'lucide-react';
import type {
  AiChatMessage,
  AiTutorMode,
  AppState,
  AudioSettings,
  DailyMood,
  InteractiveLesson,
  StudyTask,
  VideoResource,
} from '@/types/coach';
import {
  TUTOR_AFFECTIVE_SKILLS,
  evaluateSocraticDiscussion,
  type SocraticDiscussionEvaluation,
} from '@/utils/aiTutor';
import {
  createLiveVoiceController,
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
  onAppendChatMessages?: (messages: AiChatMessage[]) => void;
  onUpdateAudioSettings?: (patch: Partial<AudioSettings>) => void;
  onSocraticComplete?: (evaluation: SocraticDiscussionEvaluation) => void;
  onClose: () => void;
}

const MOOD_LABEL_MAP: Record<DailyMood, { labelAr: string; badgeClass: string }> = {
  energized: {
    labelAr:'طاقة عالية',
    badgeClass: 'bg-success-tint text-success border-success-border',
  },
  steady: {
    labelAr:'تركيز متوازن',
    badgeClass: 'bg-primary-tint text-primary border-primary-border',
  },
  tired: {
    labelAr:'مزاج هادئ / مرهق',
    badgeClass: 'bg-warning-tint text-warning-hover border-warning-border',
  },
};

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

export function LiveVoiceCallModal({
  isOpen,
  state,
  lesson,
  lessonContext,
  mode = 'daily_chat',
  activeWorkbookSummary,
  roleplayScenarioTitleEn,
  onAppendChatMessages,
  onSocraticComplete,
  onClose,
}: LiveVoiceCallModalProps) {
  const [phase, setPhase] = useState<LiveVoicePhase>('connecting');
  const [track, setTrack] = useState<LiveVoiceTrack>('hybrid-vad');
  const [trackLabelAr, setTrackLabelAr] = useState<string>('جاري تهيئة الصوت الحي...');
  const [turns, setTurns] = useState<LiveTranscriptTurn[]>([]);
  const [partialUserText, setPartialUserText] = useState('');
  const [partialAiText, setPartialAiText] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [showArabicTranscript, setShowArabicTranscript] = useState(true);
  const [bargeInActive, setBargeInActive] = useState(false);
  const [hesitant, setHesitant] = useState(false);
  const [useLocalKokoro, setUseLocalKokoro] = useState(false);
  const [noticeAr, setNoticeAr] = useState<string | null>(null);
  const [quickInput, setQuickInput] = useState('');
  const [endingEvalBusy, setEndingEvalBusy] = useState(false);
  const [socraticSummary, setSocraticSummary] =
    useState<SocraticDiscussionEvaluation | null>(null);

  const controllerRef = useRef<LiveVoiceSessionController | null>(null);
  const bargeInTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const dailyMood: DailyMood =
    state.dailyMood ?? state.settings.dailyMood ?? 'steady';
  const moodMeta = MOOD_LABEL_MAP[dailyMood];
  const activeTrackMeta = TRACK_BADGE_META[track];
  const activeBadgeText =
    phase === 'connecting' ? trackLabelAr : activeTrackMeta.label;

  const fsrsDueWords = useMemo(
    () =>
      getDueFsrsCards(state.fsrsCards ?? [])
        .slice(0, 6)
        .map((c) => `${c.frontEn} (${c.backAr})`),
    [state.fsrsCards],
  );

  const activeSkills = useMemo(() => {
    const core = [
      TUTOR_AFFECTIVE_SKILLS[0],
      TUTOR_AFFECTIVE_SKILLS[1],
      TUTOR_AFFECTIVE_SKILLS[2],
      TUTOR_AFFECTIVE_SKILLS[4],
      TUTOR_AFFECTIVE_SKILLS[5],
    ];
    if (lesson) core.push(TUTOR_AFFECTIVE_SKILLS[3]);
    if (fsrsDueWords.length > 0) core.push(TUTOR_AFFECTIVE_SKILLS[6]);
    return core;
  }, [lesson, fsrsDueWords.length]);

  useEffect(() => {
    if (!isOpen) return;

    setPhase('connecting');
    setTurns([]);
    setPartialUserText('');
    setPartialAiText('');
    setMicLevel(0);
    setIsMuted(false);
    setBargeInActive(false);
    setHesitant(dailyMood === 'tired');
    setNoticeAr(null);
    setSocraticSummary(null);
    setEndingEvalBusy(false);

    const controller = createLiveVoiceController({
      state,
      mode,
      lesson,
      lessonContext,
      activeWorkbookSummary,
      dailyMood,
      fsrsDueWords,
      useLocalKokoro,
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
      void controller.stop();
      controllerRef.current = null;
    };
  }, [isOpen, useLocalKokoro, lesson?.id, mode, roleplayScenarioTitleEn]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [turns.length, partialUserText, partialAiText]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        void handleEndCall();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const handleToggleMute = () => {
    const nextMuted = controllerRef.current?.toggleMute() ?? !isMuted;
    setIsMuted(nextMuted);
  };

  const handleInterrupt = () => {
    controllerRef.current?.interruptPlayback();
    setBargeInActive(true);
    if (bargeInTimerRef.current) clearTimeout(bargeInTimerRef.current);
    bargeInTimerRef.current = setTimeout(() => setBargeInActive(false), 1800);
  };

  const handleSendQuickTurn = async (textOverride?: string) => {
    const text = (textOverride ?? quickInput).trim();
    if (!text) return;
    if (!textOverride) setQuickInput('');
    await controllerRef.current?.sendTextTurn(text);
  };

  const handleEndCall = async () => {
    if (endingEvalBusy) return;
    const finalTurns = (await controllerRef.current?.stop()) ?? turns;
    controllerRef.current = null;

    if (onAppendChatMessages && finalTurns.length > 0) {
      const mapped: AiChatMessage[] = finalTurns.map((t) => ({
        id: `call-${t.id}`,
        role: t.role,
        content: t.textAr ? `${t.textEn}\n${t.textAr}` : t.textEn,
        createdAt: t.timestamp,
        mode,
        lessonTagAr: lesson?.titleAr ?? lessonContext?.titleAr,
      }));
      onAppendChatMessages(mapped);
    }

    const studentTurns = finalTurns.filter((t) => t.role === 'user' && t.textEn.trim().length > 0);
    if (lesson && studentTurns.length > 0 && !socraticSummary) {
      setEndingEvalBusy(true);
      try {
        const evalRes = await evaluateSocraticDiscussion({
          lesson,
          dialogueTurns: finalTurns.map((t) => ({
            role: t.role === 'user' ? 'student' : 'tutor',
            text: t.textEn,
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
      <div className="studio-card w-full max-w-3xl rounded-3xl bg-surface border border-border-hairline shadow-[var(--shadow-modal)] overflow-hidden flex flex-col max-h-[92vh] animate-modal-pop">
        {/* Top Call Status Header */}
        <header className="p-4 sm:px-6 border-b border-border-hairline bg-surface-muted/45 flex flex-wrap items-center justify-between gap-3">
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
              <span className={`studio-badge text-xs ${moodMeta.badgeClass}`}>
                {moodMeta.labelAr}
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

        {/* Active Pedagogical Skills Ribbon */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-border-hairline bg-surface flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-ink-muted me-1">
            المهارات المفعّلة الآن:
          </span>
          {activeSkills.map((skill) => (
            <span
              key={skill.id}
              title={skill.directive}
              className="studio-badge bg-surface-muted text-ink border-border-hairline text-[10px]"
            >
              <ShieldCheck className="h-3 w-3 text-primary shrink-0" aria-hidden="true" />
              <bdi dir="ltr">{skill.titleEn}</bdi>
            </span>
          ))}
        </div>

        {/* Center Orb + Live Transcript + Coach Cues */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Concentric Reactive Voice Orb */}
          <div className="flex flex-col items-center justify-center py-3 space-y-3">
            <div className="relative flex items-center justify-center h-36 w-36">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-primary/10 border border-primary-border/40 transition-transform duration-150"
                style={{ transform: `scale(${orbScale + 0.14})` }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-3 rounded-full bg-primary/15 border border-primary-border/60 transition-transform duration-100"
                style={{ transform: `scale(${orbScale})` }}
              />
              <button
                type="button"
                onClick={phase === 'speaking' ? handleInterrupt : handleToggleMute}
                aria-label={
                  phase === 'speaking'
                    ? 'قاطع المعلم وتحدث الآن'
                    : isMuted
                      ? 'إلغاء كتم المايكروفون'
                      : 'كتم المايكروفون'
                }
                className={`relative z-10 h-20 w-20 rounded-full flex items-center justify-center shadow-lg transition-all cursor-pointer ${
                  isMuted
                    ? 'bg-surface-muted text-ink-muted border-2 border-border-strong'
                    : phase === 'speaking'
                      ? 'bg-primary text-primary-foreground ring-4 ring-primary/25'
                      : phase === 'thinking'
                        ? 'bg-primary-tint text-primary border-2 border-primary'
                        : 'bg-primary text-primary-foreground'
                }`}
              >
                {isMuted ? (
                  <MicOff className="h-8 w-8" aria-hidden="true" />
                ) : phase === 'speaking' ? (
                  <Volume2 className="h-8 w-8 animate-pulse" aria-hidden="true" />
                ) : phase === 'thinking' || phase === 'connecting' ? (
                  <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
                ) : (
                  <Mic className="h-8 w-8" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="text-center space-y-1">
              <p className="text-sm font-extrabold text-ink">
                {phase === 'connecting'
                  ? 'جاري فتح قناة الصوت المباشرة...'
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
              ) : null}
            </div>
          </div>

          {/* Hesitation Reassurance + Answer -> Add -> Ask Coach Chip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-primary-border bg-primary-tint/30 p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px]">
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    إيقاع الطلاقة: <bdi dir="ltr">Answer → Add → Ask</bdi>
                  </span>
                </span>
              </div>
              <p className="text-xs text-ink leading-relaxed">
                ١. أجب باختصار ← ٢. أضف تفصيلة صغيرة ← ٣. اختم بسؤال بسيط للمعلم!
              </p>
              <div dir="ltr" className="flex flex-wrap gap-1.5 pt-0.5">
                {[
                  "I'm doing well, thanks! How about you?",
                  'In my opinion, daily practice helps a lot.',
                  'Could you say that again a bit slower?',
                ].map((stem) => (
                  <button
                    key={stem}
                    type="button"
                    onClick={() => void handleSendQuickTurn(stem)}
                    className="studio-btn py-1 px-2 text-[11px] font-latin bg-surface"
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
                  ?'لا تقلق من التردد يا حسام — خذ وقتك!'
                  :'تلميح التحدث الهادئ:'}
              </span>
              <p className="text-xs text-ink-muted leading-relaxed">
                {hesitant
                  ? 'ابدأ بعبارة توقف طبيعية مثل "Let me think..." أو "Actually..." ثم قل جملة قصيرة من ٣–٥ كلمات.'
                  :'إذا سمعت تصحيحاً بسيطاً (خطأ ← صحيح)، أعد نطق الجملة المصححة مرة واحدة بصوت مسموع لتثبيتها في ذاكرتك.'}
              </p>
            </div>
          </div>

          {/* Live Transcript Feed */}
          <div
            role="log"
            aria-live="polite"
            aria-label="النص المباشر للمكالمة الصوتية"
            className="rounded-2xl border border-border-hairline bg-canvas/60 p-4 space-y-3 min-h-[11rem] max-h-[18rem] overflow-y-auto"
          >
            {turns.length === 0 && !partialUserText && !partialAiText ? (
              <p className="text-xs text-ink-muted text-center py-6">
                سيظهر هنا نص الحوار الفوري بالإنجليزية {showArabicTranscript ? 'والعربية' : ''} فور بدء التحدث...
              </p>
            ) : null}

            {turns.map((turn) => {
              const isUser = turn.role === 'user';
              return (
                <div
                  key={turn.id}
                  className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm space-y-1 border ${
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
                        <span className="font-bold">[تمت المقاطعة ]</span>
                      ) : turn.providerLabel ? (
                        <bdi dir="ltr">{turn.providerLabel}</bdi>
                      ) : null}
                    </div>
                    <p dir="ltr" className="font-latin font-semibold text-start">
                      {turn.textEn}
                    </p>
                    {showArabicTranscript && turn.textAr ? (
                      <p
                        className={`text-xs pt-1 border-t ${
                          isUser
                            ? 'border-primary-foreground/25 text-primary-foreground/95'
                            : 'border-border-hairline text-ink-muted'
                        }`}
                      >
                        {turn.textAr}
                      </p>
                    ) : null}
                  </div>
                </div>
              );
            })}

            {partialUserText ? (
              <div className="flex items-start">
                <div className="rounded-xl border border-primary-border bg-primary-tint/30 px-3 py-2 text-xs font-latin text-ink">
                  <span className="font-bold text-primary me-1.5">Listening:</span>
                  <bdi dir="ltr">{partialUserText}...</bdi>
                </div>
              </div>
            ) : null}

            {partialAiText ? (
              <div className="flex items-end justify-end">
                <div className="rounded-xl border border-border-hairline bg-surface px-3 py-2 text-xs font-latin text-ink">
                  <bdi dir="ltr">{partialAiText}...</bdi>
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
                  {socraticSummary.passed ?'اجتياز ناجح':'تحتاج جولة إضافية'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink leading-relaxed">
                {socraticSummary.feedbackAr}
              </p>
              {socraticSummary.nextFollowUpEn ? (
                <p dir="ltr" className="text-xs font-latin font-bold text-primary">
                  Next Practice Prompt: {socraticSummary.nextFollowUpEn}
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
