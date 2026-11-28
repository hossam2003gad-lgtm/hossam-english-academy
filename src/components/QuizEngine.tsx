import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  FileText,
  GraduationCap,
  Headphones,
  Layers,
  Lock,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import type {
  AppState,
  AudioSettings,
  CapstoneExamProgress,
  FillQuestion,
  FixQuestion,
  InterviewPromptQuestion,
  McqQuestion,
  PeriodicCheckpointProgress,
  Quiz,
  QuizProgress,
  QuizQuestion,
} from '@/types/coach';
import {
  CAPSTONE_LEVEL_EXAMS,
  PERIODIC_CHECKPOINT_QUIZZES,
  QUIZZES,
  type CapstoneLevelExam,
  type PeriodicCheckpointQuiz,
} from '@/data/quizzes';
import {
  getSelectedVoiceLabelAr,
  playFeedbackTone,
  speakEnglish,
  stopSpeaking,
} from '@/utils/audio';
import { requestAiTutorChat } from '@/utils/aiTutor';
import { isCapstoneUnlocked, isCheckpointUnlocked } from '@/utils/scheduler';
import { EnglishQuestionHeader } from '@/components/EnglishQuestionHeader';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startQuizGuidedTour,
} from '@/utils/guidedTour';

export type AssessmentPyramidMode = 'units' | 'checkpoints' | 'capstone';

export interface QuizEngineProps {
  quizzes?: Quiz[];
  activeQuizId?: string;
  quizProgress: Record<string, QuizProgress>;
  audio?: AudioSettings;
  onSelectQuiz?: (quizId: string) => void;
  onSaveQuizProgress: (progress: QuizProgress) => void;
  onCompleteLinkedTask?: (quizId: string) => void;
  onClose?: () => void;
  // --- New Optional v2 Props ---
  appState?: AppState;
  checkpoints?: PeriodicCheckpointQuiz[];
  checkpointProgress?: Record<string, PeriodicCheckpointProgress>;
  capstoneExams?: CapstoneLevelExam[];
  capstoneProgress?: Record<string, CapstoneExamProgress>;
  initialAssessmentMode?: AssessmentPyramidMode;
  activeCheckpointId?: string;
  activeCapstoneId?: string;
  onSelectCheckpoint?: (checkpointId: string) => void;
  onSaveCheckpointProgress?: (progress: PeriodicCheckpointProgress) => void;
  onSelectCapstoneExam?: (examId: string) => void;
  onSaveCapstoneProgress?: (progress: CapstoneExamProgress) => void;
  learnerName?: string;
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

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function isArabicDominant(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function isEditableQuizTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === 'SELECT') return true;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    return !(target as HTMLInputElement | HTMLTextAreaElement).disabled;
  }
  return Boolean(target.closest('[contenteditable="true"]'));
}

function isInteractiveQuizControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const interactive = target.closest(
    'button, a, summary, [role="button"], [role="tab"], [role="link"]',
  );
  if (!interactive) return false;
  if (interactive instanceof HTMLButtonElement && interactive.disabled) {
    return false;
  }
  return interactive.getAttribute('aria-disabled') !== 'true';
}

function KeycapHint({
  label,
  onPrimary = false,
}: {
  label: string;
  onPrimary?: boolean;
}) {
  return (
    <kbd
      dir="ltr"
      className={
        onPrimary
          ? 'inline-flex items-center rounded border border-white/35 bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-current shrink-0'
          : 'inline-flex items-center rounded border border-border-strong bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-ink-muted shrink-0'
      }
    >
      {label}
    </kbd>
  );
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

function getQuestionEnText(q: QuizQuestion): string {
  if (q.promptEn?.trim()) return q.promptEn;
  if (q.type === 'fix') return `Correct the error in: "${q.incorrectSentence}"`;
  if (q.type === 'fill') return `Complete the English sentence: "${q.sentenceTemplate}"`;
  return q.promptAr;
}

function getQuestionHintEnText(q: QuizQuestion): string | undefined {
  if (q.hintEn?.trim()) return q.hintEn;
  if (q.type === 'interview_prompt' && q.sampleKeywords?.length) {
    return `Write a natural answer using key terms: ${q.sampleKeywords.join(', ')}.`;
  }
  return undefined;
}

function evaluateOralResponseDeterministic(
  exam: CapstoneLevelExam,
  turnOneText: string,
  turnTwoText: string,
): {
  oralPct: number;
  criteriaMet: boolean[];
  feedbackAr: string;
} {
  const combined = `${turnOneText} ${turnTwoText}`.trim();
  const words = combined
    .split(/\s+/)
    .map((w) => w.trim())
    .filter(Boolean);
  const norm = normalizeAnswerText(combined);
  const modelWords = normalizeAnswerText(exam.oralDiscussionRubric.modelResponseEn)
    .split(/\s+/)
    .filter((w) => w.length >= 3);
  const uniqueModelTokens = Array.from(new Set(modelWords));
  const matchedModelTokens = uniqueModelTokens.filter((tok) => norm.includes(tok));

  const hasTwoTurns =
    turnOneText.trim().length >= 12 && turnTwoText.trim().length >= 8;
  const wordCoverage = Math.min(1, words.length / 24);
  const vocabCoverage =
    uniqueModelTokens.length > 0
      ? Math.min(1, matchedModelTokens.length / Math.min(8, uniqueModelTokens.length))
      : 0.5;
  const hasSentencePunctuation = /[.!?]/.test(combined) || words.length >= 14;

  const criteria = exam.oralDiscussionRubric.rubricCriteria;
  const criteriaMet = criteria.map((_, idx) => {
    if (idx === 0) return words.length >= 8;
    if (idx === 1) return hasTwoTurns || words.length >= 16;
    if (idx === 2) return vocabCoverage >= 0.3;
    return hasSentencePunctuation && words.length >= 12;
  });

  const weightedCriteriaScore = criteria.reduce((sum, crit, idx) => {
    return sum + (criteriaMet[idx] ? crit.weightPct : crit.weightPct * 0.35);
  }, 0);
  const totalWeight = criteria.reduce((sum, crit) => sum + crit.weightPct, 0) || 100;
  const baseRubricPct = Math.round((weightedCriteriaScore / totalWeight) * 100);
  const lengthAdjustment = Math.round(wordCoverage * 15);
  const oralPct =
    words.length < 4
      ? 25
      : Math.max(40, Math.min(98, Math.round(baseRubricPct * 0.85 + lengthAdjustment)));

  const feedbackAr =
    oralPct >= exam.oralDiscussionRubric.passingRubricScorePct
      ? `أداء شفهي ممتاز (${oralPct}%)! غطيت محاور المحادثة بوضوح وربطت الجمل بشكل طبيعي.`
      : `محاولة جيدة (${oralPct}%) — وسّع إجابتك في الجولتين وأضف تفاصيل أكثر لتتجاوز ${exam.oralDiscussionRubric.passingRubricScorePct}%.`;

  return { oralPct, criteriaMet, feedbackAr };
}

interface QuestionInteractionCardProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  attempt?: QuestionAttempt;
  effectiveAudio: AudioSettings;
  draftText: string;
  draftSlots: string[];
  activeSlotIdx: number;
  showModelAnswer: boolean;
  rubricChecks: boolean[];
  selfRating: number;
  timerSeconds: number;
  timerRunning: boolean;
  onChangeDraftText: (val: string) => void;
  onSetActiveSlotIdx: (idx: number) => void;
  onToggleModelAnswer: () => void;
  onToggleRubricCheck: (idx: number) => void;
  onToggleTimerRunning: () => void;
  onResetTimer: () => void;
  onAnswerMcq: (q: McqQuestion, idx: number) => void;
  onCheckFix: (q: FixQuestion) => void;
  onTapWordChip: (word: string, q: FillQuestion) => void;
  onClearFillSlot: (slotIdx: number, q: FillQuestion) => void;
  onCheckFill: (q: FillQuestion) => void;
  onSaveInterviewPrompt: (q: InterviewPromptQuestion, rating: number) => void;
}

function QuestionInteractionCard({
  question,
  questionIndex,
  totalQuestions,
  attempt,
  effectiveAudio,
  draftText,
  draftSlots,
  activeSlotIdx,
  showModelAnswer,
  rubricChecks,
  selfRating,
  timerSeconds,
  timerRunning,
  onChangeDraftText,
  onSetActiveSlotIdx,
  onToggleModelAnswer,
  onToggleRubricCheck,
  onToggleTimerRunning,
  onResetTimer,
  onAnswerMcq,
  onCheckFix,
  onTapWordChip,
  onClearFillSlot,
  onCheckFill,
  onSaveInterviewPrompt,
}: QuestionInteractionCardProps) {
  const voicePreference = effectiveAudio.voicePreference ?? 'female';

  return (
    <div className="space-y-5">
      {/* Question Type & Meta */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="studio-badge bg-surface-muted text-ink border-border-strong tabular-nums">
            السؤال {questionIndex + 1} من {totalQuestions}
          </span>
          <span className="studio-badge bg-primary-tint text-primary border-primary-border">
            {question.type === 'mcq'
              ? 'اختيار من متعدد'
              : question.type === 'fix'
                ? 'صحح الخطأ'
                : question.type === 'fill'
                  ? 'أكمل الفراغات'
                  : 'سؤال تحدث وكتابة عملي'}
          </span>
        </div>
      </div>

      {/* Strict English-Only Question Header + On-Demand Read / English Hint / Arabic Help */}
      <EnglishQuestionHeader
        questionNumberLabel={`Q${questionIndex + 1}.`}
        questionEn={getQuestionEnText(question)}
        promptAr={question.promptAr}
        hintEn={getQuestionHintEnText(question)}
        hintAr={question.hintAr}
        extraArabicNotes={
          question.type === 'interview_prompt' ? question.keyPointsAr : undefined
        }
        skillTag={question.skillTag}
        audio={effectiveAudio}
        resetKey={question.id}
      />

      {/* 1. MCQ Renderer */}
      {question.type === 'mcq' ? (
        <div className="space-y-2.5">
          {question.options.map((opt, idx) => {
            const answered = Boolean(attempt?.answered);
            const isSelected = attempt?.selectedOptionIndex === idx;
            const isRightOption = idx === question.correctIndex;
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
                onClick={() => onAnswerMcq(question, idx)}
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
                ) : !answered && idx < 4 ? (
                  <KeycapHint label={String(idx + 1)} />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* 2. FIX Renderer */}
      {question.type === 'fix' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-danger-border bg-danger-tint/45 p-3.5 space-y-1">
            <span className="text-xs font-bold text-danger block">
              الجملة التي تحتاج تصحيحاً:
            </span>
            <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin text-start">
              <bdi dir="ltr">{question.incorrectSentence}</bdi>
            </p>
          </div>

          <div>
            <label
              htmlFor={`fix-input-${question.id}`}
              className="block text-xs font-bold text-ink-muted mb-1.5"
            >
              اكتب الجملة الصحيحة بالإنجليزية:
            </label>
            <textarea
              id={`fix-input-${question.id}`}
              dir="ltr"
              rows={2}
              value={draftText}
              disabled={Boolean(attempt?.answered)}
              onChange={(e) => onChangeDraftText(e.target.value)}
              onKeyDown={(e) => {
                if (
                  !e.nativeEvent.isComposing &&
                  e.key === 'Enter' &&
                  !e.shiftKey &&
                  !attempt?.answered &&
                  draftText.trim()
                ) {
                  e.preventDefault();
                  onCheckFix(question);
                }
              }}
              placeholder="Type the corrected English sentence..."
              className="studio-input text-sm sm:text-base font-latin text-start"
            />
          </div>

          {!attempt?.answered ? (
            <button
              type="button"
              disabled={!draftText.trim()}
              onClick={() => onCheckFix(question)}
              className="studio-btn studio-btn-primary min-h-[44px] px-4 text-sm"
            >
              تحقق من التصحيح
            </button>
          ) : (
            <div className="rounded-xl border border-success-border bg-success-tint/55 p-4 space-y-2">
              <span className="text-xs font-extrabold text-success block">التصحيح النموذجي:</span>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin text-start">
                  <bdi dir="ltr">{question.modelCorrection}</bdi>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    speakEnglish(question.modelCorrection, {
                      accent: effectiveAudio.accent,
                      rate: effectiveAudio.rate,
                      voicePreference,
                      preferredVoiceName: effectiveAudio.preferredVoiceName,
                      preferredNeuralVoiceId: effectiveAudio.preferredNeuralVoiceId,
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
      {question.type === 'fill' ? (
        <div className="space-y-4">
          <div
            dir="ltr"
            className="rounded-xl border border-border-hairline bg-surface-muted/70 p-4 text-start text-base sm:text-lg font-semibold text-ink font-latin leading-loose"
          >
            {question.sentenceTemplate.split('___').map((part, idx, arr) => {
              const slotVal = draftSlots[idx] ?? '';
              const isBlankAfter = idx < arr.length - 1;
              const isSlotActive = !attempt?.answered && activeSlotIdx === idx;
              return (
                <Fragment key={idx}>
                  <span>{part}</span>
                  {isBlankAfter ? (
                    <button
                      type="button"
                      disabled={Boolean(attempt?.answered)}
                      onClick={() => {
                        if (slotVal) {
                          onClearFillSlot(idx, question);
                        } else {
                          onSetActiveSlotIdx(idx);
                        }
                      }}
                      aria-label={`الفراغ رقم ${idx + 1}${slotVal ? `: ${slotVal} (اضغط للمسح)` : ''}`}
                      className={`mx-1.5 inline-flex min-h-[38px] min-w-[5.5rem] items-center justify-center rounded-lg border-2 px-2.5 py-1 text-sm font-bold transition ${
                        slotVal
                          ? attempt?.answered
                            ? attempt.isCorrect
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

          {question.wordBank && question.wordBank.length > 0 ? (
            <div className="space-y-2">
              <span className="text-xs font-bold text-ink-muted block">
                اضغط على الكلمات لملء الفراغات بالترتيب (أو اضغط على الفراغ لمسحه):
              </span>
              <div dir="ltr" className="flex flex-wrap gap-2">
                {question.wordBank.map((word, idx) => (
                  <button
                    key={`${word}-${idx}`}
                    type="button"
                    disabled={Boolean(attempt?.answered)}
                    onClick={() => onTapWordChip(word, question)}
                    className="studio-btn min-h-[40px] text-sm font-latin py-1.5 px-3.5"
                  >
                    <bdi dir="ltr">{word}</bdi>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <label
              htmlFor={`fill-input-${question.id}`}
              className="block text-xs font-bold text-ink-muted mb-1"
            >
              أو اكتب كلمات الفراغات مفصولة بمسافة:
            </label>
            <input
              id={`fill-input-${question.id}`}
              type="text"
              dir="ltr"
              disabled={Boolean(attempt?.answered)}
              value={draftText}
              onChange={(e) => onChangeDraftText(e.target.value)}
              onKeyDown={(e) => {
                if (
                  !e.nativeEvent.isComposing &&
                  e.key === 'Enter' &&
                  !attempt?.answered &&
                  (draftSlots.some(Boolean) || draftText.trim())
                ) {
                  e.preventDefault();
                  onCheckFill(question);
                }
              }}
              placeholder={draftSlots.filter(Boolean).join(' ') || 'Type missing words...'}
              className="studio-input text-sm font-latin text-start"
            />
          </div>

          {!attempt?.answered ? (
            <button
              type="button"
              disabled={!draftSlots.some(Boolean) && !draftText.trim()}
              onClick={() => onCheckFill(question)}
              className="studio-btn studio-btn-primary min-h-[44px] px-4 text-sm"
            >
              تحقق من الإجابة
            </button>
          ) : (
            <div className="rounded-xl border border-success-border bg-success-tint/55 p-4 space-y-2">
              <span className="text-xs font-extrabold text-success block">الإجابة الصحيحة:</span>
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <p dir="ltr" className="text-sm sm:text-base font-bold text-ink font-latin text-start">
                  <bdi dir="ltr">{question.correctAnswer}</bdi>
                </p>
                <button
                  type="button"
                  onClick={() =>
                    speakEnglish(question.correctAnswer, {
                      accent: effectiveAudio.accent,
                      rate: effectiveAudio.rate,
                      voicePreference,
                      preferredVoiceName: effectiveAudio.preferredVoiceName,
                      preferredNeuralVoiceId: effectiveAudio.preferredNeuralVoiceId,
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
      {question.type === 'interview_prompt' ? (
        <div className="space-y-4">
          <div
            dir="ltr"
            className="rounded-xl border border-primary-border bg-primary-tint/50 p-4 space-y-2 text-start"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-primary font-latin">
                Speaking / Writing Practice
                {question.framework ? ` (${question.framework} framework)` : ''}
              </span>

              <div className="flex items-center gap-2">
                <span className="studio-badge bg-surface text-ink border-border-strong tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <bdi dir="ltr">{timerSeconds}s</bdi>
                </span>
                <button
                  type="button"
                  onClick={onToggleTimerRunning}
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
                  onClick={onResetTimer}
                  aria-label="إعادة ضبط المؤقت"
                  className="studio-btn studio-btn-ghost min-h-[40px] min-w-[40px] text-xs p-2"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor={`prompt-input-${question.id}`}
              className="block text-xs font-bold text-ink-muted"
            >
              اكتب إجابتك بالإنجليزية (أو تدرّب على نطقها بالمؤقت أعلاه ثم دوّن أهم الجمل):
            </label>
            <textarea
              id={`prompt-input-${question.id}`}
              dir="ltr"
              rows={4}
              value={draftText}
              onChange={(e) => onChangeDraftText(e.target.value)}
              placeholder="Write your English answer here..."
              className="studio-input text-sm sm:text-base font-latin text-start"
            />

            {question.sampleKeywords && question.sampleKeywords.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-ink-muted">كلمات مفتاحية مقترحة:</span>
                {question.sampleKeywords.map((kw) => {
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

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleModelAnswer}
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
                      speakEnglish(question.modelAnswerEn, {
                        accent: effectiveAudio.accent,
                        rate: effectiveAudio.rate,
                        voicePreference,
                        preferredVoiceName: effectiveAudio.preferredVoiceName,
                        preferredNeuralVoiceId: effectiveAudio.preferredNeuralVoiceId,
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
                  <bdi dir="ltr">{question.modelAnswerEn}</bdi>
                </p>
                {question.modelAnswerAr ? (
                  <p className="text-xs sm:text-sm text-ink-muted px-1">
                    <strong>الترجمة: </strong>
                    {question.modelAnswerAr}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold text-ink block">
                  قائمة التحقق الذاتي (<bdi dir="ltr">Rubric</bdi>):
                </span>
                <ul className="space-y-2">
                  {question.rubricItemsAr.map((item, idx) => {
                    const checked = rubricChecks[idx] ?? false;
                    return (
                      <li key={idx}>
                        <label className="flex items-center gap-2.5 min-h-[36px] text-xs sm:text-sm text-ink cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleRubricCheck(idx)}
                            className="h-4 w-4 accent-primary rounded"
                          />
                          <span>{item}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>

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
                      onClick={() => onSaveInterviewPrompt(question, lvl.score)}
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
      {attempt?.answered ? (
        <div
          role="status"
          className={`rounded-xl border border-s-4 p-4 space-y-1.5 ${
            attempt.isCorrect
              ? 'border-success-border border-s-success bg-success-tint/60'
              : 'border-danger-border border-s-danger bg-danger-tint/55'
          }`}
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            {attempt.isCorrect ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-success shrink-0" aria-hidden="true" />
                <span className="text-success">
                  {question.type === 'interview_prompt'
                    ? 'تم تسجيل تدريبك وحفظ تقييم جاهزيتك!'
                    : 'إجابة صحيحة! أحسنت.'}
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 text-danger shrink-0" aria-hidden="true" />
                <span className="text-danger">
                  {question.type === 'interview_prompt'
                    ? 'تم حفظ محاولتك — راجع الإجابة النموذجية وحاول مجدداً لرفع الجاهزية.'
                    : 'تحتاج هذه النقطة إلى مراجعة — اطلع على الشرح أدناه:'}
                </span>
              </>
            )}
          </div>
          <p className="text-xs sm:text-sm text-ink leading-relaxed">
            {question.explanationAr}
          </p>
        </div>
      ) : null}
    </div>
  );
}

// ===========================================================================
// 4-Section Level Capstone Exam Runner (Listening + Reading + Oral AI + Written)
// ===========================================================================

interface CapstoneMcqSectionStepperProps {
  questions: McqQuestion[];
  questionIdx: number;
  onChangeIdx: (idx: number) => void;
  attempts: Record<string, QuestionAttempt>;
  onAnswer: (q: McqQuestion, optIdx: number) => void;
  prefix: 'L' | 'R';
  effectiveAudio: AudioSettings;
}

function CapstoneMcqSectionStepper({
  questions,
  questionIdx,
  onChangeIdx,
  attempts,
  onAnswer,
  prefix,
  effectiveAudio,
}: CapstoneMcqSectionStepperProps) {
  const safeIdx = Math.max(0, Math.min(questionIdx, Math.max(0, questions.length - 1)));
  const q = questions[safeIdx];
  if (!q) return null;

  const firstUnanswered = questions.findIndex((item) => !attempts[item.id]?.answered);
  const furthestUnlocked = firstUnanswered === -1 ? questions.length - 1 : firstUnanswered;
  const att = attempts[q.id];
  const answered = Boolean(att?.answered);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums text-xs">
          السؤال {safeIdx + 1} من {questions.length}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {questions.map((item, idx) => {
            const itemAtt = attempts[item.id];
            const locked = idx > furthestUnlocked;
            return (
              <button
                key={item.id}
                type="button"
                disabled={locked}
                data-locked={locked ? 'true' : undefined}
                onClick={() => onChangeIdx(idx)}
                className={`studio-btn min-h-[36px] min-w-[38px] py-1 px-2.5 text-xs font-bold tabular-nums ${
                  itemAtt?.answered
                    ? itemAtt.isCorrect
                      ? 'bg-success-tint text-success border-success-border'
                      : 'bg-danger-tint text-danger border-danger-border'
                    : idx === safeIdx
                      ? 'studio-btn-primary'
                      : ''
                }`}
              >
                {locked ? <Lock className="h-3 w-3" aria-hidden="true" /> : null}
                <span>{idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-border-hairline bg-surface p-4 space-y-3">
        <EnglishQuestionHeader
          compact
          questionNumberLabel={`${prefix}${safeIdx + 1}.`}
          questionEn={getQuestionEnText(q)}
          promptAr={q.promptAr}
          hintEn={q.hintEn}
          audio={effectiveAudio}
          resetKey={q.id}
        />

        <div className="space-y-2">
          {q.options.map((opt, optIdx) => {
            const isSelected = att?.selectedOptionIndex === optIdx;
            const isRight = optIdx === q.correctIndex;
            return (
              <button
                key={optIdx}
                type="button"
                disabled={answered}
                onClick={() => onAnswer(q, optIdx)}
                className={`studio-card w-full min-h-[44px] p-3 flex items-center justify-between gap-2 text-start ${
                  answered
                    ? isRight
                      ? 'border-success bg-success-tint/55'
                      : isSelected
                        ? 'border-danger bg-danger-tint/55'
                        : 'bg-surface-muted/60'
                    : 'studio-card-interactive bg-surface'
                }`}
              >
                <span dir="ltr" className="text-sm font-latin font-semibold text-ink">
                  <bdi dir="ltr">{opt}</bdi>
                </span>
                {answered && isRight ? (
                  <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
                ) : answered && isSelected ? (
                  <XCircle className="h-4 w-4 text-danger shrink-0" aria-hidden="true" />
                ) : !answered && optIdx < 4 ? (
                  <KeycapHint label={String(optIdx + 1)} />
                ) : null}
              </button>
            );
          })}
        </div>

        {answered ? (
          <p className="text-xs text-ink-muted bg-surface-muted/50 rounded-lg p-2.5">
            {q.explanationAr}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => onChangeIdx(Math.max(0, safeIdx - 1))}
            className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>السؤال السابق</span>
          </button>

          {safeIdx < questions.length - 1 ? (
            <button
              type="button"
              disabled={!answered}
              onClick={() => onChangeIdx(Math.min(questions.length - 1, safeIdx + 1))}
              className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-3.5 text-xs"
            >
              {!answered ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              <span>السؤال التالي</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {answered ? <KeycapHint label="Enter" onPrimary /> : null}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CapstoneExamRunner({
  exam,
  effectiveAudio,
  appState,
  existingCapstoneProgress,
  learnerName,
  onSaveCapstoneProgress,
}: {
  exam: CapstoneLevelExam;
  effectiveAudio: AudioSettings;
  appState?: AppState;
  existingCapstoneProgress?: CapstoneExamProgress;
  learnerName: string;
  onSaveCapstoneProgress?: (progress: CapstoneExamProgress) => void;
}) {
  const [sectionIdx, setSectionIdx] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Section 1: Listening MCQs (one at a time)
  const [listeningIdx, setListeningIdx] = useState(0);
  const [listeningAttempts, setListeningAttempts] = useState<Record<string, QuestionAttempt>>({});
  const [showTranscript, setShowTranscript] = useState(false);

  // Section 2: Reading MCQs (one at a time)
  const [readingIdx, setReadingIdx] = useState(0);
  const [readingAttempts, setReadingAttempts] = useState<Record<string, QuestionAttempt>>({});

  // Section 3: Oral AI Discussion
  const [oralTurn1, setOralTurn1] = useState('');
  const [oralTurn2, setOralTurn2] = useState('');
  const [oralEvalLoading, setOralEvalLoading] = useState(false);
  const [oralResult, setOralResult] = useState<{
    oralPct: number;
    criteriaMet: boolean[];
    feedbackAr: string;
  } | null>(null);
  const [showOralModel, setShowOralModel] = useState(false);
  const [isRecordingOral, setIsRecordingOral] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  // Section 4: Cumulative Written Questions (sequential)
  const [writtenIdx, setWrittenIdx] = useState(0);
  const [writtenAttempts, setWrittenAttempts] = useState<Record<string, QuestionAttempt>>({});
  const [draftText, setDraftText] = useState('');
  const [draftSlots, setDraftSlots] = useState<string[]>([]);
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [showModelAnswer, setShowModelAnswer] = useState(false);
  const [rubricChecks, setRubricChecks] = useState<boolean[]>([]);
  const [selfRating, setSelfRating] = useState(0);
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Saved final summary
  const [finalSavedProgress, setFinalSavedProgress] = useState<CapstoneExamProgress | null>(null);
  const [copiedCert, setCopiedCert] = useState(false);

  // Reset entire capstone runner when exam changes
  useEffect(() => {
    stopSpeaking();
    recognitionRef.current?.stop();
    setSectionIdx(1);
    setListeningIdx(0);
    setListeningAttempts({});
    setShowTranscript(false);
    setReadingIdx(0);
    setReadingAttempts({});
    setOralTurn1('');
    setOralTurn2('');
    setOralEvalLoading(false);
    setOralResult(null);
    setShowOralModel(false);
    setIsRecordingOral(false);
    setWrittenIdx(0);
    setWrittenAttempts({});
    setDraftText('');
    setDraftSlots([]);
    setActiveSlotIdx(0);
    setShowModelAnswer(false);
    setRubricChecks([]);
    setSelfRating(0);
    setFinalSavedProgress(null);
    setCopiedCert(false);
  }, [exam.id]);

  const writtenQuestions = exam.cumulativeWrittenExam.questions;
  const currentWrittenQ = writtenQuestions[writtenIdx];

  useEffect(() => {
    if (!currentWrittenQ) return;
    const prev = writtenAttempts[currentWrittenQ.id];
    setDraftText(prev?.textAnswer ?? '');
    if (currentWrittenQ.type === 'fill') {
      const nBlanks = countSentenceBlanks(currentWrittenQ.sentenceTemplate);
      setDraftSlots(
        prev?.fillSlots && prev.fillSlots.length === nBlanks
          ? prev.fillSlots
          : Array.from({ length: nBlanks }, () => ''),
      );
      setActiveSlotIdx(0);
    } else {
      setDraftSlots([]);
    }
    if (currentWrittenQ.type === 'interview_prompt') {
      setSelfRating(prev?.selfRating ?? 0);
      setRubricChecks(
        prev?.checkedRubric ??
          Array.from({ length: currentWrittenQ.rubricItemsAr.length }, () => false),
      );
      setShowModelAnswer(Boolean(prev?.answered));
      setTimerRunning(false);
      setTimerSeconds(60);
    } else {
      setShowModelAnswer(false);
      setRubricChecks([]);
      setSelfRating(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWrittenQ?.id, exam.id]);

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

  const listeningQs = exam.listeningComprehension.questions;
  const readingQs = exam.readingComprehension.questions;

  const listeningAnsweredCount = listeningQs.filter(
    (q) => listeningAttempts[q.id]?.answered,
  ).length;
  const listeningCorrectCount = listeningQs.filter(
    (q) => listeningAttempts[q.id]?.isCorrect,
  ).length;
  const listeningPct =
    listeningQs.length > 0
      ? Math.round((listeningCorrectCount / listeningQs.length) * 100)
      : 0;
  const listeningDone = listeningAnsweredCount >= listeningQs.length;

  const readingAnsweredCount = readingQs.filter(
    (q) => readingAttempts[q.id]?.answered,
  ).length;
  const readingCorrectCount = readingQs.filter(
    (q) => readingAttempts[q.id]?.isCorrect,
  ).length;
  const readingPct =
    readingQs.length > 0
      ? Math.round((readingCorrectCount / readingQs.length) * 100)
      : 0;
  const readingDone = readingAnsweredCount >= readingQs.length;

  const oralDone = Boolean(oralResult);
  const oralPct = oralResult?.oralPct ?? 0;

  const writtenAnsweredCount = writtenQuestions.filter(
    (q) => writtenAttempts[q.id]?.answered,
  ).length;
  const writtenCorrectCount = writtenQuestions.filter(
    (q) => writtenAttempts[q.id]?.isCorrect,
  ).length;
  const writtenPct =
    writtenQuestions.length > 0
      ? Math.round((writtenCorrectCount / writtenQuestions.length) * 100)
      : 0;
  const writtenDone = writtenAnsweredCount >= writtenQuestions.length;

  const totalWeight =
    exam.listeningComprehension.weightPct +
    exam.readingComprehension.weightPct +
    exam.oralDiscussionRubric.weightPct +
    exam.cumulativeWrittenExam.weightPct;

  const overallScorePct = Math.round(
    (listeningPct * exam.listeningComprehension.weightPct +
      readingPct * exam.readingComprehension.weightPct +
      oralPct * exam.oralDiscussionRubric.weightPct +
      writtenPct * exam.cumulativeWrittenExam.weightPct) /
      Math.max(1, totalWeight),
  );

  const toggleOralDictation = (targetTurn: 1 | 2) => {
    if (isRecordingOral) {
      recognitionRef.current?.stop();
      setIsRecordingOral(false);
      return;
    }
    const SpeechRecCtor =
      typeof window !== 'undefined'
        ? ((window as unknown as Record<string, unknown>).SpeechRecognition ??
            (window as unknown as Record<string, unknown>).webkitSpeechRecognition)
        : undefined;
    if (typeof SpeechRecCtor !== 'function') {
      return;
    }
    try {
      const rec = new (SpeechRecCtor as new () => SpeechRecognitionInstanceLike)();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
        if (spoken) {
          if (targetTurn === 1) {
            setOralTurn1((prev) => (prev ? `${prev} ${spoken}` : spoken));
          } else {
            setOralTurn2((prev) => (prev ? `${prev} ${spoken}` : spoken));
          }
        }
      };
      rec.onerror = () => setIsRecordingOral(false);
      rec.onend = () => setIsRecordingOral(false);
      recognitionRef.current = rec;
      setIsRecordingOral(true);
      rec.start();
    } catch {
      setIsRecordingOral(false);
    }
  };

  const handleEvaluateOralSection = async () => {
    if (!oralTurn1.trim() && !oralTurn2.trim()) return;
    setOralEvalLoading(true);
    const deterministic = evaluateOralResponseDeterministic(exam, oralTurn1, oralTurn2);

    try {
      if (
        appState &&
        appState.settings.aiTutor.providerId !== 'local' &&
        typeof fetch === 'function'
      ) {
        const rubricList = exam.oralDiscussionRubric.rubricCriteria
          .map((c, idx) => `${idx + 1}. (${c.weightPct}%) ${c.criterionEn}`)
          .join('\n');
        const promptText = [
          `Evaluate Hossam's Capstone Oral Discussion for ${exam.levelLabel}.`,
          `Prompt: ${exam.oralDiscussionRubric.promptEn}`,
          `Turn 1 Response: ${oralTurn1.trim() || '(none)'}`,
          `Follow-up Turn 2 Response: ${oralTurn2.trim() || '(none)'}`,
          `Rubric:\n${rubricList}`,
          `Respond strictly in JSON: {"oralPct": number, "criteriaMet": boolean[], "feedbackAr": string}`,
        ].join('\n\n');

        const aiRes = await requestAiTutorChat({
          userMessage: promptText,
          state: appState,
          mode: 'lesson_quiz',
          taskRole: 'capstone-exam',
          moaLite: appState.moaLiteEnabled ?? appState.settings.moaLiteEnabled,
        });
        if (aiRes.ok && aiRes.reply) {
          const match = aiRes.reply.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]) as {
              oralPct?: number;
              criteriaMet?: boolean[];
              feedbackAr?: string;
            };
            if (typeof parsed.oralPct === 'number' && Number.isFinite(parsed.oralPct)) {
              const clamped = Math.max(0, Math.min(100, Math.round(parsed.oralPct)));
              const criteriaMet =
                Array.isArray(parsed.criteriaMet) &&
                parsed.criteriaMet.length === exam.oralDiscussionRubric.rubricCriteria.length
                  ? parsed.criteriaMet.map(Boolean)
                  : deterministic.criteriaMet;
              setOralResult({
                oralPct: clamped,
                criteriaMet,
                feedbackAr: parsed.feedbackAr?.trim() || deterministic.feedbackAr,
              });
              playFeedbackTone(
                clamped >= exam.oralDiscussionRubric.passingRubricScorePct
                  ? 'success'
                  : 'error',
                effectiveAudio.soundEffects,
              );
              setOralEvalLoading(false);
              return;
            }
          }
        }
      }
    } catch {
      // Fall back cleanly to deterministic rubric scorer
    }

    setOralResult(deterministic);
    playFeedbackTone(
      deterministic.oralPct >= exam.oralDiscussionRubric.passingRubricScorePct
        ? 'success'
        : 'error',
      effectiveAudio.soundEffects,
    );
    setOralEvalLoading(false);
  };

  const handleFinalizeCapstone = () => {
    const passed = overallScorePct >= exam.passingScorePct;
    const progress: CapstoneExamProgress = {
      examId: exam.id,
      levelGroup: exam.levelGroup,
      passed: Boolean(existingCapstoneProgress?.passed || passed),
      scorePct: overallScorePct,
      bestScorePct: Math.max(
        existingCapstoneProgress?.bestScorePct ?? 0,
        overallScorePct,
      ),
      sectionScores: {
        listeningPct,
        readingPct,
        oralPct,
        writtenPct,
      },
      attemptsCount: (existingCapstoneProgress?.attemptsCount ?? 0) + 1,
      completedAt: new Date().toISOString(),
      feedbackAr: passed
        ? `مبروك يا ${learnerName}! اجتزت امتحان مستوى ${exam.levelLabel} الشامل بنسبة ${overallScorePct}%.`
        : `حصلت على ${overallScorePct}%. راجع الأقسام الأقل من 75% وأعد المحاولة لنيل شهادة مستوى ${exam.levelLabel}.`,
    };
    setFinalSavedProgress(progress);
    onSaveCapstoneProgress?.(progress);
    setSectionIdx(5);
  };

  const sectionTabs: Array<{
    id: 1 | 2 | 3 | 4;
    labelAr: string;
    weightPct: number;
    done: boolean;
    unlocked: boolean;
    Icon: typeof Headphones;
  }> = [
    {
      id: 1,
      labelAr: '١. الاستماع',
      weightPct: exam.listeningComprehension.weightPct,
      done: listeningDone,
      unlocked: true,
      Icon: Headphones,
    },
    {
      id: 2,
      labelAr: '٢. القراءة',
      weightPct: exam.readingComprehension.weightPct,
      done: readingDone,
      unlocked: listeningDone,
      Icon: BookOpen,
    },
    {
      id: 3,
      labelAr: '٣. المحادثة AI',
      weightPct: exam.oralDiscussionRubric.weightPct,
      done: oralDone,
      unlocked: listeningDone && readingDone,
      Icon: Mic,
    },
    {
      id: 4,
      labelAr: '٤. الاختبار التحريري',
      weightPct: exam.cumulativeWrittenExam.weightPct,
      done: writtenDone,
      unlocked: listeningDone && readingDone && oralDone,
      Icon: FileText,
    },
  ];

  const completedSectionsCount = [listeningDone, readingDone, oralDone, writtenDone].filter(
    Boolean,
  ).length;

  const safeListeningIdx = Math.max(
    0,
    Math.min(listeningIdx, Math.max(0, listeningQs.length - 1)),
  );
  const safeReadingIdx = Math.max(
    0,
    Math.min(readingIdx, Math.max(0, readingQs.length - 1)),
  );
  const currentListeningMcq = listeningQs[safeListeningIdx];
  const currentReadingMcq = readingQs[safeReadingIdx];
  const activeListeningMcq =
    currentListeningMcq && !listeningAttempts[currentListeningMcq.id]?.answered
      ? currentListeningMcq
      : undefined;
  const activeReadingMcq =
    currentReadingMcq && !readingAttempts[currentReadingMcq.id]?.answered
      ? currentReadingMcq
      : undefined;

  const handleCapstoneMcqAnswer = (
    q: McqQuestion,
    optIdx: number,
    attemptsMap: Record<string, QuestionAttempt>,
    setAttemptsMap: React.Dispatch<React.SetStateAction<Record<string, QuestionAttempt>>>,
  ) => {
    if (attemptsMap[q.id]?.answered) return;
    const isCorrect = optIdx === q.correctIndex;
    playFeedbackTone(
      isCorrect ? 'success' : 'error',
      effectiveAudio.soundEffects,
    );
    setAttemptsMap((prev) => ({
      ...prev,
      [q.id]: {
        questionId: q.id,
        answered: true,
        isCorrect,
        selectedOptionIndex: optIdx,
      },
    }));
  };

  const handleCapstoneWrittenFix = (q: FixQuestion) => {
    if (!draftText.trim()) return;
    const isCorrect = evaluateFixAnswer(q, draftText);
    playFeedbackTone(
      isCorrect ? 'success' : 'error',
      effectiveAudio.soundEffects,
    );
    setWrittenAttempts((prev) => ({
      ...prev,
      [q.id]: {
        questionId: q.id,
        answered: true,
        isCorrect,
        textAnswer: draftText.trim(),
      },
    }));
  };

  const handleCapstoneWrittenFill = (q: FillQuestion) => {
    const joined = draftSlots.filter(Boolean).join(' ').trim();
    if (!joined && !draftText.trim()) return;
    const isCorrect = evaluateFillAnswer(q, draftSlots, draftText);
    playFeedbackTone(
      isCorrect ? 'success' : 'error',
      effectiveAudio.soundEffects,
    );
    setWrittenAttempts((prev) => ({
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

  const handleCapstoneWrittenInterview = (
    q: InterviewPromptQuestion,
    ratingVal?: number,
  ) => {
    const finalRating = Math.max(1, Math.min(5, ratingVal || selfRating || 3));
    setSelfRating(finalRating);
    setShowModelAnswer(true);
    setWrittenAttempts((prev) => ({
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

  const capstoneShortcutRef = useRef<{
    sectionIdx: 1 | 2 | 3 | 4 | 5;
    listeningDone: boolean;
    readingDone: boolean;
    oralDone: boolean;
    writtenDone: boolean;
    activeListeningMcq?: McqQuestion;
    activeReadingMcq?: McqQuestion;
    currentListeningAnswered: boolean;
    hasNextListening: boolean;
    currentReadingAnswered: boolean;
    hasNextReading: boolean;
    currentWrittenQ?: QuizQuestion;
    currentWrittenAnswered: boolean;
    hasNextWritten: boolean;
    draftText: string;
    draftSlots: string[];
    selfRating: number;
    answerListeningMcq: (q: McqQuestion, optIdx: number) => void;
    answerReadingMcq: (q: McqQuestion, optIdx: number) => void;
    answerWrittenMcq: (q: McqQuestion, optIdx: number) => void;
    submitWrittenFix: (q: FixQuestion) => void;
    submitWrittenFill: (q: FillQuestion) => void;
    saveWrittenInterview: (q: InterviewPromptQuestion) => void;
    advanceListeningQuestion: () => void;
    advanceReadingQuestion: () => void;
    advanceSection: (next: 1 | 2 | 3 | 4) => void;
    advanceWrittenQuestion: () => void;
    finalizeCapstone: () => void;
  } | null>(null);

  capstoneShortcutRef.current = {
    sectionIdx,
    listeningDone,
    readingDone,
    oralDone,
    writtenDone,
    activeListeningMcq,
    activeReadingMcq,
    currentListeningAnswered: Boolean(
      currentListeningMcq && listeningAttempts[currentListeningMcq.id]?.answered,
    ),
    hasNextListening: safeListeningIdx < listeningQs.length - 1,
    currentReadingAnswered: Boolean(
      currentReadingMcq && readingAttempts[currentReadingMcq.id]?.answered,
    ),
    hasNextReading: safeReadingIdx < readingQs.length - 1,
    currentWrittenQ,
    currentWrittenAnswered: Boolean(
      currentWrittenQ && writtenAttempts[currentWrittenQ.id]?.answered,
    ),
    hasNextWritten: writtenIdx < writtenQuestions.length - 1,
    draftText,
    draftSlots,
    selfRating,
    answerListeningMcq: (q, optIdx) =>
      handleCapstoneMcqAnswer(q, optIdx, listeningAttempts, setListeningAttempts),
    answerReadingMcq: (q, optIdx) =>
      handleCapstoneMcqAnswer(q, optIdx, readingAttempts, setReadingAttempts),
    answerWrittenMcq: (q, optIdx) =>
      handleCapstoneMcqAnswer(q, optIdx, writtenAttempts, setWrittenAttempts),
    submitWrittenFix: handleCapstoneWrittenFix,
    submitWrittenFill: handleCapstoneWrittenFill,
    saveWrittenInterview: (q) => handleCapstoneWrittenInterview(q),
    advanceListeningQuestion: () => setListeningIdx((p) => p + 1),
    advanceReadingQuestion: () => setReadingIdx((p) => p + 1),
    advanceSection: (next) => setSectionIdx(next),
    advanceWrittenQuestion: () => setWrittenIdx((p) => p + 1),
    finalizeCapstone: handleFinalizeCapstone,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"], .driver-popover')) {
        return;
      }
      const ctx = capstoneShortcutRef.current;
      if (!ctx || ctx.sectionIdx === 5) return;

      if (e.key >= '1' && e.key <= '4') {
        if (isEditableQuizTarget(e.target)) return;
        const optIdx = Number(e.key) - 1;
        if (ctx.sectionIdx === 1 && ctx.activeListeningMcq) {
          if (optIdx < ctx.activeListeningMcq.options.length) {
            e.preventDefault();
            ctx.answerListeningMcq(ctx.activeListeningMcq, optIdx);
          }
          return;
        }
        if (ctx.sectionIdx === 2 && ctx.activeReadingMcq) {
          if (optIdx < ctx.activeReadingMcq.options.length) {
            e.preventDefault();
            ctx.answerReadingMcq(ctx.activeReadingMcq, optIdx);
          }
          return;
        }
        if (
          ctx.sectionIdx === 4 &&
          ctx.currentWrittenQ?.type === 'mcq' &&
          !ctx.currentWrittenAnswered &&
          optIdx < ctx.currentWrittenQ.options.length
        ) {
          e.preventDefault();
          ctx.answerWrittenMcq(ctx.currentWrittenQ, optIdx);
        }
        return;
      }

      if (e.key === 'Enter') {
        if (isEditableQuizTarget(e.target) || isInteractiveQuizControl(e.target)) {
          return;
        }
        if (ctx.sectionIdx === 1) {
          if (ctx.currentListeningAnswered && ctx.hasNextListening) {
            e.preventDefault();
            ctx.advanceListeningQuestion();
            return;
          }
          if (ctx.listeningDone) {
            e.preventDefault();
            ctx.advanceSection(2);
            return;
          }
        }
        if (ctx.sectionIdx === 2) {
          if (ctx.currentReadingAnswered && ctx.hasNextReading) {
            e.preventDefault();
            ctx.advanceReadingQuestion();
            return;
          }
          if (ctx.readingDone) {
            e.preventDefault();
            ctx.advanceSection(3);
            return;
          }
        }
        if (ctx.sectionIdx === 3 && ctx.oralDone) {
          e.preventDefault();
          ctx.advanceSection(4);
          return;
        }
        if (ctx.sectionIdx === 4 && ctx.currentWrittenQ) {
          if (!ctx.currentWrittenAnswered) {
            if (ctx.currentWrittenQ.type === 'fix' && ctx.draftText.trim()) {
              e.preventDefault();
              ctx.submitWrittenFix(ctx.currentWrittenQ);
            } else if (
              ctx.currentWrittenQ.type === 'fill' &&
              (ctx.draftSlots.some(Boolean) || ctx.draftText.trim())
            ) {
              e.preventDefault();
              ctx.submitWrittenFill(ctx.currentWrittenQ);
            } else if (
              ctx.currentWrittenQ.type === 'interview_prompt' &&
              (ctx.selfRating > 0 || ctx.draftText.trim())
            ) {
              e.preventDefault();
              ctx.saveWrittenInterview(ctx.currentWrittenQ);
            }
            return;
          }
          if (ctx.hasNextWritten) {
            e.preventDefault();
            ctx.advanceWrittenQuestion();
            return;
          }
          if (ctx.writtenDone) {
            e.preventDefault();
            ctx.finalizeCapstone();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="space-y-5">
      {/* Capstone Overview & 4-Section Sequential Stepper */}
      <div className="studio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary">
                <bdi dir="ltr">Capstone {exam.levelLabel}</bdi>
              </span>
              <span className="studio-badge bg-surface-muted text-ink border-border-hairline tabular-nums text-xs">
                النجاح: {exam.passingScorePct}% · {exam.estMinutes} دقيقة
              </span>
              {existingCapstoneProgress?.passed ? (
                <span className="studio-badge bg-success-tint text-success border-success-border text-xs tabular-nums">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>شهادة مكتسبة ({existingCapstoneProgress.bestScorePct}%)</span>
                </span>
              ) : null}
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-ink">{exam.titleAr}</h3>
            <p className="text-xs sm:text-sm text-ink-muted">{exam.descriptionAr}</p>
          </div>
        </div>

        <AnimatedProgressBar
          valuePct={(completedSectionsCount / 4) * 100}
          label="تقدم أقسام امتحان المستوى الأربعة"
          heightClass="h-2"
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {sectionTabs.map((tab) => {
            const active = sectionIdx === tab.id;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={!tab.unlocked}
                data-locked={!tab.unlocked ? 'true' : undefined}
                onClick={() => setSectionIdx(tab.id)}
                className={`studio-btn min-h-[48px] px-3 py-2.5 text-xs justify-between ${
                  active
                    ? 'studio-btn-primary'
                    : tab.done
                      ? 'border-success-border bg-success-tint/35 text-success'
                      : ''
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  {!tab.unlocked ? (
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : tab.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate font-bold">{tab.labelAr}</span>
                </span>
                <span className="text-[11px] tabular-nums opacity-90">{tab.weightPct}%</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: LISTENING AUDIO COMPREHENSION */}
      {sectionIdx === 1 ? (
        <div className="studio-card p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-4">
            <div>
              <h4 className="text-base sm:text-lg font-extrabold text-ink">
                {exam.listeningComprehension.titleAr}
              </h4>
              <p dir="ltr" className="text-xs text-ink-muted font-latin text-start mt-1">
                <bdi dir="ltr">{exam.listeningComprehension.playbackNoteEn}</bdi>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  speakEnglish(exam.listeningComprehension.audioScriptEn, {
                    accent: exam.listeningComprehension.speakerAccent,
                    rate: 0.95,
                    voicePreference: effectiveAudio.voicePreference ?? 'female',
                    preferredNeuralVoiceId: effectiveAudio.preferredNeuralVoiceId,
                  })
                }
                className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-3.5 text-xs"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>تشغيل المقطع ({exam.listeningComprehension.speakerAccent})</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  speakEnglish(exam.listeningComprehension.audioScriptEn, {
                    accent: exam.listeningComprehension.speakerAccent,
                    rate: 0.7,
                    voicePreference: effectiveAudio.voicePreference ?? 'female',
                    preferredNeuralVoiceId: effectiveAudio.preferredNeuralVoiceId,
                  })
                }
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
              >
                <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>سرعة بطيئة 0.7x</span>
              </button>
              <button
                type="button"
                onClick={() => stopSpeaking()}
                className="studio-btn studio-btn-ghost min-h-[40px] py-1.5 px-2.5 text-xs"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إيقاف</span>
              </button>
            </div>
          </div>

          <div>
            <button
              type="button"
              aria-expanded={showTranscript}
              onClick={() => setShowTranscript((prev) => !prev)}
              className="studio-btn min-h-[38px] py-1 px-3 text-xs"
            >
              {showTranscript ? 'إخفاء نص الاستماع' : 'إظهار نص الاستماع (للمراجعة فقط)'}
            </button>
            {showTranscript ? (
              <p
                dir="ltr"
                className="mt-2.5 rounded-xl border border-border-hairline bg-surface-muted/65 p-3.5 text-sm font-latin text-ink leading-relaxed text-start"
              >
                {exam.listeningComprehension.audioScriptEn}
              </p>
            ) : null}
          </div>

          <CapstoneMcqSectionStepper
            questions={listeningQs}
            questionIdx={safeListeningIdx}
            onChangeIdx={setListeningIdx}
            attempts={listeningAttempts}
            onAnswer={(q, optIdx) =>
              handleCapstoneMcqAnswer(
                q,
                optIdx,
                listeningAttempts,
                setListeningAttempts,
              )
            }
            prefix="L"
            effectiveAudio={effectiveAudio}
          />

          <div className="flex justify-end pt-2 border-t border-border-hairline">
            <button
              type="button"
              disabled={!listeningDone}
              onClick={() => setSectionIdx(2)}
              className="studio-btn studio-btn-primary min-h-[44px] px-5 text-sm"
            >
              {!listeningDone ? <Lock className="h-4 w-4" aria-hidden="true" /> : null}
              <span>التالي: قسم القراءة والفهم ({listeningPct}%)</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {listeningDone ? <KeycapHint label="Enter" onPrimary /> : null}
            </button>
          </div>
        </div>
      ) : null}

      {/* SECTION 2: READING PASSAGE & COMPREHENSION */}
      {sectionIdx === 2 ? (
        <div className="studio-card p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-4">
            <div>
              <h4 className="text-base sm:text-lg font-extrabold text-ink">
                {exam.readingComprehension.titleAr}
              </h4>
              <p className="text-xs text-ink-muted tabular-nums">
                <bdi dir="ltr">
                  {exam.readingComprehension.passageTitleEn} · {exam.readingComprehension.wordCount} words
                </bdi>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                speakEnglish(exam.readingComprehension.passageEn, {
                  accent: effectiveAudio.accent,
                  rate: effectiveAudio.rate,
                  voicePreference: effectiveAudio.voicePreference ?? 'female',
                  preferredNeuralVoiceId: effectiveAudio.preferredNeuralVoiceId,
                })
              }
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
            >
              <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span>قراءة النص صوتياً</span>
            </button>
          </div>

          <article
            dir="ltr"
            className="rounded-2xl border border-primary-border/75 bg-surface-muted/55 p-4 sm:p-5 text-start font-latin space-y-2"
          >
            <h5 className="text-sm sm:text-base font-extrabold text-primary">
              {exam.readingComprehension.passageTitleEn}
            </h5>
            <p className="text-sm sm:text-base text-ink leading-relaxed">
              {exam.readingComprehension.passageEn}
            </p>
          </article>

          <CapstoneMcqSectionStepper
            questions={readingQs}
            questionIdx={safeReadingIdx}
            onChangeIdx={setReadingIdx}
            attempts={readingAttempts}
            onAnswer={(q, optIdx) =>
              handleCapstoneMcqAnswer(
                q,
                optIdx,
                readingAttempts,
                setReadingAttempts,
              )
            }
            prefix="R"
            effectiveAudio={effectiveAudio}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
            <button
              type="button"
              onClick={() => setSectionIdx(1)}
              className="studio-btn min-h-[44px] px-4 text-sm"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>السابق: الاستماع</span>
            </button>
            <button
              type="button"
              disabled={!readingDone}
              onClick={() => setSectionIdx(3)}
              className="studio-btn studio-btn-primary min-h-[44px] px-5 text-sm"
            >
              {!readingDone ? <Lock className="h-4 w-4" aria-hidden="true" /> : null}
              <span>التالي: المحادثة الشفهية ({readingPct}%)</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {readingDone ? <KeycapHint label="Enter" onPrimary /> : null}
            </button>
          </div>
        </div>
      ) : null}

      {/* SECTION 3: ORAL AI DISCUSSION PROMPT & GRADING RUBRIC */}
      {sectionIdx === 3 ? (
        <div className="studio-card p-4 sm:p-6 space-y-5">
          <div className="border-b border-border-hairline pb-4">
            <h4 className="text-base sm:text-lg font-extrabold text-ink">
              {exam.oralDiscussionRubric.titleAr}
            </h4>
            <p className="text-xs text-ink-muted mt-1">
              سجّل إجابتك بالمايك أو اكتبها بالإنجليزية في جولتين ليتم تقييمها وفق معايير <bdi dir="ltr">Rubric</bdi>.
            </p>
          </div>

          <EnglishQuestionHeader
            questionNumberLabel="Oral."
            questionEn={exam.oralDiscussionRubric.promptEn}
            promptAr={exam.oralDiscussionRubric.promptAr}
            audio={effectiveAudio}
            resetKey={`${exam.id}-oral`}
          />

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="capstone-oral-turn1" className="text-xs font-bold text-ink">
                  الجولة ١ — إجابتك الأساسية بالإنجليزية:
                </label>
                <button
                  type="button"
                  onClick={() => toggleOralDictation(1)}
                  className={`studio-btn min-h-[36px] py-1 px-3 text-xs ${
                    isRecordingOral ? 'studio-btn-danger' : ''
                  }`}
                >
                  {isRecordingOral ? (
                    <>
                      <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>إيقاف المايك</span>
                    </>
                  ) : (
                    <>
                      <Mic className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>إملاء بالمايك</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                id="capstone-oral-turn1"
                dir="ltr"
                rows={3}
                value={oralTurn1}
                onChange={(e) => setOralTurn1(e.target.value)}
                placeholder="Speak or type your main English response here..."
                className="studio-input text-sm font-latin text-start"
              />
            </div>

            {exam.oralDiscussionRubric.followUpProbesEn[0] ? (
              <div className="space-y-2">
                <div className="rounded-xl border border-primary-border bg-primary-tint/35 p-3 flex flex-wrap items-center justify-between gap-2">
                  <p dir="ltr" className="text-xs sm:text-sm font-bold text-ink font-latin text-start">
                    <span className="text-primary me-1.5">Follow-up Probe:</span>
                    {exam.oralDiscussionRubric.followUpProbesEn[0]}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(exam.oralDiscussionRubric.followUpProbesEn[0], {
                        accent: effectiveAudio.accent,
                        rate: effectiveAudio.rate,
                      })
                    }
                    className="studio-btn min-h-[36px] py-1 px-2.5 text-xs bg-surface"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>اسمع</span>
                  </button>
                </div>
                <label htmlFor="capstone-oral-turn2" className="block text-xs font-bold text-ink">
                  الجولة ٢ — ردك على سؤال المتابعة:
                </label>
                <textarea
                  id="capstone-oral-turn2"
                  dir="ltr"
                  rows={2}
                  value={oralTurn2}
                  onChange={(e) => setOralTurn2(e.target.value)}
                  placeholder="Answer the tutor's follow-up question in English..."
                  className="studio-input text-sm font-latin text-start"
                />
              </div>
            ) : null}

            {/* Rubric Preview & Action */}
            <div className="rounded-xl border border-border-hairline bg-surface-muted/45 p-4 space-y-2.5">
              <p className="text-xs font-extrabold text-ink">
                معايير تقييم المحادثة (<bdi dir="ltr">Grading Rubric</bdi>):
              </p>
              <ul className="space-y-1.5">
                {exam.oralDiscussionRubric.rubricCriteria.map((c, idx) => {
                  const met = oralResult?.criteriaMet[idx];
                  return (
                    <li
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <span className="flex items-center gap-2 text-ink">
                        {oralResult ? (
                          met ? (
                            <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
                          )
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                        )}
                        <span>{c.criterionAr}</span>
                      </span>
                      <span className="studio-badge bg-surface text-ink-muted border-border-hairline tabular-nums text-[11px]">
                        {c.weightPct}%
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={oralEvalLoading || (!oralTurn1.trim() && !oralTurn2.trim())}
                onClick={handleEvaluateOralSection}
                className="studio-btn studio-btn-primary min-h-[44px] px-4 text-sm"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {oralEvalLoading
                    ? 'جاري التقييم بالذكاء الاصطناعي...'
                    : 'اعتماد وتقييم المحادثة وفق Rubric'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowOralModel((prev) => !prev)}
                className="studio-btn min-h-[44px] px-4 text-xs sm:text-sm"
              >
                {showOralModel ? 'إخفاء الإجابة النموذجية' : 'عرض الإجابة النموذجية للمستوى'}
              </button>
            </div>

            {showOralModel ? (
              <div className="rounded-xl border border-primary-border bg-primary-tint/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary">Model Oral Response:</span>
                  <button
                    type="button"
                    onClick={() =>
                      speakEnglish(exam.oralDiscussionRubric.modelResponseEn, {
                        accent: effectiveAudio.accent,
                        rate: effectiveAudio.rate,
                      })
                    }
                    className="studio-btn min-h-[36px] py-1 px-2.5 text-xs bg-surface"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>اسمع</span>
                  </button>
                </div>
                <p dir="ltr" className="text-sm font-latin text-ink text-start leading-relaxed">
                  {exam.oralDiscussionRubric.modelResponseEn}
                </p>
              </div>
            ) : null}

            {oralResult ? (
              <div
                role="status"
                className={`rounded-xl border p-4 space-y-1 ${
                  oralResult.oralPct >= exam.oralDiscussionRubric.passingRubricScorePct
                    ? 'border-success-border bg-success-tint/50'
                    : 'border-warning-border bg-warning-tint/45'
                }`}
              >
                <p className="text-sm font-extrabold text-ink tabular-nums">
                  درجة المحادثة الشفهية: {oralResult.oralPct}%
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">{oralResult.feedbackAr}</p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
            <button
              type="button"
              onClick={() => setSectionIdx(2)}
              className="studio-btn min-h-[44px] px-4 text-sm"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>السابق: القراءة</span>
            </button>
            <button
              type="button"
              disabled={!oralDone}
              onClick={() => setSectionIdx(4)}
              className="studio-btn studio-btn-primary min-h-[44px] px-5 text-sm"
            >
              {!oralDone ? <Lock className="h-4 w-4" aria-hidden="true" /> : null}
              <span>التالي: الاختبار التحريري ({oralPct}%)</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              {oralDone ? <KeycapHint label="Enter" onPrimary /> : null}
            </button>
          </div>
        </div>
      ) : null}

      {/* SECTION 4: CUMULATIVE WRITTEN ASSESSMENT */}
      {sectionIdx === 4 && currentWrittenQ ? (
        <div className="studio-card p-4 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
            <div>
              <h4 className="text-base sm:text-lg font-extrabold text-ink">
                {exam.cumulativeWrittenExam.titleAr}
              </h4>
              <p dir="ltr" className="text-xs text-ink-muted font-latin text-start">
                {exam.cumulativeWrittenExam.instructionsEn}
              </p>
            </div>
            <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums text-xs">
              {writtenAnsweredCount} / {writtenQuestions.length}
            </span>
          </div>

          {/* Sequential step pills */}
          <div className="flex flex-wrap items-center gap-2">
            {writtenQuestions.map((wq, idx) => {
              const att = writtenAttempts[wq.id];
              const firstUnanswered = writtenQuestions.findIndex(
                (item) => !writtenAttempts[item.id]?.answered,
              );
              const furthest =
                firstUnanswered === -1 ? writtenQuestions.length - 1 : firstUnanswered;
              const locked = idx > furthest;
              return (
                <button
                  key={wq.id}
                  type="button"
                  disabled={locked}
                  data-locked={locked ? 'true' : undefined}
                  onClick={() => setWrittenIdx(idx)}
                  className={`studio-btn min-h-[38px] min-w-[40px] py-1 px-3 text-xs font-bold tabular-nums ${
                    att?.answered
                      ? att.isCorrect
                        ? 'bg-success-tint text-success border-success-border'
                        : 'bg-danger-tint text-danger border-danger-border'
                      : idx === writtenIdx
                        ? 'studio-btn-primary'
                        : ''
                  }`}
                >
                  {locked ? <Lock className="h-3 w-3" aria-hidden="true" /> : null}
                  <span>{idx + 1}</span>
                </button>
              );
            })}
          </div>

          <QuestionInteractionCard
            question={currentWrittenQ}
            questionIndex={writtenIdx}
            totalQuestions={writtenQuestions.length}
            attempt={writtenAttempts[currentWrittenQ.id]}
            effectiveAudio={effectiveAudio}
            draftText={draftText}
            draftSlots={draftSlots}
            activeSlotIdx={activeSlotIdx}
            showModelAnswer={showModelAnswer}
            rubricChecks={rubricChecks}
            selfRating={selfRating}
            timerSeconds={timerSeconds}
            timerRunning={timerRunning}
            onChangeDraftText={setDraftText}
            onSetActiveSlotIdx={setActiveSlotIdx}
            onToggleModelAnswer={() => setShowModelAnswer((p) => !p)}
            onToggleRubricCheck={(idx) =>
              setRubricChecks((prev) => {
                const next = [...prev];
                next[idx] = !next[idx];
                return next;
              })
            }
            onToggleTimerRunning={() => setTimerRunning((p) => !p)}
            onResetTimer={() => {
              setTimerRunning(false);
              setTimerSeconds(60);
            }}
            onAnswerMcq={(q, optIdx) =>
              handleCapstoneMcqAnswer(q, optIdx, writtenAttempts, setWrittenAttempts)
            }
            onCheckFix={handleCapstoneWrittenFix}
            onTapWordChip={(word, q) => {
              if (writtenAttempts[q.id]?.answered) return;
              const nBlanks = countSentenceBlanks(q.sentenceTemplate);
              const nextSlots = [...draftSlots];
              while (nextSlots.length < nBlanks) nextSlots.push('');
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
            }}
            onClearFillSlot={(slotIdx) => {
              if (writtenAttempts[currentWrittenQ.id]?.answered) return;
              const nextSlots = [...draftSlots];
              nextSlots[slotIdx] = '';
              setDraftSlots(nextSlots);
              setActiveSlotIdx(slotIdx);
            }}
            onCheckFill={handleCapstoneWrittenFill}
            onSaveInterviewPrompt={handleCapstoneWrittenInterview}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-hairline">
            <button
              type="button"
              onClick={() =>
                writtenIdx > 0
                  ? setWrittenIdx((p) => p - 1)
                  : setSectionIdx(3)
              }
              className="studio-btn min-h-[44px] px-4 text-sm"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              <span>{writtenIdx > 0 ? 'السؤال السابق' : 'السابق: المحادثة'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {writtenIdx < writtenQuestions.length - 1 ? (
                <button
                  type="button"
                  disabled={!writtenAttempts[currentWrittenQ.id]?.answered}
                  onClick={() => setWrittenIdx((p) => p + 1)}
                  className="studio-btn studio-btn-primary min-h-[44px] px-4 text-sm"
                >
                  {!writtenAttempts[currentWrittenQ.id]?.answered ? (
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : null}
                  <span>السؤال التالي</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {writtenAttempts[currentWrittenQ.id]?.answered ? (
                    <KeycapHint label="Enter" onPrimary />
                  ) : null}
                </button>
              ) : null}

              <button
                type="button"
                disabled={!writtenDone}
                onClick={handleFinalizeCapstone}
                className="studio-btn studio-btn-primary min-h-[44px] px-5 text-sm"
              >
                {!writtenDone ? (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Award className="h-4 w-4" aria-hidden="true" />
                )}
                <span>إصدار النتيجة والشهادة</span>
                {writtenIdx === writtenQuestions.length - 1 && writtenDone ? (
                  <KeycapHint label="Enter" onPrimary />
                ) : null}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* SECTION 5: FINAL SCORE & LEVEL MASTERY CERTIFICATE CARD (>= 75%) */}
      {sectionIdx === 5 && finalSavedProgress ? (
        <div className="space-y-4">
          {finalSavedProgress.scorePct >= exam.passingScorePct ? (
            <div
              role="region"
              aria-label="شهادة إتقان المستوى"
              className="studio-card border-2 border-primary p-6 sm:p-8 bg-primary-tint/20 space-y-5 animate-celebrate"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-primary-border pb-4">
                <div className="flex items-center gap-3.5">
                  <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
                    <Award className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <span className="studio-badge bg-success text-white border-success text-xs">
                      Level Mastery Certificate · معتمد (&gt;= 75%)
                    </span>
                    <h4 className="text-xl sm:text-2xl font-extrabold text-ink">
                      شهادة إتقان مستوى <bdi dir="ltr">{exam.levelLabel}</bdi>
                    </h4>
                    <p className="text-xs sm:text-sm text-ink-muted">
                      تُمنح لـ <strong className="text-ink">{learnerName}</strong> لاجتيازه جميع الأقسام الأربعة في{' '}
                      <bdi dir="ltr">{exam.titleEn}</bdi>
                    </p>
                  </div>
                </div>
                <div className="text-end">
                  <span className="text-3xl font-extrabold text-primary tabular-nums block">
                    {finalSavedProgress.scorePct}%
                  </span>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {new Date().toISOString().slice(0, 10)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'الاستماع', score: finalSavedProgress.sectionScores.listeningPct },
                  { label: 'القراءة', score: finalSavedProgress.sectionScores.readingPct },
                  { label: 'المحادثة AI', score: finalSavedProgress.sectionScores.oralPct },
                  { label: 'التحريري', score: finalSavedProgress.sectionScores.writtenPct },
                ].map((sec) => (
                  <div
                    key={sec.label}
                    className="rounded-xl border border-primary-border bg-surface p-3 text-center space-y-1"
                  >
                    <span className="text-xs font-bold text-ink-muted block">{sec.label}</span>
                    <span className="text-lg font-extrabold text-primary tabular-nums">
                      {sec.score}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const summary = `Hossam English Academy — Level ${exam.levelLabel} Mastery Certificate\nLearner: ${learnerName}\nOverall Score: ${finalSavedProgress.scorePct}%\nListening: ${listeningPct}% | Reading: ${readingPct}% | Oral: ${oralPct}% | Written: ${writtenPct}%`;
                    void navigator.clipboard?.writeText(summary);
                    setCopiedCert(true);
                    setTimeout(() => setCopiedCert(false), 2200);
                  }}
                  className="studio-btn min-h-[42px] px-4 text-xs sm:text-sm"
                >
                  {copiedCert ? (
                    <>
                      <Check className="h-4 w-4 text-success" aria-hidden="true" />
                      <span>تم نسخ ملخص الشهادة</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>نسخ نص الشهادة</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSectionIdx(1)}
                  className="studio-btn studio-btn-primary min-h-[42px] px-4 text-xs sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>مراجعة أقسام الامتحان</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="studio-card p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-warning-tint text-warning-hover">
                  <AlertCircle className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h4 className="text-lg font-extrabold text-ink">
                    النتيجة الكلية: <span className="text-primary tabular-nums">{finalSavedProgress.scorePct}%</span> (المطلوب {exam.passingScorePct}%)
                  </h4>
                  <p className="text-xs sm:text-sm text-ink-muted">
                    {finalSavedProgress.feedbackAr}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'الاستماع', score: finalSavedProgress.sectionScores.listeningPct },
                  { label: 'القراءة', score: finalSavedProgress.sectionScores.readingPct },
                  { label: 'المحادثة AI', score: finalSavedProgress.sectionScores.oralPct },
                  { label: 'التحريري', score: finalSavedProgress.sectionScores.writtenPct },
                ].map((sec) => (
                  <div key={sec.label} className="rounded-xl border border-border-hairline bg-surface-muted/50 p-3 text-center">
                    <span className="text-xs font-bold text-ink-muted block">{sec.label}</span>
                    <span className="text-lg font-extrabold text-ink tabular-nums">{sec.score}%</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSectionIdx(1)}
                className="studio-btn studio-btn-primary min-h-[42px] px-5 text-sm"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>إعادة مراجعة الامتحان</span>
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

// ===========================================================================
// Main QuizEngine (Assessment Pyramid: Unit Gates + Checkpoints + Capstones)
// ===========================================================================

export function QuizEngine({
  quizzes = QUIZZES,
  activeQuizId,
  quizProgress,
  audio,
  onSelectQuiz,
  onSaveQuizProgress,
  onCompleteLinkedTask,
  onClose,
  appState,
  checkpoints = PERIODIC_CHECKPOINT_QUIZZES,
  checkpointProgress,
  capstoneExams = CAPSTONE_LEVEL_EXAMS,
  capstoneProgress,
  initialAssessmentMode,
  activeCheckpointId,
  activeCapstoneId,
  onSelectCheckpoint,
  onSaveCheckpointProgress,
  onSelectCapstoneExam,
  onSaveCapstoneProgress,
  learnerName,
}: QuizEngineProps) {
  const effectiveAudio: AudioSettings = {
    accent: audio?.accent ?? appState?.settings.audio?.accent ?? 'en-US',
    rate: audio?.rate ?? appState?.settings.audio?.rate ?? 0.95,
    soundEffects: audio?.soundEffects ?? appState?.settings.audio?.soundEffects ?? true,
    voicePreference: audio?.voicePreference ?? appState?.settings.audio?.voicePreference ?? 'female',
    preferredVoiceName: audio?.preferredVoiceName ?? appState?.settings.audio?.preferredVoiceName,
    preferredNeuralVoiceId:
      audio?.preferredNeuralVoiceId ?? appState?.settings.audio?.preferredNeuralVoiceId,
  };
  const voicePreference = effectiveAudio.voicePreference ?? 'female';
  const voiceLabelAr = getSelectedVoiceLabelAr(
    effectiveAudio.accent,
    effectiveAudio.preferredVoiceName,
  );

  const inferredInitialMode: AssessmentPyramidMode =
    initialAssessmentMode ??
    (activeCapstoneId || activeQuizId?.startsWith('capstone-')
      ? 'capstone'
      : activeCheckpointId || activeQuizId?.startsWith('checkpoint-')
        ? 'checkpoints'
        : 'units');

  const [assessmentMode, setAssessmentMode] =
    useState<AssessmentPyramidMode>(inferredInitialMode);
  const [internalQuizId, setInternalQuizId] = useState<string>(
    activeQuizId && !activeQuizId.startsWith('checkpoint-') && !activeQuizId.startsWith('capstone-')
      ? activeQuizId
      : quizzes[0]?.id ?? '',
  );
  const [internalCheckpointId, setInternalCheckpointId] = useState<string>(
    activeCheckpointId ??
      (activeQuizId?.startsWith('checkpoint-') ? activeQuizId : checkpoints[0]?.id ?? ''),
  );
  const [internalCapstoneId, setInternalCapstoneId] = useState<string>(
    activeCapstoneId ??
      (activeQuizId?.startsWith('capstone-') ? activeQuizId : capstoneExams[0]?.id ?? ''),
  );

  useEffect(() => {
    if (initialAssessmentMode) {
      setAssessmentMode(initialAssessmentMode);
    }
  }, [initialAssessmentMode]);

  useEffect(() => {
    if (activeCapstoneId) {
      setAssessmentMode('capstone');
      setInternalCapstoneId(activeCapstoneId);
    }
  }, [activeCapstoneId]);

  useEffect(() => {
    if (activeCheckpointId) {
      setAssessmentMode('checkpoints');
      setInternalCheckpointId(activeCheckpointId);
    }
  }, [activeCheckpointId]);

  useEffect(() => {
    if (!activeQuizId) return;
    if (activeQuizId.startsWith('capstone-')) {
      setAssessmentMode('capstone');
      setInternalCapstoneId(activeQuizId);
    } else if (activeQuizId.startsWith('checkpoint-')) {
      setAssessmentMode('checkpoints');
      setInternalCheckpointId(activeQuizId);
    } else {
      setAssessmentMode('units');
      setInternalQuizId(activeQuizId);
    }
  }, [activeQuizId]);

  const effectiveCheckpointProgress =
    checkpointProgress ?? appState?.checkpointProgress ?? {};
  const effectiveCapstoneProgress =
    capstoneProgress ?? appState?.capstoneExams ?? {};

  const activeList: Quiz[] =
    assessmentMode === 'checkpoints' ? checkpoints : quizzes;

  const activeQuiz: Quiz | undefined = useMemo(() => {
    if (assessmentMode === 'checkpoints') {
      return (
        checkpoints.find((c) => c.id === internalCheckpointId) ?? checkpoints[0]
      );
    }
    return quizzes.find((q) => q.id === internalQuizId) ?? quizzes[0];
  }, [assessmentMode, checkpoints, quizzes, internalCheckpointId, internalQuizId]);

  const activeCheckpointMeta: PeriodicCheckpointQuiz | undefined =
    assessmentMode === 'checkpoints'
      ? checkpoints.find((c) => c.id === activeQuiz?.id)
      : undefined;

  const activeCapstoneExam: CapstoneLevelExam | undefined = useMemo(
    () =>
      capstoneExams.find((e) => e.id === internalCapstoneId) ?? capstoneExams[0],
    [capstoneExams, internalCapstoneId],
  );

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
  const [lockBannerAr, setLockBannerAr] = useState<string | null>(null);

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

  // FSRS weak tags surfaced inside Periodic Checkpoints
  const fsrsWeakTags = useMemo(() => {
    const recurring = (appState?.learnerMemory?.recurringErrors ?? []).map(
      (e) => e.tag,
    );
    const dueCards = (appState?.fsrsCards ?? [])
      .filter((c) => c.lapses > 0 || c.state === 3)
      .map((c) => c.frontEn);
    return Array.from(new Set([...recurring, ...dueCards])).slice(0, 5);
  }, [appState?.learnerMemory?.recurringErrors, appState?.fsrsCards]);

  // Reset entire session when switching quiz
  useEffect(() => {
    setRetryMistakesOnly(false);
    setRetryIds([]);
    setCurrentIndex(0);
    setAttempts({});
    setShowSummary(false);
    setSavedNoticeAr(null);
    setRunNonce((n) => n + 1);
  }, [activeQuiz?.id, assessmentMode]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestion?.id, runNonce]);

  // Auto-launch quiz guided tour once on first visit
  useEffect(() => {
    if (hasSeenGuidedTour('quiz_engine')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenGuidedTour('quiz_engine') && !isGuidedTourActive()) {
        startQuizGuidedTour();
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, []);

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

  const effectivePassingPct = activeQuiz
    ? Math.max(75, activeQuiz.passingScorePct)
    : 75;

  const answeredCount = activeQuestions.filter((q) => attempts[q.id]?.answered).length;
  const correctCount = activeQuestions.filter((q) => attempts[q.id]?.isCorrect).length;
  const liveScorePct =
    answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;
  const totalQuizPct =
    activeQuestions.length > 0
      ? Math.round((correctCount / activeQuestions.length) * 100)
      : 0;

  const currentAttempt = currentQuestion ? attempts[currentQuestion.id] : undefined;

  const handleSelectQuizItem = (itemId: string) => {
    setLockBannerAr(null);
    if (assessmentMode === 'checkpoints') {
      const cp = checkpoints.find((c) => c.id === itemId);
      if (cp && appState && !isCheckpointUnlocked(appState, cp.afterLessonOrder)) {
        setLockBannerAr(
          `تُفتح نقطة التحقق ${cp.checkpointNumber} بعد إتمام الدروس 1–${cp.afterLessonOrder}.`,
        );
        return;
      }
      setInternalCheckpointId(itemId);
      onSelectCheckpoint?.(itemId);
      onSelectQuiz?.(itemId);
      return;
    }
    setInternalQuizId(itemId);
    onSelectQuiz?.(itemId);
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
    if (!activeQuiz || !currentQuestion) return;
    const nextAttempts = { ...attempts };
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

    const passed = finalScorePct >= effectivePassingPct;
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

    if (activeCheckpointMeta) {
      const prevCp = effectiveCheckpointProgress[activeCheckpointMeta.id];
      onSaveCheckpointProgress?.({
        checkpointId: activeCheckpointMeta.id,
        afterLessonOrder: activeCheckpointMeta.afterLessonOrder,
        passed: Boolean(prevCp?.passed || passed),
        bestScorePct: Math.max(prevCp?.bestScorePct ?? 0, finalScorePct),
        lastScorePct: finalScorePct,
        attemptsCount: (prevCp?.attemptsCount ?? 0) + 1,
        completedAt: new Date().toISOString(),
        wrongQuestionIds: wrongIds,
      });
    }

    if (passed && onCompleteLinkedTask) {
      onCompleteLinkedTask(activeQuiz.id);
    }

    setSavedNoticeAr(
      passed
        ? `تم حفظ نتيجتك (${finalScorePct}%) واجتياز التقييم بنجاح!`
        : `تم حفظ نتيجتك (${finalScorePct}%). المطلوب >= ${effectivePassingPct}% — يمكنك إعادة الأسئلة الخاطئة فوراً.`,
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

  const quizShortcutRef = useRef<{
    enabled: boolean;
    currentQuestion?: QuizQuestion;
    currentAttempt?: QuestionAttempt;
    currentIndex: number;
    totalQuestions: number;
    answeredCount: number;
    draftText: string;
    draftSlots: string[];
    selfRating: number;
    answerMcq: (q: McqQuestion, optIdx: number) => void;
    checkFix: (q: FixQuestion) => void;
    checkFill: (q: FillQuestion) => void;
    saveInterview: (q: InterviewPromptQuestion, rating: number) => void;
    advanceNext: () => void;
    finalize: () => void;
  } | null>(null);

  quizShortcutRef.current = {
    enabled:
      assessmentMode !== 'capstone' &&
      !showSummary &&
      Boolean(activeQuiz) &&
      Boolean(currentQuestion),
    currentQuestion,
    currentAttempt,
    currentIndex,
    totalQuestions: activeQuestions.length,
    answeredCount,
    draftText,
    draftSlots,
    selfRating,
    answerMcq: handleMcqAnswer,
    checkFix: handleCheckFix,
    checkFill: handleCheckFill,
    saveInterview: handleSaveInterviewPrompt,
    advanceNext: () =>
      setCurrentIndex((prev) => Math.min(activeQuestions.length - 1, prev + 1)),
    finalize: finalizeAndPersistQuiz,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"], .driver-popover')) {
        return;
      }

      const ctx = quizShortcutRef.current;
      if (!ctx || !ctx.enabled || !ctx.currentQuestion) return;

      if (e.key >= '1' && e.key <= '4') {
        if (isEditableQuizTarget(e.target)) return;
        if (ctx.currentQuestion.type === 'mcq' && !ctx.currentAttempt?.answered) {
          const optIdx = Number(e.key) - 1;
          if (optIdx >= 0 && optIdx < ctx.currentQuestion.options.length) {
            e.preventDefault();
            ctx.answerMcq(ctx.currentQuestion, optIdx);
          }
        }
        return;
      }

      if (e.key === 'Enter') {
        if (isEditableQuizTarget(e.target) || isInteractiveQuizControl(e.target)) {
          return;
        }
        if (!ctx.currentAttempt?.answered) {
          if (ctx.currentQuestion.type === 'fix' && ctx.draftText.trim()) {
            e.preventDefault();
            ctx.checkFix(ctx.currentQuestion);
          } else if (
            ctx.currentQuestion.type === 'fill' &&
            (ctx.draftSlots.some(Boolean) || ctx.draftText.trim())
          ) {
            e.preventDefault();
            ctx.checkFill(ctx.currentQuestion);
          } else if (
            ctx.currentQuestion.type === 'interview_prompt' &&
            (ctx.selfRating > 0 || ctx.draftText.trim())
          ) {
            e.preventDefault();
            ctx.saveInterview(ctx.currentQuestion, ctx.selfRating || 3);
          }
          return;
        }

        if (ctx.currentIndex < ctx.totalQuestions - 1) {
          e.preventDefault();
          ctx.advanceNext();
          return;
        }
        if (ctx.answeredCount >= ctx.totalQuestions) {
          e.preventDefault();
          ctx.finalize();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section aria-label="هرم التقييمات والاختبارات التفاعلية" className="space-y-5">
      {/* Top Header + Assessment Pyramid Switcher (Unit Gates | Periodic Checkpoints | Capstone Exams) */}
      <div className="studio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-tint text-primary">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ink">
                نظام التقييم المتدرج (<bdi dir="ltr">Unit Gates · Checkpoints · Capstone</bdi>)
              </h2>
              <p className="text-sm text-ink-muted">
                أسئلة إنجليزية ١٠٠٪ مع أدوات مساعدة ذكية عند الطلب وقفل تسلسلي (<bdi dir="ltr">&gt;= 75%</bdi> للإتقان)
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
                العودة
              </button>
            ) : null}
          </div>
        </div>

        {/* 3-Tier Assessment Pyramid Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2 border-t border-border-hairline pt-3">
          {(
            [
              {
                id: 'units' as const,
                label: `١. اختبارات الوحدات (${quizzes.length})`,
                Icon: Sparkles,
              },
              {
                id: 'checkpoints' as const,
                label: `٢. نقاط التحقق التراكمية (${checkpoints.length})`,
                Icon: Layers,
              },
              {
                id: 'capstone' as const,
                label: `٣. امتحانات المستويات الشاملة (${capstoneExams.length})`,
                Icon: Award,
              },
            ]
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={assessmentMode === id}
              onClick={() => {
                setLockBannerAr(null);
                setAssessmentMode(id);
              }}
              className={`studio-btn min-h-[40px] py-1.5 px-3.5 text-xs sm:text-sm ${
                assessmentMode === id ? 'studio-btn-primary' : ''
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {lockBannerAr ? (
          <div
            role="status"
            className="rounded-xl border border-warning-border bg-warning-tint px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink flex items-center justify-between gap-2"
          >
            <span>{lockBannerAr}</span>
            <button
              type="button"
              onClick={() => setLockBannerAr(null)}
              className="studio-btn min-h-[32px] py-1 px-2.5 text-xs"
            >
              إغلاق
            </button>
          </div>
        ) : null}

        {/* Selector Strip for Active Tier */}
        {assessmentMode === 'capstone' ? (
          <div
            data-tour="quiz-selector-strip"
            className="studio-scroll-strip flex items-stretch gap-3"
            role="tablist"
            aria-label="امتحانات المستويات الشاملة"
          >
            {capstoneExams.map((exam) => {
              const selected = exam.id === activeCapstoneExam?.id;
              const prog = effectiveCapstoneProgress[exam.id];
              const unlocked = appState
                ? isCapstoneUnlocked(appState, exam.levelGroup)
                : true;
              return (
                <button
                  key={exam.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    if (!unlocked) {
                      setLockBannerAr(
                        `يُفتح الامتحان الشامل لمستوى ${exam.levelLabel} بعد إتمام دروس المستوى حتى الدرس ${exam.coveredLessonOrders[exam.coveredLessonOrders.length - 1]}.`,
                      );
                      return;
                    }
                    setLockBannerAr(null);
                    setInternalCapstoneId(exam.id);
                    onSelectCapstoneExam?.(exam.id);
                  }}
                  className={`studio-card shrink-0 w-[18rem] min-h-[112px] p-3.5 text-start flex flex-col justify-between gap-2 ${
                    !unlocked
                      ? 'studio-card-locked'
                      : selected
                        ? 'studio-card-interactive is-selected ring-2 ring-primary/25'
                        : prog?.passed
                          ? 'studio-card-interactive is-completed'
                          : 'studio-card-interactive'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="studio-badge bg-primary-tint text-primary border-primary-border text-xs">
                      <bdi dir="ltr">Capstone {exam.levelLabel}</bdi>
                    </span>
                    {!unlocked ? (
                      <span className="studio-badge bg-surface text-ink-muted border-border-strong text-xs">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>مقفول</span>
                      </span>
                    ) : prog ? (
                      <span
                        className={`studio-badge text-xs tabular-nums ${
                          prog.passed
                            ? 'bg-success-tint text-success border-success-border'
                            : 'bg-warning-tint text-warning-hover border-warning-border'
                        }`}
                      >
                        {prog.passed ? `شهادة ${prog.bestScorePct}%` : `أفضل: ${prog.bestScorePct}%`}
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-ink-muted">4 أقسام</span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-ink line-clamp-2 leading-snug">
                    {exam.titleAr}
                  </p>
                </button>
              );
            })}
          </div>
        ) : (
          <div
            data-tour="quiz-selector-strip"
            className="studio-scroll-strip flex items-stretch gap-3"
            role="tablist"
            aria-label="قائمة الاختبارات"
          >
            {activeList.map((q) => {
              const cpMeta =
                assessmentMode === 'checkpoints'
                  ? checkpoints.find((c) => c.id === q.id)
                  : undefined;
              const unlocked =
                cpMeta && appState
                  ? isCheckpointUnlocked(appState, cpMeta.afterLessonOrder)
                  : true;
              const cpProg = cpMeta ? effectiveCheckpointProgress[cpMeta.id] : undefined;
              const prog = quizProgress[q.id];
              const bestPct = cpProg?.bestScorePct ?? prog?.bestScorePct;
              const isCompleted = Boolean(cpProg?.passed || prog?.completed);
              const selected = q.id === activeQuiz?.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleSelectQuizItem(q.id)}
                  className={`studio-card shrink-0 w-[16.5rem] sm:w-64 min-h-[108px] p-3.5 text-start flex flex-col justify-between gap-2.5 ${
                    !unlocked
                      ? 'studio-card-locked'
                      : selected
                        ? 'studio-card-interactive is-selected ring-2 ring-primary/25'
                        : isCompleted
                          ? 'studio-card-interactive is-completed'
                          : 'studio-card-interactive'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline">
                      {q.moduleTagAr}
                    </span>
                    {!unlocked ? (
                      <span className="studio-badge bg-surface text-ink-muted border-border-strong text-xs">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>مقفول</span>
                      </span>
                    ) : bestPct !== undefined ? (
                      <span
                        className={`studio-badge tabular-nums ${
                          isCompleted
                            ? 'bg-success-tint text-success border-success-border'
                            : 'bg-warning-tint text-warning-hover border-warning-border'
                        }`}
                      >
                        أفضل نتيجة: {bestPct}%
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
                    {selected && unlocked ? (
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
        )}
      </div>

      {/* Mode 3: Comprehensive 4-Section Level Capstone Exam */}
      {assessmentMode === 'capstone' ? (
        activeCapstoneExam ? (
          appState && !isCapstoneUnlocked(appState, activeCapstoneExam.levelGroup) ? (
            <div className="studio-card studio-card-locked p-6 space-y-2 text-center">
              <p className="text-base font-extrabold text-ink flex items-center justify-center gap-2">
                <Lock className="h-5 w-5 text-ink-muted" aria-hidden="true" />
                <span>
                  امتحان مستوى <bdi dir="ltr">{activeCapstoneExam.levelLabel}</bdi> الشامل مقفول حالياً
                </span>
              </p>
              <p className="text-sm text-ink-muted">
                أتمّ الدروس المطلوبة (حتى الدرس{' '}
                {activeCapstoneExam.coveredLessonOrders[
                  activeCapstoneExam.coveredLessonOrders.length - 1
                ]}
                ) لفتحه والبدء في الأقسام الأربعة.
              </p>
            </div>
          ) : (
            <CapstoneExamRunner
              exam={activeCapstoneExam}
              effectiveAudio={effectiveAudio}
              appState={appState}
              existingCapstoneProgress={effectiveCapstoneProgress[activeCapstoneExam.id]}
              learnerName={learnerName ?? appState?.settings.userName ?? 'حسام'}
              onSaveCapstoneProgress={onSaveCapstoneProgress}
            />
          )
        ) : null
      ) : !activeQuiz || !currentQuestion ? (
        <div className="studio-card p-6 text-center" role="status">
          <p className="text-ink-muted">لا توجد اختبارات متاحة حالياً.</p>
        </div>
      ) : (
        <>
          {/* Mode 1 & 2: Active Quiz / Checkpoint Live Status Bar */}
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
                    درجة النجاح: {effectivePassingPct}% · {activeQuiz.estMinutes} دقيقة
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
                      (
                      {answeredCount > 0 ? (
                        <>
                          <bdi dir="ltr">{liveScorePct}%</bdi> من{' '}
                          <bdi dir="ltr">{answeredCount}</bdi> مجاب
                        </>
                      ) : (
                        <bdi dir="ltr">0%</bdi>
                      )}
                      )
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

            {/* Spiral Focus + FSRS Weak Tags Callout on Periodic Checkpoints */}
            {activeCheckpointMeta ? (
              <div className="rounded-xl border border-primary-border/75 bg-primary-tint/25 p-3 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="font-extrabold text-primary">محاور التراكم في نقطة التحقق:</span>
                  {activeCheckpointMeta.spiralFocusEn.map((focus) => (
                    <span
                      key={focus}
                      dir="ltr"
                      className="studio-badge bg-surface text-ink border-border-hairline font-latin text-[11px]"
                    >
                      <bdi dir="ltr">{focus}</bdi>
                    </span>
                  ))}
                </div>
                {fsrsWeakTags.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-bold text-warning-hover">تركيز أخطاء FSRS الشخصية:</span>
                    {fsrsWeakTags.map((tag) => (
                      <span
                        key={tag}
                        dir="ltr"
                        className="studio-badge bg-warning-tint text-warning-hover border-warning-border font-latin text-[11px]"
                      >
                        <bdi dir="ltr">{tag}</bdi>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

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
                      totalQuizPct >= effectivePassingPct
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
                      {effectivePassingPct}%)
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
            <div
              data-tour="quiz-question-card"
              className="studio-card p-4 sm:p-6 space-y-5"
            >
              <QuestionInteractionCard
                question={currentQuestion}
                questionIndex={currentIndex}
                totalQuestions={activeQuestions.length}
                attempt={currentAttempt}
                effectiveAudio={effectiveAudio}
                draftText={draftText}
                draftSlots={draftSlots}
                activeSlotIdx={activeSlotIdx}
                showModelAnswer={showModelAnswer}
                rubricChecks={rubricChecks}
                selfRating={selfRating}
                timerSeconds={timerSeconds}
                timerRunning={timerRunning}
                onChangeDraftText={setDraftText}
                onSetActiveSlotIdx={setActiveSlotIdx}
                onToggleModelAnswer={() => setShowModelAnswer((prev) => !prev)}
                onToggleRubricCheck={(idx) =>
                  setRubricChecks((prev) => {
                    const next = [...prev];
                    next[idx] = !next[idx];
                    return next;
                  })
                }
                onToggleTimerRunning={() => setTimerRunning((prev) => !prev)}
                onResetTimer={() => {
                  setTimerRunning(false);
                  setTimerSeconds(60);
                }}
                onAnswerMcq={handleMcqAnswer}
                onCheckFix={handleCheckFix}
                onTapWordChip={handleTapWordChip}
                onClearFillSlot={handleClearFillSlot}
                onCheckFill={handleCheckFill}
                onSaveInterviewPrompt={handleSaveInterviewPrompt}
              />

              {/* Navigation Footer */}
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
                          setCurrentIndex((prev) =>
                            Math.min(activeQuestions.length - 1, prev + 1),
                          )
                        }
                        className="studio-btn studio-btn-primary min-h-[44px] py-2 px-4 text-sm"
                      >
                        {!currentAttempt?.answered ? (
                          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : null}
                        <span>السؤال التالي</span>
                        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {currentAttempt?.answered ? (
                          <KeycapHint label="Enter" onPrimary />
                        ) : null}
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
                      {currentIndex === activeQuestions.length - 1 &&
                      answeredCount === activeQuestions.length ? (
                        <KeycapHint label="Enter" onPrimary />
                      ) : null}
                    </button>
                  </div>
                </div>

                <p className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <KeycapHint label="1–4" />
                    <span>لاختيار الإجابة</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <KeycapHint label="Enter" />
                    <span>للانتقال أو إنهاء الاختبار</span>
                  </span>
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default QuizEngine;
