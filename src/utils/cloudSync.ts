import type { Session, SupabaseClient, User } from '@supabase/supabase-js';
import { DEFAULT_USER_SETTINGS } from '@/data/curriculum';
import { getLessonById } from '@/data/lessons';
import { getSupabaseClient } from '@/lib/supabase';
import {
  generateSchedule,
  mergeStudyTelemetry,
  normalizeUserSettings,
  sanitizeAdaptivePlanAnalysis,
  sanitizeAiBrainPlanDecision,
  sanitizeLessonDrafts,
  sanitizeStudyTelemetry,
} from '@/utils/scheduler';
import type {
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiLessonVerification,
  AppState,
  LessonDraftProgress,
  QuizProgress,
  RescheduleLogEntry,
  StudyTask,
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

  return {
    version: Math.max(rawVersion, 5),
    settings,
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
    updatedAt:
      typeof raw.updatedAt === 'string'
        ? raw.updatedAt
        : (fallbackUpdatedAt ?? new Date().toISOString()),
  };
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
  if (state.strictStepLock === false) return true;
  if (state.settings.masteryMode === false) return true;
  if (state.lastAdaptiveUpdate) return true;
  if (state.lastAiBrainDecision) return true;
  if ((state.adaptiveNotesAr?.length ?? 0) > 0) return true;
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

  const rawApiKeys = state.settings.aiTutor?.apiKeys ?? {};
  const hasRawApiKeys = Object.values(rawApiKeys).some((v) => Boolean(v?.trim()));
  const cloudSafeState: AppState = hasRawApiKeys
    ? {
        ...state,
        settings: {
          ...state.settings,
          aiTutor: state.settings.aiTutor
            ? {
                ...state.settings.aiTutor,
                apiKeys: {},
              }
            : state.settings.aiTutor,
        },
      }
    : state;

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
  const mergedSettings =
    preservedLocalApiKeys &&
    Object.values(preservedLocalApiKeys).some((v) => Boolean(v?.trim()))
      ? {
          ...primary.settings,
          aiTutor: primary.settings.aiTutor
            ? {
                ...primary.settings.aiTutor,
                apiKeys: {
                  ...primary.settings.aiTutor.apiKeys,
                  ...preservedLocalApiKeys,
                },
              }
            : primary.settings.aiTutor,
        }
      : primary.settings;

  const mergedState: AppState = {
    ...primary,
    settings: mergedSettings,
    version: Math.max(primary.version || 5, secondary.version || 5, 5),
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
