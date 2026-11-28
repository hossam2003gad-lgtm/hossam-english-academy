import {
  createEmptyCard,
  fsrs,
  Rating,
  State,
  type CardInput,
  type Grade,
} from 'ts-fsrs';
import { DEFAULT_AI_TUTOR_SETTINGS } from '@/data/aiProviders';
import {
  CURRICULUM_RESOURCES,
  DEFAULT_PLAYLIST_LIMITS,
  DEFAULT_USER_SETTINGS,
  DEFAULT_VIDEO_TIME_LIMITS,
  ENGLISH_LEVEL_METADATA,
  FLUENCY_PROGRESSION_TIERS,
  LEARNING_GOAL_METADATA,
  PRACTICE_BLUEPRINT,
  getResourceById,
  getSelectedEpisodes,
  resolveVideoCefrLevel,
} from '@/data/curriculum';
import {
  INTERACTIVE_LESSONS,
  PHONETIC_DRILLS,
  getLessonById,
  getLessonForDay,
} from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import { DAILY_MICRO_CHALLENGES } from '@/data/learningLibrary';
import { TYPING_LESSONS } from '@/data/typingLessons';
import { WORK_TERM_ITEMS } from '@/data/workEnglish';
import type {
  ActivityEvent,
  ActivityEventKind,
  AdaptivePlanAnalysis,
  AiBrainPlanDecision,
  AiBrainTaskSpec,
  AiLessonVerification,
  AiPlanEvolutionReport,
  AiTutorSettings,
  AppState,
  AudioSettings,
  CapstoneExamProgress,
  CefrLevel,
  CefrLevelStat,
  DailyMood,
  DailySkillTrack,
  DaySummary,
  DelayRescheduleOptions,
  EnglishLevel,
  EpisodeRange,
  ExternalPlatformVisitStat,
  FluencyRoadmapProgress,
  FluencyRoadmapTierStat,
  FsrsCardKind,
  FsrsCardRecord,
  FsrsCardState,
  InteractiveLesson,
  LearnerMemoryProfile,
  LearnerMoodEntry,
  LearnerProgressReport,
  LearnerRecurringError,
  LearningGoal,
  LessonDraftProgress,
  LessonStageGateState,
  PeriodicCheckpointProgress,
  PersonalTeacherDailyPlan,
  PlacementDiagnosticQuestion,
  PlacementDiagnosticResult,
  PlaylistEpisode,
  PostVideoComprehensionRecord,
  Quiz,
  QuizProgress,
  RescheduleLogEntry,
  RescheduleResult,
  StreakFreezeState,
  StudyActivityBucket,
  StudyTask,
  StudyTelemetry,
  TaskPriority,
  TaskStatus,
  StudentPresenceStatus,
  TeacherAttachedResource,
  TeacherDirective,
  TeacherMonitorConfig,
  TeacherSessionStage,
  TeacherStudentChatMessage,
  VideoWatchRecord,
  TimeSlot,
  TypingLessonResult,
  UserSettings,
  VideoResource,
  VideoTimeRange,
  VoiceSessionMetrics,
  WeeklyGrowthReport,
} from '@/types/coach';

export { createEmptyCard, fsrs, Rating, State };

export const SLOT_ORDER: TimeSlot[] = [
  'morning1',
  'morning2',
  'evening1',
  'evening2',
];

const ARABIC_WEEKDAYS = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  critical: 0,
  high: 1,
  normal: 2,
};

const KIND_ORDER: Record<StudyTask['kind'], number> = {
  video: 0,
  playlist_slice: 1,
  practice: 2,
  quiz: 3,
};

const OVER_CAPACITY_FACTOR = 1.15;
const PLAYLIST_SLICE_TARGET_MINUTES = 75;

interface CandidateTask {
  task: StudyTask;
  nominalDay: number;
  preferredSlot: TimeSlot;
  minDate: string;
  isOptionalTrack: boolean;
  episodeItems?: PlaylistEpisode[];
}

export interface ScheduleMetrics {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  delayedTasks: number;
  overdueTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  completionPct: number;
  daysRemaining: number;
  /** Legacy alias kept synced with daysRemaining */
  daysUntilInterview: number;
  averageQuizScorePct: number;
  completedQuizzesCount: number;
  totalQuizzesCount: number;
  dailyCapacityMinutes: number;
  maxDailyCapacityMinutes: number;
  xpPoints: number;
  completedLessonsCount: number;
  masteredVocabCount: number;
}

// ===========================================================================
// Date & Capacity Utilities (UTC-safe ISO YYYY-MM-DD math)
// ===========================================================================

function parseIsoUtc(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return new Date(Date.UTC(2026, 10, 28));
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(Date.UTC(year, month, day));
}

function formatUtcIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(isoDate: string, days: number): string {
  const dt = parseIsoUtc(isoDate);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatUtcIso(dt);
}

export function diffDays(fromIso: string, toIso: string): number {
  const from = parseIsoUtc(fromIso).getTime();
  const to = parseIsoUtc(toIso).getTime();
  return Math.round((to - from) / 86_400_000);
}

export function getArabicDayName(isoDate: string): string {
  const dt = parseIsoUtc(isoDate);
  return ARABIC_WEEKDAYS[dt.getUTCDay()];
}

export function formatArabicDate(isoDate: string): string {
  const dt = parseIsoUtc(isoDate);
  const weekday = ARABIC_WEEKDAYS[dt.getUTCDay()];
  const day = dt.getUTCDate();
  const month = ARABIC_MONTHS[dt.getUTCMonth()];
  return `${weekday} ${day} ${month}`;
}

/**
 * Returns inclusive study dates starting at `startDate` up to the day BEFORE `interviewDate`.
 * Falls back to a single crash-prep day at `startDate` if `interviewDate <= startDate`.
 */
export function getStudyDates(
  startDate: string,
  interviewDate: string,
): string[] {
  const span = diffDays(startDate, interviewDate);
  if (span <= 0) {
    return [startDate];
  }
  const dates: string[] = [];
  for (let i = 0; i < span; i += 1) {
    dates.push(addDays(startDate, i));
  }
  return dates;
}

export function getDailyCapacityMinutes(dailyHours: number): number {
  const safeHours = Number.isFinite(dailyHours) ? Math.max(0.5, dailyHours) : 7;
  return Math.round(safeHours * 60);
}

export function getMaxDailyCapacityMinutes(dailyHours: number): number {
  return Math.round(getDailyCapacityMinutes(dailyHours) * OVER_CAPACITY_FACTOR);
}

export function getSlotCapacities(
  dailyHours: number,
  slotWeights?: Record<TimeSlot, number>,
): Record<TimeSlot, number> {
  const totalMinutes = getDailyCapacityMinutes(dailyHours);
  const baseWeights: Record<TimeSlot, number> = {
    morning1: Math.max(0, slotWeights?.morning1 ?? 105),
    morning2: Math.max(0, slotWeights?.morning2 ?? 105),
    evening1: Math.max(0, slotWeights?.evening1 ?? 105),
    evening2: Math.max(0, slotWeights?.evening2 ?? 105),
  };

  const weightSum =
    baseWeights.morning1 +
    baseWeights.morning2 +
    baseWeights.evening1 +
    baseWeights.evening2;

  if (weightSum <= 0) {
    const quarter = Math.floor(totalMinutes / 4);
    const rem = totalMinutes - quarter * 4;
    return {
      morning1: quarter + (rem > 0 ? 1 : 0),
      morning2: quarter + (rem > 1 ? 1 : 0),
      evening1: quarter + (rem > 2 ? 1 : 0),
      evening2: quarter,
    };
  }

  const result: Record<TimeSlot, number> = {
    morning1: 0,
    morning2: 0,
    evening1: 0,
    evening2: 0,
  };
  let assigned = 0;
  for (let i = 0; i < SLOT_ORDER.length; i += 1) {
    const slot = SLOT_ORDER[i];
    if (i === SLOT_ORDER.length - 1) {
      result[slot] = Math.max(15, totalMinutes - assigned);
    } else {
      const scaled = Math.max(
        15,
        Math.round((baseWeights[slot] / weightSum) * totalMinutes),
      );
      result[slot] = scaled;
      assigned += scaled;
    }
  }
  return result;
}

// ===========================================================================
// Settings & Completion Harvesting Helpers
// ===========================================================================

const LEGACY_GOAL_MAP: Record<string, LearningGoal> = {
  job: 'work_career',
  visa: 'listening_speaking',
  university: 'general_foundation',
  general: 'daily_fluency',
  daily_fluency: 'daily_fluency',
  general_foundation: 'general_foundation',
  listening_speaking: 'listening_speaking',
  work_career: 'work_career',
};

function resolveLearningGoal(
  goal?: string,
  legacyInterviewType?: string,
): LearningGoal {
  if (goal && LEGACY_GOAL_MAP[goal]) return LEGACY_GOAL_MAP[goal];
  if (legacyInterviewType && LEGACY_GOAL_MAP[legacyInterviewType]) {
    return LEGACY_GOAL_MAP[legacyInterviewType];
  }
  return DEFAULT_USER_SETTINGS.learningGoal;
}

export interface ResourcePlanFit {
  score: number;
  reasonAr: string;
  cefrLevel: CefrLevel;
}

const LEVEL_CEFR_FIT_SCORES: Record<EnglishLevel, Record<CefrLevel, number>> = {
  'A1-A2': { A0: 33, A1: 35, A2: 26, B1: 14, B2: 2, C1: 0 },
  'A2-B1': { A0: 14, A1: 31, A2: 35, B1: 33, B2: 14, C1: 2 },
  'B1-B2': { A0: 0, A1: 5, A2: 18, B1: 33, B2: 36, C1: 20 },
  'B2-C1': { A0: 0, A1: 0, A2: 4, B1: 18, B2: 33, C1: 38 },
};

function resolveEffectivePacePreset(
  settings: Pick<UserSettings, 'pacePreset' | 'dailyHours'>,
): 'light' | 'balanced' | 'intensive' {
  if (
    settings.pacePreset === 'light' ||
    settings.pacePreset === 'balanced' ||
    settings.pacePreset === 'intensive'
  ) {
    return settings.pacePreset;
  }
  if (settings.dailyHours >= 5) return 'intensive';
  if (settings.dailyHours <= 2) return 'light';
  return 'balanced';
}

/**
 * Evaluates how well a VideoResource matches the learner's active plan
 * (`learningGoal`, `currentLevel`, `pacePreset`, `dailyHours`) on a 0..100 scale.
 */
export function getResourcePlanFit(
  resource: VideoResource,
  settings: UserSettings,
): ResourcePlanFit {
  const goal = resolveLearningGoal(settings.learningGoal, settings.interviewType);
  const level: EnglishLevel =
    settings.currentLevel ?? DEFAULT_USER_SETTINGS.currentLevel;
  const pace = resolveEffectivePacePreset(settings);
  const cefrLevel = resolveVideoCefrLevel(resource);
  const hay = `${resource.id} ${resource.titleEn ?? ''} ${resource.titleAr} ${resource.channel} ${(resource.tags ?? []).join(' ')}`.toLowerCase();

  // 1. LearningGoal fit (0..45)
  let goalScore: number;
  const explicitGoalPriority = resource.planPriorityByGoal?.[goal];
  if (typeof explicitGoalPriority === 'number' && Number.isFinite(explicitGoalPriority)) {
    goalScore = Math.max(0, Math.min(45, Math.round(explicitGoalPriority * 0.45)));
  } else {
    const bestPlans = resource.bestForPlans ?? [];
    const goals = resource.learningGoals ?? resource.interviewTypes ?? [];
    let baseGoal = 16;
    if (bestPlans.includes(goal)) {
      baseGoal = 35;
    } else if (goals[0] === goal) {
      baseGoal = 32;
    } else if (goals.includes(goal)) {
      baseGoal = 23;
    } else if (goals.length > 0) {
      baseGoal = 4;
    }

    let affinity = 0;
    if (goal === 'work_career') {
      if (
        resource.category === 'work_career' ||
        resource.category === 'interview' ||
        resource.category === 'mock'
      ) {
        affinity = 13;
      } else if (
        /\b(ted|engvid|all ears|work|business|xauusd|trading|ai|tech|dev|networking|numbers|percentages)\b|تداول|ذكاء|برمجة|شبكات|عمل|مهني|نسب|أرقام/.test(
          hay,
        )
      ) {
        affinity = 10;
      } else if (!goals.includes('work_career')) {
        affinity = -4;
      }
    } else if (goal === 'listening_speaking') {
      if (
        resource.category === 'listening' ||
        resource.category === 'phonetics' ||
        resource.category === 'shadowing'
      ) {
        affinity = 11;
      } else if (
        resource.nativeConversationTier ||
        /bbc|rachel|easy english|podcast|voa|استماع|نطق|صوتيات/.test(hay)
      ) {
        affinity = 7;
      }
    } else if (goal === 'daily_fluency') {
      if (
        resource.category === 'conversation' ||
        resource.category === 'shadowing'
      ) {
        affinity = 11;
      } else if (
        resource.nativeConversationTier ||
        resource.category === 'listening' ||
        /vanessa|mmmenglish|bob|cozy|محادث|تعارف|سفر/.test(hay)
      ) {
        affinity = 7;
      }
    } else if (goal === 'general_foundation') {
      if (
        resource.category === 'foundation' ||
        resource.category === 'grammar'
      ) {
        affinity = 11;
      } else if (
        resource.category === 'phonetics' ||
        /zamerican|taleek|murad|yaghi|grammar|reading|قواعد|تأسيس|قراءة|حروف/.test(
          hay,
        )
      ) {
        affinity = 7;
      }
    }

    goalScore = Math.max(0, Math.min(45, baseGoal + affinity));
  }

  // 2. CEFR Level fit (0..38)
  const isCrossLevelWorkTrack =
    resource.category === 'work_career' &&
    !resource.cefrLevel &&
    !/\b(a0|b2|c1)\b/i.test(resource.titleEn ?? '');
  const isMultiTierCourse = Boolean(resource.segments && resource.segments.length >= 6);
  let levelScore: number;
  if (isCrossLevelWorkTrack) {
    levelScore = goal === 'work_career' ? 32 : 22;
  } else if (isMultiTierCourse) {
    levelScore = level === 'B2-C1' ? 20 : 26;
  } else {
    levelScore = LEVEL_CEFR_FIT_SCORES[level][cefrLevel] ?? 18;
  }

  // 3. Priority, Track Tier & Pace fit (0..20)
  const prioPts =
    resource.priority === 'critical' ? 8 : resource.priority === 'high' ? 5 : 3;
  const isUpperOrWorkPlan =
    level === 'B1-B2' || level === 'B2-C1' || goal === 'work_career';
  const tierPts =
    resource.isCustom || resource.track === 'custom'
      ? 9
      : resource.track === 'recommended'
        ? isUpperOrWorkPlan
          ? 2
          : 5
        : isUpperOrWorkPlan && (resource.learningGoals?.includes(goal) || resource.cefrLevel === 'B2' || resource.cefrLevel === 'C1')
          ? 3
          : 1;
  let pacePts = 2;
  if (pace === 'light') {
    pacePts =
      resource.estMinutes <= 25 ? 6 : resource.estMinutes <= 50 ? 3 : -5;
  } else if (pace === 'balanced') {
    pacePts = resource.estMinutes >= 8 && resource.estMinutes <= 75 ? 4 : 1;
  } else {
    pacePts =
      resource.estMinutes >= 45 || (resource.episodes?.length ?? 0) >= 6 ? 6 : 3;
  }

  // Keep redundant full 40-ep track behind curated high-yield Murad track unless manually picked
  const fullCoursePenalty = resource.id === 'res-murad-l2-full' ? -20 : 0;

  const score = Math.max(
    0,
    Math.min(100, Math.round(goalScore + levelScore + prioPts + tierPts + pacePts + fullCoursePenalty)),
  );
  const goalShort = LEARNING_GOAL_METADATA[goal]?.shortAr ?? goal;
  const reasonAr =
    score >= 82
      ? `تطابق قوي لخطة ${goalShort} (مستوى ${cefrLevel})`
      : score >= 65
        ? `مناسب لخطة ${goalShort} (مستوى ${cefrLevel})`
        : `مصدر داعم إضافي (${cefrLevel})`;

  return { score, reasonAr, cefrLevel };
}

/**
 * Returns numeric 0..100 plan suitability score for sorting and filtering resources.
 */
export function scoreResourceForPlan(
  resource: VideoResource,
  settings: UserSettings,
): number {
  return getResourcePlanFit(resource, settings).score;
}

/**
 * Dynamically computes ordered active/prioritized resource IDs tailored to
 * the selected `learningGoal`, `currentLevel` (`A1-A2`..`B2-C1`), and `pacePreset`.
 */
export function getRecommendedTrackIdsForPlan(
  settings: UserSettings,
  resources?: VideoResource[],
): string[] {
  const normalized = normalizeUserSettings(settings);
  const sourcePool = resources ?? CURRICULUM_RESOURCES;
  if (sourcePool.length === 0) return [];

  const candidatePool = resources
    ? sourcePool
    : sourcePool.filter((r) => r.id !== 'res-murad-l2-full');

  const pace = resolveEffectivePacePreset(normalized);
  const scored = candidatePool
    .map((resource) => ({
      resource,
      fit: getResourcePlanFit(resource, normalized),
    }))
    .sort((a, b) => {
      if (b.fit.score !== a.fit.score) return b.fit.score - a.fit.score;
      const prioDiff =
        PRIORITY_WEIGHT[a.resource.priority] - PRIORITY_WEIGHT[b.resource.priority];
      if (prioDiff !== 0) return prioDiff;
      const dayDiff = (a.resource.dayHint ?? 99) - (b.resource.dayHint ?? 99);
      if (dayDiff !== 0) return dayDiff;
      return a.resource.id.localeCompare(b.resource.id);
    });

  const lightCount = Math.min(10, Math.max(1, Math.floor(scored.length * 0.4)));
  const balancedCount = Math.min(
    16,
    Math.max(scored.length >= 2 ? Math.min(scored.length, lightCount + 1) : 1, Math.round(scored.length * 0.6)),
  );
  const intensiveCount = Math.min(
    24,
    Math.max(scored.length >= 3 ? Math.min(scored.length, balancedCount + 1) : scored.length, Math.round(scored.length * 0.85)),
  );

  const targetCount =
    pace === 'light'
      ? lightCount
      : pace === 'intensive'
        ? intensiveCount
        : balancedCount;

  const chosen = scored.slice(0, targetCount).map((entry) => entry.resource.id);
  const chosenSet = new Set(chosen);

  for (const entry of scored) {
    if (
      (entry.resource.isCustom || entry.resource.track === 'custom') &&
      !chosenSet.has(entry.resource.id)
    ) {
      chosen.push(entry.resource.id);
      chosenSet.add(entry.resource.id);
    }
  }

  return chosen;
}

export function normalizeUserSettings(
  partial?: Partial<UserSettings>,
): UserSettings {
  const userName =
    (partial?.userName ?? partial?.studentName ?? DEFAULT_USER_SETTINGS.userName).trim() ||
    DEFAULT_USER_SETTINGS.userName;
  const learningGoal = resolveLearningGoal(
    partial?.learningGoal,
    partial?.interviewType,
  );
  const targetDate =
    partial?.targetDate ??
    partial?.interviewDate ??
    DEFAULT_USER_SETTINGS.targetDate;
  const moaLiteEnabled =
    typeof partial?.moaLiteEnabled === 'boolean'
      ? partial.moaLiteEnabled
      : typeof partial?.aiTutor?.moaLiteEnabled === 'boolean'
        ? partial.aiTutor.moaLiteEnabled
        : (DEFAULT_USER_SETTINGS.moaLiteEnabled ?? true);
  const dailyMood: DailyMood =
    partial?.dailyMood === 'energized' ||
    partial?.dailyMood === 'steady' ||
    partial?.dailyMood === 'tired'
      ? partial.dailyMood
      : (DEFAULT_USER_SETTINGS.dailyMood ?? 'steady');

  const aiTutor: AiTutorSettings = {
    ...DEFAULT_AI_TUTOR_SETTINGS,
    ...(partial?.aiTutor ?? {}),
    moaLiteEnabled,
    apiKeys: {
      ...DEFAULT_AI_TUTOR_SETTINGS.apiKeys,
      ...(partial?.aiTutor?.apiKeys ?? {}),
    },
  };

  const masteryMode =
    typeof partial?.masteryMode === 'boolean'
      ? partial.masteryMode
      : (DEFAULT_USER_SETTINGS.masteryMode ?? true);
  const adaptiveNotesAr = Array.isArray(partial?.adaptiveNotesAr)
    ? partial.adaptiveNotesAr.filter(
        (note): note is string =>
          typeof note === 'string' && note.trim().length > 0,
      )
    : undefined;

  return {
    ...DEFAULT_USER_SETTINGS,
    ...partial,
    userName,
    studentName: userName,
    currentLevel: partial?.currentLevel ?? DEFAULT_USER_SETTINGS.currentLevel,
    learningGoal,
    interviewType: learningGoal,
    masteryMode,
    targetDate,
    interviewDate: targetDate,
    dailyMood,
    moaLiteEnabled,
    ...(adaptiveNotesAr ? { adaptiveNotesAr } : {}),
    slotWeights: {
      morning1:
        partial?.slotWeights?.morning1 ??
        DEFAULT_USER_SETTINGS.slotWeights?.morning1 ??
        105,
      morning2:
        partial?.slotWeights?.morning2 ??
        DEFAULT_USER_SETTINGS.slotWeights?.morning2 ??
        105,
      evening1:
        partial?.slotWeights?.evening1 ??
        DEFAULT_USER_SETTINGS.slotWeights?.evening1 ??
        105,
      evening2:
        partial?.slotWeights?.evening2 ??
        DEFAULT_USER_SETTINGS.slotWeights?.evening2 ??
        105,
    },
    activeTrackIds: partial?.activeTrackIds
      ? [...partial.activeTrackIds]
      : [...DEFAULT_USER_SETTINGS.activeTrackIds],
    playlistLimits: {
      ...DEFAULT_PLAYLIST_LIMITS,
      ...(partial?.playlistLimits ?? {}),
    },
    videoTimeLimits: {
      ...DEFAULT_VIDEO_TIME_LIMITS,
      ...(partial?.videoTimeLimits ?? {}),
    },
    aiTutor,
    audio: {
      accent: partial?.audio?.accent ?? DEFAULT_USER_SETTINGS.audio?.accent ?? 'en-US',
      rate: partial?.audio?.rate ?? DEFAULT_USER_SETTINGS.audio?.rate ?? 0.95,
      soundEffects:
        partial?.audio?.soundEffects ??
        DEFAULT_USER_SETTINGS.audio?.soundEffects ??
        true,
      voicePreference:
        partial?.audio?.voicePreference ??
        DEFAULT_USER_SETTINGS.audio?.voicePreference ??
        'female',
      preferredVoiceName:
        partial?.audio?.preferredVoiceName ??
        DEFAULT_USER_SETTINGS.audio?.preferredVoiceName,
      preferredNeuralVoiceId:
        partial?.audio?.preferredNeuralVoiceId ??
        DEFAULT_USER_SETTINGS.audio?.preferredNeuralVoiceId,
    },
    pacePreset:
      partial?.pacePreset ?? DEFAULT_USER_SETTINGS.pacePreset ?? 'balanced',
  };
}

function mapNominalDay(
  dayHint: number,
  totalDays: number,
  maxNominalDay: number = 28,
): number {
  if (totalDays <= 1) return 1;
  const ceiling = Math.max(1, maxNominalDay);
  const clamped = Math.min(ceiling, Math.max(1, dayHint));
  if (ceiling === 1) return 1;
  return 1 + Math.round(((clamped - 1) * (totalDays - 1)) / (ceiling - 1));
}

function getAllAvailableResources(
  customResources: VideoResource[] = [],
): VideoResource[] {
  const byId = new Map<string, VideoResource>();
  for (const res of CURRICULUM_RESOURCES) {
    byId.set(res.id, res);
  }
  for (const res of customResources) {
    byId.set(res.id, res);
  }
  return Array.from(byId.values());
}

function resolvePlaylistRange(
  resource: VideoResource,
  settings: UserSettings,
): EpisodeRange | undefined {
  return settings.playlistLimits[resource.id] ?? resource.defaultRange;
}

function resolveVideoTimeRange(
  resource: VideoResource,
  settings: UserSettings,
): VideoTimeRange | undefined {
  const customLimit = settings.videoTimeLimits[resource.id];
  if (customLimit) return customLimit;
  if (
    typeof resource.startSec === 'number' &&
    typeof resource.endSec === 'number' &&
    resource.endSec > resource.startSec
  ) {
    const matchedSeg = resource.segments?.find(
      (s) => s.startSec === resource.startSec && s.endSec === resource.endSec,
    );
    return {
      startSec: resource.startSec,
      endSec: resource.endSec,
      segmentId: matchedSeg?.id,
      titleAr: matchedSeg?.titleAr,
    };
  }
  return undefined;
}

function harvestCompletionState(
  existingTasks: StudyTask[] = [],
  watchedEpisodes: Record<string, number[]> = {},
  watchedSegments: Record<string, string[]> = {},
  quizProgress: Record<string, QuizProgress> = {},
): {
  watchedEpisodesMap: Record<string, Set<number>>;
  watchedSegmentsMap: Record<string, Set<string>>;
  completedTaskMap: Map<string, StudyTask>;
  completedQuizIds: Set<string>;
} {
  const watchedEpisodesMap: Record<string, Set<number>> = {};
  const watchedSegmentsMap: Record<string, Set<string>> = {};
  const completedTaskMap = new Map<string, StudyTask>();
  const completedQuizIds = new Set<string>();

  for (const [resId, eps] of Object.entries(watchedEpisodes)) {
    watchedEpisodesMap[resId] = new Set(eps);
  }
  for (const [resId, segs] of Object.entries(watchedSegments)) {
    watchedSegmentsMap[resId] = new Set(segs);
  }
  for (const [quizId, progress] of Object.entries(quizProgress)) {
    if (progress.completed) {
      completedQuizIds.add(quizId);
    }
  }

  for (const task of existingTasks) {
    if (task.status === 'completed') {
      completedTaskMap.set(task.id, task);
      if (task.quizId) {
        completedQuizIds.add(task.quizId);
      }
      if (task.resourceId && task.videoSegment?.segmentId) {
        watchedSegmentsMap[task.resourceId] ??= new Set();
        watchedSegmentsMap[task.resourceId].add(task.videoSegment.segmentId);
      }
    }
    if (task.resourceId && task.completedEpisodes.length > 0) {
      watchedEpisodesMap[task.resourceId] ??= new Set();
      for (const ep of task.completedEpisodes) {
        watchedEpisodesMap[task.resourceId].add(ep);
      }
    }
    if (
      task.resourceId &&
      task.status === 'completed' &&
      task.kind === 'playlist_slice' &&
      task.episodeRange
    ) {
      watchedEpisodesMap[task.resourceId] ??= new Set();
      const indices =
        task.episodeRange.selectedEpisodes ??
        Array.from(
          {
            length: Math.max(
              0,
              task.episodeRange.endEpisode - task.episodeRange.startEpisode + 1,
            ),
          },
          (_, idx) => task.episodeRange!.startEpisode + idx,
        );
      for (const ep of indices) {
        watchedEpisodesMap[task.resourceId].add(ep);
      }
    }
  }

  return {
    watchedEpisodesMap,
    watchedSegmentsMap,
    completedTaskMap,
    completedQuizIds,
  };
}

function serializeEpisodeSets(
  map: Record<string, Set<number>>,
): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  for (const [resId, set] of Object.entries(map)) {
    out[resId] = Array.from(set).sort((a, b) => a - b);
  }
  return out;
}

function serializeSegmentSets(
  map: Record<string, Set<string>>,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [resId, set] of Object.entries(map)) {
    out[resId] = Array.from(set);
  }
  return out;
}

function splitPlaylistEpisodesIntoSlices(
  episodes: PlaylistEpisode[],
  targetMinutes: number = PLAYLIST_SLICE_TARGET_MINUTES,
): PlaylistEpisode[][] {
  if (episodes.length === 0) return [];
  const slices: PlaylistEpisode[][] = [];
  let current: PlaylistEpisode[] = [];
  let currentMinutes = 0;

  for (const ep of episodes) {
    const epMin = Math.max(1, ep.estMinutes || 12);
    if (current.length > 0 && currentMinutes + epMin > targetMinutes) {
      slices.push(current);
      current = [ep];
      currentMinutes = epMin;
    } else {
      current.push(ep);
      currentMinutes += epMin;
    }
  }

  if (current.length > 0) {
    slices.push(current);
  }
  return slices;
}

function formatSliceDescription(
  res: VideoResource,
  sliceEps: PlaylistEpisode[],
): string {
  const epNums = sliceEps.map((e) => e.index);
  const first = epNums[0];
  const last = epNums[epNums.length - 1];
  const isContiguous =
    epNums.length > 1 && last - first + 1 === epNums.length;
  const label =
    epNums.length === 1
      ? `الحلقة ${first}`
      : isContiguous
        ? `الحلقات ${first} إلى ${last} (${epNums.length} حلقات)`
        : `الحلقات المختارة: ${epNums.join('، ')}`;
  return `${label} من "${res.titleAr}". ${res.whyRecommendedAr ?? ''}`.trim();
}

function isResourceActive(
  res: VideoResource,
  activeTrackIds: Set<string>,
): boolean {
  return activeTrackIds.has(res.id);
}

function isQuizIncluded(
  quiz: Quiz,
  activeTrackIds: Set<string>,
): boolean {
  if (quiz.id.startsWith('quiz-day')) return true;
  if (!quiz.relatedResourceIds || quiz.relatedResourceIds.length === 0) {
    return true;
  }
  return quiz.relatedResourceIds.some((id) => activeTrackIds.has(id));
}

function inferQuizPriority(
  quiz: Quiz,
  resourcesById: Map<string, VideoResource>,
  activeTrackIds: Set<string>,
): TaskPriority {
  if (quiz.id.startsWith('quiz-day')) return 'critical';
  const hasRecommendedOrCritical = (quiz.relatedResourceIds ?? []).some(
    (id) => {
      if (!activeTrackIds.has(id)) return false;
      const res = resourcesById.get(id);
      return res?.track === 'recommended' || res?.priority === 'critical';
    },
  );
  return hasRecommendedOrCritical ? 'high' : 'normal';
}

// ===========================================================================
// Core Task Builder + Capacity-Aware Placement & Compression Engine
// ===========================================================================

function resolveEffectiveDayHintForPlan(
  resource: VideoResource,
  settings: UserSettings,
): number {
  const rawHint = resource.dayHint ?? 1;
  if (settings.currentLevel === 'B1-B2' && rawHint >= 20) {
    return Math.max(1, Math.round(((rawHint - 20) / 8) * 18) + 1);
  }
  if (settings.currentLevel === 'B2-C1' && rawHint >= 22) {
    return Math.max(1, Math.round(((rawHint - 22) / 6) * 20) + 1);
  }
  return rawHint;
}

function buildCandidateTasks(
  settings: UserSettings,
  studyDates: string[],
  customResources: VideoResource[],
  existingTasks: StudyTask[],
  watchedEpisodes: Record<string, number[]>,
  watchedSegments: Record<string, string[]>,
  quizProgress: Record<string, QuizProgress>,
): CandidateTask[] {
  const totalDays = studyDates.length;
  const activeIds = new Set(settings.activeTrackIds);
  const resources = getAllAvailableResources(customResources);
  const resourcesById = new Map(resources.map((r) => [r.id, r]));
  const goalShort =
    LEARNING_GOAL_METADATA[settings.learningGoal]?.shortAr ?? settings.learningGoal;
  const {
    watchedEpisodesMap,
    watchedSegmentsMap,
    completedTaskMap,
    completedQuizIds,
  } = harvestCompletionState(
    existingTasks,
    watchedEpisodes,
    watchedSegments,
    quizProgress,
  );

  const candidates: CandidateTask[] = [];

  // 1. Video & Playlist resources
  for (const res of resources) {
    if (!isResourceActive(res, activeIds)) continue;
    const fit = getResourcePlanFit(res, settings);
    const isOptionalTrack = res.track === 'optional';
    const effectivePriority: TaskPriority =
      res.priority === 'critical'
        ? 'critical'
        : !isOptionalTrack && fit.score >= 82 && res.priority === 'normal'
          ? 'high'
          : isOptionalTrack &&
              fit.score >= 85 &&
              (res.learningGoals?.includes(settings.learningGoal) ||
                res.bestForPlans?.includes(settings.learningGoal))
            ? 'high'
            : res.priority;
    const nominalDay = mapNominalDay(
      resolveEffectiveDayHintForPlan(res, settings),
      totalDays,
    );
    const preferredSlot: TimeSlot = res.slotHint ?? 'morning1';
    const scheduledDate = studyDates[nominalDay - 1];

    if (res.kind === 'playlist' && (res.episodes?.length ?? 0) > 0) {
      const range = resolvePlaylistRange(res, settings);
      const selectedEps = getSelectedEpisodes(res, range);
      if (selectedEps.length === 0) continue;

      const watchedSet = watchedEpisodesMap[res.id] ?? new Set<number>();
      const slices = splitPlaylistEpisodesIntoSlices(selectedEps);

      slices.forEach((sliceEps, idx) => {
        const sliceIndices = sliceEps.map((e) => e.index);
        const startEp = sliceIndices[0];
        const endEp = sliceIndices[sliceIndices.length - 1];
        const sliceMinutes = sliceEps.reduce(
          (sum, ep) => sum + Math.max(1, ep.estMinutes || 12),
          0,
        );
        const completedEps = sliceIndices.filter((ep) => watchedSet.has(ep));
        const completedMinutes = sliceEps
          .filter((ep) => watchedSet.has(ep.index))
          .reduce((sum, ep) => sum + Math.max(1, ep.estMinutes || 12), 0);

        let status: TaskStatus = 'pending';
        if (completedEps.length >= sliceEps.length && sliceEps.length > 0) {
          status = 'completed';
        } else if (completedEps.length > 0) {
          status = 'in_progress';
        }

        const taskId = `task-slice-${res.id}-${idx + 1}`;
        const prevTask =
          completedTaskMap.get(taskId) ??
          existingTasks.find((t) => t.id === taskId);
        // Spread multi-slice playlists cleanly across consecutive study days if needed
        const sliceNominalDay = Math.min(
          totalDays,
          nominalDay + (slices.length > 1 ? idx : 0),
        );
        const nominalSliceDate = studyDates[sliceNominalDay - 1];
        const sliceDate = prevTask?.scheduledDate ?? nominalSliceDate;
        const preserveDelayed = prevTask?.status === 'delayed' && status === 'pending';
        const effectiveStatus: TaskStatus = preserveDelayed ? 'delayed' : status;

        const partLabel =
          slices.length > 1 ? ` (الجزء ${idx + 1}/${slices.length})` : '';

        candidates.push({
          nominalDay: sliceNominalDay,
          preferredSlot,
          minDate: preserveDelayed ? sliceDate : nominalSliceDate,
          isOptionalTrack,
          episodeItems: sliceEps,
          task: {
            id: taskId,
            dayIndex: sliceNominalDay,
            scheduledDate: sliceDate,
            slot: prevTask?.slot ?? preferredSlot,
            titleAr: `${res.titleAr}${partLabel}`,
            titleEn: res.titleEn,
            descriptionAr: formatSliceDescription(res, sliceEps),
            priority: effectivePriority,
            estMinutes: sliceMinutes,
            kind: 'playlist_slice',
            resourceId: res.id,
            episodeRange: {
              startEpisode: startEp,
              endEpisode: endEp,
              selectedEpisodes: sliceIndices,
            },
            quizId: res.linkedQuizId,
            status: effectiveStatus,
            completedEpisodes: completedEps,
            completedMinutes,
            delayCount: prevTask?.delayCount,
            originalScheduledDate: prevTask?.originalScheduledDate,
            planSuitabilityScore: fit.score,
            planMatchReasonAr: fit.reasonAr,
          },
        });
      });
      continue;
    }

    // Single video (or mega-video with timestamp range)
    const timeLimit = resolveVideoTimeRange(res, settings);
    const estMinutes = timeLimit
      ? Math.max(5, Math.round((timeLimit.endSec - timeLimit.startSec) / 60))
      : Math.max(1, res.estMinutes);
    const taskId = `task-vid-${res.id}`;
    const prevTask =
      completedTaskMap.get(taskId) ??
      existingTasks.find((t) => t.id === taskId);
    const segWatched =
      timeLimit?.segmentId &&
      watchedSegmentsMap[res.id]?.has(timeLimit.segmentId);
    const sameVideoRange =
      !timeLimit ||
      !prevTask?.videoSegment ||
      (prevTask.videoSegment.startSec === timeLimit.startSec &&
        prevTask.videoSegment.endSec === timeLimit.endSec &&
        prevTask.videoSegment.segmentId === timeLimit.segmentId);
    const isCompleted =
      Boolean(segWatched) ||
      (prevTask?.status === 'completed' && sameVideoRange);
    const preservedStatus: TaskStatus = isCompleted
      ? 'completed'
      : prevTask?.status === 'delayed' || prevTask?.status === 'in_progress'
        ? prevTask.status
        : 'pending';

    const titleSuffix = timeLimit?.titleAr ? ` — ${timeLimit.titleAr}` : '';

    candidates.push({
      nominalDay,
      preferredSlot,
      minDate:
        preservedStatus === 'delayed' && prevTask?.scheduledDate
          ? prevTask.scheduledDate
          : scheduledDate,
      isOptionalTrack,
      task: {
        id: taskId,
        dayIndex: nominalDay,
        scheduledDate: prevTask?.scheduledDate ?? scheduledDate,
        slot: prevTask?.slot ?? preferredSlot,
        titleAr: `${res.titleAr}${titleSuffix}`,
        titleEn: res.titleEn,
        descriptionAr: res.descriptionAr,
        priority: effectivePriority,
        estMinutes,
        kind: 'video',
        resourceId: res.id,
        videoSegment: timeLimit,
        quizId: res.linkedQuizId,
        status: preservedStatus,
        completedEpisodes: [],
        completedMinutes: isCompleted
          ? estMinutes
          : (prevTask?.completedMinutes ?? 0),
        delayCount: prevTask?.delayCount,
        originalScheduledDate: prevTask?.originalScheduledDate,
        planSuitabilityScore: fit.score,
        planMatchReasonAr: fit.reasonAr,
      },
    });
  }

  // 2. Core Speaking & Writing Practice Drills
  for (const bp of PRACTICE_BLUEPRINT) {
    const nominalDay = mapNominalDay(bp.dayIndex, totalDays);
    const taskId = `task-${bp.id}`;
    const prevTask =
      completedTaskMap.get(taskId) ??
      existingTasks.find((t) => t.id === taskId);
    const isCompleted = prevTask?.status === 'completed';
    const nominalDate = studyDates[nominalDay - 1];
    const preservedStatus: TaskStatus = isCompleted
      ? 'completed'
      : prevTask?.status === 'delayed' || prevTask?.status === 'in_progress'
        ? prevTask.status
        : 'pending';

    const bpMatchesGoal = bp.learningGoals?.includes(settings.learningGoal);
    const bpSuitabilityScore = bpMatchesGoal
      ? 92
      : bp.priority === 'critical'
        ? 82
        : 70;
    const bpMatchReasonAr = bpMatchesGoal
      ? `تدريب مباشر لخطة ${goalShort}`
      : `تطبيق أساسي ضمن مسار ${goalShort}`;

    candidates.push({
      nominalDay,
      preferredSlot: bp.slot,
      minDate:
        preservedStatus === 'delayed' && prevTask?.scheduledDate
          ? prevTask.scheduledDate
          : nominalDate,
      isOptionalTrack: false,
      task: {
        id: taskId,
        dayIndex: nominalDay,
        scheduledDate: prevTask?.scheduledDate ?? nominalDate,
        slot: prevTask?.slot ?? bp.slot,
        titleAr: bp.titleAr,
        titleEn: bp.titleEn,
        descriptionAr: bp.descriptionAr,
        priority: bp.priority,
        estMinutes: bp.estMinutes,
        kind: 'practice',
        quizId: bp.linkedQuizId,
        status: preservedStatus,
        completedEpisodes: [],
        completedMinutes: isCompleted
          ? bp.estMinutes
          : (prevTask?.completedMinutes ?? 0),
        delayCount: prevTask?.delayCount,
        originalScheduledDate: prevTask?.originalScheduledDate,
        planSuitabilityScore: bpSuitabilityScore,
        planMatchReasonAr: bpMatchReasonAr,
      },
    });
  }

  // 3. Interactive Quizzes
  for (const quiz of QUIZZES) {
    if (!isQuizIncluded(quiz, activeIds)) continue;
    const nominalDay = mapNominalDay(quiz.dayHint ?? 1, totalDays);
    const taskId = `task-quiz-${quiz.id}`;
    const prevTask =
      completedTaskMap.get(taskId) ??
      existingTasks.find((t) => t.id === taskId);
    const isCompleted =
      completedQuizIds.has(quiz.id) || prevTask?.status === 'completed';
    const nominalDate = studyDates[nominalDay - 1];
    const preservedStatus: TaskStatus = isCompleted
      ? 'completed'
      : prevTask?.status === 'delayed' || prevTask?.status === 'in_progress'
        ? prevTask.status
        : 'pending';
    const priority = inferQuizPriority(quiz, resourcesById, activeIds);
    const isOptionalOnly =
      !quiz.id.startsWith('quiz-day') && priority === 'normal';

    const relatedScores = (quiz.relatedResourceIds ?? [])
      .map((id) => resourcesById.get(id))
      .filter((r): r is VideoResource => Boolean(r))
      .map((r) => getResourcePlanFit(r, settings).score);
    const quizSuitabilityScore =
      quiz.id.includes('work') && settings.learningGoal === 'work_career'
        ? 94
        : relatedScores.length > 0
          ? Math.max(...relatedScores)
          : quiz.id.startsWith('quiz-day')
            ? 84
            : 72;
    const quizMatchReasonAr =
      quizSuitabilityScore >= 85
        ? `تقييم عالي الأهمية لخطة ${goalShort}`
        : `تثبيت دوري لمهارات ${goalShort}`;

    candidates.push({
      nominalDay,
      preferredSlot: 'evening2',
      minDate:
        preservedStatus === 'delayed' && prevTask?.scheduledDate
          ? prevTask.scheduledDate
          : nominalDate,
      isOptionalTrack: isOptionalOnly,
      task: {
        id: taskId,
        dayIndex: nominalDay,
        scheduledDate: prevTask?.scheduledDate ?? nominalDate,
        slot: prevTask?.slot ?? 'evening2',
        titleAr: quiz.titleAr,
        titleEn: quiz.titleEn,
        descriptionAr: quiz.descriptionAr,
        priority,
        estMinutes: quiz.estMinutes,
        kind: 'quiz',
        quizId: quiz.id,
        status: preservedStatus,
        completedEpisodes: [],
        completedMinutes: isCompleted ? quiz.estMinutes : 0,
        delayCount: prevTask?.delayCount,
        originalScheduledDate: prevTask?.originalScheduledDate,
        planSuitabilityScore: quizSuitabilityScore,
        planMatchReasonAr: quizMatchReasonAr,
      },
    });
  }

  // 4. Preserve existing dynamic adaptive & AI Brain tasks across rebalances
  for (const existingTask of existingTasks) {
    if (
      !existingTask.id.startsWith('task-adaptive-') &&
      !existingTask.id.startsWith('task-ai-')
    ) {
      continue;
    }
    const matchedDayIdx = studyDates.indexOf(existingTask.scheduledDate);
    const nominalDay =
      matchedDayIdx >= 0
        ? matchedDayIdx + 1
        : Math.min(totalDays, Math.max(1, existingTask.dayIndex || 1));
    const nominalDate = studyDates[nominalDay - 1] ?? existingTask.scheduledDate;
    candidates.push({
      nominalDay,
      preferredSlot: existingTask.slot,
      minDate:
        existingTask.status === 'completed'
          ? existingTask.scheduledDate
          : nominalDate,
      isOptionalTrack: false,
      task: {
        ...existingTask,
        dayIndex: nominalDay,
      },
    });
  }

  return candidates;
}

function getRemainingTaskMinutes(task: StudyTask): number {
  if (task.status === 'completed') return 0;
  if (task.status === 'in_progress' && task.completedMinutes > 0) {
    return Math.max(5, task.estMinutes - task.completedMinutes);
  }
  return task.estMinutes;
}

function sortTasksChronologically(tasks: StudyTask[]): StudyTask[] {
  return [...tasks].sort((a, b) => {
    if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
    const slotDiff = SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot);
    if (slotDiff !== 0) return slotDiff;
    const kindDiff = KIND_ORDER[a.kind] - KIND_ORDER[b.kind];
    if (kindDiff !== 0) return kindDiff;
    const prioDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    if (prioDiff !== 0) return prioDiff;
    return a.id.localeCompare(b.id);
  });
}

interface PackOutcome {
  placedTasks: StudyTask[];
  trimmedTasksCount: number;
  compressionMode: boolean;
  overCapacityWarning: boolean;
  detailsAr: string[];
}

function compressCandidatesIfNeeded(
  movable: CandidateTask[],
  fixedDayLoad: Map<string, number>,
  activeDates: string[],
  maxDayMinutes: number,
  resourcesById: Map<string, VideoResource>,
  watchedEpisodes: Record<string, number[]>,
): {
  kept: CandidateTask[];
  trimmedTasksCount: number;
  compressionMode: boolean;
  detailsAr: string[];
} {
  const totalAvailableMax = activeDates.reduce((sum, date) => {
    const used = fixedDayLoad.get(date) ?? 0;
    return sum + Math.max(0, maxDayMinutes - used);
  }, 0);

  let currentTotal = movable.reduce(
    (sum, item) => sum + getRemainingTaskMinutes(item.task),
    0,
  );

  if (currentTotal <= totalAvailableMax) {
    return {
      kept: movable,
      trimmedTasksCount: 0,
      compressionMode: false,
      detailsAr: [],
    };
  }

  const detailsAr: string[] = [];
  let trimmedTasksCount = 0;
  let working = [...movable];

  // Phase 1: Drop optional-track tasks first (non-critical, non-day-quiz)
  const keptAfterOptional: CandidateTask[] = [];
  for (const item of working) {
    if (
      currentTotal > totalAvailableMax &&
      item.isOptionalTrack &&
      item.task.priority !== 'critical' &&
      item.task.kind !== 'quiz'
    ) {
      currentTotal -= getRemainingTaskMinutes(item.task);
      trimmedTasksCount += 1;
      detailsAr.push(`تم إيقاف المسار الاختياري مؤقتاً: "${item.task.titleAr}".`);
    } else {
      keptAfterOptional.push(item);
    }
  }
  working = keptAfterOptional;

  // Phase 2: Trim non-critical playlist slices (remove unwatched non-high-yield episodes)
  if (currentTotal > totalAvailableMax) {
    const trimmedSlices: CandidateTask[] = [];
    for (const item of working) {
      if (
        currentTotal > totalAvailableMax &&
        item.task.kind === 'playlist_slice' &&
        item.task.priority !== 'critical' &&
        item.task.resourceId
      ) {
        const res = resourcesById.get(item.task.resourceId);
        const watchedSet = new Set(watchedEpisodes[item.task.resourceId] ?? []);
        const sliceEps =
          item.episodeItems ??
          (res ? getSelectedEpisodes(res, item.task.episodeRange) : []);
        const highYieldOrWatched = sliceEps.filter(
          (ep) => watchedSet.has(ep.index) || ep.isHighYield,
        );

        if (
          highYieldOrWatched.length > 0 &&
          highYieldOrWatched.length < sliceEps.length
        ) {
          const newMinutes = highYieldOrWatched.reduce(
            (sum, ep) => sum + Math.max(1, ep.estMinutes || 12),
            0,
          );
          const oldRemaining = getRemainingTaskMinutes(item.task);
          const saved = Math.max(0, oldRemaining - newMinutes);
          if (saved > 0) {
            const epNums = highYieldOrWatched.map((e) => e.index);
            const completedEps = epNums.filter((e) => watchedSet.has(e));
            const completedMinutes = highYieldOrWatched
              .filter((ep) => watchedSet.has(ep.index))
              .reduce((sum, ep) => sum + Math.max(1, ep.estMinutes || 12), 0);
            item.task = {
              ...item.task,
              estMinutes: newMinutes,
              completedEpisodes: completedEps,
              completedMinutes,
              status:
                completedEps.length >= epNums.length
                  ? 'completed'
                  : completedEps.length > 0
                    ? 'in_progress'
                    : item.task.status,
              episodeRange: {
                startEpisode: epNums[0],
                endEpisode: epNums[epNums.length - 1],
                selectedEpisodes: epNums,
              },
              notesAr: 'تم تقليص الحلقات ضمن وضع الضغط الطارئ للاحتفاظ بالأكثر أهمية.',
            };
            currentTotal -= saved;
            trimmedTasksCount += 1;
            detailsAr.push(
              `تم تقليص حلقات "${item.task.titleAr}" إلى الحلقات الأعلى تأثيراً (${epNums.join('، ')}).`,
            );
          }
          trimmedSlices.push(item);
        } else if (sliceEps.every((ep) => !watchedSet.has(ep.index))) {
          currentTotal -= getRemainingTaskMinutes(item.task);
          trimmedTasksCount += 1;
          detailsAr.push(
            `تم استبعاد "${item.task.titleAr}" للحفاظ على الأولويات الأساسية في خطتك.`,
          );
        } else {
          trimmedSlices.push(item);
        }
      } else {
        trimmedSlices.push(item);
      }
    }
    working = trimmedSlices;
  }

  // Phase 3: Trim normal-priority tasks (keeping all critical tasks & quizzes)
  if (currentTotal > totalAvailableMax) {
    const keptAfterNormal: CandidateTask[] = [];
    // Trim from later/normal items first
    for (let i = working.length - 1; i >= 0; i -= 1) {
      const item = working[i];
      if (
        currentTotal > totalAvailableMax &&
        item.task.priority === 'normal' &&
        item.task.kind !== 'quiz'
      ) {
        currentTotal -= getRemainingTaskMinutes(item.task);
        trimmedTasksCount += 1;
        detailsAr.push(
          `تم اختصار مهمة ثانوية (${item.task.titleAr}) للتركيز على الأولويات القصوى.`,
        );
      } else {
        keptAfterNormal.unshift(item);
      }
    }
    working = keptAfterNormal;
  }

  // Phase 4: If still over capacity, trim high-priority supplemental drills/videos (NEVER critical or quizzes)
  if (currentTotal > totalAvailableMax) {
    const keptFinal: CandidateTask[] = [];
    for (let i = working.length - 1; i >= 0; i -= 1) {
      const item = working[i];
      if (
        currentTotal > totalAvailableMax &&
        item.task.priority === 'high' &&
        item.task.kind !== 'quiz'
      ) {
        currentTotal -= getRemainingTaskMinutes(item.task);
        trimmedTasksCount += 1;
        detailsAr.push(
          `تم تأجيل/تجاوز "${item.task.titleAr}" للإبقاء على المهام الحرجة والاختبارات.`,
        );
      } else {
        keptFinal.unshift(item);
      }
    }
    working = keptFinal;
  }

  return {
    kept: working,
    trimmedTasksCount,
    compressionMode: true,
    detailsAr,
  };
}

function chooseBestSlotForDay(
  preferredSlot: TimeSlot,
  taskMinutes: number,
  slotUsed: Record<TimeSlot, number>,
  slotCaps: Record<TimeSlot, number>,
  kind: StudyTask['kind'],
): TimeSlot {
  if (kind === 'quiz') {
    const e2Cap = slotCaps.evening2 * OVER_CAPACITY_FACTOR;
    if (slotUsed.evening2 + taskMinutes <= e2Cap) return 'evening2';
  }

  // 1. Preferred slot fits within ideal slot capacity
  if (slotUsed[preferredSlot] + taskMinutes <= slotCaps[preferredSlot]) {
    return preferredSlot;
  }

  // 2. Any slot fits within ideal slot capacity
  for (const slot of SLOT_ORDER) {
    if (slotUsed[slot] + taskMinutes <= slotCaps[slot]) {
      return slot;
    }
  }

  // 3. Preferred slot fits within 1.15x slot buffer
  if (
    slotUsed[preferredSlot] + taskMinutes <=
    slotCaps[preferredSlot] * OVER_CAPACITY_FACTOR
  ) {
    return preferredSlot;
  }

  // 4. Least-loaded slot relative to its capacity
  let bestSlot: TimeSlot = preferredSlot;
  let lowestRatio = Number.POSITIVE_INFINITY;
  for (const slot of SLOT_ORDER) {
    const ratio = (slotUsed[slot] + taskMinutes) / Math.max(1, slotCaps[slot]);
    if (ratio < lowestRatio) {
      lowestRatio = ratio;
      bestSlot = slot;
    }
  }
  return bestSlot;
}

function packCandidatesAcrossDays(
  candidates: CandidateTask[],
  studyDates: string[],
  activeStartDate: string,
  settings: UserSettings,
  resourcesById: Map<string, VideoResource>,
  watchedEpisodes: Record<string, number[]>,
  allowCompression: boolean,
  excludedDates?: Set<string>,
): PackOutcome {
  const dailyCap = getDailyCapacityMinutes(settings.dailyHours);
  const maxDayMinutes = getMaxDailyCapacityMinutes(settings.dailyHours);
  const slotCaps = getSlotCapacities(settings.dailyHours, settings.slotWeights);

  const dateToDayIndex = new Map<string, number>();
  studyDates.forEach((d, idx) => dateToDayIndex.set(d, idx + 1));

  const activeDates = studyDates.filter(
    (d) => d >= activeStartDate && !excludedDates?.has(d),
  );
  const effectiveDates =
    activeDates.length > 0 ? activeDates : [studyDates[studyDates.length - 1]];

  const fixedTasks: StudyTask[] = [];
  const movable: CandidateTask[] = [];

  for (const cand of candidates) {
    if (cand.task.status === 'completed') {
      const resolvedDayIdx =
        dateToDayIndex.get(cand.task.scheduledDate) ?? cand.task.dayIndex;
      fixedTasks.push({
        ...cand.task,
        dayIndex: resolvedDayIdx,
      });
    } else {
      movable.push(cand);
    }
  }

  // Track capacity already used by completed tasks on each date
  const dayUsed = new Map<string, number>();
  const daySlotUsed = new Map<string, Record<TimeSlot, number>>();
  for (const d of studyDates) {
    dayUsed.set(d, 0);
    daySlotUsed.set(d, {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    });
  }

  for (const ft of fixedTasks) {
    if (dayUsed.has(ft.scheduledDate)) {
      dayUsed.set(
        ft.scheduledDate,
        (dayUsed.get(ft.scheduledDate) ?? 0) + ft.estMinutes,
      );
      const slots = daySlotUsed.get(ft.scheduledDate)!;
      slots[ft.slot] += ft.estMinutes;
    }
  }

  // Sort movable tasks in chronological pedagogical order, breaking ties by plan suitability
  movable.sort((a, b) => {
    if (a.nominalDay !== b.nominalDay) return a.nominalDay - b.nominalDay;
    const slotDiff =
      SLOT_ORDER.indexOf(a.preferredSlot) - SLOT_ORDER.indexOf(b.preferredSlot);
    if (slotDiff !== 0) return slotDiff;
    const prioDiff =
      PRIORITY_WEIGHT[a.task.priority] - PRIORITY_WEIGHT[b.task.priority];
    if (prioDiff !== 0) return prioDiff;
    const fitDiff =
      (b.task.planSuitabilityScore ?? 50) - (a.task.planSuitabilityScore ?? 50);
    if (fitDiff !== 0) return fitDiff;
    return KIND_ORDER[a.task.kind] - KIND_ORDER[b.task.kind];
  });

  const compression = allowCompression
    ? compressCandidatesIfNeeded(
        movable,
        dayUsed,
        effectiveDates,
        maxDayMinutes,
        resourcesById,
        watchedEpisodes,
      )
    : {
        kept: movable,
        trimmedTasksCount: 0,
        compressionMode: false,
        detailsAr: [],
      };

  // Prioritize critical & quiz items when capacity is tight
  const orderedForPacking = [...compression.kept].sort((a, b) => {
    if (compression.compressionMode) {
      const aEssential =
        a.task.priority === 'critical' || a.task.kind === 'quiz' ? 0 : 1;
      const bEssential =
        b.task.priority === 'critical' || b.task.kind === 'quiz' ? 0 : 1;
      if (aEssential !== bEssential) return aEssential - bEssential;
    }
    if (a.nominalDay !== b.nominalDay) return a.nominalDay - b.nominalDay;
    const slotDiff =
      SLOT_ORDER.indexOf(a.preferredSlot) - SLOT_ORDER.indexOf(b.preferredSlot);
    if (slotDiff !== 0) return slotDiff;
    const prioDiff =
      PRIORITY_WEIGHT[a.task.priority] - PRIORITY_WEIGHT[b.task.priority];
    if (prioDiff !== 0) return prioDiff;
    const fitDiff =
      (b.task.planSuitabilityScore ?? 50) - (a.task.planSuitabilityScore ?? 50);
    if (fitDiff !== 0) return fitDiff;
    return KIND_ORDER[a.task.kind] - KIND_ORDER[b.task.kind];
  });

  const totalRemainingLoad =
    orderedForPacking.reduce(
      (sum, item) => sum + getRemainingTaskMinutes(item.task),
      0,
    ) +
    effectiveDates.reduce((sum, d) => sum + (dayUsed.get(d) ?? 0), 0);
  const avgLoad = totalRemainingLoad / effectiveDates.length;
  // Allow discrete 60-95m tasks to pack earlier days with a small headroom factor when utilization is high,
  // avoiding fragmentation overflow on the final day before the interview.
  const balancedPass1Cap =
    avgLoad > dailyCap * 0.88
      ? Math.min(maxDayMinutes, Math.max(dailyCap, Math.ceil(avgLoad * 1.12)))
      : dailyCap;

  const placedMovable: StudyTask[] = [];
  let overCapacityWarning = false;

  for (const item of orderedForPacking) {
    const taskMinutes = getRemainingTaskMinutes(item.task);
    const minValidDate =
      item.minDate > effectiveDates[effectiveDates.length - 1]
        ? effectiveDates[effectiveDates.length - 1]
        : item.minDate < effectiveDates[0]
          ? effectiveDates[0]
          : item.minDate;

    const eligibleDates = effectiveDates.filter((d) => d >= minValidDate);
    const candidateDates =
      eligibleDates.length > 0
        ? eligibleDates
        : [effectiveDates[effectiveDates.length - 1]];

    let chosenDate: string | undefined;

    // 1. First pass: fit within balanced daily target (dailyCap, or up to maxDayMinutes if average load demands)
    for (const d of candidateDates) {
      const used = dayUsed.get(d) ?? 0;
      if (used + taskMinutes <= balancedPass1Cap) {
        chosenDate = d;
        break;
      }
    }

    // 2. Second pass: fit within dailyHours * 1.15 (maxDayMinutes)
    if (!chosenDate) {
      for (const d of candidateDates) {
        const used = dayUsed.get(d) ?? 0;
        if (used + taskMinutes <= maxDayMinutes) {
          chosenDate = d;
          break;
        }
      }
    }

    // 3. Fallback: pick least-loaded eligible date and raise overCapacityWarning
    if (!chosenDate) {
      overCapacityWarning = true;
      chosenDate = candidateDates.reduce((best, d) =>
        (dayUsed.get(d) ?? 0) < (dayUsed.get(best) ?? 0) ? d : best,
      );
    }

    const slotsForDay = daySlotUsed.get(chosenDate)!;
    const chosenSlot = chooseBestSlotForDay(
      item.preferredSlot,
      taskMinutes,
      slotsForDay,
      slotCaps,
      item.task.kind,
    );

    dayUsed.set(chosenDate, (dayUsed.get(chosenDate) ?? 0) + taskMinutes);
    slotsForDay[chosenSlot] += taskMinutes;

    placedMovable.push({
      ...item.task,
      dayIndex: dateToDayIndex.get(chosenDate) ?? item.nominalDay,
      scheduledDate: chosenDate,
      slot: chosenSlot,
    });
  }

  for (const d of effectiveDates) {
    if ((dayUsed.get(d) ?? 0) > maxDayMinutes) {
      overCapacityWarning = true;
    }
  }

  return {
    placedTasks: sortTasksChronologically([...fixedTasks, ...placedMovable]),
    trimmedTasksCount: compression.trimmedTasksCount,
    compressionMode: compression.compressionMode,
    overCapacityWarning,
    detailsAr: compression.detailsAr,
  };
}

// ===========================================================================
// Public Schedule Generation & Rescheduling API
// ===========================================================================

export function generateSchedule(
  settings: UserSettings,
  options?: {
    customResources?: VideoResource[];
    watchedEpisodes?: Record<string, number[]>;
    watchedSegments?: Record<string, string[]>;
    existingTasks?: StudyTask[];
    quizProgress?: Record<string, QuizProgress>;
  },
): StudyTask[] {
  const normalized = normalizeUserSettings(settings);
  const studyDates = getStudyDates(normalized.startDate, normalized.targetDate);
  const customResources = options?.customResources ?? [];
  const allResources = getAllAvailableResources(customResources);
  const resourcesById = new Map(allResources.map((r) => [r.id, r]));

  const candidates = buildCandidateTasks(
    normalized,
    studyDates,
    customResources,
    options?.existingTasks ?? [],
    options?.watchedEpisodes ?? {},
    options?.watchedSegments ?? {},
    options?.quizProgress ?? {},
  );

  const packed = packCandidatesAcrossDays(
    candidates,
    studyDates,
    studyDates[0],
    normalized,
    resourcesById,
    options?.watchedEpisodes ?? {},
    true,
  );

  return packed.placedTasks;
}

export function createInitialAppState(
  partialSettings?: Partial<UserSettings>,
): AppState {
  let settings = normalizeUserSettings(partialSettings);
  const explicitTracks = Array.isArray(partialSettings?.activeTrackIds);
  const customGoalOrLevel =
    settings.learningGoal !== DEFAULT_USER_SETTINGS.learningGoal ||
    settings.currentLevel !== DEFAULT_USER_SETTINGS.currentLevel;
  if (!explicitTracks && !settings.lockActiveTracks && customGoalOrLevel) {
    settings = {
      ...settings,
      activeTrackIds: getRecommendedTrackIdsForPlan(settings),
    };
  }
  const tasks = generateSchedule(settings);
  return {
    version: 6,
    settings,
    customResources: [],
    tasks,
    watchedEpisodes: {},
    watchedSegments: {},
    quizProgress: {},
    rescheduleHistory: [],
    aiChatHistory: [],
    completedLessonIds: [],
    masteredVocabIds: [],
    pronunciationScores: {},
    aiVerifiedLessons: {},
    lessonDrafts: {},
    strictStepLock: true,
    masteryMode: settings.masteryMode ?? true,
    adaptiveNotesAr: settings.adaptiveNotesAr ?? [],
    studyTelemetry: createEmptyStudyTelemetry(settings.currentDate),
    xpPoints: 0,
    dailyMood: settings.dailyMood ?? 'steady',
    moaLiteEnabled: settings.moaLiteEnabled ?? true,
    streakFreeze: createDefaultStreakFreezeState(),
    learnerMemory: createDefaultLearnerMemoryProfile(settings.userName, 'B1'),
    fsrsCards: [],
    lessonGates: {},
    checkpointProgress: {},
    capstoneExams: {},
    updatedAt: new Date().toISOString(),
  };
}

export function rescheduleOnDelay(
  state: AppState,
  options: DelayRescheduleOptions = {},
): RescheduleResult {
  const settings = normalizeUserSettings({
    ...state.settings,
    ...(options.currentDate ? { currentDate: options.currentDate } : {}),
  });
  const effectiveCurrentDate = settings.currentDate;
  const studyDates = getStudyDates(settings.startDate, settings.targetDate);
  const lastStudyDate = studyDates[studyDates.length - 1];

  const mode =
    options.mode ??
    (options.taskId
      ? 'delay_task'
      : options.dayIndex !== undefined || options.date
        ? 'delay_day'
        : 'auto_overdue');

  const activeStartDate =
    effectiveCurrentDate > studyDates[0] ? effectiveCurrentDate : studyDates[0];

  const allResources = getAllAvailableResources(state.customResources);
  const resourcesById = new Map(allResources.map((r) => [r.id, r]));

  const previousById = new Map(state.tasks.map((t) => [t.id, t]));
  const explicitDelayedIds = new Set<string>();
  const explicitTargetMinDate = new Map<string, string>();
  const excludedDates = new Set<string>();
  const actionDetails: string[] = [];

  if (mode === 'delay_task' && options.taskId) {
    const target = previousById.get(options.taskId);
    if (target && target.status !== 'completed') {
      explicitDelayedIds.add(target.id);
      const baseDate =
        target.scheduledDate >= activeStartDate
          ? target.scheduledDate
          : activeStartDate;
      const nextDay = addDays(baseDate, 1);
      explicitTargetMinDate.set(
        target.id,
        nextDay <= lastStudyDate ? nextDay : lastStudyDate,
      );
      actionDetails.push(
        `تم تأجيل "${target.titleAr}" من ${formatArabicDate(target.scheduledDate)}.`,
      );
    }
  } else if (mode === 'delay_day') {
    const targetDate =
      options.date ??
      (options.dayIndex !== undefined
        ? studyDates[
            Math.min(studyDates.length - 1, Math.max(0, options.dayIndex - 1))
          ]
        : effectiveCurrentDate);

    excludedDates.add(targetDate);
    const nextAfterTarget = addDays(
      targetDate >= activeStartDate ? targetDate : activeStartDate,
      1,
    );
    const minShiftDate =
      nextAfterTarget <= lastStudyDate ? nextAfterTarget : lastStudyDate;

    let countForDay = 0;
    for (const task of state.tasks) {
      if (
        task.status !== 'completed' &&
        (task.scheduledDate === targetDate ||
          (options.dayIndex !== undefined &&
            task.dayIndex === options.dayIndex))
      ) {
        explicitDelayedIds.add(task.id);
        explicitTargetMinDate.set(task.id, minShiftDate);
        countForDay += 1;
      }
    }
    if (countForDay > 0) {
      actionDetails.push(
        `تم ترحيل ${countForDay} مهام غير مكتملة من يوم ${formatArabicDate(targetDate)} إلى الأيام المتبقية.`,
      );
    }
  }

  // Detect any overdue incomplete tasks strictly before effectiveCurrentDate
  let overdueCount = 0;
  for (const task of state.tasks) {
    if (
      task.status !== 'completed' &&
      task.scheduledDate < effectiveCurrentDate
    ) {
      overdueCount += 1;
      if (!explicitTargetMinDate.has(task.id)) {
        explicitTargetMinDate.set(task.id, activeStartDate);
      }
      explicitDelayedIds.add(task.id);
    }
  }
  if (overdueCount > 0 && mode !== 'delay_day') {
    actionDetails.push(
      `تم اكتشاف ${overdueCount} مهام متأخرة قبل ${formatArabicDate(effectiveCurrentDate)} وترحيلها تلقائياً.`,
    );
  }

  // Convert current state.tasks into CandidateTask[] preserving resource track info & order
  const candidates: CandidateTask[] = state.tasks.map((task) => {
    const res = task.resourceId ? resourcesById.get(task.resourceId) : undefined;
    const isExplicit = explicitDelayedIds.has(task.id);
    const minDate =
      explicitTargetMinDate.get(task.id) ??
      (task.scheduledDate < activeStartDate
        ? activeStartDate
        : task.scheduledDate);

    let nextStatus = task.status;
    let nextDelayCount = task.delayCount ?? 0;
    let origDate = task.originalScheduledDate;

    if (isExplicit && task.status !== 'completed') {
      origDate = origDate ?? task.scheduledDate;
      nextDelayCount += 1;
      if (task.status !== 'in_progress') {
        nextStatus = 'delayed';
      }
    }

    const episodeItems =
      res && task.kind === 'playlist_slice'
        ? getSelectedEpisodes(res, task.episodeRange)
        : undefined;

    return {
      nominalDay: task.dayIndex,
      preferredSlot: task.slot,
      minDate,
      isOptionalTrack:
        res?.track === 'optional' ||
        (!task.id.startsWith('task-quiz-quiz-day') &&
          task.kind === 'quiz' &&
          task.priority === 'normal'),
      episodeItems,
      task: {
        ...task,
        status: nextStatus,
        delayCount: nextDelayCount || undefined,
        originalScheduledDate: origDate,
      },
    };
  });

  const packed = packCandidatesAcrossDays(
    candidates,
    studyDates,
    activeStartDate,
    settings,
    resourcesById,
    state.watchedEpisodes,
    true,
    excludedDates,
  );

  // Compute exact shiftedTasksCount (tasks whose scheduledDate or status changed to delayed)
  let shiftedTasksCount = 0;
  for (const nextTask of packed.placedTasks) {
    const prev = previousById.get(nextTask.id);
    if (!prev) continue;
    if (
      prev.scheduledDate !== nextTask.scheduledDate ||
      (explicitDelayedIds.has(nextTask.id) && prev.status !== 'completed')
    ) {
      shiftedTasksCount += 1;
    }
  }

  const allDetails = [...actionDetails, ...packed.detailsAr];

  let rescheduleSummary: string;
  if (shiftedTasksCount === 0 && packed.trimmedTasksCount === 0) {
    rescheduleSummary =
      'جدولك متوازن تماماً حالياً ولا توجد مهام متأخرة تحتاج لإعادة توزيع.';
  } else {
    const parts: string[] = [];
    if (options.reasonAr) {
      parts.push(`السبب: ${options.reasonAr}.`);
    }
    if (shiftedTasksCount > 0) {
      parts.push(
        `تمت إعادة جدولة ${shiftedTasksCount} مهمة بنجاح عبر الأيام المتبقية حتى (${formatArabicDate(settings.targetDate)}).`,
      );
    }
    if (packed.compressionMode) {
      parts.push(
        `تم تفعيل وضع الضغط الطارئ: تم الاحتفاظ بجميع الدروس الأساسية والاختبارات، وتقليص/إلغاء ${packed.trimmedTasksCount} مهمة اختيارية أو فرعية لتتناسب مع الساعات المتبقية (${settings.dailyHours} ساعات/يوم بحد أقصى ${Math.round(settings.dailyHours * OVER_CAPACITY_FACTOR * 10) / 10} ساعة).`,
      );
    } else {
      parts.push(
        `تم توزيع الحمل الدراسي بتوازن دون تجاوز حد الـ ١٥٪ الإضافي من ساعاتك اليومية (${settings.dailyHours} ساعات/يوم).`,
      );
    }
    if (packed.overCapacityWarning) {
      parts.push(
        'تنبيه: الوقت المتبقي ضيق جداً مقارنة بالمهام الحرجة المتبقية — يُنصح بزيادة الساعات اليومية مؤقتاً أو التركيز على الملخصات الحرجة فقط.',
      );
    }
    rescheduleSummary = parts.join(' ');
  }

  const logEntry: RescheduleLogEntry = {
    id: `resched-${Date.now()}-${state.rescheduleHistory.length + 1}`,
    timestamp: new Date().toISOString(),
    trigger: mode,
    summaryAr: rescheduleSummary,
    detailsAr: allDetails,
    shiftedTasksCount,
    trimmedTasksCount: packed.trimmedTasksCount,
    compressionMode: packed.compressionMode,
    overCapacityWarning: packed.overCapacityWarning,
  };

  const nextState: AppState = {
    ...state,
    settings,
    tasks: packed.placedTasks,
    lastReschedule: logEntry,
    rescheduleHistory: [logEntry, ...state.rescheduleHistory].slice(0, 25),
    updatedAt: new Date().toISOString(),
  };

  return {
    state: nextState,
    shiftedTasksCount,
    trimmedTasksCount: packed.trimmedTasksCount,
    compressionMode: packed.compressionMode,
    overCapacityWarning: packed.overCapacityWarning,
    rescheduleSummary,
    detailsAr: allDetails,
  };
}

export function updateSettingsAndRebalance(
  state: AppState,
  nextSettingsPatch: Partial<UserSettings>,
): RescheduleResult {
  const harvested = harvestCompletionState(
    state.tasks,
    state.watchedEpisodes,
    state.watchedSegments,
    state.quizProgress,
  );
  const syncedWatchedEpisodes = serializeEpisodeSets(
    harvested.watchedEpisodesMap,
  );
  const syncedWatchedSegments = serializeSegmentSets(
    harvested.watchedSegmentsMap,
  );

  const allResources = getAllAvailableResources(state.customResources);
  const resourcesById = new Map(allResources.map((r) => [r.id, r]));

  const preliminarySettings = normalizeUserSettings({
    ...state.settings,
    ...nextSettingsPatch,
    targetDate:
      nextSettingsPatch.targetDate ??
      nextSettingsPatch.interviewDate ??
      state.settings.targetDate,
    learningGoal:
      nextSettingsPatch.learningGoal ??
      nextSettingsPatch.interviewType ??
      state.settings.learningGoal,
    userName:
      nextSettingsPatch.userName ??
      nextSettingsPatch.studentName ??
      state.settings.userName,
    slotWeights: {
      morning1:
        nextSettingsPatch.slotWeights?.morning1 ??
        state.settings.slotWeights?.morning1 ??
        105,
      morning2:
        nextSettingsPatch.slotWeights?.morning2 ??
        state.settings.slotWeights?.morning2 ??
        105,
      evening1:
        nextSettingsPatch.slotWeights?.evening1 ??
        state.settings.slotWeights?.evening1 ??
        105,
      evening2:
        nextSettingsPatch.slotWeights?.evening2 ??
        state.settings.slotWeights?.evening2 ??
        105,
    },
    playlistLimits: {
      ...state.settings.playlistLimits,
      ...(nextSettingsPatch.playlistLimits ?? {}),
    },
    videoTimeLimits: {
      ...state.settings.videoTimeLimits,
      ...(nextSettingsPatch.videoTimeLimits ?? {}),
    },
    aiTutor: {
      ...state.settings.aiTutor,
      ...(nextSettingsPatch.aiTutor ?? {}),
      apiKeys: {
        ...(state.settings.aiTutor?.apiKeys ?? {}),
        ...(nextSettingsPatch.aiTutor?.apiKeys ?? {}),
      },
    },
  });

  const planAxisChanged =
    preliminarySettings.learningGoal !== state.settings.learningGoal ||
    preliminarySettings.currentLevel !== state.settings.currentLevel ||
    resolveEffectivePacePreset(preliminarySettings) !==
      resolveEffectivePacePreset(state.settings);
  const isLocked = Boolean(
    nextSettingsPatch.lockActiveTracks ?? state.settings.lockActiveTracks,
  );
  const hasExplicitTracks = Array.isArray(nextSettingsPatch.activeTrackIds);

  let mergedSettings = preliminarySettings;
  let adaptedTracksNoteAr: string | undefined;

  if (planAxisChanged && !isLocked && !hasExplicitTracks) {
    const recommendedIds = getRecommendedTrackIdsForPlan(
      preliminarySettings,
      allResources,
    );
    const customIds = new Set(state.customResources.map((r) => r.id));
    const progressedIds = new Set<string>();
    for (const task of state.tasks) {
      if (
        task.resourceId &&
        (task.status === 'completed' || task.status === 'in_progress')
      ) {
        progressedIds.add(task.resourceId);
      }
    }
    for (const [resId, eps] of Object.entries(syncedWatchedEpisodes)) {
      if (eps.length > 0) progressedIds.add(resId);
    }
    for (const [resId, segs] of Object.entries(syncedWatchedSegments)) {
      if (segs.length > 0) progressedIds.add(resId);
    }
    for (const resId of state.studyTelemetry?.completedVideoIds ?? []) {
      progressedIds.add(resId);
    }
    for (const resId of Object.keys(state.studyTelemetry?.postVideoChecks ?? {})) {
      progressedIds.add(resId);
    }

    const preservedActiveIds = state.settings.activeTrackIds.filter(
      (id) => customIds.has(id) || progressedIds.has(id),
    );
    const nextActiveTrackIds = Array.from(
      new Set([...recommendedIds, ...preservedActiveIds]),
    );
    mergedSettings = {
      ...preliminarySettings,
      activeTrackIds: nextActiveTrackIds,
    };

    const goalShort =
      LEARNING_GOAL_METADATA[mergedSettings.learningGoal]?.shortAr ??
      mergedSettings.learningGoal;
    const levelLabel =
      ENGLISH_LEVEL_METADATA[mergedSettings.currentLevel]?.labelAr ??
      mergedSettings.currentLevel;
    adaptedTracksNoteAr = `تم تحديث المصادر النشطة تلقائياً (${nextActiveTrackIds.length} مساراً) لتناسب خطة "${goalShort}" ومستوى (${levelLabel}) مع الحفاظ على المهام المكتملة والمخصصة.`;
  }

  const studyDates = getStudyDates(
    mergedSettings.startDate,
    mergedSettings.targetDate,
  );

  const candidates = buildCandidateTasks(
    mergedSettings,
    studyDates,
    state.customResources,
    state.tasks,
    syncedWatchedEpisodes,
    syncedWatchedSegments,
    state.quizProgress,
  );

  const activeStartDate =
    mergedSettings.currentDate > studyDates[0]
      ? mergedSettings.currentDate
      : studyDates[0];

  const packed = packCandidatesAcrossDays(
    candidates,
    studyDates,
    activeStartDate,
    mergedSettings,
    resourcesById,
    syncedWatchedEpisodes,
    true,
  );

  const prevDates = new Map(state.tasks.map((t) => [t.id, t.scheduledDate]));
  let shiftedTasksCount = 0;
  for (const task of packed.placedTasks) {
    const oldDate = prevDates.get(task.id);
    if (oldDate && oldDate !== task.scheduledDate) {
      shiftedTasksCount += 1;
    }
  }

  const summaryParts = [
    `تم تحديث الخطة الدراسية (${studyDates.length} أيام · ${mergedSettings.dailyHours} ساعات/يوم) مع الحفاظ على جميع الحلقات والمهام المكتملة.`,
  ];
  if (adaptedTracksNoteAr) {
    summaryParts.push(adaptedTracksNoteAr);
  }
  if (packed.compressionMode) {
    summaryParts.push(
      `تم تفعيل الضغط الذكي وتقليص ${packed.trimmedTasksCount} عنصر غير حرج لتناسب الخطة الموعد الجديد.`,
    );
  }
  if (packed.overCapacityWarning) {
    summaryParts.push(
      'تنبيه: المهام الحرجة المتبقية تتجاوز السعة المريحة — راجع ساعات الدراسة اليومية.',
    );
  }

  const detailsAr = adaptedTracksNoteAr
    ? [adaptedTracksNoteAr, ...packed.detailsAr]
    : packed.detailsAr;

  const summary = summaryParts.join(' ');
  const logEntry: RescheduleLogEntry = {
    id: `settings-${Date.now()}-${state.rescheduleHistory.length + 1}`,
    timestamp: new Date().toISOString(),
    trigger: 'settings_change',
    summaryAr: summary,
    detailsAr,
    shiftedTasksCount,
    trimmedTasksCount: packed.trimmedTasksCount,
    compressionMode: packed.compressionMode,
    overCapacityWarning: packed.overCapacityWarning,
  };

  return {
    state: {
      ...state,
      version: Math.max(state.version || 6, 6),
      settings: mergedSettings,
      masteryMode: mergedSettings.masteryMode ?? true,
      dailyMood: mergedSettings.dailyMood ?? state.dailyMood ?? 'steady',
      moaLiteEnabled:
        mergedSettings.moaLiteEnabled ?? state.moaLiteEnabled ?? true,
      tasks: packed.placedTasks,
      watchedEpisodes: syncedWatchedEpisodes,
      watchedSegments: syncedWatchedSegments,
      lastReschedule: logEntry,
      rescheduleHistory: [logEntry, ...state.rescheduleHistory].slice(0, 25),
      updatedAt: new Date().toISOString(),
    },
    shiftedTasksCount,
    trimmedTasksCount: packed.trimmedTasksCount,
    compressionMode: packed.compressionMode,
    overCapacityWarning: packed.overCapacityWarning,
    rescheduleSummary: summary,
    detailsAr,
  };
}

/** Semantic alias for `updateSettingsAndRebalance` adapting active tracks to plan changes. */
export const applySettingsAndReschedule = updateSettingsAndRebalance;

export function updatePlaylistLimit(
  state: AppState,
  resourceId: string,
  range: EpisodeRange,
  options?: { activateTrack?: boolean },
): RescheduleResult {
  const cleanedRange: EpisodeRange = {
    startEpisode: Math.max(1, range.startEpisode),
    endEpisode: Math.max(Math.max(1, range.startEpisode), range.endEpisode),
    ...(range.selectedEpisodes && range.selectedEpisodes.length > 0
      ? { selectedEpisodes: [...range.selectedEpisodes] }
      : {}),
  };

  const activeTrackIds =
    options?.activateTrack && !state.settings.activeTrackIds.includes(resourceId)
      ? [...state.settings.activeTrackIds, resourceId]
      : state.settings.activeTrackIds;

  return updateSettingsAndRebalance(state, {
    activeTrackIds,
    playlistLimits: {
      ...state.settings.playlistLimits,
      [resourceId]: cleanedRange,
    },
  });
}

export function updateVideoTimeLimit(
  state: AppState,
  resourceId: string,
  timeRange: VideoTimeRange,
  options?: { activateTrack?: boolean },
): RescheduleResult {
  const activeTrackIds =
    options?.activateTrack && !state.settings.activeTrackIds.includes(resourceId)
      ? [...state.settings.activeTrackIds, resourceId]
      : state.settings.activeTrackIds;

  return updateSettingsAndRebalance(state, {
    activeTrackIds,
    videoTimeLimits: {
      ...state.settings.videoTimeLimits,
      [resourceId]: timeRange,
    },
  });
}

// ===========================================================================
// Task, Episode, Segment, Quiz & Custom Resource Mutations
// ===========================================================================

export function toggleTaskStatus(
  state: AppState,
  taskId: string,
  forcedStatus?: TaskStatus,
): AppState {
  const target = state.tasks.find((t) => t.id === taskId);
  if (!target) return state;

  const nextStatus: TaskStatus =
    forcedStatus ?? (target.status === 'completed' ? 'pending' : 'completed');

  const watchedEpisodes = { ...state.watchedEpisodes };
  const watchedSegments = { ...state.watchedSegments };

  let nextCompletedEpisodes = [...target.completedEpisodes];
  let nextCompletedMinutes = target.completedMinutes;

  if (nextStatus === 'completed') {
    nextCompletedMinutes = target.estMinutes;
    if (
      target.kind === 'playlist_slice' &&
      target.resourceId &&
      target.episodeRange
    ) {
      const sliceIndices =
        target.episodeRange.selectedEpisodes ??
        Array.from(
          {
            length: Math.max(
              0,
              target.episodeRange.endEpisode -
                target.episodeRange.startEpisode +
                1,
            ),
          },
          (_, i) => target.episodeRange!.startEpisode + i,
        );
      nextCompletedEpisodes = sliceIndices;
      const prevSet = new Set(watchedEpisodes[target.resourceId] ?? []);
      for (const ep of sliceIndices) prevSet.add(ep);
      watchedEpisodes[target.resourceId] = Array.from(prevSet).sort(
        (a, b) => a - b,
      );
    }
    if (target.resourceId && target.videoSegment?.segmentId) {
      const segSet = new Set(watchedSegments[target.resourceId] ?? []);
      segSet.add(target.videoSegment.segmentId);
      watchedSegments[target.resourceId] = Array.from(segSet);
    }
  } else if (nextStatus === 'pending') {
    nextCompletedMinutes = 0;
    if (
      target.kind === 'playlist_slice' &&
      target.resourceId &&
      target.episodeRange
    ) {
      const sliceIndices = new Set(
        target.episodeRange.selectedEpisodes ??
          Array.from(
            {
              length: Math.max(
                0,
                target.episodeRange.endEpisode -
                  target.episodeRange.startEpisode +
                  1,
              ),
            },
            (_, i) => target.episodeRange!.startEpisode + i,
          ),
      );
      nextCompletedEpisodes = [];
      watchedEpisodes[target.resourceId] = (
        watchedEpisodes[target.resourceId] ?? []
      ).filter((ep) => !sliceIndices.has(ep));
    }
    if (target.resourceId && target.videoSegment?.segmentId) {
      watchedSegments[target.resourceId] = (
        watchedSegments[target.resourceId] ?? []
      ).filter((segId) => segId !== target.videoSegment!.segmentId);
    }
  }

  const updatedTasks = state.tasks.map((t) =>
    t.id === taskId
      ? {
          ...t,
          status: nextStatus,
          completedEpisodes: nextCompletedEpisodes,
          completedMinutes: nextCompletedMinutes,
        }
      : t,
  );

  const newlyCompleted =
    target.status !== 'completed' && nextStatus === 'completed';

  return {
    ...state,
    tasks: updatedTasks,
    watchedEpisodes,
    watchedSegments,
    xpPoints: (state.xpPoints ?? 0) + (newlyCompleted ? 20 : 0),
    updatedAt: new Date().toISOString(),
  };
}

export function toggleEpisodeWatched(
  state: AppState,
  resourceId: string,
  episodeIndex: number,
  forcedWatched?: boolean,
): AppState {
  const currentSet = new Set(state.watchedEpisodes[resourceId] ?? []);
  const shouldMark =
    forcedWatched !== undefined ? forcedWatched : !currentSet.has(episodeIndex);

  if (shouldMark) {
    currentSet.add(episodeIndex);
  } else {
    currentSet.delete(episodeIndex);
  }

  const nextWatched = {
    ...state.watchedEpisodes,
    [resourceId]: Array.from(currentSet).sort((a, b) => a - b),
  };

  const res = getResourceById(resourceId, state.customResources);
  const epDurationMap = new Map(
    (res?.episodes ?? []).map((e) => [e.index, e.estMinutes || 12]),
  );

  const updatedTasks = state.tasks.map((task) => {
    if (task.resourceId !== resourceId || task.kind !== 'playlist_slice') {
      return task;
    }
    const sliceEps =
      task.episodeRange?.selectedEpisodes ??
      (task.episodeRange
        ? Array.from(
            {
              length: Math.max(
                0,
                task.episodeRange.endEpisode -
                  task.episodeRange.startEpisode +
                  1,
              ),
            },
            (_, i) => task.episodeRange!.startEpisode + i,
          )
        : []);
    if (sliceEps.length === 0) return task;

    const completedEps = sliceEps.filter((idx) => currentSet.has(idx));
    const completedMinutes = completedEps.reduce(
      (sum, idx) => sum + (epDurationMap.get(idx) ?? 12),
      0,
    );
    const status: TaskStatus =
      completedEps.length >= sliceEps.length
        ? 'completed'
        : completedEps.length > 0
          ? 'in_progress'
          : task.status === 'delayed'
            ? 'delayed'
            : 'pending';

    return {
      ...task,
      completedEpisodes: completedEps,
      completedMinutes:
        status === 'completed'
          ? task.estMinutes
          : Math.min(task.estMinutes, completedMinutes),
      status,
    };
  });

  return {
    ...state,
    watchedEpisodes: nextWatched,
    tasks: updatedTasks,
    updatedAt: new Date().toISOString(),
  };
}

export function markSegmentWatched(
  state: AppState,
  resourceId: string,
  segmentId: string,
  watched: boolean = true,
): AppState {
  const segSet = new Set(state.watchedSegments[resourceId] ?? []);
  if (watched) {
    segSet.add(segmentId);
  } else {
    segSet.delete(segmentId);
  }

  const nextSegments = {
    ...state.watchedSegments,
    [resourceId]: Array.from(segSet),
  };

  const updatedTasks = state.tasks.map((t) => {
    if (t.resourceId !== resourceId || t.videoSegment?.segmentId !== segmentId) {
      return t;
    }
    return {
      ...t,
      status: watched ? ('completed' as TaskStatus) : ('pending' as TaskStatus),
      completedMinutes: watched ? t.estMinutes : 0,
    };
  });

  return {
    ...state,
    watchedSegments: nextSegments,
    tasks: updatedTasks,
    updatedAt: new Date().toISOString(),
  };
}

export function recordQuizResult(
  state: AppState,
  progress: QuizProgress,
): AppState {
  const prev = state.quizProgress[progress.quizId];
  const mergedProgress: QuizProgress = {
    ...progress,
    bestScorePct: Math.max(prev?.bestScorePct ?? 0, progress.bestScorePct),
    attemptsCount: Math.max(
      (prev?.attemptsCount ?? 0) + 1,
      progress.attemptsCount,
    ),
    completed: Boolean(prev?.completed || progress.completed),
    selfRatings: {
      ...(prev?.selfRatings ?? {}),
      ...(progress.selfRatings ?? {}),
    },
    savedResponses: {
      ...(prev?.savedResponses ?? {}),
      ...(progress.savedResponses ?? {}),
    },
  };

  const updatedTasks = state.tasks.map((task) => {
    if (task.kind === 'quiz' && task.quizId === progress.quizId) {
      return {
        ...task,
        status: mergedProgress.completed
          ? ('completed' as TaskStatus)
          : ('in_progress' as TaskStatus),
        completedMinutes: mergedProgress.completed ? task.estMinutes : 0,
      };
    }
    return task;
  });

  const newlyPassed = !prev?.completed && mergedProgress.completed;

  return {
    ...state,
    quizProgress: {
      ...state.quizProgress,
      [progress.quizId]: mergedProgress,
    },
    tasks: updatedTasks,
    xpPoints: (state.xpPoints ?? 0) + (newlyPassed ? 40 : 10),
    updatedAt: new Date().toISOString(),
  };
}

export function addCustomResource(
  state: AppState,
  resource: VideoResource,
  options?: { scheduleImmediately?: boolean },
): RescheduleResult {
  const normalizedResource: VideoResource = {
    ...resource,
    track: resource.track ?? 'custom',
    isCustom: true,
  };
  const scheduleImmediately = options?.scheduleImmediately ?? true;

  const existingIdx = state.customResources.findIndex(
    (r) => r.id === normalizedResource.id,
  );
  const nextCustomResources =
    existingIdx >= 0
      ? state.customResources.map((r, i) =>
          i === existingIdx ? normalizedResource : r,
        )
      : [...state.customResources, normalizedResource];

  const activeTrackIds = scheduleImmediately
    ? Array.from(
        new Set([...state.settings.activeTrackIds, normalizedResource.id]),
      )
    : state.settings.activeTrackIds;

  const playlistLimits = { ...state.settings.playlistLimits };
  if (
    normalizedResource.kind === 'playlist' &&
    normalizedResource.defaultRange &&
    !playlistLimits[normalizedResource.id]
  ) {
    playlistLimits[normalizedResource.id] = normalizedResource.defaultRange;
  }

  return updateSettingsAndRebalance(
    {
      ...state,
      customResources: nextCustomResources,
    },
    {
      activeTrackIds,
      playlistLimits,
    },
  );
}

export function removeCustomResource(
  state: AppState,
  resourceId: string,
): RescheduleResult {
  const nextCustom = state.customResources.filter((r) => r.id !== resourceId);
  const nextActive = state.settings.activeTrackIds.filter(
    (id) => id !== resourceId,
  );
  return updateSettingsAndRebalance(
    {
      ...state,
      customResources: nextCustom,
    },
    {
      activeTrackIds: nextActive,
    },
  );
}

export function updateAiTutorSettings(
  state: AppState,
  patch: Partial<AiTutorSettings>,
): AppState {
  const nextSettings = normalizeUserSettings({
    ...state.settings,
    aiTutor: {
      ...state.settings.aiTutor,
      ...patch,
      apiKeys: {
        ...(state.settings.aiTutor?.apiKeys ?? {}),
        ...(patch.apiKeys ?? {}),
      },
    },
  });
  return {
    ...state,
    settings: nextSettings,
    updatedAt: new Date().toISOString(),
  };
}

// ===========================================================================
// Read Projections & Dashboard Analytics
// ===========================================================================

export function getDaySummaries(state: AppState): DaySummary[] {
  const studyDates = getStudyDates(
    state.settings.startDate,
    state.settings.targetDate,
  );
  const currentDate = state.settings.currentDate;
  const tasksByDate = new Map<string, StudyTask[]>();

  for (const d of studyDates) {
    tasksByDate.set(d, []);
  }
  for (const task of state.tasks) {
    if (!tasksByDate.has(task.scheduledDate)) {
      tasksByDate.set(task.scheduledDate, []);
    }
    tasksByDate.get(task.scheduledDate)!.push(task);
  }

  const sortedDates = Array.from(tasksByDate.keys()).sort();

  return sortedDates.map((date, idx) => {
    const tasks = sortTasksChronologically(tasksByDate.get(date) ?? []);
    const totalMinutes = tasks.reduce((sum, t) => sum + t.estMinutes, 0);
    const completedMinutes = tasks.reduce(
      (sum, t) =>
        sum + (t.status === 'completed' ? t.estMinutes : t.completedMinutes),
      0,
    );
    const hasDelayed = tasks.some(
      (t) =>
        t.status === 'delayed' ||
        (t.status !== 'completed' && date < currentDate),
    );
    const dayIdx = tasks[0]?.dayIndex ?? idx + 1;

    return {
      dayIndex: dayIdx,
      date,
      dayNameAr: getArabicDayName(date),
      tasks,
      totalMinutes,
      completedMinutes,
      isToday: date === currentDate,
      isPast: date < currentDate,
      hasDelayed,
    };
  });
}

export function getScheduleMetrics(state: AppState): ScheduleMetrics {
  const currentDate = state.settings.currentDate;
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter(
    (t) => t.status === 'completed',
  ).length;
  const inProgressTasks = state.tasks.filter(
    (t) => t.status === 'in_progress',
  ).length;
  const delayedTasks = state.tasks.filter(
    (t) => t.status === 'delayed',
  ).length;
  const overdueTasks = state.tasks.filter(
    (t) => t.status !== 'completed' && t.scheduledDate < currentDate,
  ).length;

  const totalMinutes = state.tasks.reduce((sum, t) => sum + t.estMinutes, 0);
  const completedMinutes = state.tasks.reduce(
    (sum, t) =>
      sum + (t.status === 'completed' ? t.estMinutes : t.completedMinutes),
    0,
  );

  const completionPct =
    totalMinutes > 0
      ? Math.round((completedMinutes / totalMinutes) * 100)
      : totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

  const daysRemaining = Math.max(
    0,
    diffDays(currentDate, state.settings.targetDate),
  );

  const quizEntries = Object.values(state.quizProgress);
  const completedQuizzes = quizEntries.filter((q) => q.completed);
  const scoredQuizzes = quizEntries.filter((q) => q.attemptsCount > 0);
  const averageQuizScorePct =
    scoredQuizzes.length > 0
      ? Math.round(
          scoredQuizzes.reduce((sum, q) => sum + q.bestScorePct, 0) /
            scoredQuizzes.length,
        )
      : 0;

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    delayedTasks,
    overdueTasks,
    totalMinutes,
    completedMinutes,
    completionPct,
    daysRemaining,
    daysUntilInterview: daysRemaining,
    averageQuizScorePct,
    completedQuizzesCount: completedQuizzes.length,
    totalQuizzesCount: QUIZZES.length,
    dailyCapacityMinutes: getDailyCapacityMinutes(state.settings.dailyHours),
    maxDailyCapacityMinutes: getMaxDailyCapacityMinutes(
      state.settings.dailyHours,
    ),
    xpPoints: state.xpPoints ?? 0,
    completedLessonsCount: state.completedLessonIds?.length ?? 0,
    masteredVocabCount: state.masteredVocabIds?.length ?? 0,
  };
}

// ===========================================================================
// Interactive Lesson, Vocab, Pronunciation & Audio Mutations
// ===========================================================================

export function toggleLessonCompleted(
  state: AppState,
  lessonId: string,
  forcedCompleted?: boolean,
): AppState {
  const existing = new Set(state.completedLessonIds ?? []);
  const wasCompleted = existing.has(lessonId);
  const shouldComplete =
    forcedCompleted !== undefined ? forcedCompleted : !wasCompleted;

  if (shouldComplete) {
    existing.add(lessonId);
  } else {
    existing.delete(lessonId);
  }

  return {
    ...state,
    completedLessonIds: Array.from(existing),
    xpPoints:
      (state.xpPoints ?? 0) + (!wasCompleted && shouldComplete ? 35 : 0),
    updatedAt: new Date().toISOString(),
  };
}

export function toggleVocabMastered(
  state: AppState,
  vocabId: string,
  forcedMastered?: boolean,
): AppState {
  const existing = new Set(state.masteredVocabIds ?? []);
  const wasMastered = existing.has(vocabId);
  const shouldMaster =
    forcedMastered !== undefined ? forcedMastered : !wasMastered;

  if (shouldMaster) {
    existing.add(vocabId);
  } else {
    existing.delete(vocabId);
  }

  return {
    ...state,
    masteredVocabIds: Array.from(existing),
    xpPoints:
      (state.xpPoints ?? 0) + (!wasMastered && shouldMaster ? 10 : 0),
    updatedAt: new Date().toISOString(),
  };
}

export function recordPronunciationScore(
  state: AppState,
  drillId: string,
  scorePct: number,
): AppState {
  const clamped = Math.max(0, Math.min(100, Math.round(scorePct)));
  const prevScores = state.pronunciationScores ?? {};
  const prevBest = prevScores[drillId] ?? 0;
  const earnedXp = prevBest < 75 && clamped >= 75 ? 15 : 5;

  return {
    ...state,
    pronunciationScores: {
      ...prevScores,
      [drillId]: Math.max(prevBest, clamped),
    },
    xpPoints: (state.xpPoints ?? 0) + earnedXp,
    updatedAt: new Date().toISOString(),
  };
}

export function updateAudioSettings(
  state: AppState,
  patch: Partial<AudioSettings>,
): AppState {
  const nextSettings = normalizeUserSettings({
    ...state.settings,
    audio: {
      accent: state.settings.audio?.accent ?? 'en-US',
      rate: state.settings.audio?.rate ?? 0.95,
      soundEffects: state.settings.audio?.soundEffects ?? true,
      voicePreference: state.settings.audio?.voicePreference ?? 'female',
      preferredVoiceName: state.settings.audio?.preferredVoiceName,
      preferredNeuralVoiceId: state.settings.audio?.preferredNeuralVoiceId,
      ...patch,
    },
  });

  return {
    ...state,
    settings: nextSettings,
    updatedAt: new Date().toISOString(),
  };
}

// ===========================================================================
// V4 Sequential Step-Locking, AI Lesson Verification & CEFR Progress Report
// ===========================================================================

const CEFR_LEVEL_ORDER: CefrLevel[] = ['A0', 'A1', 'A2', 'B1'];

const CEFR_LEVEL_LABELS: Record<CefrLevel, string> = {
  A0: 'A0 · التأسيس من الصفر',
  A1: 'A1 · المبتدئ الأساسي',
  A2: 'A2 · التواصل اليومي',
  B1: 'B1 · الطلاقة المتوسطة',
  B2: 'B2 · محادثات الأجانب والعمل المتقدم',
  C1: 'C1 · الإتقان والطلاقة الكاملة',
};

export function isLessonUnlocked(
  state: AppState,
  orderIndex: number,
): boolean {
  if (orderIndex <= 1) return true;
  if (state.strictStepLock === false) return true;

  const prevLesson = INTERACTIVE_LESSONS.find(
    (lesson) => lesson.orderIndex === orderIndex - 1,
  );
  if (!prevLesson) return false;

  const isCompleted = (state.completedLessonIds ?? []).includes(prevLesson.id);
  const isAiPassed = Boolean(state.aiVerifiedLessons?.[prevLesson.id]?.passed);
  return isCompleted && isAiPassed;
}

export function recordAiLessonVerification(
  state: AppState,
  verification: AiLessonVerification,
): AppState {
  const canonicalId = getLessonById(verification.lessonId)?.id ?? verification.lessonId;
  const prevMap = state.aiVerifiedLessons ?? {};
  const prevRecord = prevMap[canonicalId];
  const wasAlreadyPassed = Boolean(prevRecord?.passed);
  const passedNow = Boolean(verification.passed);
  const clampedScore = Math.max(0, Math.min(100, Math.round(verification.scorePct)));

  const nextVerification: AiLessonVerification = {
    ...verification,
    lessonId: canonicalId,
    passed: wasAlreadyPassed || passedNow,
    scorePct: wasAlreadyPassed
      ? Math.max(prevRecord?.scorePct ?? 0, clampedScore)
      : clampedScore,
  };

  const completedSet = new Set(state.completedLessonIds ?? []);
  if (passedNow) {
    completedSet.add(canonicalId);
  }

  const awardedXp = passedNow && !wasAlreadyPassed ? 50 : 0;

  return {
    ...state,
    aiVerifiedLessons: {
      ...prevMap,
      [canonicalId]: nextVerification,
    },
    completedLessonIds: Array.from(completedSet),
    xpPoints: (state.xpPoints ?? 0) + awardedXp,
    updatedAt: new Date().toISOString(),
  };
}

export function toggleStrictStepLock(
  state: AppState,
  enabled?: boolean,
): AppState {
  const current = state.strictStepLock ?? true;
  const next = enabled !== undefined ? enabled : !current;
  return {
    ...state,
    strictStepLock: next,
    updatedAt: new Date().toISOString(),
  };
}

export function getLearnerProgressReport(
  state: AppState,
): LearnerProgressReport {
  const orderedLessons = [...INTERACTIVE_LESSONS].sort(
    (a, b) => a.orderIndex - b.orderIndex,
  );
  const completedSet = new Set(state.completedLessonIds ?? []);
  const verifiedMap = state.aiVerifiedLessons ?? {};

  const isLessonDone = (lessonId: string) =>
    completedSet.has(lessonId) || Boolean(verifiedMap[lessonId]?.passed);

  const completedStepsCount = orderedLessons.filter((l) =>
    isLessonDone(l.id),
  ).length;
  const verifiedStepsCount = orderedLessons.filter((l) =>
    Boolean(verifiedMap[l.id]?.passed),
  ).length;

  const strictStateForFrontier: AppState =
    state.strictStepLock === false ? { ...state, strictStepLock: true } : state;
  let unlockedStepNumber = 1;
  for (const lesson of orderedLessons) {
    if (isLessonUnlocked(strictStateForFrontier, lesson.orderIndex)) {
      unlockedStepNumber = lesson.orderIndex;
    }
  }

  const cefrBreakdown: CefrLevelStat[] = CEFR_LEVEL_ORDER.map((level) => {
    const group = orderedLessons.filter((l) => l.cefrLevel === level);
    const completedLessons = group.filter((l) => isLessonDone(l.id)).length;
    const verifiedLessons = group.filter((l) =>
      Boolean(verifiedMap[l.id]?.passed),
    ).length;
    const scores = group
      .map((l) => verifiedMap[l.id]?.scorePct)
      .filter((s): s is number => typeof s === 'number' && Number.isFinite(s));
    const averageAiScorePct =
      scores.length > 0
        ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
        : 0;

    return {
      level,
      labelAr: CEFR_LEVEL_LABELS[level],
      totalLessons: group.length,
      completedLessons,
      verifiedLessons,
      completionPct:
        group.length > 0
          ? Math.round((completedLessons / group.length) * 100)
          : 0,
      averageAiScorePct,
    };
  });

  const byLevel = new Map(cefrBreakdown.map((stat) => [stat.level, stat]));
  const a0Stat = byLevel.get('A0');
  const a1Stat = byLevel.get('A1');
  const a2Stat = byLevel.get('A2');

  const currentCefrLevel: CefrLevel =
    !a0Stat || a0Stat.completedLessons < a0Stat.totalLessons
      ? 'A0'
      : !a1Stat || a1Stat.completedLessons < a1Stat.totalLessons
        ? 'A1'
        : !a2Stat || a2Stat.completedLessons < a2Stat.totalLessons
          ? 'A2'
          : 'B1';

  const scoredQuizzes = Object.values(state.quizProgress).filter(
    (q) => q.attemptsCount > 0,
  );
  const averageQuizScorePct =
    scoredQuizzes.length > 0
      ? Math.round(
          scoredQuizzes.reduce((sum, q) => sum + q.bestScorePct, 0) /
            scoredQuizzes.length,
        )
      : 0;

  const aiEntries = Object.values(verifiedMap);
  const averageAiVerificationScorePct =
    aiEntries.length > 0
      ? Math.round(
          aiEntries.reduce((sum, v) => sum + v.scorePct, 0) / aiEntries.length,
        )
      : 0;

  const pronunScores = Object.values(state.pronunciationScores ?? {}).filter(
    (s) => typeof s === 'number' && Number.isFinite(s),
  );
  const averagePronunciationScorePct =
    pronunScores.length > 0
      ? Math.round(
          pronunScores.reduce((sum, s) => sum + s, 0) / pronunScores.length,
        )
      : 0;

  const lessonProgressPct =
    orderedLessons.length > 0
      ? Math.round((completedStepsCount / orderedLessons.length) * 100)
      : 0;

  let weightedSum = 0;
  let totalWeight = 0;
  if (scoredQuizzes.length > 0) {
    weightedSum += averageQuizScorePct * 0.3;
    totalWeight += 0.3;
  }
  if (aiEntries.length > 0) {
    weightedSum += averageAiVerificationScorePct * 0.35;
    totalWeight += 0.35;
  }
  if (pronunScores.length > 0) {
    weightedSum += averagePronunciationScorePct * 0.15;
    totalWeight += 0.15;
  }
  if (completedStepsCount > 0 || totalWeight > 0) {
    weightedSum += lessonProgressPct * 0.2;
    totalWeight += 0.2;
  }

  const overallSuccessRatePct =
    totalWeight > 0
      ? Math.max(0, Math.min(100, Math.round(weightedSum / totalWeight)))
      : 0;

  return {
    overallSuccessRatePct,
    currentCefrLevel,
    currentCefrLabelAr: CEFR_LEVEL_LABELS[currentCefrLevel],
    cefrBreakdown,
    unlockedStepNumber,
    totalStepsCount: orderedLessons.length,
    completedStepsCount,
    verifiedStepsCount,
    averageQuizScorePct,
    averageAiVerificationScorePct,
    averagePronunciationScorePct,
    xpPoints: state.xpPoints ?? 0,
  };
}

export function sanitizeLessonDrafts(
  raw: unknown,
): Record<string, LessonDraftProgress> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const result: Record<string, LessonDraftProgress> = {};
  for (const [lessonId, val] of Object.entries(
    raw as Record<string, unknown>,
  )) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    const rawStep = rec.lastStep;
    const lastStep: 1 | 2 | 3 | 4 =
      rawStep === 2 || rawStep === 3 || rawStep === 4 ? rawStep : 1;
    result[lessonId] = {
      heardVocabIds: Array.isArray(rec.heardVocabIds)
        ? Array.from(
            new Set(
              rec.heardVocabIds.filter((v): v is string => typeof v === 'string'),
            ),
          )
        : [],
      tapSolved: Boolean(rec.tapSolved),
      audioMatchSolved: Boolean(rec.audioMatchSolved),
      videoTakeawaysConfirmed: Boolean(rec.videoTakeawaysConfirmed),
      practicedPhraseIndices: Array.isArray(rec.practicedPhraseIndices)
        ? Array.from(
            new Set(
              rec.practicedPhraseIndices.filter(
                (v): v is number =>
                  typeof v === 'number' && Number.isInteger(v) && v >= 0,
              ),
            ),
          )
        : [],
      dictationInput:
        typeof rec.dictationInput === 'string' ? rec.dictationInput : '',
      dictationSolved: Boolean(rec.dictationSolved),
      aiAnswerInput:
        typeof rec.aiAnswerInput === 'string' ? rec.aiAnswerInput : '',
      lastStep,
      updatedAt:
        typeof rec.updatedAt === 'string'
          ? rec.updatedAt
          : new Date().toISOString(),
    };
  }
  return result;
}

export function saveLessonDraft(
  state: AppState,
  lessonId: string,
  draftPatch: Partial<LessonDraftProgress>,
): AppState {
  const canonicalId = getLessonById(lessonId)?.id ?? lessonId;
  const prevMap = state.lessonDrafts ?? {};
  const existing = prevMap[canonicalId] ?? {
    heardVocabIds: [],
    tapSolved: false,
    audioMatchSolved: false,
    videoTakeawaysConfirmed: false,
    practicedPhraseIndices: [],
    dictationInput: '',
    dictationSolved: false,
    aiAnswerInput: '',
    lastStep: 1 as const,
    updatedAt: new Date().toISOString(),
  };

  const nextDraft: LessonDraftProgress = {
    ...existing,
    ...draftPatch,
    heardVocabIds: Array.from(
      new Set(draftPatch.heardVocabIds ?? existing.heardVocabIds),
    ),
    practicedPhraseIndices: Array.from(
      new Set(
        draftPatch.practicedPhraseIndices ?? existing.practicedPhraseIndices,
      ),
    ),
    updatedAt: new Date().toISOString(),
  };

  return {
    ...state,
    lessonDrafts: {
      ...prevMap,
      [canonicalId]: nextDraft,
    },
    updatedAt: nextDraft.updatedAt,
  };
}

// ===========================================================================
// V5 Adaptive Dynamic Schedule Engine & Weak-Spot Diagnostics
// ===========================================================================

const PHONETIC_LESSON_MAP: Record<string, string> = {
  'ph-p-b': 'lesson-1-alphabet-greetings',
  'ph-th-soft': 'lesson-2-numbers-polite',
  'ph-th-voiced': 'lesson-3-pronouns-to-be',
  'ph-short-long-i': 'lesson-7-listening-family-city',
  'ph-work-walk': 'lesson-6-prepositions-rescue',
  'ph-linking': 'lesson-7-listening-family-city',
  'ph-silent-letters': 'lesson-4-articles-objects',
  'ph-ed-endings': 'lesson-8-past-simple',
};

interface RemedialCandidate {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  estMinutes: number;
  priority: TaskPriority;
  slot: TimeSlot;
  quizId?: string;
  resourceId?: string;
}

function slugifyAdaptiveId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'drill';
}

function addUnique(list: string[], value: string | undefined): void {
  if (!value) return;
  if (!list.includes(value)) {
    list.push(value);
  }
}

function resolveLessonForQuiz(quiz?: Quiz): string | undefined {
  if (!quiz) return undefined;
  const direct = INTERACTIVE_LESSONS.find((l) => l.linkedQuizId === quiz.id);
  if (direct) return direct.id;
  if (quiz.relatedResourceIds && quiz.relatedResourceIds.length > 0) {
    const byRes = INTERACTIVE_LESSONS.find(
      (l) => l.linkedResourceId && quiz.relatedResourceIds!.includes(l.linkedResourceId),
    );
    if (byRes) return byRes.id;
  }
  if (typeof quiz.dayHint === 'number') {
    return getLessonForDay(quiz.dayHint).id;
  }
  return undefined;
}

function inspectAdaptiveSignals(state: AppState): {
  weakAreasAr: string[];
  focusLessonIds: string[];
  remedialCandidates: RemedialCandidate[];
  nowIso: string;
} {
  const nowIso = new Date().toISOString();
  const weakAreasAr: string[] = [];
  const focusLessonIds: string[] = [];
  const remedialCandidates: RemedialCandidate[] = [];
  const candidateIds = new Set<string>();

  const pushCandidate = (cand: RemedialCandidate) => {
    if (candidateIds.has(cand.id) || remedialCandidates.length >= 3) return;
    candidateIds.add(cand.id);
    remedialCandidates.push(cand);
  };

  // 1. Inspect pronunciationScores (< 75%)
  const weakPronunciations = Object.entries(state.pronunciationScores ?? {})
    .filter(
      ([, score]) =>
        typeof score === 'number' && Number.isFinite(score) && score < 75,
    )
    .sort(([, a], [, b]) => a - b);

  for (const [drillId, rawScore] of weakPronunciations) {
    const score = Math.round(rawScore);
    const phoneticDrill = PHONETIC_DRILLS.find((d) => d.id === drillId);
    const workTerm = WORK_TERM_ITEMS.find(
      (w) => drillId === w.id || drillId === `vocab-${w.id}`,
    );
    const phraseMatch = /^(.+?)-p-\d+$/.exec(drillId);
    const matchedLesson = phraseMatch
      ? getLessonById(phraseMatch[1])
      : getLessonById(drillId);

    if (phoneticDrill) {
      addUnique(
        weakAreasAr,
        `النطق والصوتيات (${phoneticDrill.contrastEn}): ${phoneticDrill.titleAr} — الدقة الحالية ${score}%`,
      );
      addUnique(focusLessonIds, PHONETIC_LESSON_MAP[phoneticDrill.id]);
      pushCandidate({
        id: `task-adaptive-pronun-${slugifyAdaptiveId(phoneticDrill.id)}`,
        titleAr: `مراجعة مركزة للنطق: ${phoneticDrill.titleAr}`,
        titleEn: `Pronunciation Focus: ${phoneticDrill.contrastEn}`,
        descriptionAr: `تدرب في مختبر الأصوات على (${phoneticDrill.contrastEn}) لرفع الدقة من ${score}% إلى ٨٠٪+. ${phoneticDrill.tipAr}`,
        estMinutes: 15,
        priority: 'high',
        slot: 'evening1',
        quizId: 'quiz-phonetics-mastery',
        resourceId: 'res-zamerican-phonetics',
      });
    } else if (
      workTerm ||
      drillId.startsWith('pct-') ||
      drillId.startsWith('wp-') ||
      drillId.startsWith('wt-')
    ) {
      const label = workTerm ? workTerm.termEn : drillId;
      addUnique(
        weakAreasAr,
        `نطق مصطلحات الشغل والنسب المئوية: ${label} — الدقة الحالية ${score}%`,
      );
      pushCandidate({
        id: `task-adaptive-work-pronun-${slugifyAdaptiveId(workTerm?.id ?? drillId)}`,
        titleAr: `تدريب نطق مصطلحات العمل: ${label}`,
        titleEn: `Work Terminology Speaking Drill: ${label}`,
        descriptionAr: workTerm
          ? `أعد نطق "${workTerm.termEn}" (${workTerm.meaningAr}) واستخدم المثال: "${workTerm.exampleEn}".`
          : `أعد التدرب على نطق مصطلحات العمل والنسب المئوية في مركز إنجليزية الشغل لرفع الدقة فوق ٧٥٪.`,
        estMinutes: 15,
        priority: 'high',
        slot: 'evening1',
        quizId: 'quiz-work-domains-terminology',
        resourceId: 'res-work-percentages-english',
      });
    } else if (matchedLesson) {
      addUnique(
        weakAreasAr,
        `نطق عبارات "${matchedLesson.titleAr}" — الدقة الحالية ${score}%`,
      );
      addUnique(focusLessonIds, matchedLesson.id);
      pushCandidate({
        id: `task-adaptive-pronun-${slugifyAdaptiveId(matchedLesson.id)}`,
        titleAr: `تدريب نطق جمل: ${matchedLesson.titleAr}`,
        titleEn: `Speaking Practice: ${matchedLesson.titleEn}`,
        descriptionAr: `أعد التحدث بجمل الدرس بصوت واضح لرفع الدقة من ${score}% إلى ٨٠٪+.`,
        estMinutes: 15,
        priority: 'high',
        slot: 'evening1',
        quizId: matchedLesson.linkedQuizId,
        resourceId: matchedLesson.linkedResourceId,
      });
    } else {
      addUnique(
        weakAreasAr,
        `تحسين نطق التمرين (${drillId}) — الدقة الحالية ${score}%`,
      );
      pushCandidate({
        id: `task-adaptive-pronun-${slugifyAdaptiveId(drillId)}`,
        titleAr: `مراجعة نطق مركزة (${drillId})`,
        titleEn: `Targeted Pronunciation Drill (${drillId})`,
        descriptionAr: `تدرب في مختبر الأصوات على التمرين (${drillId}) لرفع النطق فوق ٧٥٪.`,
        estMinutes: 15,
        priority: 'high',
        slot: 'evening1',
        quizId: 'quiz-phonetics-mastery',
        resourceId: 'res-zamerican-phonetics',
      });
    }
  }

  // 2. Inspect quizProgress (wrongQuestionIds or bestScorePct < 75%)
  const weakQuizzes = Object.entries(state.quizProgress ?? {})
    .filter(([, qp]) => {
      const wrongCount = qp.wrongQuestionIds?.length ?? 0;
      const hasActivity = qp.attemptsCount > 0 || wrongCount > 0;
      if (!hasActivity) return false;
      return qp.bestScorePct < 75 || qp.lastScorePct < 75 || wrongCount > 0;
    })
    .sort(([, a], [, b]) => a.bestScorePct - b.bestScorePct);

  for (const [quizId, qp] of weakQuizzes) {
    const quiz = QUIZZES.find((q) => q.id === quizId);
    const wrongCount = qp.wrongQuestionIds?.length ?? 0;
    const isWorkQuiz = quizId.includes('work');
    const matchedLessonId = resolveLessonForQuiz(quiz);
    addUnique(focusLessonIds, matchedLessonId);

    const wrongPromptsAr = (quiz?.questions ?? [])
      .filter((q) => qp.wrongQuestionIds.includes(q.id))
      .map((q) => q.skillTag || q.promptAr)
      .slice(0, 2);

    const label = quiz?.moduleTagAr ?? quiz?.titleAr ?? quizId;
    addUnique(
      weakAreasAr,
      `مراجعة ${label} (${qp.bestScorePct}%${wrongCount > 0 ? ` · ${wrongCount} أخطاء` : ''})`,
    );

    pushCandidate({
      id: `task-adaptive-quiz-${slugifyAdaptiveId(quizId)}`,
      titleAr: isWorkQuiz
        ? `مراجعة مركزة: مصطلحات الشغل والنسب المئوية (${label})`
        : `تدريب علاجي لأخطاء: ${label}`,
      titleEn: quiz?.titleEn
        ? `Remedial Review: ${quiz.titleEn}`
        : `Remedial Quiz Review (${quizId})`,
      descriptionAr:
        wrongPromptsAr.length > 0
          ? `تركيز سريع على النقاط المخطئ فيها (${wrongPromptsAr.join('، ')}) ثم إعادة الاختبار لتحقيق ٨٠٪+.`
          : `أعد مراجعة الأسئلة التي لم تكتمل في "${quiz?.titleAr ?? quizId}" وحقق نتيجة أعلى من ٧٥٪.`,
      estMinutes: 15,
      priority: qp.bestScorePct < 60 ? 'critical' : 'high',
      slot: 'evening2',
      quizId,
      resourceId: quiz?.relatedResourceIds?.[0],
    });
  }

  // 3. Inspect aiVerifiedLessons (scorePct < 80% or !passed)
  const weakAiLessons = Object.entries(state.aiVerifiedLessons ?? {})
    .filter(([, ver]) => !ver.passed || ver.scorePct < 80)
    .sort(([, a], [, b]) => {
      if (a.passed !== b.passed) return a.passed ? 1 : -1;
      return a.scorePct - b.scorePct;
    });

  for (const [rawLessonId, ver] of weakAiLessons) {
    const lesson = getLessonById(rawLessonId);
    const canonicalId = lesson?.id ?? rawLessonId;
    addUnique(focusLessonIds, canonicalId);
    addUnique(
      weakAreasAr,
      `إعادة تثبيت "${lesson?.titleAr ?? canonicalId}" (${ver.scorePct}%${!ver.passed ? ' · لم يجتز التحقق' : ''})`,
    );

    pushCandidate({
      id: `task-adaptive-lesson-${slugifyAdaptiveId(canonicalId)}`,
      titleAr: `تثبيت القاعدة والتقييم الذكي: ${lesson?.titleAr ?? canonicalId}`,
      titleEn: lesson ? `Reinforce: ${lesson.titleEn}` : `Reinforce ${canonicalId}`,
      descriptionAr: lesson
        ? `راجع قاعدة "${lesson.ruleTitleAr}" وجرب صياغة الجملة الصحيحة (${lesson.correctFormEn}) أمام المعلم الذكي.`
        : `راجع الدرس (${canonicalId}) وأعد التحقق مع المعلم الذكي لتحقيق ٨٠٪+.`,
      estMinutes: 15,
      priority: !ver.passed ? 'critical' : 'high',
      slot: 'morning1',
      quizId: lesson?.linkedQuizId,
      resourceId: lesson?.linkedResourceId,
    });
  }

  // 4. Inspect overdue incomplete tasks
  const currentDate = state.settings.currentDate;
  const overdueTasks = state.tasks.filter(
    (t) => t.status !== 'completed' && t.scheduledDate < currentDate,
  );
  if (overdueTasks.length > 0) {
    addUnique(
      weakAreasAr,
      `تراكم ${overdueTasks.length} مهام متأخرة قبل ${formatArabicDate(currentDate)} — تحتاج لجلسة استدراك مركزة`,
    );
    for (const overdue of overdueTasks.slice(0, 2)) {
      const linkedLesson = INTERACTIVE_LESSONS.find(
        (l) =>
          (overdue.quizId && l.linkedQuizId === overdue.quizId) ||
          (overdue.resourceId && l.linkedResourceId === overdue.resourceId),
      );
      addUnique(
        focusLessonIds,
        linkedLesson?.id ?? getLessonForDay(overdue.dayIndex).id,
      );
    }

    pushCandidate({
      id: 'task-adaptive-overdue-catchup',
      titleAr: `جلسة استدراك ذكية للمهام المتأخرة (${overdueTasks.length} مهام)`,
      titleEn: 'Smart Catch-Up Session for Overdue Tasks',
      descriptionAr: `خصّص ١٥ دقيقة لإنجاز أهم مهمة متأخرة أو إعادة توزيع جدولك بلطف حسب طاقتك اليومية.`,
      estMinutes: 15,
      priority: 'high',
      slot: 'morning2',
      quizId: overdueTasks[0]?.quizId,
      resourceId: overdueTasks[0]?.resourceId,
    });
  }

  // Ensure at least one focus lesson ID if weak spots were detected
  if (weakAreasAr.length > 0 && focusLessonIds.length === 0) {
    const progress = getLearnerProgressReport(state);
    const frontierLesson = INTERACTIVE_LESSONS.find(
      (l) => l.orderIndex === progress.unlockedStepNumber,
    );
    addUnique(focusLessonIds, frontierLesson?.id ?? INTERACTIVE_LESSONS[0]?.id);
  }

  return { weakAreasAr, focusLessonIds, remedialCandidates, nowIso };
}

/**
 * Sanitizes a persisted AdaptivePlanAnalysis object safely during storage/cloud hydration.
 */
export function sanitizeAdaptivePlanAnalysis(
  raw: unknown,
): AdaptivePlanAnalysis | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }
  const rec = raw as Record<string, unknown>;
  if (typeof rec.summaryAr !== 'string') return undefined;
  return {
    adaptedAt:
      typeof rec.adaptedAt === 'string'
        ? rec.adaptedAt
        : new Date().toISOString(),
    weakAreasAr: Array.isArray(rec.weakAreasAr)
      ? rec.weakAreasAr.filter((item): item is string => typeof item === 'string')
      : [],
    focusLessonIds: Array.isArray(rec.focusLessonIds)
      ? rec.focusLessonIds.filter((item): item is string => typeof item === 'string')
      : [],
    remedialTasksAdded:
      typeof rec.remedialTasksAdded === 'number' && Number.isFinite(rec.remedialTasksAdded)
        ? Math.max(0, Math.round(rec.remedialTasksAdded))
        : 0,
    summaryAr: rec.summaryAr,
  };
}

/**
 * Inspects pronunciation scores, quiz misses, AI verification grades, and overdue
 * tasks to produce an adaptive diagnosis without mutating state.
 */
export function analyzeWeakSpots(state: AppState): AdaptivePlanAnalysis {
  const { weakAreasAr, focusLessonIds, remedialCandidates, nowIso } =
    inspectAdaptiveSignals(state);

  const summaryAr =
    weakAreasAr.length === 0
      ? 'أداؤك متوازن وممتاز حالياً! لا توجد نقاط ضعف عاجلة، واصل التقدم في خطوتك الحالية بثبات.'
      : `تم رصد ${weakAreasAr.length} نقاط تحتاج إلى تعزيز (${weakAreasAr.slice(0, 2).join(' · ')})، مع ترشيح ${remedialCandidates.length} مهام علاجية مركزة.`;

  return {
    adaptedAt: nowIso,
    weakAreasAr,
    focusLessonIds,
    remedialTasksAdded: remedialCandidates.length,
    summaryAr,
  };
}

/**
 * Dynamically injects or refreshes targeted remedial focus tasks (`task-adaptive-*`)
 * onto the active study day (or earliest remaining study day with spare capacity),
 * without overflowing daily capacity or erasing completed items.
 */
export function adaptScheduleToProgress(state: AppState): {
  state: AppState;
  analysis: AdaptivePlanAnalysis;
} {
  const settings = normalizeUserSettings(state.settings);
  const { weakAreasAr, focusLessonIds, remedialCandidates, nowIso } =
    inspectAdaptiveSignals({ ...state, settings });

  const studyDates = getStudyDates(settings.startDate, settings.targetDate);
  const maxDayMinutes = getMaxDailyCapacityMinutes(settings.dailyHours);
  const slotCaps = getSlotCapacities(settings.dailyHours, settings.slotWeights);

  // Preserve ALL non-adaptive tasks + ALL completed adaptive tasks; replace stale incomplete adaptive tasks
  const keptTasks = state.tasks.filter(
    (t) => !t.id.startsWith('task-adaptive-') || t.status === 'completed',
  );
  const keptIds = new Set(keptTasks.map((t) => t.id));

  const dayUsed = new Map<string, number>();
  const daySlotUsed = new Map<string, Record<TimeSlot, number>>();
  for (const d of studyDates) {
    dayUsed.set(d, 0);
    daySlotUsed.set(d, {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    });
  }
  for (const task of keptTasks) {
    const usedMinutes =
      task.status === 'completed' ? task.estMinutes : getRemainingTaskMinutes(task);
    dayUsed.set(
      task.scheduledDate,
      (dayUsed.get(task.scheduledDate) ?? 0) + usedMinutes,
    );
    const slotMap = daySlotUsed.get(task.scheduledDate);
    if (slotMap) {
      slotMap[task.slot] += usedMinutes;
    }
  }

  const activeDate =
    studyDates.find((d) => d >= settings.currentDate) ??
    studyDates[studyDates.length - 1];
  const activeStartIdx = Math.max(0, studyDates.indexOf(activeDate));
  const candidateDates = studyDates.slice(activeStartIdx);

  const injectedTasks: StudyTask[] = [];
  for (const cand of remedialCandidates) {
    // Do not duplicate an already-completed remedial task with the exact same ID
    if (keptIds.has(cand.id)) {
      continue;
    }

    let chosenDate: string | undefined;
    let chosenMinutes = cand.estMinutes;

    for (const d of candidateDates) {
      if ((dayUsed.get(d) ?? 0) + cand.estMinutes <= maxDayMinutes) {
        chosenDate = d;
        break;
      }
    }

    if (!chosenDate) {
      for (const d of candidateDates) {
        if ((dayUsed.get(d) ?? 0) + 10 <= maxDayMinutes) {
          chosenDate = d;
          chosenMinutes = 10;
          break;
        }
      }
    }

    if (!chosenDate) {
      continue;
    }

    const dayIndex = Math.max(1, studyDates.indexOf(chosenDate) + 1);
    const slotMap = daySlotUsed.get(chosenDate) ?? {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    };
    const chosenSlot = chooseBestSlotForDay(
      cand.slot,
      chosenMinutes,
      slotMap,
      slotCaps,
      'practice',
    );

    dayUsed.set(chosenDate, (dayUsed.get(chosenDate) ?? 0) + chosenMinutes);
    slotMap[chosenSlot] += chosenMinutes;

    injectedTasks.push({
      id: cand.id,
      dayIndex,
      scheduledDate: chosenDate,
      slot: chosenSlot,
      titleAr: cand.titleAr,
      titleEn: cand.titleEn,
      descriptionAr: cand.descriptionAr,
      priority: cand.priority,
      estMinutes: chosenMinutes,
      kind: 'practice',
      resourceId: cand.resourceId,
      quizId: cand.quizId,
      status: 'pending',
      completedEpisodes: [],
      completedMinutes: 0,
      notesAr: 'مهمة علاجية مضافة تلقائياً بناءً على أدائك.',
    });
  }

  const nextTasks = sortTasksChronologically([...keptTasks, ...injectedTasks]);

  const summaryAr =
    weakAreasAr.length === 0
      ? 'خطتك متوازنة ولا توجد فجوات حرجة حالياً — تم الإبقاء على تقدمك دون تغيير.'
      : injectedTasks.length > 0
        ? `تم تحديث خطتك ديناميكياً: رُصدت ${weakAreasAr.length} نقاط ضعف وأُضيفت ${injectedTasks.length} مهام علاجية مركزة ضمن طاقتك اليومية.`
        : `تم رصد ${weakAreasAr.length} نقاط تحتاج للمراجعة؛ جميع الأيام الحالية ممتلئة بالحد الأقصى لذا ركّز على الدروس المقترحة أولاً.`;

  const analysis: AdaptivePlanAnalysis = {
    adaptedAt: nowIso,
    weakAreasAr,
    focusLessonIds,
    remedialTasksAdded: injectedTasks.length,
    summaryAr,
  };

  const adaptiveNotesAr =
    weakAreasAr.length > 0
      ? [
          ...weakAreasAr.slice(0, 4),
          ...(injectedTasks.length > 0
            ? [
                `تمت جدولة ${injectedTasks.length} مهام علاجية جديدة في جدولك دون تجاوز الحد اليومي.`,
              ]
            : []),
        ]
      : [];

  const nextSettings: UserSettings = {
    ...settings,
    adaptiveNotesAr,
  };

  const nextState: AppState = {
    ...state,
    version: Math.max(state.version || 6, 6),
    settings: nextSettings,
    masteryMode: nextSettings.masteryMode ?? true,
    tasks: nextTasks,
    lastAdaptiveUpdate: analysis,
    adaptiveNotesAr,
    updatedAt: nowIso,
  };

  return { state: nextState, analysis };
}

// ===========================================================================
// V6 AI Thinking Brain Schedule Modifier
// ===========================================================================

const WORK_DOMAIN_RESOURCE_MAP: Record<
  NonNullable<AiBrainTaskSpec['workDomain']>,
  { resourceId?: string; quizId?: string }
> = {
  general: {},
  trading: {
    resourceId: 'res-work-trading-english',
    quizId: 'quiz-work-domains-terminology',
  },
  ai: {
    resourceId: 'res-work-ai-tech-english',
    quizId: 'quiz-work-domains-terminology',
  },
  programming: {
    resourceId: 'res-work-dev-networking-english',
    quizId: 'quiz-work-domains-terminology',
  },
  networking: {
    resourceId: 'res-work-networking-terms',
    quizId: 'quiz-work-domains-terminology',
  },
};

function sanitizeAiBrainTaskSpec(raw: unknown): AiBrainTaskSpec | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  if (typeof rec.titleAr !== 'string' || !rec.titleAr.trim()) return null;
  const rawSlot = rec.slot;
  const slot: TimeSlot =
    rawSlot === 'morning1' ||
    rawSlot === 'morning2' ||
    rawSlot === 'evening1' ||
    rawSlot === 'evening2'
      ? rawSlot
      : 'evening1';
  const rawPriority = rec.priority;
  const priority: TaskPriority =
    rawPriority === 'critical' || rawPriority === 'high' || rawPriority === 'normal'
      ? rawPriority
      : 'high';
  const rawDomain = rec.workDomain;
  const workDomain: AiBrainTaskSpec['workDomain'] =
    rawDomain === 'trading' ||
    rawDomain === 'ai' ||
    rawDomain === 'programming' ||
    rawDomain === 'networking' ||
    rawDomain === 'general'
      ? rawDomain
      : 'general';
  const estMinutes =
    typeof rec.estMinutes === 'number' && Number.isFinite(rec.estMinutes)
      ? Math.max(5, Math.min(90, Math.round(rec.estMinutes)))
      : 15;

  return {
    titleAr: rec.titleAr.trim(),
    titleEn: typeof rec.titleEn === 'string' ? rec.titleEn.trim() : undefined,
    descriptionAr:
      typeof rec.descriptionAr === 'string' && rec.descriptionAr.trim()
        ? rec.descriptionAr.trim()
        : rec.titleAr.trim(),
    slot,
    estMinutes,
    priority,
    workDomain,
  };
}

/**
 * Sanitizes a persisted AiBrainPlanDecision object safely during hydration.
 */
export function sanitizeAiBrainPlanDecision(
  raw: unknown,
): AiBrainPlanDecision | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }
  const rec = raw as Record<string, unknown>;
  if (typeof rec.headlineAr !== 'string' || typeof rec.reasoningAr !== 'string') {
    return undefined;
  }
  const rawDiff = rec.difficultyAdjustment;
  const difficultyAdjustment: AiBrainPlanDecision['difficultyAdjustment'] =
    rawDiff === 'ease' || rawDiff === 'accelerate' ? rawDiff : 'steady';
  const newAdaptiveTasks = Array.isArray(rec.newAdaptiveTasks)
    ? rec.newAdaptiveTasks
        .map(sanitizeAiBrainTaskSpec)
        .filter((t): t is AiBrainTaskSpec => t !== null)
    : [];
  const postponeTaskIds = Array.isArray(rec.postponeTaskIds)
    ? rec.postponeTaskIds.filter((id): id is string => typeof id === 'string')
    : undefined;

  return {
    reasoningAr: rec.reasoningAr,
    headlineAr: rec.headlineAr,
    difficultyAdjustment,
    focusDomainAr:
      typeof rec.focusDomainAr === 'string' ? rec.focusDomainAr : 'خطة متوازنة',
    newAdaptiveTasks,
    ...(postponeTaskIds && postponeTaskIds.length > 0
      ? { postponeTaskIds }
      : {}),
    highlightTipAr:
      typeof rec.highlightTipAr === 'string' ? rec.highlightTipAr : '',
    providerId:
      typeof rec.providerId === 'string'
        ? (rec.providerId as AiBrainPlanDecision['providerId'])
        : undefined,
    model: typeof rec.model === 'string' ? rec.model : undefined,
    usedFallback:
      typeof rec.usedFallback === 'boolean' ? rec.usedFallback : undefined,
    createdAt:
      typeof rec.createdAt === 'string'
        ? rec.createdAt
        : new Date().toISOString(),
  };
}

/**
 * Applies an AI Thinking Brain decision (`AiBrainPlanDecision`) to Hossam's schedule:
 * preserves all completed tasks, replaces uncompleted `task-ai-*` tasks with newly planned
 * tasks within daily capacity, postpones requested incomplete tasks forward cleanly,
 * applies gentle pacing when requested, and logs the update in `rescheduleHistory`.
 */
export function applyAiBrainPlanChanges(
  state: AppState,
  decision: AiBrainPlanDecision,
): { state: AppState; analysis: AdaptivePlanAnalysis } {
  const nowIso = new Date().toISOString();
  const baseSettings = normalizeUserSettings(state.settings);
  const nextPacePreset =
    decision.difficultyAdjustment === 'ease'
      ? ('light' as const)
      : baseSettings.pacePreset;

  const settings = normalizeUserSettings({
    ...baseSettings,
    pacePreset: nextPacePreset,
  });

  const studyDates = getStudyDates(settings.startDate, settings.targetDate);
  const lastStudyDate = studyDates[studyDates.length - 1];
  const maxDayMinutes = getMaxDailyCapacityMinutes(settings.dailyHours);
  const slotCaps = getSlotCapacities(settings.dailyHours, settings.slotWeights);

  const activeDate =
    studyDates.find((d) => d >= settings.currentDate) ?? lastStudyDate;
  const activeStartIdx = Math.max(0, studyDates.indexOf(activeDate));
  const candidateDates = studyDates.slice(activeStartIdx);

  // Keep ALL completed tasks + ALL non-(uncompleted task-ai-*) tasks
  const preservedTasks = state.tasks.filter(
    (t) => !t.id.startsWith('task-ai-') || t.status === 'completed',
  );
  const postponeSet = new Set(decision.postponeTaskIds ?? []);

  const dayUsed = new Map<string, number>();
  const daySlotUsed = new Map<string, Record<TimeSlot, number>>();
  for (const d of studyDates) {
    dayUsed.set(d, 0);
    daySlotUsed.set(d, {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    });
  }

  const fixedOrUnpostponed: StudyTask[] = [];
  const toPostpone: StudyTask[] = [];

  for (const task of preservedTasks) {
    if (task.status !== 'completed' && postponeSet.has(task.id)) {
      toPostpone.push(task);
      continue;
    }
    fixedOrUnpostponed.push(task);
    const usedMin =
      task.status === 'completed'
        ? task.estMinutes
        : getRemainingTaskMinutes(task);
    dayUsed.set(
      task.scheduledDate,
      (dayUsed.get(task.scheduledDate) ?? 0) + usedMin,
    );
    const slotMap = daySlotUsed.get(task.scheduledDate);
    if (slotMap) {
      slotMap[task.slot] += usedMin;
    }
  }

  // Postpone requested incomplete tasks forward cleanly
  let postponedCount = 0;
  const postponedTasks: StudyTask[] = [];
  for (const task of toPostpone) {
    const taskMinutes = getRemainingTaskMinutes(task);
    const baseDate =
      task.scheduledDate >= activeDate ? task.scheduledDate : activeDate;
    const futureDates = studyDates.filter((d) => d > baseDate);

    let chosenDate: string | undefined;
    for (const d of futureDates) {
      if ((dayUsed.get(d) ?? 0) + taskMinutes <= maxDayMinutes) {
        chosenDate = d;
        break;
      }
    }
    if (!chosenDate && futureDates.length > 0) {
      chosenDate = futureDates.reduce((best, d) =>
        (dayUsed.get(d) ?? 0) < (dayUsed.get(best) ?? 0) ? d : best,
      );
    }
    const finalDate = chosenDate ?? lastStudyDate;
    const finalDayIndex = Math.max(1, studyDates.indexOf(finalDate) + 1);
    const slotMap = daySlotUsed.get(finalDate) ?? {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    };
    const finalSlot = chooseBestSlotForDay(
      task.slot,
      taskMinutes,
      slotMap,
      slotCaps,
      task.kind,
    );

    dayUsed.set(finalDate, (dayUsed.get(finalDate) ?? 0) + taskMinutes);
    slotMap[finalSlot] += taskMinutes;
    postponedCount += 1;

    postponedTasks.push({
      ...task,
      dayIndex: finalDayIndex,
      scheduledDate: finalDate,
      slot: finalSlot,
      status: task.status === 'in_progress' ? 'in_progress' : 'delayed',
      delayCount: (task.delayCount ?? 0) + 1,
      originalScheduledDate: task.originalScheduledDate ?? task.scheduledDate,
      notesAr: `تم تأجيل المهمة بلطف عبر العقل المفكر AI (${decision.headlineAr}).`,
    });
  }

  // Place new AI-planned tasks (`task-ai-*`) within daily capacity buffer
  const usedIds = new Set(
    [...fixedOrUnpostponed, ...postponedTasks].map((t) => t.id),
  );
  const injectedAiTasks: StudyTask[] = [];

  for (let i = 0; i < decision.newAdaptiveTasks.length; i += 1) {
    const rawSpec = decision.newAdaptiveTasks[i];
    const spec = sanitizeAiBrainTaskSpec(rawSpec);
    if (!spec) continue;

    let chosenDate: string | undefined;
    let chosenMinutes = spec.estMinutes;

    for (const d of candidateDates) {
      if ((dayUsed.get(d) ?? 0) + spec.estMinutes <= maxDayMinutes) {
        chosenDate = d;
        break;
      }
    }
    if (!chosenDate && spec.estMinutes > 10) {
      for (const d of candidateDates) {
        if ((dayUsed.get(d) ?? 0) + 10 <= maxDayMinutes) {
          chosenDate = d;
          chosenMinutes = 10;
          break;
        }
      }
    }
    if (!chosenDate) {
      continue;
    }

    const dayIndex = Math.max(1, studyDates.indexOf(chosenDate) + 1);
    const slotMap = daySlotUsed.get(chosenDate) ?? {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    };
    const chosenSlot = chooseBestSlotForDay(
      spec.slot,
      chosenMinutes,
      slotMap,
      slotCaps,
      'practice',
    );

    dayUsed.set(chosenDate, (dayUsed.get(chosenDate) ?? 0) + chosenMinutes);
    slotMap[chosenSlot] += chosenMinutes;

    const domainKey = spec.workDomain ?? 'general';
    const domainDefaults = WORK_DOMAIN_RESOURCE_MAP[domainKey];
    const baseId = `task-ai-${slugifyAdaptiveId(domainKey)}-${i + 1}`;
    let taskId = baseId;
    let suffix = 2;
    while (usedIds.has(taskId)) {
      taskId = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(taskId);

    injectedAiTasks.push({
      id: taskId,
      dayIndex,
      scheduledDate: chosenDate,
      slot: chosenSlot,
      titleAr: spec.titleAr,
      titleEn: spec.titleEn,
      descriptionAr: spec.descriptionAr,
      priority: spec.priority,
      estMinutes: chosenMinutes,
      kind: 'practice',
      resourceId: domainDefaults.resourceId,
      quizId: domainDefaults.quizId,
      status: 'pending',
      completedEpisodes: [],
      completedMinutes: 0,
      notesAr: `خطة العقل المفكر AI · ${decision.focusDomainAr}`,
    });
  }

  const nextTasks = sortTasksChronologically([
    ...fixedOrUnpostponed,
    ...postponedTasks,
    ...injectedAiTasks,
  ]);

  const weakSpots = analyzeWeakSpots(state);
  const weakAreasAr = Array.from(
    new Set([
      ...weakSpots.weakAreasAr,
      ...(decision.focusDomainAr
        ? [`تركيز العقل المفكر AI: ${decision.focusDomainAr}`]
        : []),
    ]),
  );

  const analysis: AdaptivePlanAnalysis = {
    adaptedAt: nowIso,
    weakAreasAr,
    focusLessonIds: weakSpots.focusLessonIds,
    remedialTasksAdded: injectedAiTasks.length,
    summaryAr: `${decision.headlineAr} — ${decision.reasoningAr}`,
  };

  const adaptiveNotesAr = Array.from(
    new Set(
      [
        decision.headlineAr,
        decision.highlightTipAr,
        ...weakSpots.weakAreasAr.slice(0, 3),
        ...(postponedCount > 0
          ? [`تم تأجيل ${postponedCount} مهام غير مكتملة بلطف للأيام التالية.`]
          : []),
        ...(injectedAiTasks.length > 0
          ? [`أضاف العقل المفكر AI ${injectedAiTasks.length} مهام مخصصة في جدولك.`]
          : []),
      ].filter((item) => typeof item === 'string' && item.trim().length > 0),
    ),
  );

  const nextDecision: AiBrainPlanDecision = {
    ...decision,
    createdAt: decision.createdAt || nowIso,
  };

  const logEntry: RescheduleLogEntry = {
    id: `ai-brain-${Date.now()}-${state.rescheduleHistory.length + 1}`,
    timestamp: nowIso,
    trigger: 'rebalance',
    summaryAr: `${decision.headlineAr}: ${decision.reasoningAr}`,
    detailsAr: [
      `مجال التركيز: ${decision.focusDomainAr}`,
      ...(decision.highlightTipAr ? [`نصيحة AI: ${decision.highlightTipAr}`] : []),
      ...(injectedAiTasks.length > 0
        ? [`تمت إضافة ${injectedAiTasks.length} مهام ذكية جديدة (task-ai-*).`]
        : []),
      ...(postponedCount > 0
        ? [`تم تأجيل ${postponedCount} مهام غير مكتملة بلطف.`]
        : []),
    ],
    shiftedTasksCount: postponedCount,
    trimmedTasksCount: 0,
    compressionMode: false,
    overCapacityWarning: false,
  };

  const nextSettings: UserSettings = {
    ...settings,
    adaptiveNotesAr,
  };

  const nextState: AppState = {
    ...state,
    version: Math.max(state.version || 6, 6),
    settings: nextSettings,
    masteryMode: nextSettings.masteryMode ?? true,
    tasks: nextTasks,
    lastAdaptiveUpdate: analysis,
    lastAiBrainDecision: nextDecision,
    adaptiveNotesAr,
    lastReschedule: logEntry,
    rescheduleHistory: [logEntry, ...state.rescheduleHistory].slice(0, 25),
    updatedAt: nowIso,
  };

  return { state: nextState, analysis };
}

export function classifyTaskSkillTrack(task: StudyTask): DailySkillTrack {
  const haystack = `${task.titleAr} ${task.titleEn ?? ''} ${task.descriptionAr} ${task.resourceId ?? ''}`.toLowerCase();

  if (
    haystack.includes('grammar') ||
    haystack.includes('قواعد') ||
    haystack.includes('preposition') ||
    haystack.includes('tenses') ||
    haystack.includes('حروف الجر')
  ) {
    return 'grammar';
  }
  if (
    haystack.includes('writing') ||
    haystack.includes('dictation') ||
    haystack.includes('typing') ||
    haystack.includes('إملاء') ||
    haystack.includes('كتابة') ||
    haystack.includes('كيبورد')
  ) {
    return 'writing';
  }
  if (
    haystack.includes('vocab') ||
    haystack.includes('percentage') ||
    haystack.includes('نسب') ||
    haystack.includes('تعبير') ||
    haystack.includes('مصطلحات') ||
    haystack.includes('xauusd') ||
    haystack.includes('trading') ||
    haystack.includes('ai') ||
    haystack.includes('networking')
  ) {
    return 'expression';
  }
  if (
    task.kind === 'practice' ||
    haystack.includes('speak') ||
    haystack.includes('listen') ||
    haystack.includes('phonetics') ||
    haystack.includes('shadow') ||
    haystack.includes('نطق') ||
    haystack.includes('استماع') ||
    haystack.includes('محادثة') ||
    haystack.includes('أصوات')
  ) {
    return 'conversation';
  }
  if (task.kind === 'quiz') {
    return 'grammar';
  }
  return 'expression';
}

export function recordTypingResult(
  state: AppState,
  lessonId: string,
  wpm: number,
  accuracyPct: number,
): AppState {
  const cleanWpm = Math.max(0, Math.round(wpm));
  const cleanAcc = Math.max(0, Math.min(100, Math.round(accuracyPct)));
  const passed = cleanAcc >= 85 && cleanWpm >= 10;

  const prevMap = state.typingProgress ?? {};
  const prev = prevMap[lessonId];
  const nextEntry: TypingLessonResult = {
    lessonId,
    bestWpm: Math.max(prev?.bestWpm ?? 0, cleanWpm),
    bestAccuracyPct: Math.max(prev?.bestAccuracyPct ?? 0, cleanAcc),
    attempts: (prev?.attempts ?? 0) + 1,
    passed: Boolean(prev?.passed) || passed,
    completedAt: new Date().toISOString(),
  };

  const earnedXp = !prev?.passed && nextEntry.passed ? 25 : 8;

  return {
    ...state,
    typingProgress: {
      ...prevMap,
      [lessonId]: nextEntry,
    },
    xpPoints: (state.xpPoints ?? 0) + earnedXp,
    updatedAt: new Date().toISOString(),
  };
}

export function buildPersonalTeacherDailyPlan(
  state: AppState,
): PersonalTeacherDailyPlan {
  const userName = state.settings.userName || 'حسام';
  const report = getLearnerProgressReport(state);
  const weak = analyzeWeakSpots(state);

  const activeLesson =
    INTERACTIVE_LESSONS.find((l) => l.orderIndex === report.unlockedStepNumber) ??
    INTERACTIVE_LESSONS[0];
  const draft = state.lessonDrafts?.[activeLesson.id];
  const isLessonPassed = Boolean(
    state.aiVerifiedLessons?.[activeLesson.id]?.passed ||
      state.completedLessonIds?.includes(activeLesson.id),
  );

  const recommendedTyping =
    TYPING_LESSONS.find((item) => !state.typingProgress?.[item.id]?.passed) ??
    TYPING_LESSONS[0];

  const workTerm =
    WORK_TERM_ITEMS.find(
      (item) => !(state.masteredVocabIds ?? []).includes(`work-${item.id}`),
    ) ?? WORK_TERM_ITEMS[0];

  const stage1Done =
    isLessonPassed || Boolean(draft && draft.tapSolved && draft.audioMatchSolved);
  const stage2Done = isLessonPassed || Boolean(draft?.videoTakeawaysConfirmed);
  const stage3Done =
    isLessonPassed ||
    Boolean(
      draft && draft.practicedPhraseIndices.length > 0 && draft.dictationSolved,
    );
  const stage4Done = isLessonPassed;

  const doneFlags = [stage1Done, stage2Done, stage3Done, stage4Done] as const;
  const firstPendingIdx = doneFlags.findIndex((d) => !d);
  const activeIdx = firstPendingIdx === -1 ? 3 : firstPendingIdx;

  const statusFor = (idx: 0 | 1 | 2 | 3): TeacherSessionStage['status'] => {
    if (doneFlags[idx]) return 'done';
    if (idx === activeIdx) return 'active';
    return 'up_next';
  };

  const rawWeakHint =
    weak.weakAreasAr.length > 0
      ? `وسأراجع معك أولاً نقطة لاحظتها في أدائك: ${weak.weakAreasAr[0]}`
      : 'مسارك متوازن جداً وسنبني مباشرة على خطوتك الحالية.';

  const stages: TeacherSessionStage[] = [
    {
      id: 'form_grammar_lexis',
      order: 1,
      nationStrandEn: 'Language-Focused Learning (25%)',
      weightPct: 25,
      titleAr: '١. الشرح المبسّط، القاعدة، والمفردات بالصوت',
      teacherNoteAr: `أشرح لك قاعدة «${activeLesson.ruleTitleAr}» في ٣ نقاط سهلة مع ${activeLesson.vocabCards.length} مفردات وتمرين ترتيب جملة.`,
      estMinutes: 10,
      status: statusFor(0),
      actionKind: 'lesson_step1',
      targetLessonId: activeLesson.id,
    },
    {
      id: 'input_listening',
      order: 2,
      nationStrandEn: 'Meaning-Focused Input (25%)',
      weightPct: 25,
      titleAr: '٢. الاستماع والفيديو المرجعي المصفّى',
      teacherNoteAr:
        'تسمع اللغة الإنجليزية بسياقها الحقيقي من الفيديو المخصص لمستواك مع أهم ٣ خلاصات مركزة.',
      estMinutes: 8,
      status: statusFor(1),
      actionKind: 'lesson_step2',
      targetLessonId: activeLesson.id,
    },
    {
      id: 'output_speaking',
      order: 3,
      nationStrandEn: 'Meaning-Focused Output (25%)',
      weightPct: 25,
      titleAr: '٣. التحدث بالمايك + تشخيص مخارج الحروف',
      teacherNoteAr:
        'تنطق الجمل بصوتك أمام المايك وأخبرك أين تقع أخطاء اللفظ بالعربي، ثم تثبّتها بالإملاء.',
      estMinutes: 9,
      status: statusFor(2),
      actionKind: 'lesson_step3',
      targetLessonId: activeLesson.id,
    },
    {
      id: 'fluency_writing_typing',
      order: 4,
      nationStrandEn: 'Fluency Development & AI Gate (25%)',
      weightPct: 25,
      titleAr: '٤. اختبار المعلم بالـ AI + تدريب الكيبورد السريع',
      teacherNoteAr: `تثبت سرعة الكتابة بالكيبورد (${recommendedTyping.titleAr}) وتجتاز تقييم المعلم الذكي لفتح الخطوة التالية.`,
      estMinutes: 8,
      status: statusFor(3),
      actionKind: isLessonPassed ? 'typing_lab' : 'lesson_gate',
      targetLessonId: activeLesson.id,
      targetTypingLessonId: recommendedTyping.id,
    },
  ];

  const completedStagesCount = stages.filter((s) => s.status === 'done').length;
  const totalMinutes = stages.reduce((sum, s) => sum + s.estMinutes, 0);

  return {
    cefrLevel: report.currentCefrLevel,
    activeLessonId: activeLesson.id,
    activeLessonOrder: activeLesson.orderIndex,
    activeLessonTitleAr: activeLesson.titleAr,
    teacherGreetingAr: `أهلاً ${userName}، أنا معلمك الشخصي. لقد رتّبتُ لك حصة اليوم بالكامل خطوة بخطوة فلا تحتاج لتقسيم الدروس بنفسك:`,
    teacherWhyTodayAr: `${rawWeakHint} وبعد إنهاء الخطوة سنعزز سرعة يديك في «${recommendedTyping.titleAr}» ومصطلح الشغل «${workTerm.termEn}».`,
    totalMinutes,
    completedStagesCount,
    nextActiveStageId: stages[activeIdx].id,
    methodologySummaryAr:
      'تقسيم علمي تلقائي (منهج Paul Nation للأربعة مسارات + تسلسل ESA/PPP للكبار + التكرار المتباعد): ٢٥٪ فهم قواعد ومفردات ← ٢٥٪ استماع وفهم ← ٢٥٪ تحدث وممارسة ← ٢٥٪ طلاقة كتابة وكيبورد وتحقق المعلم.',
    recommendedTypingLessonId: recommendedTyping.id,
    recommendedTypingTitleAr: recommendedTyping.titleAr,
    workTermSpotAr: `${workTerm.termEn} (${workTerm.meaningAr})`,
    stages,
  };
}

const VALID_TELEMETRY_BUCKETS: StudyActivityBucket[] = [
  'lessons',
  'video_books',
  'quizzes',
  'speaking',
  'typing',
  'ai_tutor',
  'general',
];

function createZeroBuckets(): Record<StudyActivityBucket, number> {
  return {
    lessons: 0,
    video_books: 0,
    quizzes: 0,
    speaking: 0,
    typing: 0,
    ai_tutor: 0,
    general: 0,
  };
}

export function createEmptyStudyTelemetry(dateIso?: string): StudyTelemetry {
  const safeDate =
    dateIso && /^\d{4}-\d{2}-\d{2}$/.test(dateIso)
      ? dateIso
      : new Date().toISOString().slice(0, 10);
  return {
    totalActiveSeconds: 0,
    byDateSeconds: {},
    byBucketSeconds: createZeroBuckets(),
    sessionsCount: 1,
    lastActiveDate: safeDate,
    activeDates: [safeDate],
    readBookIds: [],
    completedVideoIds: [],
    postVideoChecks: {},
    videoWatchLogs: {},
    completedChallengeIds: [],
    challengeScores: {},
    externalPlatformHits: {},
    recentEvents: [],
  };
}

const VALID_ACTIVITY_KINDS: ReadonlySet<ActivityEventKind> = new Set([
  'video_progress',
  'video_completed',
  'book_read',
  'challenge_completed',
  'platform_visit',
  'lesson_stage',
  'quiz_completed',
  'typing_completed',
  'speaking_drill',
  'ai_tutor_turn',
  'plan_evolved',
  'teacher_directive',
  'teacher_chat',
  'teacher_resource',
  'lesson_swapped',
  'tab_visit',
]);

function sanitizeVideoWatchLogs(raw: unknown): Record<string, VideoWatchRecord> {
  const out: Record<string, VideoWatchRecord> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object') continue;
    const item = val as Record<string, unknown>;
    const watchPct =
      typeof item.watchPct === 'number' && Number.isFinite(item.watchPct)
        ? Math.max(0, Math.min(100, Math.round(item.watchPct)))
        : 0;
    const durationSec =
      typeof item.durationSec === 'number' && Number.isFinite(item.durationSec)
        ? Math.max(0, Math.round(item.durationSec))
        : 0;
    const lastPositionSec =
      typeof item.lastPositionSec === 'number' && Number.isFinite(item.lastPositionSec)
        ? Math.max(0, Math.round(item.lastPositionSec))
        : 0;
    const maxPositionSec =
      typeof item.maxPositionSec === 'number' && Number.isFinite(item.maxPositionSec)
        ? Math.max(lastPositionSec, Math.round(item.maxPositionSec))
        : lastPositionSec;
    const watchedSeconds =
      typeof item.watchedSeconds === 'number' && Number.isFinite(item.watchedSeconds)
        ? Math.max(0, Math.round(item.watchedSeconds))
        : 0;
    out[key] = {
      resourceId: typeof item.resourceId === 'string' && item.resourceId.trim() ? item.resourceId : key,
      videoId: typeof item.videoId === 'string' && item.videoId.trim() ? item.videoId : undefined,
      titleAr: typeof item.titleAr === 'string' ? item.titleAr : '',
      episodeIndex:
        typeof item.episodeIndex === 'number' && Number.isInteger(item.episodeIndex) && item.episodeIndex >= 1
          ? item.episodeIndex
          : undefined,
      segmentId: typeof item.segmentId === 'string' ? item.segmentId : undefined,
      lastPositionSec,
      maxPositionSec,
      durationSec,
      watchedSeconds,
      watchPct,
      playbackRate:
        typeof item.playbackRate === 'number' && Number.isFinite(item.playbackRate)
          ? Math.max(0.5, Math.min(2, item.playbackRate))
          : 1,
      completedCount:
        typeof item.completedCount === 'number' && Number.isFinite(item.completedCount)
          ? Math.max(0, Math.round(item.completedCount))
          : watchPct >= 80
            ? 1
            : 0,
      lastWatchedAt:
        typeof item.lastWatchedAt === 'string' ? item.lastWatchedAt : new Date().toISOString(),
    };
  }
  return out;
}

function sanitizeRecentEvents(raw: unknown): ActivityEvent[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: ActivityEvent[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const kind = typeof obj.kind === 'string' ? (obj.kind as ActivityEventKind) : 'tab_visit';
    if (!VALID_ACTIVITY_KINDS.has(kind)) continue;
    const titleAr = typeof obj.titleAr === 'string' ? obj.titleAr.trim() : '';
    if (!titleAr) continue;
    cleaned.push({
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `ev-${cleaned.length + 1}`,
      kind,
      titleAr,
      detailAr: typeof obj.detailAr === 'string' ? obj.detailAr : undefined,
      routeTab: typeof obj.routeTab === 'string' ? obj.routeTab : undefined,
      resourceId: typeof obj.resourceId === 'string' ? obj.resourceId : undefined,
      lessonId: typeof obj.lessonId === 'string' ? obj.lessonId : undefined,
      quizId: typeof obj.quizId === 'string' ? obj.quizId : undefined,
      challengeId: typeof obj.challengeId === 'string' ? obj.challengeId : undefined,
      scorePct:
        typeof obj.scorePct === 'number' && Number.isFinite(obj.scorePct)
          ? Math.max(0, Math.min(100, Math.round(obj.scorePct)))
          : undefined,
      durationSec:
        typeof obj.durationSec === 'number' && Number.isFinite(obj.durationSec)
          ? Math.max(0, Math.round(obj.durationSec))
          : undefined,
      timestamp:
        typeof obj.timestamp === 'string' ? obj.timestamp : new Date().toISOString(),
    });
    if (cleaned.length >= 40) break;
  }
  return cleaned;
}

export function sanitizeStudyTelemetry(raw: unknown): StudyTelemetry | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const empty = createEmptyStudyTelemetry();

  const byDateSeconds: Record<string, number> = {};
  if (obj.byDateSeconds && typeof obj.byDateSeconds === 'object') {
    for (const [k, v] of Object.entries(obj.byDateSeconds as Record<string, unknown>)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        byDateSeconds[k] = Math.round(v);
      }
    }
  }

  const byBucketSeconds = createZeroBuckets();
  if (obj.byBucketSeconds && typeof obj.byBucketSeconds === 'object') {
    const rawBuckets = obj.byBucketSeconds as Record<string, unknown>;
    for (const bucket of VALID_TELEMETRY_BUCKETS) {
      const val = rawBuckets[bucket];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        byBucketSeconds[bucket] = Math.round(val);
      }
    }
  }

  const totalFromDates = Object.values(byDateSeconds).reduce((s, n) => s + n, 0);
  const rawTotal =
    typeof obj.totalActiveSeconds === 'number' && Number.isFinite(obj.totalActiveSeconds)
      ? Math.max(0, Math.round(obj.totalActiveSeconds))
      : 0;
  const totalActiveSeconds = Math.max(rawTotal, totalFromDates);

  const readBookIds = Array.isArray(obj.readBookIds)
    ? Array.from(new Set(obj.readBookIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)))
    : [];
  const completedVideoIds = Array.isArray(obj.completedVideoIds)
    ? Array.from(new Set(obj.completedVideoIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)))
    : [];
  const completedChallengeIds = Array.isArray(obj.completedChallengeIds)
    ? Array.from(
        new Set(
          obj.completedChallengeIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0),
        ),
      )
    : [];
  const challengeScores: Record<string, number> = {};
  if (obj.challengeScores && typeof obj.challengeScores === 'object') {
    for (const [k, v] of Object.entries(obj.challengeScores as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        challengeScores[k] = Math.max(0, Math.min(100, Math.round(v)));
      }
    }
  }
  const externalPlatformHits: Record<string, ExternalPlatformVisitStat> = {};
  if (obj.externalPlatformHits && typeof obj.externalPlatformHits === 'object') {
    for (const [k, v] of Object.entries(obj.externalPlatformHits as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const hit = v as Record<string, unknown>;
      externalPlatformHits[k] = {
        clicks:
          typeof hit.clicks === 'number' && Number.isFinite(hit.clicks)
            ? Math.max(1, Math.round(hit.clicks))
            : 1,
        lastVisitedAt:
          typeof hit.lastVisitedAt === 'string' ? hit.lastVisitedAt : new Date().toISOString(),
      };
    }
  }
  const activeDates = Array.isArray(obj.activeDates)
    ? Array.from(
        new Set([
          ...obj.activeDates.filter((x): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)),
          ...Object.keys(byDateSeconds),
        ]),
      ).sort()
    : Object.keys(byDateSeconds).sort();

  const postVideoChecks: Record<string, PostVideoComprehensionRecord> = {};
  if (obj.postVideoChecks && typeof obj.postVideoChecks === 'object') {
    for (const [k, v] of Object.entries(obj.postVideoChecks as Record<string, unknown>)) {
      if (
        v &&
        typeof v === 'object' &&
        typeof (v as Record<string, unknown>).scorePct === 'number' &&
        typeof (v as Record<string, unknown>).passed === 'boolean'
      ) {
        const item = v as Record<string, unknown>;
        postVideoChecks[k] = {
          resourceId: typeof item.resourceId === 'string' ? item.resourceId : k,
          lessonId: typeof item.lessonId === 'string' ? item.lessonId : undefined,
          videoTitleAr: typeof item.videoTitleAr === 'string' ? item.videoTitleAr : '',
          scorePct: Math.max(0, Math.min(100, Math.round(item.scorePct as number))),
          passed: Boolean(item.passed),
          studentSummary:
            typeof item.studentSummary === 'string' ? item.studentSummary : undefined,
          teacherFeedbackAr:
            typeof item.teacherFeedbackAr === 'string' ? item.teacherFeedbackAr : '',
          completedAt:
            typeof item.completedAt === 'string'
              ? item.completedAt
              : new Date().toISOString(),
        };
      }
    }
  }

  return {
    totalActiveSeconds,
    byDateSeconds,
    byBucketSeconds,
    sessionsCount:
      typeof obj.sessionsCount === 'number' && Number.isFinite(obj.sessionsCount)
        ? Math.max(1, Math.round(obj.sessionsCount))
        : 1,
    lastActiveDate:
      typeof obj.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.lastActiveDate)
        ? obj.lastActiveDate
        : activeDates[activeDates.length - 1] ?? empty.lastActiveDate,
    activeDates,
    readBookIds,
    completedVideoIds,
    postVideoChecks,
    videoWatchLogs: sanitizeVideoWatchLogs(obj.videoWatchLogs),
    completedChallengeIds,
    challengeScores,
    externalPlatformHits,
    recentEvents: sanitizeRecentEvents(obj.recentEvents),
  };
}

export function mergeStudyTelemetry(
  primary?: StudyTelemetry,
  secondary?: StudyTelemetry,
): StudyTelemetry | undefined {
  if (!primary && !secondary) return undefined;
  const a = primary ?? createEmptyStudyTelemetry();
  const b = secondary ?? createEmptyStudyTelemetry();

  const byDateSeconds: Record<string, number> = { ...b.byDateSeconds };
  for (const [dateKey, secs] of Object.entries(a.byDateSeconds)) {
    byDateSeconds[dateKey] = Math.max(byDateSeconds[dateKey] ?? 0, secs);
  }

  const byBucketSeconds = createZeroBuckets();
  for (const bucket of VALID_TELEMETRY_BUCKETS) {
    byBucketSeconds[bucket] = Math.max(
      a.byBucketSeconds[bucket] ?? 0,
      b.byBucketSeconds[bucket] ?? 0,
    );
  }

  const postVideoChecks: Record<string, PostVideoComprehensionRecord> = {
    ...b.postVideoChecks,
  };
  for (const [k, v] of Object.entries(a.postVideoChecks)) {
    const existing = postVideoChecks[k];
    if (!existing || v.scorePct >= existing.scorePct || (v.passed && !existing.passed)) {
      postVideoChecks[k] = v;
    }
  }

  const videoWatchLogs: Record<string, VideoWatchRecord> = { ...(b.videoWatchLogs ?? {}) };
  for (const [k, v] of Object.entries(a.videoWatchLogs ?? {})) {
    const existing = videoWatchLogs[k];
    if (!existing || v.watchPct >= existing.watchPct || v.watchedSeconds >= existing.watchedSeconds) {
      videoWatchLogs[k] = {
        ...v,
        watchedSeconds: Math.max(v.watchedSeconds, existing?.watchedSeconds ?? 0),
        maxPositionSec: Math.max(v.maxPositionSec, existing?.maxPositionSec ?? 0),
        watchPct: Math.max(v.watchPct, existing?.watchPct ?? 0),
      };
    }
  }

  const challengeScores: Record<string, number> = { ...(b.challengeScores ?? {}) };
  for (const [k, v] of Object.entries(a.challengeScores ?? {})) {
    challengeScores[k] = Math.max(challengeScores[k] ?? 0, v);
  }

  const externalPlatformHits: Record<string, ExternalPlatformVisitStat> = {
    ...(b.externalPlatformHits ?? {}),
  };
  for (const [k, v] of Object.entries(a.externalPlatformHits ?? {})) {
    const existing = externalPlatformHits[k];
    externalPlatformHits[k] = {
      clicks: Math.max(v.clicks, existing?.clicks ?? 0),
      lastVisitedAt:
        existing && existing.lastVisitedAt > v.lastVisitedAt
          ? existing.lastVisitedAt
          : v.lastVisitedAt,
    };
  }

  const seenEvIds = new Set<string>();
  const mergedEvents = [...(a.recentEvents ?? []), ...(b.recentEvents ?? [])]
    .sort((x, y) => y.timestamp.localeCompare(x.timestamp))
    .filter((ev) => {
      if (seenEvIds.has(ev.id)) return false;
      seenEvIds.add(ev.id);
      return true;
    })
    .slice(0, 40);

  const totalFromDates = Object.values(byDateSeconds).reduce((s, n) => s + n, 0);
  const totalActiveSeconds = Math.max(a.totalActiveSeconds, b.totalActiveSeconds, totalFromDates);

  return {
    totalActiveSeconds,
    byDateSeconds,
    byBucketSeconds,
    sessionsCount: Math.max(a.sessionsCount, b.sessionsCount),
    lastActiveDate: a.lastActiveDate >= b.lastActiveDate ? a.lastActiveDate : b.lastActiveDate,
    activeDates: Array.from(new Set([...a.activeDates, ...b.activeDates])).sort(),
    readBookIds: Array.from(new Set([...a.readBookIds, ...b.readBookIds])),
    completedVideoIds: Array.from(new Set([...a.completedVideoIds, ...b.completedVideoIds])),
    postVideoChecks,
    videoWatchLogs,
    completedChallengeIds: Array.from(
      new Set([...(a.completedChallengeIds ?? []), ...(b.completedChallengeIds ?? [])]),
    ),
    challengeScores,
    externalPlatformHits,
    recentEvents: mergedEvents,
  };
}

export function recordActiveStudySeconds(
  state: AppState,
  bucket: StudyActivityBucket,
  deltaSeconds: number,
  dateIso?: string,
): AppState {
  const cleanDelta = Math.max(0, Math.round(deltaSeconds));
  if (cleanDelta === 0) return state;

  const today =
    dateIso && /^\d{4}-\d{2}-\d{2}$/.test(dateIso)
      ? dateIso
      : new Date().toISOString().slice(0, 10);
  const base = state.studyTelemetry ?? createEmptyStudyTelemetry(today);

  const isNewDay = base.lastActiveDate !== today;
  const nextActiveDates = base.activeDates.includes(today)
    ? base.activeDates
    : [...base.activeDates, today].sort();

  return {
    ...state,
    studyTelemetry: {
      ...base,
      totalActiveSeconds: base.totalActiveSeconds + cleanDelta,
      byDateSeconds: {
        ...base.byDateSeconds,
        [today]: (base.byDateSeconds[today] ?? 0) + cleanDelta,
      },
      byBucketSeconds: {
        ...base.byBucketSeconds,
        [bucket]: (base.byBucketSeconds[bucket] ?? 0) + cleanDelta,
      },
      sessionsCount: base.sessionsCount + (isNewDay ? 1 : 0),
      lastActiveDate: today,
      activeDates: nextActiveDates,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function toggleBookReadStatus(
  state: AppState,
  bookId: string,
  read?: boolean,
): AppState {
  const base = state.studyTelemetry ?? createEmptyStudyTelemetry(state.settings.currentDate);
  const exists = base.readBookIds.includes(bookId);
  const shouldMarkRead = read ?? !exists;
  if (shouldMarkRead === exists) return state;

  const nextReadBookIds = shouldMarkRead
    ? [...base.readBookIds, bookId]
    : base.readBookIds.filter((id) => id !== bookId);

  return {
    ...state,
    studyTelemetry: {
      ...base,
      readBookIds: nextReadBookIds,
    },
    xpPoints: (state.xpPoints ?? 0) + (shouldMarkRead && !exists ? 20 : 0),
    updatedAt: new Date().toISOString(),
  };
}

export function recordPostVideoComprehension(
  state: AppState,
  record: PostVideoComprehensionRecord,
): AppState {
  const base = state.studyTelemetry ?? createEmptyStudyTelemetry(state.settings.currentDate);
  const prev = base.postVideoChecks[record.resourceId];
  const earnedXp = !prev?.passed && record.passed ? 30 : 10;
  const completedVideoIds = record.passed
    ? Array.from(new Set([...base.completedVideoIds, record.resourceId]))
    : base.completedVideoIds;

  return {
    ...state,
    studyTelemetry: {
      ...base,
      completedVideoIds,
      postVideoChecks: {
        ...base.postVideoChecks,
        [record.resourceId]: record,
      },
    },
    xpPoints: (state.xpPoints ?? 0) + earnedXp,
    updatedAt: new Date().toISOString(),
  };
}

// ===========================================================================
// V2 FSRS Spaced Repetition, Learner Memory, Streak Freeze, Weekly Growth & Gates
// ===========================================================================

const DEFAULT_FSRS_SCHEDULER = fsrs({
  enable_fuzz: false,
  maximum_interval: 365,
});

function isIsoDateString(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

function parseDateSafe(input?: Date | string, fallback: Date = new Date()): Date {
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? fallback : input;
  }
  if (typeof input === 'string' && input.trim()) {
    const parsed = new Date(input);
    return Number.isNaN(parsed.getTime()) ? fallback : parsed;
  }
  return fallback;
}

function clampPct(val: unknown, fallback = 0): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function normalizeDailyMood(raw: unknown): DailyMood {
  if (raw === 'energized' || raw === 'steady' || raw === 'tired') {
    return raw;
  }
  return 'steady';
}

export function createDefaultStreakFreezeState(): StreakFreezeState {
  return {
    availableFreezes: 2,
    maxFreezes: 2,
    frozenDates: [],
  };
}

export function sanitizeStreakFreezeState(raw: unknown): StreakFreezeState {
  const defaults = createDefaultStreakFreezeState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;
  const maxFreezes =
    typeof obj.maxFreezes === 'number' && Number.isFinite(obj.maxFreezes)
      ? Math.max(1, Math.min(7, Math.round(obj.maxFreezes)))
      : defaults.maxFreezes;
  const availableFreezes =
    typeof obj.availableFreezes === 'number' && Number.isFinite(obj.availableFreezes)
      ? Math.max(0, Math.min(maxFreezes, Math.round(obj.availableFreezes)))
      : maxFreezes;
  const frozenDates = Array.isArray(obj.frozenDates)
    ? Array.from(
        new Set(
          obj.frozenDates
            .filter(isIsoDateString)
            .map((d) => d.trim()),
        ),
      ).sort()
    : [];

  return {
    availableFreezes,
    maxFreezes,
    frozenDates,
  };
}

export function createDefaultLearnerMemoryProfile(
  learnerName: string = 'حسام',
  cefrTarget: CefrLevel = 'B1',
): LearnerMemoryProfile {
  return {
    learnerName: learnerName.trim() || 'حسام',
    cefrTarget,
    interests: [
      'XAUUSD trading',
      'FastAPI & React',
      'LLMs & AI Agents',
      'Linux & Docker',
    ],
    recurringErrors: [],
    knownWordIds: [],
    learningWordIds: [],
    moodHistory: [],
    lastCoachNoteAr: '',
  };
}

export function sanitizeLearnerMemoryProfile(
  raw: unknown,
  fallbackName: string = 'حسام',
): LearnerMemoryProfile {
  const defaults = createDefaultLearnerMemoryProfile(fallbackName, 'B1');
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;
  const cefrTarget: CefrLevel =
    obj.cefrTarget === 'A0' ||
    obj.cefrTarget === 'A1' ||
    obj.cefrTarget === 'A2' ||
    obj.cefrTarget === 'B1'
      ? obj.cefrTarget
      : defaults.cefrTarget;

  const interests = Array.isArray(obj.interests)
    ? Array.from(
        new Set(
          obj.interests
            .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.trim()),
        ),
      )
    : defaults.interests;

  const recurringErrors: LearnerRecurringError[] = [];
  if (Array.isArray(obj.recurringErrors)) {
    const byTag = new Map<string, LearnerRecurringError>();
    for (const item of obj.recurringErrors) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const rec = item as Record<string, unknown>;
      const tag = typeof rec.tag === 'string' ? rec.tag.trim() : '';
      if (!tag) continue;
      byTag.set(tag, {
        tag,
        exampleEn: typeof rec.exampleEn === 'string' ? rec.exampleEn : '',
        correctionEn: typeof rec.correctionEn === 'string' ? rec.correctionEn : '',
        count:
          typeof rec.count === 'number' && Number.isFinite(rec.count)
            ? Math.max(1, Math.round(rec.count))
            : 1,
        lastSeenAt:
          typeof rec.lastSeenAt === 'string'
            ? rec.lastSeenAt
            : new Date().toISOString(),
      });
    }
    recurringErrors.push(...byTag.values());
  }

  const knownWordIds = Array.isArray(obj.knownWordIds)
    ? Array.from(
        new Set(
          obj.knownWordIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0),
        ),
      )
    : [];
  const learningWordIds = Array.isArray(obj.learningWordIds)
    ? Array.from(
        new Set(
          obj.learningWordIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0),
        ),
      )
    : [];

  const moodByDate = new Map<string, LearnerMoodEntry>();
  if (Array.isArray(obj.moodHistory)) {
    for (const item of obj.moodHistory) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const rec = item as Record<string, unknown>;
      if (isIsoDateString(rec.date)) {
        moodByDate.set(rec.date.trim(), {
          date: rec.date.trim(),
          mood: normalizeDailyMood(rec.mood),
        });
      }
    }
  }
  const moodHistory = Array.from(moodByDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  return {
    learnerName:
      typeof obj.learnerName === 'string' && obj.learnerName.trim()
        ? obj.learnerName.trim()
        : defaults.learnerName,
    cefrTarget,
    interests: interests.length > 0 ? interests : defaults.interests,
    recurringErrors,
    knownWordIds,
    learningWordIds,
    moodHistory,
    lastCoachNoteAr:
      typeof obj.lastCoachNoteAr === 'string' ? obj.lastCoachNoteAr : '',
  };
}

export interface CreateFsrsCardInput {
  id: string;
  frontEn: string;
  backAr: string;
  lessonId: string;
  kind?: FsrsCardKind;
  ipa?: string;
  exampleEn?: string;
  arabicContrastTip?: string;
  now?: Date | string;
}

export function createFsrsCardRecord(input: CreateFsrsCardInput): FsrsCardRecord {
  const nowDate = parseDateSafe(input.now);
  const empty = createEmptyCard(nowDate);
  return {
    id: input.id.trim(),
    frontEn: input.frontEn.trim(),
    backAr: input.backAr.trim(),
    lessonId: input.lessonId.trim(),
    kind: input.kind ?? 'vocab',
    ...(input.ipa ? { ipa: input.ipa.trim() } : {}),
    ...(input.exampleEn ? { exampleEn: input.exampleEn.trim() } : {}),
    ...(input.arabicContrastTip
      ? { arabicContrastTip: input.arabicContrastTip.trim() }
      : {}),
    due: empty.due.toISOString(),
    stability: empty.stability,
    difficulty: empty.difficulty,
    scheduled_days: empty.scheduled_days,
    learning_steps: empty.learning_steps,
    reps: empty.reps,
    lapses: empty.lapses,
    state: empty.state as FsrsCardState,
    ...(empty.last_review ? { last_review: empty.last_review.toISOString() } : {}),
  };
}

export function sanitizeFsrsCards(raw: unknown): FsrsCardRecord[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, FsrsCardRecord>();
  const nowIso = new Date().toISOString();

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id.trim() : '';
    const frontEn = typeof rec.frontEn === 'string' ? rec.frontEn.trim() : '';
    if (!id || !frontEn) continue;

    const kind: FsrsCardKind =
      rec.kind === 'error' || rec.kind === 'chunk' ? rec.kind : 'vocab';
    const rawState = rec.state;
    const state: FsrsCardState =
      rawState === 0 || rawState === 1 || rawState === 2 || rawState === 3
        ? rawState
        : 0;
    const dueDate = parseDateSafe(
      typeof rec.due === 'string' ? rec.due : undefined,
      new Date(nowIso),
    );
    const lastReviewStr =
      typeof rec.last_review === 'string' && !Number.isNaN(Date.parse(rec.last_review))
        ? new Date(rec.last_review).toISOString()
        : undefined;

    byId.set(id, {
      id,
      frontEn,
      backAr: typeof rec.backAr === 'string' ? rec.backAr : '',
      lessonId: typeof rec.lessonId === 'string' ? rec.lessonId : 'lesson-1-alphabet-greetings',
      kind,
      ...(typeof rec.ipa === 'string' && rec.ipa.trim() ? { ipa: rec.ipa.trim() } : {}),
      ...(typeof rec.exampleEn === 'string' && rec.exampleEn.trim()
        ? { exampleEn: rec.exampleEn.trim() }
        : {}),
      ...(typeof rec.arabicContrastTip === 'string' && rec.arabicContrastTip.trim()
        ? { arabicContrastTip: rec.arabicContrastTip.trim() }
        : {}),
      due: dueDate.toISOString(),
      stability:
        typeof rec.stability === 'number' && Number.isFinite(rec.stability)
          ? Math.max(0, rec.stability)
          : 0,
      difficulty:
        typeof rec.difficulty === 'number' && Number.isFinite(rec.difficulty)
          ? Math.max(0, rec.difficulty)
          : 0,
      ...(typeof rec.elapsed_days === 'number' && Number.isFinite(rec.elapsed_days)
        ? { elapsed_days: Math.max(0, rec.elapsed_days) }
        : {}),
      scheduled_days:
        typeof rec.scheduled_days === 'number' && Number.isFinite(rec.scheduled_days)
          ? Math.max(0, rec.scheduled_days)
          : 0,
      learning_steps:
        typeof rec.learning_steps === 'number' && Number.isFinite(rec.learning_steps)
          ? Math.max(0, Math.round(rec.learning_steps))
          : 0,
      reps:
        typeof rec.reps === 'number' && Number.isFinite(rec.reps)
          ? Math.max(0, Math.round(rec.reps))
          : 0,
      lapses:
        typeof rec.lapses === 'number' && Number.isFinite(rec.lapses)
          ? Math.max(0, Math.round(rec.lapses))
          : 0,
      state,
      ...(lastReviewStr ? { last_review: lastReviewStr } : {}),
    });
  }

  return Array.from(byId.values());
}

export function sanitizeLessonGates(
  raw: unknown,
): Record<string, LessonStageGateState> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, LessonStageGateState> = {};

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    const lessonId =
      typeof rec.lessonId === 'string' && rec.lessonId.trim()
        ? (getLessonById(rec.lessonId)?.id ?? rec.lessonId.trim())
        : (getLessonById(key)?.id ?? key);
    result[lessonId] = {
      lessonId,
      videoWatchedPct: clampPct(rec.videoWatchedPct, 0),
      videoCheckpointsPassed: Array.isArray(rec.videoCheckpointsPassed)
        ? Array.from(
            new Set(
              rec.videoCheckpointsPassed.filter(
                (x): x is string => typeof x === 'string' && x.trim().length > 0,
              ),
            ),
          )
        : [],
      workbookStudied: Boolean(rec.workbookStudied),
      discussionPassed: Boolean(rec.discussionPassed),
      discussionTurns:
        typeof rec.discussionTurns === 'number' && Number.isFinite(rec.discussionTurns)
          ? Math.max(0, Math.round(rec.discussionTurns))
          : 0,
      quizPassed: Boolean(rec.quizPassed),
      quizScorePct: clampPct(rec.quizScorePct, 0),
      ...(typeof rec.updatedAt === 'string' ? { updatedAt: rec.updatedAt } : {}),
    };
  }

  return result;
}

export function sanitizeCheckpointProgress(
  raw: unknown,
): Record<string, PeriodicCheckpointProgress> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, PeriodicCheckpointProgress> = {};

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    const checkpointId =
      typeof rec.checkpointId === 'string' && rec.checkpointId.trim()
        ? rec.checkpointId.trim()
        : key;
    const rawOrder = rec.afterLessonOrder;
    const afterLessonOrder: 3 | 6 | 9 | 12 =
      rawOrder === 3 || rawOrder === 6 || rawOrder === 9 || rawOrder === 12
        ? rawOrder
        : 3;

    result[checkpointId] = {
      checkpointId,
      afterLessonOrder,
      passed: Boolean(rec.passed),
      bestScorePct: clampPct(rec.bestScorePct, 0),
      lastScorePct: clampPct(rec.lastScorePct, 0),
      attemptsCount:
        typeof rec.attemptsCount === 'number' && Number.isFinite(rec.attemptsCount)
          ? Math.max(0, Math.round(rec.attemptsCount))
          : 0,
      ...(typeof rec.completedAt === 'string' ? { completedAt: rec.completedAt } : {}),
      ...(Array.isArray(rec.wrongQuestionIds)
        ? {
            wrongQuestionIds: rec.wrongQuestionIds.filter(
              (x): x is string => typeof x === 'string',
            ),
          }
        : {}),
    };
  }

  return result;
}

export function sanitizeCapstoneExams(
  raw: unknown,
): Record<string, CapstoneExamProgress> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, CapstoneExamProgress> = {};

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) continue;
    const rec = val as Record<string, unknown>;
    const examId =
      typeof rec.examId === 'string' && rec.examId.trim() ? rec.examId.trim() : key;
    const levelGroup: CapstoneExamProgress['levelGroup'] =
      rec.levelGroup === 'A0' || rec.levelGroup === 'A1' || rec.levelGroup === 'A2-B1'
        ? rec.levelGroup
        : 'A0';
    const rawSections =
      rec.sectionScores && typeof rec.sectionScores === 'object' && !Array.isArray(rec.sectionScores)
        ? (rec.sectionScores as Record<string, unknown>)
        : {};

    result[examId] = {
      examId,
      levelGroup,
      passed: Boolean(rec.passed),
      scorePct: clampPct(rec.scorePct, 0),
      bestScorePct: clampPct(rec.bestScorePct, 0),
      sectionScores: {
        listeningPct: clampPct(rawSections.listeningPct, 0),
        readingPct: clampPct(rawSections.readingPct, 0),
        oralPct: clampPct(rawSections.oralPct, 0),
        writtenPct: clampPct(rawSections.writtenPct, 0),
      },
      attemptsCount:
        typeof rec.attemptsCount === 'number' && Number.isFinite(rec.attemptsCount)
          ? Math.max(0, Math.round(rec.attemptsCount))
          : 0,
      ...(typeof rec.completedAt === 'string' ? { completedAt: rec.completedAt } : {}),
      ...(typeof rec.feedbackAr === 'string' ? { feedbackAr: rec.feedbackAr } : {}),
    };
  }

  return result;
}

/**
 * Schedules the next spaced-repetition interval for an FSRS card using `ts-fsrs`.
 */
export function scheduleFsrsReview(
  card: FsrsCardRecord,
  rating: Rating | Grade | 1 | 2 | 3 | 4,
  now: Date | string = new Date(),
): FsrsCardRecord {
  const reviewTime = parseDateSafe(now);
  const safeGrade: Grade =
    rating === Rating.Again ||
    rating === Rating.Hard ||
    rating === Rating.Good ||
    rating === Rating.Easy
      ? rating
      : Rating.Good;

  const validState: State =
    card.state === State.New ||
    card.state === State.Learning ||
    card.state === State.Review ||
    card.state === State.Relearning
      ? card.state
      : State.New;

  const cardInput: CardInput = {
    due: parseDateSafe(card.due, reviewTime),
    stability: Number.isFinite(card.stability) ? Math.max(0, card.stability) : 0,
    difficulty: Number.isFinite(card.difficulty) ? Math.max(0, card.difficulty) : 0,
    scheduled_days: Number.isFinite(card.scheduled_days)
      ? Math.max(0, card.scheduled_days)
      : 0,
    learning_steps: Number.isFinite(card.learning_steps)
      ? Math.max(0, Math.round(card.learning_steps))
      : 0,
    reps: Number.isFinite(card.reps) ? Math.max(0, Math.round(card.reps)) : 0,
    lapses: Number.isFinite(card.lapses) ? Math.max(0, Math.round(card.lapses)) : 0,
    state: validState,
    ...(card.last_review
      ? { last_review: parseDateSafe(card.last_review, reviewTime) }
      : {}),
  };

  const nextLog = DEFAULT_FSRS_SCHEDULER.next(cardInput, reviewTime, safeGrade);
  const updated = nextLog.card;

  return {
    ...card,
    due: updated.due.toISOString(),
    stability: updated.stability,
    difficulty: updated.difficulty,
    scheduled_days: updated.scheduled_days,
    learning_steps: updated.learning_steps,
    reps: updated.reps,
    lapses: updated.lapses,
    state: updated.state as FsrsCardState,
    last_review: updated.last_review
      ? updated.last_review.toISOString()
      : reviewTime.toISOString(),
  };
}

/**
 * Returns all FSRS cards due at or before `now`, ordered by earliest due timestamp first.
 */
export function getDueFsrsCards(
  cards: FsrsCardRecord[],
  now: Date | string = new Date(),
): FsrsCardRecord[] {
  const nowMs = parseDateSafe(now).getTime();
  return cards
    .filter((card) => {
      const dueMs = Date.parse(card.due);
      return !Number.isFinite(dueMs) || dueMs <= nowMs;
    })
    .sort((a, b) => {
      const aDue = Date.parse(a.due);
      const bDue = Date.parse(b.due);
      const aTime = Number.isFinite(aDue) ? aDue : 0;
      const bTime = Number.isFinite(bDue) ? bDue : 0;
      if (aTime !== bTime) return aTime - bTime;
      if (b.lapses !== a.lapses) return b.lapses - a.lapses;
      return a.stability - b.stability;
    });
}

export function upsertFsrsCardInState(
  state: AppState,
  input: CreateFsrsCardInput,
): AppState {
  const existing = state.fsrsCards ?? [];
  const existingIdx = existing.findIndex(
    (c) =>
      c.id === input.id.trim() ||
      c.frontEn.toLowerCase() === input.frontEn.trim().toLowerCase(),
  );
  if (existingIdx >= 0) {
    return state;
  }

  const newCard = createFsrsCardRecord(input);
  const memory = sanitizeLearnerMemoryProfile(
    state.learnerMemory,
    state.settings.userName,
  );
  const learningWordIds = memory.learningWordIds.includes(newCard.id)
    ? memory.learningWordIds
    : [...memory.learningWordIds, newCard.id];

  return {
    ...state,
    fsrsCards: [...existing, newCard],
    learnerMemory: {
      ...memory,
      learningWordIds,
    },
    xpPoints: (state.xpPoints ?? 0) + 5,
    updatedAt: new Date().toISOString(),
  };
}

export function reviewFsrsCardInState(
  state: AppState,
  cardId: string,
  rating: Rating | Grade | 1 | 2 | 3 | 4,
  now: Date | string = new Date(),
): AppState {
  const cards = state.fsrsCards ?? [];
  const target = cards.find((c) => c.id === cardId);
  if (!target) return state;

  const nextCard = scheduleFsrsReview(target, rating, now);
  const nextCards = cards.map((c) => (c.id === cardId ? nextCard : c));

  const memory = sanitizeLearnerMemoryProfile(
    state.learnerMemory,
    state.settings.userName,
  );
  const isGraduated =
    nextCard.state === State.Review && nextCard.stability >= 5 && rating >= Rating.Good;
  const knownWordIds = isGraduated
    ? Array.from(new Set([...memory.knownWordIds, cardId]))
    : memory.knownWordIds;
  const learningWordIds = isGraduated
    ? memory.learningWordIds.filter((id) => id !== cardId)
    : Array.from(new Set([...memory.learningWordIds, cardId]));

  return {
    ...state,
    fsrsCards: nextCards,
    learnerMemory: {
      ...memory,
      knownWordIds,
      learningWordIds,
    },
    xpPoints: (state.xpPoints ?? 0) + (rating >= Rating.Good ? 6 : 2),
    updatedAt: new Date().toISOString(),
  };
}

function resolveGenuineActiveDates(state: AppState): string[] {
  const rawActiveDates = (state.studyTelemetry?.activeDates ?? []).filter(
    isIsoDateString,
  );
  const byDatePositive = Object.entries(state.studyTelemetry?.byDateSeconds ?? {})
    .filter(([, secs]) => typeof secs === 'number' && secs > 0)
    .map(([d]) => d)
    .filter(isIsoDateString);

  const hasRealStudySignal =
    (state.studyTelemetry?.totalActiveSeconds ?? 0) > 0 ||
    byDatePositive.length > 0 ||
    (state.completedLessonIds?.length ?? 0) > 0 ||
    Object.keys(state.quizProgress).length > 0 ||
    state.tasks.some((t) => t.status === 'completed') ||
    rawActiveDates.length > 1 ||
    (rawActiveDates.length === 1 && rawActiveDates[0] !== state.settings.currentDate);

  if (!hasRealStudySignal) return [];
  return Array.from(new Set([...rawActiveDates, ...byDatePositive])).sort();
}

export function getCurrentStreakDays(
  state: AppState,
  asOfDate?: string,
): number {
  const today = isIsoDateString(asOfDate)
    ? asOfDate
    : isIsoDateString(state.settings.currentDate)
      ? state.settings.currentDate
      : new Date().toISOString().slice(0, 10);
  const activeDates = resolveGenuineActiveDates(state);
  const freeze = sanitizeStreakFreezeState(state.streakFreeze);
  const coveredSet = new Set([...activeDates, ...freeze.frozenDates]);

  if (coveredSet.size === 0) return 0;

  let cursor = coveredSet.has(today) ? today : addDays(today, -1);
  if (!coveredSet.has(cursor)) return 0;

  let streak = 0;
  while (coveredSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/**
 * Automatically consumes available Streak Freezes when the learner misses
 * recent study day(s) without losing momentum, preserving weekly streaks safely.
 */
export function applyStreakFreezeIfNeeded(
  state: AppState,
  dateIso?: string,
): {
  state: AppState;
  freezeApplied: boolean;
  streakPreserved: boolean;
  messageAr: string;
} {
  const today = isIsoDateString(dateIso)
    ? dateIso
    : isIsoDateString(state.settings.currentDate)
      ? state.settings.currentDate
      : new Date().toISOString().slice(0, 10);
  const freeze = sanitizeStreakFreezeState(state.streakFreeze);
  const activeDates = resolveGenuineActiveDates(state);

  if (activeDates.length === 0) {
    return {
      state: { ...state, streakFreeze: freeze },
      freezeApplied: false,
      streakPreserved: false,
      messageAr: 'لا توجد أيام مذاكرة مسجلة بعد لتفعيل تجميد السلسلة.',
    };
  }

  const coveredBeforeToday = Array.from(
    new Set([...activeDates, ...freeze.frozenDates]),
  )
    .filter((d) => d < today)
    .sort();

  if (coveredBeforeToday.length === 0) {
    return {
      state: { ...state, streakFreeze: freeze },
      freezeApplied: false,
      streakPreserved: activeDates.includes(today),
      messageAr: 'ابدأ جلسة اليوم لبناء سلسلة مواظبتك.',
    };
  }

  const lastCoveredBeforeToday = coveredBeforeToday[coveredBeforeToday.length - 1];
  const gapDays = diffDays(lastCoveredBeforeToday, today) - 1;

  if (gapDays <= 0) {
    return {
      state: { ...state, streakFreeze: freeze },
      freezeApplied: false,
      streakPreserved: true,
      messageAr: 'سلسلتك محمية ومستمرة دون انقطاع.',
    };
  }

  const missedDates = Array.from({ length: gapDays }, (_, idx) =>
    addDays(lastCoveredBeforeToday, idx + 1),
  );

  if (freeze.availableFreezes >= missedDates.length) {
    const nextFreeze: StreakFreezeState = {
      availableFreezes: freeze.availableFreezes - missedDates.length,
      maxFreezes: freeze.maxFreezes,
      frozenDates: Array.from(
        new Set([...freeze.frozenDates, ...missedDates]),
      ).sort(),
    };
    return {
      state: {
        ...state,
        streakFreeze: nextFreeze,
        updatedAt: new Date().toISOString(),
      },
      freezeApplied: true,
      streakPreserved: true,
      messageAr: `تم استخدام ${
        missedDates.length === 1
          ? 'تجميد سلسلة واحد'
          : `${missedDates.length} تجميدات`
      } لحماية سلسلتك تلقائياً (${missedDates.join('، ')}).`,
    };
  }

  return {
    state: { ...state, streakFreeze: freeze },
    freezeApplied: false,
    streakPreserved: false,
    messageAr:
      'انتهى رصيد تجميد السلسلة أو طالت فترة الانقطاع — ابدأ سلسلة جديدة اليوم!',
  };
}

/**
 * Generates a weekly learner growth summary combining tracked minutes,
 * completed lessons, best typing WPM, improved errors, and next focus priorities.
 */
export function generateWeeklyGrowthReport(
  state: AppState,
  weekStartIso?: string,
): WeeklyGrowthReport {
  const currentDate = isIsoDateString(state.settings.currentDate)
    ? state.settings.currentDate
    : new Date().toISOString().slice(0, 10);
  const weekStart = isIsoDateString(weekStartIso)
    ? weekStartIso
    : isIsoDateString(state.settings.startDate) &&
        state.settings.startDate <= currentDate &&
        diffDays(state.settings.startDate, currentDate) < 7
      ? state.settings.startDate
      : addDays(currentDate, -6);
  const weekEnd = addDays(weekStart, 6);

  let weekSeconds = 0;
  for (const [dateKey, secs] of Object.entries(
    state.studyTelemetry?.byDateSeconds ?? {},
  )) {
    if (dateKey >= weekStart && dateKey <= weekEnd && Number.isFinite(secs)) {
      weekSeconds += Math.max(0, secs);
    }
  }
  const telemetryMinutes = Math.round(weekSeconds / 60);
  const taskMinutes = state.tasks
    .filter(
      (t) =>
        t.scheduledDate >= weekStart &&
        t.scheduledDate <= weekEnd &&
        (t.status === 'completed' || t.completedMinutes > 0),
    )
    .reduce(
      (sum, t) =>
        sum + (t.status === 'completed' ? t.estMinutes : t.completedMinutes),
      0,
    );
  const totalMinutes = telemetryMinutes > 0 ? telemetryMinutes : taskMinutes;

  const passedLessonIds = new Set<string>(state.completedLessonIds ?? []);
  for (const [lessonId, verification] of Object.entries(
    state.aiVerifiedLessons ?? {},
  )) {
    if (verification.passed) {
      passedLessonIds.add(lessonId);
    }
  }
  const lessonsCompleted = passedLessonIds.size;

  const bestTypingWpm = Object.values(state.typingProgress ?? {}).reduce(
    (best, item) => Math.max(best, item.bestWpm || 0),
    0,
  );

  const improvedErrors: string[] = [];
  for (const [drillId, score] of Object.entries(state.pronunciationScores ?? {})) {
    if (typeof score === 'number' && score >= 75) {
      const drill = PHONETIC_DRILLS.find((d) => d.id === drillId);
      addUnique(
        improvedErrors,
        drill ? `${drill.contrastEn} (${score}%)` : `${drillId} (${score}%)`,
      );
    }
  }
  for (const [lessonId, verification] of Object.entries(
    state.aiVerifiedLessons ?? {},
  )) {
    if (verification.passed) {
      const lesson = getLessonById(lessonId);
      if (lesson) {
        addUnique(improvedErrors, `${lesson.ruleTitleAr} (${verification.scorePct}%)`);
      }
    }
  }
  for (const err of state.learnerMemory?.recurringErrors ?? []) {
    if (err.count <= 1) {
      addUnique(improvedErrors, err.tag);
    }
  }

  const nextFocusPriorities: string[] = [];
  const dueCards = getDueFsrsCards(state.fsrsCards ?? [], currentDate);
  if (dueCards.length > 0) {
    addUnique(
      nextFocusPriorities,
      `مراجعة ${dueCards.length} بطاقة ذاكرة مستحقة في نظام FSRS`,
    );
  }
  const weakSpots = analyzeWeakSpots(state);
  for (const weakArea of weakSpots.weakAreasAr.slice(0, 2)) {
    addUnique(nextFocusPriorities, weakArea);
  }
  const memoryErrors = [...(state.learnerMemory?.recurringErrors ?? [])].sort(
    (a, b) => b.count - a.count,
  );
  for (const err of memoryErrors.slice(0, 2)) {
    if (err.count > 1) {
      addUnique(
        nextFocusPriorities,
        `تثبيت القاعدة: ${err.tag} (${err.correctionEn || err.exampleEn})`,
      );
    }
  }
  const report = getLearnerProgressReport(state);
  const nextLesson = INTERACTIVE_LESSONS.find(
    (l) => l.orderIndex === report.unlockedStepNumber,
  );
  if (nextLesson && !passedLessonIds.has(nextLesson.id)) {
    addUnique(nextFocusPriorities, `متابعة ${nextLesson.titleAr}`);
  }

  return {
    weekStart,
    totalMinutes,
    lessonsCompleted,
    bestTypingWpm,
    improvedErrors: improvedErrors.slice(0, 5),
    nextFocusPriorities: nextFocusPriorities.slice(0, 4),
  };
}

function isLessonMasteredForGate(state: AppState, lessonId: string): boolean {
  const isCompleted = (state.completedLessonIds ?? []).includes(lessonId);
  const isAiPassed = Boolean(state.aiVerifiedLessons?.[lessonId]?.passed);
  if (isCompleted && isAiPassed) return true;

  const gate = state.lessonGates?.[lessonId];
  return Boolean(gate?.discussionPassed && gate?.quizPassed);
}

/**
 * Checks whether a cumulative Periodic Spiral Checkpoint (after Lessons 3, 6, 9, 12) is unlocked.
 */
export function isCheckpointUnlocked(
  state: AppState,
  afterLessonOrder: 3 | 6 | 9 | 12 | number,
): boolean {
  if (afterLessonOrder <= 0) return false;
  if (state.strictStepLock === false) return true;

  const requiredLessons = INTERACTIVE_LESSONS.filter(
    (l) => l.orderIndex <= afterLessonOrder,
  );
  if (requiredLessons.length === 0) return false;

  return requiredLessons.every((l) => isLessonMasteredForGate(state, l.id));
}

/**
 * Checks whether a CEFR Level Capstone Exam (`A0`, `A1`, or `A2-B1`) is unlocked.
 */
export function isCapstoneUnlocked(
  state: AppState,
  levelGroup: 'A0' | 'A1' | 'A2-B1' | 'A2/B1',
): boolean {
  if (state.strictStepLock === false) return true;

  const maxOrderByLevel: Record<'A0' | 'A1' | 'A2-B1' | 'A2/B1', number> = {
    A0: 4,
    A1: 7,
    'A2-B1': 12,
    'A2/B1': 12,
  };
  const maxOrder = maxOrderByLevel[levelGroup];
  const requiredLessons = INTERACTIVE_LESSONS.filter(
    (l) => l.orderIndex <= maxOrder,
  );
  if (requiredLessons.length === 0) return false;

  return requiredLessons.every((l) => isLessonMasteredForGate(state, l.id));
}

export function setDailyMood(
  state: AppState,
  mood: DailyMood,
  dateIso?: string,
): AppState {
  const safeMood = normalizeDailyMood(mood);
  const targetDate = isIsoDateString(dateIso)
    ? dateIso
    : isIsoDateString(state.settings.currentDate)
      ? state.settings.currentDate
      : new Date().toISOString().slice(0, 10);
  const memory = sanitizeLearnerMemoryProfile(
    state.learnerMemory,
    state.settings.userName,
  );
  const filteredMoods = memory.moodHistory.filter((m) => m.date !== targetDate);

  return {
    ...state,
    dailyMood: safeMood,
    settings: {
      ...state.settings,
      dailyMood: safeMood,
    },
    learnerMemory: {
      ...memory,
      moodHistory: [...filteredMoods, { date: targetDate, mood: safeMood }].sort(
        (a, b) => a.date.localeCompare(b.date),
      ),
    },
    updatedAt: new Date().toISOString(),
  };
}

export function updateLessonStageGate(
  state: AppState,
  lessonId: string,
  patch: Partial<LessonStageGateState>,
): AppState {
  const canonicalId = getLessonById(lessonId)?.id ?? lessonId;
  const prevMap = state.lessonGates ?? {};
  const existing: LessonStageGateState = prevMap[canonicalId] ?? {
    lessonId: canonicalId,
    videoWatchedPct: 0,
    videoCheckpointsPassed: [],
    workbookStudied: false,
    discussionPassed: false,
    discussionTurns: 0,
    quizPassed: false,
    quizScorePct: 0,
  };

  const nextGate: LessonStageGateState = {
    ...existing,
    ...patch,
    lessonId: canonicalId,
    videoWatchedPct: Math.max(
      existing.videoWatchedPct,
      clampPct(patch.videoWatchedPct, existing.videoWatchedPct),
    ),
    videoCheckpointsPassed: Array.from(
      new Set([
        ...existing.videoCheckpointsPassed,
        ...(patch.videoCheckpointsPassed ?? []),
      ]),
    ),
    workbookStudied: Boolean(existing.workbookStudied || patch.workbookStudied),
    discussionPassed: Boolean(existing.discussionPassed || patch.discussionPassed),
    discussionTurns: Math.max(
      existing.discussionTurns,
      typeof patch.discussionTurns === 'number' && Number.isFinite(patch.discussionTurns)
        ? Math.max(0, Math.round(patch.discussionTurns))
        : existing.discussionTurns,
    ),
    quizPassed: Boolean(existing.quizPassed || patch.quizPassed),
    quizScorePct: Math.max(
      existing.quizScorePct,
      clampPct(patch.quizScorePct, existing.quizScorePct),
    ),
    updatedAt: new Date().toISOString(),
  };

  return {
    ...state,
    lessonGates: {
      ...prevMap,
      [canonicalId]: nextGate,
    },
    updatedAt: nextGate.updatedAt!,
  };
}

export function recordCheckpointProgress(
  state: AppState,
  progress: PeriodicCheckpointProgress,
): AppState {
  const prevMap = state.checkpointProgress ?? {};
  const prev = prevMap[progress.checkpointId];
  const newlyPassed = !prev?.passed && progress.passed;

  const nextEntry: PeriodicCheckpointProgress = {
    ...progress,
    passed: Boolean(prev?.passed || progress.passed),
    bestScorePct: Math.max(prev?.bestScorePct ?? 0, clampPct(progress.bestScorePct)),
    lastScorePct: clampPct(progress.lastScorePct),
    attemptsCount: Math.max((prev?.attemptsCount ?? 0) + 1, progress.attemptsCount),
    completedAt: progress.completedAt ?? new Date().toISOString(),
  };

  return {
    ...state,
    checkpointProgress: {
      ...prevMap,
      [progress.checkpointId]: nextEntry,
    },
    xpPoints: (state.xpPoints ?? 0) + (newlyPassed ? 60 : 15),
    updatedAt: new Date().toISOString(),
  };
}

export function recordCapstoneExamProgress(
  state: AppState,
  progress: CapstoneExamProgress,
): AppState {
  const prevMap = state.capstoneExams ?? {};
  const prev = prevMap[progress.examId];
  const newlyPassed = !prev?.passed && progress.passed;

  const nextEntry: CapstoneExamProgress = {
    ...progress,
    passed: Boolean(prev?.passed || progress.passed),
    scorePct: clampPct(progress.scorePct),
    bestScorePct: Math.max(prev?.bestScorePct ?? 0, clampPct(progress.bestScorePct)),
    attemptsCount: Math.max((prev?.attemptsCount ?? 0) + 1, progress.attemptsCount),
    completedAt: progress.completedAt ?? new Date().toISOString(),
  };

  return {
    ...state,
    capstoneExams: {
      ...prevMap,
      [progress.examId]: nextEntry,
    },
    xpPoints: (state.xpPoints ?? 0) + (newlyPassed ? 120 : 25),
    updatedAt: new Date().toISOString(),
  };
}

export function recordLearnerMemoryError(
  state: AppState,
  error: {
    tag: string;
    exampleEn: string;
    correctionEn: string;
    seenAt?: string;
  },
): AppState {
  const cleanTag = error.tag.trim();
  if (!cleanTag) return state;

  const memory = sanitizeLearnerMemoryProfile(
    state.learnerMemory,
    state.settings.userName,
  );
  const existing = memory.recurringErrors.find((e) => e.tag === cleanTag);
  const seenAt = error.seenAt ?? new Date().toISOString();

  const updatedErrors = existing
    ? memory.recurringErrors.map((e) =>
        e.tag === cleanTag
          ? {
              ...e,
              exampleEn: error.exampleEn || e.exampleEn,
              correctionEn: error.correctionEn || e.correctionEn,
              count: e.count + 1,
              lastSeenAt: seenAt,
            }
          : e,
      )
    : [
        ...memory.recurringErrors,
        {
          tag: cleanTag,
          exampleEn: error.exampleEn,
          correctionEn: error.correctionEn,
          count: 1,
          lastSeenAt: seenAt,
        },
      ];

  return {
    ...state,
    learnerMemory: {
      ...memory,
      recurringErrors: updatedErrors,
    },
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Computes Hossam's complete A0 -> A1 -> A2 -> B1 -> B2 -> C1 Native Fluency progression,
 * seamlessly bridging the 12 core structured lessons into authentic B2 & C1 foreign
 * conversation videos/podcasts so progression never hits a dead end after B1.
 */
export function getFluencyRoadmapProgress(
  state: AppState,
): FluencyRoadmapProgress {
  const report = getLearnerProgressReport(state);
  const byCoreLevel = new Map(report.cefrBreakdown.map((s) => [s.level, s]));
  const watchedMap = state.watchedEpisodes ?? {};
  const completedVids = new Set(state.studyTelemetry?.completedVideoIds ?? []);
  const passedChecks = state.studyTelemetry?.postVideoChecks ?? {};

  const countTierVideosWatched = (resList: typeof CURRICULUM_RESOURCES): number => {
    let watched = 0;
    for (const res of resList) {
      const epsWatched = (watchedMap[res.id] ?? []).length;
      if (epsWatched > 0) {
        watched += epsWatched;
      } else if (completedVids.has(res.id) || passedChecks[res.id]?.passed) {
        watched += 1;
      }
    }
    return watched;
  };

  const tierStats: FluencyRoadmapTierStat[] = [];
  let prevCompleted = true;

  for (const desc of FLUENCY_PROGRESSION_TIERS) {
    const tierVideos = CURRICULUM_RESOURCES.filter(
      (r) => resolveVideoCefrLevel(r) === desc.level,
    );
    const totalVideosOrUnits = Math.max(1, tierVideos.length);
    const watchedVideoResources = tierVideos.filter(
      (r) =>
        (watchedMap[r.id] ?? []).length > 0 ||
        completedVids.has(r.id) ||
        Boolean(passedChecks[r.id]?.passed),
    ).length;

    const coreStat = byCoreLevel.get(desc.level);
    let completionPct = 0;
    let completed = false;
    let unlocked = prevCompleted;

    if (coreStat && coreStat.totalLessons > 0) {
      completionPct = coreStat.completionPct;
      completed = coreStat.completedLessons >= coreStat.totalLessons;
    } else {
      // B2 & C1 advance smoothly through native conversation engagement + post-video mastery
      const epScore = countTierVideosWatched(tierVideos);
      const resourcePct = Math.round((watchedVideoResources / totalVideosOrUnits) * 100);
      const episodeBoostPct = Math.min(100, epScore * 20);
      completionPct = Math.max(resourcePct, episodeBoostPct);
      completed = watchedVideoResources >= Math.min(3, totalVideosOrUnits) || epScore >= 5;
      // Always allow eager B1+ learners (or explicit B1-B2 / B2-C1 goal) to explore B2 early
      const b1Stat = byCoreLevel.get('B1');
      if (desc.level === 'B2' && b1Stat && b1Stat.completedLessons >= 1) {
        unlocked = true;
      }
    }

    // Recommend un-watched native conversation tier video first
    const unwatchedNative =
      tierVideos.find(
        (r) =>
          r.nativeConversationTier &&
          (watchedMap[r.id] ?? []).length === 0 &&
          !completedVids.has(r.id),
      ) ??
      tierVideos.find((r) => (watchedMap[r.id] ?? []).length === 0 && !completedVids.has(r.id)) ??
      CURRICULUM_RESOURCES.find((r) => desc.recommendedResourceIds.includes(r.id));

    tierStats.push({
      level: desc.level,
      titleAr: desc.titleAr,
      goalAr: desc.goalAr,
      unlocked: unlocked || desc.level === 'A0',
      completed,
      completionPct: Math.max(0, Math.min(100, completionPct)),
      videosCount: tierVideos.length,
      watchedCount: watchedVideoResources,
      recommendedResourceId: unwatchedNative?.id ?? desc.recommendedResourceIds[0],
    });

    prevCompleted = completed;
  }

  const activeTier =
    tierStats.find((t) => !t.completed) ?? tierStats[tierStats.length - 1];
  const overallFluencyPct = Math.round(
    tierStats.reduce((sum, t) => sum + t.completionPct, 0) / tierStats.length,
  );

  return {
    currentFluencyLevel: activeTier.level,
    currentFluencyLabelAr: CEFR_LEVEL_LABELS[activeTier.level],
    overallFluencyPct,
    tiers: tierStats,
    nextRecommendedResourceId: activeTier.recommendedResourceId,
  };
}

// ===========================================================================
// V2 Site-Wide Activity Telemetry, Live Video Watch Tracker & Plan Evolution
// ===========================================================================

export function recordSiteActivityEvent(
  state: AppState,
  event: Omit<ActivityEvent, 'id' | 'timestamp'> & {
    id?: string;
    timestamp?: string;
  },
): AppState {
  const cleanTitle = event.titleAr.trim();
  if (!cleanTitle) return state;

  const nowIso = event.timestamp ?? new Date().toISOString();
  const today = nowIso.slice(0, 10);
  const base = state.studyTelemetry ?? createEmptyStudyTelemetry(today);
  const prevEvents = base.recentEvents ?? [];

  // Collapse repeated tab_visit events to avoid flooding AI context
  if (event.kind === 'tab_visit' && prevEvents[0]?.kind === 'tab_visit' && prevEvents[0]?.routeTab === event.routeTab) {
    return state;
  }

  const nextEvent: ActivityEvent = {
    ...event,
    id: event.id ?? `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    titleAr: cleanTitle,
    timestamp: nowIso,
  };

  const nextDates = base.activeDates.includes(today)
    ? base.activeDates
    : [...base.activeDates, today].sort();

  return {
    ...state,
    studyTelemetry: {
      ...base,
      lastActiveDate: today,
      activeDates: nextDates,
      recentEvents: [nextEvent, ...prevEvents].slice(0, 40),
    },
    updatedAt: nowIso,
  };
}

export interface VideoWatchUpdateInput {
  resourceId: string;
  videoId?: string;
  titleAr: string;
  episodeIndex?: number;
  segmentId?: string;
  lastPositionSec: number;
  durationSec: number;
  deltaWatchedSeconds?: number;
  playbackRate?: number;
  ended?: boolean;
}

export function recordVideoWatchProgress(
  state: AppState,
  input: VideoWatchUpdateInput,
): AppState {
  const cleanResId = input.resourceId.trim();
  if (!cleanResId) return state;

  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);
  let nextState = state;
  const deltaSec = Math.max(0, Math.round(input.deltaWatchedSeconds ?? 0));
  if (deltaSec > 0) {
    nextState = recordActiveStudySeconds(nextState, 'video_books', deltaSec, today);
  }

  const base = nextState.studyTelemetry ?? createEmptyStudyTelemetry(today);
  const logs = base.videoWatchLogs ?? {};
  const existing = logs[cleanResId];

  const durationSec = Math.max(0, Math.round(input.durationSec || existing?.durationSec || 0));
  const lastPositionSec = Math.max(0, Math.round(input.lastPositionSec));
  const maxPositionSec = Math.max(lastPositionSec, existing?.maxPositionSec ?? 0);
  const computedPct = input.ended
    ? 100
    : durationSec > 0
      ? Math.min(100, Math.round((maxPositionSec / durationSec) * 100))
      : Math.min(100, existing?.watchPct ?? 0);
  const watchPct = Math.max(existing?.watchPct ?? 0, computedPct);
  const wasCompleted = (existing?.watchPct ?? 0) >= 80 || base.completedVideoIds.includes(cleanResId);
  const reachedCompletion = input.ended || watchPct >= 80;

  const updatedLog: VideoWatchRecord = {
    resourceId: cleanResId,
    videoId: input.videoId ?? existing?.videoId,
    titleAr: input.titleAr || existing?.titleAr || cleanResId,
    episodeIndex: input.episodeIndex ?? existing?.episodeIndex,
    segmentId: input.segmentId ?? existing?.segmentId,
    lastPositionSec,
    maxPositionSec,
    durationSec,
    watchedSeconds: (existing?.watchedSeconds ?? 0) + deltaSec,
    watchPct,
    playbackRate: input.playbackRate ?? existing?.playbackRate ?? 1,
    completedCount:
      (existing?.completedCount ?? 0) + (!wasCompleted && reachedCompletion ? 1 : 0),
    lastWatchedAt: nowIso,
  };

  let nextWatchedEpisodes = nextState.watchedEpisodes;
  if (reachedCompletion && typeof input.episodeIndex === 'number') {
    const prevEps = nextWatchedEpisodes[cleanResId] ?? [];
    if (!prevEps.includes(input.episodeIndex)) {
      nextWatchedEpisodes = {
        ...nextWatchedEpisodes,
        [cleanResId]: [...prevEps, input.episodeIndex].sort((a, b) => a - b),
      };
    }
  }

  let nextWatchedSegments = nextState.watchedSegments;
  if (reachedCompletion && input.segmentId) {
    const prevSegs = nextWatchedSegments[cleanResId] ?? [];
    if (!prevSegs.includes(input.segmentId)) {
      nextWatchedSegments = {
        ...nextWatchedSegments,
        [cleanResId]: [...prevSegs, input.segmentId],
      };
    }
  }

  const nextCompletedVideos = reachedCompletion
    ? Array.from(new Set([...base.completedVideoIds, cleanResId]))
    : base.completedVideoIds;

  const updatedTelemetry: StudyTelemetry = {
    ...base,
    completedVideoIds: nextCompletedVideos,
    videoWatchLogs: {
      ...logs,
      [cleanResId]: updatedLog,
    },
  };

  let out: AppState = {
    ...nextState,
    watchedEpisodes: nextWatchedEpisodes,
    watchedSegments: nextWatchedSegments,
    studyTelemetry: updatedTelemetry,
    xpPoints:
      (nextState.xpPoints ?? 0) + (!wasCompleted && reachedCompletion ? 25 : 0),
    updatedAt: nowIso,
  };

  // Record meaningful activity milestone event (completed or started/progressed)
  const prevTopEvent = (base.recentEvents ?? [])[0];
  const shouldLogCompleted = !wasCompleted && reachedCompletion;
  const shouldLogProgress =
    !shouldLogCompleted &&
    (prevTopEvent?.resourceId !== cleanResId || prevTopEvent?.kind !== 'video_progress');

  if (shouldLogCompleted || shouldLogProgress) {
    out = recordSiteActivityEvent(out, {
      kind: shouldLogCompleted ? 'video_completed' : 'video_progress',
      titleAr: shouldLogCompleted
        ? `أنهيت مشاهدة: ${updatedLog.titleAr}`
        : `تشاهد الآن: ${updatedLog.titleAr}`,
      detailAr: `${watchPct}% · ${Math.max(1, Math.round(updatedLog.watchedSeconds / 60))} دقيقة مشاهدة`,
      routeTab: 'studio',
      resourceId: cleanResId,
      scorePct: watchPct,
      durationSec: updatedLog.watchedSeconds,
    });
  }

  return out;
}

export function recordChallengeCompletion(
  state: AppState,
  challengeId: string,
  scorePct: number,
  xpReward = 30,
  titleAr?: string,
): AppState {
  const cleanId = challengeId.trim();
  if (!cleanId) return state;

  const cleanScore = Math.max(0, Math.min(100, Math.round(scorePct)));
  const nowIso = new Date().toISOString();
  const base =
    state.studyTelemetry ?? createEmptyStudyTelemetry(state.settings.currentDate);
  const alreadyCompleted = (base.completedChallengeIds ?? []).includes(cleanId);
  const prevBest = (base.challengeScores ?? {})[cleanId] ?? 0;

  let next = recordActiveStudySeconds(state, 'quizzes', 90, nowIso.slice(0, 10));
  const nextTelemetry =
    next.studyTelemetry ?? createEmptyStudyTelemetry(state.settings.currentDate);

  next = {
    ...next,
    studyTelemetry: {
      ...nextTelemetry,
      completedChallengeIds: Array.from(
        new Set([...(nextTelemetry.completedChallengeIds ?? []), cleanId]),
      ),
      challengeScores: {
        ...(nextTelemetry.challengeScores ?? {}),
        [cleanId]: Math.max(prevBest, cleanScore),
      },
    },
    xpPoints:
      (next.xpPoints ?? 0) +
      (!alreadyCompleted ? xpReward : cleanScore > prevBest ? 10 : 0),
    updatedAt: nowIso,
  };

  return recordSiteActivityEvent(next, {
    kind: 'challenge_completed',
    titleAr: titleAr ? `أنجزت التحدي: ${titleAr}` : `أكملت تحدياً تفاعلياً (${cleanId})`,
    detailAr: `النتيجة: ${cleanScore}%`,
    routeTab: 'studio',
    challengeId: cleanId,
    scorePct: cleanScore,
  });
}

export function recordExternalPlatformVisit(
  state: AppState,
  channelId: string,
  channelName: string,
): AppState {
  const cleanId = channelId.trim();
  if (!cleanId) return state;
  const nowIso = new Date().toISOString();
  const base =
    state.studyTelemetry ?? createEmptyStudyTelemetry(state.settings.currentDate);
  const hits = base.externalPlatformHits ?? {};
  const prev = hits[cleanId];

  const next: AppState = {
    ...state,
    studyTelemetry: {
      ...base,
      externalPlatformHits: {
        ...hits,
        [cleanId]: {
          clicks: (prev?.clicks ?? 0) + 1,
          lastVisitedAt: nowIso,
        },
      },
    },
    xpPoints: (state.xpPoints ?? 0) + (!prev ? 10 : 0),
    updatedAt: nowIso,
  };

  return recordSiteActivityEvent(next, {
    kind: 'platform_visit',
    titleAr: `فتحت منصة/تحدياً خارجياً: ${channelName}`,
    routeTab: 'studio',
    challengeId: cleanId,
  });
}

const LEVEL_PROGRESSION_CHAIN: EnglishLevel[] = [
  'A1-A2',
  'A2-B1',
  'B1-B2',
  'B2-C1',
];

export function analyzeProgressAndEvolvePlan(
  state: AppState,
): AiPlanEvolutionReport {
  const report = getLearnerProgressReport(state);
  const weak = analyzeWeakSpots(state);
  const fluency = getFluencyRoadmapProgress(state);
  const telemetry = state.studyTelemetry;
  const watchLogs = Object.values(telemetry?.videoWatchLogs ?? {}).sort((a, b) =>
    b.lastWatchedAt.localeCompare(a.lastWatchedAt),
  );
  const watchedEpTotal = Object.values(state.watchedEpisodes ?? {}).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  const completedVideoSet = new Set([
    ...(telemetry?.completedVideoIds ?? []),
    ...watchLogs.filter((l) => l.watchPct >= 80).map((l) => l.resourceId),
    ...Object.entries(state.watchedEpisodes ?? {})
      .filter(([, eps]) => eps.length > 0)
      .map(([id]) => id),
  ]);

  const totalWatchSeconds =
    watchLogs.reduce((sum, l) => sum + l.watchedSeconds, 0) +
    (telemetry?.byBucketSeconds?.video_books ?? 0);
  const watchedMinutesTotal = Math.round(totalWatchSeconds / 60);
  const completedChallengeIds = new Set(telemetry?.completedChallengeIds ?? []);
  const recentEvents = telemetry?.recentEvents ?? [];

  const currentLevel = state.settings.currentLevel ?? 'A1-A2';
  const currentIdx = LEVEL_PROGRESSION_CHAIN.indexOf(currentLevel);
  let suggestedNextLevel: EnglishLevel | undefined;
  let shouldUpgradeLevel = false;
  let upgradeReasonAr =
    'مستواك الحالي متوازن مع الخطة؛ استمر في مشاهدة الفيديوهات وحل التحديات لتفتح الترقية التلقائية التالية.';

  if (currentLevel === 'A1-A2') {
    const a0a1Stat = report.cefrBreakdown
      .filter((c) => c.level === 'A0' || c.level === 'A1')
      .reduce((sum, c) => sum + c.completedLessons, 0);
    if (
      a0a1Stat >= 5 ||
      report.unlockedStepNumber >= 7 ||
      (completedVideoSet.size >= 4 && report.overallSuccessRatePct >= 75)
    ) {
      shouldUpgradeLevel = true;
      suggestedNextLevel = 'A2-B1';
      upgradeReasonAr =
        'أتقنت الأساسيات الأولى ومشاهدة الفيديوهات بنسبة قوية؛ الخطة جاهزة للترقية إلى A2-B1 لتكثيف الحوارات الواقعية مع الأجانب.';
    }
  } else if (currentLevel === 'A2-B1') {
    if (
      report.completedStepsCount >= 10 ||
      report.unlockedStepNumber >= 11 ||
      (completedVideoSet.size >= 8 && fluency.overallFluencyPct >= 50)
    ) {
      shouldUpgradeLevel = true;
      suggestedNextLevel = 'B1-B2';
      upgradeReasonAr =
        'قطعت مسافة ممتازة في حوارات الحياة اليومية؛ نوصي بالانتقال إلى B1-B2 لإدخال بودكاست الأجانب السريع ومقابلات العمل.';
    }
  } else if (currentLevel === 'B1-B2' && currentIdx >= 0) {
    const b2Tier = fluency.tiers.find((t) => t.level === 'B2');
    if (
      (report.completedStepsCount >= 12 && (b2Tier?.watchedCount ?? 0) >= 2) ||
      (completedVideoSet.size >= 14 && report.overallSuccessRatePct >= 82)
    ) {
      shouldUpgradeLevel = true;
      suggestedNextLevel = 'B2-C1';
      upgradeReasonAr =
        'أداؤك وصل لعتبة الطلاقة المتقدمة؛ حان وقت الانتقال إلى B2-C1 (بودكاست C1 غير المكتوب وTED وتحليل التقنية والأعمال).';
    }
  }

  const latestWatchedTitles = watchLogs
    .slice(0, 3)
    .map((l) => `${l.titleAr} (${l.watchPct}%)`);
  const watchedVideosSummaryAr =
    latestWatchedTitles.length > 0
      ? `تم رصد ${completedVideoSet.size} مورد فيديو مكتمل (${watchedEpTotal} حلقة) — آخر ما شاهدته: ${latestWatchedTitles.join('، ')}.`
      : completedVideoSet.size > 0
        ? `تم تسجيل ${completedVideoSet.size} مورد فيديو (${watchedEpTotal} حلقة مكتملة).`
        : 'لم تبدأ مشاهدة فيديو مسجل بعد — شغّل أول فيديو في الاستوديو وسيبدأ AI تتبع الدقيقة ونسبة الإنجاز تلقائياً.';

  const pendingChallenge =
    DAILY_MICRO_CHALLENGES.find(
      (c) =>
        !completedChallengeIds.has(c.id) &&
        c.learningGoals.includes(state.settings.learningGoal),
    ) ??
    DAILY_MICRO_CHALLENGES.find((c) => !completedChallengeIds.has(c.id)) ??
    DAILY_MICRO_CHALLENGES[0];

  const allVideos = [...CURRICULUM_RESOURCES, ...(state.customResources ?? [])];
  const recommendedVideo =
    allVideos.find(
      (v) =>
        !completedVideoSet.has(v.id) &&
        (watchLogs.some((l) => l.resourceId === v.id && l.watchPct < 80) ||
          getResourcePlanFit(v, state.settings).score >= 78),
    ) ?? allVideos[0];

  const goalShort =
    LEARNING_GOAL_METADATA[state.settings.learningGoal]?.shortAr ??
    state.settings.learningGoal;
  const observedSummaryAr = `يتابع المعلم الذكي تقدمك عبر الموقع (${recentEvents.length} نشاطاً مسجلاً، ${completedVideoSet.size} فيديو، ${completedChallengeIds.size} تحدياً تفاعلياً، و${report.completedStepsCount}/${report.totalStepsCount} دروس متقنة في خطة ${goalShort}).`;

  const highlights: string[] = [];
  if (watchLogs[0]) {
    highlights.push(
      `فيديو نشط: ${watchLogs[0].titleAr} — وصلت إلى ${watchLogs[0].watchPct}%`,
    );
  }
  if (completedChallengeIds.size > 0) {
    highlights.push(`تحديات تفاعلية منجزة: ${completedChallengeIds.size}`);
  }
  for (const ev of recentEvents.slice(0, 3)) {
    highlights.push(ev.detailAr ? `${ev.titleAr} (${ev.detailAr})` : ev.titleAr);
  }
  if (highlights.length === 0) {
    highlights.push('كل نقرة، مشاهدة فيديو، تحدٍ، أو تدريب نطق تسجل تلقائياً لتحديث خطتك.');
  }

  return {
    observedSummaryAr,
    watchedVideosSummaryAr,
    completedVideosCount: completedVideoSet.size,
    watchedMinutesTotal,
    completedChallengesCount: completedChallengeIds.size,
    recentEventsCount: recentEvents.length,
    shouldUpgradeLevel,
    suggestedNextLevel,
    upgradeReasonAr,
    focusPillarsAr: [
      ...weak.weakAreasAr.slice(0, 2),
      ...(pendingChallenge ? [`تحدي مقترح: ${pendingChallenge.titleAr}`] : []),
    ].slice(0, 3),
    recommendedChallengeId: pendingChallenge?.id,
    recommendedVideoId: recommendedVideo?.id,
    activityHighlightsAr: Array.from(new Set(highlights)).slice(0, 4),
  };
}

export function applyPlanEvolution(state: AppState): {
  state: AppState;
  evolved: boolean;
  summaryAr: string;
  nextLevel?: EnglishLevel;
} {
  const analysis = analyzeProgressAndEvolvePlan(state);
  const nextLevel =
    analysis.shouldUpgradeLevel && analysis.suggestedNextLevel
      ? analysis.suggestedNextLevel
      : state.settings.currentLevel;

  const nextSettingsPatch: Partial<UserSettings> = {
    currentLevel: nextLevel,
    lockActiveTracks: false,
  };
  const nextIds = getRecommendedTrackIdsForPlan(
    { ...state.settings, ...nextSettingsPatch },
    [...CURRICULUM_RESOURCES, ...(state.customResources ?? [])],
  );
  nextSettingsPatch.activeTrackIds = nextIds;

  const rescheduled = updateSettingsAndRebalance(state, nextSettingsPatch);
  const summaryAr = analysis.shouldUpgradeLevel && analysis.suggestedNextLevel
    ? `تمت ترقية خطتك تلقائياً إلى مستوى ${analysis.suggestedNextLevel} وتحديث مصادر اليوتيوب والمنصات (${nextIds.length} مساراً نشطاً)!`
    : `تم تطوير وتحديث مصادر خطتك الحالية (${nextLevel}) استناداً إلى آخر نشاطك (${analysis.completedVideosCount} فيديو، ${analysis.completedChallengesCount} تحدٍ).`;

  const updatedState = recordSiteActivityEvent(rescheduled.state, {
    kind: 'plan_evolved',
    titleAr: summaryAr,
    routeTab: 'today',
  });

  return {
    state: updatedState,
    evolved: Boolean(analysis.shouldUpgradeLevel && analysis.suggestedNextLevel),
    summaryAr,
    nextLevel,
  };
}

// ===========================================================================
// V5 Intelligent Placement Test & Live-Progress Task Reordering Engine
// ===========================================================================

export const SMART_PLACEMENT_QUESTIONS: PlacementDiagnosticQuestion[] = [
  {
    id: 'pl-q1-a0-alphabet',
    order: 1,
    cefrTarget: 'A0',
    skillTag: 'alphabet_sounds',
    promptAr: 'السؤال ١: الحروف المتحركة الأساسية (Vowels)',
    promptEn: 'Which 5 letters are the core English vowels?',
    hintAr: 'هي الحروف الخمسة التي تشبه التشكيل في نطق الكلمات الإنجليزية.',
    options: ['A, E, I, O, U', 'B, C, D, F, G', 'M, N, P, R, S'],
    correctIndex: 0,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'الحروف المتحركة الخمسة هي A, E, I, O, U وتتحكم في فتح ومدّ نطق الكلمات.',
  },
  {
    id: 'pl-q2-a0-vocab',
    order: 2,
    cefrTarget: 'A0',
    skillTag: 'basic_vocab',
    promptAr: 'السؤال ٢: اختر الكلمة الإنجليزية التي معناها «كتاب»:',
    promptEn: 'Choose the correct English starter word matching the Arabic meaning above:',
    hintAr: 'كلمة تبدأ بصوت /b/ ونتعلمها في الدرس الأول.',
    options: ['Book', 'Ball', 'Bag'],
    correctIndex: 0,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'Book تعني كتاب، بينما Ball كرة وBag حقيبة.',
  },
  {
    id: 'pl-q3-a1-tobe',
    order: 3,
    cefrTarget: 'A1',
    skillTag: 'pronouns_to_be',
    promptAr: 'السؤال ٣: الضمائر وفعل الكينونة (Verb to be)',
    promptEn: "Choose the correct verb: 'She ___ a student.'",
    hintAr: 'الضمير المفرد She يأخذ فعل الكينونة الخاص بالمفرد.',
    options: ['am', 'is', 'are'],
    correctIndex: 1,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'مع He و She و It نستخدم is دائماً، ومع I نستخدم am، ومع You/We/They نستخدم are.',
  },
  {
    id: 'pl-q4-a1-present',
    order: 4,
    cefrTarget: 'A1',
    skillTag: 'present_simple',
    promptAr: 'السؤال ٤: المضارع البسيط والسؤال بـ Do / Does',
    promptEn: "Choose the correct question starter: '___ he work in Cairo?'",
    hintAr: 'مع الفاعل المفرد he والفعل الأساسي work نستخدم أداة السؤال المناسبة.',
    options: ['Do', 'Does', 'Is'],
    correctIndex: 1,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'للسؤال عن فعل أساسي (work) مع he أو she نستخدم Does وليس Do أو Is.',
  },
  {
    id: 'pl-q5-a2-past',
    order: 5,
    cefrTarget: 'A2',
    skillTag: 'past_simple',
    promptAr: 'السؤال ٥: الأفعال الشاذة في الماضي البسيط',
    promptEn: "What is the past tense of 'go' in 'Yesterday I ___ to work'?",
    hintAr: 'الفعل go من الأفعال الشاذة في الماضي ولا يأخذ -ed.',
    options: ['goed', 'went', 'gone'],
    correctIndex: 1,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'الماضي البسيط من go هو went، أما gone فهي التصريف الثالث.',
  },
  {
    id: 'pl-q6-b1-connectors',
    order: 6,
    cefrTarget: 'B1',
    skillTag: 'connectors',
    promptAr: 'السؤال ٦: أدوات الربط والتعبير عن التناقض',
    promptEn: "Complete naturally: '___ it was raining, we walked to the meeting.'",
    hintAr: 'نحتاج أداة ربط تأتي قبل جملة كاملة (فاعل + فعل) بمعنى «بالرغم من».',
    options: ['Because', 'Although', 'Despite of'],
    correctIndex: 1,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'Although تتبعها جملة كاملة للتعبير عن التناقض، بينما Despite لا تأخذ of.',
  },
  {
    id: 'pl-q7-b1-listening',
    order: 7,
    cefrTarget: 'B1',
    skillTag: 'listening_comprehension',
    promptAr: 'السؤال ٧: فهم الكلام السريع المترابط (Connected Speech)',
    promptEn: "In natural spoken English, what does 'Couldja send me the file?' mean?",
    hintAr: 'في الكلام السريع يندمج صوت /d/ في could مع /j/ في you.',
    options: [
      'Did you send the file yesterday?',
      'Could you send me the file?',
      'Should I delete the file?',
    ],
    correctIndex: 1,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'يدمج المتحدثون الأصليون Could + you إلى Couldja في الكلام الطبيعي السريع.',
  },
  {
    id: 'pl-q8-b2-fluency',
    order: 8,
    cefrTarget: 'B2',
    skillTag: 'fluency_modal',
    promptAr: 'السؤال ٨: الطلاقة المهنية والمبني للمجهول (B2)',
    promptEn: "Choose the accurate B2 sentence: 'The final report ___ submitted by Friday.'",
    hintAr: 'التقرير يُقدَّم (مبني للمجهول) بعد الفعل الناقص must.',
    options: ['must be', 'must', 'must is'],
    correctIndex: 0,
    unknownLabelAr: 'لا أعرف / ابدأ من الصفر',
    explanationAr: 'بعد الأفعال الناقصة مثل must في المبني للمجهول نستخدم be + التصريف الثالث: must be submitted.',
  },
];

interface TaskReorderScore {
  score: number;
  reasonAr?: string;
  priority?: TaskPriority;
}

function reorderIncompleteTasksByScorer(
  tasks: StudyTask[],
  scoreTask: (task: StudyTask) => TaskReorderScore,
): StudyTask[] {
  const completed: StudyTask[] = [];
  const incomplete: StudyTask[] = [];

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed.push(task);
    } else {
      incomplete.push(task);
    }
  }

  if (incomplete.length <= 1) {
    return sortTasksChronologically(tasks);
  }

  const orderedSlots = [...incomplete]
    .sort((a, b) => {
      if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
      const slotDiff = SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot);
      if (slotDiff !== 0) return slotDiff;
      return a.id.localeCompare(b.id);
    })
    .map((t) => ({
      dayIndex: t.dayIndex,
      scheduledDate: t.scheduledDate,
      slot: t.slot,
    }));

  const scored = incomplete
    .map((task) => {
      const meta = scoreTask(task);
      const effectivePriority = meta.priority ?? task.priority;
      return {
        task,
        score: meta.score,
        reasonAr: meta.reasonAr,
        effectivePriority,
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const prioDiff =
        PRIORITY_WEIGHT[a.effectivePriority] - PRIORITY_WEIGHT[b.effectivePriority];
      if (prioDiff !== 0) return prioDiff;
      const kindDiff = KIND_ORDER[a.task.kind] - KIND_ORDER[b.task.kind];
      if (kindDiff !== 0) return kindDiff;
      return a.task.id.localeCompare(b.task.id);
    });

  const reassigned = scored.map((entry, idx) => {
    const slotTarget = orderedSlots[idx];
    const nextScore = Math.max(0, Math.min(100, Math.round(entry.score)));
    return {
      ...entry.task,
      dayIndex: slotTarget.dayIndex,
      scheduledDate: slotTarget.scheduledDate,
      slot: slotTarget.slot,
      priority: entry.effectivePriority,
      planSuitabilityScore: nextScore,
      planMatchReasonAr: entry.reasonAr ?? entry.task.planMatchReasonAr,
    };
  });

  return sortTasksChronologically([...completed, ...reassigned]);
}

const PLACEMENT_AUTO_VERIFIED_TAG = 'placement-auto-verified';

function applyStartingStepUnlock(
  state: AppState,
  startingLessonOrder: number,
  markAllCoreDone: boolean,
): Pick<AppState, 'completedLessonIds' | 'aiVerifiedLessons'> {
  const ordered = [...INTERACTIVE_LESSONS].sort((a, b) => a.orderIndex - b.orderIndex);
  const completedSet = new Set(state.completedLessonIds ?? []);
  const verifiedMap: Record<string, AiLessonVerification> = {
    ...(state.aiVerifiedLessons ?? {}),
  };

  for (const lesson of ordered) {
    const existing = verifiedMap[lesson.id];
    const isPlacementAuto =
      existing?.studentAnswerEn === PLACEMENT_AUTO_VERIFIED_TAG;
    const shouldPreVerify =
      markAllCoreDone || lesson.orderIndex < startingLessonOrder;

    if (shouldPreVerify) {
      completedSet.add(lesson.id);
      if (!existing?.passed) {
        verifiedMap[lesson.id] = {
          lessonId: lesson.id,
          passed: true,
          scorePct: 85,
          feedbackAr:
            'تم اجتياز هذه الخطوة تلقائياً بناءً على إجاباتك الصحيحة في اختبار تحديد المستوى الذكي.',
          correctedEn: lesson.correctFormEn,
          studentAnswerEn: PLACEMENT_AUTO_VERIFIED_TAG,
          verifiedAt: new Date().toISOString(),
        };
      }
    } else if (isPlacementAuto) {
      delete verifiedMap[lesson.id];
      completedSet.delete(lesson.id);
    }
  }

  return {
    completedLessonIds: Array.from(completedSet),
    aiVerifiedLessons: verifiedMap,
  };
}

export function sanitizePlacementDiagnosticResult(
  raw: unknown,
): PlacementDiagnosticResult | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const validBands: EnglishLevel[] = ['A1-A2', 'A2-B1', 'B1-B2', 'B2-C1'];
  const validCefrs: CefrLevel[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
  const detectedBand = validBands.includes(obj.detectedBand as EnglishLevel)
    ? (obj.detectedBand as EnglishLevel)
    : 'A1-A2';
  const detectedCefr = validCefrs.includes(obj.detectedCefr as CefrLevel)
    ? (obj.detectedCefr as CefrLevel)
    : 'A0';
  if (typeof obj.diagnosisSummaryAr !== 'string') return undefined;

  return {
    completedAt:
      typeof obj.completedAt === 'string'
        ? obj.completedAt
        : new Date().toISOString(),
    detectedBand,
    detectedCefr,
    startingLessonOrder:
      typeof obj.startingLessonOrder === 'number' &&
      Number.isFinite(obj.startingLessonOrder)
        ? Math.max(1, Math.min(12, Math.round(obj.startingLessonOrder)))
        : 1,
    firstWeaknessQuestionId:
      typeof obj.firstWeaknessQuestionId === 'string'
        ? obj.firstWeaknessQuestionId
        : undefined,
    correctCount:
      typeof obj.correctCount === 'number' && Number.isFinite(obj.correctCount)
        ? Math.max(0, Math.round(obj.correctCount))
        : 0,
    unknownCount:
      typeof obj.unknownCount === 'number' && Number.isFinite(obj.unknownCount)
        ? Math.max(0, Math.round(obj.unknownCount))
        : 0,
    totalQuestions:
      typeof obj.totalQuestions === 'number' && Number.isFinite(obj.totalQuestions)
        ? Math.max(1, Math.round(obj.totalQuestions))
        : SMART_PLACEMENT_QUESTIONS.length,
    recommendedFocusAr:
      typeof obj.recommendedFocusAr === 'string' ? obj.recommendedFocusAr : '',
    diagnosisSummaryAr: obj.diagnosisSummaryAr,
    prioritizedTrackIds: Array.isArray(obj.prioritizedTrackIds)
      ? obj.prioritizedTrackIds.filter((id): id is string => typeof id === 'string')
      : [],
  };
}

/**
 * Evaluates the 8-question Smart Placement Test, determines Hossam's exact starting CEFR
 * band & lesson step, activates matched tracks, and intelligently reorders incomplete
 * schedule tasks (putting A0 phonics/alphabet/Murad/Taleek FIRST when needed, or
 * listening/fluency FIRST for higher levels).
 */
export function evaluatePlacementAndReorderPlan(
  state: AppState,
  answers: Record<string, number | 'unknown'>,
): { nextState: AppState; result: PlacementDiagnosticResult } {
  let correctCount = 0;
  let unknownCount = 0;
  let firstWeakness: PlacementDiagnosticQuestion | undefined;

  for (const q of SMART_PLACEMENT_QUESTIONS) {
    const ans = answers[q.id];
    if (ans === q.correctIndex) {
      correctCount += 1;
    } else {
      if (ans === 'unknown' || ans === undefined) {
        unknownCount += 1;
      }
      if (!firstWeakness) {
        firstWeakness = q;
      }
    }
  }

  let detectedBand: EnglishLevel = 'B2-C1';
  let detectedCefr: CefrLevel = 'B2';
  let startingLessonOrder = 12;
  let markAllCoreDone = false;
  let recommendedFocusAr =
    'طلاقة متقدمة: استماع أصلي غير مكتوب، بودكاست احترافي، وتواصل العمل والأعمال';
  let prioritizedTrackIds: string[] = [
    'res-all-ears-english-b2',
    'res-vanessa-fast-native-b2',
    'res-lucy-advanced-c1',
    'res-ted-mastery-c1',
    'res-bbc-6min-english',
    'res-engvid-business-work',
  ];

  if (!firstWeakness) {
    detectedBand = 'B2-C1';
    detectedCefr = 'B2';
    startingLessonOrder = 12;
    markAllCoreDone = true;
    recommendedFocusAr =
      'أجبت عن كل الأسئلة بدقة! تركيزك الآن على البودكاست الأصلي السريع، TED، وإنجليزية العمل المتقدمة (B2-C1).';
  } else if (
    firstWeakness.id === 'pl-q1-a0-alphabet' ||
    firstWeakness.id === 'pl-q2-a0-vocab'
  ) {
    detectedBand = 'A1-A2';
    detectedCefr = 'A0';
    startingLessonOrder = 1;
    recommendedFocusAr =
      'التأسيس الهادئ من الصفر (A0): أصوات الحروف A-Z، المتحرك والساكن، والكلمات المفردة الأولى مع زأمريكان إنجلش وطليق ومراد.';
    prioritizedTrackIds = [
      'res-zamerican-letters',
      'res-zamerican-phonetics',
      'res-taleek-a0-foundations',
      'res-murad-highyield',
      'res-rachel-alphabet',
      'res-zamerican-reading',
    ];
  } else if (firstWeakness.id === 'pl-q3-a1-tobe') {
    detectedBand = 'A1-A2';
    detectedCefr = 'A1';
    startingLessonOrder = 3;
    recommendedFocusAr =
      'تقوية الضمائر وفعل الكينونة (am/is/are) والأدوات ثم الانطلاق في جمل المضارع البسيط.';
    prioritizedTrackIds = [
      'res-taleek-a0-foundations',
      'res-zamerican-grammar',
      'res-murad-highyield',
      'res-zamerican-phonetics',
      'res-voa-lets-learn-1',
    ];
  } else if (firstWeakness.id === 'pl-q4-a1-present') {
    detectedBand = 'A1-A2';
    detectedCefr = 'A1';
    startingLessonOrder = 5;
    recommendedFocusAr =
      'المضارع البسيط (Do/Does)، حروف الجر، وتنمية أذن الاستماع الأولية بمستوى A1.';
    prioritizedTrackIds = [
      'res-zamerican-grammar',
      'res-zamerican-listening',
      'res-bbc-tim-pronunciation',
      'res-murad-highyield',
      'res-easy-english-slow',
    ];
  } else if (firstWeakness.id === 'pl-q5-a2-past') {
    detectedBand = 'A2-B1';
    detectedCefr = 'A2';
    startingLessonOrder = 8;
    recommendedFocusAr =
      'الماضي البسيط والأفعال الشاذة، محادثات المواقف اليومية، والاستماع المتدرج (A2).';
    prioritizedTrackIds = [
      'res-zamerican-conversation',
      'res-zamerican-listening',
      'res-bbc-real-easy-conversations',
      'res-vanessa-slow-conversation',
      'res-murad-conversations',
    ];
  } else if (
    firstWeakness.id === 'pl-q6-b1-connectors' ||
    firstWeakness.id === 'pl-q7-b1-listening'
  ) {
    detectedBand = 'B1-B2';
    detectedCefr = 'B1';
    startingLessonOrder = 11;
    recommendedFocusAr =
      'أدوات الربط المتقدمة، فهم الكلام المترابط السريع (Connected Speech)، والمحادثات الواقعية B1.';
    prioritizedTrackIds = [
      'res-bbc-6min-english',
      'res-vanessa-speakwithme',
      'res-ahmad-yaghi-100h',
      'res-mmmenglish-small-talk',
      'res-reallife-native-fluency',
    ];
  } else {
    // Missed Q8 (B2) after passing A0..B1
    detectedBand = 'B1-B2';
    detectedCefr = 'B2';
    startingLessonOrder = 12;
    recommendedFocusAr =
      'إتقان المضارع التام والانتقال إلى الطلاقة المهنية والبودكاست الأصلي (B1 -> B2).';
    prioritizedTrackIds = [
      'res-all-ears-english-b2',
      'res-bbc-6min-english',
      'res-vanessa-speakwithme',
      'res-engvid-business-work',
      'res-ahmad-yaghi-100h',
    ];
  }

  const allResources = getAllAvailableResources(state.customResources);
  const availableIdSet = new Set(allResources.map((r) => r.id));
  const validPriorityIds = prioritizedTrackIds.filter((id) => availableIdSet.has(id));
  const baseRecommended = getRecommendedTrackIdsForPlan(
    { ...state.settings, currentLevel: detectedBand },
    allResources,
  );
  const customIds = (state.customResources ?? []).map((r) => r.id);
  const mergedTrackIds = Array.from(
    new Set([...validPriorityIds, ...baseRecommended, ...customIds]),
  );

  const rebalanced = updateSettingsAndRebalance(state, {
    currentLevel: detectedBand,
    activeTrackIds: mergedTrackIds,
    lockActiveTracks: false,
  });

  const priorityRankMap = new Map<string, number>();
  validPriorityIds.forEach((id, idx) => {
    priorityRankMap.set(id, idx);
  });

  const reorderedTasks = reorderIncompleteTasksByScorer(
    rebalanced.state.tasks,
    (task) => {
      const res = task.resourceId
        ? allResources.find((r) => r.id === task.resourceId)
        : undefined;
      const baseFit = res
        ? getResourcePlanFit(res, rebalanced.state.settings).score
        : (task.planSuitabilityScore ?? 72);
      const priorityIdx = task.resourceId
        ? priorityRankMap.get(task.resourceId)
        : undefined;

      let boost = 0;
      let reasonAr = task.planMatchReasonAr;
      let nextPriority = task.priority;

      if (priorityIdx !== undefined) {
        boost += 48 - priorityIdx * 5;
        nextPriority = priorityIdx < 3 ? 'critical' : 'high';
        reasonAr =
          detectedCefr === 'A0'
            ? `أولوية التأسيس من الصفر (ترتيب #${priorityIdx + 1} بناءً على اختبار المستوى)`
            : `أولوية مسارك المشخّص ${detectedCefr} (ترتيب #${priorityIdx + 1})`;
      }

      if (detectedCefr === 'A0') {
        const isA0Foundation =
          task.id.includes('day1') ||
          task.id.includes('a0') ||
          res?.cefrLevel === 'A0' ||
          res?.category === 'phonetics' ||
          res?.category === 'foundation';
        const isAdvancedNative =
          res?.cefrLevel === 'B2' ||
          res?.cefrLevel === 'C1' ||
          res?.nativeConversationTier;

        if (isA0Foundation) {
          boost += 26;
          if (!reasonAr || priorityIdx === undefined) {
            reasonAr = 'تأسيس الحروف والأصوات والكلمات الأولى في بداية جدولك';
          }
        } else if (isAdvancedNative) {
          boost -= 38;
        }
      } else {
        const isListeningOrFluency =
          res?.category === 'listening' ||
          res?.category === 'conversation' ||
          res?.category === 'shadowing' ||
          res?.nativeConversationTier ||
          task.kind === 'practice';
        if (isListeningOrFluency) {
          boost += 18;
          if (!reasonAr || priorityIdx === undefined) {
            reasonAr = `تعزيز الاستماع والطلاقة لمستوى ${detectedCefr}`;
          }
        }
        if (res?.cefrLevel === 'A0' && (detectedCefr === 'A2' || detectedCefr === 'B1' || detectedCefr === 'B2')) {
          boost -= 25;
        }
      }

      return {
        score: baseFit + boost,
        reasonAr,
        priority: nextPriority,
      };
    },
  );

  const unlockedPatch = applyStartingStepUnlock(
    rebalanced.state,
    startingLessonOrder,
    markAllCoreDone,
  );

  const diagnosisSummaryAr = !firstWeakness
    ? `ممتاز! أجبت عن جميع الأسئلة (${correctCount}/${SMART_PLACEMENT_QUESTIONS.length}) بنجاح — تم ضبط خطتك على ${detectedBand} وتقديم مسارات الطلاقة والاستماع المتقدمة في المقدمة.`
    : `نتيجة التشخيص (${correctCount}/${SMART_PLACEMENT_QUESTIONS.length}): نقطة البداية الأنسب لك هي مستوى ${detectedCefr} (الدرس ${startingLessonOrder} · حزمة ${detectedBand}). ${recommendedFocusAr}`;

  const nowIso = new Date().toISOString();
  const result: PlacementDiagnosticResult = {
    completedAt: nowIso,
    detectedBand,
    detectedCefr,
    startingLessonOrder,
    firstWeaknessQuestionId: firstWeakness?.id,
    correctCount,
    unknownCount,
    totalQuestions: SMART_PLACEMENT_QUESTIONS.length,
    recommendedFocusAr,
    diagnosisSummaryAr,
    prioritizedTrackIds: validPriorityIds,
  };

  const brainDecision: AiBrainPlanDecision = {
    reasoningAr: diagnosisSummaryAr,
    headlineAr: `خطة ذكية مخصّصة من اختبار المستوى (${detectedCefr} · الخطوة ${startingLessonOrder})`,
    difficultyAdjustment:
      detectedCefr === 'A0' ? 'ease' : detectedCefr === 'B1' || detectedCefr === 'B2' ? 'accelerate' : 'steady',
    focusDomainAr: recommendedFocusAr,
    newAdaptiveTasks: [],
    highlightTipAr:
      detectedCefr === 'A0'
        ? 'تم وضع الحروف والأصوات وزأمريكان إنجلش وطليق ومراد في بداية الأيام الأولى — لا داعي للاستعجال.'
        : `تم فتح الدروس حتى الخطوة ${startingLessonOrder} وتقديم الاستماع والطلاقة في مقدمة جدولك.`,
    providerId: 'local',
    model: 'placement-rebalancer-v1',
    usedFallback: true,
    createdAt: nowIso,
  };

  let nextState: AppState = {
    ...rebalanced.state,
    tasks: reorderedTasks,
    completedLessonIds: unlockedPatch.completedLessonIds,
    aiVerifiedLessons: unlockedPatch.aiVerifiedLessons,
    placementResult: result,
    lastAiBrainDecision: brainDecision,
    smartPlanNotesAr: [
      diagnosisSummaryAr,
      ...(rebalanced.state.smartPlanNotesAr ?? []).slice(0, 3),
    ],
    updatedAt: nowIso,
  };

  nextState = recordSiteActivityEvent(nextState, {
    kind: 'plan_evolved',
    titleAr: `إعادة ضبط الخطة عبر اختبار المستوى: ${detectedCefr} (خطوة ${startingLessonOrder})`,
    detailAr: `${correctCount}/${SMART_PLACEMENT_QUESTIONS.length} إجابات صحيحة`,
    routeTab: 'today',
  });

  return { nextState, result };
}

/**
 * Inspects real learner telemetry (`videoWatchLogs`, `completedChallengeIds`,
 * `quizProgress`, `pronunciationScores`, and `lessonGates`) to non-randomly
 * reorder upcoming incomplete tasks so weak skills and in-progress items appear first.
 */
export function reorderPlanByLiveProgress(
  state: AppState,
): { nextState: AppState; summaryAr: string } {
  const telemetry = state.studyTelemetry;
  const watchLogs = telemetry?.videoWatchLogs ?? {};
  const completedVideos = new Set(telemetry?.completedVideoIds ?? []);
  const completedChallenges = new Set(telemetry?.completedChallengeIds ?? []);
  const challengeScores = telemetry?.challengeScores ?? {};
  const quizProgress = state.quizProgress ?? {};
  const pronScores = state.pronunciationScores ?? {};
  const lessonGates = state.lessonGates ?? {};

  const inProgressResourceIds = new Set<string>();
  const finishedResourceIds = new Set<string>(completedVideos);
  for (const [resId, log] of Object.entries(watchLogs)) {
    if (log.watchPct >= 80) {
      finishedResourceIds.add(resId);
    } else if (log.watchPct > 0) {
      inProgressResourceIds.add(resId);
    }
  }

  const weakQuizIds = new Set<string>();
  const weakQuizResourceIds = new Set<string>();
  const masteredQuizIds = new Set<string>();
  const quizMap = new Map(QUIZZES.map((q) => [q.id, q]));

  for (const [qid, qp] of Object.entries(quizProgress)) {
    const qMeta = quizMap.get(qid);
    if (qp.attemptsCount > 0 && (qp.bestScorePct < 75 || qp.wrongQuestionIds.length > 0)) {
      weakQuizIds.add(qid);
      qMeta?.relatedResourceIds?.forEach((rid) => weakQuizResourceIds.add(rid));
    } else if (qp.completed && qp.bestScorePct >= 85) {
      masteredQuizIds.add(qid);
    }
  }

  // Inspect pronunciationScores
  const pronEntries = Object.entries(pronScores);
  const lowPronCount = pronEntries.filter(([, score]) => score < 75).length;
  const avgPronScore =
    pronEntries.length > 0
      ? pronEntries.reduce((sum, [, score]) => sum + score, 0) / pronEntries.length
      : 0;
  const needsPronunciationBoost = lowPronCount > 0 || (pronEntries.length > 0 && avgPronScore < 75);

  // Inspect completedChallengeIds & challengeScores
  const weakChallengeSkills = new Set<string>();
  for (const ch of DAILY_MICRO_CHALLENGES) {
    const done = completedChallenges.has(ch.id);
    const chScore = challengeScores[ch.id];
    if (done && typeof chScore === 'number' && chScore < 80) {
      weakChallengeSkills.add(ch.cefrLevel);
    }
  }
  const hasStrongChallenges =
    completedChallenges.size >= 3 &&
    Array.from(completedChallenges).every((id) => (challengeScores[id] ?? 100) >= 80);

  // Inspect lessonGates (boost active unfinished lesson's resource/quiz, advance past passed A0 gates)
  const activeGateResourceIds = new Set<string>();
  const activeGateQuizIds = new Set<string>();
  let passedA0GatesCount = 0;

  for (const lesson of INTERACTIVE_LESSONS) {
    const gate = lessonGates[lesson.id];
    if (!gate) continue;
    if (lesson.cefrLevel === 'A0' && gate.quizPassed && gate.discussionPassed) {
      passedA0GatesCount += 1;
    }
    const startedNotFinished =
      (gate.videoWatchedPct > 0 ||
        gate.videoCheckpointsPassed.length > 0 ||
        gate.workbookStudied) &&
      !gate.quizPassed;
    if (startedNotFinished) {
      if (lesson.linkedResourceId) activeGateResourceIds.add(lesson.linkedResourceId);
      if (lesson.linkedQuizId) activeGateQuizIds.add(lesson.linkedQuizId);
    }
  }

  const allResources = getAllAvailableResources(state.customResources);
  const resourcesById = new Map(allResources.map((r) => [r.id, r]));
  const incompleteCount = state.tasks.filter((t) => t.status !== 'completed').length;

  if (incompleteCount === 0) {
    return {
      nextState: state,
      summaryAr: 'جميع المهام الحالية في جدولك مكتملة بالفعل — لا توجد مهام غير منجزة لإعادة ترتيبها.',
    };
  }

  const signalReasons: string[] = [];
  if (inProgressResourceIds.size > 0) {
    signalReasons.push(`تقديم ${inProgressResourceIds.size} فيديو قيد المشاهدة`);
  }
  if (weakQuizIds.size > 0) {
    signalReasons.push(`تثبيت ${weakQuizIds.size} اختبارات/نقاط ضعف`);
  }
  if (needsPronunciationBoost) {
    signalReasons.push('تقوية مخارج النطق والصوتيات');
  }
  if (activeGateResourceIds.size > 0 || activeGateQuizIds.size > 0) {
    signalReasons.push('إتمام بوابة الدرس النشط');
  }
  if (passedA0GatesCount >= 3 || hasStrongChallenges) {
    signalReasons.push('تصعيد مهام الاستماع والمحادثة');
  }

  const reorderedTasks = reorderIncompleteTasksByScorer(state.tasks, (task) => {
    const res = task.resourceId ? resourcesById.get(task.resourceId) : undefined;
    const baseFit = res
      ? getResourcePlanFit(res, state.settings).score
      : (task.planSuitabilityScore ?? 72);

    let boost = 0;
    const reasons: string[] = [];
    let nextPriority = task.priority;

    if (task.resourceId && inProgressResourceIds.has(task.resourceId)) {
      boost += 42;
      nextPriority = 'critical';
      reasons.push('استكمال فيديو بدأته بالفعل');
    }

    if (
      (task.quizId && weakQuizIds.has(task.quizId)) ||
      (task.resourceId && weakQuizResourceIds.has(task.resourceId))
    ) {
      boost += 36;
      nextPriority = 'critical';
      reasons.push('مراجعة نقطة ضعف من نتائج الاختبارات');
    }

    if (
      (task.resourceId && activeGateResourceIds.has(task.resourceId)) ||
      (task.quizId && activeGateQuizIds.has(task.quizId))
    ) {
      boost += 30;
      if (nextPriority === 'normal') nextPriority = 'high';
      reasons.push('مرتبط بمرحلة درسك المفتوحة الآن');
    }

    if (
      needsPronunciationBoost &&
      (res?.category === 'phonetics' ||
        res?.category === 'shadowing' ||
        task.kind === 'practice')
    ) {
      boost += 28;
      if (nextPriority === 'normal') nextPriority = 'high';
      reasons.push('تقوية النطق بناءً على تقييمات الميكروفون');
    }

    if (res && weakChallengeSkills.has(resolveVideoCefrLevel(res))) {
      boost += 20;
      reasons.push('تعزيز مهارة من التحديات اليومية');
    }

    if (
      (passedA0GatesCount >= 3 || hasStrongChallenges) &&
      (res?.category === 'listening' ||
        res?.category === 'conversation' ||
        res?.nativeConversationTier)
    ) {
      boost += 22;
      reasons.push('تقدم واضح يفتح الاستماع والمحادثة الطبيعية');
    }

    if (task.resourceId && finishedResourceIds.has(task.resourceId)) {
      boost -= 35;
      reasons.push('فيديو مُشاهد بنسبة مرتفعة — مؤجل للمراجعة');
    }

    if (task.quizId && masteredQuizIds.has(task.quizId)) {
      boost -= 25;
    }

    return {
      score: baseFit + boost,
      reasonAr: reasons.length > 0 ? reasons.join(' · ') : task.planMatchReasonAr,
      priority: nextPriority,
    };
  });

  const summaryAr =
    signalReasons.length > 0
      ? `تمت إعادة ترتيب ${incompleteCount} مهمة غير مكتملة بذكاء حسب تقدمك الفعلي: ${signalReasons.join('، ')}.`
      : `تم فحص تقدمك (${completedVideos.size} فيديو، ${completedChallenges.size} تحدٍ، ${Object.keys(quizProgress).length} اختبار) وإعادة ترتيب ${incompleteCount} مهمة حسب أولوية الخطة.`;

  const nowIso = new Date().toISOString();
  const brainDecision: AiBrainPlanDecision = {
    reasoningAr: summaryAr,
    headlineAr: 'إعادة ترتيب ذكية للخطة حسب التقدم الفعلي',
    difficultyAdjustment:
      weakQuizIds.size > 0 || needsPronunciationBoost
        ? 'ease'
        : passedA0GatesCount >= 3 || hasStrongChallenges
          ? 'accelerate'
          : 'steady',
    focusDomainAr: signalReasons[0] ?? 'توازن الاستماع والممارسة',
    newAdaptiveTasks: [],
    highlightTipAr: summaryAr,
    providerId: 'local',
    model: 'live-progress-rebalancer-v1',
    usedFallback: true,
    createdAt: nowIso,
  };

  let nextState: AppState = {
    ...state,
    tasks: reorderedTasks,
    lastAiBrainDecision: brainDecision,
    smartPlanNotesAr: [
      summaryAr,
      ...(state.smartPlanNotesAr ?? []).filter((n) => n !== summaryAr).slice(0, 3),
    ],
    updatedAt: nowIso,
  };

  nextState = recordSiteActivityEvent(nextState, {
    kind: 'plan_evolved',
    titleAr: summaryAr,
    routeTab: 'today',
  });

  return { nextState, summaryAr };
}

// ===========================================================================
// V7 Teacher Monitor Directives, Voice Session Telemetry & Micro-Cadence Plan
// ===========================================================================

const VALID_ENGLISH_LEVELS: ReadonlySet<EnglishLevel> = new Set([
  'A1-A2',
  'A2-B1',
  'B1-B2',
  'B2-C1',
]);

export function sanitizeTeacherMonitorConfig(
  raw: unknown,
): TeacherMonitorConfig | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const roomCode =
    typeof obj.roomCode === 'string' ? obj.roomCode.trim().toUpperCase() : '';
  const teacherPinHash =
    typeof obj.teacherPinHash === 'string' ? obj.teacherPinHash.trim() : '';
  if (!roomCode || !teacherPinHash) return undefined;

  const studentNameAr =
    typeof obj.studentNameAr === 'string' && obj.studentNameAr.trim()
      ? obj.studentNameAr.trim()
      : 'حسام';

  return {
    roomCode,
    teacherPinHash,
    studentNameAr,
    ...(typeof obj.teacherNameAr === 'string' && obj.teacherNameAr.trim()
      ? { teacherNameAr: obj.teacherNameAr.trim() }
      : {}),
    cloudShareEnabled:
      typeof obj.cloudShareEnabled === 'boolean' ? obj.cloudShareEnabled : true,
    ...(typeof obj.lastSyncedToTeacherAt === 'string' &&
    obj.lastSyncedToTeacherAt.trim()
      ? { lastSyncedToTeacherAt: obj.lastSyncedToTeacherAt.trim() }
      : {}),
    ...(typeof obj.lastTeacherSeenAt === 'string' &&
    obj.lastTeacherSeenAt.trim()
      ? { lastTeacherSeenAt: obj.lastTeacherSeenAt.trim() }
      : {}),
  };
}

export function sanitizeTeacherDirectives(raw: unknown): TeacherDirective[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, TeacherDirective>();

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    const messageAr =
      typeof obj.messageAr === 'string' ? obj.messageAr.trim() : '';
    if (!id || !messageAr) continue;

    const teacherName =
      typeof obj.teacherName === 'string' && obj.teacherName.trim()
        ? obj.teacherName.trim()
        : 'المعلم المشرف';
    const rawStatus = obj.status;
    const status: TeacherDirective['status'] =
      rawStatus === 'acknowledged' || rawStatus === 'completed'
        ? rawStatus
        : 'active';
    const rawLevel = obj.recommendedLevel;
    const recommendedLevel =
      typeof rawLevel === 'string' &&
      VALID_ENGLISH_LEVELS.has(rawLevel as EnglishLevel)
        ? (rawLevel as EnglishLevel)
        : undefined;
    const rawLessonId =
      typeof obj.priorityLessonId === 'string' && obj.priorityLessonId.trim()
        ? (getLessonById(obj.priorityLessonId.trim())?.id ??
          obj.priorityLessonId.trim())
        : undefined;
    const createdAt =
      typeof obj.createdAt === 'string' && obj.createdAt.trim()
        ? obj.createdAt.trim()
        : new Date().toISOString();
    const updatedAt =
      typeof obj.updatedAt === 'string' && obj.updatedAt.trim()
        ? obj.updatedAt.trim()
        : createdAt;

    const normalized: TeacherDirective = {
      id,
      teacherName,
      messageAr,
      ...(rawLessonId ? { priorityLessonId: rawLessonId } : {}),
      ...(typeof obj.focusSkillAr === 'string' && obj.focusSkillAr.trim()
        ? { focusSkillAr: obj.focusSkillAr.trim() }
        : {}),
      ...(recommendedLevel ? { recommendedLevel } : {}),
      status,
      createdAt,
      updatedAt,
    };

    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, normalized);
    } else {
      const existingTs = Date.parse(existing.updatedAt || '') || 0;
      const nextTs = Date.parse(normalized.updatedAt || '') || 0;
      if (nextTs >= existingTs) {
        byId.set(id, normalized);
      }
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
    .slice(0, 50);
}

const DIRECTIVE_STATUS_RANK: Record<TeacherDirective['status'], number> = {
  active: 0,
  acknowledged: 1,
  completed: 2,
};

export function mergeTeacherDirectives(
  primary?: TeacherDirective[],
  secondary?: TeacherDirective[],
): TeacherDirective[] {
  const cleanPrimary = sanitizeTeacherDirectives(primary);
  const cleanSecondary = sanitizeTeacherDirectives(secondary);
  const byId = new Map<string, TeacherDirective>();

  for (const item of cleanSecondary) {
    byId.set(item.id, item);
  }
  for (const item of cleanPrimary) {
    const prev = byId.get(item.id);
    if (!prev) {
      byId.set(item.id, item);
    } else {
      const prevTs = Date.parse(prev.updatedAt || '') || 0;
      const itemTs = Date.parse(item.updatedAt || '') || 0;
      if (itemTs > prevTs) {
        byId.set(item.id, item);
      } else if (prevTs > itemTs) {
        byId.set(item.id, prev);
      } else {
        byId.set(
          item.id,
          DIRECTIVE_STATUS_RANK[item.status] >= DIRECTIVE_STATUS_RANK[prev.status]
            ? item
            : prev,
        );
      }
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
    .slice(0, 50);
}

export interface CreateTeacherDirectiveInput {
  id?: string;
  teacherName: string;
  messageAr: string;
  priorityLessonId?: string;
  focusSkillAr?: string;
  recommendedLevel?: EnglishLevel;
  status?: TeacherDirective['status'];
  createdAt?: string;
}

export function createTeacherDirective(
  input: CreateTeacherDirectiveInput,
): TeacherDirective {
  const nowIso = input.createdAt?.trim() || new Date().toISOString();
  const cleanLessonId = input.priorityLessonId?.trim()
    ? (getLessonById(input.priorityLessonId.trim())?.id ??
      input.priorityLessonId.trim())
    : undefined;
  const recommendedLevel =
    input.recommendedLevel && VALID_ENGLISH_LEVELS.has(input.recommendedLevel)
      ? input.recommendedLevel
      : undefined;

  return {
    id:
      input.id?.trim() ||
      `dir-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    teacherName: input.teacherName.trim() || 'المعلم المشرف',
    messageAr: input.messageAr.trim() || 'توجيه متابعة من المعلم المشرف.',
    ...(cleanLessonId ? { priorityLessonId: cleanLessonId } : {}),
    ...(input.focusSkillAr?.trim()
      ? { focusSkillAr: input.focusSkillAr.trim() }
      : {}),
    ...(recommendedLevel ? { recommendedLevel } : {}),
    status: input.status ?? 'active',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

function getDirectiveSkillKeywords(directive: TeacherDirective): string[] {
  const hay = `${directive.focusSkillAr ?? ''} ${directive.messageAr}`.toLowerCase();
  const keywords: string[] = [];
  if (/نطق|صوت|حروف|phonet|pronounc|vowel|sound/.test(hay)) {
    keywords.push('phonetics', 'alphabet', 'نطق', 'صوتيات', 'حروف');
  }
  if (/استماع|أذن|listen|bbc|podcast|audio/.test(hay)) {
    keywords.push('listening', 'استماع', 'بودكاست');
  }
  if (/محادث|تحدث|تكلم|speak|conversation|shadow|talk/.test(hay)) {
    keywords.push('conversation', 'shadowing', 'speak', 'محادثة', 'تحدث');
  }
  if (/قواعد|جمل|زمن|grammar|tense|preposition/.test(hay)) {
    keywords.push('grammar', 'قواعد', 'أزمنة');
  }
  if (/كيبورد|كتاب|إملاء|typing|writ|dictat/.test(hay)) {
    keywords.push('typing', 'dictation', 'كتابة', 'كيبورد');
  }
  if (/تداول|عمل|ذكاء|برمج|شبك|trading|xauusd|ai|dev|network|work/.test(hay)) {
    keywords.push('work', 'trading', 'ai', 'programming', 'networking', 'عمل');
  }
  return keywords;
}

/**
 * Applies a TeacherDirective to Hossam's AppState:
 * - Saves/upserts the directive in `teacherDirectives`
 * - Applies `recommendedLevel` if provided (rebalancing active tracks cleanly)
 * - Honors `priorityLessonId` & `focusSkillAr` by promoting matching tasks to top priority
 *   (or injecting a focused 20-minute priority task if none exists in the schedule)
 * - Records a `'teacher_directive'` activity event
 */
export function applyTeacherDirectiveToState(
  state: AppState,
  directive: TeacherDirective,
): AppState {
  const nowIso = new Date().toISOString();
  const cleanDirective = createTeacherDirective({
    ...directive,
    id: directive.id,
    createdAt: directive.createdAt || nowIso,
  });
  cleanDirective.updatedAt = directive.updatedAt || nowIso;

  let nextState = state;
  if (
    cleanDirective.recommendedLevel &&
    cleanDirective.recommendedLevel !== nextState.settings.currentLevel
  ) {
    nextState = updateSettingsAndRebalance(nextState, {
      currentLevel: cleanDirective.recommendedLevel,
      lockActiveTracks: false,
    }).state;
  }

  const lesson = cleanDirective.priorityLessonId
    ? getLessonById(cleanDirective.priorityLessonId)
    : undefined;
  const allResources = getAllAvailableResources(nextState.customResources);
  const resourcesById = new Map(allResources.map((r) => [r.id, r]));
  const skillKeywords = getDirectiveSkillKeywords(cleanDirective);

  const isMatchingTask = (task: StudyTask): boolean => {
    if (task.id === `task-ai-teacher-${cleanDirective.id}`) return true;
    if (lesson) {
      if (lesson.linkedResourceId && task.resourceId === lesson.linkedResourceId) {
        return true;
      }
      if (lesson.linkedQuizId && task.quizId === lesson.linkedQuizId) {
        return true;
      }
      if (task.notesAr?.includes(lesson.id)) {
        return true;
      }
    }
    return false;
  };

  let tasksWithTeacherTask = [...nextState.tasks];
  const hasIncompleteMatch = tasksWithTeacherTask.some(
    (t) => t.status !== 'completed' && isMatchingTask(t),
  );

  const studyDates = getStudyDates(
    nextState.settings.startDate,
    nextState.settings.targetDate,
  );
  const activeDate =
    studyDates.find((d) => d >= nextState.settings.currentDate) ??
    studyDates[0] ??
    nextState.settings.currentDate;
  const activeDayIndex = Math.max(1, studyDates.indexOf(activeDate) + 1);
  const injectedTaskId = `task-ai-teacher-${cleanDirective.id}`;

  if (
    (lesson || cleanDirective.focusSkillAr) &&
    !hasIncompleteMatch &&
    !tasksWithTeacherTask.some((t) => t.id === injectedTaskId)
  ) {
    const titleTarget =
      lesson?.titleAr ?? cleanDirective.focusSkillAr ?? 'تكليف المعلم المشرف';
    tasksWithTeacherTask = [
      {
        id: injectedTaskId,
        dayIndex: activeDayIndex,
        scheduledDate: activeDate,
        slot: 'morning1',
        titleAr: `تكليف المعلم: ${titleTarget}`,
        titleEn: lesson?.titleEn,
        descriptionAr: cleanDirective.messageAr,
        priority: 'critical',
        estMinutes: 20,
        kind: 'practice',
        resourceId: lesson?.linkedResourceId,
        quizId: lesson?.linkedQuizId,
        status: 'pending',
        completedEpisodes: [],
        completedMinutes: 0,
        notesAr: lesson
          ? `توجيه المعلم (${cleanDirective.teacherName}) · ${lesson.id}`
          : `توجيه المعلم (${cleanDirective.teacherName})`,
        planSuitabilityScore: 100,
        planMatchReasonAr: `تكليف مباشر من المعلم ${cleanDirective.teacherName}`,
      },
      ...tasksWithTeacherTask,
    ];
  }

  const reorderedTasks = reorderIncompleteTasksByScorer(
    tasksWithTeacherTask,
    (task) => {
      const res = task.resourceId ? resourcesById.get(task.resourceId) : undefined;
      const baseScore = res
        ? getResourcePlanFit(res, nextState.settings).score
        : (task.planSuitabilityScore ?? 72);

      if (isMatchingTask(task)) {
        return {
          score: 100,
          priority: 'critical',
          reasonAr: `أولوية تكليف المعلم (${cleanDirective.teacherName}): ${lesson?.titleAr ?? cleanDirective.focusSkillAr ?? cleanDirective.messageAr}`,
        };
      }

      if (skillKeywords.length > 0) {
        const hay = `${task.titleAr} ${task.titleEn ?? ''} ${task.descriptionAr} ${res?.category ?? ''} ${task.resourceId ?? ''}`.toLowerCase();
        if (skillKeywords.some((kw) => hay.includes(kw))) {
          return {
            score: Math.min(96, baseScore + 32),
            priority: 'high',
            reasonAr: `مرتبط بتوصية المعلم (${cleanDirective.focusSkillAr ?? 'مهارة مركّزة'})`,
          };
        }
      }

      return {
        score: Math.min(88, baseScore),
        reasonAr: task.planMatchReasonAr,
        priority: task.priority,
      };
    },
  );

  const mergedDirectives = mergeTeacherDirectives(
    [cleanDirective],
    nextState.teacherDirectives,
  );
  const summaryHeadline = lesson
    ? `توجيه المعلم ${cleanDirective.teacherName}: أولوية لدرس «${lesson.titleAr}»`
    : `توجيه المعلم ${cleanDirective.teacherName}: ${cleanDirective.focusSkillAr ?? 'تحديث الخطة'}`;

  const brainDecision: AiBrainPlanDecision = {
    reasoningAr: cleanDirective.messageAr,
    headlineAr: summaryHeadline,
    difficultyAdjustment: 'steady',
    focusDomainAr:
      cleanDirective.focusSkillAr ?? lesson?.titleAr ?? 'متابعة المعلم المشرف',
    newAdaptiveTasks: [],
    highlightTipAr: cleanDirective.messageAr,
    providerId: 'local',
    model: 'teacher-directive-v1',
    usedFallback: true,
    createdAt: nowIso,
  };

  let out: AppState = {
    ...nextState,
    tasks: reorderedTasks,
    teacherDirectives: mergedDirectives,
    lastAiBrainDecision: brainDecision,
    smartPlanNotesAr: [
      `${summaryHeadline} — ${cleanDirective.messageAr}`,
      ...(nextState.smartPlanNotesAr ?? [])
        .filter((n) => !n.includes(cleanDirective.messageAr))
        .slice(0, 3),
    ],
    updatedAt: nowIso,
  };

  out = recordSiteActivityEvent(out, {
    kind: 'teacher_directive',
    titleAr: summaryHeadline,
    detailAr: cleanDirective.messageAr.slice(0, 140),
    routeTab: 'today',
    lessonId: lesson?.id ?? cleanDirective.priorityLessonId,
    resourceId: lesson?.linkedResourceId,
    quizId: lesson?.linkedQuizId,
  });

  return out;
}

export function acknowledgeTeacherDirective(
  state: AppState,
  directiveId: string,
  nextStatus: 'acknowledged' | 'completed' = 'acknowledged',
): AppState {
  const cleanId = directiveId.trim();
  if (!cleanId) return state;
  const existing = state.teacherDirectives ?? [];
  let changed = false;
  const nowIso = new Date().toISOString();

  const updated = existing.map((d) => {
    if (d.id !== cleanId) return d;
    changed = true;
    return {
      ...d,
      status: nextStatus,
      updatedAt: nowIso,
    };
  });

  if (!changed) return state;
  return {
    ...state,
    teacherDirectives: updated,
    updatedAt: nowIso,
  };
}

export function recordVoiceSessionTelemetry(
  state: AppState,
  metrics: VoiceSessionMetrics,
): AppState {
  const turnsCount = Math.max(0, Math.round(metrics.turnsCount || 0));
  const durationSec = Math.max(0, Math.round(metrics.durationSec || 0));
  const spokeWordsCount = Math.max(0, Math.round(metrics.spokeWordsCount || 0));

  if (turnsCount === 0 && durationSec === 0 && spokeWordsCount === 0) {
    return state;
  }

  const effectiveDuration =
    durationSec > 0 ? durationSec : Math.max(15, turnsCount * 15);
  const nowIso = new Date().toISOString();
  let next = recordActiveStudySeconds(
    state,
    'speaking',
    effectiveDuration,
    nowIso.slice(0, 10),
  );

  const canonicalLesson = metrics.lessonId
    ? getLessonById(metrics.lessonId)
    : undefined;
  const lessonId = canonicalLesson?.id ?? metrics.lessonId?.trim();

  if (lessonId) {
    const existingGate = next.lessonGates?.[lessonId];
    const totalTurns = (existingGate?.discussionTurns ?? 0) + turnsCount;
    next = updateLessonStageGate(next, lessonId, {
      discussionTurns: totalTurns,
      ...(totalTurns >= 2 ? { discussionPassed: true } : {}),
    });
  }

  const earnedXp = Math.min(
    35,
    Math.max(5, turnsCount * 5 + (spokeWordsCount >= 12 ? 10 : 0)),
  );
  next = {
    ...next,
    xpPoints: (next.xpPoints ?? 0) + earnedXp,
    updatedAt: nowIso,
  };

  return recordSiteActivityEvent(next, {
    kind: 'speaking_drill',
    titleAr: canonicalLesson
      ? `جلسة محادثة صوتية حية — ${canonicalLesson.titleAr}`
      : 'جلسة محادثة صوتية حية مع المعلم الذكي',
    detailAr: `${turnsCount} جولة · ${spokeWordsCount} كلمة منطوقة · ${Math.max(1, Math.round(effectiveDuration / 60))} دقيقة`,
    routeTab: 'today',
    lessonId,
    durationSec: effectiveDuration,
  });
}

type CadencePillar = 'input' | 'vocab' | 'output';

const MICRO_SESSION_CAP_MINUTES = 30;

function stripSessionPartSuffix(title: string): string {
  return title.replace(/\s*\(جلسة\s+\d+\/\d+\)\s*$/, '').trim();
}

function classifyCadencePillar(
  task: StudyTask,
  resourcesById: Map<string, VideoResource>,
): CadencePillar {
  const res = task.resourceId ? resourcesById.get(task.resourceId) : undefined;
  const hay = `${task.titleAr} ${task.titleEn ?? ''} ${task.descriptionAr} ${task.resourceId ?? ''}`.toLowerCase();

  if (task.kind === 'quiz') {
    return 'output';
  }
  if (task.kind === 'practice') {
    if (
      /speak|shadow|conversation|talk|typing|dictation|output|roleplay|interview|محادث|نطق|تحدث|تطبيق|إملاء|كيبورد|مقابل/.test(
        hay,
      )
    ) {
      return 'output';
    }
    return 'vocab';
  }
  if (
    res?.category === 'grammar' ||
    /grammar|vocab|word|قواعد|مفردات|كلمات|مصطلحات|percentage|نسب/.test(hay)
  ) {
    return 'vocab';
  }
  if (
    res?.category === 'shadowing' ||
    res?.category === 'conversation' ||
    /shadow|محادث|ترديد/.test(hay)
  ) {
    return 'output';
  }
  return 'input';
}

function splitOversizedTaskToMicroSessions(
  task: StudyTask,
  resourcesById: Map<string, VideoResource>,
): StudyTask[] {
  if (task.status === 'completed' || task.estMinutes <= MICRO_SESSION_CAP_MINUTES) {
    return [task];
  }

  const baseTitle = stripSessionPartSuffix(task.titleAr);
  const res = task.resourceId ? resourcesById.get(task.resourceId) : undefined;

  if (task.kind === 'playlist_slice' && task.episodeRange) {
    const eps = res
      ? getSelectedEpisodes(res, task.episodeRange)
      : (
          task.episodeRange.selectedEpisodes ??
          Array.from(
            {
              length: Math.max(
                1,
                task.episodeRange.endEpisode - task.episodeRange.startEpisode + 1,
              ),
            },
            (_, i) => task.episodeRange!.startEpisode + i,
          )
        ).map((index) => ({
          index,
          estMinutes: Math.max(
            8,
            Math.round(
              task.estMinutes /
                Math.max(
                  1,
                  (task.episodeRange?.selectedEpisodes?.length ??
                    task.episodeRange!.endEpisode -
                      task.episodeRange!.startEpisode +
                      1),
                ),
            ),
          ),
        }));

    if (eps.length > 1) {
      const groups: Array<{ epIndices: number[]; minutes: number }> = [];
      let curEps: number[] = [];
      let curMin = 0;

      for (const ep of eps) {
        const epMin = Math.min(
          MICRO_SESSION_CAP_MINUTES,
          Math.max(5, Math.round(ep.estMinutes || 12)),
        );
        if (
          curEps.length > 0 &&
          curMin + epMin > MICRO_SESSION_CAP_MINUTES
        ) {
          groups.push({ epIndices: curEps, minutes: curMin });
          curEps = [ep.index];
          curMin = epMin;
        } else {
          curEps.push(ep.index);
          curMin += epMin;
        }
      }
      if (curEps.length > 0) {
        groups.push({ epIndices: curEps, minutes: curMin });
      }

      if (groups.length > 1) {
        const watchedSet = new Set(task.completedEpisodes);
        return groups.map((g, idx) => {
          const completedEps = g.epIndices.filter((e) => watchedSet.has(e));
          const allDone = completedEps.length >= g.epIndices.length;
          const chunkMinutes = Math.min(
            MICRO_SESSION_CAP_MINUTES,
            Math.max(5, g.minutes),
          );
          return {
            ...task,
            id: `${task.id}-mc${idx + 1}`,
            titleAr: `${baseTitle} (جلسة ${idx + 1}/${groups.length})`,
            estMinutes: chunkMinutes,
            episodeRange: {
              startEpisode: g.epIndices[0],
              endEpisode: g.epIndices[g.epIndices.length - 1],
              selectedEpisodes: g.epIndices,
            },
            completedEpisodes: completedEps,
            completedMinutes: allDone
              ? chunkMinutes
              : Math.min(
                  chunkMinutes,
                  Math.round(
                    (completedEps.length / Math.max(1, g.epIndices.length)) *
                      chunkMinutes,
                  ),
                ),
            status: allDone
              ? 'completed'
              : completedEps.length > 0
                ? 'in_progress'
                : task.status,
            notesAr: 'جلسة استماع مركّزة قصيرة (<= ٣٠ دقيقة) لتحسين التركيز.',
          };
        });
      }
    }
  }

  const partCount = Math.max(2, Math.ceil(task.estMinutes / 25));
  const baseChunkMin = Math.floor(task.estMinutes / partCount);
  const remainder = task.estMinutes - baseChunkMin * partCount;
  const totalSecSpan =
    task.videoSegment && task.videoSegment.endSec > task.videoSegment.startSec
      ? task.videoSegment.endSec - task.videoSegment.startSec
      : 0;
  let elapsedProgressMin = task.completedMinutes;

  return Array.from({ length: partCount }, (_, idx) => {
    const rawMin = baseChunkMin + (idx < remainder ? 1 : 0);
    const estMinutes = Math.min(MICRO_SESSION_CAP_MINUTES, Math.max(5, rawMin));
    const allocatedDone = Math.min(estMinutes, Math.max(0, elapsedProgressMin));
    elapsedProgressMin = Math.max(0, elapsedProgressMin - allocatedDone);

    let videoSegment = task.videoSegment;
    if (task.videoSegment && totalSecSpan > 0) {
      const segStart =
        task.videoSegment.startSec +
        Math.round((totalSecSpan * idx) / partCount);
      const segEnd =
        idx === partCount - 1
          ? task.videoSegment.endSec
          : task.videoSegment.startSec +
            Math.round((totalSecSpan * (idx + 1)) / partCount);
      videoSegment = {
        ...task.videoSegment,
        startSec: segStart,
        endSec: segEnd,
        segmentId: task.videoSegment.segmentId
          ? `${task.videoSegment.segmentId}-mc${idx + 1}`
          : undefined,
      };
    }

    return {
      ...task,
      id: `${task.id}-mc${idx + 1}`,
      titleAr: `${baseTitle} (جلسة ${idx + 1}/${partCount})`,
      estMinutes,
      videoSegment,
      completedMinutes: allocatedDone,
      status:
        allocatedDone >= estMinutes
          ? 'completed'
          : allocatedDone > 0
            ? 'in_progress'
            : task.status,
      notesAr: 'جلسة مركّزة قصيرة (<= ٣٠ دقيقة) لتعزيز الاستيعاب ومنع الإجهاد.',
    };
  });
}

/**
 * Upgrades the daily plan by:
 * 1) Splitting oversized incomplete tasks (>30m single sitting) into <=30m micro-sessions
 * 2) Balancing incomplete tasks across active days in a natural Input -> Vocabulary -> Gentle Output cadence
 * 3) Preserving all completed tasks and keeping active teacher directives first
 */
export function rebalancePlanMicroCadence(state: AppState): AppState {
  const incompleteExists = state.tasks.some((t) => t.status !== 'completed');
  if (!incompleteExists) {
    return state;
  }

  const allResources = getAllAvailableResources(state.customResources);
  const resourcesById = new Map(allResources.map((r) => [r.id, r]));

  const completedTasks: StudyTask[] = [];
  const rawIncomplete: StudyTask[] = [];
  for (const task of state.tasks) {
    if (task.status === 'completed') {
      completedTasks.push(task);
    } else {
      rawIncomplete.push(task);
    }
  }

  const microTasks: StudyTask[] = [];
  for (const task of rawIncomplete) {
    const pieces = splitOversizedTaskToMicroSessions(task, resourcesById);
    for (const p of pieces) {
      if (p.status === 'completed') {
        completedTasks.push(p);
      } else {
        microTasks.push(p);
      }
    }
  }

  if (microTasks.length === 0) {
    return {
      ...state,
      tasks: sortTasksChronologically(completedTasks),
      updatedAt: new Date().toISOString(),
    };
  }

  const activeDirectiveTargets = new Set<string>();
  for (const dir of state.teacherDirectives ?? []) {
    if (dir.status === 'completed') continue;
    activeDirectiveTargets.add(`task-ai-teacher-${dir.id}`);
    if (dir.priorityLessonId) {
      const l = getLessonById(dir.priorityLessonId);
      if (l?.linkedResourceId) activeDirectiveTargets.add(l.linkedResourceId);
      if (l?.linkedQuizId) activeDirectiveTargets.add(l.linkedQuizId);
    }
  }

  const isTeacherPriorityTask = (task: StudyTask): boolean =>
    task.id.startsWith('task-ai-teacher-') ||
    activeDirectiveTargets.has(task.id) ||
    Boolean(task.resourceId && activeDirectiveTargets.has(task.resourceId)) ||
    Boolean(task.quizId && activeDirectiveTargets.has(task.quizId));

  const queues: Record<CadencePillar, StudyTask[]> = {
    input: [],
    vocab: [],
    output: [],
  };
  for (const task of microTasks) {
    queues[classifyCadencePillar(task, resourcesById)].push(task);
  }

  const sortQueue = (arr: StudyTask[]): void => {
    arr.sort((a, b) => {
      const aTeacher = isTeacherPriorityTask(a) ? 0 : 1;
      const bTeacher = isTeacherPriorityTask(b) ? 0 : 1;
      if (aTeacher !== bTeacher) return aTeacher - bTeacher;
      const prioDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (prioDiff !== 0) return prioDiff;
      const fitDiff =
        (b.planSuitabilityScore ?? 50) - (a.planSuitabilityScore ?? 50);
      if (fitDiff !== 0) return fitDiff;
      if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
      return a.id.localeCompare(b.id);
    });
  };
  sortQueue(queues.input);
  sortQueue(queues.vocab);
  sortQueue(queues.output);

  const studyDates = getStudyDates(
    state.settings.startDate,
    state.settings.targetDate,
  );
  const dateToDayIndex = new Map<string, number>();
  studyDates.forEach((d, idx) => dateToDayIndex.set(d, idx + 1));

  const activeStartDate =
    state.settings.currentDate > studyDates[0]
      ? state.settings.currentDate
      : studyDates[0];
  const activeDates = studyDates.filter((d) => d >= activeStartDate);
  const effectiveDates =
    activeDates.length > 0 ? activeDates : [studyDates[studyDates.length - 1]];

  const dailyCap = getDailyCapacityMinutes(state.settings.dailyHours);
  const maxDayMinutes = getMaxDailyCapacityMinutes(state.settings.dailyHours);
  const slotCaps = getSlotCapacities(
    state.settings.dailyHours,
    state.settings.slotWeights,
  );

  const dayUsed = new Map<string, number>();
  const daySlotUsed = new Map<string, Record<TimeSlot, number>>();
  for (const d of studyDates) {
    dayUsed.set(d, 0);
    daySlotUsed.set(d, {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    });
  }
  for (const ft of completedTasks) {
    dayUsed.set(ft.scheduledDate, (dayUsed.get(ft.scheduledDate) ?? 0) + ft.estMinutes);
    const sMap = daySlotUsed.get(ft.scheduledDate);
    if (sMap) sMap[ft.slot] += ft.estMinutes;
  }

  const pillarPreferredSlot = (
    pillar: CadencePillar,
    task: StudyTask,
  ): TimeSlot => {
    if (pillar === 'input') return 'morning1';
    if (pillar === 'vocab') return 'morning2';
    return task.kind === 'quiz' ? 'evening2' : 'evening1';
  };

  const pillarReasonSuffix: Record<CadencePillar, string> = {
    input: 'تدفق يومي متوازن: مدخلات استماع مركّزة',
    vocab: 'تدفق يومي متوازن: مفردات وقواعد قصيرة',
    output: 'تدفق يومي متوازن: تطبيق ومخرجات هادئة',
  };

  const placedMicroTasks: StudyTask[] = [];
  const placeTaskOnDate = (
    task: StudyTask,
    pillar: CadencePillar,
    targetDate: string,
  ): void => {
    const mins = getRemainingTaskMinutes(task);
    const slotMap = daySlotUsed.get(targetDate) ?? {
      morning1: 0,
      morning2: 0,
      evening1: 0,
      evening2: 0,
    };
    const chosenSlot = chooseBestSlotForDay(
      pillarPreferredSlot(pillar, task),
      mins,
      slotMap,
      slotCaps,
      task.kind,
    );
    dayUsed.set(targetDate, (dayUsed.get(targetDate) ?? 0) + mins);
    slotMap[chosenSlot] += mins;

    const matchReason = isTeacherPriorityTask(task)
      ? (task.planMatchReasonAr ?? pillarReasonSuffix[pillar])
      : pillarReasonSuffix[pillar];

    placedMicroTasks.push({
      ...task,
      dayIndex: dateToDayIndex.get(targetDate) ?? task.dayIndex,
      scheduledDate: targetDate,
      slot: chosenSlot,
      planMatchReasonAr: matchReason,
    });
  };

  const pillarOrder: CadencePillar[] = ['input', 'vocab', 'output'];

  // Pass 1: Round-robin deal [input, vocab, output] across each active day within dailyCap
  let progressMade = true;
  while (
    progressMade &&
    (queues.input.length > 0 ||
      queues.vocab.length > 0 ||
      queues.output.length > 0)
  ) {
    progressMade = false;
    for (const d of effectiveDates) {
      for (const pillar of pillarOrder) {
        const q = queues[pillar];
        if (q.length === 0) continue;
        const mins = getRemainingTaskMinutes(q[0]);
        if ((dayUsed.get(d) ?? 0) + mins <= dailyCap) {
          const next = q.shift()!;
          placeTaskOnDate(next, pillar, d);
          progressMade = true;
        }
      }
    }
  }

  // Pass 2: Place any leftover tasks within maxDayMinutes or least-loaded date preserving cadence
  const remainingTagged: Array<{ pillar: CadencePillar; task: StudyTask }> = [];
  while (
    queues.input.length > 0 ||
    queues.vocab.length > 0 ||
    queues.output.length > 0
  ) {
    for (const pillar of pillarOrder) {
      const next = queues[pillar].shift();
      if (next) remainingTagged.push({ pillar, task: next });
    }
  }

  for (const { pillar, task } of remainingTagged) {
    const mins = getRemainingTaskMinutes(task);
    let chosenDate = effectiveDates.find(
      (d) => (dayUsed.get(d) ?? 0) + mins <= maxDayMinutes,
    );
    if (!chosenDate) {
      chosenDate = effectiveDates.reduce((best, d) =>
        (dayUsed.get(d) ?? 0) < (dayUsed.get(best) ?? 0) ? d : best,
      );
    }
    placeTaskOnDate(task, pillar, chosenDate);
  }

  const nowIso = new Date().toISOString();
  const splitCount = Math.max(0, placedMicroTasks.length - rawIncomplete.length);
  const summaryAr =
    splitCount > 0
      ? `تم تقسيم المهام الطويلة إلى جلسات مركّزة قصيرة (<= ٣٠ دقيقة، +${splitCount} جلسة مقسمة) وتوزيعها بتوازن يومي: مدخلات + مفردات + تطبيق هادئ.`
      : 'تمت إعادة موازنة المهام اليومية إلى جلسات مركّزة قصيرة (<= ٣٠ دقيقة) بتدفق: مدخلات + مفردات + تطبيق هادئ.';

  const logEntry: RescheduleLogEntry = {
    id: `micro-cadence-${Date.now()}-${state.rescheduleHistory.length + 1}`,
    timestamp: nowIso,
    trigger: 'rebalance',
    summaryAr,
    detailsAr: [
      `الحد الأقصى للجلسة الواحدة: ${MICRO_SESSION_CAP_MINUTES} دقيقة`,
      `عدد المهام الموزعة بتدفق Input + Vocabulary + Gentle Output: ${placedMicroTasks.length}`,
    ],
    shiftedTasksCount: placedMicroTasks.length,
    trimmedTasksCount: 0,
    compressionMode: false,
    overCapacityWarning: false,
  };

  const brainDecision: AiBrainPlanDecision = {
    reasoningAr: summaryAr,
    headlineAr: 'تحسين الجدول إلى جلسات مركّزة قصيرة وتدفق يومي متوازن',
    difficultyAdjustment: 'steady',
    focusDomainAr: 'Input + Vocabulary + Gentle Output (<=30m)',
    newAdaptiveTasks: [],
    highlightTipAr: summaryAr,
    providerId: 'local',
    model: 'micro-cadence-v1',
    usedFallback: true,
    createdAt: nowIso,
  };

  let nextState: AppState = {
    ...state,
    tasks: sortTasksChronologically([...completedTasks, ...placedMicroTasks]),
    lastReschedule: logEntry,
    rescheduleHistory: [logEntry, ...state.rescheduleHistory].slice(0, 25),
    lastAiBrainDecision: brainDecision,
    smartPlanNotesAr: [
      summaryAr,
      ...(state.smartPlanNotesAr ?? []).filter((n) => n !== summaryAr).slice(0, 3),
    ],
    updatedAt: nowIso,
  };

  nextState = recordSiteActivityEvent(nextState, {
    kind: 'plan_evolved',
    titleAr: 'تحسين وتوازن الخطة اليومية (جلسات <= ٣٠ دقيقة)',
    detailAr: summaryAr,
    routeTab: 'today',
  });

  return nextState;
}

// ===========================================================================
// V8 Student Live Presence, Teacher <-> Student Chat, AI Resource Contracts
// & Student Lesson-Swap by Natural Preference
// ===========================================================================

const VALID_CEFR_SET: ReadonlySet<CefrLevel> = new Set([
  'A0',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
]);

const VALID_TEACHER_RESOURCE_KINDS: ReadonlySet<TeacherAttachedResource['kind']> =
  new Set(['youtube', 'pdf_file', 'article_link', 'audio_note']);

export function sanitizeStudentPresence(
  raw: unknown,
): StudentPresenceStatus | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const obj = raw as Record<string, unknown>;
  const hasAnySignal =
    typeof obj.isOnline === 'boolean' ||
    typeof obj.lastSeenAt === 'string' ||
    typeof obj.currentTabAr === 'string';
  if (!hasAnySignal) return undefined;

  const rawLastSeen =
    typeof obj.lastSeenAt === 'string' && obj.lastSeenAt.trim()
      ? obj.lastSeenAt.trim()
      : '';
  const lastSeenAt =
    rawLastSeen && Number.isFinite(Date.parse(rawLastSeen))
      ? rawLastSeen
      : new Date().toISOString();

  const currentTabAr =
    typeof obj.currentTabAr === 'string' && obj.currentTabAr.trim()
      ? obj.currentTabAr.trim()
      : 'اليوم الدراسي';

  const currentLessonTitleAr =
    typeof obj.currentLessonTitleAr === 'string' && obj.currentLessonTitleAr.trim()
      ? obj.currentLessonTitleAr.trim()
      : undefined;

  const sessionMinutesToday =
    typeof obj.sessionMinutesToday === 'number' &&
    Number.isFinite(obj.sessionMinutesToday)
      ? Math.max(0, Math.round(obj.sessionMinutesToday))
      : undefined;

  return {
    isOnline: Boolean(obj.isOnline),
    lastSeenAt,
    currentTabAr,
    ...(currentLessonTitleAr ? { currentLessonTitleAr } : {}),
    ...(sessionMinutesToday !== undefined ? { sessionMinutesToday } : {}),
  };
}

export function mergeStudentPresence(
  primary?: StudentPresenceStatus,
  secondary?: StudentPresenceStatus,
): StudentPresenceStatus | undefined {
  const p = sanitizeStudentPresence(primary);
  const s = sanitizeStudentPresence(secondary);
  if (!p && !s) return undefined;
  if (p && !s) return p;
  if (!p && s) return s;

  const pTs = Date.parse(p!.lastSeenAt || '') || 0;
  const sTs = Date.parse(s!.lastSeenAt || '') || 0;
  return pTs >= sTs ? p! : s!;
}

export function sanitizeTeacherChatMessages(
  raw: unknown,
): TeacherStudentChatMessage[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, TeacherStudentChatMessage>();

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    const text = typeof obj.text === 'string' ? obj.text.trim() : '';
    if (!id || !text) continue;

    const senderRole: TeacherStudentChatMessage['senderRole'] =
      obj.senderRole === 'teacher' ? 'teacher' : 'student';
    const senderName =
      typeof obj.senderName === 'string' && obj.senderName.trim()
        ? obj.senderName.trim()
        : senderRole === 'teacher'
          ? 'المعلم المشرف'
          : 'حسام';
    const attachmentTitle =
      typeof obj.attachmentTitle === 'string' && obj.attachmentTitle.trim()
        ? obj.attachmentTitle.trim()
        : undefined;
    const attachmentUrl =
      typeof obj.attachmentUrl === 'string' && obj.attachmentUrl.trim()
        ? obj.attachmentUrl.trim()
        : undefined;
    const createdAt =
      typeof obj.createdAt === 'string' &&
      obj.createdAt.trim() &&
      Number.isFinite(Date.parse(obj.createdAt.trim()))
        ? obj.createdAt.trim()
        : new Date().toISOString();

    const normalized: TeacherStudentChatMessage = {
      id,
      senderRole,
      senderName,
      text,
      ...(attachmentTitle ? { attachmentTitle } : {}),
      ...(attachmentUrl ? { attachmentUrl } : {}),
      createdAt,
    };

    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, normalized);
    } else {
      const prevTs = Date.parse(existing.createdAt) || 0;
      const nextTs = Date.parse(normalized.createdAt) || 0;
      if (nextTs >= prevTs) {
        byId.set(id, normalized);
      }
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0))
    .slice(-100);
}

export function mergeTeacherChatMessages(
  primary?: TeacherStudentChatMessage[],
  secondary?: TeacherStudentChatMessage[],
): TeacherStudentChatMessage[] {
  return sanitizeTeacherChatMessages([
    ...(secondary ?? []),
    ...(primary ?? []),
  ]);
}

export function sanitizeTeacherAttachedResources(
  raw: unknown,
): TeacherAttachedResource[] {
  if (!Array.isArray(raw)) return [];
  const byId = new Map<string, TeacherAttachedResource>();

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const obj = item as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.trim() : '';
    const titleAr = typeof obj.titleAr === 'string' ? obj.titleAr.trim() : '';
    if (!id || !titleAr) continue;

    const kind: TeacherAttachedResource['kind'] =
      typeof obj.kind === 'string' &&
      VALID_TEACHER_RESOURCE_KINDS.has(
        obj.kind as TeacherAttachedResource['kind'],
      )
        ? (obj.kind as TeacherAttachedResource['kind'])
        : 'article_link';

    const rawLessonId =
      typeof obj.aiTargetLessonId === 'string' && obj.aiTargetLessonId.trim()
        ? obj.aiTargetLessonId.trim()
        : INTERACTIVE_LESSONS[0].id;
    const resolvedLesson = getLessonById(rawLessonId) ?? INTERACTIVE_LESSONS[0];

    const aiTargetCefr: CefrLevel =
      typeof obj.aiTargetCefr === 'string' &&
      VALID_CEFR_SET.has(obj.aiTargetCefr as CefrLevel)
        ? (obj.aiTargetCefr as CefrLevel)
        : resolvedLesson.cefrLevel;

    const aiPlacedDayNumber =
      typeof obj.aiPlacedDayNumber === 'number' &&
      Number.isFinite(obj.aiPlacedDayNumber)
        ? Math.max(1, Math.round(obj.aiPlacedDayNumber))
        : resolvedLesson.dayNumber;

    const createdAt =
      typeof obj.createdAt === 'string' &&
      obj.createdAt.trim() &&
      Number.isFinite(Date.parse(obj.createdAt.trim()))
        ? obj.createdAt.trim()
        : new Date().toISOString();

    const normalized: TeacherAttachedResource = {
      id,
      titleAr,
      kind,
      ...(typeof obj.url === 'string' && obj.url.trim()
        ? { url: obj.url.trim() }
        : {}),
      ...(typeof obj.fileDataUrl === 'string' && obj.fileDataUrl.trim()
        ? { fileDataUrl: obj.fileDataUrl.trim() }
        : {}),
      ...(typeof obj.fileName === 'string' && obj.fileName.trim()
        ? { fileName: obj.fileName.trim() }
        : {}),
      ...(typeof obj.notesAr === 'string' && obj.notesAr.trim()
        ? { notesAr: obj.notesAr.trim() }
        : {}),
      addedByTeacherName:
        typeof obj.addedByTeacherName === 'string' && obj.addedByTeacherName.trim()
          ? obj.addedByTeacherName.trim()
          : 'المعلم المشرف',
      aiPlacedDayNumber,
      aiTargetLessonId: resolvedLesson.id,
      aiTargetCefr,
      aiPlacementReasonAr:
        typeof obj.aiPlacementReasonAr === 'string' && obj.aiPlacementReasonAr.trim()
          ? obj.aiPlacementReasonAr.trim()
          : `موضوع مناسب لدرس ${resolvedLesson.titleAr} في اليوم ${aiPlacedDayNumber}.`,
      createdAt,
    };

    const existing = byId.get(id);
    if (!existing) {
      byId.set(id, normalized);
    } else {
      const prevTs = Date.parse(existing.createdAt) || 0;
      const nextTs = Date.parse(normalized.createdAt) || 0;
      if (nextTs >= prevTs) {
        byId.set(id, normalized);
      }
    }
  }

  return Array.from(byId.values())
    .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0))
    .slice(0, 60);
}

export function mergeTeacherResources(
  primary?: TeacherAttachedResource[],
  secondary?: TeacherAttachedResource[],
): TeacherAttachedResource[] {
  return sanitizeTeacherAttachedResources([
    ...(secondary ?? []),
    ...(primary ?? []),
  ]);
}

export function updateStudentPresenceState(
  state: AppState,
  patch: Partial<StudentPresenceStatus>,
): AppState {
  const prev = sanitizeStudentPresence(state.studentPresence);
  const nowIso =
    typeof patch.lastSeenAt === 'string' &&
    patch.lastSeenAt.trim() &&
    Number.isFinite(Date.parse(patch.lastSeenAt.trim()))
      ? patch.lastSeenAt.trim()
      : new Date().toISOString();

  const todayKey = state.settings.currentDate || nowIso.slice(0, 10);
  const todaySeconds =
    state.studyTelemetry?.byDateSeconds?.[todayKey] ??
    state.studyTelemetry?.byDateSeconds?.[nowIso.slice(0, 10)] ??
    0;
  const computedTodayMinutes = Math.max(0, Math.round(todaySeconds / 60));

  const sessionMinutesToday =
    typeof patch.sessionMinutesToday === 'number' &&
    Number.isFinite(patch.sessionMinutesToday)
      ? Math.max(0, Math.round(patch.sessionMinutesToday))
      : computedTodayMinutes > 0
        ? computedTodayMinutes
        : prev?.sessionMinutesToday ?? 0;

  const currentTabAr =
    typeof patch.currentTabAr === 'string' && patch.currentTabAr.trim()
      ? patch.currentTabAr.trim()
      : prev?.currentTabAr ?? 'اليوم الدراسي';

  let currentLessonTitleAr = prev?.currentLessonTitleAr;
  if ('currentLessonTitleAr' in patch) {
    currentLessonTitleAr =
      typeof patch.currentLessonTitleAr === 'string' &&
      patch.currentLessonTitleAr.trim()
        ? patch.currentLessonTitleAr.trim()
        : undefined;
  }

  const nextPresence: StudentPresenceStatus = {
    isOnline: typeof patch.isOnline === 'boolean' ? patch.isOnline : (prev?.isOnline ?? true),
    lastSeenAt: nowIso,
    currentTabAr,
    ...(currentLessonTitleAr ? { currentLessonTitleAr } : {}),
    sessionMinutesToday,
  };

  return {
    ...state,
    studentPresence: nextPresence,
    updatedAt: nowIso,
  };
}

export function addTeacherChatMessage(
  state: AppState,
  input: {
    senderRole: 'teacher' | 'student';
    senderName: string;
    text: string;
    attachmentTitle?: string;
    attachmentUrl?: string;
  },
): AppState {
  const cleanText = input.text.trim();
  const cleanAttachTitle = input.attachmentTitle?.trim();
  const cleanAttachUrl = input.attachmentUrl?.trim();
  if (!cleanText && !cleanAttachTitle && !cleanAttachUrl) {
    return state;
  }

  const senderRole: 'teacher' | 'student' =
    input.senderRole === 'teacher' ? 'teacher' : 'student';
  const senderName =
    input.senderName.trim() ||
    (senderRole === 'teacher'
      ? (state.teacherMonitor?.teacherNameAr ?? 'المعلم المشرف')
      : (state.settings.userName || 'حسام'));
  const nowIso = new Date().toISOString();

  const nextMsg: TeacherStudentChatMessage = {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    senderRole,
    senderName,
    text: cleanText || (cleanAttachTitle ? `مرفق: ${cleanAttachTitle}` : 'مرفق جديد'),
    ...(cleanAttachTitle ? { attachmentTitle: cleanAttachTitle } : {}),
    ...(cleanAttachUrl ? { attachmentUrl: cleanAttachUrl } : {}),
    createdAt: nowIso,
  };

  const nextMessages = sanitizeTeacherChatMessages([
    ...(state.teacherChatMessages ?? []),
    nextMsg,
  ]);

  let nextState: AppState = {
    ...state,
    teacherChatMessages: nextMessages,
    updatedAt: nowIso,
  };

  nextState = recordSiteActivityEvent(nextState, {
    kind: 'teacher_chat',
    titleAr:
      senderRole === 'teacher'
        ? `رسالة جديدة من المعلم (${senderName})`
        : `رسالة من الطالب (${senderName}) إلى المعلم`,
    detailAr: nextMsg.text.slice(0, 140),
    routeTab: 'today',
  });

  return nextState;
}

const LESSON_PREFERENCE_RULES: Array<{
  lessonId: string;
  pattern: RegExp;
  weight: number;
}> = [
  {
    lessonId: 'lesson-1-alphabet-greetings',
    pattern: /حروف(?!\s*الجر)|أبجد|ابجد|تحية|تحيات|صفر|alphabet|vowels|letters|greetings|zero|a0/i,
    weight: 6,
  },
  {
    lessonId: 'lesson-1-alphabet-greetings',
    pattern: /أسهل|اسهل|أبسط|ابسط|بسيط|مبتدئ|easier|easy|beginner/i,
    weight: 4,
  },
  {
    lessonId: 'lesson-2-numbers-polite',
    pattern: /أرقام|ارقام|ألوان|الوان|لطف|اعتذار|numbers|colors|polite|please|sorry|thank/i,
    weight: 7,
  },
  {
    lessonId: 'lesson-3-pronouns-to-be',
    pattern: /قواعد|ضمائر|كينونة|grammar|pronouns|to\s*be|am\s*is\s*are/i,
    weight: 8,
  },
  {
    lessonId: 'lesson-4-articles-objects',
    pattern: /قواعد|أدوات|تعريف|تنكير|مفرد|جمع|grammar|articles|objects|singular|plural/i,
    weight: 7,
  },
  {
    lessonId: 'lesson-5-present-questions',
    pattern: /قواعد|مضارع\s*بسيط|روتين|أسئلة|اسئلة|grammar|present\s*simple|routine|do\s*does/i,
    weight: 8,
  },
  {
    lessonId: 'lesson-6-prepositions-rescue',
    pattern: /حروف\s*الجر|prepositions|in\s*on\s*at|since\s*for|تعريف\s*بالنفس/i,
    weight: 9,
  },
  {
    lessonId: 'lesson-7-listening-family-city',
    pattern: /استماع|سماع|أذن|اذن|عائلة|عائله|مدينة|listening|listen|family|city|there\s*is/i,
    weight: 8,
  },
  {
    lessonId: 'lesson-8-past-simple',
    pattern: /ماضي|قصة|قصص|سرد|شاذة|past\s*simple|story|stories|irregular/i,
    weight: 8,
  },
  {
    lessonId: 'lesson-9-daily-errands',
    pattern: /محادثة|محادثه|حوار|مشاوير|مقهى|قهوة|تسوق|سفر|تحدث|تكلم|conversation|dialogue|speak|errands|cafe|shopping/i,
    weight: 8,
  },
  {
    lessonId: 'lesson-10-future-plans',
    pattern: /مستقبل|خطط|سوف|future|will|going\s*to|plans/i,
    weight: 8,
  },
  {
    lessonId: 'lesson-11-opinions-connectors',
    pattern: /رأي|راي|روابط|however|opinion|connectors|because|although/i,
    weight: 8,
  },
  {
    lessonId: 'lesson-12-present-perfect-fluency',
    pattern: /عمل|تقنية|تقنيه|برمجة|تداول|ذكاء|شبكات|متقدم|أصعب|اصعب|تخرج|مضارع\s*تام|خبرة|خبرات|طلاقة|work|career|tech|trading|ai|programming|advanced|harder|b1|b2|fluency|present\s*perfect|experience/i,
    weight: 9,
  },
];

const LESSON_CEFR_RANK: Record<CefrLevel, number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
};

export function getLessonTrackCategoryAr(lesson: InteractiveLesson): string {
  switch (lesson.id) {
    case 'lesson-1-alphabet-greetings':
      return 'حروف وأصوات';
    case 'lesson-2-numbers-polite':
      return 'أرقام ومفردات';
    case 'lesson-7-listening-family-city':
    case 'lesson-9-daily-errands':
      return 'استماع ومحادثة';
    case 'lesson-12-present-perfect-fluency':
      return 'عمل وطلاقة';
    default:
      return 'قواعد وتراكيب';
  }
}

export function canAccessLessonForLearner(
  state: AppState,
  lesson: InteractiveLesson,
): {
  allowed: boolean;
  unlockedCefrLevel: CefrLevel;
  reasonAr: string;
} {
  const report = getLearnerProgressReport(state);
  const unlockedLesson =
    INTERACTIVE_LESSONS.find((l) => l.orderIndex === report.unlockedStepNumber) ??
    INTERACTIVE_LESSONS[0];
  const unlockedCefrLevel = unlockedLesson?.cefrLevel ?? 'A0';
  const maxAllowedRank = LESSON_CEFR_RANK[unlockedCefrLevel] ?? 0;

  if (state.strictStepLock === false) {
    return {
      allowed: true,
      unlockedCefrLevel,
      reasonAr: `مسموح ضمن مسارك المفتوح (${lesson.cefrLevel}).`,
    };
  }

  if (isLessonUnlocked(state, lesson.orderIndex)) {
    return {
      allowed: true,
      unlockedCefrLevel,
      reasonAr: `مسموح وسبق فتحه في تقدمك (${lesson.cefrLevel}).`,
    };
  }

  if (LESSON_CEFR_RANK[lesson.cefrLevel] <= maxAllowedRank) {
    return {
      allowed: true,
      unlockedCefrLevel,
      reasonAr: `مسموح ضمن نفس مستواك الحالي (${unlockedCefrLevel}) لتبديل موضوع الدرس بدون قفز مستوى.`,
    };
  }

  return {
    allowed: false,
    unlockedCefrLevel,
    reasonAr: `هذا الدرس في مستوى أعلى (${lesson.cefrLevel}) ومقفل حالياً لأنك في مستوى ${unlockedCefrLevel}. يمكنك التبديل فقط بين الدروس المسموحة ضمن نفس مستواك (${unlockedCefrLevel}).`,
  };
}

function getCurrentActiveOrFirstAllowedLesson(state: AppState): InteractiveLesson {
  const ordered = [...INTERACTIVE_LESSONS].sort(
    (a, b) => a.orderIndex - b.orderIndex,
  );
  const currentNoteLesson = ordered.find((l) =>
    state.tasks.some(
      (t) => t.id === `task-lesson-swap-${l.id}` && t.slot === 'morning1' && t.status !== 'completed',
    ),
  );
  if (currentNoteLesson && canAccessLessonForLearner(state, currentNoteLesson).allowed) {
    return currentNoteLesson;
  }
  const report = getLearnerProgressReport(state);
  return (
    ordered.find((l) => l.orderIndex === report.unlockedStepNumber) ?? ordered[0]
  );
}

function resolveLessonByPreferenceOrId(
  state: AppState,
  preferenceOrLessonId: string,
): {
  lesson: InteractiveLesson;
  explicitTargetRequested: boolean;
  matchedLockedLesson?: InteractiveLesson;
} {
  const trimmed = preferenceOrLessonId.trim();
  const ordered = [...INTERACTIVE_LESSONS].sort(
    (a, b) => a.orderIndex - b.orderIndex,
  );
  const allowedOrdered = ordered.filter(
    (l) => canAccessLessonForLearner(state, l).allowed,
  );
  const fallbackAllowed = getCurrentActiveOrFirstAllowedLesson(state);

  if (trimmed) {
    const direct = getLessonById(trimmed);
    if (direct) {
      return { lesson: direct, explicitTargetRequested: true };
    }

    const lower = trimmed.toLowerCase();
    const idPrefixMatch = ordered.find((l) => l.id.toLowerCase().startsWith(lower));
    if (idPrefixMatch) {
      return { lesson: idPrefixMatch, explicitTargetRequested: true };
    }

    const numMatch =
      /(?:lesson[-_\s]*|الدرس\s*(?:رقم\s*)?|الخطوة\s*(?:رقم\s*)?|step\s*)(\d{1,2})/i.exec(
        trimmed,
      );
    if (numMatch) {
      const orderNum = Number.parseInt(numMatch[1], 10);
      const byOrder = ordered.find((l) => l.orderIndex === orderNum);
      if (byOrder) {
        return { lesson: byOrder, explicitTargetRequested: true };
      }
    }

    const scoreAgainstPool = (pool: InteractiveLesson[]): InteractiveLesson | null => {
      if (pool.length === 0) return null;
      const scores = new Map<string, number>();
      const poolIds = new Set(pool.map((l) => l.id));
      for (const rule of LESSON_PREFERENCE_RULES) {
        if (poolIds.has(rule.lessonId) && rule.pattern.test(trimmed)) {
          scores.set(rule.lessonId, (scores.get(rule.lessonId) ?? 0) + rule.weight);
        }
      }
      if (scores.size === 0) return null;
      let bestId = pool[0].id;
      let bestScore = -1;
      for (const lesson of pool) {
        const sc = scores.get(lesson.id) ?? 0;
        if (sc > bestScore) {
          bestScore = sc;
          bestId = lesson.id;
        }
      }
      return bestScore > 0 ? pool.find((l) => l.id === bestId) ?? null : null;
    };

    const allowedMatch = scoreAgainstPool(allowedOrdered);
    if (allowedMatch) {
      return { lesson: allowedMatch, explicitTargetRequested: false };
    }

    const lockedMatch = scoreAgainstPool(ordered);
    if (lockedMatch && !canAccessLessonForLearner(state, lockedMatch).allowed) {
      return {
        lesson: fallbackAllowed,
        explicitTargetRequested: true,
        matchedLockedLesson: lockedMatch,
      };
    }
  }

  return { lesson: fallbackAllowed, explicitTargetRequested: false };
}

export function switchTodayLessonByPreference(
  state: AppState,
  preferenceOrLessonId: string,
): {
  nextState: AppState;
  selectedLesson: InteractiveLesson;
  confirmationAr: string;
  wasBlocked?: boolean;
} {
  const resolution = resolveLessonByPreferenceOrId(
    state,
    preferenceOrLessonId,
  );
  const blockedCandidate =
    resolution.matchedLockedLesson ??
    (!canAccessLessonForLearner(state, resolution.lesson).allowed
      ? resolution.lesson
      : undefined);

  if (blockedCandidate) {
    const access = canAccessLessonForLearner(state, blockedCandidate);
    const sameLevelTitles = INTERACTIVE_LESSONS.filter(
      (l) => canAccessLessonForLearner(state, l).allowed,
    )
      .slice(0, 4)
      .map((l) => `${l.titleAr} (${getLessonTrackCategoryAr(l)})`)
      .join('، ');
    const currentSafeLesson = getCurrentActiveOrFirstAllowedLesson(state);
    return {
      nextState: state,
      selectedLesson: currentSafeLesson,
      wasBlocked: true,
      confirmationAr: `${access.reasonAr} الدروس المتاحة لك الآن: ${sameLevelTitles}.`,
    };
  }

  const selectedLesson = resolution.lesson;
  const nowIso = new Date().toISOString();

  const studyDates = getStudyDates(
    state.settings.startDate,
    state.settings.targetDate,
  );
  const activeDate =
    studyDates.find((d) => d === state.settings.currentDate) ??
    studyDates.find((d) => d >= state.settings.currentDate) ??
    studyDates[0] ??
    state.settings.currentDate;
  const activeDayIndex = Math.max(1, studyDates.indexOf(activeDate) + 1);
  const swapTaskId = `task-lesson-swap-${selectedLesson.id}`;

  const isSelectedLessonMatch = (task: StudyTask): boolean => {
    if (task.id === swapTaskId) return true;
    if (
      selectedLesson.linkedResourceId &&
      task.resourceId === selectedLesson.linkedResourceId
    ) {
      return true;
    }
    if (task.notesAr?.includes(selectedLesson.id)) return true;
    return false;
  };

  let promotedExisting = false;
  const cleanedTasks: StudyTask[] = [];
  for (const task of state.tasks) {
    if (
      task.id.startsWith('task-lesson-swap-') &&
      task.id !== swapTaskId &&
      task.status !== 'completed'
    ) {
      continue;
    }

    if (!promotedExisting && task.status !== 'completed' && isSelectedLessonMatch(task)) {
      promotedExisting = true;
      cleanedTasks.push({
        ...task,
        dayIndex: activeDayIndex,
        scheduledDate: activeDate,
        slot: 'morning1',
        priority: 'critical',
        notesAr: `درس اليوم المختار بناءً على رغبتك · ${selectedLesson.id}`,
        planSuitabilityScore: 100,
        planMatchReasonAr: `تبديل درس اليوم بناءً على رغبة الطالب: ${selectedLesson.titleAr} (${selectedLesson.cefrLevel})`,
      });
      continue;
    }

    if (
      task.status !== 'completed' &&
      task.scheduledDate === activeDate &&
      task.slot === 'morning1'
    ) {
      cleanedTasks.push({
        ...task,
        slot: 'morning2',
      });
      continue;
    }

    cleanedTasks.push(task);
  }

  if (!promotedExisting) {
    cleanedTasks.unshift({
      id: swapTaskId,
      dayIndex: activeDayIndex,
      scheduledDate: activeDate,
      slot: 'morning1',
      titleAr: `درس اليوم المختار: ${selectedLesson.titleAr}`,
      titleEn: selectedLesson.titleEn,
      descriptionAr: selectedLesson.goalAr,
      priority: 'critical',
      estMinutes: 25,
      kind: 'practice',
      ...(selectedLesson.linkedResourceId
        ? { resourceId: selectedLesson.linkedResourceId }
        : {}),
      ...(selectedLesson.linkedQuizId
        ? { quizId: selectedLesson.linkedQuizId }
        : {}),
      status: 'pending',
      completedEpisodes: [],
      completedMinutes: 0,
      notesAr: `تبديل درس اليوم بناءً على رغبة الطالب · ${selectedLesson.id}`,
      planSuitabilityScore: 100,
      planMatchReasonAr: `اختيار الطالب المباشر: ${selectedLesson.titleAr} (${selectedLesson.cefrLevel})`,
    });
  }

  const orderedTasks = sortTasksChronologically(cleanedTasks);
  const swapNote = `تم تحديث درس اليوم حسب رغبتك إلى: ${selectedLesson.titleAr} (مستوى ${selectedLesson.cefrLevel}).`;

  let nextState: AppState = {
    ...state,
    tasks: orderedTasks,
    strictStepLock: state.strictStepLock,
    smartPlanNotesAr: [
      swapNote,
      ...(state.smartPlanNotesAr ?? []).filter((n) => n !== swapNote).slice(0, 4),
    ],
    ...(state.studentPresence
      ? {
          studentPresence: {
            ...state.studentPresence,
            currentLessonTitleAr: selectedLesson.titleAr,
          },
        }
      : {}),
    updatedAt: nowIso,
  };

  nextState = recordSiteActivityEvent(nextState, {
    kind: 'lesson_swapped',
    titleAr: `تبديل درس اليوم: ${selectedLesson.titleAr}`,
    detailAr: `المستوى ${selectedLesson.cefrLevel} · بناءً على طلب: ${preferenceOrLessonId.trim() || selectedLesson.titleAr}`,
    routeTab: 'today',
    lessonId: selectedLesson.id,
    resourceId: selectedLesson.linkedResourceId,
    quizId: selectedLesson.linkedQuizId,
  });

  const userName = state.settings.userName || 'حسام';
  const trackLabel = getLessonTrackCategoryAr(selectedLesson);
  const confirmationAr = `بكل سرور يا ${userName}! جهّزت لك الآن درس «${selectedLesson.titleAr}» ضمن مستواك (${selectedLesson.cefrLevel} · ${trackLabel}) في مقدمة خطة اليوم. هدف الدرس: ${selectedLesson.goalAr}`;

  return {
    nextState,
    selectedLesson,
    confirmationAr,
    wasBlocked: false,
  };
}
