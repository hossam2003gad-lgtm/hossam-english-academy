import type { Session, SupabaseClient, User } from '@supabase/supabase-js';
import { DEFAULT_USER_SETTINGS } from '@/data/curriculum';
import { getLessonById } from '@/data/lessons';
import { getSupabaseClient } from '@/lib/supabase';
import {
  generateSchedule,
  mergeStudentPresence,
  mergeStudyTelemetry,
  mergeTeacherChatMessages,
  mergeTeacherDirectives,
  mergeTeacherResources,
  normalizeDailyMood,
  normalizeUserSettings,
  sanitizeAdaptivePlanAnalysis,
  sanitizeAiBrainPlanDecision,
  sanitizeCapstoneExams,
  sanitizeCheckpointProgress,
  sanitizeFsrsCards,
  sanitizeLearnerMemoryProfile,
  sanitizeLessonDrafts,
  sanitizeLessonGates,
  sanitizePlacementDiagnosticResult,
  sanitizeStreakFreezeState,
  sanitizeStudentPresence,
  sanitizeStudyTelemetry,
  sanitizeTeacherAttachedResources,
  sanitizeTeacherChatMessages,
  sanitizeTeacherDirectives,
  sanitizeTeacherMonitorConfig,
} from '@/utils/scheduler';
import type {
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiLessonVerification,
  AppState,
  CapstoneExamProgress,
  FsrsCardRecord,
  LearnerMemoryProfile,
  LessonDraftProgress,
  LessonStageGateState,
  PeriodicCheckpointProgress,
  QuizProgress,
  RescheduleLogEntry,
  StreakFreezeState,
  StudentPresenceStatus,
  StudyTask,
  TeacherAttachedResource,
  TeacherDirective,
  TeacherMonitorConfig,
  TeacherStudentChatMessage,
  UserSettings,
  VideoResource,
} from '@/types/coach';

export const CLOUD_STATES_TABLE = 'interview_coach_states';

export interface CloudSessionResult {
  ok: boolean;
  session: Session | null;
  user: User | null;
  errorAr?: string;
}

export interface CloudAuthResult {
  ok: boolean;
  session: Session | null;
  user: User | null;
  needsEmailConfirmation?: boolean;
  messageAr?: string;
  errorAr?: string;
}

export interface CloudSignOutResult {
  ok: boolean;
  errorAr?: string;
}

export interface PullCloudStateResult {
  ok: boolean;
  state?: AppState;
  updatedAt?: string;
  notFound?: boolean;
  errorAr?: string;
}

export interface PushCloudStateResult {
  ok: boolean;
  updatedAt?: string;
  errorAr?: string;
}

export interface ReconcileStatesResult {
  state: AppState;
  winner: 'local' | 'cloud' | 'merged';
  summaryAr: string;
}

const NOT_CONFIGURED_ERROR_AR =
  'لم يتم ربط Supabase بعد. يمكنك إضافة رابط المشروع ومفتاح Anon من الإعدادات أو عبر متغيرات البيئة.';

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

const SECRET_PATTERNS: RegExp[] = [
  /Bearer\s+[A-Za-z0-9._\-+/=]{4,}/gi,
  /\bgsk_[A-Za-z0-9_\-]{4,}/g,
  /\bAIza[0-9A-Za-z_\-]{4,}/g,
  /\bsk-[A-Za-z0-9_\-]{4,}/g,
];

/**
 * Redacts personal API keys & authorization tokens (`gsk_`, `AIza`, `sk-`, `Bearer `)
 * from any string before persisting to cloud storage.
 */
export function redactSecretsInText(value: string): string {
  let sanitized = value;
  for (const pattern of SECRET_PATTERNS) {
    sanitized = sanitized.replace(pattern, '[REDACTED]');
  }
  return sanitized;
}

function redactSecretsDeep<T>(value: T): T {
  if (typeof value === 'string') {
    return redactSecretsInText(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSecretsDeep(item)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (key === 'apiKeys') {
        out[key] = {};
      } else {
        out[key] = redactSecretsDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

/**
 * Produces a cloud-safe copy of `AppState`: strictly strips all `apiKeys`
 * and scrubs any secret tokens (`gsk_`, `AIza`, `sk-`, `Bearer `) across fields.
 */
export function sanitizeStateForCloud(state: AppState): AppState {
  const scrubbed = redactSecretsDeep(state);
  return {
    ...scrubbed,
    settings: {
      ...scrubbed.settings,
      aiTutor: scrubbed.settings.aiTutor
        ? {
            ...scrubbed.settings.aiTutor,
            apiKeys: {},
          }
        : scrubbed.settings.aiTutor,
    },
  };
}

function translateAuthErrorAr(rawMessage: string): string {
  const msg = rawMessage.toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  }
  if (msg.includes('email not confirmed')) {
    return 'لم يتم تأكيد البريد الإلكتروني بعد. تحقق من بريدك الوارد واضغط رابط التفعيل.';
  }
  if (msg.includes('already registered') || msg.includes('already exists')) {
    return 'هذا البريد الإلكتروني مسجل مسبقاً. جرب تسجيل الدخول بدلاً من إنشاء حساب جديد.';
  }
  if (msg.includes('password') && msg.includes('6')) {
    return 'يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'تم إرسال طلبات كثيرة خلال وقت قصير. انتظر دقيقة وحاول مجدداً.';
  }
  if (msg.includes('invalid email') || msg.includes('unable to validate email')) {
    return 'صيغة البريد الإلكتروني غير صحيحة.';
  }
  if (msg.includes('fetch') || msg.includes('network')) {
    return 'تعذر الاتصال بخادم Supabase. تحقق من الإنترنت وصحة رابط المشروع.';
  }
  return `تعذرت المصادقة مع Supabase: ${rawMessage}`;
}

function translateDbErrorAr(rawMessage: string, code?: string): string {
  const msg = rawMessage.toLowerCase();
  if (
    code === '42P01' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  ) {
    return 'جدول interview_coach_states غير موجود في قاعدة البيانات بعد. نفّذ ملف supabase/migrations/20261127000000_interview_coach.sql في Supabase SQL Editor.';
  }
  if (code === '42501' || msg.includes('row-level security') || msg.includes('permission denied')) {
    return 'تم رفض الصلاحية (RLS). تأكد من تسجيل الدخول وبأن سياسات الأمان في SQL مفعّلة للمستخدم.';
  }
  if (msg.includes('jwt') || msg.includes('expired') || msg.includes('unauthorized')) {
    return 'انتهت جلسة الدخول. أعد تسجيل الدخول لإكمال المزامنة.';
  }
  if (msg.includes('fetch') || msg.includes('network')) {
    return 'تعذر الوصول إلى خادم Supabase للمزامنة. تم حفظ تقدمك محلياً بأمان.';
  }
  return `حدث خطأ أثناء المزامنة مع السحابة: ${rawMessage}`;
}

export function hydrateCloudState(
  raw: unknown,
  fallbackUpdatedAt?: string,
): AppState | null {
  if (!isPlainObject(raw) || !isPlainObject(raw.settings)) {
    return null;
  }

  const rawSettings = raw.settings;
  const rawVersion = typeof raw.version === 'number' ? raw.version : 1;

  const hadLegacy2026Dec05 =
    rawSettings.targetDate === '2026-12-05' ||
    rawSettings.interviewDate === '2026-12-05';
  const shouldMigrateLegacyDec05 =
    rawVersion < 5 &&
    hadLegacy2026Dec05 &&
    rawSettings.masteryMode !== false;

  const legacySettingsPatch: Partial<UserSettings> = shouldMigrateLegacyDec05
    ? {
        masteryMode: true,
        targetDate: '2026-12-26',
        interviewDate: '2026-12-26',
        dailyHours:
          rawSettings.dailyHours === 7
            ? 3
            : typeof rawSettings.dailyHours === 'number'
              ? rawSettings.dailyHours
              : 3,
        ...(rawSettings.dailyHours === 7 &&
        rawSettings.pacePreset === 'intensive'
          ? { pacePreset: 'balanced' as const }
          : {}),
      }
    : {};

  const settings = normalizeUserSettings({
    ...(rawSettings as Partial<AppState['settings']>),
    ...legacySettingsPatch,
  });
  const customResources: VideoResource[] = Array.isArray(raw.customResources)
    ? (raw.customResources as VideoResource[])
    : [];
  const watchedEpisodes: Record<string, number[]> = isPlainObject(
    raw.watchedEpisodes,
  )
    ? (raw.watchedEpisodes as Record<string, number[]>)
    : {};
  const watchedSegments: Record<string, string[]> = isPlainObject(
    raw.watchedSegments,
  )
    ? (raw.watchedSegments as Record<string, string[]>)
    : {};
  const quizProgress: Record<string, QuizProgress> = isPlainObject(
    raw.quizProgress,
  )
    ? (raw.quizProgress as Record<string, QuizProgress>)
    : {};
  const rescheduleHistory: RescheduleLogEntry[] = Array.isArray(
    raw.rescheduleHistory,
  )
    ? (raw.rescheduleHistory as RescheduleLogEntry[])
    : [];

  const rawTasks = Array.isArray(raw.tasks)
    ? (raw.tasks as StudyTask[])
    : undefined;
  const shouldRebuildSchedule =
    !rawTasks || rawVersion < 2 || shouldMigrateLegacyDec05;
  const tasks: StudyTask[] = shouldRebuildSchedule
    ? generateSchedule(settings, {
        customResources,
        watchedEpisodes,
        watchedSegments,
        existingTasks: rawTasks,
        quizProgress,
      })
    : rawTasks;

  const rawCompletedLessonIds: string[] = Array.isArray(raw.completedLessonIds)
    ? (raw.completedLessonIds as unknown[]).filter(
        (x): x is string => typeof x === 'string',
      )
    : [];
  const completedLessonIds = Array.from(
    new Set(
      rawVersion < 4
        ? rawCompletedLessonIds.map((id) => getLessonById(id)?.id ?? id)
        : rawCompletedLessonIds,
    ),
  );
  const masteredVocabIds: string[] = Array.isArray(raw.masteredVocabIds)
    ? (raw.masteredVocabIds as unknown[]).filter((x): x is string => typeof x === 'string')
    : [];
  const pronunciationScores: Record<string, number> = isPlainObject(raw.pronunciationScores)
    ? (raw.pronunciationScores as Record<string, number>)
    : {};
  const rawAiVerified = isPlainObject(raw.aiVerifiedLessons)
    ? (raw.aiVerifiedLessons as Record<string, unknown>)
    : {};
  const aiVerifiedLessons: Record<string, AiLessonVerification> = {};
  for (const [lessonId, val] of Object.entries(rawAiVerified)) {
    if (
      isPlainObject(val) &&
      typeof val.passed === 'boolean' &&
      typeof val.scorePct === 'number'
    ) {
      const canonicalId =
        rawVersion < 4 ? (getLessonById(lessonId)?.id ?? lessonId) : lessonId;
      aiVerifiedLessons[canonicalId] = {
        lessonId: canonicalId,
        passed: val.passed,
        scorePct: Math.max(0, Math.min(100, Math.round(val.scorePct))),
        feedbackAr: typeof val.feedbackAr === 'string' ? val.feedbackAr : '',
        correctedEn: typeof val.correctedEn === 'string' ? val.correctedEn : undefined,
        studentAnswerEn: typeof val.studentAnswerEn === 'string' ? val.studentAnswerEn : '',
        verifiedAt: typeof val.verifiedAt === 'string' ? val.verifiedAt : new Date().toISOString(),
      };
    }
  }
  const lessonDrafts = sanitizeLessonDrafts(raw.lessonDrafts);
  const strictStepLock =
    typeof raw.strictStepLock === 'boolean' ? raw.strictStepLock : true;
  const xpPoints =
    typeof raw.xpPoints === 'number' && Number.isFinite(raw.xpPoints)
      ? Math.max(0, Math.round(raw.xpPoints))
      : 0;
  const aiChatHistory = Array.isArray(raw.aiChatHistory)
    ? (raw.aiChatHistory as AppState['aiChatHistory'])
    : [];
  const lastAdaptiveUpdate = sanitizeAdaptivePlanAnalysis(raw.lastAdaptiveUpdate);
  const lastAiBrainDecision = sanitizeAiBrainPlanDecision(raw.lastAiBrainDecision);
  const adaptiveNotesAr: string[] = Array.isArray(raw.adaptiveNotesAr)
    ? (raw.adaptiveNotesAr as unknown[]).filter(
        (x): x is string => typeof x === 'string' && x.trim().length > 0,
      )
    : (settings.adaptiveNotesAr ?? []);
  const typingProgress: AppState['typingProgress'] = {};
  if (isPlainObject(raw.typingProgress)) {
    for (const [key, val] of Object.entries(raw.typingProgress)) {
      if (
        isPlainObject(val) &&
        typeof val.bestWpm === 'number' &&
        typeof val.bestAccuracyPct === 'number'
      ) {
        typingProgress[key] = {
          lessonId: key,
          bestWpm: Math.max(0, Math.round(val.bestWpm)),
          bestAccuracyPct: Math.max(0, Math.min(100, Math.round(val.bestAccuracyPct))),
          attempts:
            typeof val.attempts === 'number' ? Math.max(1, Math.round(val.attempts)) : 1,
          passed: Boolean(val.passed),
          completedAt:
            typeof val.completedAt === 'string'
              ? val.completedAt
              : new Date().toISOString(),
        };
      }
    }
  }

  const dailyMood = normalizeDailyMood(raw.dailyMood ?? settings.dailyMood);
  const moaLiteEnabled =
    typeof raw.moaLiteEnabled === 'boolean'
      ? raw.moaLiteEnabled
      : (settings.moaLiteEnabled ?? true);

  const hydrated: AppState = {
    version: Math.max(rawVersion, 6),
    settings: {
      ...settings,
      dailyMood,
      moaLiteEnabled,
      aiTutor: settings.aiTutor
        ? {
            ...settings.aiTutor,
            apiKeys: {},
          }
        : settings.aiTutor,
    },
    customResources,
    tasks,
    watchedEpisodes,
    watchedSegments,
    quizProgress,
    rescheduleHistory,
    lastReschedule: isPlainObject(raw.lastReschedule)
      ? (raw.lastReschedule as unknown as AppState['lastReschedule'])
      : rescheduleHistory[0],
    aiChatHistory,
    completedLessonIds,
    masteredVocabIds,
    pronunciationScores,
    aiVerifiedLessons,
    lessonDrafts,
    strictStepLock,
    masteryMode: settings.masteryMode ?? true,
    lastAdaptiveUpdate,
    lastAiBrainDecision,
    adaptiveNotesAr,
    typingProgress,
    studyTelemetry: sanitizeStudyTelemetry(raw.studyTelemetry),
    xpPoints,
    dailyMood,
    moaLiteEnabled,
    streakFreeze: sanitizeStreakFreezeState(raw.streakFreeze),
    learnerMemory: sanitizeLearnerMemoryProfile(
      raw.learnerMemory,
      settings.userName,
    ),
    fsrsCards: sanitizeFsrsCards(raw.fsrsCards),
    lessonGates: sanitizeLessonGates(raw.lessonGates),
    checkpointProgress: sanitizeCheckpointProgress(raw.checkpointProgress),
    capstoneExams: sanitizeCapstoneExams(raw.capstoneExams),
    placementResult: sanitizePlacementDiagnosticResult(raw.placementResult),
    smartPlanNotesAr: Array.isArray(raw.smartPlanNotesAr)
      ? (raw.smartPlanNotesAr as unknown[]).filter(
          (x): x is string => typeof x === 'string' && x.trim().length > 0,
        )
      : undefined,
    teacherMonitor: sanitizeTeacherMonitorConfig(raw.teacherMonitor),
    teacherDirectives: sanitizeTeacherDirectives(raw.teacherDirectives),
    studentPresence: sanitizeStudentPresence(raw.studentPresence),
    teacherChatMessages: sanitizeTeacherChatMessages(raw.teacherChatMessages),
    teacherResources: sanitizeTeacherAttachedResources(raw.teacherResources),
    updatedAt:
      typeof raw.updatedAt === 'string'
        ? raw.updatedAt
        : (fallbackUpdatedAt ?? new Date().toISOString()),
  };
  return sanitizeStateForCloud(hydrated);
}

function hasMeaningfulProgress(state: AppState): boolean {
  const hasTaskActivity = state.tasks.some(
    (t) =>
      t.status !== 'pending' ||
      t.completedMinutes > 0 ||
      t.completedEpisodes.length > 0 ||
      (t.delayCount ?? 0) > 0,
  );
  if (hasTaskActivity) return true;
  if (Object.values(state.watchedEpisodes).some((eps) => eps.length > 0)) {
    return true;
  }
  if (Object.values(state.watchedSegments).some((segs) => segs.length > 0)) {
    return true;
  }
  if (Object.keys(state.quizProgress).length > 0) return true;
  if (state.customResources.length > 0) return true;
  if (state.rescheduleHistory.length > 0) return true;
  if ((state.aiChatHistory?.length ?? 0) > 0) return true;
  if ((state.completedLessonIds?.length ?? 0) > 0) return true;
  if ((state.masteredVocabIds?.length ?? 0) > 0) return true;
  if (Object.keys(state.pronunciationScores ?? {}).length > 0) return true;
  if (Object.keys(state.aiVerifiedLessons ?? {}).length > 0) return true;
  if (Object.keys(state.lessonDrafts ?? {}).length > 0) return true;
  if ((state.studyTelemetry?.totalActiveSeconds ?? 0) > 0) return true;
  if ((state.studyTelemetry?.readBookIds.length ?? 0) > 0) return true;
  if (Object.keys(state.studyTelemetry?.postVideoChecks ?? {}).length > 0) return true;
  if ((state.fsrsCards?.length ?? 0) > 0) return true;
  if (Object.keys(state.lessonGates ?? {}).length > 0) return true;
  if (Object.keys(state.checkpointProgress ?? {}).length > 0) return true;
  if (Object.keys(state.capstoneExams ?? {}).length > 0) return true;
  if ((state.streakFreeze?.frozenDates.length ?? 0) > 0) return true;
  if (
    (state.learnerMemory?.recurringErrors.length ?? 0) > 0 ||
    (state.learnerMemory?.knownWordIds.length ?? 0) > 0 ||
    (state.learnerMemory?.learningWordIds.length ?? 0) > 0
  ) {
    return true;
  }
  if (state.strictStepLock === false) return true;
  if (state.settings.masteryMode === false) return true;
  if (state.lastAdaptiveUpdate) return true;
  if (state.lastAiBrainDecision) return true;
  if ((state.adaptiveNotesAr?.length ?? 0) > 0) return true;
  if ((state.teacherDirectives?.length ?? 0) > 0) return true;
  if ((state.teacherChatMessages?.length ?? 0) > 0) return true;
  if ((state.teacherResources?.length ?? 0) > 0) return true;
  if (state.teacherMonitor?.lastSyncedToTeacherAt) return true;
  if ((state.xpPoints ?? 0) > 0) return true;
  if (
    state.settings.dailyHours !== DEFAULT_USER_SETTINGS.dailyHours ||
    state.settings.targetDate !== DEFAULT_USER_SETTINGS.targetDate ||
    state.settings.startDate !== DEFAULT_USER_SETTINGS.startDate ||
    state.settings.learningGoal !== DEFAULT_USER_SETTINGS.learningGoal ||
    state.settings.currentLevel !== DEFAULT_USER_SETTINGS.currentLevel ||
    state.settings.userName !== DEFAULT_USER_SETTINGS.userName
  ) {
    return true;
  }
  return false;
}

function mergeEpisodeRecords(
  a: Record<string, number[]>,
  b: Record<string, number[]>,
): Record<string, number[]> {
  const merged: Record<string, number[]> = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const union = new Set([...(a[key] ?? []), ...(b[key] ?? [])]);
    if (union.size > 0) {
      merged[key] = Array.from(union).sort((x, y) => x - y);
    }
  }
  return merged;
}

function mergeSegmentRecords(
  a: Record<string, string[]>,
  b: Record<string, string[]>,
): Record<string, string[]> {
  const merged: Record<string, string[]> = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const union = new Set([...(a[key] ?? []), ...(b[key] ?? [])]);
    if (union.size > 0) {
      merged[key] = Array.from(union);
    }
  }
  return merged;
}

function mergeQuizProgressRecords(
  primary: Record<string, QuizProgress>,
  secondary: Record<string, QuizProgress>,
): Record<string, QuizProgress> {
  const merged: Record<string, QuizProgress> = {};
  const keys = new Set([...Object.keys(primary), ...Object.keys(secondary)]);

  for (const quizId of keys) {
    const p = primary[quizId];
    const s = secondary[quizId];
    if (p && !s) {
      merged[quizId] = p;
    } else if (!p && s) {
      merged[quizId] = s;
    } else if (p && s) {
      const pTime = Date.parse(p.lastAttemptAt || '') || 0;
      const sTime = Date.parse(s.lastAttemptAt || '') || 0;
      const latest = pTime >= sTime ? p : s;
      const older = pTime >= sTime ? s : p;
      merged[quizId] = {
        ...latest,
        completed: p.completed || s.completed,
        bestScorePct: Math.max(p.bestScorePct, s.bestScorePct),
        attemptsCount: Math.max(p.attemptsCount, s.attemptsCount),
        selfRatings: {
          ...(older.selfRatings ?? {}),
          ...(latest.selfRatings ?? {}),
        },
        savedResponses: {
          ...(older.savedResponses ?? {}),
          ...(latest.savedResponses ?? {}),
        },
      };
    }
  }
  return merged;
}

function mergeCustomResources(
  primary: VideoResource[],
  secondary: VideoResource[],
): VideoResource[] {
  const map = new Map<string, VideoResource>();
  for (const item of secondary) map.set(item.id, item);
  for (const item of primary) map.set(item.id, item);
  return Array.from(map.values());
}

function mergeRescheduleHistory(
  primary: RescheduleLogEntry[],
  secondary: RescheduleLogEntry[],
): RescheduleLogEntry[] {
  const map = new Map<string, RescheduleLogEntry>();
  for (const entry of [...primary, ...secondary]) {
    if (!map.has(entry.id)) {
      map.set(entry.id, entry);
    }
  }
  return Array.from(map.values())
    .sort(
      (a, b) =>
        (Date.parse(b.timestamp || '') || 0) -
        (Date.parse(a.timestamp || '') || 0),
    )
    .slice(0, 25);
}

// ===========================================================================
// Auth Helpers
// ===========================================================================

export async function getCurrentSession(
  clientOverride?: SupabaseClient | null,
): Promise<CloudSessionResult> {
  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: NOT_CONFIGURED_ERROR_AR,
    };
  }

  try {
    const { data, error } = await client.auth.getSession();
    if (error) {
      return {
        ok: false,
        session: null,
        user: null,
        errorAr: translateAuthErrorAr(error.message),
      };
    }
    return {
      ok: true,
      session: data.session ?? null,
      user: data.session?.user ?? null,
    };
  } catch (err) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: translateAuthErrorAr(
        err instanceof Error ? err.message : 'Unknown auth error',
      ),
    };
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
  clientOverride?: SupabaseClient | null,
): Promise<CloudAuthResult> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: NOT_CONFIGURED_ERROR_AR,
    };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error) {
      return {
        ok: false,
        session: null,
        user: null,
        errorAr: translateAuthErrorAr(error.message),
      };
    }
    return {
      ok: true,
      session: data.session ?? null,
      user: data.user ?? data.session?.user ?? null,
      messageAr: 'تم تسجيل الدخول بنجاح! جاري مزامنة خطتك.',
    };
  } catch (err) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: translateAuthErrorAr(
        err instanceof Error ? err.message : 'Unknown sign-in error',
      ),
    };
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  clientOverride?: SupabaseClient | null,
): Promise<CloudAuthResult> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: 'يرجى إدخال البريد الإلكتروني وكلمة المرور لإنشاء الحساب.',
    };
  }
  if (password.length < 6) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: 'يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: NOT_CONFIGURED_ERROR_AR,
    };
  }

  try {
    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
    });
    if (error) {
      return {
        ok: false,
        session: null,
        user: null,
        errorAr: translateAuthErrorAr(error.message),
      };
    }

    const needsEmailConfirmation = Boolean(data.user && !data.session);
    return {
      ok: true,
      session: data.session ?? null,
      user: data.user ?? null,
      needsEmailConfirmation,
      messageAr: needsEmailConfirmation
        ? 'تم إنشاء الحساب! تحقق من بريدك الإلكتروني لتأكيد الحساب ثم سجّل الدخول.'
        : 'تم إنشاء الحساب وتسجيل الدخول بنجاح!',
    };
  } catch (err) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: translateAuthErrorAr(
        err instanceof Error ? err.message : 'Unknown sign-up error',
      ),
    };
  }
}

export async function signOutCloud(
  clientOverride?: SupabaseClient | null,
): Promise<CloudSignOutResult> {
  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: true };
  }

  try {
    const { error } = await client.auth.signOut();
    if (error) {
      return {
        ok: false,
        errorAr: translateAuthErrorAr(error.message),
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      errorAr: translateAuthErrorAr(
        err instanceof Error ? err.message : 'Unknown sign-out error',
      ),
    };
  }
}

export async function signInAnonymouslyCloud(
  clientOverride?: SupabaseClient | null,
): Promise<CloudAuthResult> {
  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: NOT_CONFIGURED_ERROR_AR,
    };
  }

  try {
    const { data, error } = await client.auth.signInAnonymously();
    if (error) {
      return {
        ok: false,
        session: null,
        user: null,
        errorAr: translateAuthErrorAr(error.message),
      };
    }
    return {
      ok: true,
      session: data.session ?? null,
      user: data.user ?? data.session?.user ?? null,
      messageAr: 'تم تفعيل الحفظ والمزامنة السحابية الفورية على Supabase!',
    };
  } catch (err) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: translateAuthErrorAr(
        err instanceof Error ? err.message : 'Unknown anonymous sign-in error',
      ),
    };
  }
}

export async function linkEmailPasswordToCloudAccount(
  email: string,
  password: string,
  clientOverride?: SupabaseClient | null,
): Promise<CloudAuthResult> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !password) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: 'يرجى إدخال البريد الإلكتروني وكلمة المرور لربط الحساب.',
    };
  }
  if (password.length < 6) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: 'يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: NOT_CONFIGURED_ERROR_AR,
    };
  }

  try {
    const { data, error } = await client.auth.updateUser({
      email: cleanEmail,
      password,
    });
    if (error) {
      return {
        ok: false,
        session: null,
        user: null,
        errorAr: translateAuthErrorAr(error.message),
      };
    }
    return {
      ok: true,
      session: null,
      user: data.user ?? null,
      messageAr: 'تم ربط حسابك السحابي بالبريد الإلكتروني بنجاح! يمكنك الدخول منه من أي جهاز.',
    };
  } catch (err) {
    return {
      ok: false,
      session: null,
      user: null,
      errorAr: translateAuthErrorAr(
        err instanceof Error ? err.message : 'Unknown link-email error',
      ),
    };
  }
}

export function onCloudAuthStateChange(
  callback: (session: Session | null, user: User | null) => void,
  clientOverride?: SupabaseClient | null,
): () => void {
  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) return () => {};

  const { data } = client.auth.onAuthStateChange((_event, session) => {
    callback(session ?? null, session?.user ?? null);
  });
  return () => {
    data.subscription.unsubscribe();
  };
}

// ===========================================================================
// Cloud State Sync Helpers
// ===========================================================================

export async function pullCloudState(
  userId: string,
  clientOverride?: SupabaseClient | null,
): Promise<PullCloudStateResult> {
  if (!userId) {
    return {
      ok: false,
      errorAr: 'معرّف المستخدم غير متوفر لجلب البيانات من السحابة.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  try {
    const { data, error } = await client
      .from(CLOUD_STATES_TABLE)
      .select('state, interview_type, interview_date, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      return {
        ok: false,
        errorAr: translateDbErrorAr(error.message, error.code),
      };
    }

    if (!data) {
      return { ok: true, notFound: true };
    }

    const row = data as {
      state?: unknown;
      updated_at?: string;
    };
    const hydrated = hydrateCloudState(row.state, row.updated_at);
    if (!hydrated) {
      return {
        ok: false,
        errorAr: 'النسخة السحابية المحفوظة غير صالحة أو ناقصة.',
      };
    }

    return {
      ok: true,
      state: hydrated,
      updatedAt: row.updated_at ?? hydrated.updatedAt,
    };
  } catch (err) {
    return {
      ok: false,
      errorAr: translateDbErrorAr(
        err instanceof Error ? err.message : 'Unknown pull error',
      ),
    };
  }
}

export async function pushCloudState(
  userId: string,
  state: AppState,
  clientOverride?: SupabaseClient | null,
): Promise<PushCloudStateResult> {
  if (!userId) {
    return {
      ok: false,
      errorAr: 'معرّف المستخدم غير متوفر لرفع البيانات إلى السحابة.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  const cloudSafeState = sanitizeStateForCloud(state);

  const payloadUpdatedAt = state.updatedAt || new Date().toISOString();

  try {
    const { data, error } = await client
      .from(CLOUD_STATES_TABLE)
      .upsert(
        {
          user_id: userId,
          state: cloudSafeState,
          interview_type: state.settings.learningGoal ?? state.settings.interviewType,
          interview_date: state.settings.targetDate ?? state.settings.interviewDate,
          updated_at: payloadUpdatedAt,
        },
        { onConflict: 'user_id' },
      )
      .select('updated_at')
      .single();

    if (error) {
      return {
        ok: false,
        errorAr: translateDbErrorAr(error.message, error.code),
      };
    }

    const savedAt =
      (data as { updated_at?: string } | null)?.updated_at ?? payloadUpdatedAt;
    return {
      ok: true,
      updatedAt: savedAt,
    };
  } catch (err) {
    return {
      ok: false,
      errorAr: translateDbErrorAr(
        err instanceof Error ? err.message : 'Unknown push error',
      ),
    };
  }
}

export function reconcileStates(
  localState: AppState,
  cloudState?: AppState | null,
  cloudUpdatedAt?: string,
): ReconcileStatesResult {
  const hydratedCloud = cloudState
    ? hydrateCloudState(cloudState, cloudUpdatedAt)
    : null;
  if (!hydratedCloud) {
    return {
      state: localState,
      winner: 'local',
      summaryAr: 'تم الإبقاء على خطتك المحلية الحالية.',
    };
  }

  const localHasProgress = hasMeaningfulProgress(localState);
  const cloudHasProgress = hasMeaningfulProgress(hydratedCloud);

  // Protect existing cloud progress when signing in from a fresh browser/device
  if (!localHasProgress && cloudHasProgress) {
    return {
      state: hydratedCloud,
      winner: 'cloud',
      summaryAr: 'تم استرداد خطتك وتقدمك المحفوظ من السحابة بنجاح.',
    };
  }

  if (localHasProgress && !cloudHasProgress) {
    return {
      state: localState,
      winner: 'local',
      summaryAr: 'تم اعتماد خطتك المحلية وجاهزيتها للرفع إلى السحابة.',
    };
  }

  const localTs = Date.parse(localState.updatedAt || '') || 0;
  const cloudTs =
    Date.parse(cloudUpdatedAt || hydratedCloud.updatedAt || '') || 0;

  const cloudIsNewer = cloudTs > localTs;
  const primary = cloudIsNewer ? hydratedCloud : localState;
  const secondary = cloudIsNewer ? localState : hydratedCloud;

  const mergedEpisodes = mergeEpisodeRecords(
    primary.watchedEpisodes,
    secondary.watchedEpisodes,
  );
  const mergedSegments = mergeSegmentRecords(
    primary.watchedSegments,
    secondary.watchedSegments,
  );
  const mergedQuizzes = mergeQuizProgressRecords(
    primary.quizProgress,
    secondary.quizProgress,
  );
  const mergedCustomResources = mergeCustomResources(
    primary.customResources,
    secondary.customResources,
  );
  const mergedHistory = mergeRescheduleHistory(
    primary.rescheduleHistory,
    secondary.rescheduleHistory,
  );
  const mergedCompletedLessons = Array.from(
    new Set([
      ...(primary.completedLessonIds ?? []),
      ...(secondary.completedLessonIds ?? []),
    ]),
  );
  const mergedMasteredVocab = Array.from(
    new Set([
      ...(primary.masteredVocabIds ?? []),
      ...(secondary.masteredVocabIds ?? []),
    ]),
  );
  const mergedPronunciationScores: Record<string, number> = {};
  for (const key of new Set([
    ...Object.keys(primary.pronunciationScores ?? {}),
    ...Object.keys(secondary.pronunciationScores ?? {}),
  ])) {
    mergedPronunciationScores[key] = Math.max(
      primary.pronunciationScores?.[key] ?? 0,
      secondary.pronunciationScores?.[key] ?? 0,
    );
  }
  const mergedXpPoints = Math.max(
    primary.xpPoints ?? 0,
    secondary.xpPoints ?? 0,
  );
  const mergedAiVerifiedLessons: Record<string, AiLessonVerification> = {};
  for (const key of new Set([
    ...Object.keys(primary.aiVerifiedLessons ?? {}),
    ...Object.keys(secondary.aiVerifiedLessons ?? {}),
  ])) {
    const p = primary.aiVerifiedLessons?.[key];
    const s = secondary.aiVerifiedLessons?.[key];
    if (p && !s) {
      mergedAiVerifiedLessons[key] = p;
    } else if (!p && s) {
      mergedAiVerifiedLessons[key] = s;
    } else if (p && s) {
      const pTime = Date.parse(p.verifiedAt || '') || 0;
      const sTime = Date.parse(s.verifiedAt || '') || 0;
      const preferred =
        p.passed !== s.passed
          ? p.passed
            ? p
            : s
          : p.scorePct !== s.scorePct
            ? p.scorePct > s.scorePct
              ? p
              : s
            : pTime >= sTime
              ? p
              : s;
      mergedAiVerifiedLessons[key] = {
        ...preferred,
        passed: p.passed || s.passed,
        scorePct: Math.max(p.scorePct, s.scorePct),
      };
    }
  }

  const mergedLessonDrafts: Record<string, LessonDraftProgress> = {};
  for (const key of new Set([
    ...Object.keys(primary.lessonDrafts ?? {}),
    ...Object.keys(secondary.lessonDrafts ?? {}),
  ])) {
    const p = primary.lessonDrafts?.[key];
    const s = secondary.lessonDrafts?.[key];
    if (p && !s) {
      mergedLessonDrafts[key] = p;
    } else if (!p && s) {
      mergedLessonDrafts[key] = s;
    } else if (p && s) {
      const pTime = Date.parse(p.updatedAt || '') || 0;
      const sTime = Date.parse(s.updatedAt || '') || 0;
      const newer = pTime >= sTime ? p : s;
      const older = pTime >= sTime ? s : p;
      mergedLessonDrafts[key] = {
        heardVocabIds: Array.from(
          new Set([...p.heardVocabIds, ...s.heardVocabIds]),
        ),
        tapSolved: p.tapSolved || s.tapSolved,
        audioMatchSolved: p.audioMatchSolved || s.audioMatchSolved,
        videoTakeawaysConfirmed:
          p.videoTakeawaysConfirmed || s.videoTakeawaysConfirmed,
        practicedPhraseIndices: Array.from(
          new Set([...p.practicedPhraseIndices, ...s.practicedPhraseIndices]),
        ),
        dictationInput: newer.dictationInput || older.dictationInput,
        dictationSolved: p.dictationSolved || s.dictationSolved,
        aiAnswerInput: newer.aiAnswerInput || older.aiAnswerInput,
        lastStep: Math.max(p.lastStep, s.lastStep) as 1 | 2 | 3 | 4,
        updatedAt: newer.updatedAt || older.updatedAt,
      };
    }
  }

  const secondaryTasksById = new Map(
    secondary.tasks.map((task) => [task.id, task]),
  );

  const mergedTasks = primary.tasks.map((task) => {
    const peer = secondaryTasksById.get(task.id);
    let nextTask = task;

    if (
      task.kind === 'quiz' &&
      task.quizId &&
      mergedQuizzes[task.quizId]?.completed
    ) {
      nextTask = {
        ...nextTask,
        status: 'completed',
        completedMinutes: nextTask.estMinutes,
      };
    } else if (
      task.kind === 'playlist_slice' &&
      task.resourceId &&
      task.episodeRange
    ) {
      const sliceEps =
        task.episodeRange.selectedEpisodes ??
        Array.from(
          {
            length: Math.max(
              0,
              task.episodeRange.endEpisode -
                task.episodeRange.startEpisode +
                1,
            ),
          },
          (_, i) => task.episodeRange!.startEpisode + i,
        );
      const watchedSet = new Set(mergedEpisodes[task.resourceId] ?? []);
      const completedEps = sliceEps.filter((ep) => watchedSet.has(ep));
      if (completedEps.length > task.completedEpisodes.length) {
        const allDone =
          sliceEps.length > 0 && completedEps.length >= sliceEps.length;
        nextTask = {
          ...nextTask,
          completedEpisodes: completedEps,
          status: allDone
            ? 'completed'
            : completedEps.length > 0
              ? 'in_progress'
              : nextTask.status,
          completedMinutes: allDone
            ? nextTask.estMinutes
            : Math.max(
                nextTask.completedMinutes,
                Math.round(
                  (completedEps.length / Math.max(1, sliceEps.length)) *
                    nextTask.estMinutes,
                ),
              ),
        };
      }
    } else if (
      peer?.status === 'completed' &&
      nextTask.status !== 'completed' &&
      nextTask.kind !== 'video'
    ) {
      nextTask = {
        ...nextTask,
        status: 'completed',
        completedMinutes: nextTask.estMinutes,
      };
    } else if (
      task.kind === 'video' &&
      task.resourceId &&
      task.videoSegment?.segmentId &&
      mergedSegments[task.resourceId]?.includes(task.videoSegment.segmentId)
    ) {
      nextTask = {
        ...nextTask,
        status: 'completed',
        completedMinutes: nextTask.estMinutes,
      };
    } else if (
      peer?.status === 'completed' &&
      nextTask.status !== 'completed' &&
      task.kind === 'video' &&
      !task.videoSegment?.segmentId
    ) {
      nextTask = {
        ...nextTask,
        status: 'completed',
        completedMinutes: nextTask.estMinutes,
      };
    }

    return nextTask;
  });

  let mergedAdaptiveUpdate: AdaptivePlanAnalysis | undefined =
    primary.lastAdaptiveUpdate ?? secondary.lastAdaptiveUpdate;
  if (primary.lastAdaptiveUpdate && secondary.lastAdaptiveUpdate) {
    const pAdaptiveTs = Date.parse(primary.lastAdaptiveUpdate.adaptedAt || '') || 0;
    const sAdaptiveTs = Date.parse(secondary.lastAdaptiveUpdate.adaptedAt || '') || 0;
    mergedAdaptiveUpdate =
      pAdaptiveTs >= sAdaptiveTs
        ? primary.lastAdaptiveUpdate
        : secondary.lastAdaptiveUpdate;
  }
  let mergedAiBrainDecision: AiBrainPlanDecision | undefined =
    primary.lastAiBrainDecision ?? secondary.lastAiBrainDecision;
  if (primary.lastAiBrainDecision && secondary.lastAiBrainDecision) {
    const pBrainTs = Date.parse(primary.lastAiBrainDecision.createdAt || '') || 0;
    const sBrainTs = Date.parse(secondary.lastAiBrainDecision.createdAt || '') || 0;
    mergedAiBrainDecision =
      pBrainTs >= sBrainTs
        ? primary.lastAiBrainDecision
        : secondary.lastAiBrainDecision;
  }
  const mergedAdaptiveNotesAr = Array.from(
    new Set([
      ...(primary.adaptiveNotesAr ?? []),
      ...(secondary.adaptiveNotesAr ?? []),
    ]),
  );

  const preservedLocalApiKeys = localState.settings.aiTutor?.apiKeys;
  const mergedDailyMood =
    primary.dailyMood ?? secondary.dailyMood ?? primary.settings.dailyMood ?? 'steady';
  const mergedMoaLiteEnabled =
    primary.moaLiteEnabled ??
    secondary.moaLiteEnabled ??
    primary.settings.moaLiteEnabled ??
    true;

  const baseSettings = {
    ...primary.settings,
    dailyMood: mergedDailyMood,
    moaLiteEnabled: mergedMoaLiteEnabled,
  };
  const mergedSettings =
    preservedLocalApiKeys &&
    Object.values(preservedLocalApiKeys).some((v) => Boolean(v?.trim()))
      ? {
          ...baseSettings,
          aiTutor: baseSettings.aiTutor
            ? {
                ...baseSettings.aiTutor,
                moaLiteEnabled: mergedMoaLiteEnabled,
                apiKeys: {
                  ...baseSettings.aiTutor.apiKeys,
                  ...preservedLocalApiKeys,
                },
              }
            : baseSettings.aiTutor,
        }
      : baseSettings;

  // Merge v2 Streak Freeze
  const pFreeze = sanitizeStreakFreezeState(primary.streakFreeze);
  const sFreeze = sanitizeStreakFreezeState(secondary.streakFreeze);
  const mergedFrozenDates = Array.from(
    new Set([...pFreeze.frozenDates, ...sFreeze.frozenDates]),
  ).sort();
  const extraFrozenFromSecondary = sFreeze.frozenDates.filter(
    (d) => !pFreeze.frozenDates.includes(d),
  ).length;
  const mergedMaxFreezes = Math.max(pFreeze.maxFreezes, sFreeze.maxFreezes);
  const mergedStreakFreeze: StreakFreezeState = {
    maxFreezes: mergedMaxFreezes,
    availableFreezes: Math.max(
      0,
      Math.min(
        mergedMaxFreezes,
        Math.min(pFreeze.availableFreezes, sFreeze.availableFreezes) -
          (pFreeze.availableFreezes === sFreeze.availableFreezes
            ? extraFrozenFromSecondary
            : 0),
      ),
    ),
    frozenDates: mergedFrozenDates,
  };

  // Merge v2 LearnerMemoryProfile
  const pMem = sanitizeLearnerMemoryProfile(
    primary.learnerMemory,
    mergedSettings.userName,
  );
  const sMem = sanitizeLearnerMemoryProfile(
    secondary.learnerMemory,
    mergedSettings.userName,
  );
  const errorMap = new Map(
    sMem.recurringErrors.map((e) => [e.tag, e]),
  );
  for (const err of pMem.recurringErrors) {
    const prev = errorMap.get(err.tag);
    if (!prev) {
      errorMap.set(err.tag, err);
    } else {
      const pTime = Date.parse(err.lastSeenAt || '') || 0;
      const sTime = Date.parse(prev.lastSeenAt || '') || 0;
      errorMap.set(err.tag, {
        ...(pTime >= sTime ? err : prev),
        count: Math.max(err.count, prev.count),
      });
    }
  }
  const moodMap = new Map(sMem.moodHistory.map((m) => [m.date, m]));
  for (const m of pMem.moodHistory) {
    moodMap.set(m.date, m);
  }
  const mergedLearnerMemory: LearnerMemoryProfile = {
    learnerName: pMem.learnerName || sMem.learnerName,
    cefrTarget: pMem.cefrTarget,
    interests: Array.from(new Set([...pMem.interests, ...sMem.interests])),
    recurringErrors: Array.from(errorMap.values()),
    knownWordIds: Array.from(
      new Set([...pMem.knownWordIds, ...sMem.knownWordIds]),
    ),
    learningWordIds: Array.from(
      new Set([...pMem.learningWordIds, ...sMem.learningWordIds]),
    ).filter((id) => !pMem.knownWordIds.includes(id) && !sMem.knownWordIds.includes(id)),
    moodHistory: Array.from(moodMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date),
    ),
    lastCoachNoteAr: pMem.lastCoachNoteAr || sMem.lastCoachNoteAr,
  };

  // Merge v2 FSRS Cards
  const fsrsMap = new Map<string, FsrsCardRecord>();
  for (const card of secondary.fsrsCards ?? []) {
    fsrsMap.set(card.id, card);
  }
  for (const card of primary.fsrsCards ?? []) {
    const peer = fsrsMap.get(card.id);
    if (!peer) {
      fsrsMap.set(card.id, card);
    } else {
      const pReview = Date.parse(card.last_review || '') || 0;
      const sReview = Date.parse(peer.last_review || '') || 0;
      const winnerCard =
        card.reps !== peer.reps
          ? card.reps > peer.reps
            ? card
            : peer
          : pReview >= sReview
            ? card
            : peer;
      fsrsMap.set(card.id, winnerCard);
    }
  }
  const mergedFsrsCards = Array.from(fsrsMap.values());

  // Merge v2 Lesson Stage Gates
  const mergedLessonGates: Record<string, LessonStageGateState> = {};
  for (const key of new Set([
    ...Object.keys(primary.lessonGates ?? {}),
    ...Object.keys(secondary.lessonGates ?? {}),
  ])) {
    const p = primary.lessonGates?.[key];
    const s = secondary.lessonGates?.[key];
    if (p && !s) {
      mergedLessonGates[key] = p;
    } else if (!p && s) {
      mergedLessonGates[key] = s;
    } else if (p && s) {
      mergedLessonGates[key] = {
        lessonId: p.lessonId || s.lessonId,
        videoWatchedPct: Math.max(p.videoWatchedPct, s.videoWatchedPct),
        videoCheckpointsPassed: Array.from(
          new Set([...p.videoCheckpointsPassed, ...s.videoCheckpointsPassed]),
        ),
        workbookStudied: p.workbookStudied || s.workbookStudied,
        discussionPassed: p.discussionPassed || s.discussionPassed,
        discussionTurns: Math.max(p.discussionTurns, s.discussionTurns),
        quizPassed: p.quizPassed || s.quizPassed,
        quizScorePct: Math.max(p.quizScorePct, s.quizScorePct),
        updatedAt:
          (Date.parse(p.updatedAt || '') || 0) >=
          (Date.parse(s.updatedAt || '') || 0)
            ? p.updatedAt
            : s.updatedAt,
      };
    }
  }

  // Merge v2 Periodic Checkpoints
  const mergedCheckpoints: Record<string, PeriodicCheckpointProgress> = {};
  for (const key of new Set([
    ...Object.keys(primary.checkpointProgress ?? {}),
    ...Object.keys(secondary.checkpointProgress ?? {}),
  ])) {
    const p = primary.checkpointProgress?.[key];
    const s = secondary.checkpointProgress?.[key];
    if (p && !s) {
      mergedCheckpoints[key] = p;
    } else if (!p && s) {
      mergedCheckpoints[key] = s;
    } else if (p && s) {
      const pTime = Date.parse(p.completedAt || '') || 0;
      const sTime = Date.parse(s.completedAt || '') || 0;
      const latest = pTime >= sTime ? p : s;
      mergedCheckpoints[key] = {
        ...latest,
        passed: p.passed || s.passed,
        bestScorePct: Math.max(p.bestScorePct, s.bestScorePct),
        attemptsCount: Math.max(p.attemptsCount, s.attemptsCount),
      };
    }
  }

  // Merge v2 Capstone Exams
  const mergedCapstones: Record<string, CapstoneExamProgress> = {};
  for (const key of new Set([
    ...Object.keys(primary.capstoneExams ?? {}),
    ...Object.keys(secondary.capstoneExams ?? {}),
  ])) {
    const p = primary.capstoneExams?.[key];
    const s = secondary.capstoneExams?.[key];
    if (p && !s) {
      mergedCapstones[key] = p;
    } else if (!p && s) {
      mergedCapstones[key] = s;
    } else if (p && s) {
      const pTime = Date.parse(p.completedAt || '') || 0;
      const sTime = Date.parse(s.completedAt || '') || 0;
      const latest = pTime >= sTime ? p : s;
      mergedCapstones[key] = {
        ...latest,
        passed: p.passed || s.passed,
        scorePct: Math.max(p.scorePct, s.scorePct),
        bestScorePct: Math.max(p.bestScorePct, s.bestScorePct),
        attemptsCount: Math.max(p.attemptsCount, s.attemptsCount),
        sectionScores: {
          listeningPct: Math.max(
            p.sectionScores.listeningPct,
            s.sectionScores.listeningPct,
          ),
          readingPct: Math.max(
            p.sectionScores.readingPct,
            s.sectionScores.readingPct,
          ),
          oralPct: Math.max(p.sectionScores.oralPct, s.sectionScores.oralPct),
          writtenPct: Math.max(
            p.sectionScores.writtenPct,
            s.sectionScores.writtenPct,
          ),
        },
      };
    }
  }

  const mergedState: AppState = {
    ...primary,
    settings: mergedSettings,
    version: Math.max(primary.version || 6, secondary.version || 6, 6),
    customResources: mergedCustomResources,
    watchedEpisodes: mergedEpisodes,
    watchedSegments: mergedSegments,
    quizProgress: mergedQuizzes,
    tasks: mergedTasks,
    rescheduleHistory: mergedHistory,
    lastReschedule: primary.lastReschedule ?? mergedHistory[0],
    completedLessonIds: mergedCompletedLessons,
    masteredVocabIds: mergedMasteredVocab,
    pronunciationScores: mergedPronunciationScores,
    aiVerifiedLessons: mergedAiVerifiedLessons,
    lessonDrafts: mergedLessonDrafts,
    strictStepLock: primary.strictStepLock ?? secondary.strictStepLock ?? true,
    masteryMode: primary.settings.masteryMode ?? primary.masteryMode ?? true,
    lastAdaptiveUpdate: mergedAdaptiveUpdate,
    lastAiBrainDecision: mergedAiBrainDecision,
    adaptiveNotesAr: mergedAdaptiveNotesAr,
    typingProgress: {
      ...(secondary.typingProgress ?? {}),
      ...(primary.typingProgress ?? {}),
    },
    studyTelemetry: mergeStudyTelemetry(primary.studyTelemetry, secondary.studyTelemetry),
    xpPoints: mergedXpPoints,
    dailyMood: mergedDailyMood,
    moaLiteEnabled: mergedMoaLiteEnabled,
    streakFreeze: mergedStreakFreeze,
    learnerMemory: mergedLearnerMemory,
    fsrsCards: mergedFsrsCards,
    lessonGates: mergedLessonGates,
    checkpointProgress: mergedCheckpoints,
    capstoneExams: mergedCapstones,
    placementResult: primary.placementResult ?? secondary.placementResult,
    smartPlanNotesAr: Array.from(
      new Set([
        ...(primary.smartPlanNotesAr ?? []),
        ...(secondary.smartPlanNotesAr ?? []),
      ]),
    ).slice(0, 6),
    teacherMonitor: mergeTeacherMonitorConfig(
      primary.teacherMonitor,
      secondary.teacherMonitor,
    ),
    teacherDirectives: mergeTeacherDirectives(
      primary.teacherDirectives,
      secondary.teacherDirectives,
    ),
    studentPresence: mergeStudentPresence(
      primary.studentPresence,
      secondary.studentPresence,
    ),
    teacherChatMessages: mergeTeacherChatMessages(
      primary.teacherChatMessages,
      secondary.teacherChatMessages,
    ),
    teacherResources: mergeTeacherResources(
      primary.teacherResources,
      secondary.teacherResources,
    ),
    updatedAt: new Date(Math.max(localTs, cloudTs, Date.now())).toISOString(),
  };

  const winner =
    localTs === cloudTs ? 'merged' : cloudIsNewer ? 'cloud' : 'local';

  return {
    state: mergedState,
    winner:
      JSON.stringify(mergedState.quizProgress) !==
        JSON.stringify(primary.quizProgress) ||
      JSON.stringify(mergedState.watchedEpisodes) !==
        JSON.stringify(primary.watchedEpisodes) ||
      JSON.stringify(mergedState.aiVerifiedLessons) !==
        JSON.stringify(primary.aiVerifiedLessons ?? {}) ||
      JSON.stringify(mergedState.fsrsCards) !==
        JSON.stringify(primary.fsrsCards ?? []) ||
      JSON.stringify(mergedState.lessonGates) !==
        JSON.stringify(primary.lessonGates ?? {}) ||
      JSON.stringify(mergedState.checkpointProgress) !==
        JSON.stringify(primary.checkpointProgress ?? {}) ||
      JSON.stringify(mergedState.capstoneExams) !==
        JSON.stringify(primary.capstoneExams ?? {}) ||
      JSON.stringify(mergedState.teacherDirectives) !==
        JSON.stringify(primary.teacherDirectives ?? []) ||
      JSON.stringify(mergedState.studentPresence) !==
        JSON.stringify(primary.studentPresence) ||
      JSON.stringify(mergedState.teacherChatMessages) !==
        JSON.stringify(primary.teacherChatMessages ?? []) ||
      JSON.stringify(mergedState.teacherResources) !==
        JSON.stringify(primary.teacherResources ?? []) ||
      (mergedState.completedLessonIds?.length ?? 0) !==
        (primary.completedLessonIds?.length ?? 0) ||
      (mergedState.masteredVocabIds?.length ?? 0) !==
        (primary.masteredVocabIds?.length ?? 0)
        ? 'merged'
        : winner,
    summaryAr: cloudIsNewer
      ? 'تمت المزامنة مع أحدث نسخة سحابية مع دمج التقدم المحلي.'
      : 'تم دمج تقدمك المحلي الأحدث مع البيانات السحابية بأمان.',
  };
}

// ===========================================================================
// Cross-Device Teacher Supervision Room Sync, PIN Hashing & Portable Snapshots
// ===========================================================================

export const DEFAULT_TEACHER_PIN = '2026';

const TEACHER_PIN_HASH_DOMAIN = 'hea-teacher-pin-v1:';
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
  0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256FallbackHex(bytes: Uint8Array): string {
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  const len = bytes.length;
  const bitLen = len * 8;
  const paddedLen = Math.ceil((len + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[len] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, hVal] = h;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (hVal + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      hVal = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h[0] = (h[0] + a) >>> 0;
    h[1] = (h[1] + b) >>> 0;
    h[2] = (h[2] + c) >>> 0;
    h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0;
    h[5] = (h[5] + f) >>> 0;
    h[6] = (h[6] + g) >>> 0;
    h[7] = (h[7] + hVal) >>> 0;
  }

  return Array.from(h)
    .map((word) => word.toString(16).padStart(8, '0'))
    .join('');
}

function isSha256Hex(value: string): boolean {
  return /^[a-f0-9]{64}$/i.test(value.trim());
}

function mergeTeacherMonitorConfig(
  primary?: TeacherMonitorConfig,
  secondary?: TeacherMonitorConfig,
): TeacherMonitorConfig | undefined {
  const p = sanitizeTeacherMonitorConfig(primary);
  const s = sanitizeTeacherMonitorConfig(secondary);
  if (!p && !s) return undefined;
  if (p && !s) return p;
  if (!p && s) return s;

  const pSync = Date.parse(p!.lastSyncedToTeacherAt || '') || 0;
  const sSync = Date.parse(s!.lastSyncedToTeacherAt || '') || 0;
  const pSeen = Date.parse(p!.lastTeacherSeenAt || '') || 0;
  const sSeen = Date.parse(s!.lastTeacherSeenAt || '') || 0;

  return {
    ...p!,
    teacherNameAr: p!.teacherNameAr ?? s!.teacherNameAr,
    lastSyncedToTeacherAt:
      pSync >= sSync ? p!.lastSyncedToTeacherAt : s!.lastSyncedToTeacherAt,
    lastTeacherSeenAt:
      pSeen >= sSeen ? p!.lastTeacherSeenAt : s!.lastTeacherSeenAt,
  };
}

export interface UpsertTeacherMonitorResult {
  ok: boolean;
  roomCode?: string;
  updatedAt?: string;
  teacherDirectives?: TeacherDirective[];
  studentPresence?: StudentPresenceStatus;
  teacherChatMessages?: TeacherStudentChatMessage[];
  teacherResources?: TeacherAttachedResource[];
  supportsTeacherV3Rpcs?: boolean;
  teacherName?: string;
  lastTeacherSeenAt?: string;
  errorAr?: string;
  code?: string;
}

export interface FetchTeacherMonitorViewResult {
  ok: boolean;
  roomCode?: string;
  state?: AppState;
  teacherDirectives?: TeacherDirective[];
  studentPresence?: StudentPresenceStatus;
  teacherChatMessages?: TeacherStudentChatMessage[];
  teacherResources?: TeacherAttachedResource[];
  supportsTeacherV3Rpcs?: boolean;
  teacherName?: string;
  lastTeacherSeenAt?: string;
  updatedAt?: string;
  errorAr?: string;
  code?: string;
}

export interface SubmitTeacherChatResult {
  ok: boolean;
  roomCode?: string;
  teacherChatMessages?: TeacherStudentChatMessage[];
  usedSnapshotFallback?: boolean;
  updatedAt?: string;
  errorAr?: string;
  code?: string;
}

export interface SubmitTeacherResourceResult {
  ok: boolean;
  roomCode?: string;
  teacherResources?: TeacherAttachedResource[];
  usedSnapshotFallback?: boolean;
  updatedAt?: string;
  errorAr?: string;
  code?: string;
}

const teacherRoomV3SchemaSupport = new Map<string, boolean>();

export function isTeacherV3RpcSupported(roomCode: string): boolean | undefined {
  const cleanRoom = roomCode.trim().toUpperCase();
  if (!cleanRoom) return undefined;
  return teacherRoomV3SchemaSupport.get(cleanRoom);
}

export interface SubmitTeacherDirectiveResult {
  ok: boolean;
  roomCode?: string;
  teacherDirectives?: TeacherDirective[];
  teacherName?: string;
  lastTeacherSeenAt?: string;
  updatedAt?: string;
  errorAr?: string;
  code?: string;
}

export interface RotateTeacherPinResult {
  ok: boolean;
  roomCode?: string;
  newPinHash?: string;
  updatedAt?: string;
  errorAr?: string;
  code?: string;
}

export type DecodeShareableMonitorTokenResult =
  | { ok: true; state: AppState }
  | { ok: false; errorAr: string };

/**
 * Computes a deterministic SHA-256 hex digest of the teacher PIN using Web Crypto
 * (with an identical pure-JS SHA-256 fallback for insecure HTTP contexts).
 */
export async function hashTeacherPin(pin: string): Promise<string> {
  const normalized = pin.trim();
  if (!normalized) return '';
  const bytes = new TextEncoder().encode(`${TEACHER_PIN_HASH_DOMAIN}${normalized}`);
  try {
    if (typeof globalThis.crypto?.subtle?.digest === 'function') {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fall back cleanly to deterministic pure-JS SHA-256
  }
  return sha256FallbackHex(bytes);
}

/**
 * Generates an easy-to-share uppercase room code (e.g. `HOSSAM-7K9M`).
 */
export function generateAcademyRoomCode(): string {
  let suffix = '';
  const randomBytes = new Uint8Array(4);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < 4; i += 1) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  for (let i = 0; i < 4; i += 1) {
    suffix += ROOM_CODE_ALPHABET[randomBytes[i] % ROOM_CODE_ALPHABET.length];
  }
  return `HOSSAM-${suffix}`;
}

export async function ensureDefaultTeacherMonitorConfig(
  existing?: TeacherMonitorConfig,
  studentNameAr = 'حسام',
): Promise<TeacherMonitorConfig> {
  const cleanRoom = existing?.roomCode?.trim().toUpperCase();
  const cleanPinHash = existing?.teacherPinHash?.trim();
  const roomCode = cleanRoom || generateAcademyRoomCode();
  const teacherPinHash =
    cleanPinHash || (await hashTeacherPin(DEFAULT_TEACHER_PIN));

  return {
    roomCode,
    teacherPinHash,
    studentNameAr: existing?.studentNameAr?.trim() || studentNameAr.trim() || 'حسام',
    ...(existing?.teacherNameAr?.trim()
      ? { teacherNameAr: existing.teacherNameAr.trim() }
      : {}),
    cloudShareEnabled:
      typeof existing?.cloudShareEnabled === 'boolean'
        ? existing.cloudShareEnabled
        : true,
    ...(existing?.lastSyncedToTeacherAt
      ? { lastSyncedToTeacherAt: existing.lastSyncedToTeacherAt }
      : {}),
    ...(existing?.lastTeacherSeenAt
      ? { lastTeacherSeenAt: existing.lastTeacherSeenAt }
      : {}),
  };
}

async function resolvePinHashInput(pinOrHash: string): Promise<string> {
  const trimmed = pinOrHash.trim();
  if (!trimmed) return '';
  if (isSha256Hex(trimmed)) return trimmed.toLowerCase();
  return hashTeacherPin(trimmed);
}

function translateTeacherRpcErrorAr(rawMessage: string, code?: string): string {
  const upperCode = (code ?? '').toUpperCase();
  const msg = rawMessage.toLowerCase();

  if (
    upperCode === '42883' ||
    upperCode === '42P01' ||
    upperCode === 'PGRST202' ||
    msg.includes('could not find the function') ||
    msg.includes('does not exist') ||
    msg.includes('schema cache')
  ) {
    return 'خدمة غرفة إشراف المعلم غير مفعّلة في قاعدة البيانات بعد. نفّذ ملف supabase/migrations/20261128000002_teacher_monitor_links.sql في Supabase SQL Editor.';
  }
  if (upperCode === 'ROOM_NOT_FOUND') {
    return 'لم يتم العثور على غرفة طالب بهذا الكود. تأكد من كتابة كود الغرفة أو اطلب من الطالب الضغط على مزامنة المعلم أولاً.';
  }
  if (upperCode === 'INVALID_PIN') {
    return 'رمز الدخول (PIN) غير صحيح لهذه الغرفة. تحقق من الرمز وحاول مجدداً.';
  }
  if (upperCode === 'INVALID_DIRECTIVE') {
    return 'بيانات التوجيه غير مكتملة. اكتب ملاحظة واضحة للطالب قبل الإرسال.';
  }
  if (upperCode === 'INVALID_PIN_FORMAT') {
    return 'الرمز السري الجديد قصير جداً أو غير صالح. استخدم ٤ أرقام أو أحرف على الأقل.';
  }
  if (upperCode === 'INVALID_INPUT') {
    return 'تأكد من إدخال كود الغرفة ورمز الدخول بشكل صحيح.';
  }
  if (msg.includes('fetch') || msg.includes('network')) {
    return 'تعذر الاتصال بخادم Supabase. تحقق من الإنترنت وصحة رابط المشروع.';
  }
  return `تعذر إتمام عملية بوابة المعلم: ${rawMessage}`;
}

export async function upsertStudentMonitorSnapshot(
  roomCode: string,
  pinHash: string,
  state: AppState,
  clientOverride?: SupabaseClient | null,
): Promise<UpsertTeacherMonitorResult> {
  const cleanRoom = roomCode.trim().toUpperCase();
  const cleanPinHash = pinHash.trim();
  if (!cleanRoom || !cleanPinHash) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      errorAr: 'كود غرفة المعلم أو رمز الحماية مفقود.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  const cloudSafeState = sanitizeStateForCloud(state);

  try {
    const { data, error } = await client.rpc('upsert_student_monitor_snapshot', {
      p_room_code: cleanRoom,
      p_teacher_pin_hash: cleanPinHash,
      p_student_state: cloudSafeState,
    });

    if (error) {
      return {
        ok: false,
        code: error.code,
        errorAr: translateTeacherRpcErrorAr(error.message, error.code),
      };
    }

    const res = isPlainObject(data) ? data : null;
    if (!res || res.ok !== true) {
      const errCode = typeof res?.code === 'string' ? res.code : undefined;
      const errMsg =
        typeof res?.error === 'string' ? res.error : 'Snapshot sync failed';
      return {
        ok: false,
        code: errCode,
        errorAr: translateTeacherRpcErrorAr(errMsg, errCode),
      };
    }

    const supportsV3 =
      'teacher_chat_messages' in res ||
      'teacher_resources' in res ||
      'student_presence' in res;
    teacherRoomV3SchemaSupport.set(cleanRoom, supportsV3);

    return {
      ok: true,
      roomCode: typeof res.room_code === 'string' ? res.room_code : cleanRoom,
      updatedAt:
        typeof res.updated_at === 'string'
          ? res.updated_at
          : new Date().toISOString(),
      teacherDirectives: sanitizeTeacherDirectives(res.teacher_directives),
      supportsTeacherV3Rpcs: supportsV3,
      ...(res.student_presence
        ? { studentPresence: sanitizeStudentPresence(res.student_presence) }
        : {}),
      ...(Array.isArray(res.teacher_chat_messages)
        ? {
            teacherChatMessages: sanitizeTeacherChatMessages(
              res.teacher_chat_messages,
            ),
          }
        : {}),
      ...(Array.isArray(res.teacher_resources)
        ? {
            teacherResources: sanitizeTeacherAttachedResources(
              res.teacher_resources,
            ),
          }
        : {}),
      teacherName:
        typeof res.teacher_name === 'string' ? res.teacher_name : undefined,
      lastTeacherSeenAt:
        typeof res.last_teacher_seen_at === 'string'
          ? res.last_teacher_seen_at
          : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      errorAr: translateTeacherRpcErrorAr(
        err instanceof Error ? err.message : 'Unknown teacher sync error',
      ),
    };
  }
}

export async function fetchTeacherMonitorView(
  roomCode: string,
  pin: string,
  clientOverride?: SupabaseClient | null,
): Promise<FetchTeacherMonitorViewResult> {
  const cleanRoom = roomCode.trim().toUpperCase();
  const pinHash = await resolvePinHashInput(pin);
  if (!cleanRoom || !pinHash) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      errorAr: 'يرجى إدخال كود الغرفة ورمز المعلم (PIN).',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  try {
    const { data, error } = await client.rpc('fetch_teacher_monitor_view', {
      p_room_code: cleanRoom,
      p_teacher_pin_hash: pinHash,
    });

    if (error) {
      return {
        ok: false,
        code: error.code,
        errorAr: translateTeacherRpcErrorAr(error.message, error.code),
      };
    }

    const res = isPlainObject(data) ? data : null;
    if (!res || res.ok !== true) {
      const errCode = typeof res?.code === 'string' ? res.code : undefined;
      const errMsg =
        typeof res?.error === 'string' ? res.error : 'Teacher fetch failed';
      return {
        ok: false,
        code: errCode,
        errorAr: translateTeacherRpcErrorAr(errMsg, errCode),
      };
    }

    const updatedAt =
      typeof res.updated_at === 'string'
        ? res.updated_at
        : new Date().toISOString();
    const hydrated = hydrateCloudState(res.student_state, updatedAt);
    if (!hydrated) {
      return {
        ok: false,
        errorAr: 'بيانات الطالب المحفوظة في هذه الغرفة غير صالحة أو ناقصة.',
      };
    }

    const remoteDirectives = sanitizeTeacherDirectives(res.teacher_directives);
    const mergedDirectives = mergeTeacherDirectives(
      remoteDirectives,
      hydrated.teacherDirectives,
    );
    const remotePresence = sanitizeStudentPresence(res.student_presence);
    const mergedPresence = mergeStudentPresence(
      remotePresence,
      hydrated.studentPresence,
    );
    const remoteChat = Array.isArray(res.teacher_chat_messages)
      ? sanitizeTeacherChatMessages(res.teacher_chat_messages)
      : undefined;
    const mergedChat = mergeTeacherChatMessages(
      remoteChat,
      hydrated.teacherChatMessages,
    );
    const remoteResources = Array.isArray(res.teacher_resources)
      ? sanitizeTeacherAttachedResources(res.teacher_resources)
      : undefined;
    const mergedResources = mergeTeacherResources(
      remoteResources,
      hydrated.teacherResources,
    );
    const teacherName =
      typeof res.teacher_name === 'string' ? res.teacher_name : undefined;
    const lastTeacherSeenAt =
      typeof res.last_teacher_seen_at === 'string'
        ? res.last_teacher_seen_at
        : undefined;

    const enrichedState: AppState = {
      ...hydrated,
      teacherDirectives: mergedDirectives,
      ...(mergedPresence ? { studentPresence: mergedPresence } : {}),
      teacherChatMessages: mergedChat,
      teacherResources: mergedResources,
      teacherMonitor: hydrated.teacherMonitor
        ? {
            ...hydrated.teacherMonitor,
            ...(teacherName ? { teacherNameAr: teacherName } : {}),
            ...(lastTeacherSeenAt ? { lastTeacherSeenAt } : {}),
          }
        : {
            roomCode: cleanRoom,
            teacherPinHash: pinHash,
            studentNameAr: hydrated.settings.userName || 'حسام',
            cloudShareEnabled: true,
            ...(teacherName ? { teacherNameAr: teacherName } : {}),
            ...(lastTeacherSeenAt ? { lastTeacherSeenAt } : {}),
          },
    };

    const supportsV3 =
      'teacher_chat_messages' in res || 'teacher_resources' in res;
    teacherRoomV3SchemaSupport.set(cleanRoom, supportsV3);

    return {
      ok: true,
      roomCode: typeof res.room_code === 'string' ? res.room_code : cleanRoom,
      state: enrichedState,
      teacherDirectives: mergedDirectives,
      supportsTeacherV3Rpcs: supportsV3,
      ...(mergedPresence ? { studentPresence: mergedPresence } : {}),
      teacherChatMessages: mergedChat,
      teacherResources: mergedResources,
      teacherName,
      lastTeacherSeenAt,
      updatedAt,
    };
  } catch (err) {
    return {
      ok: false,
      errorAr: translateTeacherRpcErrorAr(
        err instanceof Error ? err.message : 'Unknown teacher view error',
      ),
    };
  }
}

export async function submitTeacherDirectiveToCloud(
  roomCode: string,
  pin: string,
  teacherName: string,
  directive: TeacherDirective,
  clientOverride?: SupabaseClient | null,
): Promise<SubmitTeacherDirectiveResult> {
  const cleanRoom = roomCode.trim().toUpperCase();
  const pinHash = await resolvePinHashInput(pin);
  if (!cleanRoom || !pinHash) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      errorAr: 'يرجى إدخال كود الغرفة ورمز المعلم لإرسال التوجيه.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  const cleanDirective = sanitizeTeacherDirectives([directive])[0];
  if (!cleanDirective) {
    return {
      ok: false,
      code: 'INVALID_DIRECTIVE',
      errorAr: 'اكتب نص التوجيه للطالب قبل الإرسال.',
    };
  }

  try {
    const { data, error } = await client.rpc('submit_teacher_directive', {
      p_room_code: cleanRoom,
      p_teacher_pin_hash: pinHash,
      p_teacher_name: teacherName.trim() || cleanDirective.teacherName,
      p_directive: cleanDirective,
    });

    if (error) {
      return {
        ok: false,
        code: error.code,
        errorAr: translateTeacherRpcErrorAr(error.message, error.code),
      };
    }

    const res = isPlainObject(data) ? data : null;
    if (!res || res.ok !== true) {
      const errCode = typeof res?.code === 'string' ? res.code : undefined;
      const errMsg =
        typeof res?.error === 'string' ? res.error : 'Submit directive failed';
      return {
        ok: false,
        code: errCode,
        errorAr: translateTeacherRpcErrorAr(errMsg, errCode),
      };
    }

    return {
      ok: true,
      roomCode: typeof res.room_code === 'string' ? res.room_code : cleanRoom,
      teacherDirectives: sanitizeTeacherDirectives(res.teacher_directives),
      teacherName:
        typeof res.teacher_name === 'string' ? res.teacher_name : undefined,
      lastTeacherSeenAt:
        typeof res.last_teacher_seen_at === 'string'
          ? res.last_teacher_seen_at
          : undefined,
      updatedAt:
        typeof res.updated_at === 'string'
          ? res.updated_at
          : new Date().toISOString(),
    };
  } catch (err) {
    return {
      ok: false,
      errorAr: translateTeacherRpcErrorAr(
        err instanceof Error ? err.message : 'Unknown directive error',
      ),
    };
  }
}

function isMissingTeacherV3RpcError(rawMessage: string, code?: string): boolean {
  const upperCode = (code ?? '').toUpperCase();
  const msg = rawMessage.toLowerCase();
  return (
    upperCode === '42883' ||
    upperCode === 'PGRST202' ||
    msg.includes('could not find the function') ||
    msg.includes('does not exist')
  );
}

export async function submitTeacherChatMessageToCloud(
  roomCode: string,
  pin: string,
  message: TeacherStudentChatMessage,
  fallbackState?: AppState,
  clientOverride?: SupabaseClient | null,
): Promise<SubmitTeacherChatResult> {
  const cleanRoom = roomCode.trim().toUpperCase();
  const pinHash = await resolvePinHashInput(pin);
  if (!cleanRoom || !pinHash || !message?.id) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      errorAr: 'يرجى إدخال كود الغرفة ورمز المعلم ورسالة صالحة.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  const cleanMsg = sanitizeTeacherChatMessages([message])[0];
  if (!cleanMsg) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      errorAr: 'نص الرسالة فارغ أو غير صالح.',
    };
  }

  const v3Support = teacherRoomV3SchemaSupport.get(cleanRoom);
  const runSnapshotFallback = async (): Promise<SubmitTeacherChatResult> => {
    if (!fallbackState) {
      return {
        ok: false,
        code: 'PGRST202',
        errorAr: translateTeacherRpcErrorAr('v3 chat RPC not deployed', 'PGRST202'),
      };
    }
    const stateWithMsg: AppState = {
      ...fallbackState,
      teacherChatMessages: mergeTeacherChatMessages(
        [cleanMsg],
        fallbackState.teacherChatMessages,
      ),
    };
    const up = await upsertStudentMonitorSnapshot(
      cleanRoom,
      pinHash,
      stateWithMsg,
      client,
    );
    if (!up.ok) {
      return {
        ok: false,
        code: up.code,
        errorAr: up.errorAr,
      };
    }
    return {
      ok: true,
      roomCode: up.roomCode ?? cleanRoom,
      teacherChatMessages:
        up.teacherChatMessages ?? stateWithMsg.teacherChatMessages,
      usedSnapshotFallback: true,
      updatedAt: up.updatedAt,
    };
  };

  if (v3Support === false || (v3Support !== true && Boolean(fallbackState))) {
    return runSnapshotFallback();
  }

  try {
    const { data, error } = await client.rpc('submit_teacher_chat_message', {
      p_room_code: cleanRoom,
      p_teacher_pin_hash: pinHash,
      p_message: redactSecretsDeep(cleanMsg),
    });

    if (error) {
      if (isMissingTeacherV3RpcError(error.message, error.code)) {
        teacherRoomV3SchemaSupport.set(cleanRoom, false);
        return runSnapshotFallback();
      }
      return {
        ok: false,
        code: error.code,
        errorAr: translateTeacherRpcErrorAr(error.message, error.code),
      };
    }

    const res = isPlainObject(data) ? data : null;
    if (!res || res.ok !== true) {
      const errCode = typeof res?.code === 'string' ? res.code : undefined;
      const errMsg =
        typeof res?.error === 'string' ? res.error : 'Submit chat message failed';
      if (isMissingTeacherV3RpcError(errMsg, errCode)) {
        teacherRoomV3SchemaSupport.set(cleanRoom, false);
        return runSnapshotFallback();
      }
      return {
        ok: false,
        code: errCode,
        errorAr: translateTeacherRpcErrorAr(errMsg, errCode),
      };
    }

    teacherRoomV3SchemaSupport.set(cleanRoom, true);
    return {
      ok: true,
      roomCode: typeof res.room_code === 'string' ? res.room_code : cleanRoom,
      teacherChatMessages: Array.isArray(res.teacher_chat_messages)
        ? sanitizeTeacherChatMessages(res.teacher_chat_messages)
        : [cleanMsg],
      usedSnapshotFallback: false,
      updatedAt:
        typeof res.updated_at === 'string'
          ? res.updated_at
          : new Date().toISOString(),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown chat error';
    if (fallbackState) {
      return runSnapshotFallback();
    }
    return {
      ok: false,
      errorAr: translateTeacherRpcErrorAr(msg),
    };
  }
}

export async function submitTeacherResourceToCloud(
  roomCode: string,
  pin: string,
  resource: TeacherAttachedResource,
  fallbackState?: AppState,
  clientOverride?: SupabaseClient | null,
): Promise<SubmitTeacherResourceResult> {
  const cleanRoom = roomCode.trim().toUpperCase();
  const pinHash = await resolvePinHashInput(pin);
  if (!cleanRoom || !pinHash || !resource?.id) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      errorAr: 'يرجى إدخال كود الغرفة ورمز المعلم وبيانات المصدر.',
    };
  }

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  const cleanRes = sanitizeTeacherAttachedResources([resource])[0];
  if (!cleanRes) {
    return {
      ok: false,
      code: 'INVALID_INPUT',
      errorAr: 'بيانات المصدر غير مكتملة.',
    };
  }

  const v3Support = teacherRoomV3SchemaSupport.get(cleanRoom);
  const runSnapshotFallback = async (): Promise<SubmitTeacherResourceResult> => {
    if (!fallbackState) {
      return {
        ok: false,
        code: 'PGRST202',
        errorAr: translateTeacherRpcErrorAr('v3 resource RPC not deployed', 'PGRST202'),
      };
    }
    const stateWithResource: AppState = {
      ...fallbackState,
      teacherResources: mergeTeacherResources(
        [cleanRes],
        fallbackState.teacherResources,
      ),
    };
    const up = await upsertStudentMonitorSnapshot(
      cleanRoom,
      pinHash,
      stateWithResource,
      client,
    );
    if (!up.ok) {
      return {
        ok: false,
        code: up.code,
        errorAr: up.errorAr,
      };
    }
    return {
      ok: true,
      roomCode: up.roomCode ?? cleanRoom,
      teacherResources:
        up.teacherResources ?? stateWithResource.teacherResources,
      usedSnapshotFallback: true,
      updatedAt: up.updatedAt,
    };
  };

  if (v3Support === false || (v3Support !== true && Boolean(fallbackState))) {
    return runSnapshotFallback();
  }

  try {
    const { data, error } = await client.rpc('submit_teacher_resource', {
      p_room_code: cleanRoom,
      p_teacher_pin_hash: pinHash,
      p_resource: redactSecretsDeep(cleanRes),
    });

    if (error) {
      if (isMissingTeacherV3RpcError(error.message, error.code)) {
        teacherRoomV3SchemaSupport.set(cleanRoom, false);
        return runSnapshotFallback();
      }
      return {
        ok: false,
        code: error.code,
        errorAr: translateTeacherRpcErrorAr(error.message, error.code),
      };
    }

    const res = isPlainObject(data) ? data : null;
    if (!res || res.ok !== true) {
      const errCode = typeof res?.code === 'string' ? res.code : undefined;
      const errMsg =
        typeof res?.error === 'string' ? res.error : 'Submit resource failed';
      if (isMissingTeacherV3RpcError(errMsg, errCode)) {
        teacherRoomV3SchemaSupport.set(cleanRoom, false);
        return runSnapshotFallback();
      }
      return {
        ok: false,
        code: errCode,
        errorAr: translateTeacherRpcErrorAr(errMsg, errCode),
      };
    }

    teacherRoomV3SchemaSupport.set(cleanRoom, true);
    return {
      ok: true,
      roomCode: typeof res.room_code === 'string' ? res.room_code : cleanRoom,
      teacherResources: Array.isArray(res.teacher_resources)
        ? sanitizeTeacherAttachedResources(res.teacher_resources)
        : [cleanRes],
      usedSnapshotFallback: false,
      updatedAt:
        typeof res.updated_at === 'string'
          ? res.updated_at
          : new Date().toISOString(),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown resource error';
    if (fallbackState) {
      return runSnapshotFallback();
    }
    return {
      ok: false,
      errorAr: translateTeacherRpcErrorAr(msg),
    };
  }
}

export async function rotateTeacherMonitorPin(
  roomCode: string,
  oldPin: string,
  newPin: string,
  clientOverride?: SupabaseClient | null,
): Promise<RotateTeacherPinResult> {
  const cleanRoom = roomCode.trim().toUpperCase();
  const cleanNewRaw = newPin.trim();
  if (!cleanRoom || !oldPin.trim() || cleanNewRaw.length < 4) {
    return {
      ok: false,
      code: 'INVALID_PIN_FORMAT',
      errorAr: 'يجب أن يتكون رمز المعلم الجديد من ٤ أرقام أو أحرف على الأقل.',
    };
  }

  const oldPinHash = await resolvePinHashInput(oldPin);
  const newPinHash = await resolvePinHashInput(cleanNewRaw);

  const client =
    clientOverride !== undefined ? clientOverride : getSupabaseClient();
  if (!client) {
    return { ok: false, errorAr: NOT_CONFIGURED_ERROR_AR };
  }

  try {
    const { data, error } = await client.rpc('rotate_teacher_pin', {
      p_room_code: cleanRoom,
      p_old_pin_hash: oldPinHash,
      p_new_pin_hash: newPinHash,
    });

    if (error) {
      return {
        ok: false,
        code: error.code,
        errorAr: translateTeacherRpcErrorAr(error.message, error.code),
      };
    }

    const res = isPlainObject(data) ? data : null;
    if (!res || res.ok !== true) {
      const errCode = typeof res?.code === 'string' ? res.code : undefined;
      const errMsg =
        typeof res?.error === 'string' ? res.error : 'PIN rotation failed';
      return {
        ok: false,
        code: errCode,
        errorAr: translateTeacherRpcErrorAr(errMsg, errCode),
      };
    }

    return {
      ok: true,
      roomCode: typeof res.room_code === 'string' ? res.room_code : cleanRoom,
      newPinHash,
      updatedAt:
        typeof res.updated_at === 'string'
          ? res.updated_at
          : new Date().toISOString(),
    };
  } catch (err) {
    return {
      ok: false,
      errorAr: translateTeacherRpcErrorAr(
        err instanceof Error ? err.message : 'Unknown PIN rotation error',
      ),
    };
  }
}

const SHARE_TOKEN_PREFIX = 'HEA1.';

function encodeUtf8Base64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function decodeUtf8Base64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a scrubbed `AppState` snapshot (stripped of all `apiKeys` and secrets)
 * into a portable URL-safe token for instant offline/WhatsApp sharing with a teacher.
 */
export function encodeShareableMonitorToken(state: AppState): string {
  const safeState = sanitizeStateForCloud(state);
  const json = JSON.stringify({
    v: 1,
    t: 'hea-snap',
    state: safeState,
  });
  return `${SHARE_TOKEN_PREFIX}${encodeUtf8Base64Url(json)}`;
}

/**
 * Decodes and hydrates a shareable teacher monitor token produced by `encodeShareableMonitorToken`.
 */
export function decodeShareableMonitorToken(
  token: string,
): DecodeShareableMonitorTokenResult {
  const trimmed = token.trim();
  if (!trimmed) {
    return {
      ok: false,
      errorAr: 'كود المتابعة فارغ. الصق الكود الكامل المرسل من الطالب.',
    };
  }

  const payloadPart = trimmed.startsWith(SHARE_TOKEN_PREFIX)
    ? trimmed.slice(SHARE_TOKEN_PREFIX.length)
    : trimmed.startsWith('HEA1:')
      ? trimmed.slice(5)
      : trimmed;

  try {
    const json = decodeUtf8Base64Url(payloadPart);
    const parsed: unknown = JSON.parse(json);
    const candidate =
      isPlainObject(parsed) && 'state' in parsed ? parsed.state : parsed;
    const hydrated = hydrateCloudState(candidate);
    if (!hydrated) {
      return {
        ok: false,
        errorAr: 'كود المتابعة غير صالح أو ناقص. اطلب من الطالب إعادة نسخ الكود كاملاً.',
      };
    }
    return { ok: true, state: hydrated };
  } catch {
    return {
      ok: false,
      errorAr: 'تعذر فك كود المتابعة. تأكد من نسخه كاملاً بدون حذف أو إضافة مسافات.',
    };
  }
}
