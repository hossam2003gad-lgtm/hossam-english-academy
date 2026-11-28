import { DEFAULT_ACTIVE_TRACK_IDS, CURRICULUM_RESOURCES } from '@/data/curriculum';
import { getLessonById } from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import {
  createInitialAppState,
  generateSchedule,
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
  AiChatMessage,
  AiLessonVerification,
  AppState,
  StudyTask,
  UserSettings,
  VideoResource,
} from '@/types/coach';

export const STORAGE_KEY = 'english-interview-coach:app-state:v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface BackupEnvelope {
  app: 'english-interview-coach';
  version: number;
  exportedAt: string;
  state: AppState;
}

export type ImportBackupResult =
  | { ok: true; state: AppState }
  | { ok: false; errorAr: string };

function getSafeStorage(override?: StorageLike): StorageLike | null {
  if (override) return override;
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function hydrateAppState(raw: unknown): AppState | null {
  if (!isPlainObject(raw)) return null;

  const rawSettings = isPlainObject(raw.settings) ? raw.settings : undefined;
  if (!rawSettings) return null;

  const rawVersion = typeof raw.version === 'number' ? raw.version : 1;
  const customResources: VideoResource[] = Array.isArray(raw.customResources)
    ? (raw.customResources as VideoResource[])
    : [];

  // Migrate v1 activeTrackIds cleanly when upgrading from interview-coach v1 -> Hossam v2
  const knownIds = new Set([
    ...CURRICULUM_RESOURCES.map((r) => r.id),
    ...customResources.map((r) => r.id),
  ]);
  const rawActiveTracks = Array.isArray(rawSettings.activeTrackIds)
    ? (rawSettings.activeTrackIds as string[])
    : null;
  const migratedActiveTracks =
    rawVersion < 2
      ? Array.from(
          new Set([
            ...DEFAULT_ACTIVE_TRACK_IDS,
            ...(rawActiveTracks?.filter((id) => knownIds.has(id)) ?? []),
          ]),
        )
      : rawActiveTracks?.filter((id) => knownIds.has(id));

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
    ...(migratedActiveTracks && migratedActiveTracks.length > 0
      ? { activeTrackIds: migratedActiveTracks }
      : {}),
    ...legacySettingsPatch,
  });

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

  const validQuizIds = new Set(QUIZZES.map((q) => q.id));
  const rawQuizProgress = isPlainObject(raw.quizProgress)
    ? (raw.quizProgress as AppState['quizProgress'])
    : {};
  const quizProgress: AppState['quizProgress'] = {};
  for (const [qid, qp] of Object.entries(rawQuizProgress)) {
    if (validQuizIds.has(qid) || rawVersion >= 2) {
      quizProgress[qid] = qp;
    }
  }

  const rescheduleHistory: AppState['rescheduleHistory'] = Array.isArray(
    raw.rescheduleHistory,
  )
    ? (raw.rescheduleHistory as AppState['rescheduleHistory'])
    : [];

  const aiChatHistory: AiChatMessage[] = Array.isArray(raw.aiChatHistory)
    ? (raw.aiChatHistory as AiChatMessage[])
    : [];

  const rawCompletedLessonIds: string[] = Array.isArray(raw.completedLessonIds)
    ? (raw.completedLessonIds as unknown[]).filter((x): x is string => typeof x === 'string')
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
      const canonicalId = rawVersion < 4 ? (getLessonById(lessonId)?.id ?? lessonId) : lessonId;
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

  const rawTasks = Array.isArray(raw.tasks)
    ? (raw.tasks as StudyTask[])
    : undefined;

  // On v1 -> v5 upgrade or legacy 2026-12-05 -> 2026-12-26 migration, rebuild schedule cleanly while preserving completed items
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
          attempts: typeof val.attempts === 'number' ? Math.max(1, Math.round(val.attempts)) : 1,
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

  return {
    version: 6,
    settings: {
      ...settings,
      dailyMood,
      moaLiteEnabled,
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
        : new Date().toISOString(),
  };
}

export function loadAppState(storage?: StorageLike): AppState {
  const store = getSafeStorage(storage);
  if (!store) {
    return createInitialAppState();
  }
  try {
    const rawText = store.getItem(STORAGE_KEY);
    if (!rawText) {
      return createInitialAppState();
    }
    const parsed: unknown = JSON.parse(rawText);
    const hydrated = hydrateAppState(parsed);
    return hydrated ?? createInitialAppState();
  } catch {
    return createInitialAppState();
  }
}

export function saveAppState(state: AppState, storage?: StorageLike): boolean {
  const store = getSafeStorage(storage);
  if (!store) return false;
  try {
    const payload: AppState = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    store.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function resetAppState(
  storage?: StorageLike,
  partialSettings?: Partial<AppState['settings']>,
): AppState {
  const store = getSafeStorage(storage);
  if (store) {
    try {
      store.removeItem(STORAGE_KEY);
    } catch {
      // ignore remove failures
    }
  }
  const fresh = createInitialAppState(partialSettings);
  saveAppState(fresh, store ?? undefined);
  return fresh;
}

export function exportBackupJson(state: AppState): string {
  const envelope: BackupEnvelope = {
    app: 'english-interview-coach',
    version: state.version || 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(envelope, null, 2);
}

export function importBackupJson(
  jsonText: string,
  storage?: StorageLike,
): ImportBackupResult {
  if (!jsonText || !jsonText.trim()) {
    return {
      ok: false,
      errorAr: 'ملف النسخة الاحتياطية فارغ. الرجاء لصق محتوى JSON صالح.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      errorAr: 'صيغة JSON غير صالحة. تأكد من نسخ الملف كاملاً بدون حذف أقواس.',
    };
  }

  const candidateState =
    isPlainObject(parsed) && 'state' in parsed && isPlainObject(parsed.state)
      ? parsed.state
      : parsed;

  const hydrated = hydrateAppState(candidateState);
  if (!hydrated) {
    return {
      ok: false,
      errorAr:
        'بنية البيانات غير مطابقة لخطة التحضير للمقابلة. تحقق من الملف وحاول مجدداً.',
    };
  }

  saveAppState(hydrated, storage);
  return { ok: true, state: hydrated };
}
