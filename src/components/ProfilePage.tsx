import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  GraduationCap,
  Headphones,
  Keyboard,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import type {
  AppState,
  AudioSettings,
  EpisodeRange,
  InteractiveLesson,
  StudyActivityBucket,
  UserSettings,
  VideoResource,
  VideoTimeRange,
  RescheduleResult,
} from '@/types/coach';
import { CURRICULUM_RESOURCES } from '@/data/curriculum';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import { FREE_ENGLISH_BOOKS_LIBRARY } from '@/data/learningLibrary';
import { QUIZZES } from '@/data/quizzes';
import { TYPING_LESSONS } from '@/data/typingLessons';
import { AnimatedProgressBar, CountUpNumber } from '@/components/MotionPrimitives';
import { SetupModal, type SetupSection } from '@/components/SetupModal';
import type { CloudSyncStatus } from '@/components/HeaderStats';
import type { CloudAuthResult, CloudSignOutResult, PushCloudStateResult } from '@/utils/cloudSync';
import { getLearnerProgressReport, getScheduleMetrics } from '@/utils/scheduler';
import type { ImportBackupResult } from '@/utils/storage';

export interface ProfilePageProps {
  state: AppState;
  initialSettingsSection?: SetupSection;
  onOpenLessonPage: (lesson: InteractiveLesson) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenLibrary: () => void;
  onToggleBookRead: (bookId: string) => void;
  onApplySettings: (patch: Partial<UserSettings>) => RescheduleResult;
  onUpdateAudioSettings: (patch: Partial<AudioSettings>) => void;
  onToggleStrictStepLock: (enabled?: boolean) => void;
  onUpdatePlaylistLimit: (
    resourceId: string,
    range: EpisodeRange,
    options?: { activateTrack?: boolean },
  ) => RescheduleResult;
  onUpdateVideoTimeLimit: (
    resourceId: string,
    range: VideoTimeRange,
    options?: { activateTrack?: boolean },
  ) => RescheduleResult;
  onAddCustomResource: (resource: VideoResource) => RescheduleResult;
  onRemoveCustomResource: (resourceId: string) => RescheduleResult;
  onImportBackup: (jsonText: string) => ImportBackupResult;
  onResetAll: () => void;
  cloudUser: User | null;
  cloudSyncStatus: CloudSyncStatus;
  cloudLastSyncedAt: string | null;
  cloudConfigVersion: number;
  onCloudConfigUpdated: () => void;
  onCloudSignIn: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudSignUp: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudStartInstantSync: () => Promise<CloudAuthResult>;
  onCloudLinkEmail: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudSignOut: () => Promise<CloudSignOutResult>;
  onCloudPushNow: () => Promise<PushCloudStateResult>;
  onCloudPullNow: () => Promise<{ ok: boolean; summaryAr?: string; errorAr?: string }>;
}

const BUCKET_META: Array<{
  id: StudyActivityBucket;
  labelAr: string;
  barClass: string;
}> = [
  { id: 'lessons', labelAr: 'الدروس التفاعلية', barClass: 'bg-primary' },
  { id: 'video_books', labelAr: 'الفيديوهات والكتب', barClass: 'bg-sky-500' },
  { id: 'quizzes', labelAr: 'الاختبارات وتقييم الفهم', barClass: 'bg-emerald-500' },
  { id: 'speaking', labelAr: 'مختبر النطق والمايك', barClass: 'bg-amber-500' },
  { id: 'typing', labelAr: 'الكتابة السريعة بالكيبورد', barClass: 'bg-indigo-500' },
  { id: 'ai_tutor', labelAr: 'المعلم الذكي AI', barClass: 'bg-teal-500' },
];

export function formatDurationAr(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs} س ${mins} د`;
  }
  if (mins > 0) {
    return `${mins} د ${secs} ث`;
  }
  return `${secs} ثانية`;
}

export function ProfilePage({
  state,
  initialSettingsSection = 'general',
  onOpenLessonPage,
  onOpenQuiz,
  onOpenLibrary,
  onToggleBookRead,
  onApplySettings,
  onUpdateAudioSettings,
  onToggleStrictStepLock,
  onUpdatePlaylistLimit,
  onUpdateVideoTimeLimit,
  onAddCustomResource,
  onRemoveCustomResource,
  onImportBackup,
  onResetAll,
  cloudUser,
  cloudSyncStatus,
  cloudLastSyncedAt,
  cloudConfigVersion,
  onCloudConfigUpdated,
  onCloudSignIn,
  onCloudSignUp,
  onCloudStartInstantSync,
  onCloudLinkEmail,
  onCloudSignOut,
  onCloudPushNow,
  onCloudPullNow,
}: ProfilePageProps) {
  const [subView, setSubView] = useState<'achievements' | 'settings'>('achievements');

  const userName = state.settings.userName || 'حسام';
  const metrics = useMemo(() => getScheduleMetrics(state), [state]);
  const report = useMemo(() => getLearnerProgressReport(state), [state]);
  const telemetry = state.studyTelemetry;
  const totalActiveSeconds = telemetry?.totalActiveSeconds ?? 0;
  const curriculumHours = Math.round((metrics.completedMinutes / 60) * 10) / 10;

  const readBookIds = new Set(telemetry?.readBookIds ?? []);
  const postVideoList = Object.values(telemetry?.postVideoChecks ?? {});
  const watchedEpCount = Object.values(state.watchedEpisodes).reduce(
    (sum, eps) => sum + eps.length,
    0,
  );
  const completedTyping = Object.values(state.typingProgress ?? {});
  const bestWpm = completedTyping.reduce((max, r) => Math.max(max, r.bestWpm), 0);
  const passedTypingCount = completedTyping.filter((r) => r.passed).length;
  const pronScores = Object.values(state.pronunciationScores ?? {});
  const recentDays = useMemo(() => {
    const entries = Object.entries(telemetry?.byDateSeconds ?? {});
    return entries.sort((a, b) => b[0].localeCompare(a[0])).slice(0, 7);
  }, [telemetry?.byDateSeconds]);
  const maxDaySeconds = Math.max(60, ...recentDays.map((d) => d[1]));
  const completedQuizzes = QUIZZES.filter((q) => state.quizProgress[q.id]?.completed);

  return (
    <div className="space-y-6">
      {/* Personal Profile Banner */}
      <section className="studio-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <UserCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums text-xs">
                  المستوى الحالي: <bdi dir="ltr">{report.currentCefrLevel}</bdi>
                </span>
                <span className="studio-badge bg-warning-tint text-warning-hover border-warning-border tabular-nums text-xs">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  <span><CountUpNumber value={report.xpPoints} /> XP</span>
                </span>
                <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums text-xs">
                  أيام النشاط: {telemetry?.activeDates.length ?? 1}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
                ملف {userName} الشخصي وسجل الساعات والإنجازات
              </h2>
              <p className="text-sm text-ink-muted">
                يتابع معك الوقت الفعلي الذي قضيته في المذاكرة، الدروس المتقنة، الكتب المقروءة، اختبارات الفيديو، وسرعة الكيبورد.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSubView('achievements')}
              className={`studio-btn min-h-[44px] text-xs sm:text-sm py-2 px-4 ${
                subView === 'achievements' ? 'studio-btn-primary' : ''
              }`}
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>سجل الساعات والإنجازات</span>
            </button>
            <button
              type="button"
              onClick={() => setSubView('settings')}
              className={`studio-btn min-h-[44px] text-xs sm:text-sm py-2 px-4 ${
                subView === 'settings' ? 'studio-btn-primary' : ''
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>إعدادات الخطة والمزامنة</span>
            </button>
          </div>
        </div>
      </section>

      {subView === 'achievements' ? (
        <>
          {/* 4 Big Clear Metrics Cards */}
          <section
            aria-label="ملخص الساعات والإنجازات"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">وقت المذاكرة الفعلي</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                {formatDurationAr(totalActiveSeconds)}
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                + <bdi dir="ltr">{curriculumHours}h</bdi> ساعات منهج منجزة ({metrics.completedMinutes} د)
              </p>
            </div>

            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">الدروس والخطوات المتقنة</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-success-tint text-success">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                <bdi dir="ltr">{report.verifiedStepsCount} / 12</bdi>
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                نسبة النجاح الإجمالية: {report.overallSuccessRatePct}%
              </p>
            </div>

            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">الكتب والفيديوهات وفهمها</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                {readBookIds.size} كتب · {watchedEpCount + (telemetry?.completedVideoIds.length ?? 0)} فيديو
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                اختبارات ما بعد الفيديو المجتازة: {postVideoList.filter((c) => c.passed).length}
              </p>
            </div>

            <div className="studio-card p-4 sm:p-5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-muted">الكيبورد والنطق والاختبارات</span>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <Keyboard className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="text-lg sm:text-xl font-extrabold text-ink tabular-nums leading-snug">
                {bestWpm} WPM · {completedQuizzes.length}/{QUIZZES.length} اختبارات
              </p>
              <p className="text-xs text-ink-muted tabular-nums">
                تدريبات نطق مسجلة: {pronScores.length} · دروس كيبورد: {passedTypingCount}/{TYPING_LESSONS.length}
              </p>
            </div>
          </section>

          {/* Time Spent by Skill & Recent Days Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="studio-card p-4 sm:p-5 space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>توزيع ساعات ودقائق استخدامك للموقع حسب القسم</span>
                </h3>
              </div>

              <div className="space-y-3.5">
                {BUCKET_META.map((bucket) => {
                  const secs = telemetry?.byBucketSeconds?.[bucket.id] ?? 0;
                  const pct =
                    totalActiveSeconds > 0
                      ? Math.round((secs / totalActiveSeconds) * 100)
                      : 0;
                  return (
                    <div key={bucket.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="inline-flex items-center gap-2 font-bold text-ink">
                          <span
                            aria-hidden="true"
                            className={`h-2.5 w-2.5 rounded-full shrink-0 ${bucket.barClass}`}
                          />
                          <span>{bucket.labelAr}</span>
                        </span>
                        <span className="text-xs font-semibold text-ink-muted tabular-nums">
                          {formatDurationAr(secs)} · <bdi dir="ltr">{pct}%</bdi>
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={bucket.labelAr}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                        className="h-2.5 rounded-full bg-surface-subtle overflow-hidden"
                      >
                        <div
                          className={`h-full rounded-full progress-bar-fill ${bucket.barClass}`}
                          style={{ width: `${Math.max(pct, secs > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="studio-card p-4 sm:p-5 space-y-4 lg:col-span-5">
              <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>سجل الساعات اليومي الفعلي</span>
              </h3>

              {recentDays.length > 0 ? (
                <div className="space-y-3">
                  {recentDays.map(([dateStr, secs]) => (
                    <div key={dateStr} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <bdi dir="ltr" className="font-mono font-bold text-ink">
                          {dateStr}
                        </bdi>
                        <span className="text-xs font-semibold text-ink-muted tabular-nums">
                          {formatDurationAr(secs)}
                        </span>
                      </div>
                      <AnimatedProgressBar
                        valuePct={Math.round((secs / maxDaySeconds) * 100)}
                        label={`وقت الدراسة ليوم ${dateStr}`}
                        heightClass="h-2.5"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-muted leading-relaxed">
                  يبدأ العداد التلقائي بحساب دقائقك وساعاتك الفعلية فور تنقلك بين الدروس، الفيديو، الكتب، والاختبارات.
                </p>
              )}
            </section>
          </div>

          {/* Lessons Progress + Post-Video Checks + Free Books Tracker */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Completed & In-Progress Lessons */}
            <section className="studio-card p-4 sm:p-5 space-y-3.5">
              <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>سجل الدروس الـ 12 ومستوياتها</span>
              </h3>
              <div className="studio-scroll-strip overflow-y-auto overflow-x-hidden space-y-2 max-h-80 pe-1">
                {INTERACTIVE_LESSONS.map((lesson) => {
                  const verif = state.aiVerifiedLessons?.[lesson.id];
                  const isDone =
                    Boolean(verif?.passed) ||
                    (state.completedLessonIds ?? []).includes(lesson.id);
                  return (
                    <div
                      key={lesson.id}
                      className="rounded-xl border border-border-hairline bg-surface-muted/40 px-3.5 py-2.5 flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs sm:text-sm font-bold text-ink truncate">
                          {lesson.orderIndex}. {lesson.titleAr}
                        </p>
                        <p className="text-xs text-ink-muted tabular-nums">
                          <bdi dir="ltr">{lesson.cefrLevel}</bdi> ·{' '}
                          {verif ? `تقييم AI: ${verif.scorePct}%` : isDone ? 'منجز ✓' : 'لم يُختبر بعد'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenLessonPage(lesson)}
                        className="studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0"
                      >
                        فتح الدرس
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Free Books & Post-Video Comprehensions */}
            <section className="studio-card p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>الكتب المجانية واختبارات ما بعد الفيديو</span>
                </h3>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="studio-btn studio-btn-ghost min-h-[40px] py-1.5 px-3 text-xs text-primary shrink-0"
                >
                  افتح المكتبة الكاملة
                </button>
              </div>

              {postVideoList.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-ink-muted">نتائج اختبارات الفهم بعد الفيديو:</p>
                  {postVideoList.map((check) => (
                    <div
                      key={check.resourceId}
                      className="rounded-xl border border-border-hairline bg-surface-muted/40 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-ink truncate">{check.videoTitleAr}</span>
                      <span
                        className={`studio-badge text-xs tabular-nums shrink-0 ${
                          check.passed
                            ? 'bg-success-tint text-success border-success-border'
                            : 'bg-warning-tint text-warning-hover border-warning-border'
                        }`}
                      >
                        {check.scorePct}% {check.passed ? 'مفهوم ✓' : 'للمراجعة'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="studio-scroll-strip overflow-y-auto overflow-x-hidden space-y-2 max-h-60 pe-1">
                {FREE_ENGLISH_BOOKS_LIBRARY.slice(0, 6).map((book) => {
                  const isRead = readBookIds.has(book.id);
                  return (
                    <div
                      key={book.id}
                      className="rounded-xl border border-border-hairline bg-surface-muted/35 px-3.5 py-2.5 flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <a
                          href={book.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs sm:text-sm font-bold text-primary hover:underline inline-flex items-center gap-1 max-w-full truncate"
                        >
                          <span className="truncate">{book.titleAr}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                        <p className="text-xs text-ink-muted">
                          <bdi dir="ltr">{book.cefrLevel}</bdi> · {book.sourceName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleBookRead(book.id)}
                        className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0 ${
                          isRead ? 'is-selected' : ''
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isRead ? 'مقروء ✓' : 'علّم كمقروء'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-border-hairline flex flex-wrap items-center gap-2">
                {QUIZZES.slice(0, 3).map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => onOpenQuiz(q.id)}
                    className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>{q.titleAr}</span>
                  </button>
                ))}
                <span className="text-xs text-ink-muted ms-auto flex items-center gap-1.5">
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{CURRICULUM_RESOURCES.length} مرجع فيديو</span>
                </span>
              </div>
            </section>
          </div>
        </>
      ) : (
        /* Inline Settings, Backup & Supabase Cloud Sync — Zero Popups! */
        <SetupModal
          isOpen
          inlineMode
          initialSection={initialSettingsSection}
          state={state}
          strictStepLock={state.strictStepLock ?? true}
          onClose={() => setSubView('achievements')}
          onApplySettings={onApplySettings}
          onUpdateAudioSettings={onUpdateAudioSettings}
          onToggleStrictStepLock={onToggleStrictStepLock}
          onUpdatePlaylistLimit={onUpdatePlaylistLimit}
          onUpdateVideoTimeLimit={onUpdateVideoTimeLimit}
          onAddCustomResource={onAddCustomResource}
          onRemoveCustomResource={onRemoveCustomResource}
          onImportBackup={onImportBackup}
          onResetAll={onResetAll}
          cloudConnected={Boolean(cloudUser)}
          cloudIsAnonymous={Boolean(cloudUser?.is_anonymous)}
          cloudUserEmail={cloudUser?.email ?? null}
          cloudSyncStatus={cloudSyncStatus}
          cloudLastSyncedAt={cloudLastSyncedAt}
          cloudConfigVersion={cloudConfigVersion}
          onCloudConfigUpdated={onCloudConfigUpdated}
          onCloudSignIn={onCloudSignIn}
          onCloudSignUp={onCloudSignUp}
          onCloudStartInstantSync={onCloudStartInstantSync}
          onCloudLinkEmail={onCloudLinkEmail}
          onCloudSignOut={onCloudSignOut}
          onCloudPushNow={onCloudPushNow}
          onCloudPullNow={onCloudPullNow}
        />
      )}
    </div>
  );
}

export default ProfilePage;
