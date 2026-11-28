import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Film,
  GraduationCap,
  Loader2,
  Lock,
  MessageSquare,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  AiLessonVerification,
  AiSourceAndLessonRecommendation,
  AppState,
  CefrLevel,
  InteractiveLesson,
} from '@/types/coach';
import { CURRICULUM_RESOURCES, getResourceById } from '@/data/curriculum';
import { INTERACTIVE_LESSONS, getLessonById } from '@/data/lessons';
import {
  CURATED_EXTERNAL_CHANNELS,
  getFreeBookById,
  getLessonTeacherPrescription,
} from '@/data/learningLibrary';
import { getPeriodicCheckpointAfterLesson } from '@/data/quizzes';
import {
  buildLocalAiSourceAndLessonRecommendation,
  rankSourcesAndPickNextLessonWithAi,
} from '@/utils/aiTutor';
import {
  getLearnerProgressReport,
  isCheckpointUnlocked,
  isLessonUnlocked,
} from '@/utils/scheduler';

export interface LessonsDirectoryPageProps {
  state: AppState;
  aiVerifiedLessons?: Record<string, AiLessonVerification>;
  strictStepLock?: boolean;
  onOpenLessonPage: (lesson: InteractiveLesson, initialStep?: 1 | 2 | 3 | 4) => void;
  onOpenLibrary?: () => void;
  onToggleStrictStepLock?: (enabled?: boolean) => void;
  /** Optional v2 callback to jump straight into a Periodic Spiral Checkpoint (Lessons 3, 6, 9, 12) */
  onOpenCheckpointQuiz?: (checkpointId: string) => void;
  aiRecommendation?: AiSourceAndLessonRecommendation;
  isRankingSources?: boolean;
  onRankSourcesWithAi?: (focusNoteAr?: string) => Promise<AiSourceAndLessonRecommendation>;
  onOpenStudioResource?: (
    resourceId: string,
    opts?: { episodeIndex?: number; segmentId?: string },
  ) => void;
}

const CEFR_BADGES: Record<CefrLevel, { labelAr: string; cls: string }> = {
  A0: { labelAr: 'A0 · التأسيس من الصفر', cls: 'bg-warning-tint text-warning-hover border-warning-border' },
  A1: { labelAr: 'A1 · أساسيات المحادثة', cls: 'bg-primary-tint text-primary border-primary-border' },
  A2: { labelAr: 'A2 · التواصل اليومي', cls: 'bg-surface-muted text-ink border-border-strong' },
  B1: { labelAr: 'B1 · الطلاقة المتوسطة', cls: 'bg-success-tint text-success border-success-border' },
  B2: { labelAr: 'B2 · محادثات الأجانب والعمل', cls: 'bg-primary-tint text-primary border-primary-border' },
  C1: { labelAr: 'C1 · الإتقان والطلاقة الكاملة', cls: 'bg-success text-white border-success' },
};

export function LessonsDirectoryPage({
  state,
  aiVerifiedLessons,
  strictStepLock: _strictStepLock = true,
  onOpenLessonPage,
  onOpenLibrary,
  onToggleStrictStepLock: _onToggleStrictStepLock,
  onOpenCheckpointQuiz,
  aiRecommendation,
  isRankingSources = false,
  onRankSourcesWithAi,
  onOpenStudioResource,
}: LessonsDirectoryPageProps) {
  const [cefrFilter, setCefrFilter] = useState<'all' | CefrLevel>('all');
  const [lockNoticeAr, setLockNoticeAr] = useState<string | null>(null);
  const [localAiRec, setLocalAiRec] = useState<AiSourceAndLessonRecommendation | null>(null);
  const [localRankingBusy, setLocalRankingBusy] = useState(false);

  const effectiveState = useMemo<AppState>(
    () => ({
      ...state,
      aiVerifiedLessons: aiVerifiedLessons ?? state.aiVerifiedLessons ?? {},
      strictStepLock: true,
    }),
    [state, aiVerifiedLessons],
  );

  const report = useMemo(() => getLearnerProgressReport(effectiveState), [effectiveState]);
  const orderedLessons = useMemo(
    () => [...INTERACTIVE_LESSONS].sort((a, b) => a.orderIndex - b.orderIndex),
    [],
  );

  const allVideoResources = useMemo(
    () => [...CURRICULUM_RESOURCES, ...(effectiveState.customResources ?? [])],
    [effectiveState.customResources],
  );

  const fallbackAiRec = useMemo(
    () =>
      buildLocalAiSourceAndLessonRecommendation(
        effectiveState,
        undefined,
        allVideoResources,
        CURATED_EXTERNAL_CHANNELS,
      ),
    [effectiveState, allVideoResources],
  );

  const effectiveAiRec = aiRecommendation ?? localAiRec ?? fallbackAiRec;
  const rankingBusy = isRankingSources || localRankingBusy;

  const aiPickedLesson =
    getLessonById(effectiveAiRec.nextLesson.lessonId) ??
    orderedLessons.find((l) => l.orderIndex === report.unlockedStepNumber) ??
    orderedLessons[0];
  const aiTopVideo = getResourceById(
    effectiveAiRec.topVideoResourceId,
    effectiveState.customResources,
  );
  const aiTopChannel = CURATED_EXTERNAL_CHANNELS.find(
    (c) => c.id === effectiveAiRec.topExternalChannelId,
  );

  const handleRefreshAiPick = async () => {
    if (rankingBusy) return;
    if (onRankSourcesWithAi) {
      await onRankSourcesWithAi();
      return;
    }
    setLocalRankingBusy(true);
    try {
      const nextRec = await rankSourcesAndPickNextLessonWithAi({
        state: effectiveState,
        resources: allVideoResources,
        externalChannels: CURATED_EXTERNAL_CHANNELS,
      });
      setLocalAiRec(nextRec);
    } finally {
      setLocalRankingBusy(false);
    }
  };

  const visibleLessons = useMemo(() => {
    if (cefrFilter === 'all') return orderedLessons;
    return orderedLessons.filter((l) => l.cefrLevel === cefrFilter);
  }, [orderedLessons, cefrFilter]);

  const activeLesson =
    orderedLessons.find((l) => l.orderIndex === report.unlockedStepNumber) ?? orderedLessons[0];
  const verifiedMap = effectiveState.aiVerifiedLessons ?? {};
  const postVideoChecks = effectiveState.studyTelemetry?.postVideoChecks ?? {};

  return (
    <div className="space-y-6">
      {/* Focused Directory Header */}
      <section className="studio-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums text-xs">
                <bdi dir="ltr">{report.verifiedStepsCount} / 12</bdi> درس متقن
              </span>
              <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-xs">
                كل درس يفتح في غرفة دراسة هادئة بـ ٤ بوابات متسلسلة
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
              منهج الدروس التفاعلي (<bdi dir="ltr">A0 → B1</bdi>)
            </h2>
            <p className="text-sm text-ink-muted">
              تدرّج منظّم: ١) حزمة الفيديوهات ← ٢) ملف الدراسة التفاعلي و <bdi dir="ltr">PDF</bdi> ← ٣) المناقشة الصوتية الحية ← ٤) اختبار الدرس.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLessonPage(activeLesson)}
              className="studio-btn studio-btn-primary min-h-[44px] text-xs sm:text-sm py-2.5 px-4"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>افتح درسك الحالي (الخطوة {activeLesson.orderIndex})</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="studio-badge min-h-[40px] bg-primary-tint text-primary border-primary-border text-xs py-2 px-3">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>الترتيب التسلسلي: إلزامي خطوة بخطوة</span>
            </span>
          </div>
        </div>

        {/* In-App AI Next Lesson + Top Source Strip */}
        <div className="rounded-xl border border-primary-border bg-primary-tint/35 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>المعلم الذكي — اختيار الدرس والمصادر الآن</span>
              </span>
              <span className="studio-badge bg-surface text-ink border-border-hairline text-[11px] tabular-nums">
                خطوة <bdi dir="ltr">{effectiveAiRec.nextLesson.orderIndex}</bdi> ·{' '}
                <bdi dir="ltr">{effectiveAiRec.nextLesson.cefrLevel}</bdi>
              </span>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-ink">
              الدرس الأنسب الآن: {effectiveAiRec.nextLesson.titleAr}
            </p>
            <p className="text-xs text-ink-muted leading-relaxed">
              {effectiveAiRec.nextLesson.reasonAr}
              {aiTopVideo ? ` · الفيديو المرشّح: ${aiTopVideo.titleAr}` : ''}
              {aiTopChannel ? ` · المنصة: ${aiTopChannel.name}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenLessonPage(aiPickedLesson, effectiveAiRec.nextLesson.suggestedStep)
              }
              className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-3 text-xs"
            >
              <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>افتح ترشيح المعلم (مرحلة {effectiveAiRec.nextLesson.suggestedStep})</span>
            </button>
            {aiTopVideo && onOpenStudioResource ? (
              <button
                type="button"
                onClick={() =>
                  onOpenStudioResource(aiTopVideo.id, {
                    episodeIndex: effectiveAiRec.topVideoEpisodeIndex,
                    segmentId: effectiveAiRec.topVideoSegmentId,
                  })
                }
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface"
              >
                <Film className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <span>شاهد الفيديو</span>
              </button>
            ) : null}
            {aiTopChannel ? (
              <a
                href={aiTopChannel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface"
              >
                <ExternalLink className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                <bdi dir="ltr">{aiTopChannel.name}</bdi>
              </a>
            ) : null}
            <button
              type="button"
              disabled={rankingBusy}
              onClick={() => void handleRefreshAiPick()}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface"
            >
              {rankingBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary shrink-0" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              )}
              <span>أعد الترتيب والاختيار بالـ AI</span>
            </button>
          </div>
        </div>

        {/* Clean Level Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-hairline">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'كل المراحل (12)' },
                { id: 'A0', label: 'A0 · الصفر (1–4)' },
                { id: 'A1', label: 'A1 · الأساس (5–7)' },
                { id: 'A2', label: 'A2 · التواصل (8–10)' },
                { id: 'B1', label: 'B1 · الطلاقة (11–12)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={cefrFilter === tab.id}
                onClick={() => setCefrFilter(tab.id)}
                className={`studio-btn min-h-[40px] text-xs py-1.5 px-3.5 ${
                  cefrFilter === tab.id ? 'is-selected' : ''
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {onOpenLibrary ? (
            <button
              type="button"
              onClick={onOpenLibrary}
              className="studio-btn studio-btn-ghost min-h-[40px] text-xs text-primary px-3"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>مكتبة الكتب والمصادر المجانية</span>
            </button>
          ) : null}
        </div>
      </section>

      {lockNoticeAr ? (
        <div
          role="status"
          className="rounded-xl border border-warning-border bg-warning-tint px-4 py-3 text-xs sm:text-sm font-semibold text-ink flex items-center justify-between gap-2"
        >
          <span>{lockNoticeAr}</span>
          <button
            type="button"
            onClick={() => setLockNoticeAr(null)}
            className="studio-btn min-h-[36px] py-1 px-3 text-xs font-bold"
          >
            إغلاق
          </button>
        </div>
      ) : null}

      {/* Clean Calm CEFR Syllabus Grid with 4-Stage Gate Badges */}
      <div
        data-tour="lessons-directory-grid"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {visibleLessons.map((lesson) => {
          const unlocked = isLessonUnlocked(effectiveState, lesson.orderIndex);
          const verified = verifiedMap[lesson.id];
          const gate = state.lessonGates?.[lesson.id];
          const draft = state.lessonDrafts?.[lesson.id];
          const isPassed =
            Boolean(verified?.passed) ||
            Boolean(gate?.quizPassed) ||
            (effectiveState.completedLessonIds ?? []).includes(lesson.id);
          const isCurrent = lesson.orderIndex === report.unlockedStepNumber && !isPassed;
          const isAiRecommended = effectiveAiRec.nextLesson.lessonId === lesson.id;
          const prescription = getLessonTeacherPrescription(lesson);
          const primaryVideo = getResourceById(
            prescription.primaryVideoResourceId,
            state.customResources,
          );
          const primaryBook = getFreeBookById(prescription.primaryBookId);
          const videoCheck = postVideoChecks[prescription.primaryVideoResourceId];
          const levelMeta = CEFR_BADGES[lesson.cefrLevel];

          const videoDone = Boolean(
            (gate?.videoWatchedPct ?? 0) >= 80 ||
              (gate?.videoCheckpointsPassed?.length ?? 0) > 0 ||
              videoCheck?.passed ||
              draft?.videoTakeawaysConfirmed ||
              isPassed,
          );
          const workbookDone = Boolean(
            gate?.workbookStudied ||
              (draft?.tapSolved && draft?.audioMatchSolved) ||
              isPassed,
          );
          const discussionDone = Boolean(
            gate?.discussionPassed || verified?.passed || isPassed,
          );
          const quizDone = Boolean(
            gate?.quizPassed ||
              (lesson.linkedQuizId &&
                state.quizProgress?.[lesson.linkedQuizId]?.completed) ||
              isPassed,
          );

          const stageBadges: Array<{
            step: 1 | 2 | 3 | 4;
            labelAr: string;
            done: boolean;
            Icon: typeof Film;
          }> = [
            { step: 1, labelAr: 'Video', done: videoDone, Icon: Film },
            { step: 2, labelAr: 'Workbook', done: workbookDone, Icon: FileText },
            { step: 3, labelAr: 'Discussion', done: discussionDone, Icon: MessageSquare },
            { step: 4, labelAr: 'Quiz', done: quizDone, Icon: ClipboardCheck },
          ];

          const checkpointAfter = getPeriodicCheckpointAfterLesson(lesson.orderIndex);
          const checkpointUnlocked = checkpointAfter
            ? isCheckpointUnlocked(effectiveState, checkpointAfter.afterLessonOrder)
            : false;
          const checkpointPassed = checkpointAfter
            ? Boolean(
                state.checkpointProgress?.[checkpointAfter.id]?.passed ||
                  state.quizProgress?.[checkpointAfter.id]?.completed,
              )
            : false;

          return (
            <article
              key={lesson.id}
              className={`studio-card p-5 flex flex-col justify-between gap-4 transition-all ${
                !unlocked
                  ? 'studio-card-locked'
                  : isAiRecommended
                    ? 'border-primary ring-2 ring-primary/30 bg-primary-tint/15'
                    : isCurrent
                      ? 'border-primary ring-1 ring-primary/25 bg-primary-tint/10'
                      : isPassed
                        ? 'border-success-border bg-success-tint/15'
                        : ''
              }`}
            >
              <div className="space-y-3">
                {/* Step Number Circle + CEFR Pill + Single Status Pill */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums ${
                        isPassed
                          ? 'bg-success text-white'
                          : isCurrent || isAiRecommended
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : !unlocked
                              ? 'bg-surface text-ink border border-border-strong'
                              : 'bg-primary-tint text-primary border border-primary-border'
                      }`}
                    >
                      {lesson.orderIndex}
                    </span>

                    <span className={`studio-badge text-xs tabular-nums ${levelMeta.cls}`}>
                      <bdi dir="ltr">{lesson.cefrLevel}</bdi> · خطوة{' '}
                      <bdi dir="ltr">{lesson.orderIndex}</bdi>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-1 shrink-0">
                    {isAiRecommended ? (
                      <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px] shrink-0">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>ترشيح المعلم الذكي</span>
                      </span>
                    ) : null}
                    {isPassed ? (
                      <span className="studio-badge bg-success-tint text-success border-success-border text-xs tabular-nums shrink-0">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>متقن {verified?.scorePct ? `${verified.scorePct}%` : ''}</span>
                      </span>
                    ) : isCurrent && !isAiRecommended ? (
                      <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs shrink-0">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>درسك الآن</span>
                      </span>
                    ) : !unlocked ? (
                      <span className="studio-badge bg-surface text-ink-muted border-border-strong text-xs shrink-0">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>مقفول</span>
                      </span>
                    ) : null}
                  </div>
                </div>

                {isAiRecommended ? (
                  <p className="rounded-lg border border-primary-border bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-primary leading-relaxed">
                    {effectiveAiRec.nextLesson.recommendedActionAr}
                  </p>
                ) : null}

                <div>
                  <h3 className="text-base font-extrabold text-ink leading-snug">
                    {lesson.titleAr}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted mt-1.5 line-clamp-2 leading-relaxed">
                    {lesson.goalAr}
                  </p>
                </div>

                {/* 4-Stage Gate Completion Badges (Video -> Workbook/PDF -> Discussion -> Quiz) */}
                <div className="grid grid-cols-2 gap-1.5" aria-label="بوابات إتقان الدرس الأربعة">
                  {stageBadges.map(({ step, labelAr, done, Icon }) => {
                    const badgeInner = (
                      <>
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" aria-hidden="true" />
                        ) : (
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate font-latin">
                          {step}. {labelAr}
                        </span>
                      </>
                    );

                    if (!unlocked) {
                      return (
                        <span
                          key={step}
                          className="rounded-lg border border-border-hairline bg-surface px-2.5 py-1.5 text-[11px] font-bold text-ink-muted flex items-center gap-1.5"
                        >
                          {badgeInner}
                        </span>
                      );
                    }

                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => onOpenLessonPage(lesson, step)}
                        className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold flex items-center gap-1.5 transition-colors text-start ${
                          done
                            ? 'border-success-border bg-success-tint/45 text-success hover:bg-success-tint/70'
                            : 'border-border-hairline bg-surface-muted/65 text-ink-muted hover:border-primary-border hover:text-primary'
                        }`}
                      >
                        {badgeInner}
                      </button>
                    );
                  })}
                </div>

                {/* Teacher's Prescribed Video & Book Pill Summary */}
                <div
                  className={`rounded-xl border border-border-hairline p-2.5 space-y-1 text-xs text-ink-muted ${
                    !unlocked ? 'bg-surface' : 'bg-surface-muted/55'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Film className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      فيديو: <strong className="text-ink">{primaryVideo?.channel ?? 'مرجعي'}</strong>
                    </span>
                  </div>
                  {primaryBook ? (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        كتاب: <strong className="text-ink">{primaryBook.sourceName}</strong>
                      </span>
                    </div>
                  ) : null}
                </div>

                {/* Periodic Spiral Checkpoint Milestone after Lessons 3, 6, 9, 12 */}
                {checkpointAfter ? (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-primary-border/70 bg-primary-tint/25 px-3 py-2 text-xs">
                    <span className="font-bold text-ink flex items-center gap-1.5 min-w-0">
                      <Award className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {checkpointAfter.moduleTagAr}
                      </span>
                    </span>
                    {onOpenCheckpointQuiz && checkpointUnlocked ? (
                      <button
                        type="button"
                        onClick={() => onOpenCheckpointQuiz(checkpointAfter.id)}
                        className="studio-btn min-h-[32px] py-1 px-2.5 text-[11px] font-bold shrink-0"
                      >
                        {checkpointPassed ?'مراجعة':'ابدأ التحقق'}
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-ink-muted shrink-0">
                        {checkpointPassed ?'مجتاز':'تراكمي'}
                      </span>
                    )}
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!unlocked) {
                    setLockNoticeAr(
                      `لفتح الخطوة ${lesson.orderIndex}، أتمّ أولاً الخطوة ${lesson.orderIndex - 1} في غرفة الدرس الخاصة بها.`,
                    );
                    return;
                  }
                  onOpenLessonPage(lesson);
                }}
                className={`studio-btn min-h-[44px] w-full py-2.5 px-4 text-xs sm:text-sm ${
                  isCurrent
                    ? 'studio-btn-primary'
                    : !unlocked
                      ? 'bg-surface text-ink-muted border-dashed border-border-strong hover:border-ink-muted hover:text-ink'
                      : ''
                }`}
              >
                {unlocked ? (
                  <>
                    <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isPassed ? 'مراجعة غرفة الدرس' : 'دخول غرفة الدرس الهادئة'}</span>
                    <ArrowLeft className="h-4 w-4 ms-auto shrink-0" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>يُفتح بعد الخطوة {lesson.orderIndex - 1}</span>
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default LessonsDirectoryPage;
