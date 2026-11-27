import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Ear,
  Headphones,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type {
  AudioAccent,
  AudioSettings,
  AudioSpeed,
} from '@/types/coach';
import {
  PHONETIC_DRILLS,
  getAllVocabCards,
} from '@/data/lessons';
import {
  evaluateSpokenTranscript,
  getSpeechRecognitionCtor,
  normalizeSpeechWords,
  playFeedbackTone,
  speakEnglish,
  type PronunciationEvaluation,
} from '@/utils/audio';

export interface PronunciationLabProps {
  audio: AudioSettings;
  masteredVocabIds: string[];
  pronunciationScores: Record<string, number>;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
  onToggleVocabMastered: (vocabId: string) => void;
  onRecordPronunciationScore: (drillId: string, scorePct: number) => void;
}

type LabSubTab = 'phonetics' | 'flashcards' | 'dictation';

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
];

export function PronunciationLab({
  audio,
  masteredVocabIds,
  pronunciationScores,
  onUpdateAudioSettings,
  onToggleVocabMastered,
  onRecordPronunciationScore,
}: PronunciationLabProps) {
  const [subTab, setSubTab] = useState<LabSubTab>('phonetics');
  const [customPhrase, setCustomPhrase] = useState(
    'Nice to meet you! Could you tell me how to get to the train station?',
  );
  const [customMicResult, setCustomMicResult] =
    useState<PronunciationEvaluation | null>(null);
  const [listeningId, setListeningId] = useState<string | null>(null);
  const [drillResults, setDrillResults] = useState<
    Record<string, PronunciationEvaluation>
  >({});
  const [micNoticeAr, setMicNoticeAr] = useState<string | null>(null);

  const [vocabFilter, setVocabFilter] = useState<'all' | 'review' | 'mastered'>('all');
  const [dictIndex, setDictIndex] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictFeedback, setDictFeedback] = useState<boolean | null>(null);

  const allVocab = useMemo(() => getAllVocabCards(), []);
  const masteredSet = useMemo(() => new Set(masteredVocabIds), [masteredVocabIds]);

  const filteredVocab = useMemo(() => {
    if (vocabFilter === 'mastered') return allVocab.filter((v) => masteredSet.has(v.id));
    if (vocabFilter === 'review') return allVocab.filter((v) => !masteredSet.has(v.id));
    return allVocab;
  }, [allVocab, masteredSet, vocabFilter]);

  const startMicEvaluation = (
    targetId: string,
    targetEn: string,
    onDone: (res: PronunciationEvaluation) => void,
  ) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNoticeAr('الميكروفون (SpeechRecognition) مدعوم في Chrome و Edge.');
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = audio.accent;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setMicNoticeAr(null);
      setListeningId(targetId);

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        const evaluated = evaluateSpokenTranscript(targetEn, transcript);
        onDone(evaluated);
        onRecordPronunciationScore(targetId, evaluated.accuracyPct);
        playFeedbackTone(
          evaluated.accuracyPct >= 75 ? 'success' : 'step',
          audio.soundEffects,
        );
      };
      rec.onerror = () => {
        setListeningId(null);
        setMicNoticeAr('تعذر تسجيل الصوت — تأكد من منح المتصفح إذن الميكروفون.');
      };
      rec.onend = () => setListeningId(null);
      rec.start();
    } catch {
      setListeningId(null);
      setMicNoticeAr('تعذر بدء الميكروفون.');
    }
  };

  const currentDictation = DICTATION_ITEMS[dictIndex];

  const handleCheckDictation = () => {
    const target = normalizeSpeechWords(currentDictation.sentenceEn).join(' ');
    const typed = normalizeSpeechWords(dictInput).join(' ');
    const ok = Boolean(typed) && target === typed;
    setDictFeedback(ok);
    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
  };

  return (
    <div className="space-y-6">
      {/* Studio Control Header */}
      <section className="studio-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مختبر الأصوات والنطق العملي</span>
              </span>
              <span className="studio-badge bg-surface-muted text-ink border-border-hairline tabular-nums">
                بطاقات متقنة: <bdi dir="ltr">{masteredVocabIds.length} / {allVocab.length}</bdi>
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-ink">
              تطوير الأذن والنطق بالأمريكي والبريطاني (US & UK Voice Lab)
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">
              تدرّب على مخارج الحروف الصعبة للمتحدثين بالعربية، راجع البطاقات بالصوت، واختبر دقة نطقك عبر الميكروفون.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['en-US', 'en-GB'] as AudioAccent[]).map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => onUpdateAudioSettings({ accent: acc })}
                aria-pressed={audio.accent === acc}
                className={`studio-btn py-1.5 px-3 text-xs ${
                  audio.accent === acc ? 'is-selected' : ''
                }`}
              >
                {acc === 'en-US' ? 'أمريكي US 🇺🇸' : 'بريطاني UK 🇬🇧'}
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

        {/* Custom English Speaker + Mic Checker */}
        <div className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 space-y-3">
          <p className="text-xs font-bold text-ink">
            🎧 جرّب نطق وفحص أي كلمة أو جملة إنجليزية تريدها الآن:
          </p>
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
              onClick={() =>
                speakEnglish(customPhrase, { accent: audio.accent, rate: 0.7 })
              }
              className="studio-btn py-2 px-3 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>بطيء 0.7x</span>
            </button>
            <button
              type="button"
              onClick={() =>
                speakEnglish(customPhrase, {
                  accent: audio.accent,
                  rate: audio.rate,
                })
              }
              className="studio-btn studio-btn-primary py-2 px-3.5 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>نطق</span>
            </button>
            <button
              type="button"
              onClick={() =>
                startMicEvaluation('custom-lab', customPhrase, setCustomMicResult)
              }
              className={`studio-btn py-2 px-3.5 text-xs ${
                listeningId === 'custom-lab' ? 'bg-danger text-white border-danger' : ''
              }`}
            >
              {listeningId === 'custom-lab' ? (
                <>
                  <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>يستمع الآن...</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>اختبر نطقي</span>
                </>
              )}
            </button>
          </div>
          {customMicResult ? (
            <div className="rounded-xl border border-primary-border bg-primary-tint/30 p-3 text-xs space-y-1">
              <p className="font-bold text-ink tabular-nums">
                نسبة المطابقة: <bdi dir="ltr">{customMicResult.accuracyPct}%</bdi> —{' '}
                {customMicResult.feedbackAr}
              </p>
            </div>
          ) : null}
          {micNoticeAr ? (
            <p className="text-xs text-warning font-semibold">{micNoticeAr}</p>
          ) : null}
        </div>

        {/* Sub-Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'phonetics' as LabSubTab, label: `ثنائيات الصوت الصعبة (${PHONETIC_DRILLS.length})` },
              { id: 'flashcards' as LabSubTab, label: `بطاقات المفردات الصوتية (${allVocab.length})` },
              { id: 'dictation' as LabSubTab, label: `الإملاء السمعي (${DICTATION_ITEMS.length})` },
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

      {/* Tab 1: Phonetic Contrasts */}
      {subTab === 'phonetics' ? (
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
                        <p dir="ltr" className="text-sm font-bold text-ink font-latin">
                          {pair.text}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            speakEnglish(pair.text.replace(/\//g, ', '), {
                              accent: audio.accent,
                              rate: 0.7,
                            })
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
                      <p className="text-[11px] text-ink-muted">{pair.meaningAr}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-2">
                  <p dir="ltr" className="text-sm font-bold text-ink font-latin">
                    {drill.practiceSentenceEn}
                  </p>
                  <p className="text-xs text-ink-muted">{drill.practiceSentenceAr}</p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish(drill.practiceSentenceEn, {
                          accent: audio.accent,
                          rate: 0.7,
                        })
                      }
                      className="studio-btn py-1 px-2.5 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>بطيء 0.7x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish(drill.practiceSentenceEn, {
                          accent: audio.accent,
                          rate: audio.rate,
                        })
                      }
                      className="studio-btn py-1 px-2.5 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>عادي</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startMicEvaluation(drill.id, drill.practiceSentenceEn, (res) =>
                          setDrillResults((prev) => ({ ...prev, [drill.id]: res })),
                        )
                      }
                      className={`studio-btn py-1 px-3 text-xs ${
                        isListening
                          ? 'bg-danger text-white border-danger'
                          : 'studio-btn-primary'
                      }`}
                    >
                      <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isListening ? 'تحدث الآن...' : 'فحص بالمايك'}</span>
                    </button>
                  </div>
                  {latestEval ? (
                    <p className="text-xs font-bold text-primary pt-1">
                      <bdi dir="ltr">{latestEval.accuracyPct}%</bdi> — {latestEval.feedbackAr}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      {/* Tab 2: Flashcards Deck */}
      {subTab === 'flashcards' ? (
        <div className="space-y-4">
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
                      <h4 dir="ltr" className="text-base font-extrabold text-ink font-latin">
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
                        speakEnglish(`${card.wordEn}. ${card.exampleEn}`, {
                          accent: audio.accent,
                          rate: 0.7,
                        })
                      }
                      className="studio-btn py-1 px-2.5 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>0.7x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish(`${card.wordEn}. ${card.exampleEn}`, {
                          accent: audio.accent,
                          rate: audio.rate,
                        })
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
                تمرين إملاء <bdi dir="ltr">{dictIndex + 1} / {DICTATION_ITEMS.length}</bdi>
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
                speakEnglish(currentDictation.sentenceEn, {
                  accent: audio.accent,
                  rate: 0.7,
                })
              }
              className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>استمع ببطء 0.7x</span>
            </button>
            <button
              type="button"
              onClick={() =>
                speakEnglish(currentDictation.sentenceEn, {
                  accent: audio.accent,
                  rate: audio.rate,
                })
              }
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
              className={`rounded-xl border p-4 text-sm space-y-1 ${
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
                <>
                  <p className="font-bold">النص الصحيح للجملة هو:</p>
                  <p dir="ltr" className="font-latin font-extrabold text-ink">
                    {currentDictation.sentenceEn}
                  </p>
                </>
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
              className="studio-btn py-1.5 px-3 text-xs disabled:opacity-45"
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
              className="studio-btn studio-btn-primary py-1.5 px-3 text-xs disabled:opacity-45"
            >
              الجملة التالية
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
