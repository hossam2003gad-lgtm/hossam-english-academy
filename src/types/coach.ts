/**
 * Shared TypeScript contracts for the English Interview Coach application.
 * Used across curriculum data, adaptive scheduler, storage, YouTube studio,
 * interactive quiz engine, and timeline UI components.
 */

export type InterviewType = 'job' | 'visa' | 'university' | 'general';

export type TimeSlot = 'morning1' | 'morning2' | 'evening1' | 'evening2';

export type TaskPriority = 'critical' | 'high' | 'normal';

export type TaskKind = 'video' | 'playlist_slice' | 'practice' | 'quiz';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'delayed';

export type ResourceCategory =
  | 'foundation'
  | 'conversation'
  | 'interview'
  | 'shadowing'
  | 'mock'
  | 'custom';

export type TrackTier = 'recommended' | 'optional' | 'custom';

export interface PlaylistEpisode {
  /** 1-based episode number within the playlist */
  index: number;
  videoId: string;
  title: string;
  titleAr?: string;
  estMinutes: number;
  url?: string;
  isHighYield?: boolean;
}

export interface EpisodeRange {
  /** 1-based inclusive start episode */
  startEpisode: number;
  /** 1-based inclusive end episode */
  endEpisode: number;
  /** Optional curated/custom non-contiguous subset of 1-based episode indices (e.g. [3, 11, 13, 14]) */
  selectedEpisodes?: number[];
}

export interface VideoTimeRange {
  startSec: number;
  endSec: number;
  segmentId?: string;
  titleAr?: string;
}

export interface VideoSegment {
  id: string;
  index: number;
  titleAr: string;
  titleEn?: string;
  startSec: number;
  endSec: number;
  estMinutes: number;
  focusTagAr?: string;
  descriptionAr?: string;
}

export interface VideoResource {
  id: string;
  kind: 'video' | 'playlist';
  titleAr: string;
  titleEn?: string;
  channel: string;
  category: ResourceCategory;
  descriptionAr: string;
  youtubeUrl: string;
  /** Required when kind === 'video' */
  videoId?: string;
  /** Required when kind === 'playlist' */
  playlistId?: string;
  /** Full duration in seconds (useful for mega-videos such as 100-hour tracks) */
  durationSec?: number;
  estMinutes: number;
  /** Default start timestamp in seconds for single-video clips */
  startSec?: number;
  /** Default end timestamp in seconds for single-video clips */
  endSec?: number;
  /** Structured chapter/time chunks for long single videos */
  segments?: VideoSegment[];
  /** Full ordered list of episodes for playlists */
  episodes?: PlaylistEpisode[];
  /** Default customizable episode slice (e.g. startEpisode: 3, endEpisode: 10) */
  defaultRange?: EpisodeRange;
  /** Curated high-yield episode numbers for quick selection */
  recommendedEpisodes?: number[];
  /** Whether this resource belongs to the primary interview track or optional/custom tracks */
  track?: TrackTier;
  /** Clear Arabic note explaining why this resource is prioritized or kept optional */
  whyRecommendedAr?: string;
  /** Suggested schedule day (1-based) and slot when auto-building default plan */
  dayHint?: number;
  slotHint?: TimeSlot;
  priority: TaskPriority;
  interviewTypes?: InterviewType[];
  linkedQuizId?: string;
  isCustom?: boolean;
  tags?: string[];
}

export type QuestionType = 'mcq' | 'fix' | 'fill' | 'interview_prompt';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  promptAr: string;
  promptEn?: string;
  explanationAr: string;
  hintAr?: string;
  difficulty?: 'beginner' | 'elementary' | 'intermediate';
  skillTag?: string;
}

export interface McqQuestion extends BaseQuestion {
  type: 'mcq';
  options: string[];
  correctIndex: number;
}

export interface FixQuestion extends BaseQuestion {
  type: 'fix';
  incorrectSentence: string;
  acceptedAnswers: string[];
  modelCorrection: string;
}

export interface FillQuestion extends BaseQuestion {
  type: 'fill';
  /** Sentence with ___ placeholders or assembly prompt */
  sentenceTemplate: string;
  /** Optional interactive word bank tokens for tap-to-assemble or tap-to-fill */
  wordBank?: string[];
  acceptedAnswers: string[];
  correctAnswer: string;
}

export interface InterviewPromptQuestion extends BaseQuestion {
  type: 'interview_prompt';
  framework?: 'STAR' | 'Present-Past-Future' | 'General';
  keyPointsAr: string[];
  rubricItemsAr: string[];
  modelAnswerEn: string;
  modelAnswerAr?: string;
  sampleKeywords?: string[];
}

export type QuizQuestion =
  | McqQuestion
  | FixQuestion
  | FillQuestion
  | InterviewPromptQuestion;

export type Question = QuizQuestion;

export interface Quiz {
  id: string;
  titleAr: string;
  titleEn?: string;
  descriptionAr: string;
  moduleTagAr: string;
  dayHint?: number;
  relatedResourceIds?: string[];
  estMinutes: number;
  passingScorePct: number;
  questions: QuizQuestion[];
}

export interface QuizProgress {
  quizId: string;
  completed: boolean;
  bestScorePct: number;
  lastScorePct: number;
  attemptsCount: number;
  lastAttemptAt: string;
  wrongQuestionIds: string[];
  /** Self-check readiness scores (1-5) keyed by interview_prompt question ID */
  selfRatings?: Record<string, number>;
  /** Saved user written/practiced responses keyed by question ID */
  savedResponses?: Record<string, string>;
}

export interface UserSettings {
  /** ISO date YYYY-MM-DD, default '2026-11-28' */
  startDate: string;
  /** ISO date YYYY-MM-DD, default '2026-12-05' */
  interviewDate: string;
  /** Active or simulated current date YYYY-MM-DD, default '2026-11-27' */
  currentDate: string;
  interviewType: InterviewType;
  /** Target free study hours per day, default 7 */
  dailyHours: number;
  /** Optional custom minute targets per daily slot */
  slotWeights?: Record<TimeSlot, number>;
  /** Active resource IDs included in schedule generation */
  activeTrackIds: string[];
  /** Per-playlist episode slice limits keyed by VideoResource.id */
  playlistLimits: Record<string, EpisodeRange>;
  /** Per-video timestamp limits keyed by VideoResource.id */
  videoTimeLimits: Record<string, VideoTimeRange>;
  studentName?: string;
}

export interface StudyTask {
  id: string;
  dayIndex: number;
  scheduledDate: string;
  slot: TimeSlot;
  titleAr: string;
  titleEn?: string;
  descriptionAr: string;
  priority: TaskPriority;
  estMinutes: number;
  kind: TaskKind;
  resourceId?: string;
  videoSegment?: VideoTimeRange;
  episodeRange?: EpisodeRange;
  quizId?: string;
  status: TaskStatus;
  completedEpisodes: number[];
  completedMinutes: number;
  delayCount?: number;
  originalScheduledDate?: string;
  notesAr?: string;
}

export interface RescheduleLogEntry {
  id: string;
  timestamp: string;
  trigger:
    | 'delay_task'
    | 'delay_day'
    | 'auto_overdue'
    | 'rebalance'
    | 'settings_change';
  summaryAr: string;
  detailsAr: string[];
  shiftedTasksCount: number;
  trimmedTasksCount: number;
  compressionMode: boolean;
  overCapacityWarning: boolean;
}

export interface DelayRescheduleOptions {
  taskId?: string;
  dayIndex?: number;
  date?: string;
  currentDate?: string;
  mode?: 'delay_task' | 'delay_day' | 'auto_overdue' | 'rebalance';
  reasonAr?: string;
}

export interface RescheduleResult {
  state: AppState;
  shiftedTasksCount: number;
  trimmedTasksCount: number;
  compressionMode: boolean;
  overCapacityWarning: boolean;
  rescheduleSummary: string;
  detailsAr: string[];
}

export interface DaySummary {
  dayIndex: number;
  date: string;
  dayNameAr: string;
  tasks: StudyTask[];
  totalMinutes: number;
  completedMinutes: number;
  isToday: boolean;
  isPast: boolean;
  hasDelayed: boolean;
}

export interface AppState {
  version: number;
  settings: UserSettings;
  customResources: VideoResource[];
  tasks: StudyTask[];
  /** Persistent watched episode indices per playlist resourceId */
  watchedEpisodes: Record<string, number[]>;
  /** Persistent watched segment IDs per mega-video resourceId */
  watchedSegments: Record<string, string[]>;
  quizProgress: Record<string, QuizProgress>;
  rescheduleHistory: RescheduleLogEntry[];
  lastReschedule?: RescheduleLogEntry;
  updatedAt: string;
}
