/**
 * Shared TypeScript contracts for Hossam's English Learning Academy & AI Coach.
 * Used across curriculum data, free GitHub AI providers, adaptive scheduler,
 * storage, YouTube studio, interactive quiz engine, AI tutor chat, and timeline UI.
 */

export type LearningGoal =
  | 'daily_fluency'
  | 'general_foundation'
  | 'listening_speaking'
  | 'work_career';

/** Legacy alias preserved for smooth migration across components and utils */
export type InterviewType = LearningGoal;

export type EnglishLevel = 'A1-A2' | 'A2-B1' | 'B1-B2' | 'B2-C1';

export type TimeSlot = 'morning1' | 'morning2' | 'evening1' | 'evening2';

export type TaskPriority = 'critical' | 'high' | 'normal';

export type TaskKind = 'video' | 'playlist_slice' | 'practice' | 'quiz';

export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'delayed';

export type ResourceCategory =
  | 'foundation'
  | 'phonetics'
  | 'conversation'
  | 'listening'
  | 'grammar'
  | 'shadowing'
  | 'practice_hub'
  | 'work_career'
  | 'interview'
  | 'mock'
  | 'custom';

export type TrackTier = 'recommended' | 'optional' | 'custom';

export type AiProviderId =
  | 'auto'
  | 'pollinations'
  | 'ovhcloud'
  | 'kilo'
  | 'llm7'
  | 'groq'
  | 'gemini'
  | 'openrouter'
  | 'cerebras'
  | 'mistral'
  | 'runcrate'
  | 'zhipu'
  | 'siliconflow'
  | 'modelscope'
  | 'dashscope'
  | 'deepseek'
  | 'moonshot'
  | 'local';

export type AudioAccent = 'en-US' | 'en-GB';
export type AudioSpeed = 0.7 | 0.95 | 1.15;

export interface AudioSettings {
  accent: AudioAccent;
  rate: AudioSpeed;
  soundEffects: boolean;
  voicePreference?: 'female' | 'auto';
  preferredVoiceName?: string;
  /** Preferred Edge/Neural female voice ID, e.g. 'en-US-AvaNeural' */
  preferredNeuralVoiceId?: string;
}

export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface TapBuilderTask {
  promptAr: string;
  promptEn?: string;
  hintEn?: string;
  targetSentenceEn: string;
  wordBank: string[];
}

export interface AudioMatchOption {
  wordEn: string;
  meaningAr: string;
}

export interface AudioMatchTask {
  promptAr: string;
  promptEn?: string;
  hintEn?: string;
  spokenWordEn: string;
  options: AudioMatchOption[];
  correctIndex: number;
}

export interface AiLessonVerification {
  lessonId: string;
  passed: boolean;
  scorePct: number;
  feedbackAr: string;
  correctedEn?: string;
  studentAnswerEn: string;
  verifiedAt: string;
}

export interface CefrLevelStat {
  level: CefrLevel;
  labelAr: string;
  totalLessons: number;
  completedLessons: number;
  verifiedLessons: number;
  completionPct: number;
  averageAiScorePct: number;
}

export interface LearnerProgressReport {
  overallSuccessRatePct: number;
  currentCefrLevel: CefrLevel;
  currentCefrLabelAr: string;
  cefrBreakdown: CefrLevelStat[];
  unlockedStepNumber: number;
  totalStepsCount: number;
  completedStepsCount: number;
  verifiedStepsCount: number;
  averageQuizScorePct: number;
  averageAiVerificationScorePct: number;
  averagePronunciationScorePct: number;
  xpPoints: number;
}

export interface FluencyRoadmapTierStat {
  level: CefrLevel;
  titleAr: string;
  goalAr: string;
  unlocked: boolean;
  completed: boolean;
  completionPct: number;
  videosCount: number;
  watchedCount: number;
  recommendedResourceId?: string;
}

export interface FluencyRoadmapProgress {
  currentFluencyLevel: CefrLevel;
  currentFluencyLabelAr: string;
  overallFluencyPct: number;
  tiers: FluencyRoadmapTierStat[];
  nextRecommendedResourceId?: string;
}

export type WorkDomainId =
  | 'percentages'
  | 'trading'
  | 'ai'
  | 'programming'
  | 'networking';

export interface WorkDomainMeta {
  id: WorkDomainId;
  titleAr: string;
  shortAr: string;
  subtitleAr: string;
  titleEn: string;
  linkedResourceId?: string;
}

export interface WorkTermItem {
  id: string;
  domain: WorkDomainId;
  termEn: string;
  phoneticAr: string;
  ipa?: string;
  meaningAr: string;
  usageNoteAr: string;
  exampleEn: string;
  exampleAr: string;
  commonMistakeEn?: string;
  correctFormEn?: string;
  cefrHint: CefrLevel;
}

export interface PercentagePatternItem {
  id: string;
  expressionEn: string;
  spokenEn: string;
  phoneticAr: string;
  meaningAr: string;
  domainTagAr: string;
  exampleEn: string;
  exampleAr: string;
}

export interface WorkPhraseTemplate {
  id: string;
  domain: WorkDomainId;
  scenarioAr: string;
  templateEn: string;
  meaningAr: string;
  phoneticAr: string;
}

export interface VocabCard {
  id: string;
  wordEn: string;
  phoneticAr: string;
  ipa?: string;
  meaningAr: string;
  exampleEn: string;
  exampleAr: string;
  lessonDay: number;
  domain?: WorkDomainId | 'general';
}

export interface PhoneticDrill {
  id: string;
  titleAr: string;
  contrastEn: string;
  tipAr: string;
  pairA: { text: string; phoneticAr: string; meaningAr: string };
  pairB: { text: string; phoneticAr: string; meaningAr: string };
  practiceSentenceEn: string;
  practiceSentenceAr: string;
}

export interface InteractiveLesson {
  id: string;
  orderIndex: number;
  cefrLevel: CefrLevel;
  dayNumber: number;
  weekNumber: 1 | 2 | 3 | 4;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  ruleTitleAr: string;
  ruleExplanationAr: string;
  whyItMattersAr?: string;
  simpleBreakdownAr?: string[];
  pronunciationSecretAr?: string;
  commonMistakeEn: string;
  correctFormEn: string;
  vocabCards: VocabCard[];
  speakingPhrases: Array<{ en: string; ar: string; phoneticAr: string }>;
  tapBuilderTask?: TapBuilderTask;
  audioMatchTask?: AudioMatchTask;
  dictationSentenceEn: string;
  dictationHintAr: string;
  aiVerificationPromptAr: string;
  aiVerificationPromptEn: string;
  aiVerificationSampleEn: string;
  linkedResourceId?: string;
  videoTakeawaysAr?: string[];
  linkedQuizId?: string;
  /** Gentle listen-and-echo Stage 3 without forced conversation for A0 beginners */
  isListenOnlyStage3?: boolean;
  /** Marks absolute-zero starter lessons (A0 Steps 1-3) for strict beginner scaffolding */
  isFoundationalZero?: boolean;
}

export type AiTutorMode =
  | 'daily_chat'
  | 'grammar_fix'
  | 'lesson_quiz'
  | 'roleplay';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: string;
  providerId?: AiProviderId;
  model?: string;
  mode?: AiTutorMode;
  usedFallback?: boolean;
  lessonTagAr?: string;
}

export type DailyMood = 'energized' | 'steady' | 'tired';

export type TutorTaskRole =
  | 'live-voice'
  | 'workbook-socratic'
  | 'capstone-exam'
  | 'weekly-plan'
  | 'roleplay-upgrade';

export interface AiTutorSettings {
  providerId: AiProviderId;
  model: string;
  /** User-supplied free API keys stored locally in browser storage only */
  apiKeys: Partial<Record<AiProviderId, string>>;
  autoSpeak: boolean;
  defaultMode: AiTutorMode;
  preferredReplyLanguage?: 'bilingual' | 'english_simple';
  moaLiteEnabled?: boolean;
}

export interface AiModelOption {
  id: string;
  labelAr: string;
  contextWindow?: string;
  notesAr?: string;
}

export interface AiProviderInfo {
  id: AiProviderId;
  nameAr: string;
  nameEn: string;
  badgeAr: string;
  descriptionAr: string;
  requiresKey: boolean;
  supportsBrowserCors: boolean;
  baseUrl: string;
  chatEndpoint: string;
  defaultModel: string;
  availableModels: AiModelOption[];
  rateLimitAr: string;
  getKeyUrl?: string;
  docsUrl: string;
  signupNoteAr: string;
  isLocalFallback?: boolean;
  /** Keep provider ID routable for backwards compatibility while hiding it from primary UI cards */
  hiddenInUi?: boolean;
}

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
  /** Optional curated/custom non-contiguous subset of 1-based episode indices (e.g. [3, 6, 10, 12, 14]) */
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
  /** Whether this resource belongs to the primary recommended track or optional/custom tracks */
  track?: TrackTier;
  /** Clear Arabic note explaining why this resource is prioritized or kept optional */
  whyRecommendedAr?: string;
  /** Suggested schedule day (1-based) and slot when auto-building default plan */
  dayHint?: number;
  slotHint?: TimeSlot;
  priority: TaskPriority;
  /** CEFR fluency target for progressive video unlock & recommendation (`A0`..`C1`) */
  cefrLevel?: CefrLevel;
  /** Marks authentic foreign-speaker conversation / native-speed videos */
  nativeConversationTier?: boolean;
  /** Short Arabic label describing conversation style (podcast, street chat, real dialogue, etc.) */
  conversationStyleAr?: string;
  learningGoals?: LearningGoal[];
  /** Best-matched high-level learning plans for quick UI badges & filtering */
  bestForPlans?: LearningGoal[];
  /** Plan-specific suitability weight (1-100, higher = stronger fit for that plan) */
  planPriorityByGoal?: Partial<Record<LearningGoal, number>>;
  /** Legacy alias kept optional for smooth compatibility */
  interviewTypes?: LearningGoal[];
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
  hintEn?: string;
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

/** Semantic alias for general speaking/writing prompts */
export type SpeakingPromptQuestion = InterviewPromptQuestion;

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
  /** Self-check readiness scores (1-5) keyed by speaking/prompt question ID */
  selfRatings?: Record<string, number>;
  /** Saved user written/practiced responses keyed by question ID */
  savedResponses?: Record<string, string>;
}

export interface WordDiagnosisItem {
  word: string;
  heardWord?: string;
  status: 'matched' | 'close' | 'missed';
  phoneticTipAr?: string;
}

export interface DetailedPronunciationDiagnosis {
  accuracyPct: number;
  matchedWords: string[];
  missedWords: string[];
  closeWords: string[];
  wordBreakdown: WordDiagnosisItem[];
  audioDetected: boolean;
  peakLevelPct?: number;
  spokenNormalized: string;
  feedbackAr: string;
  issuesSummaryAr: string[];
}

export interface AdaptivePlanAnalysis {
  adaptedAt: string;
  weakAreasAr: string[];
  focusLessonIds: string[];
  remedialTasksAdded: number;
  summaryAr: string;
}

export interface AiBrainTaskSpec {
  titleAr: string;
  titleEn?: string;
  descriptionAr: string;
  slot: TimeSlot;
  estMinutes: number;
  priority: TaskPriority;
  workDomain?: 'general' | 'trading' | 'ai' | 'programming' | 'networking';
}

export interface AiBrainPlanDecision {
  reasoningAr: string;
  headlineAr: string;
  difficultyAdjustment: 'ease' | 'steady' | 'accelerate';
  focusDomainAr: string;
  newAdaptiveTasks: AiBrainTaskSpec[];
  postponeTaskIds?: string[];
  highlightTipAr: string;
  providerId?: AiProviderId;
  model?: string;
  usedFallback?: boolean;
  createdAt: string;
}

export interface AiRankedVideoSource {
  resourceId: string;
  score: number;
  rank: number;
  matchLevelAr: string;
  reasonAr: string;
  recommendedEpisodeIndex?: number;
  recommendedSegmentId?: string;
  cefrLevel: CefrLevel;
  isActiveInPlan: boolean;
}

export interface AiRankedExternalPlatform {
  channelId: string;
  name: string;
  url: string;
  score: number;
  rank: number;
  kind: 'youtube' | 'platform' | 'podcast' | 'challenge';
  reasonAr: string;
}

export interface AiNextLessonPick {
  lessonId: string;
  orderIndex: number;
  titleAr: string;
  titleEn: string;
  cefrLevel: CefrLevel;
  reasonAr: string;
  recommendedActionAr: string;
  suggestedStep: 1 | 2 | 3 | 4;
}

export interface AiSourceAndLessonRecommendation {
  headlineAr: string;
  summaryAr: string;
  planFitNoteAr: string;
  nextLesson: AiNextLessonPick;
  topVideoResourceId: string;
  topVideoEpisodeIndex?: number;
  topVideoSegmentId?: string;
  topVideoReasonAr: string;
  topExternalChannelId: string;
  topExternalChannelReasonAr: string;
  rankedVideoSources: AiRankedVideoSource[];
  rankedExternalChannels: AiRankedExternalPlatform[];
  weakSpotFocusAr?: string[];
  providerId: AiProviderId;
  model: string;
  usedFallback: boolean;
  createdAt: string;
}

export interface RankSourcesAndPickNextLessonOptions {
  state: AppState;
  userFocusNoteAr?: string;
  resources?: VideoResource[];
  externalChannels?: CuratedExternalChannel[];
  fetchFn?: typeof fetch;
}

export interface UserSettings {
  /** Personalized learner name, default 'حسام' */
  userName: string;
  /** Legacy optional alias synced with userName */
  studentName?: string;
  /** Current CEFR level estimate */
  currentLevel: EnglishLevel;
  /** Primary learning goal */
  learningGoal: LearningGoal;
  /** Mastery-based progression mode ("النهاية بالإتقان وليس بالمقابلة"), default true */
  masteryMode?: boolean;
  /** Target completion date ISO YYYY-MM-DD, default '2026-12-26' */
  targetDate: string;
  /** Legacy alias synced with learningGoal */
  interviewType?: LearningGoal;
  /** Legacy alias synced with targetDate */
  interviewDate?: string;
  /** ISO date YYYY-MM-DD, default '2026-11-28' */
  startDate: string;
  /** Active or simulated current date YYYY-MM-DD, default '2026-11-27' */
  currentDate: string;
  /** Target free study hours per day, default 3 */
  dailyHours: number;
  /** Optional custom minute targets per daily slot */
  slotWeights?: Record<TimeSlot, number>;
  /** Active resource IDs included in schedule generation */
  activeTrackIds: string[];
  /** When true, changing learningGoal/currentLevel preserves manual activeTrackIds */
  lockActiveTracks?: boolean;
  /** Per-playlist episode slice limits keyed by VideoResource.id */
  playlistLimits: Record<string, EpisodeRange>;
  /** Per-video timestamp limits keyed by VideoResource.id */
  videoTimeLimits: Record<string, VideoTimeRange>;
  /** AI English Tutor preferences */
  aiTutor: AiTutorSettings;
  /** Audio pronunciation & sound effects preferences */
  audio?: AudioSettings;
  /** Study pace preset label */
  pacePreset?: 'light' | 'balanced' | 'intensive';
  /** Optional adaptive coaching notes */
  adaptiveNotesAr?: string[];
  /** Daily energy / mood state for adaptive pacing */
  dailyMood?: DailyMood;
  /** Enable lightweight Mixture-of-Agents synthesis for deep tasks */
  moaLiteEnabled?: boolean;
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
  /** Computed suitability score (0-100) for the active LearningGoal & EnglishLevel */
  planSuitabilityScore?: number;
  /** Short Arabic label explaining why this task fits the active plan */
  planMatchReasonAr?: string;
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

export interface LessonDraftProgress {
  heardVocabIds: string[];
  tapSolved: boolean;
  audioMatchSolved: boolean;
  videoTakeawaysConfirmed: boolean;
  practicedPhraseIndices: number[];
  dictationInput: string;
  dictationSolved: boolean;
  aiAnswerInput: string;
  lastStep: 1 | 2 | 3 | 4;
  updatedAt: string;
}

export type DailySkillTrack = 'grammar' | 'expression' | 'conversation' | 'writing';

export type TeacherStrandId =
  | 'form_grammar_lexis'
  | 'input_listening'
  | 'output_speaking'
  | 'fluency_writing_typing';

export interface TeacherSessionStage {
  id: TeacherStrandId;
  order: 1 | 2 | 3 | 4;
  nationStrandEn: string;
  weightPct: number;
  titleAr: string;
  teacherNoteAr: string;
  estMinutes: number;
  status: 'done' | 'active' | 'up_next';
  actionKind:
    | 'lesson_step1'
    | 'lesson_step2'
    | 'lesson_step3'
    | 'lesson_gate'
    | 'typing_lab';
  targetLessonId: string;
  targetTypingLessonId?: string;
}

export interface PersonalTeacherDailyPlan {
  cefrLevel: CefrLevel;
  activeLessonId: string;
  activeLessonOrder: number;
  activeLessonTitleAr: string;
  teacherGreetingAr: string;
  teacherWhyTodayAr: string;
  totalMinutes: number;
  completedStagesCount: number;
  nextActiveStageId: TeacherStrandId;
  methodologySummaryAr: string;
  recommendedTypingLessonId: string;
  recommendedTypingTitleAr: string;
  workTermSpotAr: string;
  stages: TeacherSessionStage[];
}

export interface TypingLessonResult {
  lessonId: string;
  bestWpm: number;
  bestAccuracyPct: number;
  attempts: number;
  passed: boolean;
  completedAt: string;
}

export type StudyActivityBucket =
  | 'lessons'
  | 'video_books'
  | 'quizzes'
  | 'speaking'
  | 'typing'
  | 'ai_tutor'
  | 'general';

export interface PostVideoQuizQuestion {
  id: string;
  questionAr: string;
  questionEn: string;
  hintEn?: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
}

export interface PostVideoComprehensionRecord {
  resourceId: string;
  lessonId?: string;
  videoTitleAr: string;
  scorePct: number;
  passed: boolean;
  studentSummary?: string;
  teacherFeedbackAr: string;
  completedAt: string;
}

export interface FreeBookResource {
  id: string;
  titleAr: string;
  titleEn: string;
  sourceName: string;
  cefrLevel: CefrLevel | 'A0-B1';
  format: 'pdf' | 'web_book' | 'graded_reader' | 'audio_book';
  domain: 'general' | 'grammar' | 'reading' | 'listening' | 'work_tech';
  url: string;
  descriptionAr: string;
  chaptersHintAr: string;
  estMinutes: number;
  isDownloadablePdf?: boolean;
  learningGoals?: LearningGoal[];
  bestForPlans?: LearningGoal[];
  planPriorityByGoal?: Partial<Record<LearningGoal, number>>;
}

export interface CuratedExternalChannel {
  id: string;
  name: string;
  accentLabelAr: string;
  levelRangeAr: string;
  focusAr: string;
  url: string;
  learningGoals?: LearningGoal[];
  bestForPlans?: LearningGoal[];
  cefrLevels?: CefrLevel[];
  planPriorityByGoal?: Partial<Record<LearningGoal, number>>;
  kind?: 'youtube' | 'platform' | 'podcast' | 'challenge';
}

export interface VideoWatchRecord {
  resourceId: string;
  videoId?: string;
  titleAr: string;
  episodeIndex?: number;
  segmentId?: string;
  lastPositionSec: number;
  maxPositionSec: number;
  durationSec: number;
  watchedSeconds: number;
  watchPct: number;
  playbackRate?: number;
  completedCount?: number;
  lastWatchedAt: string;
}

export type ActivityEventKind =
  | 'video_progress'
  | 'video_completed'
  | 'book_read'
  | 'challenge_completed'
  | 'platform_visit'
  | 'lesson_stage'
  | 'quiz_completed'
  | 'typing_completed'
  | 'speaking_drill'
  | 'ai_tutor_turn'
  | 'plan_evolved'
  | 'teacher_directive'
  | 'teacher_chat'
  | 'teacher_resource'
  | 'lesson_swapped'
  | 'tab_visit';

export interface ActivityEvent {
  id: string;
  kind: ActivityEventKind;
  titleAr: string;
  detailAr?: string;
  routeTab?: string;
  resourceId?: string;
  lessonId?: string;
  quizId?: string;
  challengeId?: string;
  scorePct?: number;
  durationSec?: number;
  timestamp: string;
}

export interface ExternalPlatformVisitStat {
  clicks: number;
  lastVisitedAt: string;
}

export type ChallengeResponseType = 'mcq' | 'written' | 'oral' | 'bilingual_bridge';

export interface DailyMicroChallenge {
  id: string;
  titleAr: string;
  skillLabelAr: string;
  cefrLevel: CefrLevel;
  learningGoals: LearningGoal[];
  xpReward: number;
  responseType?: ChallengeResponseType;
  promptEn: string;
  promptAr: string;
  bilingualBridgeArEn?: string;
  hintAr: string;
  options: string[];
  correctIndex: number;
  acceptedAnswers?: string[];
  targetSpeechEn?: string;
  sampleAnswerEn?: string;
  explanationAr: string;
  linkedChannelId?: string;
}

export interface AiPlanEvolutionReport {
  observedSummaryAr: string;
  watchedVideosSummaryAr: string;
  completedVideosCount: number;
  watchedMinutesTotal: number;
  completedChallengesCount: number;
  recentEventsCount: number;
  shouldUpgradeLevel: boolean;
  suggestedNextLevel?: EnglishLevel;
  upgradeReasonAr: string;
  suggestedGoal?: LearningGoal;
  suggestedPace?: 'light' | 'balanced' | 'intensive';
  focusPillarsAr: string[];
  recommendedChallengeId?: string;
  recommendedVideoId?: string;
  activityHighlightsAr: string[];
}

export interface StudyTelemetry {
  totalActiveSeconds: number;
  byDateSeconds: Record<string, number>;
  byBucketSeconds: Record<StudyActivityBucket, number>;
  sessionsCount: number;
  lastActiveDate: string;
  activeDates: string[];
  readBookIds: string[];
  completedVideoIds: string[];
  postVideoChecks: Record<string, PostVideoComprehensionRecord>;
  /** Real-time per-video playback tracking (watch %, seconds watched, playback speed) */
  videoWatchLogs?: Record<string, VideoWatchRecord>;
  /** Completed in-app & external interactive challenge IDs */
  completedChallengeIds?: string[];
  /** Best score per completed challenge ID */
  challengeScores?: Record<string, number>;
  /** Visits to external learning & challenge platforms */
  externalPlatformHits?: Record<string, ExternalPlatformVisitStat>;
  /** Capped rolling site-wide activity feed read by AI tutor & plan engine */
  recentEvents?: ActivityEvent[];
}

export interface LearnerRecurringError {
  tag: string;
  exampleEn: string;
  correctionEn: string;
  count: number;
  lastSeenAt: string;
}

export interface LearnerMoodEntry {
  date: string;
  mood: DailyMood;
}

export interface LearnerMemoryProfile {
  learnerName: string;
  cefrTarget: CefrLevel;
  interests: string[];
  recurringErrors: LearnerRecurringError[];
  knownWordIds: string[];
  learningWordIds: string[];
  moodHistory: LearnerMoodEntry[];
  lastCoachNoteAr: string;
}

export type FsrsCardKind = 'vocab' | 'error' | 'chunk';
export type FsrsCardState = 0 | 1 | 2 | 3;

export interface FsrsCardRecord {
  id: string;
  frontEn: string;
  backAr: string;
  lessonId: string;
  kind: FsrsCardKind;
  ipa?: string;
  exampleEn?: string;
  arabicContrastTip?: string;
  /** ts-fsrs Card compatible fields (ISO strings for JSON persistence) */
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days?: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: FsrsCardState;
  last_review?: string;
}

export interface StreakFreezeState {
  availableFreezes: number;
  maxFreezes: number;
  frozenDates: string[];
}

export interface WeeklyGrowthReport {
  weekStart: string;
  totalMinutes: number;
  lessonsCompleted: number;
  bestTypingWpm: number;
  improvedErrors: string[];
  nextFocusPriorities: string[];
}

export interface LessonStageGateState {
  lessonId: string;
  videoWatchedPct: number;
  videoCheckpointsPassed: string[];
  workbookStudied: boolean;
  discussionPassed: boolean;
  discussionTurns: number;
  quizPassed: boolean;
  quizScorePct: number;
  updatedAt?: string;
}

export interface PeriodicCheckpointProgress {
  checkpointId: string;
  afterLessonOrder: 3 | 6 | 9 | 12;
  passed: boolean;
  bestScorePct: number;
  lastScorePct: number;
  attemptsCount: number;
  completedAt?: string;
  wrongQuestionIds?: string[];
}

export interface CapstoneExamProgress {
  examId: string;
  levelGroup: 'A0' | 'A1' | 'A2-B1';
  passed: boolean;
  scorePct: number;
  bestScorePct: number;
  sectionScores: {
    listeningPct: number;
    readingPct: number;
    oralPct: number;
    writtenPct: number;
  };
  attemptsCount: number;
  completedAt?: string;
  feedbackAr?: string;
}

export type PlacementSkillTag =
  | 'alphabet_sounds'
  | 'basic_vocab'
  | 'pronouns_to_be'
  | 'present_simple'
  | 'past_simple'
  | 'connectors'
  | 'listening_comprehension'
  | 'fluency_modal';

export interface PlacementDiagnosticQuestion {
  id: string;
  order: number;
  cefrTarget: CefrLevel;
  skillTag: PlacementSkillTag;
  promptAr: string;
  promptEn: string;
  hintAr: string;
  options: string[];
  correctIndex: number;
  unknownLabelAr?: string;
  explanationAr: string;
}

export interface PlacementDiagnosticResult {
  completedAt: string;
  detectedBand: EnglishLevel;
  detectedCefr: CefrLevel;
  startingLessonOrder: number;
  firstWeaknessQuestionId?: string;
  correctCount: number;
  unknownCount: number;
  totalQuestions: number;
  recommendedFocusAr: string;
  diagnosisSummaryAr: string;
  prioritizedTrackIds: string[];
}

export type EntryRole = 'student' | 'teacher';

export interface TeacherDirective {
  id: string;
  teacherName: string;
  messageAr: string;
  priorityLessonId?: string;
  focusSkillAr?: string;
  recommendedLevel?: EnglishLevel;
  status: 'active' | 'acknowledged' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface TeacherMonitorConfig {
  roomCode: string;
  teacherPinHash: string;
  studentNameAr: string;
  teacherNameAr?: string;
  cloudShareEnabled: boolean;
  lastSyncedToTeacherAt?: string;
  lastTeacherSeenAt?: string;
}

export interface StudentPresenceStatus {
  isOnline: boolean;
  lastSeenAt: string;
  currentTabAr: string;
  currentLessonTitleAr?: string;
  sessionMinutesToday?: number;
}

export interface TeacherStudentChatMessage {
  id: string;
  senderRole: 'teacher' | 'student';
  senderName: string;
  text: string;
  attachmentTitle?: string;
  attachmentUrl?: string;
  createdAt: string;
}

export interface TeacherAttachedResource {
  id: string;
  titleAr: string;
  kind: 'youtube' | 'pdf_file' | 'article_link' | 'audio_note';
  url?: string;
  fileDataUrl?: string;
  fileName?: string;
  notesAr?: string;
  addedByTeacherName: string;
  aiPlacedDayNumber: number;
  aiTargetLessonId: string;
  aiTargetCefr: CefrLevel;
  aiPlacementReasonAr: string;
  createdAt: string;
}

export interface VoiceSessionMetrics {
  turnsCount: number;
  durationSec: number;
  spokeWordsCount: number;
  lessonId?: string;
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
  /** Persistent AI Tutor conversation history for Hossam */
  aiChatHistory?: AiChatMessage[];
  /** Mastered interactive lesson IDs */
  completedLessonIds?: string[];
  /** In-progress per-lesson step progress so closing/switching to video never loses work */
  lessonDrafts?: Record<string, LessonDraftProgress>;
  /** Mastered vocabulary card IDs */
  masteredVocabIds?: string[];
  /** Best speech recognition pronunciation scores (0-100) keyed by phrase/drill id */
  pronunciationScores?: Record<string, number>;
  /** AI-verified lesson grading results keyed by InteractiveLesson.id */
  aiVerifiedLessons?: Record<string, AiLessonVerification>;
  /** Enforce sequential step-by-step unlocking across lessons (default true) */
  strictStepLock?: boolean;
  /** Mastery-based progression toggle synced with settings.masteryMode (default true) */
  masteryMode?: boolean;
  /** Latest dynamic adaptive plan analysis */
  lastAdaptiveUpdate?: AdaptivePlanAnalysis;
  /** Latest AI Thinking Brain plan modification decision */
  lastAiBrainDecision?: AiBrainPlanDecision;
  /** Personalized adaptive Arabic coaching notes */
  adaptiveNotesAr?: string[];
  /** Best speed & accuracy records for English Touch Typing lessons */
  typingProgress?: Record<string, TypingLessonResult>;
  /** Real tracked study hours/minutes, read books, finished videos, and post-video comprehension checks */
  studyTelemetry?: StudyTelemetry;
  /** Gamified personal XP points */
  xpPoints?: number;
  /** v2 Daily learner mood & energy state */
  dailyMood?: DailyMood;
  /** v2 Streak Freeze state preserving weekly momentum */
  streakFreeze?: StreakFreezeState;
  /** v2 Persistent learner memory profile across tutor & drills */
  learnerMemory?: LearnerMemoryProfile;
  /** v2 Spaced-repetition FSRS card records */
  fsrsCards?: FsrsCardRecord[];
  /** v2 Sequential 4-stage lesson gates keyed by InteractiveLesson.id */
  lessonGates?: Record<string, LessonStageGateState>;
  /** v2 Periodic spiral checkpoint exam progress keyed by checkpointId */
  checkpointProgress?: Record<string, PeriodicCheckpointProgress>;
  /** v2 Level Capstone exam progress keyed by examId */
  capstoneExams?: Record<string, CapstoneExamProgress>;
  /** v2 Enable lightweight Mixture-of-Agents synthesis for deep tutor roles */
  moaLiteEnabled?: boolean;
  /** Intelligent Placement Test diagnostic summary and unlocked starting point */
  placementResult?: PlacementDiagnosticResult;
  /** Ordered live plan adaptation notes displayed to the learner */
  smartPlanNotesAr?: string[];
  /** Cross-device Teacher Supervision room configuration & PIN hash */
  teacherMonitor?: TeacherMonitorConfig;
  /** Directives & custom priorities sent by the supervising teacher */
  teacherDirectives?: TeacherDirective[];
  /** Real-time online/active presence heartbeat for student supervision */
  studentPresence?: StudentPresenceStatus;
  /** Two-way Teacher <-> Student direct chat messages */
  teacherChatMessages?: TeacherStudentChatMessage[];
  /** Teacher-added files, YouTube videos & links placed into the plan by AI */
  teacherResources?: TeacherAttachedResource[];
  updatedAt: string;
}
