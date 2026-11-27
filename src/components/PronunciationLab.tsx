import { useEffect, useMemo, useRef, useState } from 'react';
import { BeginnerGuideBox } from '@/components/MotionPrimitives';
import {
  Bot,
  CheckCircle2,
  Ear,
  Headphones,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  AppState,
  AudioAccent,
  AudioSettings,
  AudioSpeed,
  DetailedPronunciationDiagnosis,
  WorkDomainId,
} from '@/types/coach';
import {
  ALPHABET_LETTERS,
  PHONETIC_DRILLS,
  getAllVocabCards,
} from '@/data/lessons';
import { WORK_DOMAINS_META } from '@/data/workEnglish';
import {
  diagnoseSpokenWithAi,
  type SpokenAiDiagnosisResult,
} from '@/utils/aiTutor';
import {
  NEURAL_FEMALE_VOICES,
  createMicAudioMonitor,
  diagnosePronunciationIssues,
  getFemaleEnglishVoices,
  getSelectedVoiceLabelAr,
  getSpeechRecognitionCtor,
  isSpeechSynthesisSupported,
  normalizeSpeechWords,
  playFeedbackTone,
  playRecordedAudioUrl,
  resolveNeuralFemaleVoice,
  speakEnglish,
  type MicAudioMonitor,
} from '@/utils/audio';

export interface PronunciationLabProps {
  state?: AppState;
  audio: AudioSettings;
  masteredVocabIds: string[];
  pronunciationScores: Record<string, number>;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
  onToggleVocabMastered: (vocabId: string) => void;
  onRecordPronunciationScore: (drillId: string, scorePct: number) => void;
}

type LabSubTab = 'phonetics' | 'flashcards' | 'dictation';
type AlphabetFilter = 'all' | 'vowels' | 'consonants';

const DICTATION_ITEMS = [
  {
    id: 'dict-1',
    sentenceEn: 'I practice English for twenty minutes every morning.',
    hintAr: 'مضارع بسيط عن ممارسة الإنجليزية عشرين دقيقة كل صباح.',
  },
  {
    id: 'dict-2',
    sentenceEn: 'Could you please repeat that a little slower?',
    hintAr: 'سؤال مهذب لطلب الإعادة بسرعة أبطأ.',
  },
  {
    id: 'dict-3',
    sentenceEn: 'Yesterday I went to the bookstore and met my friend.',
    hintAr: 'جملة في الماضي البسيط تبدأ بـ Yesterday.',
  },
  {
    id: 'dict-4',
    sentenceEn: 'I have improved my pronunciation a lot this week.',
    hintAr: 'المضارع التام (have improved) للتعبير عن التطور هذا الأسبوع.',
  },
  {
    id: 'dict-5',
    sentenceEn: 'What are you going to do this weekend?',
    hintAr: 'سؤال عن خطط نهاية الأسبوع باستخدام going to.',
  },
  {
    id: 'dict-6',
    sentenceEn: 'Max drawdown dropped by two point five percent this week.',
    hintAr: 'جملة تقارير عمل عن انخفاض التراجع بنسبة ٢٫٥٪ (اكتب الرقم كلمات أو 2.5%).',
  },
  {
    id: 'dict-7',
    sentenceEn: 'I risk one percent per trade with a one to three reward ratio.',
    hintAr: 'عبارة تداول أساسية عن مخاطرة ١٪ ونسبة العائد ١ إلى ٣.',
  },
  {
    id: 'dict-8',
    sentenceEn: 'Keep prompts short to reduce latency and avoid hallucinations.',
    hintAr: 'عبارة AI عملية عن تقصير الأوامر لتقليل زمن الاستجابة والهلوسة.',
  },
  {
    id: 'dict-9',
    sentenceEn: 'Server uptime reached ninety nine point nine percent behind Cloudflare.',
    hintAr: 'جملة سيرفرات عن نسبة تشغيل الخادم 99.9% خلف Cloudflare.',
  },
];

export function PronunciationLab({
  state,
  audio,
  masteredVocabIds,
  pronunciationScores,
  onUpdateAudioSettings,
  onToggleVocabMastered,
  onRecordPronunciationScore,
}: PronunciationLabProps) {
  const [subTab, setSubTab] = useState<LabSubTab>('phonetics');
  const [alphabetFilter, setAlphabetFilter] = useState<AlphabetFilter>('all');
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const [femaleVoices, setFemaleVoices] = useState<SpeechSynthesisVoice[]>(() =>
    getFemaleEnglishVoices(audio.accent),
  );

  const [customPhrase, setCustomPhrase] = useState(
    'I park my car and think about three important things.',
  );
  const [customSimulatedSpoken, setCustomSimulatedSpoken] = useState(
    'I bark my car and sink about tree important sings',
  );
  const [showDiagnosisDemoBox, setShowDiagnosisDemoBox] = useState(false);
  const [customMicResult, setCustomMicResult] =
    useState<DetailedPronunciationDiagnosis | null>(() =>
      diagnosePronunciationIssues(
        'I park my car and think about three important things.',
        'I bark my car and sink about tree important sings',
        78,
      ),
    );
  const [listeningId, setListeningId] = useState<string | null>(null);
  const [micLevelPct, setMicLevelPct] = useState(0);
  const [micPeakPct, setMicPeakPct] = useState(0);
  const [recordedUrls, setRecordedUrls] = useState<
    Record<string, { audioUrl: string | null; audioDetected: boolean; peakLevelPct: number }>
  >({});
  const [playingRecordedId, setPlayingRecordedId] = useState<string | null>(null);
  const [drillResults, setDrillResults] = useState<
    Record<string, DetailedPronunciationDiagnosis>
  >({});
  const [aiDeepDiag, setAiDeepDiag] = useState<
    Record<string, { loading: boolean; result?: SpokenAiDiagnosisResult }>
  >({});
  const [micNoticeAr, setMicNoticeAr] = useState<string | null>(null);

  const [vocabFilter, setVocabFilter] = useState<'all' | 'review' | 'mastered'>(
    'all',
  );
  const [domainFilter, setDomainFilter] = useState<'all' | 'general' | WorkDomainId>(
    'all',
  );
  const [dictIndex, setDictIndex] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictFeedback, setDictFeedback] = useState<boolean | null>(null);

  const micMonitorRef = useRef<MicAudioMonitor | null>(null);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);
  const recordedAudioRef = useRef<HTMLAudioElement | null>(null);
  const micPeakRef = useRef(0);

  const voicePreference = audio.voicePreference ?? 'female';

  // Cleanup mic monitor and audio playback on unmount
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

  // Refresh installed female voices when browser loads speech voices asynchronously
  useEffect(() => {
    const syncVoices = () => {
      setFemaleVoices(getFemaleEnglishVoices(audio.accent));
    };
    syncVoices();
    if (!isSpeechSynthesisSupported()) return;
    const synth = window.speechSynthesis;
    synth.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, [audio.accent]);

  const allVocab = useMemo(() => getAllVocabCards({ includeWork: true }), []);
  const masteredSet = useMemo(() => new Set(masteredVocabIds), [masteredVocabIds]);

  const filteredVocab = useMemo(() => {
    const byDomain =
      domainFilter === 'all'
        ? allVocab
        : domainFilter === 'general'
          ? allVocab.filter((v) => !v.domain || v.domain === 'general')
          : allVocab.filter((v) => v.domain === domainFilter);

    if (vocabFilter === 'mastered') {
      return byDomain.filter((v) => masteredSet.has(v.id));
    }
    if (vocabFilter === 'review') {
      return byDomain.filter((v) => !masteredSet.has(v.id));
    }
    return byDomain;
  }, [allVocab, masteredSet, vocabFilter, domainFilter]);

  const filteredAlphabet = useMemo(() => {
    if (alphabetFilter === 'vowels') {
      return ALPHABET_LETTERS.filter((item) => item.isVowel);
    }
    if (alphabetFilter === 'consonants') {
      return ALPHABET_LETTERS.filter((item) => !item.isVowel);
    }
    return ALPHABET_LETTERS;
  }, [alphabetFilter]);

  const speakWithFemaleVoice = (text: string, customRate?: number) => {
    speakEnglish(text, {
      accent: audio.accent,
      rate: customRate ?? audio.rate,
      voicePreference,
      preferredVoiceName: audio.preferredVoiceName,
      preferredNeuralVoiceId: audio.preferredNeuralVoiceId,
    });
  };

  const handleToggleRecordedPlayback = (targetId: string, audioUrl: string | null) => {
    if (!audioUrl) return;
    if (playingRecordedId === targetId) {
      recordedAudioRef.current?.pause();
      setPlayingRecordedId(null);
      return;
    }
    recordedAudioRef.current?.pause();
    const player = playRecordedAudioUrl(audioUrl, {
      onStart: () => setPlayingRecordedId(targetId),
      onEnd: () => setPlayingRecordedId((prev) => (prev === targetId ? null : prev)),
      onError: () => {
        setPlayingRecordedId(null);
        setMicNoticeAr('تعذر تشغيل التسجيل الصوتي في المتصفح الحالي.');
      },
    });
    recordedAudioRef.current = player;
  };

  const handleRunAiDiagnosis = async (
    targetId: string,
    targetEn: string,
    diag: DetailedPronunciationDiagnosis,
    lessonContextAr?: string,
  ) => {
    setAiDeepDiag((prev) => ({ ...prev, [targetId]: { loading: true } }));
    try {
      const result = await diagnoseSpokenWithAi({
        targetEn,
        spokenEn: diag.spokenNormalized || targetEn,
        peakLevelPct: diag.peakLevelPct,
        state,
        lessonContextAr,
      });
      setAiDeepDiag((prev) => ({
        ...prev,
        [targetId]: { loading: false, result },
      }));
    } catch {
      setAiDeepDiag((prev) => ({ ...prev, [targetId]: { loading: false } }));
    }
  };

  const startMicEvaluation = async (
    targetId: string,
    targetEn: string,
    onDone: (res: DetailedPronunciationDiagnosis) => void,
  ) => {
    if (listeningId === targetId) {
      try {
        speechRecRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      if (!speechRecRef.current && micMonitorRef.current) {
        const mon = await micMonitorRef.current.stop();
        const diag = diagnosePronunciationIssues(
          targetEn,
          '',
          Math.max(mon.peakLevelPct, micPeakRef.current),
        );
        setRecordedUrls((prev) => ({
          ...prev,
          [targetId]: {
            audioUrl: mon.audioUrl,
            audioDetected: mon.audioDetected,
            peakLevelPct: mon.peakLevelPct,
          },
        }));
        onDone(diag);
        setListeningId(null);
      }
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!micMonitorRef.current) {
      micMonitorRef.current = createMicAudioMonitor();
    }
    if (!Ctor && !micMonitorRef.current.isSupported) {
      setMicNoticeAr('الميكروفون غير مدعوم في هذا المتصفح — يمكنك تجربة المحلل التفاعلي بالأسفل أو استخدام Chrome/Edge.');
      return;
    }

    setMicNoticeAr(null);
    setMicLevelPct(0);
    setMicPeakPct(0);
    micPeakRef.current = 0;
    setAiDeepDiag((prev) => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
    setListeningId(targetId);

    const monitorStart = await micMonitorRef.current.start({
      onLevel: (lvl, peak) => {
        micPeakRef.current = peak;
        setMicLevelPct(lvl);
        setMicPeakPct(peak);
      },
    });

    if (!Ctor) {
      if (!monitorStart.started) {
        setListeningId(null);
        setMicNoticeAr(
          monitorStart.reasonAr ?? 'التعرف التلقائي على الكلام متاح في Chrome و Edge.',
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
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        const mon = micMonitorRef.current
          ? await micMonitorRef.current.stop()
          : null;
        const peak = Math.max(mon?.peakLevelPct ?? 0, micPeakRef.current);
        const evaluated = diagnosePronunciationIssues(targetEn, transcript, peak);
        setRecordedUrls((prev) => ({
          ...prev,
          [targetId]: {
            audioUrl: mon?.audioUrl ?? null,
            audioDetected: Boolean(mon?.audioDetected || evaluated.audioDetected),
            peakLevelPct: peak,
          },
        }));
        onDone(evaluated);
        onRecordPronunciationScore(targetId, evaluated.accuracyPct);
        playFeedbackTone(
          evaluated.accuracyPct >= 75 ? 'success' : 'step',
          audio.soundEffects,
        );
        speechRecRef.current = null;
        setListeningId(null);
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
          setRecordedUrls((prev) => ({
            ...prev,
            [targetId]: {
              audioUrl: mon.audioUrl,
              audioDetected: mon.audioDetected,
              peakLevelPct: mon.peakLevelPct,
            },
          }));
          onDone(fallbackDiag);
        } else {
          setMicNoticeAr('تعذر تسجيل الصوت — تأكد من منح المتصفح إذن الميكروفون.');
        }
        speechRecRef.current = null;
        setListeningId(null);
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
            setRecordedUrls((prev) => ({
              ...prev,
              [targetId]: {
                audioUrl: mon.audioUrl,
                audioDetected: mon.audioDetected,
                peakLevelPct: mon.peakLevelPct,
              },
            }));
            onDone(fallbackDiag);
          }
        }
        speechRecRef.current = null;
        setListeningId(null);
      };

      rec.start();
    } catch {
      await micMonitorRef.current.stop();
      speechRecRef.current = null;
      setListeningId(null);
      setMicNoticeAr('تعذر بدء المايكروفون.');
    }
  };

  const currentDictation = DICTATION_ITEMS[dictIndex];
  const activeNeuralVoice = resolveNeuralFemaleVoice(
    audio.accent,
    audio.preferredNeuralVoiceId,
  );
  const selectedVoiceLabelAr = getSelectedVoiceLabelAr(
    audio.accent,
    audio.preferredVoiceName,
    audio.preferredNeuralVoiceId,
  );

  const handleCheckDictation = () => {
    const target = normalizeSpeechWords(currentDictation.sentenceEn).join(' ');
    const typed = normalizeSpeechWords(dictInput).join(' ');
    const ok = Boolean(typed) && target === typed;
    setDictFeedback(ok);
    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
  };

  return (
    <div className="space-y-6">
      {/* Studio Control Header + Female Voice Selector */}
      <section className="studio-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مختبر الأصوات والنطق العملي</span>
              </span>
              <span className="studio-badge bg-success-tint text-success border-success-border">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>صوت استوديو بشري نسائي (تم استبعاد الأصوات الرجالية)</span>
              </span>
              <span className="studio-badge bg-surface-muted text-ink border-border-hairline tabular-nums">
                بطاقات متقنة:{' '}
                <bdi dir="ltr">
                  {masteredVocabIds.length} / {allVocab.length}
                </bdi>
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-ink">
              الحروف من الصفر والأصوات بصوت المعلمة الطبيعي (US & UK Neural Studio)
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              ابدأ بحروف <bdi dir="ltr">A–Z</bdi> المتحركة والساكنة، واختر صوت المعلمة البشري المريح من الخيارات بالأسفل لتدريب نطقك بالمايك.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['en-US', 'en-GB'] as AudioAccent[]).map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => {
                  const defaultVoice = resolveNeuralFemaleVoice(acc);
                  onUpdateAudioSettings({
                    accent: acc,
                    voicePreference: 'female',
                    preferredVoiceName: undefined,
                    preferredNeuralVoiceId: defaultVoice.id,
                  });
                }}
                aria-pressed={audio.accent === acc}
                className={`studio-btn py-1.5 px-3 text-xs ${
                  audio.accent === acc ? 'is-selected' : ''
                }`}
              >
                {acc === 'en-US' ? 'أمريكي أنثى 🇺🇸' : 'بريطاني أنثى 🇬🇧'}
              </button>
            ))}
            {([0.7, 0.95, 1.15] as AudioSpeed[]).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onUpdateAudioSettings({ rate: spd })}
                aria-pressed={audio.rate === spd}
                className={`studio-btn py-1.5 px-2.5 text-xs tabular-nums ${
                  audio.rate === spd ? 'is-selected' : ''
                }`}
              >
                <bdi dir="ltr">{spd}x</bdi>
              </button>
            ))}
          </div>
        </div>

        <BeginnerGuideBox
          titleAr="كيف تتدرّب هنا لتحسين نطقك في ٣ خطوات واضحة؟"
          subtitleAr="استمع ← سجّل بصوتك ← اقرأ التشخيص العربي الدقيق"
          stepsAr={[
            {
              titleAr: '١. اختر صوت المعلمة واستمع',
              descAr:
                'اختر صوتاً مثل Ava أو Sonia، ثم استمع للعبارة بسرعة عادية أو بطيئة 0.7x.',
            },
            {
              titleAr: '٢. اضغط المايك وسجّل صوتك',
              descAr:
                'راقب شريط الإشارة الأخضر للتأكد من التقاط المايك لصوتك، ثم اسمع تسجيلك وقارنه بالمعلمة.',
            },
            {
              titleAr: '٣. اقرأ تشخيص الخطأ بالعربي',
              descAr:
                'يحدد لك النظام أين أخطأت حرفياً (/p/ vs /b/، /v/ vs /f/، أو th) ويعطيك الطريقة الصحيحة.',
            },
          ]}
        />

        {/* Natural Neural Female Voice Studio Picker + Browser Fallback */}
        <div className="rounded-2xl border border-primary-border bg-primary-tint/25 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-extrabold text-ink">
                🎙️ صوت المعلمة البشري الطبيعي (Neural Studio — أنثى دافئة ومريحة للأذن):
              </p>
              <p className="text-xs text-ink-muted">
                الصوت النشط الآن:{' '}
                <strong className="text-primary">{selectedVoiceLabelAr}</strong> —{' '}
                {activeNeuralVoice.descriptionAr}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                speakWithFemaleVoice(
                  'Hello Hossam! Welcome to your natural English pronunciation studio.',
                )
              }
              className="studio-btn studio-btn-primary py-2 px-3.5 text-xs shrink-0"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>اسمع المعلمة 👩</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {NEURAL_FEMALE_VOICES.map((voice) => {
              const selected = activeNeuralVoice.id === voice.id;
              return (
                <button
                  key={voice.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onUpdateAudioSettings({
                      voicePreference: 'female',
                      accent: voice.accent,
                      preferredNeuralVoiceId: voice.id,
                    })
                  }
                  className={`studio-card studio-card-interactive p-2.5 text-start space-y-1 ${
                    selected ? 'is-selected' : 'bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold text-ink">
                      <bdi dir="ltr">{voice.shortName}</bdi>
                    </span>
                    <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[9px] py-0 px-1.5">
                      {voice.badgeAr}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-muted line-clamp-2 leading-snug">
                    {voice.labelAr}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-primary-border/40">
            <label
              htmlFor="female-voice-select"
              className="text-[11px] font-bold text-ink-muted"
            >
              الصوت البديل عند عدم توفر الإنترنت (أصوات المتصفح الأنثوية فقط):
            </label>
            <select
              id="female-voice-select"
              value={audio.preferredVoiceName ?? ''}
              onChange={(e) =>
                onUpdateAudioSettings({
                  voicePreference: 'female',
                  preferredVoiceName: e.target.value || undefined,
                })
              }
              className="studio-input sm:w-80 text-xs py-1.5"
            >
              <option value="">
                تلقائي (أفضل صوت متصفح{' '}
                {audio.accent === 'en-GB' ? 'بريطاني' : 'أمريكي'})
              </option>
              {femaleVoices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Custom English Speaker + Verified Mic Checker & Phonetic Diagnosis */}
        <div className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-ink">
              🎧 جرّب نطق وفحص أي كلمة أو جملة إنجليزية الآن:
            </p>
            <button
              type="button"
              onClick={() => setShowDiagnosisDemoBox((prev) => !prev)}
              className="studio-btn py-1 px-2.5 text-[11px]"
            >
              <span>
                {showDiagnosisDemoBox
                  ? 'إخفاء تجربة التشخيص الكتابي'
                  : 'جرّب تشخيص النطق بدون مايك'}
              </span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              dir="ltr"
              value={customPhrase}
              onChange={(e) => {
                setCustomPhrase(e.target.value);
                setCustomMicResult(null);
              }}
              placeholder="Type any English word or sentence..."
              className="studio-input flex-1 text-start font-latin"
            />
            <button
              type="button"
              onClick={() => speakWithFemaleVoice(customPhrase, 0.7)}
              className="studio-btn py-2 px-3 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بطيء 0.7x</span>
            </button>
            <button
              type="button"
              onClick={() => speakWithFemaleVoice(customPhrase)}
              className="studio-btn studio-btn-primary py-2 px-3.5 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>اسمع المعلمة 👩</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void startMicEvaluation('custom-lab', customPhrase, setCustomMicResult)
              }
              className={`studio-btn py-2 px-3.5 text-xs ${
                listeningId === 'custom-lab'
                  ? 'bg-danger text-white border-danger'
                  : ''
              }`}
            >
              {listeningId === 'custom-lab' ? (
                <>
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إيقاف التسجيل...</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>اختبر نطقي</span>
                </>
              )}
            </button>
          </div>

          {listeningId === 'custom-lab' ? (
            <div
              role="status"
              className="rounded-xl border border-primary-border bg-primary-tint/35 p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-primary flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-danger animate-pulse" aria-hidden="true" />
                  <span>مستشعر الصوت يستمع لك...</span>
                </span>
                <span
                  className={`studio-badge text-[11px] tabular-nums ${
                    micPeakPct >= 4
                      ? 'bg-success-tint text-success border-success-border'
                      : 'bg-surface text-ink-muted border-border-hairline'
                  }`}
                >
                  {micPeakPct >= 4 ? '✓ تم التقاط صوتك بنجاح' : 'تحدث الآن بوضوح...'}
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

          {showDiagnosisDemoBox ? (
            <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink">
                  محاكاة / اختبار تشخيص المخارج كلمة بكلمة:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const t = 'I park my car and pay the price.';
                      const s = 'I bark my car and bay the brice';
                      setCustomPhrase(t);
                      setCustomSimulatedSpoken(s);
                      setCustomMicResult(diagnosePronunciationIssues(t, s, 76));
                    }}
                    className="studio-btn py-1 px-2 text-[11px]"
                  >
                    مثال: P ↔ B
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const t = 'I think three things are very good.';
                      const s = 'I sink tree sings are fery good';
                      setCustomPhrase(t);
                      setCustomSimulatedSpoken(s);
                      setCustomMicResult(diagnosePronunciationIssues(t, s, 76));
                    }}
                    className="studio-btn py-1 px-2 text-[11px]"
                  >
                    مثال: TH / V ↔ F
                  </button>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={customSimulatedSpoken}
                  onChange={(e) => setCustomSimulatedSpoken(e.target.value)}
                  placeholder="Type what you pronounced to test word diagnosis..."
                  className="studio-input flex-1 text-xs font-latin text-start"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCustomMicResult(
                      diagnosePronunciationIssues(
                        customPhrase,
                        customSimulatedSpoken,
                        75,
                      ),
                    )
                  }
                  className="studio-btn studio-btn-primary py-1.5 px-3 text-xs shrink-0"
                >
                  حلّل النطق كلمة بكلمة
                </button>
              </div>
            </div>
          ) : null}

          {customMicResult ? (
            <div className="rounded-xl border border-primary-border bg-surface p-3.5 text-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`studio-badge tabular-nums ${
                      customMicResult.accuracyPct >= 75
                        ? 'bg-success-tint text-success border-success-border'
                        : 'bg-warning-tint text-warning-hover border-warning-border'
                    }`}
                  >
                    نسبة المطابقة: <bdi dir="ltr">{customMicResult.accuracyPct}%</bdi>
                  </span>
                  {customMicResult.audioDetected ? (
                    <span className="studio-badge bg-success-tint text-success border-success-border">
                      ✓ تم التقاط صوتك بنجاح
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakWithFemaleVoice(customPhrase)}
                    className="studio-btn py-1 px-2.5 text-[11px]"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>اسمع المعلمة 👩</span>
                  </button>
                  {recordedUrls['custom-lab']?.audioUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleRecordedPlayback(
                          'custom-lab',
                          recordedUrls['custom-lab'].audioUrl,
                        )
                      }
                      className={`studio-btn py-1 px-2.5 text-[11px] ${
                        playingRecordedId === 'custom-lab' ? 'is-selected' : ''
                      }`}
                    >
                      <Headphones className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>
                        {playingRecordedId === 'custom-lab'
                          ? 'إيقاف تسجيلك'
                          : 'اسمع تسجيلك 🎧'}
                      </span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={Boolean(aiDeepDiag['custom-lab']?.loading)}
                    onClick={() =>
                      void handleRunAiDiagnosis(
                        'custom-lab',
                        customPhrase,
                        customMicResult,
                        'مختبر الأصوات',
                      )
                    }
                    className="studio-btn py-1 px-2.5 text-[11px]"
                  >
                    {aiDeepDiag['custom-lab']?.loading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Bot className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    )}
                    <span>تحليل أدق من المعلم الذكي AI</span>
                  </button>
                </div>
              </div>

              <p className="font-bold text-ink">{customMicResult.feedbackAr}</p>

              {/* Word-by-word breakdown pills */}
              {customMicResult.wordBreakdown.length > 0 ? (
                <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                  {customMicResult.wordBreakdown.map((wb, wIdx) => (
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

              {customMicResult.issuesSummaryAr.length > 0 ? (
                <ul className="space-y-1 text-xs text-ink-muted pt-1 border-t border-border-hairline">
                  {customMicResult.issuesSummaryAr.map((issue, idx) => (
                    <li key={idx}>• {issue}</li>
                  ))}
                </ul>
              ) : null}

              {aiDeepDiag['custom-lab']?.result ? (
                <div className="rounded-lg border border-primary-border bg-primary-tint/25 p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-primary">
                    <span>تحليل المعلم الذكي للنطق:</span>
                    <bdi dir="ltr">{aiDeepDiag['custom-lab'].result.model}</bdi>
                  </div>
                  <p className="text-xs text-ink whitespace-pre-line leading-relaxed">
                    {aiDeepDiag['custom-lab'].result.aiCoachFeedbackAr}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
          {micNoticeAr ? (
            <p className="text-xs text-warning-hover font-semibold">{micNoticeAr}</p>
          ) : null}
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              {
                id: 'phonetics' as LabSubTab,
                label: `الحروف من الصفر والثنائيات (${PHONETIC_DRILLS.length})`,
              },
              {
                id: 'flashcards' as LabSubTab,
                label: `بطاقات المفردات الصوتية (${allVocab.length})`,
              },
              {
                id: 'dictation' as LabSubTab,
                label: `الإملاء السمعي (${DICTATION_ITEMS.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={subTab === tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`studio-btn py-2 px-4 text-xs sm:text-sm ${
                subTab === tab.id ? 'is-selected' : ''
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Tab 1: A0 Alphabet Quick Board + Phonetic Contrasts */}
      {subTab === 'phonetics' ? (
        <div className="space-y-6">
          {/* A0 Alphabet Sounds Quick Board */}
          <section
            aria-label="لوحة الحروف الإنجليزية A–Z"
            className="studio-card p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>
                    لوحة الحروف الإنجليزية من الصفر (<bdi dir="ltr">A0 Alphabet</bdi>)
                  </span>
                </h3>
                <p className="text-xs text-ink-muted">
                  اضغط على أي حرف لسماع اسمه ومثال كلمة بصوت المعلمة الواضح (تم تمييز الحروف المتحركة{' '}
                  <bdi dir="ltr">A, E, I, O, U</bdi>).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all' as const, label: 'الكل (26)' },
                    { id: 'vowels' as const, label: 'متحركة (5)' },
                    { id: 'consonants' as const, label: 'ساكنة (21)' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={alphabetFilter === f.id}
                    onClick={() => setAlphabetFilter(f.id)}
                    className={`studio-btn py-1 px-2.5 text-xs ${
                      alphabetFilter === f.id ? 'is-selected' : ''
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2.5">
              {filteredAlphabet.map((item) => {
                const isActive = activeLetter === item.letter;
                return (
                  <button
                    key={item.letter}
                    type="button"
                    onClick={() => {
                      setActiveLetter(item.letter);
                      speakWithFemaleVoice(`${item.letter}. ${item.sampleWordEn}`);
                    }}
                    className={`studio-card-interactive p-3 text-start space-y-1 ${
                      isActive
                        ? 'is-selected'
                        : item.isVowel
                          ? 'border-warning-border bg-warning-tint/30'
                          : 'bg-surface-muted/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        dir="ltr"
                        className="text-lg font-extrabold text-ink font-latin"
                      >
                        {item.letter}
                        {item.letter.toLowerCase()}
                      </span>
                      <span
                        className={`studio-badge text-[10px] py-0 px-1.5 ${
                          item.isVowel
                            ? 'bg-warning text-white border-warning'
                            : 'bg-surface text-ink-muted border-border-hairline'
                        }`}
                      >
                        {item.isVowel ? 'متحرك' : 'ساكن'}
                      </span>
                    </div>
                    <p className="text-[11px] font-bold text-primary">
                      {item.phoneticAr}
                    </p>
                    <p className="text-[11px] text-ink-muted truncate">
                      <bdi dir="ltr" className="font-latin font-semibold text-ink">
                        {item.sampleWordEn}
                      </bdi>{' '}
                      · {item.sampleMeaningAr}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Phonetic Contrasts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {PHONETIC_DRILLS.map((drill) => {
              const bestScore = pronunciationScores[drill.id];
              const latestEval = drillResults[drill.id];
              const isListening = listeningId === drill.id;

              return (
                <article key={drill.id} className="studio-card p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border font-latin text-xs">
                        <bdi dir="ltr">{drill.contrastEn}</bdi>
                      </span>
                      <h3 className="text-base font-extrabold text-ink mt-1.5">
                        {drill.titleAr}
                      </h3>
                    </div>
                    {bestScore !== undefined ? (
                      <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums">
                        أفضل نطق: <bdi dir="ltr">{bestScore}%</bdi>
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {drill.tipAr}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[drill.pairA, drill.pairB].map((pair, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p
                            dir="ltr"
                            className="text-sm font-bold text-ink font-latin"
                          >
                            {pair.text}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              speakWithFemaleVoice(
                                pair.text.replace(/\//g, ', '),
                                0.7,
                              )
                            }
                            aria-label={`اسمع ${pair.text}`}
                            className="studio-btn py-1 px-2 text-xs shrink-0"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-primary font-semibold">
                          {pair.phoneticAr}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {pair.meaningAr}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-2">
                    <p dir="ltr" className="text-sm font-bold text-ink font-latin">
                      {drill.practiceSentenceEn}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {drill.practiceSentenceAr}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          speakWithFemaleVoice(drill.practiceSentenceEn, 0.7)
                        }
                        className="studio-btn py-1 px-2.5 text-xs"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>بطيء 0.7x</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => speakWithFemaleVoice(drill.practiceSentenceEn)}
                        className="studio-btn py-1 px-2.5 text-xs"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>اسمع المعلمة 👩</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void startMicEvaluation(
                            drill.id,
                            drill.practiceSentenceEn,
                            (res) =>
                              setDrillResults((prev) => ({
                                ...prev,
                                [drill.id]: res,
                              })),
                          )
                        }
                        className={`studio-btn py-1 px-3 text-xs ${
                          isListening
                            ? 'bg-danger text-white border-danger'
                            : 'studio-btn-primary'
                        }`}
                      >
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isListening ? 'إيقاف التسجيل...' : 'فحص بالمايك'}</span>
                      </button>
                    </div>

                    {isListening ? (
                      <div
                        role="status"
                        className="rounded-lg border border-primary-border bg-primary-tint/30 p-2.5 space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-primary">
                            مستشعر الصوت يستمع لك...
                          </span>
                          <span
                            className={`studio-badge text-[10px] ${
                              micPeakPct >= 4
                                ? 'bg-success-tint text-success border-success-border'
                                : 'bg-surface text-ink-muted border-border-hairline'
                            }`}
                          >
                            {micPeakPct >= 4 ? '✓ تم التقاط صوتك بنجاح' : 'تحدث الآن...'}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-surface-subtle overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-100 ${
                              micPeakPct >= 4 ? 'bg-success' : 'bg-primary'
                            }`}
                            style={{ width: `${Math.max(8, micLevelPct)}%` }}
                          />
                        </div>
                      </div>
                    ) : null}

                    {latestEval ? (
                      <div className="rounded-lg border border-primary-border bg-surface-muted/40 p-2.5 text-xs space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-primary tabular-nums">
                            <bdi dir="ltr">{latestEval.accuracyPct}%</bdi> —{' '}
                            {latestEval.feedbackAr}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {recordedUrls[drill.id]?.audioUrl ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleRecordedPlayback(
                                    drill.id,
                                    recordedUrls[drill.id].audioUrl,
                                  )
                                }
                                className={`studio-btn py-0.5 px-2 text-[11px] ${
                                  playingRecordedId === drill.id ? 'is-selected' : ''
                                }`}
                              >
                                <Headphones className="h-3 w-3 text-primary" aria-hidden="true" />
                                <span>
                                  {playingRecordedId === drill.id
                                    ? 'إيقاف'
                                    : 'اسمع تسجيلك 🎧'}
                                </span>
                              </button>
                            ) : null}
                            <button
                              type="button"
                              disabled={Boolean(aiDeepDiag[drill.id]?.loading)}
                              onClick={() =>
                                void handleRunAiDiagnosis(
                                  drill.id,
                                  drill.practiceSentenceEn,
                                  latestEval,
                                  drill.titleAr,
                                )
                              }
                              className="studio-btn py-0.5 px-2 text-[11px]"
                            >
                              {aiDeepDiag[drill.id]?.loading ? (
                                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                              ) : (
                                <Bot className="h-3 w-3 text-primary" aria-hidden="true" />
                              )}
                              <span>تحليل أدق من المعلم الذكي AI</span>
                            </button>
                          </div>
                        </div>

                        {latestEval.wordBreakdown.length > 0 ? (
                          <div dir="ltr" className="flex flex-wrap items-center gap-1">
                            {latestEval.wordBreakdown.map((wb, wIdx) => (
                              <span
                                key={`${wb.word}-${wIdx}`}
                                title={wb.phoneticTipAr}
                                className={`px-1.5 py-0.5 rounded-md border font-latin font-bold text-[11px] ${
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

                        {latestEval.issuesSummaryAr.length > 0 ? (
                          <ul className="space-y-0.5 text-[11px] text-ink-muted">
                            {latestEval.issuesSummaryAr.map((issue, iIdx) => (
                              <li key={iIdx}>• {issue}</li>
                            ))}
                          </ul>
                        ) : null}

                        {aiDeepDiag[drill.id]?.result ? (
                          <p className="text-[11px] text-ink bg-surface rounded-md border border-primary-border p-2 whitespace-pre-line">
                            {aiDeepDiag[drill.id].result!.aiCoachFeedbackAr}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Tab 2: Flashcards Deck */}
      {subTab === 'flashcards' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all' as const, label: `كل الكلمات (${allVocab.length})` },
                { id: 'general' as const, label: 'التأسيس A0–B1' },
                ...WORK_DOMAINS_META.map((d) => ({
                  id: d.id,
                  label: d.shortAr,
                })),
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={domainFilter === d.id}
                onClick={() => setDomainFilter(d.id)}
                className={`studio-btn py-1.5 px-3 text-xs ${
                  domainFilter === d.id ? 'is-selected' : ''
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all' as const, label: `الكل (${allVocab.length})` },
                {
                  id: 'review' as const,
                  label: `تحتاج مراجعة (${allVocab.length - masteredSet.size})`,
                },
                { id: 'mastered' as const, label: `متقنة (${masteredSet.size})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={vocabFilter === f.id}
                onClick={() => setVocabFilter(f.id)}
                className={`studio-btn py-1.5 px-3 text-xs ${
                  vocabFilter === f.id ? 'is-selected' : ''
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredVocab.map((card) => {
              const isMastered = masteredSet.has(card.id);
              return (
                <article
                  key={card.id}
                  className={`studio-card p-4 space-y-2.5 ${
                    isMastered ? 'border-success-border bg-success-tint/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-ink-subtle tabular-nums">
                        اليوم <bdi dir="ltr">{card.lessonDay}</bdi>
                      </span>
                      <h4
                        dir="ltr"
                        className="text-base font-extrabold text-ink font-latin"
                      >
                        {card.wordEn}
                      </h4>
                      <p className="text-xs text-primary font-semibold">
                        {card.phoneticAr}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!isMastered) {
                          playFeedbackTone('success', audio.soundEffects);
                        }
                        onToggleVocabMastered(card.id);
                      }}
                      aria-pressed={isMastered}
                      className={`studio-btn py-1 px-2 text-[11px] ${
                        isMastered ? 'is-selected' : ''
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isMastered ? 'متقنة' : 'حفظ'}</span>
                    </button>
                  </div>

                  <p className="text-sm font-bold text-ink">{card.meaningAr}</p>
                  <p dir="ltr" className="text-xs text-ink-muted font-latin">
                    {card.exampleEn}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        speakWithFemaleVoice(`${card.wordEn}. ${card.exampleEn}`, 0.7)
                      }
                      className="studio-btn py-1 px-2.5 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>0.7x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakWithFemaleVoice(`${card.wordEn}. ${card.exampleEn}`)
                      }
                      className="studio-btn studio-btn-primary py-1 px-2.5 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>اسمع</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Tab 3: Listening Dictation Lab */}
      {subTab === 'dictation' ? (
        <section className="studio-card p-5 sm:p-6 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums">
              <Ear className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                تمرين إملاء{' '}
                <bdi dir="ltr">
                  {dictIndex + 1} / {DICTATION_ITEMS.length}
                </bdi>
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setDictInput('');
                setDictFeedback(null);
              }}
              className="studio-btn studio-btn-ghost py-1 px-2.5 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>مسح</span>
            </button>
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-ink">
            اسمع الجملة جيداً ثم اكتبها بالإنجليزية كما تسمعها
          </h3>
          <p className="text-xs sm:text-sm text-ink-muted">
            تلميح المعنى: {currentDictation.hintAr}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakWithFemaleVoice(currentDictation.sentenceEn, 0.7)
              }
              className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>استمع ببطء 0.7x</span>
            </button>
            <button
              type="button"
              onClick={() => speakWithFemaleVoice(currentDictation.sentenceEn)}
              className="studio-btn py-2 px-4 text-xs sm:text-sm"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>استمع بالسرعة العادية</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              dir="ltr"
              value={dictInput}
              onChange={(e) => {
                setDictInput(e.target.value);
                setDictFeedback(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && dictInput.trim()) {
                  e.preventDefault();
                  handleCheckDictation();
                }
              }}
              placeholder="Type the exact sentence you heard..."
              className="studio-input flex-1 text-start font-latin"
            />
            <button
              type="button"
              onClick={handleCheckDictation}
              disabled={!dictInput.trim()}
              className="studio-btn studio-btn-primary py-2 px-5 text-sm"
            >
              تحقق
            </button>
          </div>

          {dictFeedback !== null ? (
            <div
              className={`rounded-xl border p-4 text-sm space-y-2 ${
                dictFeedback
                  ? 'border-success-border bg-success-tint text-success'
                  : 'border-warning-border bg-warning-tint text-ink'
              }`}
            >
              {dictFeedback ? (
                <p className="font-extrabold flex items-center gap-2">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>إجابة نموذجية ١٠٠٪ يا حسام!</span>
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="font-bold">قارن إجابتك بالجملة الصحيحة:</p>
                  <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                    {(() => {
                      const expected = normalizeSpeechWords(
                        currentDictation.sentenceEn,
                      );
                      const actualCounts = new Map<string, number>();
                      for (const w of normalizeSpeechWords(dictInput)) {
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
                  <p dir="ltr" className="font-latin font-extrabold text-ink">
                    {currentDictation.sentenceEn}
                  </p>
                </div>
              )}
            </div>
          ) : null}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={dictIndex === 0}
              onClick={() => {
                setDictIndex((i) => Math.max(0, i - 1));
                setDictInput('');
                setDictFeedback(null);
              }}
              className="studio-btn py-1.5 px-3 text-xs"
            >
              الجملة السابقة
            </button>
            <button
              type="button"
              disabled={dictIndex >= DICTATION_ITEMS.length - 1}
              onClick={() => {
                setDictIndex((i) => Math.min(DICTATION_ITEMS.length - 1, i + 1));
                setDictInput('');
                setDictFeedback(null);
              }}
              className="studio-btn studio-btn-primary py-1.5 px-3 text-xs"
            >
              الجملة التالية
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
