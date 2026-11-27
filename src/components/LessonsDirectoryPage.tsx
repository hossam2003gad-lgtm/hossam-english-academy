import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Film,
  GraduationCap,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  AiLessonVerification,
  AppState,
  CefrLevel,
  InteractiveLesson,
} from '@/types/coach';
import { getResourceById } from '@/data/curriculum';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import { getFreeBookById, getLessonTeacherPrescription } from '@/data/learningLibrary';
import { getLearnerProgressReport, isLessonUnlocked } from '@/utils/scheduler';

export interface LessonsDirectoryPageProps {
  state: AppState;
  aiVerifiedLessons?: Record<string, AiLessonVerification>;
  strictStepLock?: boolean;
  onOpenLessonPage: (lesson: InteractiveLesson, initialStep?: 1 | 2 | 3 | 4) => void;
  onOpenLibrary?: () => void;
  onToggleStrictStepLock?: (enabled?: boolean) => void;
}

const CEFR_BADGES: Record<CefrLevel, { labelAr: string; cls: string }> = {
  A0: { labelAr: 'A0 · التأسيس من الصفر', cls: 'bg-warning-tint text-warning-hover border-warning-border' },
  A1: { labelAr: 'A1 · أساسيات المحادثة', cls: 'bg-primary-tint text-primary border-primary-border' },
  A2: { labelAr: 'A2 · التواصل اليومي', cls: 'bg-slate-tint text-slate-accent border-border-strong' },
  B1: { labelAr: 'B1 · الطلاقة المتوسطة', cls: 'bg-success-tint text-success border-success-border' },
};

export function LessonsDirectoryPage({
  state,
  aiVerifiedLessons,
  strictStepLock: _strictStepLock = true,
  onOpenLessonPage,
  onOpenLibrary,
  onToggleStrictStepLock: _onToggleStrictStepLock,
}: LessonsDirectoryPageProps) {
  const [cefrFilter, setCefrFilter] = useState<'all' | CefrLevel>('all');
  const [lockNoticeAr, setLockNoticeAr] = useState<string | null>(null);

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
                <bdi dir="ltr">{report.verifiedStepsCount} / 12</bdi> درس موثّق
              </span>
              <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-xs">
                كل درس يفتح في صفحة مستقلة هادئة (شاهد + اقرأ + اختبر فهمك)
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
              دروس المسار التفاعلي ({orderedLessons.length} صفحة درس مستقلة)
            </h2>
            <p className="text-sm text-ink-muted">
              في صفحة كل درس يقترح عليك معلمك الشخصي الفيديو الأنسب وكتاباً مجانياً للقراءة، وبعد الفيديو يختبر فهمك ويعدّل خطتك تلقائياً.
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
              <span>تصفّح مكتبة الكتب المجانية الكاملة</span>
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

      {/* Clean Calm Cards Grid: Step Circle + CEFR + Status Pill + Title/Goal + 1 Clear CTA */}
      <div
        data-tour="lessons-directory-grid"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {visibleLessons.map((lesson) => {
          const unlocked = isLessonUnlocked(effectiveState, lesson.orderIndex);
          const verified = verifiedMap[lesson.id];
          const isPassed =
            Boolean(verified?.passed) ||
            (effectiveState.completedLessonIds ?? []).includes(lesson.id);
          const isCurrent = lesson.orderIndex === report.unlockedStepNumber && !isPassed;
          const prescription = getLessonTeacherPrescription(lesson);
          const primaryVideo = getResourceById(
            prescription.primaryVideoResourceId,
            state.customResources,
          );
          const primaryBook = getFreeBookById(prescription.primaryBookId);
          const videoCheck = postVideoChecks[prescription.primaryVideoResourceId];
          const levelMeta = CEFR_BADGES[lesson.cefrLevel];

          return (
            <article
              key={lesson.id}
              className={`studio-card p-5 flex flex-col justify-between gap-4 transition-all ${
                !unlocked
                  ? 'studio-card-locked'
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
                          : isCurrent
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

                  {isPassed ? (
                    <span className="studio-badge bg-success-tint text-success border-success-border text-xs tabular-nums shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>متقن {verified?.scorePct ? `${verified.scorePct}%` : '✓'}</span>
                    </span>
                  ) : isCurrent ? (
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

                <div>
                  <h3 className="text-base font-extrabold text-ink leading-snug">
                    {lesson.titleAr}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-muted mt-1.5 line-clamp-2 leading-relaxed">
                    {lesson.goalAr}
                  </p>
                </div>

                {/* Teacher's Prescribed Video & Book pill summary */}
                <div
                  className={`rounded-xl border border-border-hairline p-3 space-y-1.5 text-xs text-ink-muted ${
                    !unlocked ? 'bg-surface' : 'bg-surface-muted/65'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Film className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      فيديو: <strong className="text-ink">{primaryVideo?.channel ?? 'مرجعي'}</strong>
                    </span>
                    {videoCheck?.passed ? (
                      <span className="ms-auto text-success font-bold shrink-0">فُهم ✓</span>
                    ) : null}
                  </div>
                  {primaryBook ? (
                    <div className="flex items-center gap-1.5 min-w-0">
                      <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        قراءة: <strong className="text-ink">{primaryBook.sourceName}</strong>
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!unlocked) {
                    setLockNoticeAr(
                      `لفتح الخطوة ${lesson.orderIndex}، أتمّ أولاً الخطوة ${lesson.orderIndex - 1} في صفحتها الخاصة.`,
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
                    <span>{isPassed ? 'مراجعة صفحة الدرس' : 'افتح صفحة الدرس'}</span>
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
