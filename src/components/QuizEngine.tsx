import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AudioSettings,
  FillQuestion,
  FixQuestion,
  InterviewPromptQuestion,
  McqQuestion,
  Quiz,
  QuizProgress,
  QuizQuestion,
} from '@/types/coach';
import { QUIZZES } from '@/data/quizzes';
import {
  getSelectedVoiceLabelAr,
  playFeedbackTone,
  speakEnglish,
} from '@/utils/audio';
import { EnglishQuestionHeader } from '@/components/EnglishQuestionHeader';
import { startQuizGuidedTour } from '@/utils/guidedTour';

export interface QuizEngineProps {
  quizzes?: Quiz[];
  activeQuizId?: string;
  quizProgress: Record<string, QuizProgress>;
  audio?: AudioSettings;
  onSelectQuiz?: (quizId: string) => void;
  onSaveQuizProgress: (progress: QuizProgress) => void;
  onCompleteLinkedTask?: (quizId: string) => void;
  onClose?: () => void;
}

interface QuestionAttempt {
  questionId: string;
  answered: boolean;
  isCorrect: boolean;
  selectedOptionIndex?: number;
  textAnswer?: string;
  fillSlots?: string[];
  selfRating?: number;
  checkedRubric?: boolean[];
}

function isArabicDominant(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function normalizeAnswerText(raw: string): string {
  return raw
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[.!?,;:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function evaluateFixAnswer(q: FixQuestion, userText: string): boolean {
  const normUser = normalizeAnswerText(userText);
  if (!normUser) return false;
  const targets = [q.modelCorrection, ...q.acceptedAnswers];
  return targets.some((ans) => normalizeAnswerText(ans) === normUser);
}

function evaluateFillAnswer(q: FillQuestion, slots: string[], typedText: string): boolean {
  const joinedSlots = slots.filter(Boolean).join(' ').trim();
  const rawCandidate = typedText.trim() || joinedSlots;
  const normCandidate = normalizeAnswerText(rawCandidate);
  if (!normCandidate) return false;

  const normalizedAccepted = [
    ...q.acceptedAnswers,
    q.correctAnswer.replace(/\.\.\./g, ' '),
  ].map((ans) => normalizeAnswerText(ans));

  if (normalizedAccepted.includes(normCandidate)) {
    return true;
  }

  // Also allow full reconstructed sentence if user typed the entire sentence
  for (const ans of q.acceptedAnswers) {
    const tokens = ans.split(/\s+/);
    let idx = 0;
    const reconstructed = q.sentenceTemplate.replace(/___/g, () => {
      const tok = tokens[idx] ?? '';
      idx += 1;
      return tok;
    });
    if (normalizeAnswerText(reconstructed) === normCandidate) {
      return true;
    }
  }

  return false;
}

function getReadableCorrectAnswer(q: QuizQuestion): string {
  switch (q.type) {
    case 'mcq':
      return q.options[q.correctIndex] ?? '';
    case 'fix':
      return q.modelCorrection;
    case 'fill':
      return q.correctAnswer;
    case 'interview_prompt':
      return q.modelAnswerEn;
  }
}

function getReadableUserAnswer(q: QuizQuestion, attempt?: QuestionAttempt): string {
  if (!attempt || !attempt.answered) return 'لم تُجب على هذا السؤال';
  switch (q.type) {
    case 'mcq':
      return attempt.selectedOptionIndex !== undefined
        ? q.options[attempt.selectedOptionIndex] ?? '—'
        : '—';
    case 'fix':
      return attempt.textAnswer?.trim() || '—';
    case 'fill': {
      const joined = attempt.fillSlots?.filter(Boolean).join(' ') ?? '';
      return attempt.textAnswer?.trim() || joined || '—';
    }
    case 'interview_prompt':
      return attempt.textAnswer?.trim() || `تقييم ذاتي: ${attempt.selfRating ?? 0} / 5`;
  }
}

function countSentenceBlanks(template: string): number {
  const matches = template.match(/___/g);
  return matches ? matches.length : 1;
}

export function QuizEngine({
  quizzes = QUIZZES,
  activeQuizId,
  quizProgress,
  audio,
  onSelectQuiz,
  onSaveQuizProgress,
  onCompleteLinkedTask,
  onClose,
}: QuizEngineProps) {
  const effectiveAudio: AudioSettings = {
    accent: audio?.accent ?? 'en-US',
    rate: audio?.rate ?? 0.95,
    soundEffects: audio?.soundEffects ?? true,
    voicePreference: audio?.voicePreference ?? 'female',
    preferredVoiceName: audio?.preferredVoiceName,
  };
  const voicePreference = effectiveAudio.voicePreference ?? 'female';
  const voiceLabelAr = getSelectedVoiceLabelAr(
    effectiveAudio.accent,
    effectiveAudio.preferredVoiceName,
  );
  const resolvedQuizId = activeQuizId ?? quizzes[0]?.id ?? '';
  const [internalQuizId, setInternalQuizId] = useState<string>(resolvedQuizId);

  useEffect(() => {
    if (activeQuizId) {
      setInternalQuizId(activeQuizId);
    }
  }, [activeQuizId]);

  const activeQuiz: Quiz | undefined = useMemo(() => {
    const targetId = activeQuizId ?? internalQuizId;
    return quizzes.find((q) => q.id === targetId) ?? quizzes[0];
  }, [quizzes, activeQuizId, internalQuizId]);

  const [retryMistakesOnly, setRetryMistakesOnly] = useState(false);
  const [retryIds, setRetryIds] = useState<string[]>([]);
  const [runNonce, setRunNonce] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>({});
  const [showSummary, setShowSummary] = useState(false);

  // Per-question draft inputs
  const [draftText, setDraftText] = useState('');
  const [draftSlots, setDraftSlots] = useState<string[]>([]);
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [rubricChecks, setRubricChecks] = useState<boolean[]>([]);
  const [selfRating, setSelfRating] = useState<number>(0);

  // Speaking 60s practice timer for interview_prompt
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Saved-banner feedback
  const [savedNoticeAr, setSavedNoticeAr] = useState<string | null>(null);

  const activeQuestions: QuizQuestion[] = useMemo(() => {
    if (!activeQuiz) return [];
    if (retryMistakesOnly && retryIds.length > 0) {
      const set = new Set(retryIds);
      const filtered = activeQuiz.questions.filter((q) => set.has(q.id));
      return filtered.length > 0 ? filtered : activeQuiz.questions;
    }
    return activeQuiz.questions;
  }, [activeQuiz, retryMistakesOnly, retryIds]);

  const currentQuestion = activeQuestions[currentIndex];
  const existingProgress = activeQuiz ? quizProgress[activeQuiz.id] : undefined;

  // Reset entire session when switching quiz
  useEffect(() => {
    setRetryMistakesOnly(false);
    setRetryIds([]);
    setCurrentIndex(0);
    setAttempts({});
    setShowSummary(false);
    setSavedNoticeAr(null);
    setRunNonce((n) => n + 1);
  }, [activeQuiz?.id]);

  // Sync draft state when changing question or restarting run
  useEffect(() => {
    if (!currentQuestion) return;
    const prev = attempts[currentQuestion.id];
    const savedPromptText =
      currentQuestion.type === 'interview_prompt'
        ? prev?.textAnswer ?? existingProgress?.savedResponses?.[currentQuestion.id] ?? ''
        : prev?.textAnswer ?? '';

    setDraftText(savedPromptText);

    if (currentQuestion.type === 'fill') {
      const nBlanks = countSentenceBlanks(currentQuestion.sentenceTemplate);
      setDraftSlots(
        prev?.fillSlots && prev.fillSlots.length === nBlanks
          ? prev.fillSlots
          : Array.from({ length: nBlanks }, () => ''),
      );
      setActiveSlotIdx(0);
    } else {
      setDraftSlots([]);
    }

    if (currentQuestion.type === 'interview_prompt') {
      const savedRating =
        prev?.selfRating ?? existingProgress?.selfRatings?.[currentQuestion.id] ?? 0;
      setSelfRating(savedRating);
      setRubricChecks(
        prev?.checkedRubric ??
          Array.from({ length: currentQuestion.rubricItemsAr.length }, () => false),
      );
      setShowModelAnswer(Boolean(prev?.answered || savedRating > 0));
      setTimerRunning(false);
      setTimerSeconds(60);
    } else {
      setShowModelAnswer(false);
      setRubricChecks([]);
      setSelfRating(0);
    }
  }, [currentQuestion?.id, runNonce]);

  // Speaking countdown effect
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  if (!activeQuiz || !currentQuestion) {
    return (
      <div className="studio-card p-6 text-center" role="status">
        <p className="text-ink-muted">لا توجد اختبارات متاحة حالياً.</p>
      </div>
    );
  }

  const answeredCount = activeQuestions.filter((q) => attempts[q.id]?.answered).length;
  const correctCount = activeQuestions.filter((q) => attempts[q.id]?.isCorrect).length;
  const liveScorePct =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const totalQuizPct =
    activeQuestions.length > 0
      ? Math.round((correctCount / activeQuestions.length) * 100)
      : 0;

  const currentAttempt = attempts[currentQuestion.id];

  const handleSelectQuiz = (quizId: string) => {
    setInternalQuizId(quizId);
    onSelectQuiz?.(quizId);
  };

  const handleMcqAnswer = (q: McqQuestion, optionIndex: number) => {
    if (attempts[q.id]?.answered) return;
    const isCorrect = optionIndex === q.correctIndex;
    playFeedbackTone(isCorrect ? 'success' : 'error', effectiveAudio.soundEffects);
    setAttempts((prev) => ({
      ...prev,
      [q.id]: {
        questionId: q.id,
        answered: true,
        isCorrect,
        selectedOptionIndex: optionIndex,
      },
    }));
  };

  const handleCheckFix = (q: FixQuestion) => {
    if (!draftText.trim()) return;
    const isCorrect = evaluateFixAnswer(q, draftText);
    playFeedbackTone(isCorrect ? 'success' : 'error', effectiveAudio.soundEffects);
    setAttempts((prev) => ({
      ...prev,
      [q.id]: {
        questionId: q.id,
        answered: true,
        isCorrect,
        textAnswer: draftText.trim(),
      },
    }));
  };

  const handleTapWordChip = (word: string, q: FillQuestion) => {
    if (attempts[q.id]?.answered) return;
    const nBlanks = countSentenceBlanks(q.sentenceTemplate);
    const nextSlots = [...draftSlots];
    while (nextSlots.length < nBlanks) nextSlots.push('');

    // Fill active empty slot, or first empty slot, or overwrite activeSlotIdx
    let targetIdx = activeSlotIdx;
    if (targetIdx >= nBlanks || nextSlots[targetIdx] !== '') {
      const firstEmpty = nextSlots.findIndex((s) => s === '');
      targetIdx = firstEmpty !== -1 ? firstEmpty : Math.min(activeSlotIdx, nBlanks - 1);
    }
    nextSlots[targetIdx] = word;
    setDraftSlots(nextSlots);
    setDraftText('');

    const nextEmpty = nextSlots.findIndex((s) => s === '');
    setActiveSlotIdx(nextEmpty !== -1 ? nextEmpty : Math.min(targetIdx + 1, nBlanks - 1));
  };

  const handleClearFillSlot = (slotIndex: number, q: FillQuestion) => {
    if (attempts[q.id]?.answered) return;
    const nextSlots = [...draftSlots];
    nextSlots[slotIndex] = '';
    setDraftSlots(nextSlots);
    setActiveSlotIdx(slotIndex);
  };

  const handleCheckFill = (q: FillQuestion) => {
    const joined = draftSlots.filter(Boolean).join(' ').trim();
    if (!joined && !draftText.trim()) return;
    const isCorrect = evaluateFillAnswer(q, draftSlots, draftText);
    playFeedbackTone(isCorrect ? 'success' : 'error', effectiveAudio.soundEffects);
    setAttempts((prev) => ({
      ...prev,
      [q.id]: {
        questionId: q.id,
        answered: true,
        isCorrect,
        fillSlots: [...draftSlots],
        textAnswer: draftText.trim() || joined,
      },
    }));
  };

  const handleSaveInterviewPrompt = (q: InterviewPromptQuestion, ratingVal: number) => {
    const finalRating = Math.max(1, Math.min(5, ratingVal || selfRating || 3));
    setSelfRating(finalRating);
    setShowModelAnswer(true);
    setAttempts((prev) => ({
      ...prev,
      [q.id]: {
        questionId: q.id,
        answered: true,
        isCorrect: finalRating >= 3,
        textAnswer: draftText.trim(),
        selfRating: finalRating,
        checkedRubric: [...rubricChecks],
      },
    }));
  };

  const finalizeAndPersistQuiz = () => {
    const nextAttempts = { ...attempts };
    // Auto-record any interview_prompt that has draft text or rating
    if (
      currentQuestion.type === 'interview_prompt' &&
      !nextAttempts[currentQuestion.id]?.answered &&
      (draftText.trim().length > 0 || selfRating > 0)
    ) {
      const finalRating = selfRating || 3;
      nextAttempts[currentQuestion.id] = {
        questionId: currentQuestion.id,
        answered: true,
        isCorrect: finalRating >= 3,
        textAnswer: draftText.trim(),
        selfRating: finalRating,
        checkedRubric: [...rubricChecks],
      };
      setAttempts(nextAttempts);
    }

    const allQuestions = activeQuiz.questions;
    const selfRatings: Record<string, number> = {
      ...(existingProgress?.selfRatings ?? {}),
    };
    const savedResponses: Record<string, string> = {
      ...(existingProgress?.savedResponses ?? {}),
    };

    for (const q of allQuestions) {
      const att = nextAttempts[q.id];
      if (!att) continue;
      if (att.selfRating) selfRatings[q.id] = att.selfRating;
      if (att.textAnswer) savedResponses[q.id] = att.textAnswer;
    }

    let wrongIds: string[];
    let finalScorePct: number;

    if (retryMistakesOnly) {
      const prevWrong = new Set(existingProgress?.wrongQuestionIds ?? retryIds);
      for (const q of activeQuestions) {
        if (nextAttempts[q.id]?.isCorrect) {
          prevWrong.delete(q.id);
        } else {
          prevWrong.add(q.id);
        }
      }
      wrongIds = allQuestions.filter((q) => prevWrong.has(q.id)).map((q) => q.id);
      const totalCorrectOverall = allQuestions.length - wrongIds.length;
      finalScorePct =
        allQuestions.length > 0
          ? Math.round((totalCorrectOverall / allQuestions.length) * 100)
          : 0;
    } else {
      wrongIds = allQuestions
        .filter((q) => !nextAttempts[q.id]?.isCorrect)
        .map((q) => q.id);
      const correctNow = allQuestions.length - wrongIds.length;
      finalScorePct =
        allQuestions.length > 0
          ? Math.round((correctNow / allQuestions.length) * 100)
          : 0;
    }

    const passed = finalScorePct >= activeQuiz.passingScorePct;
    const nextProgress: QuizProgress = {
      quizId: activeQuiz.id,
      completed: Boolean(existingProgress?.completed || passed),
      bestScorePct: Math.max(existingProgress?.bestScorePct ?? 0, finalScorePct),
      lastScorePct: finalScorePct,
      attemptsCount: (existingProgress?.attemptsCount ?? 0) + 1,
      lastAttemptAt: new Date().toISOString(),
      wrongQuestionIds: wrongIds,
      selfRatings,
      savedResponses,
    };

    onSaveQuizProgress(nextProgress);
    if (passed && onCompleteLinkedTask) {
      onCompleteLinkedTask(activeQuiz.id);
    }
    setSavedNoticeAr(
      passed
        ? `تم حفظ نتيجتك (${finalScorePct}%) واجتياز الاختبار بنجاح!`
        : `تم حفظ نتيجتك (${finalScorePct}%). يمكنك إعادة الأسئلة الخاطئة لرفع درجتك فوراً.`,
    );
    setShowSummary(true);
  };

  const handleRetryMistakesOnly = () => {
    const wrongFromRun = activeQuestions
      .filter((q) => !attempts[q.id]?.isCorrect)
      .map((q) => q.id);
    const targetWrong =
      wrongFromRun.length > 0 ? wrongFromRun : existingProgress?.wrongQuestionIds ?? [];
    if (targetWrong.length === 0) return;
    setRetryIds(targetWrong);
    setRetryMistakesOnly(true);
    setAttempts({});
    setCurrentIndex(0);
    setShowSummary(false);
    setSavedNoticeAr(null);
    setRunNonce((n) => n + 1);
  };

  const handleRestartFullQuiz = () => {
    setRetryMistakesOnly(false);
    setRetryIds([]);
    setAttempts({});
    setCurrentIndex(0);
    setShowSummary(false);
    setSavedNoticeAr(null);
    setRunNonce((n) => n + 1);
  };

  const wrongQuestionsInRun = activeQuestions.filter((q) => !attempts[q.id]?.isCorrect);

  return (
    <section aria-label="اختبارات حسام التفاعلية في اللغة الإنجليزية" className="space-y-5">
      {/* Top Quiz Selector & Header */}
      <div className="studio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-tint text-primary">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ink">
                اختبارات حسام التفاعلية وتثبيت الإنجليزية
              </h2>
              <p className="text-sm text-ink-muted">
                أسئلة اختيار من متعدد، تصحيح الأخطاء، ملء الفراغات، وتدريب التحدث والكتابة مع شرح عربي فوري
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => startQuizGuidedTour()}
              className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5 text-xs sm:text-sm bg-surface border-primary-border text-primary hover:bg-primary-tint/40"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>جولة شرح الاختبار</span>
            </button>
            <span className="studio-badge bg-primary-tint/70 text-primary border-primary-border text-xs">
              <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                صوت المعلمة: {voicePreference === 'female' ? 'أنثى' : 'تلقائي'} ·{' '}
                {voiceLabelAr}
              </span>
            </span>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="studio-btn studio-btn-ghost min-h-[44px] sm:min-h-[40px] text-sm"
              >
                العودة إلى الجدول
              </button>
            ) : null}
          </div>
        </div>

        {/* Quiz Switcher Strip */}
        <div
          data-tour="quiz-selector-strip"
          className="studio-scroll-strip flex items-stretch gap-3"
          role="tablist"
          aria-label="قائمة الاختبارات"
        >
          {quizzes.map((q) => {
            const prog = quizProgress[q.id];
            const selected = q.id === activeQuiz.id;
            return (
              <button
                key={q.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => handleSelectQuiz(q.id)}
                className={`studio-card studio-card-interactive shrink-0 w-[16.5rem] sm:w-64 min-h-[108px] p-3.5 text-start flex flex-col justify-between gap-2.5 ${
                  selected
                    ? 'is-selected ring-2 ring-primary/25'
                    : prog?.completed
                      ? 'is-completed'
                      : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline">
                    {q.moduleTagAr}
                  </span>
                  {prog ? (
                    <span
                      className={`studio-badge tabular-nums ${
                        prog.completed
                          ? 'bg-success-tint text-success border-success-border'
                          : 'bg-warning-tint text-warning-hover border-warning-border'
                      }`}
                    >
                      أفضل نتيجة: {prog.bestScorePct}%
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-ink-muted tabular-nums">
                      {q.questions.length} أسئلة
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between gap-2 w-full">
                  <p className="text-xs sm:text-sm font-bold text-ink line-clamp-2 leading-snug">
                    {q.titleAr}
                  </p>
                  {selected ? (
                    <CheckCircle2
                      className="h-4 w-4 text-primary shrink-0"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Quiz Live Status Bar */}
      <div className="studio-card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                {activeQuiz.moduleTagAr}
              </span>
              {retryMistakesOnly ? (
                <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border">
                  وضع مراجعة الأسئلة الخاطئة فقط ({activeQuestions.length})
                </span>
              ) : null}
              <span className="text-xs font-semibold text-ink-muted tabular-nums">
                درجة النجاح: {activeQuiz.passingScorePct}% · {activeQuiz.estMinutes} دقيقة
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-ink">{activeQuiz.titleAr}</h3>
          </div>

          {/* Live Score Counter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-border-hairline bg-surface-muted/70 px-3.5 py-2 text-start">
              <div className="text-xs font-bold text-ink-muted">النتيجة المباشرة</div>
              <div className="text-base font-extrabold text-primary tabular-nums">
                <bdi dir="ltr">
                  {correctCount} / {activeQuestions.length}
                </bdi>{' '}
                <span className="text-xs font-bold text-ink-muted">
                  ({answeredCount > 0 ? <><bdi dir="ltr">{liveScorePct}%</bdi> من <bdi dir="ltr">{answeredCount}</bdi> مجاب</> : <bdi dir="ltr">0%</bdi>})
                </span>
              </div>
            </div>
            {existingProgress && existingProgress.wrongQuestionIds.length > 0 && !retryMistakesOnly ? (
              <button
                type="button"
                onClick={handleRetryMistakesOnly}
                className="studio-btn studio-btn-warning min-h-[44px] sm:min-h-[40px] text-xs sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>إعادة الخاطئة ({existingProgress.wrongQuestionIds.length})</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Question Step Pills + Progress Bar */}
        <div data-tour="quiz-step-pills" className="space-y-2.5">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={activeQuestions.length}
            aria-valuenow={answeredCount}
            aria-label="تقدم الإجابة على أسئلة الاختبار"
            className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{
                width: `${
                  activeQuestions.length > 0
                    ? Math.round((answeredCount / activeQuestions.length) * 100)
                    : 0
                }%`,
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(() => {
              const firstUnansweredIdx = activeQuestions.findIndex(
                (item) => !attempts[item.id]?.answered,
              );
              const furthestUnlockedIdx =
                firstUnansweredIdx === -1
                  ? activeQuestions.length - 1
                  : firstUnansweredIdx;

              return activeQuestions.map((q, idx) => {
                const att = attempts[q.id];
                const isCurrent = !showSummary && idx === currentIndex;
                const isLockedPill = idx > furthestUnlockedIdx;
                let pillClass = 'bg-surface text-ink border-border-strong';
                if (att?.answered) {
                  pillClass = att.isCorrect
                    ? 'bg-success-tint text-success border-success-border'
                    : 'bg-danger-tint text-danger border-danger-border';
                } else if (isLockedPill) {
                  pillClass =
                    'bg-surface-muted text-ink-muted border-dashed border-border-strong cursor-not-allowed';
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    disabled={isLockedPill}
                    data-locked={isLockedPill ? 'true' : undefined}
                    title={
                      isLockedPill
                        ? 'أجب على السؤال السابق أولاً لفتح هذا السؤال'
                        : undefined
                    }
                    onClick={() => {
                      setShowSummary(false);
                      setCurrentIndex(idx);
                    }}
                    aria-label={
                      isLockedPill
                        ? `السؤال ${idx + 1} مقفول حتى إجابة ما قبله`
                        : `الانتقال إلى السؤال ${idx + 1}`
                    }
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`studio-btn min-h-[40px] min-w-[44px] py-1.5 px-3 text-xs font-bold tabular-nums ${pillClass} ${
                      isCurrent ? 'ring-2 ring-primary ring-offset-1' : ''
                    }`}
                  >
                    {isLockedPill ? (
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span>{idx + 1}</span>
                  </button>
                );
              });
            })()}
          </div>
          {answeredCount < activeQuestions.length ? (
            <p className="text-xs font-medium text-ink-muted flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              <span>الأسئلة المقفولة تُفتح بالتسلسل فور التحقق من السؤال الحالي.</span>
            </p>
          ) : null}
        </div>
      </div>

      {/* Main Content: Either Summary Results Screen OR Active Question Card */}
      {showSummary ? (
        <div className="studio-card p-5 sm:p-6 space-y-5">
          {savedNoticeAr ? (
            <div
              role="status"
              className="rounded-xl border border-primary-border bg-primary-tint px-4 py-3 text-sm font-bold text-primary flex items-center gap-2"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{savedNoticeAr}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-hairline pb-4">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${
                  totalQuizPct >= activeQuiz.passingScorePct
                    ? 'bg-success-tint text-success'
                    : 'bg-warning-tint text-warning'
                }`}
              >
                <Award className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h4 className="text-xl font-extrabold text-ink">
                  نتيجة الاختبار:{' '}
                  <span className="tabular-nums text-primary">{totalQuizPct}%</span>
                </h4>
                <p className="text-sm text-ink-muted tabular-nums">
                  أجبتَ بشكل صحيح على {correctCount} من أصل {activeQuestions.length} أسئلة (النجاح المطلوب:{' '}
                  {activeQuiz.passingScorePct}%)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {wrongQuestionsInRun.length > 0 ? (
                <button
                  type="button"
                  onClick={handleRetryMistakesOnly}
                  className="studio-btn studio-btn-warning text-sm"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>إعادة الاختبار للأسئلة الخاطئة فقط ({wrongQuestionsInRun.length})</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleRestartFullQuiz}
                className="studio-btn studio-btn-primary text-sm"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>إعادة الاختبار كاملاً</span>
              </button>
            </div>
          </div>

          {/* Mistake Review List */}
          {wrongQuestionsInRun.length === 0 ? (
            <div className="rounded-xl bg-success-tint border border-success-border p-4 text-sm font-bold text-success flex items-center gap-2">
              <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>ممتاز! أجبت على جميع الأسئلة في هذه الجولة بدون أخطاء.</span>
            </div>
          ) : (
            <div className="space-y-3">
              <h5 className="text-base font-bold text-ink flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-danger" aria-hidden="true" />
                <span>مراجعة الأخطاء ونقاط التحسين ({wrongQuestionsInRun.length}):</span>
              </h5>
              <ul className="space-y-3">
                {wrongQuestionsInRun.map((wq) => {
                  const att = attempts[wq.id];
                  return (
                    <li
                      key={wq.id}
                      className="rounded-xl border border-danger-border bg-danger-tint/40 p-4 space-y-2"
                    >
                      <p dir="ltr" className="text-sm font-bold text-ink font-latin text-start">
                        <bdi dir="ltr">{wq.promptEn ?? wq.promptAr}</bdi>
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                        <div className="rounded-lg bg-surface p-2.5 border border-danger-border">
                          <span className="font-bold text-danger block mb-1">إجابتك:</span>
                          <bdi dir="ltr" className="text-ink break-words">
                            {getReadableUserAnswer(wq, att)}
                          </bdi>
                        </div>
                        <div className="rounded-lg bg-surface p-2.5 border border-success-border">
                          <span className="font-bold text-success block mb-1">الإجابة النموذجية:</span>
                          <bdi dir="ltr" className="text-ink font-semibold break-words">
                            {getReadableCorrectAnswer(wq)}
                          </bdi>
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-ink-muted bg-surface/90 rounded-lg p-2.5 border border-border-hairline">
                        <strong className="text-ink">الشرح: </strong>
                        {wq.explanationAr}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      ) : (
        /* Active Question Card */
        <div
          data-tour="quiz-question-card"
          className="studio-card p-4 sm:p-6 space-y-5"
        >
          {/* Question Type & Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-slate-tint text-slate-accent border-border-strong tabular-nums">
                السؤال {currentIndex + 1} من {activeQuestions.length}
              </span>
              <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                {currentQuestion.type === 'mcq'
                  ? 'اختيار من متعدد'
                  : currentQuestion.type === 'fix'
                    ? 'صحح الخطأ'
                    : currentQuestion.type === 'fill'
                      ? 'أكمل الفراغات'
                      : 'سؤال تحدث وكتابة عملي'}
              </span>
              {currentQuestion.skillTag ? (
                <span className="studio-badge bg-surface-muted text-ink-muted border-border-strong">
                  <bdi dir="ltr">{currentQuestion.skillTag}</bdi>
                </span>
              ) : null}
            </div>
          </div>

          {/* Strict English-Only Question Header + On-Demand Read / English Hint / Arabic Help */}
          <EnglishQuestionHeader
            questionNumberLabel={`Q${currentIndex + 1}.`}
            questionEn={
              currentQuestion.promptEn ??
              (currentQuestion.type === 'fix'
                ? `Correct the error in: "${currentQuestion.incorrectSentence}"`
                : currentQuestion.type === 'fill'
                  ? `Complete the English sentence: "${currentQuestion.sentenceTemplate}"`
                  : currentQuestion.promptAr)
            }
            promptAr={currentQuestion.promptAr}
            hintEn={
              currentQuestion.hintEn ??
              (currentQuestion.type === 'interview_prompt' &&
              currentQuestion.sampleKeywords?.length
                ? `Write a natural answer using key terms: ${currentQuestion.sampleKeywords.join(', ')}.`
                : undefined)
            }
            hintAr={currentQuestion.hintAr}
            extraArabicNotes={
              currentQuestion.type === 'interview_prompt'
                ? currentQuestion.keyPointsAr
                : undefined
            }
            audio={effectiveAudio}
            resetKey={currentQuestion.id}
          />

          {/* 1. MCQ Renderer */}
          {currentQuestion.type === 'mcq' ? (
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const answered = Boolean(currentAttempt?.answered);
                const isSelected = currentAttempt?.selectedOptionIndex === idx;
                const isRightOption = idx === currentQuestion.correctIndex;
                const letter = String.fromCharCode(65 + idx);
                const arabicOpt = isArabicDominant(opt);

                let stateClasses = 'studio-card-interactive bg-surface';
                if (answered) {
                  if (isRightOption) {
                    stateClasses = 'border-success bg-success-tint/60';
                  } else if (isSelected && !isRightOption) {
                    stateClasses = 'border-danger bg-danger-tint/60';
                  } else {
                    stateClasses = 'bg-surface-muted/70 border-border-hairline cursor-default';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleMcqAnswer(currentQuestion, idx)}
                    aria-pressed={isSelected}
                    className={`studio-card w-full min-h-[48px] p-3.5 sm:p-4 flex items-center justify-between gap-3 text-start ${stateClasses}`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-extrabold tabular-nums ${
                          answered && isRightOption
                            ? 'border-success bg-success text-white'
                            : answered && isSelected && !isRightOption
                              ? 'border-danger bg-danger text-white'
                              : answered
                                ? 'border-border-strong bg-surface text-ink-muted'
                                : 'border-border-strong bg-surface-muted text-ink'
                        }`}
                      >
                        {letter}
                      </span>
                      <span
                        dir={arabicOpt ? 'rtl' : 'ltr'}
                        className={`text-sm sm:text-base font-semibold flex-1 text-start ${
                          answered && !isRightOption && !isSelected
                            ? 'text-ink-muted'
                            : 'text-ink'
                        } ${arabicOpt ? '' : 'font-latin'}`}
                      >
                        <bdi dir={arabicOpt ? 'rtl' : 'ltr'}>{opt}</bdi>
                      </span>
                    </div>

                    {answered && isRightOption ? (
                      <CheckCircle2 className="h-5 w-5 text-success shrink-0" aria-hidden="true" />
                    ) : answered && isSelected && !isRightOption ? (
                      <XCircle className="h-5 w-5 text-danger shrink-0" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* 2. FIX Renderer */}
          {currentQuestion.type === 'fix' ? (
            <div className="space-y-3">
              <div className="rounded-xl border border-danger-border bg-danger-tint/45 p-3.5 space-y-1">
                <span className="text-xs font-bold text-danger block">
                  الجملة التي تحتاج تصحيحاً:
                </span>
                <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin text-start">
                  <bdi dir="ltr">{currentQuestion.incorrectSentence}</bdi>
                </p>
              </div>

              <div>
                <label
                  htmlFor={`fix-input-${currentQuestion.id}`}
                  className="block text-xs font-bold text-ink-muted mb-1.5"
                >
                  اكتب الجملة الصحيحة بالإنجليزية:
                </label>
                <textarea
                  id={`fix-input-${currentQuestion.id}`}
                  dir="ltr"
                  rows={2}
                  value={draftText}
                  disabled={Boolean(currentAttempt?.answered)}
                  onChange={(e) => setDraftText(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      !e.shiftKey &&
                      !currentAttempt?.answered &&
                      draftText.trim()
                    ) {
                      e.preventDefault();
                      handleCheckFix(currentQuestion);
                    }
                  }}
                  placeholder="Type the corrected English sentence..."
                  className="studio-input text-sm sm:text-base font-latin text-start"
                />
              </div>

              {!currentAttempt?.answered ? (
                <button
                  type="button"
                  disabled={!draftText.trim()}
                  onClick={() => handleCheckFix(currentQuestion)}
                  className="studio-btn studio-btn-primary min-h-[44px] px-4 text-sm"
                >
                  تحقق من التصحيح
                </button>
              ) : (
                <div className="rounded-xl border border-success-border bg-success-tint/55 p-4 space-y-2">
                  <span className="text-xs font-extrabold text-success block">التصحيح النموذجي:</span>
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin text-start">
                      <bdi dir="ltr">{currentQuestion.modelCorrection}</bdi>
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish(currentQuestion.modelCorrection, {
                          accent: effectiveAudio.accent,
                          rate: effectiveAudio.rate,
                          voicePreference,
                          preferredVoiceName: effectiveAudio.preferredVoiceName,
                        })
                      }
                      className="studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0 bg-surface"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>اسمع الصواب</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* 3. FILL Renderer */}
          {currentQuestion.type === 'fill' ? (
            <div className="space-y-4">
              {/* Interactive Sentence with Clickable Blank Slots */}
              <div
                dir="ltr"
                className="rounded-xl border border-border-hairline bg-surface-muted/70 p-4 text-start text-base sm:text-lg font-semibold text-ink font-latin leading-loose"
              >
                {currentQuestion.sentenceTemplate.split('___').map((part, idx, arr) => {
                  const slotVal = draftSlots[idx] ?? '';
                  const isBlankAfter = idx < arr.length - 1;
                  const isSlotActive = !currentAttempt?.answered && activeSlotIdx === idx;
                  return (
                    <Fragment key={idx}>
                      <span>{part}</span>
                      {isBlankAfter ? (
                        <button
                          type="button"
                          disabled={Boolean(currentAttempt?.answered)}
                          onClick={() => {
                            if (slotVal) {
                              handleClearFillSlot(idx, currentQuestion);
                            } else {
                              setActiveSlotIdx(idx);
                            }
                          }}
                          aria-label={`الفراغ رقم ${idx + 1}${slotVal ? `: ${slotVal} (اضغط للمسح)` : ''}`}
                          className={`mx-1.5 inline-flex min-h-[38px] min-w-[5.5rem] items-center justify-center rounded-lg border-2 px-2.5 py-1 text-sm font-bold transition ${
                            slotVal
                              ? currentAttempt?.answered
                                ? currentAttempt.isCorrect
                                  ? 'border-success bg-success-tint text-success'
                                  : 'border-danger bg-danger-tint text-danger'
                                : 'border-primary bg-primary-tint text-primary'
                              : isSlotActive
                                ? 'border-primary bg-surface text-primary ring-2 ring-primary/25'
                                : 'border-dashed border-border-strong bg-surface text-ink-muted'
                          }`}
                        >
                          {slotVal || `___ (${idx + 1})`}
                        </button>
                      ) : null}
                    </Fragment>
                  );
                })}
              </div>

              {/* Word Bank Tap Chips */}
              {currentQuestion.wordBank && currentQuestion.wordBank.length > 0 ? (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-ink-muted block">
                    اضغط على الكلمات لملء الفراغات بالترتيب (أو اضغط على الفراغ لمسحه):
                  </span>
                  <div dir="ltr" className="flex flex-wrap gap-2">
                    {currentQuestion.wordBank.map((word, idx) => (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={Boolean(currentAttempt?.answered)}
                        onClick={() => handleTapWordChip(word, currentQuestion)}
                        className="studio-btn min-h-[40px] text-sm font-latin py-1.5 px-3.5"
                      >
                        <bdi dir="ltr">{word}</bdi>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Optional direct keyboard typing fallback */}
              <div>
                <label
                  htmlFor={`fill-input-${currentQuestion.id}`}
                  className="block text-xs font-bold text-ink-muted mb-1"
                >
                  أو اكتب كلمات الفراغات مفصولة بمسافة:
                </label>
                <input
                  id={`fill-input-${currentQuestion.id}`}
                  type="text"
                  dir="ltr"
                  disabled={Boolean(currentAttempt?.answered)}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === 'Enter' &&
                      !currentAttempt?.answered &&
                      (draftSlots.some(Boolean) || draftText.trim())
                    ) {
                      e.preventDefault();
                      handleCheckFill(currentQuestion);
                    }
                  }}
                  placeholder={draftSlots.filter(Boolean).join(' ') || 'Type missing words...'}
                  className="studio-input text-sm font-latin text-start"
                />
              </div>

              {!currentAttempt?.answered ? (
                <button
                  type="button"
                  disabled={!draftSlots.some(Boolean) && !draftText.trim()}
                  onClick={() => handleCheckFill(currentQuestion)}
                  className="studio-btn studio-btn-primary min-h-[44px] px-4 text-sm"
                >
                  تحقق من الإجابة
                </button>
              ) : (
                <div className="rounded-xl border border-success-border bg-success-tint/55 p-4 space-y-2">
                  <span className="text-xs font-extrabold text-success block">الإجابة الصحيحة:</span>
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin text-start">
                      <bdi dir="ltr">{currentQuestion.correctAnswer}</bdi>
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish(currentQuestion.correctAnswer, {
                          accent: effectiveAudio.accent,
                          rate: effectiveAudio.rate,
                          voicePreference,
                          preferredVoiceName: effectiveAudio.preferredVoiceName,
                        })
                      }
                      className="studio-btn min-h-[40px] text-xs py-1.5 px-3 shrink-0 bg-surface"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>اسمع الإجابة</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* 4. INTERVIEW_PROMPT Renderer */}
          {currentQuestion.type === 'interview_prompt' ? (
            <div className="space-y-4">
              {/* English Oral Practice Timer & Framework Header (No Arabic leaks by default) */}
              <div
                dir="ltr"
                className="rounded-xl border border-primary-border bg-primary-tint/50 p-4 space-y-2 text-start"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary font-latin">
                    Speaking / Writing Practice
                    {currentQuestion.framework
                      ? ` (${currentQuestion.framework} framework)`
                      : ''}
                  </span>

                  {/* 60-Second Oral Practice Timer */}
                  <div className="flex items-center gap-2">
                    <span className="studio-badge bg-surface text-ink border-border-strong tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <bdi dir="ltr">{timerSeconds}s</bdi>
                    </span>
                    <button
                      type="button"
                      onClick={() => setTimerRunning((prev) => !prev)}
                      className="studio-btn min-h-[40px] text-xs py-1.5 px-3 bg-surface"
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>إيقاف</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>مؤقت التحدث</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSeconds(60);
                      }}
                      aria-label="إعادة ضبط المؤقت"
                      className="studio-btn studio-btn-ghost min-h-[40px] min-w-[40px] text-xs p-2"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* User Draft Textarea */}
              <div className="space-y-2">
                <label
                  htmlFor={`prompt-input-${currentQuestion.id}`}
                  className="block text-xs font-bold text-ink-muted"
                >
                  اكتب إجابتك بالإنجليزية (أو تدرّب على نطقها بصوت مسموع بالمؤقت أعلاه ثم دوّن أهم الجمل):
                </label>
                <textarea
                  id={`prompt-input-${currentQuestion.id}`}
                  dir="ltr"
                  rows={4}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Write your English answer here..."
                  className="studio-input text-sm sm:text-base font-latin text-start"
                />

                {currentQuestion.sampleKeywords && currentQuestion.sampleKeywords.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-ink-muted">كلمات مفتاحية مقترحة:</span>
                    {currentQuestion.sampleKeywords.map((kw) => {
                      const used = normalizeAnswerText(draftText).includes(
                        normalizeAnswerText(kw),
                      );
                      return (
                        <span
                          key={kw}
                          dir="ltr"
                          className={`studio-badge font-latin text-xs ${
                            used
                              ? 'bg-success-tint text-success border-success-border'
                              : 'bg-surface-muted text-ink-muted border-border-hairline'
                          }`}
                        >
                          <bdi dir="ltr">{kw}</bdi>
                        </span>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* Reveal Model Answer & Self-Check Rubric */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowModelAnswer((prev) => !prev)}
                  className="studio-btn min-h-[44px] text-sm"
                >
                  <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>
                    {showModelAnswer ? 'إخفاء الإجابة النموذجية' : 'مقارنة مع الإجابة النموذجية'}
                  </span>
                </button>
              </div>

              {showModelAnswer ? (
                <div className="rounded-xl border border-border-strong bg-surface-muted/60 p-4 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-primary block">
                        الإجابة النموذجية (<bdi dir="ltr">Model Answer</bdi>):
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          speakEnglish(currentQuestion.modelAnswerEn, {
                            accent: effectiveAudio.accent,
                            rate: effectiveAudio.rate,
                            voicePreference,
                            preferredVoiceName: effectiveAudio.preferredVoiceName,
                          })
                        }
                        className="studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0 bg-surface"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span>اسمع الإجابة بصوت المعلمة</span>
                      </button>
                    </div>
                    <p
                      dir="ltr"
                      className="rounded-lg bg-surface p-3 border border-border-hairline text-sm sm:text-base font-medium text-ink font-latin text-start leading-relaxed"
                    >
                      <bdi dir="ltr">{currentQuestion.modelAnswerEn}</bdi>
                    </p>
                    {currentQuestion.modelAnswerAr ? (
                      <p className="text-xs sm:text-sm text-ink-muted px-1">
                        <strong>الترجمة: </strong>
                        {currentQuestion.modelAnswerAr}
                      </p>
                    ) : null}
                  </div>

                  {/* Rubric Checklist */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-ink block">
                      قائمة التحقق الذاتي (Rubric):
                    </span>
                    <ul className="space-y-2">
                      {currentQuestion.rubricItemsAr.map((item, idx) => {
                        const checked = rubricChecks[idx] ?? false;
                        return (
                          <li key={idx}>
                            <label className="flex items-center gap-2.5 min-h-[36px] text-xs sm:text-sm text-ink cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setRubricChecks((prev) => {
                                    const next = [...prev];
                                    next[idx] = !next[idx];
                                    return next;
                                  })
                                }
                                className="h-4 w-4 accent-primary rounded"
                              />
                              <span>{item}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {/* Readiness Self-Rating (1 to 5) */}
                  <div className="space-y-2 border-t border-border-hairline pt-3">
                    <span className="text-xs font-bold text-ink block">
                      قيّم جاهزيتك في هذا السؤال (٣ فما فوق يُحتسب كاجتياز):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { score: 1, label: '١ · أحتاج إعادة' },
                        { score: 2, label: '٢ · مقبول' },
                        { score: 3, label: '٣ · جيد' },
                        { score: 4, label: '٤ · واثق' },
                        { score: 5, label: '٥ · متقن وجاهز!' },
                      ].map((lvl) => (
                        <button
                          key={lvl.score}
                          type="button"
                          aria-pressed={selfRating === lvl.score}
                          onClick={() => handleSaveInterviewPrompt(currentQuestion, lvl.score)}
                          className={`studio-btn min-h-[44px] sm:min-h-[40px] text-xs py-1.5 px-3 tabular-nums ${
                            selfRating === lvl.score ? 'is-selected' : ''
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Instant Per-Question Arabic Feedback & Explanation */}
          {currentAttempt?.answered ? (
            <div
              role="status"
              className={`rounded-xl border border-s-4 p-4 space-y-1.5 ${
                currentAttempt.isCorrect
                  ? 'border-success-border border-s-success bg-success-tint/60'
                  : 'border-danger-border border-s-danger bg-danger-tint/55'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {currentAttempt.isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-success shrink-0" aria-hidden="true" />
                    <span className="text-success">
                      {currentQuestion.type === 'interview_prompt'
                        ? 'تم تسجيل تدريبك وحفظ تقييم جاهزيتك!'
                        : 'إجابة صحيحة! أحسنت.'}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-danger shrink-0" aria-hidden="true" />
                    <span className="text-danger">
                      {currentQuestion.type === 'interview_prompt'
                        ? 'تم حفظ محاولتك — راجع الإجابة النموذجية وحاول مجدداً لرفع الجاهزية.'
                        : 'تحتاج هذه النقطة إلى مراجعة — اطلع على الشرح أدناه:'}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs sm:text-sm text-ink leading-relaxed">
                {currentQuestion.explanationAr}
              </p>
            </div>
          ) : null}

          {/* Navigation Footer (RTL-aware Arrows — Strict Sequential Step Lock) */}
          <div
            data-tour="quiz-footer-nav"
            className="space-y-3 border-t border-border-hairline pt-4"
          >
            {!currentAttempt?.answered ? (
              <p className="text-xs font-bold text-warning-hover flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {currentQuestion.type === 'interview_prompt'
                    ? 'اكتب إجابتك بالإنجليزية ثم افتح «مقارنة مع الإجابة النموذجية» واختر تقييمك (١–٥) للانتقال للسؤال التالي.'
                    : 'أجب وتحقق من هذا السؤال أولاً للانتقال للسؤال التالي.'}
                </span>
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="studio-btn min-h-[44px] py-2 px-4 text-sm"
              >
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>السؤال السابق</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {currentIndex < activeQuestions.length - 1 ? (
                  <button
                    type="button"
                    disabled={!currentAttempt?.answered}
                    onClick={() =>
                      setCurrentIndex((prev) => Math.min(activeQuestions.length - 1, prev + 1))
                    }
                    className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-sm"
                  >
                    {!currentAttempt?.answered ? (
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span>السؤال التالي</span>
                    <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                ) : null}

                <button
                  type="button"
                  disabled={answeredCount < activeQuestions.length}
                  onClick={finalizeAndPersistQuiz}
                  className={`studio-btn min-h-[44px] py-2 px-4 text-sm ${
                    currentIndex === activeQuestions.length - 1 &&
                    answeredCount === activeQuestions.length
                      ? 'studio-btn-primary'
                      : ''
                  }`}
                >
                  {answeredCount < activeQuestions.length ? (
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    إنهاء وحفظ النتيجة ({answeredCount}/{activeQuestions.length})
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default QuizEngine;
