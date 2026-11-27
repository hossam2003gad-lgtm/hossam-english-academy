import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Film,
  GraduationCap,
  HelpCircle,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AudioSettings,
  InteractiveLesson,
  VideoResource,
} from '@/types/coach';
import { getResourceById } from '@/data/curriculum';
import {
  evaluateSpokenTranscript,
  getSpeechRecognitionCtor,
  normalizeSpeechWords,
  playFeedbackTone,
  speakEnglish,
  type PronunciationEvaluation,
} from '@/utils/audio';

export interface LessonPlayerModalProps {
  isOpen: boolean;
  lesson: InteractiveLesson | null;
  customResources?: VideoResource[];
  audio: AudioSettings;
  completedLessonIds: string[];
  masteredVocabIds: string[];
  onToggleLessonCompleted: (lessonId: string) => void;
  onToggleVocabMastered: (vocabId: string) => void;
  onRecordPronunciationScore: (drillId: string, scorePct: number) => void;
  onOpenResourceVideo: (resourceId: string) => void;
  onOpenAiWithLesson: (lesson: InteractiveLesson) => void;
  onOpenQuiz: (quizId: string) => void;
  onClose: () => void;
}

type LessonStep = 1 | 2 | 3 | 4;

export function LessonPlayerModal({
  isOpen,
  lesson,
  customResources = [],
  audio,
  completedLessonIds,
  masteredVocabIds,
  onToggleLessonCompleted,
  onToggleVocabMastered,
  onRecordPronunciationScore,
  onOpenResourceVideo,
  onOpenAiWithLesson,
  onOpenQuiz,
  onClose,
}: LessonPlayerModalProps) {
  const [step, setStep] = useState<LessonStep>(1);
  const [dictationInput, setDictationInput] = useState('');
  const [dictationChecked, setDictationChecked] = useState<boolean | null>(null);
  const [showDictationHint, setShowDictationHint] = useState(false);

  const [listeningPhraseIdx, setListeningPhraseIdx] = useState<number | null>(null);
  const [micResults, setMicResults] = useState<Record<number, PronunciationEvaluation>>({});
  const [micNoticeAr, setMicNoticeAr] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !lesson) return;
    setStep(1);
    setDictationInput('');
    setDictationChecked(null);
    setShowDictationHint(false);
    setMicResults({});
    setMicNoticeAr(null);
  }, [isOpen, lesson?.id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !lesson) return null;

  const isCompleted = completedLessonIds.includes(lesson.id);
  const masteredSet = new Set(masteredVocabIds);
  const linkedResource = lesson.linkedResourceId
    ? getResourceById(lesson.linkedResourceId, customResources)
    : undefined;

  const startMicCheck = (phraseIdx: number, targetEn: string) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNoticeAr('تقييم الميكروفون (SpeechRecognition) مدعوم في Chrome و Edge.');
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = audio.accent;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setMicNoticeAr(null);
      setListeningPhraseIdx(phraseIdx);
      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? '';
        const evalRes = evaluateSpokenTranscript(targetEn, spoken);
        setMicResults((prev) => ({ ...prev, [phraseIdx]: evalRes }));
        onRecordPronunciationScore(`${lesson.id}-p-${phraseIdx}`, evalRes.accuracyPct);
        playFeedbackTone(
          evalRes.accuracyPct >= 75 ? 'success' : 'step',
          audio.soundEffects,
        );
      };
      rec.onerror = () => {
        setListeningPhraseIdx(null);
        setMicNoticeAr('تعذر سماع الصوت — تحقق من صلاحية المايكروفون.');
      };
      rec.onend = () => setListeningPhraseIdx(null);
      rec.start();
    } catch {
      setListeningPhraseIdx(null);
      setMicNoticeAr('تعذر بدء المايكروفون في هذا المتصفح.');
    }
  };

  const handleCheckDictation = () => {
    if (!dictationInput.trim()) return;
    const target = normalizeSpeechWords(lesson.dictationSentenceEn).join(' ');
    const user = normalizeSpeechWords(dictationInput).join(' ');
    const ok = target === user;
    setDictationChecked(ok);
    playFeedbackTone(ok ? 'success' : 'error', audio.soundEffects);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-modal-title"
    >
      <div className="studio-card w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden bg-surface">
        {/* Header */}
        <header className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-border-hairline bg-surface-muted/50">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="studio-badge bg-primary text-primary-foreground border-primary tabular-nums">
                الأسبوع <bdi dir="ltr">{lesson.weekNumber}</bdi> · اليوم{' '}
                <bdi dir="ltr">{lesson.dayNumber}</bdi>
              </span>
              <span className="studio-badge bg-surface text-ink border-border-hairline font-latin">
                <bdi dir="ltr">{lesson.titleEn}</bdi>
              </span>
              {isCompleted ? (
                <span className="studio-badge bg-success text-white border-success">
                  منجز ✓ (+35 XP)
                </span>
              ) : null}
            </div>
            <h2 id="lesson-modal-title" className="text-lg sm:text-xl font-extrabold text-ink">
              {lesson.titleAr}
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted">{lesson.goalAr}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الدرس"
            className="studio-btn studio-btn-ghost p-2 rounded-xl shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* 4-Step Tabs */}
        <nav
          aria-label="خطوات الدرس التفاعلي"
          className="flex flex-wrap items-center gap-2 px-4 sm:px-5 py-3 border-b border-border-hairline bg-surface"
        >
          {(
            [
              { n: 1 as LessonStep, label: '١. القاعدة والكلمات 🔊' },
              { n: 2 as LessonStep, label: '٢. الفيديو والملخص 🎬' },
              { n: 3 as LessonStep, label: '٣. التحدث والإملاء 🎤' },
              { n: 4 as LessonStep, label: '٤. التقييم والإتمام 🎯' },
            ] as const
          ).map((item) => (
            <button
              key={item.n}
              type="button"
              onClick={() => setStep(item.n)}
              aria-current={step === item.n ? 'step' : undefined}
              className={`studio-btn py-1.5 px-3 text-xs sm:text-sm ${
                step === item.n ? 'is-selected' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {step === 1 ? (
            <div className="space-y-5">
              {/* Grammar / Skill Rule Box */}
              <div className="rounded-2xl border border-primary-border bg-primary-tint/35 p-4 sm:p-5 space-y-3">
                <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span>{lesson.ruleTitleAr}</span>
                </h3>
                <p className="text-sm sm:text-base text-ink leading-relaxed">
                  {lesson.ruleExplanationAr}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl border border-danger-border bg-danger-tint/40 p-3 space-y-1">
                    <span className="text-[11px] font-bold text-danger">
                      ❌ خطأ شائع تجنّبه:
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <p dir="ltr" className="text-sm font-bold text-ink font-latin">
                        {lesson.commonMistakeEn}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-success-border bg-success-tint/40 p-3 space-y-1">
                    <span className="text-[11px] font-bold text-success">
                      ✅ التعبير الطبيعي الصحيح:
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <p dir="ltr" className="text-sm font-bold text-ink font-latin">
                        {lesson.correctFormEn}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          speakEnglish(lesson.correctFormEn, {
                            accent: audio.accent,
                            rate: audio.rate,
                          })
                        }
                        aria-label="استمع للجملة الصحيحة"
                        className="studio-btn py-1 px-2 text-xs shrink-0"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vocab Flashcards */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-ink flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>مفردات اليوم بالصوت واللفظ العربي</span>
                  </h4>
                  <span className="text-xs text-ink-muted">
                    اسمع كل كلمة بالبطيء ثم بالطبيعي
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {lesson.vocabCards.map((card) => {
                    const isMastered = masteredSet.has(card.id);
                    return (
                      <div
                        key={card.id}
                        className={`rounded-2xl border p-4 space-y-2.5 ${
                          isMastered
                            ? 'border-success-border bg-success-tint/30'
                            : 'border-border-hairline bg-surface-muted/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p dir="ltr" className="text-base font-extrabold text-ink font-latin">
                              {card.wordEn}
                            </p>
                            <p className="text-xs text-primary font-semibold mt-0.5">
                              النطق: {card.phoneticAr}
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
                            className={`studio-btn py-1 px-2.5 text-[11px] ${
                              isMastered ? 'is-selected' : ''
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{isMastered ? 'أتقنتها ✓' : 'حفظتُها'}</span>
                          </button>
                        </div>

                        <p className="text-sm font-bold text-ink">{card.meaningAr}</p>

                        <div className="rounded-xl bg-surface p-2.5 border border-border-hairline space-y-1">
                          <p dir="ltr" className="text-xs sm:text-sm font-medium text-ink font-latin">
                            {card.exampleEn}
                          </p>
                          <p className="text-xs text-ink-muted">{card.exampleAr}</p>
                        </div>

                        <div className="flex items-center gap-2">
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
                            <span>بطيء 0.7x</span>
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
                            <span>نطق طبيعي</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
                    <Film className="h-5 w-5 text-primary" aria-hidden="true" />
                    <span>مرجع الفيديو المرتبط بهذا الدرس</span>
                  </h3>
                  {linkedResource ? (
                    <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                      {linkedResource.channel}
                    </span>
                  ) : null}
                </div>

                {linkedResource ? (
                  <div className="space-y-3">
                    <p className="text-base font-bold text-ink">
                      {linkedResource.titleAr}
                    </p>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {linkedResource.descriptionAr}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenResourceVideo(linkedResource.id);
                      }}
                      className="studio-btn studio-btn-primary py-2.5 px-4 text-sm"
                    >
                      <Film className="h-4 w-4" aria-hidden="true" />
                      <span>تشغيل الفيديو في استوديو المشاهدة</span>
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-ink-muted">
                    أكمل قراءة القاعدة والنطق ثم انتقل مباشرة للتطبيق العملي بالصوت في الخطوة التالية.
                  </p>
                )}
              </div>

              {lesson.videoTakeawaysAr && lesson.videoTakeawaysAr.length > 0 ? (
                <div className="rounded-2xl border border-border-hairline bg-surface p-5 space-y-3">
                  <h4 className="text-sm sm:text-base font-bold text-ink">
                    أهم الخلاصات التي نركّز عليها من الفيديو:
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
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              {micNoticeAr ? (
                <div className="rounded-xl border border-warning-border bg-warning-tint px-3.5 py-2.5 text-xs text-warning font-semibold">
                  {micNoticeAr}
                </div>
              ) : null}

              {/* Speaking Aloud Drills */}
              <div className="space-y-3">
                <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <Mic className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span>اسمع وكرّر بصوت عالٍ + فحص الميكروفون</span>
                </h3>
                <div className="space-y-3">
                  {lesson.speakingPhrases.map((phrase, idx) => {
                    const isListening = listeningPhraseIdx === idx;
                    const micRes = micResults[idx];
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 space-y-2.5"
                      >
                        <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin">
                          {phrase.en}
                        </p>
                        <p className="text-xs text-primary font-semibold">
                          النطق التقريبي: {phrase.phoneticAr}
                        </p>
                        <p className="text-xs text-ink-muted">{phrase.ar}</p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(phrase.en, { accent: audio.accent, rate: 0.7 })
                            }
                            className="studio-btn py-1.5 px-3 text-xs"
                          >
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>بطيء 0.7x</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(phrase.en, {
                                accent: audio.accent,
                                rate: audio.rate,
                              })
                            }
                            className="studio-btn py-1.5 px-3 text-xs"
                          >
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>عادي</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => startMicCheck(idx, phrase.en)}
                            aria-pressed={isListening}
                            className={`studio-btn py-1.5 px-3 text-xs ${
                              isListening ? 'bg-danger text-white border-danger' : 'studio-btn-primary'
                            }`}
                          >
                            {isListening ? (
                              <>
                                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>جاري السماع... تحدث</span>
                              </>
                            ) : (
                              <>
                                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>جرّب نطقك بالمايك</span>
                              </>
                            )}
                          </button>
                        </div>

                        {micRes ? (
                          <div
                            className={`rounded-xl border p-3 text-xs space-y-1 ${
                              micRes.accuracyPct >= 75
                                ? 'border-success-border bg-success-tint/50'
                                : 'border-warning-border bg-warning-tint/50'
                            }`}
                          >
                            <p className="font-bold text-ink tabular-nums">
                              دقة النطق: <bdi dir="ltr">{micRes.accuracyPct}%</bdi> —{' '}
                              {micRes.feedbackAr}
                            </p>
                            {micRes.spokenNormalized ? (
                              <p dir="ltr" className="text-ink-muted font-latin">
                                Heard: &ldquo;{micRes.spokenNormalized}&rdquo;
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dictation Exercise */}
              <div className="rounded-2xl border border-primary-border bg-primary-tint/25 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm sm:text-base font-extrabold text-ink">
                    ✍️ تحدي الإملاء السمعي لهذا الدرس
                  </h4>
                  <button
                    type="button"
                    onClick={() => setShowDictationHint((prev) => !prev)}
                    className="studio-btn studio-btn-ghost py-1 px-2 text-xs"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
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
                      speakEnglish(lesson.dictationSentenceEn, {
                        accent: audio.accent,
                        rate: 0.7,
                      })
                    }
                    className="studio-btn studio-btn-primary py-2 px-3.5 text-xs"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>استمع ببطء 0.7x</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(lesson.dictationSentenceEn, {
                        accent: audio.accent,
                        rate: audio.rate,
                      })
                    }
                    className="studio-btn py-2 px-3.5 text-xs"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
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
                      setDictationChecked(null);
                    }}
                    placeholder="Write the English sentence you hear..."
                    className="studio-input flex-1 text-start font-latin"
                  />
                  <button
                    type="button"
                    onClick={handleCheckDictation}
                    disabled={!dictationInput.trim()}
                    className="studio-btn studio-btn-primary py-2 px-4 text-xs"
                  >
                    تحقق من الإملاء
                  </button>
                </div>

                {dictationChecked !== null ? (
                  <div
                    className={`rounded-xl border p-3 text-xs ${
                      dictationChecked
                        ? 'border-success-border bg-success-tint text-success'
                        : 'border-warning-border bg-warning-tint text-ink'
                    }`}
                  >
                    {dictationChecked ? (
                      <p className="font-bold">ممتاز! كتبت الجملة الإنجليزية بدقة ١٠٠٪ ✅</p>
                    ) : (
                      <div className="space-y-1">
                        <p className="font-bold">قريبة جداً! الجملة الكاملة هي:</p>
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
                    هل تريد التدرب على هذه القاعدة داخل حوار حقيقي؟
                  </p>
                  <p className="text-xs text-ink-muted">
                    سيفتح المعلم الذكي AI بسياق هذا الدرس ليصحح لك جملاً مشابهة.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAiWithLesson(lesson);
                  }}
                  className="studio-btn studio-btn-primary py-2 px-4 text-xs shrink-0"
                >
                  <Bot className="h-4 w-4" aria-hidden="true" />
                  <span>تدرب مع المعلم الذكي AI</span>
                </button>
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-success-border bg-success-tint/35 p-5 space-y-3 text-center">
                <CheckCircle2 className="h-10 w-10 text-success mx-auto" aria-hidden="true" />
                <h3 className="text-lg font-extrabold text-ink">
                  أحسنت يا حسام! أنهيت شرح وتمارين: {lesson.titleAr}
                </h3>
                <p className="text-sm text-ink-muted max-w-xl mx-auto">
                  تعلّمك الفعلي يتحقق عند تطبيق الكلمات في الاختبار السريع وتثبيت إتمام الدرس للحصول على +35 XP.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isCompleted) {
                        playFeedbackTone('success', audio.soundEffects);
                      }
                      onToggleLessonCompleted(lesson.id);
                    }}
                    aria-pressed={isCompleted}
                    className={`studio-btn px-5 py-2.5 text-sm ${
                      isCompleted ? 'is-selected' : 'studio-btn-primary'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isCompleted ? 'تم احتساب الدرس ✓' : 'أتممت الدرس ✓ (+35 XP)'}
                    </span>
                  </button>

                  {lesson.linkedQuizId ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenQuiz(lesson.linkedQuizId!);
                      }}
                      className="studio-btn px-5 py-2.5 text-sm"
                    >
                      <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>فتح اختبار الدرس الآن</span>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer Navigation */}
        <footer className="flex items-center justify-between gap-3 p-4 border-t border-border-hairline bg-surface-muted/40">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as LessonStep) : prev))}
            className="studio-btn py-2 px-4 text-xs sm:text-sm disabled:opacity-45"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>الخطوة السابقة</span>
          </button>

          <span className="text-xs font-bold text-ink-muted tabular-nums">
            خطوة <bdi dir="ltr">{step} / 4</bdi>
          </span>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev < 4 ? ((prev + 1) as LessonStep) : prev))}
              className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm"
            >
              <span>الخطوة التالية</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm"
            >
              <span>إغلاق والعودة للخطة</span>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
