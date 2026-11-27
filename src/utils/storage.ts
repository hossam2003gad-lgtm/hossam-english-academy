import {
  createInitialAppState,
  generateSchedule,
  normalizeUserSettings,
} from '@/utils/scheduler';
import type { AppState, StudyTask, VideoResource } from '@/types/coach';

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

  const settings = normalizeUserSettings(
    rawSettings as Partial<AppState['settings']>,
  );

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

  const quizProgress: AppState['quizProgress'] = isPlainObject(raw.quizProgress)
    ? (raw.quizProgress as AppState['quizProgress'])
    : {};

  const rescheduleHistory: AppState['rescheduleHistory'] = Array.isArray(
    raw.rescheduleHistory,
  )
    ? (raw.rescheduleHistory as AppState['rescheduleHistory'])
    : [];

  const tasks: StudyTask[] = Array.isArray(raw.tasks)
    ? (raw.tasks as StudyTask[])
    : generateSchedule(settings, {
        customResources,
        watchedEpisodes,
        watchedSegments,
        quizProgress,
      });

  return {
    version: typeof raw.version === 'number' ? raw.version : 1,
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
