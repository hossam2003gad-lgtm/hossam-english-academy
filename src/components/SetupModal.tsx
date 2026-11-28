import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Compass,
  Copy,
  DatabaseBackup,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  GraduationCap,
  KeyRound,
  Layers,
  ListVideo,
  Lock,
  LogIn,
  LogOut,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  AiProviderId,
  AiTutorSettings,
  AppState,
  AudioAccent,
  AudioSettings,
  EpisodeRange,
  EnglishLevel,
  LearningGoal,
  PlacementDiagnosticResult,
  ResourceCategory,
  RescheduleResult,
  TaskPriority,
  TeacherDirective,
  TeacherMonitorConfig,
  UserSettings,
  VideoResource,
  VideoTimeRange,
} from '@/types/coach';
import {
  DEFAULT_AI_TUTOR_SETTINGS,
  getAiProviderById,
  parseApiKeyPool,
  summarizeApiKeyPool,
} from '@/data/aiProviders';
import {
  CURRICULUM_RESOURCES,
  ENGLISH_LEVEL_METADATA,
  LEARNING_GOAL_METADATA,
  OPTIONAL_RESOURCES,
  PACE_PRESETS,
  RECOMMENDED_RESOURCES,
  getResourceById,
} from '@/data/curriculum';
import { CURATED_EXTERNAL_CHANNELS } from '@/data/learningLibrary';
import {
  clearCustomSupabaseConfig,
  getSupabaseConfig,
  isSupabaseConfigured,
  saveCustomSupabaseConfig,
} from '@/lib/supabase';
import {
  NEURAL_FEMALE_VOICES,
  getFemaleEnglishVoices,
  getSelectedVoiceLabelAr,
  speakEnglish,
  type VoicePreference,
} from '@/utils/audio';
import { buildLocalAiSourceAndLessonRecommendation } from '@/utils/aiTutor';
import {
  DEFAULT_TEACHER_PIN,
  encodeShareableMonitorToken,
  ensureDefaultTeacherMonitorConfig,
  generateAcademyRoomCode,
  hashTeacherPin,
  rotateTeacherMonitorPin,
  upsertStudentMonitorSnapshot,
  type CloudAuthResult,
  type CloudSignOutResult,
  type PushCloudStateResult,
} from '@/utils/cloudSync';
import {
  SMART_PLACEMENT_QUESTIONS,
  addDays,
  evaluatePlacementAndReorderPlan,
  getRecommendedTrackIdsForPlan,
  getResourcePlanFit,
  getSlotCapacities,
  reorderPlanByLiveProgress,
} from '@/utils/scheduler';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startSetupPlacementGuidedTour,
} from '@/utils/guidedTour';
import { exportBackupJson, type ImportBackupResult } from '@/utils/storage';
import type { CloudSyncStatus } from '@/components/HeaderStats';
import { parseYouTubeUrl } from '@/components/YouTubeStudio';

export type SetupSection = 'general' | 'ai' | 'tracks' | 'custom' | 'backup' | 'cloud';

export interface SetupModalProps {
  isOpen: boolean;
  /** Render flat inside Profile/Settings page instead of a floating popup overlay */
  inlineMode?: boolean;
  initialSection?: SetupSection;
  state: AppState;
  strictStepLock?: boolean;
  onClose: () => void;
  onApplySettings: (patch: Partial<UserSettings>) => RescheduleResult;
  onUpdateAudioSettings?: (patch: Partial<AudioSettings>) => void;
  onToggleStrictStepLock?: (enabled?: boolean) => void;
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
  onAddCustomResource: (
    resource: VideoResource,
    options?: { scheduleImmediately?: boolean },
  ) => RescheduleResult;
  onRemoveCustomResource: (resourceId: string) => RescheduleResult;
  onImportBackup: (jsonText: string) => ImportBackupResult;
  onResetAll: () => void;
  cloudConnected?: boolean;
  cloudIsAnonymous?: boolean;
  cloudUserEmail?: string | null;
  cloudSyncStatus?: CloudSyncStatus;
  cloudLastSyncedAt?: string | null;
  cloudConfigVersion?: number;
  onCloudConfigUpdated?: () => void;
  onCloudSignIn?: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudSignUp?: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudStartInstantSync?: () => Promise<CloudAuthResult>;
  onCloudLinkEmail?: (email: string, password: string) => Promise<CloudAuthResult>;
  onCloudSignOut?: () => Promise<CloudSignOutResult>;
  onCloudPushNow?: () => Promise<PushCloudStateResult>;
  onCloudPullNow?: () => Promise<{ ok: boolean; summaryAr?: string; errorAr?: string }>;
  /** v2 optional enhancements */
  onUpdateAiSettings?: (patch: Partial<AiTutorSettings>) => void;
  onToggleMoaLite?: (enabled: boolean) => void;
  theme?: 'light' | 'dark';
  onToggleTheme?: (nextTheme: 'light' | 'dark') => void;
  onSubmitPlacementAnswers?: (
    answers: Record<string, number | 'unknown'>,
  ) => PlacementDiagnosticResult;
  onReorderPlanByProgress?: () => string;
  onUpdateTeacherMonitor?: (config: TeacherMonitorConfig) => void;
  onSyncTeacherMonitorResult?: (payload: {
    teacherMonitor: TeacherMonitorConfig;
    remoteDirectives?: TeacherDirective[];
  }) => void;
}

export interface SmartPlacementWizardProps {
  state: AppState;
  onEvaluatePlacement: (
    answers: Record<string, number | 'unknown'>,
  ) => PlacementDiagnosticResult;
  onClose?: () => void;
}

export function SmartPlacementWizard({
  state,
  onEvaluatePlacement,
  onClose,
}: SmartPlacementWizardProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | 'unknown'>>({});
  const [result, setResult] = useState<PlacementDiagnosticResult | null>(null);

  useEffect(() => {
    if (hasSeenGuidedTour('setup_placement')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenGuidedTour('setup_placement') && !isGuidedTourActive()) {
        startSetupPlacementGuidedTour();
      }
    }, 550);
    return () => window.clearTimeout(timer);
  }, []);

  const totalQuestions = SMART_PLACEMENT_QUESTIONS.length;
  const currentQ = SMART_PLACEMENT_QUESTIONS[stepIdx];
  const currentPick = currentQ ? answers[currentQ.id] : undefined;
  const answeredCount = SMART_PLACEMENT_QUESTIONS.filter(
    (q) => answers[q.id] !== undefined,
  ).length;
  const progressPct = Math.round(
    ((result ? totalQuestions : stepIdx + (currentPick !== undefined ? 1 : 0)) /
      Math.max(1, totalQuestions)) *
      100,
  );

  const handleFinalize = () => {
    const computed = onEvaluatePlacement(answers);
    setResult(computed);
  };

  useEffect(() => {
    if (result || !currentQ) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (document.querySelector('.driver-popover')) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'Enter' && currentPick !== undefined) {
        if (
          target &&
          (target.tagName === 'BUTTON' || target.tagName === 'A')
        ) {
          return;
        }
        e.preventDefault();
        if (stepIdx < totalQuestions - 1) {
          setStepIdx((prev) => Math.min(totalQuestions - 1, prev + 1));
        } else {
          handleFinalize();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      role="region"
      aria-label="معالج اختبار تحديد البداية الذكي"
      className="rounded-2xl border border-primary-border bg-surface p-4 sm:p-5 space-y-4 shadow-sm"
    >
      <div
        data-tour="placement-test-header"
        className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border-hairline pb-3"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>اختبار تحديد البداية الذكي</span>
            </span>
            {!result ? (
              <span className="studio-badge bg-primary-tint text-primary border-primary-border text-xs tabular-nums">
                السؤال {stepIdx + 1} من {totalQuestions}
              </span>
            ) : (
              <span className="studio-badge bg-success-tint text-success border-success-border text-xs tabular-nums">
                تم التشخيص: {result.detectedCefr} · الخطوة {result.startingLessonOrder}
              </span>
            )}
          </div>
          <p className="text-xs text-ink-muted">
            أسئلة متدرجة من الصفر (<bdi dir="ltr">A0 → B2</bdi>) لإعادة ترتيب خطتك ومصادرك من المكان الدقيق الذي تحتاجه.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => startSetupPlacementGuidedTour()}
            className="studio-btn min-h-[36px] py-1 px-3 text-xs bg-surface border-primary-border text-primary"
          >
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>جولة الاختبار</span>
          </button>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="studio-btn studio-btn-ghost min-h-[36px] py-1 px-2.5 text-xs"
            >
              إغلاق
            </button>
          ) : null}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] font-bold text-ink-muted tabular-nums">
          <span>التقدم في التشخيص</span>
          <span>
            {answeredCount} / {totalQuestions} ({progressPct}%)
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
          aria-label="تقدم اختبار تحديد المستوى"
          className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {result ? (
        <div className="rounded-xl border border-success-border bg-success-tint/35 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm sm:text-base font-extrabold text-ink flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0" aria-hidden="true" />
              <span>نتيجة تحديد المستوى وإعادة ترتيب الخطة</span>
            </h4>
            <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs tabular-nums">
              <bdi dir="ltr">{result.detectedCefr}</bdi> · <bdi dir="ltr">{result.detectedBand}</bdi>
            </span>
          </div>

          <p className="text-xs sm:text-sm font-bold text-ink leading-relaxed">
            {result.diagnosisSummaryAr}
          </p>
          <p className="text-xs text-ink-muted leading-relaxed">
            <strong className="text-primary">التركيز المقترح: </strong>
            {result.recommendedFocusAr}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
            <span className="studio-badge bg-surface text-ink border-border-hairline">
              إجابات صحيحة: {result.correctCount} / {result.totalQuestions}
            </span>
            <span className="studio-badge bg-surface text-ink-muted border-border-hairline">
              لا أعرف: {result.unknownCount}
            </span>
            <span className="studio-badge bg-primary-tint text-primary border-primary-border">
              الخطوة المفتوحة لك: الدرس {result.startingLessonOrder}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setStepIdx(0);
                setAnswers({});
              }}
              className="studio-btn min-h-[38px] py-1.5 px-3 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إعادة اختبار المستوى</span>
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="studio-btn studio-btn-primary min-h-[38px] py-1.5 px-4 text-xs"
              >
                <span>متابعة الدراسة وفق الخطة المرتّبة</span>
              </button>
            ) : null}
          </div>
        </div>
      ) : currentQ ? (
        <div className="space-y-4">
          <div
            data-tour="placement-test-question"
            className="rounded-xl border border-border-hairline bg-surface-muted/45 p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-primary">{currentQ.promptAr}</span>
              <span className="studio-badge bg-surface text-ink-muted border-border-hairline text-[11px]">
                مستوى السؤال: <bdi dir="ltr">{currentQ.cefrTarget}</bdi>
              </span>
            </div>

            <p dir="ltr" className="text-sm sm:text-base font-extrabold text-ink font-latin text-start">
              <bdi dir="ltr">{currentQ.promptEn}</bdi>
            </p>
            <p className="text-xs text-ink-muted">{currentQ.hintAr}</p>

            <div className="space-y-2 pt-1">
              {currentQ.options.map((opt, optIdx) => {
                const selected = currentPick === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }))
                    }
                    className={`studio-card-interactive w-full min-h-[44px] p-3 text-start flex items-center justify-between gap-2 ${
                      selected
                        ? 'is-selected border-primary bg-primary-tint/35 text-ink'
                        : 'bg-surface text-ink'
                    }`}
                  >
                    <span dir="ltr" className="text-xs sm:text-sm font-latin font-bold">
                      <bdi dir="ltr">{opt}</bdi>
                    </span>
                    {selected ? (
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={currentPick === 'unknown'}
                onClick={() =>
                  setAnswers((prev) => ({ ...prev, [currentQ.id]: 'unknown' }))
                }
                className={`studio-card-interactive w-full min-h-[44px] p-3 text-start flex items-center justify-between gap-2 border-dashed ${
                  currentPick === 'unknown'
                    ? 'is-selected border-warning bg-warning-tint/45 text-ink'
                    : 'bg-surface-muted/40 text-ink-muted'
                }`}
              >
                <span className="text-xs sm:text-sm font-bold">
                  {currentQ.unknownLabelAr ?? 'لا أعرف / ابدأ من الصفر'}
                </span>
                {currentPick === 'unknown' ? (
                  <CheckCircle2 className="h-4 w-4 text-warning-hover shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            </div>
          </div>

          <div
            data-tour="placement-test-nav"
            className="flex flex-wrap items-center justify-between gap-2 pt-1"
          >
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((prev) => Math.max(0, prev - 1))}
              className="studio-btn min-h-[42px] py-1.5 px-3.5 text-xs sm:text-sm"
            >
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>السؤال السابق</span>
            </button>

            {stepIdx < totalQuestions - 1 ? (
              <button
                type="button"
                disabled={currentPick === undefined}
                onClick={() =>
                  setStepIdx((prev) => Math.min(totalQuestions - 1, prev + 1))
                }
                className="studio-btn studio-btn-primary min-h-[42px] py-1.5 px-4 text-xs sm:text-sm"
              >
                <span>السؤال التالي</span>
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={currentPick === undefined}
                onClick={handleFinalize}
                className="studio-btn studio-btn-primary min-h-[42px] py-1.5 px-4 text-xs sm:text-sm"
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>اعرض نتيجتي وأعد ترتيب الخطة</span>
              </button>
            )}
          </div>
        </div>
      ) : null}

      {!result && state.placementResult ? (
        <p className="text-[11px] text-ink-muted border-t border-border-hairline pt-2">
          آخر تشخيص محفوظ: <strong className="text-ink">{state.placementResult.detectedCefr}</strong> (الدرس {state.placementResult.startingLessonOrder}) — {state.placementResult.diagnosisSummaryAr}
        </p>
      ) : null}
    </div>
  );
}

const LEARNING_GOAL_ORDER: LearningGoal[] = [
  'daily_fluency',
  'general_foundation',
  'listening_speaking',
  'work_career',
];

const ENGLISH_LEVEL_ORDER: EnglishLevel[] = ['A1-A2', 'A2-B1', 'B1-B2', 'B2-C1'];

const MURAD_HIGH_YIELD_EPISODES = [3, 4, 5, 6, 9, 10, 12, 14, 19, 20, 33];

const CHINESE_GATEWAY_IDS: AiProviderId[] = [
  'zhipu',
  'siliconflow',
  'modelscope',
  'dashscope',
  'deepseek',
  'moonshot',
];

const GLOBAL_FREE_PROVIDER_IDS: AiProviderId[] = [
  'cerebras',
  'gemini',
  'groq',
  'openrouter',
  'mistral',
  'runcrate',
];

export function SetupModal({
  isOpen,
  inlineMode = false,
  initialSection = 'general',
  state,
  strictStepLock: _strictStepLock,
  onClose,
  onApplySettings,
  onUpdateAudioSettings,
  onToggleStrictStepLock: _onToggleStrictStepLock,
  onUpdatePlaylistLimit,
  onUpdateVideoTimeLimit,
  onAddCustomResource,
  onRemoveCustomResource,
  onImportBackup,
  onResetAll,
  cloudConnected,
  cloudIsAnonymous = false,
  cloudUserEmail,
  cloudSyncStatus = 'local',
  cloudLastSyncedAt,
  cloudConfigVersion = 0,
  onCloudConfigUpdated,
  onCloudSignIn,
  onCloudSignUp,
  onCloudStartInstantSync,
  onCloudLinkEmail,
  onCloudSignOut,
  onCloudPushNow,
  onCloudPullNow,
  onUpdateAiSettings,
  onToggleMoaLite,
  onSubmitPlacementAnswers,
  onReorderPlanByProgress,
  onUpdateTeacherMonitor,
  onSyncTeacherMonitorResult,
}: SetupModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [section, setSection] = useState<SetupSection>(initialSection);
  const [placementOpen, setPlacementOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    textAr: string;
  } | null>(null);

  // General Settings Form State
  const [masteryMode, setMasteryMode] = useState<boolean>(
    state.settings.masteryMode !== false,
  );
  const [startDate, setStartDate] = useState(state.settings.startDate);
  const [interviewDate, setInterviewDate] = useState(
    state.settings.targetDate ?? state.settings.interviewDate ?? '2026-12-26',
  );
  const [dailyHours, setDailyHours] = useState(state.settings.dailyHours);
  const [pacePreset, setPacePreset] = useState<'light' | 'balanced' | 'intensive'>(
    state.settings.pacePreset ?? 'balanced',
  );
  const [learningGoal, setLearningGoal] = useState<LearningGoal>(
    state.settings.learningGoal ??
      (state.settings.interviewType as LearningGoal | undefined) ??
      'daily_fluency',
  );
  const [currentLevel, setCurrentLevel] = useState<EnglishLevel>(
    state.settings.currentLevel ?? 'A2-B1',
  );
  const [lockActiveTracks, setLockActiveTracks] = useState<boolean>(
    Boolean(state.settings.lockActiveTracks),
  );
  const [studentName, setStudentName] = useState(
    state.settings.userName || state.settings.studentName || 'حسام',
  );
  const audioSettings = state.settings.audio ?? {
    accent: 'en-US' as AudioAccent,
    rate: 0.95 as const,
    soundEffects: true,
    voicePreference: 'female' as VoicePreference,
    preferredVoiceName: undefined,
  };
  const femaleVoices = getFemaleEnglishVoices(audioSettings.accent);
  const selectedVoiceLabelAr = getSelectedVoiceLabelAr(
    audioSettings.accent,
    audioSettings.preferredVoiceName,
    audioSettings.preferredNeuralVoiceId,
  );

  // Unified AI Coach + MoA Lite + 12 Provider Keys State
  const currentAiSettings = state.settings.aiTutor ?? DEFAULT_AI_TUTOR_SETTINGS;
  const [moaLiteEnabled, setMoaLiteEnabled] = useState<boolean>(
    state.moaLiteEnabled ??
      state.settings.moaLiteEnabled ??
      currentAiSettings.moaLiteEnabled ??
      true,
  );
  const [apiKeyDrafts, setApiKeyDrafts] = useState<Partial<Record<AiProviderId, string>>>(
    () => ({ ...(currentAiSettings.apiKeys ?? {}) }),
  );
  const [revealedProviders, setRevealedProviders] = useState<Partial<Record<AiProviderId, boolean>>>(
    {},
  );

  // Offline PWA Diagnostics State
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
  );
  const [pwaSwReady, setPwaSwReady] = useState<boolean>(false);
  const [pwaCacheCount, setPwaCacheCount] = useState<number>(0);

  // Murad L2 Limits State
  const muradFullRange = state.settings.playlistLimits['res-murad-l2-full'] ?? {
    startEpisode: 3,
    endEpisode: 10,
  };
  const [muradStartEp, setMuradStartEp] = useState(muradFullRange.startEpisode);
  const [muradEndEp, setMuradEndEp] = useState(muradFullRange.endEpisode);

  const muradHighRange = state.settings.playlistLimits['res-murad-highyield'] ?? {
    startEpisode: 3,
    endEpisode: 33,
    selectedEpisodes: MURAD_HIGH_YIELD_EPISODES,
  };
  const [muradSelectedEps, setMuradSelectedEps] = useState<number[]>(
    muradHighRange.selectedEpisodes ?? MURAD_HIGH_YIELD_EPISODES,
  );

  // ZAmericanEnglish Limits State
  const zConvRange = state.settings.playlistLimits['res-zamerican-conversation'] ?? {
    startEpisode: 1,
    endEpisode: 5,
  };
  const [zConvStart, setZConvStart] = useState(zConvRange.startEpisode);
  const [zConvEnd, setZConvEnd] = useState(zConvRange.endEpisode);

  const zListRange = state.settings.playlistLimits['res-zamerican-listening'] ?? {
    startEpisode: 1,
    endEpisode: 6,
  };
  const [zListStart, setZListStart] = useState(zListRange.startEpisode);
  const [zListEnd, setZListEnd] = useState(zListRange.endEpisode);

  // Ahmad Yaghi 100h Video Segment State
  const ahmadRes = getResourceById('res-ahmad-yaghi-100h');
  const ahmadRange = state.settings.videoTimeLimits['res-ahmad-yaghi-100h'] ?? {
    startSec: ahmadRes?.startSec ?? 35920,
    endSec: ahmadRes?.endSec ?? 39220,
    segmentId: 'ay-speaking-a1',
  };
  const [ahmadSegmentId, setAhmadSegmentId] = useState(ahmadRange.segmentId ?? 'ay-speaking-a1');
  const [ahmadStartMin, setAhmadStartMin] = useState(Math.floor(ahmadRange.startSec / 60));
  const [ahmadEndMin, setAhmadEndMin] = useState(Math.ceil(ahmadRange.endSec / 60));

  // Custom YouTube Resource Form State
  const [customUrl, setCustomUrl] = useState('');
  const [customTitleAr, setCustomTitleAr] = useState('');
  const [customChannel, setCustomChannel] = useState('');
  const [customCategory, setCustomCategory] = useState<ResourceCategory>('conversation');
  const [customPriority, setCustomPriority] = useState<TaskPriority>('high');
  const [customMinutes, setCustomMinutes] = useState(25);
  const [customStartMin, setCustomStartMin] = useState(0);
  const [customEndMin, setCustomEndMin] = useState(0);
  const [customStartEp, setCustomStartEp] = useState(1);
  const [customEndEp, setCustomEndEp] = useState(5);

  // Backup State
  const [importJsonText, setImportJsonText] = useState('');
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Cloud Sync (Supabase) State
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [showManualSupabase, setShowManualSupabase] = useState(
    () => !getSupabaseConfig().isConfigured,
  );
  const [manualSupabaseUrl, setManualSupabaseUrl] = useState('');
  const [manualSupabaseKey, setManualSupabaseKey] = useState('');

  // Teacher Supervision Portal Config State
  const [teacherRoomCode, setTeacherRoomCode] = useState<string>(
    state.teacherMonitor?.roomCode ?? '',
  );
  const [teacherCloudShareEnabled, setTeacherCloudShareEnabled] = useState<boolean>(
    state.teacherMonitor?.cloudShareEnabled ?? true,
  );
  const [teacherCurrentPinInput, setTeacherCurrentPinInput] = useState('');
  const [teacherNewPinInput, setTeacherNewPinInput] = useState('');
  const [teacherPinBusy, setTeacherPinBusy] = useState(false);
  const [teacherSyncBusy, setTeacherSyncBusy] = useState(false);
  const [copiedTeacherInvite, setCopiedTeacherInvite] = useState(false);
  const [copiedTeacherSnapshot, setCopiedTeacherSnapshot] = useState(false);
  const initializedTeacherRef = useRef(false);

  const commitTeacherMonitor = (
    nextMonitor: TeacherMonitorConfig,
    remoteDirectives?: TeacherDirective[],
  ) => {
    if (remoteDirectives && onSyncTeacherMonitorResult) {
      onSyncTeacherMonitorResult({ teacherMonitor: nextMonitor, remoteDirectives });
      return;
    }
    if (onUpdateTeacherMonitor) {
      onUpdateTeacherMonitor(nextMonitor);
      return;
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent<{
          teacherMonitor: TeacherMonitorConfig;
          remoteDirectives?: TeacherDirective[];
        }>('hea:teacher-monitor-update', {
          detail: { teacherMonitor: nextMonitor, remoteDirectives },
        }),
      );
    }
  };

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Reset active section and transient banners when modal opens or initialSection changes
  useEffect(() => {
    if (!isOpen) return;
    setSection(initialSection);
    setFeedbackBanner(null);
    setConfirmResetOpen(false);
    const cfg = getSupabaseConfig();
    setShowManualSupabase(!cfg.isConfigured);
    if (cfg.source === 'custom') {
      setManualSupabaseUrl(cfg.url);
      setManualSupabaseKey(cfg.anonKey);
    } else {
      setManualSupabaseUrl('');
      setManualSupabaseKey('');
    }
  }, [isOpen, initialSection]);

  // Auto-launch setup placement guided tour once on first visit to general settings
  useEffect(() => {
    if (!isOpen || section !== 'general' || hasSeenGuidedTour('setup_placement')) return;
    const timer = window.setTimeout(() => {
      if (!hasSeenGuidedTour('setup_placement') && !isGuidedTourActive()) {
        startSetupPlacementGuidedTour();
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [isOpen, section]);

  // Monitor Online + PWA Service Worker / Cache status safely
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const syncOnline = () => setIsOnline(navigator.onLine !== false);
    syncOnline();
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);

    if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistration === 'function') {
      void navigator.serviceWorker
        .getRegistration('/')
        .then((reg) => {
          setPwaSwReady(Boolean(reg?.active || reg?.installing || reg?.waiting));
        })
        .catch(() => setPwaSwReady(false));
    }

    if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
      void caches
        .keys()
        .then((keys) => setPwaCacheCount(keys.length))
        .catch(() => setPwaCacheCount(0));
    }

    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, [isOpen]);

  // Sync form inputs whenever modal is open and persisted settings update
  useEffect(() => {
    if (!isOpen) return;
    setMasteryMode(state.settings.masteryMode !== false);
    setStartDate(state.settings.startDate);
    setInterviewDate(state.settings.targetDate ?? state.settings.interviewDate ?? '2026-12-26');
    setDailyHours(state.settings.dailyHours);
    setPacePreset(state.settings.pacePreset ?? 'balanced');
    setLearningGoal(
      state.settings.learningGoal ??
        (state.settings.interviewType as LearningGoal | undefined) ??
        'daily_fluency',
    );
    setCurrentLevel(state.settings.currentLevel ?? 'A2-B1');
    setLockActiveTracks(Boolean(state.settings.lockActiveTracks));
    setStudentName(state.settings.userName || state.settings.studentName || 'حسام');
    setMoaLiteEnabled(
      state.moaLiteEnabled ??
        state.settings.moaLiteEnabled ??
        state.settings.aiTutor?.moaLiteEnabled ??
        true,
    );
    setApiKeyDrafts({ ...(state.settings.aiTutor?.apiKeys ?? {}) });

    const mf = state.settings.playlistLimits['res-murad-l2-full'];
    if (mf) {
      setMuradStartEp(mf.startEpisode);
      setMuradEndEp(mf.endEpisode);
    }
    const mh = state.settings.playlistLimits['res-murad-highyield'];
    if (mh?.selectedEpisodes) {
      setMuradSelectedEps(mh.selectedEpisodes);
    }
    const zc = state.settings.playlistLimits['res-zamerican-conversation'];
    if (zc) {
      setZConvStart(zc.startEpisode);
      setZConvEnd(zc.endEpisode);
    }
    const zl = state.settings.playlistLimits['res-zamerican-listening'];
    if (zl) {
      setZListStart(zl.startEpisode);
      setZListEnd(zl.endEpisode);
    }
    const ay = state.settings.videoTimeLimits['res-ahmad-yaghi-100h'];
    if (ay) {
      setAhmadSegmentId(ay.segmentId ?? '');
      setAhmadStartMin(Math.floor(ay.startSec / 60));
      setAhmadEndMin(Math.ceil(ay.endSec / 60));
    }
  }, [isOpen, state.settings, state.moaLiteEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const existing = state.teacherMonitor;
    if (existing?.roomCode && existing?.teacherPinHash) {
      initializedTeacherRef.current = true;
      setTeacherRoomCode(existing.roomCode);
      setTeacherCloudShareEnabled(existing.cloudShareEnabled);
      return;
    }
    if (initializedTeacherRef.current) return;
    initializedTeacherRef.current = true;
    void ensureDefaultTeacherMonitorConfig(
      existing,
      state.settings.userName || state.settings.studentName || 'حسام',
    ).then((cfg) => {
      if (cancelled) return;
      setTeacherRoomCode(cfg.roomCode);
      setTeacherCloudShareEnabled(cfg.cloudShareEnabled);
      commitTeacherMonitor(cfg);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, state.teacherMonitor?.roomCode, state.teacherMonitor?.teacherPinHash]);

  // Focus close button on initial modal open only
  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const allPlanResources = useMemo(
    () => [...CURRICULUM_RESOURCES, ...(state.customResources ?? [])],
    [state.customResources],
  );

  const previewPlanSettings = useMemo<UserSettings>(
    () => ({
      ...state.settings,
      learningGoal,
      interviewType: learningGoal,
      currentLevel,
      pacePreset,
      dailyHours: Math.max(1, Math.min(14, Number(dailyHours) || 3)),
      lockActiveTracks,
    }),
    [state.settings, learningGoal, currentLevel, pacePreset, dailyHours, lockActiveTracks],
  );

  const planSourcesPreview = useMemo(() => {
    const recommendedIds = getRecommendedTrackIdsForPlan(
      previewPlanSettings,
      allPlanResources,
    );
    const rankedVideos = recommendedIds
      .map((id) => getResourceById(id, allPlanResources))
      .filter((r): r is VideoResource => Boolean(r))
      .map((resource) => ({
        resource,
        fit: getResourcePlanFit(resource, previewPlanSettings),
      }))
      .sort((a, b) => b.fit.score - a.fit.score);

    const rec = buildLocalAiSourceAndLessonRecommendation(
      {
        ...state,
        settings: {
          ...previewPlanSettings,
          activeTrackIds: recommendedIds,
        },
      },
      undefined,
      allPlanResources,
      CURATED_EXTERNAL_CHANNELS,
    );

    return {
      recommendedIds,
      rankedVideos,
      topExternalChannels: rec.rankedExternalChannels.slice(0, 5),
      nextLesson: rec.nextLesson,
    };
  }, [previewPlanSettings, allPlanResources, state]);

  if (!isOpen) return null;

  const slotPreview = getSlotCapacities(dailyHours, state.settings.slotWeights);
  const parsedCustomUrl = parseYouTubeUrl(customUrl);
  const activeSet = new Set(state.settings.activeTrackIds);
  const keyPoolStats = summarizeApiKeyPool(apiKeyDrafts);

  const persistAiConfiguration = (
    nextKeys: Partial<Record<AiProviderId, string>>,
    nextMoa: boolean,
    bannerTextAr: string,
  ) => {
    const cleanedKeys: Partial<Record<AiProviderId, string>> = {};
    for (const [pid, rawVal] of Object.entries(nextKeys)) {
      const trimmed = typeof rawVal === 'string' ? rawVal.trim() : '';
      if (trimmed) {
        cleanedKeys[pid as AiProviderId] = trimmed;
      }
    }

    if (onUpdateAiSettings) {
      onUpdateAiSettings({
        apiKeys: cleanedKeys,
        moaLiteEnabled: nextMoa,
      });
    } else {
      onApplySettings({
        moaLiteEnabled: nextMoa,
        aiTutor: {
          ...currentAiSettings,
          apiKeys: cleanedKeys,
          moaLiteEnabled: nextMoa,
        },
      });
    }
    onToggleMoaLite?.(nextMoa);
    setFeedbackBanner({ type: 'success', textAr: bannerTextAr });
  };

  const handleToggleMoaLiteClick = () => {
    const nextMoa = !moaLiteEnabled;
    setMoaLiteEnabled(nextMoa);
    persistAiConfiguration(
      apiKeyDrafts,
      nextMoa,
      nextMoa
        ? 'تم تفعيل «MoA Lite المدقق المزدوج» للاختبارات الشاملة والخطط والمواقف.'
        : 'تم إيقاف «MoA Lite» واستخدام الاستجابة السريعة الأحادية فقط.',
    );
  };

  const handleSaveAiKeys = (e: React.FormEvent) => {
    e.preventDefault();
    const stats = summarizeApiKeyPool(apiKeyDrafts);
    persistAiConfiguration(
      apiKeyDrafts,
      moaLiteEnabled,
      stats.totalKeys > 0
        ? `تم حفظ ${stats.totalKeys} مفتاحاً عبر ${stats.providerCount} مزوّد في مسبح التوجيه الموحد (Role Router).`
        : 'تم مسح المفاتيح الشخصية — يعمل الموجّه حالياً عبر البوابات المجانية بدون مفتاح (Pollinations / Kilo / LLM7).',
    );
  };

  const handleRefreshOfflinePwaCache = async () => {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        setPwaSwReady(Boolean(reg.active || reg.installing || reg.waiting));
        reg.active?.postMessage({
          type: 'CACHE_OFFLINE_URLS',
          urls: ['/', '/index.html', '/manifest.webmanifest'],
        });
        if (typeof caches !== 'undefined') {
          const keys = await caches.keys();
          setPwaCacheCount(keys.length);
        }
        setFeedbackBanner({
          type: 'success',
          textAr: 'تم تحديث ذاكرة العمل بدون إنترنت (PWA Shell & Offline Books Cache) بنجاح.',
        });
        return;
      } catch {
        // Fallback below
      }
    }
    setFeedbackBanner({
      type: 'error',
      textAr: 'متصفحك الحالي لا يدعم Service Worker أو وضع الأوفلاين.',
    });
  };

  const applyGeneralPlanSettings = (forcePlanTracks: boolean) => {
    const cleanHours = Math.max(1, Math.min(14, Number(dailyHours) || 3));
    const effectiveLock = forcePlanTracks ? false : lockActiveTracks;
    if (forcePlanTracks && lockActiveTracks) {
      setLockActiveTracks(false);
    }

    const planAxisWillChange =
      learningGoal !== state.settings.learningGoal ||
      currentLevel !== state.settings.currentLevel ||
      pacePreset !== (state.settings.pacePreset ?? 'balanced');

    const patch: Partial<UserSettings> = {
      masteryMode,
      startDate,
      targetDate: interviewDate,
      interviewDate,
      dailyHours: cleanHours,
      pacePreset,
      learningGoal,
      interviewType: learningGoal,
      currentLevel,
      userName: studentName.trim() || 'حسام',
      studentName: studentName.trim() || 'حسام',
      moaLiteEnabled,
      lockActiveTracks: effectiveLock,
    };

    if (forcePlanTracks && !planAxisWillChange) {
      const customIds = new Set((state.customResources ?? []).map((r) => r.id));
      const preserved = state.settings.activeTrackIds.filter((id) => customIds.has(id));
      patch.activeTrackIds = Array.from(
        new Set([...planSourcesPreview.recommendedIds, ...preserved]),
      );
    }

    const res = onApplySettings(patch);
    setFeedbackBanner({ type: 'success', textAr: res.rescheduleSummary });
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    applyGeneralPlanSettings(false);
  };

  const handleToggleTrackActive = (resourceId: string) => {
    const exists = activeSet.has(resourceId);
    const nextIds = exists
      ? state.settings.activeTrackIds.filter((id) => id !== resourceId)
      : [...state.settings.activeTrackIds, resourceId];
    const res = onApplySettings({ activeTrackIds: nextIds });
    setFeedbackBanner({ type: 'success', textAr: res.rescheduleSummary });
  };

  const handleRestoreRecommendedTracks = () => {
    const recommendedIds = getRecommendedTrackIdsForPlan(
      state.settings,
      allPlanResources,
    );
    setLockActiveTracks(false);
    const res = onApplySettings({
      activeTrackIds: recommendedIds,
      lockActiveTracks: false,
    });
    setFeedbackBanner({
      type: 'success',
      textAr: `تم تطبيق مصادر خطتك الحالية (${recommendedIds.length} مساراً). ${res.rescheduleSummary}`,
    });
  };

  const handleApplyMuradFullLimit = (activateTrack: boolean) => {
    const start = Math.max(1, Math.min(40, muradStartEp));
    const end = Math.max(start, Math.min(40, muradEndEp));
    setMuradStartEp(start);
    setMuradEndEp(end);
    const res = onUpdatePlaylistLimit(
      'res-murad-l2-full',
      { startEpisode: start, endEpisode: end },
      { activateTrack },
    );
    setFeedbackBanner({
      type: 'success',
      textAr: `تم ضبط كورس مراد الكامل من الحلقة ${start} إلى ${end}. ${res.rescheduleSummary}`,
    });
  };

  const handleApplyMuradHighYield = () => {
    const sorted = [...muradSelectedEps].sort((a, b) => a - b);
    if (sorted.length === 0) return;
    const res = onUpdatePlaylistLimit(
      'res-murad-highyield',
      {
        startEpisode: sorted[0],
        endEpisode: sorted[sorted.length - 1],
        selectedEpisodes: sorted,
      },
      { activateTrack: true },
    );
    setFeedbackBanner({
      type: 'success',
      textAr: `تم تحديث الحلقات المنتقاة لمراد (${sorted.join('، ')}). ${res.rescheduleSummary}`,
    });
  };

  const handleApplyZAmericanConv = (activateTrack: boolean) => {
    const start = Math.max(1, Math.min(9, zConvStart));
    const end = Math.max(start, Math.min(9, zConvEnd));
    setZConvStart(start);
    setZConvEnd(end);
    const res = onUpdatePlaylistLimit(
      'res-zamerican-conversation',
      { startEpisode: start, endEpisode: end },
      { activateTrack },
    );
    setFeedbackBanner({
      type: 'success',
      textAr: `تم ضبط كورس محادثة ZAmericanEnglish من الحلقة ${start} إلى ${end}. ${res.rescheduleSummary}`,
    });
  };

  const handleApplyZAmericanList = () => {
    const start = Math.max(1, Math.min(16, zListStart));
    const end = Math.max(start, Math.min(16, zListEnd));
    setZListStart(start);
    setZListEnd(end);
    const res = onUpdatePlaylistLimit(
      'res-zamerican-listening',
      { startEpisode: start, endEpisode: end },
      { activateTrack: true },
    );
    setFeedbackBanner({
      type: 'success',
      textAr: `تم ضبط استماع ZAmericanEnglish من الحلقة ${start} إلى ${end}. ${res.rescheduleSummary}`,
    });
  };

  const handleSelectAhmadSegment = (segmentId: string) => {
    setAhmadSegmentId(segmentId);
    const seg = ahmadRes?.segments?.find((s) => s.id === segmentId);
    if (seg) {
      setAhmadStartMin(Math.floor(seg.startSec / 60));
      setAhmadEndMin(Math.ceil(seg.endSec / 60));
    }
  };

  const handleApplyAhmadLimit = (activateTrack: boolean) => {
    const safeStart = Math.max(0, ahmadStartMin);
    const safeEnd = Math.max(safeStart + 5, ahmadEndMin);
    const seg = ahmadRes?.segments?.find((s) => s.id === ahmadSegmentId);
    const matchedSeg =
      seg &&
      Math.floor(seg.startSec / 60) === safeStart &&
      Math.ceil(seg.endSec / 60) === safeEnd
        ? seg
        : undefined;

    const res = onUpdateVideoTimeLimit(
      'res-ahmad-yaghi-100h',
      {
        startSec: safeStart * 60,
        endSec: safeEnd * 60,
        segmentId: matchedSeg?.id,
        titleAr:
          matchedSeg?.titleAr ??
          `مقطع مخصص (${safeStart} – ${safeEnd} دقيقة)`,
      },
      { activateTrack },
    );
    setFeedbackBanner({
      type: 'success',
      textAr: `تم ضبط مقطع فيديو الـ ١٠٠ ساعة (${safeStart} إلى ${safeEnd} د). ${res.rescheduleSummary}`,
    });
  };

  const handleCreateCustomResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!parsedCustomUrl) {
      setFeedbackBanner({
        type: 'error',
        textAr: 'الرجاء إدخال رابط YouTube صحيح (فيديو أو قائمة تشغيل).',
      });
      return;
    }

    const id = `custom-${Date.now()}`;
    const titleAr =
      customTitleAr.trim() ||
      (parsedCustomUrl.kind === 'playlist'
        ? 'قائمة تشغيل مخصصة للمراجعة'
        : 'فيديو تدريب مخصص');
    const channel = customChannel.trim() || 'مصدر مخصص';

    if (parsedCustomUrl.kind === 'playlist' && parsedCustomUrl.playlistId) {
      const startEp = Math.max(1, customStartEp);
      const endEp = Math.max(startEp, customEndEp);
      const newRes: VideoResource = {
        id,
        kind: 'playlist',
        track: 'custom',
        isCustom: true,
        titleAr,
        channel,
        category: customCategory,
        descriptionAr: `قائمة تشغيل مخصصة أضيفت للخطة (نطاق الحلقات ${startEp} إلى ${endEp}).`,
        youtubeUrl: parsedCustomUrl.canonicalUrl,
        playlistId: parsedCustomUrl.playlistId,
        estMinutes: Math.max(15, (endEp - startEp + 1) * 15),
        defaultRange: { startEpisode: startEp, endEpisode: endEp },
        priority: customPriority,
        dayHint: 2,
        slotHint: 'evening2',
      };
      const res = onAddCustomResource(newRes, { scheduleImmediately: true });
      setCustomUrl('');
      setCustomTitleAr('');
      setCustomChannel('');
      setFeedbackBanner({
        type: 'success',
        textAr: `تمت إضافة قائمة التشغيل "${titleAr}" إلى خطتك. ${res.rescheduleSummary}`,
      });
      return;
    }

    const startSec = customStartMin > 0 ? customStartMin * 60 : parsedCustomUrl.startSec;
    const endSec =
      customEndMin > customStartMin ? customEndMin * 60 : undefined;
    const computedMinutes =
      endSec && startSec !== undefined
        ? Math.max(5, Math.round((endSec - startSec) / 60))
        : Math.max(5, customMinutes || 25);

    const newVideoRes: VideoResource = {
      id,
      kind: 'video',
      track: 'custom',
      isCustom: true,
      titleAr,
      channel,
      category: customCategory,
      descriptionAr: 'فيديو يوتيوب مخصص أضيف لخطة حسام لتعلم الإنجليزية.',
      youtubeUrl: parsedCustomUrl.canonicalUrl,
      videoId: parsedCustomUrl.videoId,
      estMinutes: computedMinutes,
      startSec,
      endSec,
      priority: customPriority,
      dayHint: 2,
      slotHint: 'evening2',
    };

    const res = onAddCustomResource(newVideoRes, { scheduleImmediately: true });
    setCustomUrl('');
    setCustomTitleAr('');
    setCustomChannel('');
    setFeedbackBanner({
      type: 'success',
      textAr: `تمت إضافة الفيديو "${titleAr}" وتوزيعه في جدولك. ${res.rescheduleSummary}`,
    });
  };

  const backupJsonPreview = exportBackupJson(state);

  const handleDownloadBackup = () => {
    const blob = new Blob([backupJsonPreview], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hossam-english-academy-backup-${state.settings.currentDate}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedbackBanner({
      type: 'success',
      textAr: 'تم تنزيل ملف النسخة الاحتياطية JSON بنجاح.',
    });
  };

  const handleCopyBackup = async () => {
    try {
      await navigator.clipboard.writeText(backupJsonPreview);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      setFeedbackBanner({
        type: 'error',
        textAr: 'تعذر النسخ التلقائي — يمكنك نسخ النص مباشرة من مربع التصدير.',
      });
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setImportJsonText(content);
      const res = onImportBackup(content);
      if (res.ok) {
        setFeedbackBanner({
          type: 'success',
          textAr: 'تم استيراد النسخة الاحتياطية واستعادة الخطة والتقدم بنجاح!',
        });
      } else {
        setFeedbackBanner({ type: 'error', textAr: res.errorAr });
      }
    };
    reader.readAsText(file);
  };

  const handleImportTextSubmit = () => {
    const res = onImportBackup(importJsonText);
    if (res.ok) {
      setFeedbackBanner({
        type: 'success',
        textAr: 'تم استيراد بيانات الخطة بنجاح وتحديث الجدول!',
      });
    } else {
      setFeedbackBanner({ type: 'error', textAr: res.errorAr });
    }
  };

  // Cloud Sync (Supabase) Helpers & Handlers
  const supaConfig = getSupabaseConfig();
  void cloudConfigVersion;

  const handleSaveManualSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveCustomSupabaseConfig(manualSupabaseUrl, manualSupabaseKey);
    if (!res.ok) {
      setFeedbackBanner({ type: 'error', textAr: res.errorAr });
      return;
    }
    onCloudConfigUpdated?.();
    setFeedbackBanner({
      type: 'success',
      textAr: 'تم حفظ إعدادات مشروع Supabase في متصفحك! يمكنك الآن تسجيل الدخول أو إنشاء حساب للمزامنة.',
    });
  };

  const handleClearManualSupabase = () => {
    clearCustomSupabaseConfig();
    setManualSupabaseUrl('');
    setManualSupabaseKey('');
    onCloudConfigUpdated?.();
    setFeedbackBanner({
      type: 'success',
      textAr: 'تم فصل الربط اليدوي بمشروع Supabase والعودة للإعداد التلقائي.',
    });
  };

  const isCloudSessionActive = cloudConnected ?? Boolean(cloudUserEmail);

  const handleCloudAuth = async (mode: 'signin' | 'signup' | 'link') => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const res =
        mode === 'signin'
          ? await onCloudSignIn?.(authEmail, authPassword)
          : mode === 'link'
            ? await onCloudLinkEmail?.(authEmail, authPassword)
            : await onCloudSignUp?.(authEmail, authPassword);
      if (!res) return;
      if (res.ok) {
        setAuthPassword('');
        setFeedbackBanner({
          type: 'success',
          textAr: res.messageAr ?? 'تمت العملية بنجاح!',
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          textAr: res.errorAr ?? 'تعذرت مصادقة الحساب.',
        });
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCloudInstantSync = async () => {
    if (authBusy || !onCloudStartInstantSync) return;
    setAuthBusy(true);
    try {
      const res = await onCloudStartInstantSync();
      if (res.ok) {
        setFeedbackBanner({
          type: 'success',
          textAr: res.messageAr ?? 'تم تفعيل المزامنة السحابية الفورية على Supabase!',
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          textAr: res.errorAr ?? 'تعذر تفعيل الحفظ السحابي.',
        });
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCloudPush = async () => {
    if (syncBusy || !onCloudPushNow) return;
    setSyncBusy(true);
    try {
      const res = await onCloudPushNow();
      if (res.ok) {
        setFeedbackBanner({
          type: 'success',
          textAr: 'تم رفع أحدث نسخة من جدولك وتقدمك إلى Supabase بنجاح.',
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          textAr: res.errorAr ?? 'تعذر الرفع إلى السحابة.',
        });
      }
    } finally {
      setSyncBusy(false);
    }
  };

  const handleCloudPull = async () => {
    if (syncBusy || !onCloudPullNow) return;
    setSyncBusy(true);
    try {
      const res = await onCloudPullNow();
      if (res.ok) {
        setFeedbackBanner({
          type: 'success',
          textAr: res.summaryAr ?? 'تمت المزامنة وجلب أحدث بياناتك من السحابة.',
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          textAr: res.errorAr ?? 'تعذر جلب البيانات من السحابة.',
        });
      }
    } finally {
      setSyncBusy(false);
    }
  };

  const handleCloudLogout = async () => {
    if (authBusy || !onCloudSignOut) return;
    setAuthBusy(true);
    try {
      const res = await onCloudSignOut();
      if (res.ok) {
        setFeedbackBanner({
          type: 'success',
          textAr: 'تم تسجيل الخروج من السحابة. بياناتك محفوظة محلياً بأمان.',
        });
      } else {
        setFeedbackBanner({
          type: 'error',
          textAr: res.errorAr ?? 'تعذر تسجيل الخروج.',
        });
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const renderProviderKeyCard = (providerId: AiProviderId) => {
    const info = getAiProviderById(providerId);
    const val = apiKeyDrafts[providerId] ?? '';
    const count = parseApiKeyPool(val).length;
    const revealed = Boolean(revealedProviders[providerId]);

    return (
      <div
        key={providerId}
        className="rounded-xl border border-border-hairline bg-surface p-3.5 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <label
                htmlFor={`api-key-${providerId}`}
                className="text-xs sm:text-sm font-extrabold text-ink"
              >
                <bdi dir="ltr">{info.nameEn}</bdi>
              </label>
              <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                <bdi dir="ltr">{info.defaultModel}</bdi>
              </span>
              {count > 0 ? (
                <span className="studio-badge bg-success-tint text-success border-success-border text-[11px] tabular-nums">
                  {count} {count === 1 ? 'مفتاح' : 'مفاتيح'}
                </span>
              ) : null}
            </div>
            <p className="text-[11px] text-ink-muted">{info.badgeAr}</p>
          </div>

          {info.getKeyUrl ? (
            <a
              href={info.getKeyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-btn min-h-[34px] py-1 px-2.5 text-[11px] shrink-0"
            >
              <span>احصل على مفتاح</span>
              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <input
            id={`api-key-${providerId}`}
            type={revealed ? 'text' : 'password'}
            dir="ltr"
            autoComplete="off"
            spellCheck={false}
            placeholder={`Paste ${info.nameEn} API key (comma/newline for multiple)...`}
            value={val}
            onChange={(e) =>
              setApiKeyDrafts((prev) => ({
                ...prev,
                [providerId]: e.target.value,
              }))
            }
            className="studio-input text-xs font-mono flex-1"
          />
          <button
            type="button"
            aria-label={revealed ? `إخفاء مفتاح ${info.nameEn}` : `إظهار مفتاح ${info.nameEn}`}
            onClick={() =>
              setRevealedProviders((prev) => ({
                ...prev,
                [providerId]: !prev[providerId],
              }))
            }
            className="studio-btn min-h-[40px] px-2.5 shrink-0"
          >
            {revealed ? (
              <EyeOff className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    );
  };

  const renderUnifiedAiOverviewCard = (compact: boolean) => (
    <div className="studio-card p-4 space-y-3 border-primary-border bg-primary-tint/35">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>عقل واحد موحّد (Role Router)</span>
            </span>
            <span className="studio-badge bg-surface text-ink border-border-strong text-xs tabular-nums">
              <bdi dir="ltr">{keyPoolStats.totalKeys}</bdi> مفاتيح مدمجة ·{' '}
              <bdi dir="ltr">{keyPoolStats.providerCount}</bdi> مزوّد
            </span>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">
            يوزّع الطلبات تلقائياً حسب المهمة: سرعة فائقة للمكالمة الصوتية الحية، وعمق سياقي لشرح
            الدفتر والامتحانات الشاملة، مع تدوير تلقائي عند <bdi dir="ltr">429</bdi> وبوابات مجانية
            مدمجة بدون مفتاح (<bdi dir="ltr">Pollinations / Kilo / LLM7</bdi>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            aria-pressed={moaLiteEnabled}
            onClick={handleToggleMoaLiteClick}
            className={`studio-btn min-h-[42px] py-1.5 px-3 text-xs ${
              moaLiteEnabled ? 'is-selected' : ''
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <span>
              <bdi dir="ltr">MoA Lite</bdi> المدقق المزدوج:{' '}
              <strong>{moaLiteEnabled ? 'مفعّل' : 'متوقف'}</strong>
            </span>
          </button>

          {compact ? (
            <button
              type="button"
              onClick={() => setSection('ai')}
              className="studio-btn studio-btn-primary min-h-[42px] py-1.5 px-3 text-xs"
            >
              <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>إدارة مفاتيح الـ 12 مزوّد</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );

  const renderOfflinePwaCard = () => (
    <div className="studio-card p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              isOnline
                ? 'bg-success-tint text-success'
                : 'bg-warning-tint text-warning-hover'
            }`}
          >
            {isOnline ? (
              <Wifi className="h-5 w-5" aria-hidden="true" />
            ) : (
              <WifiOff className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-ink">
              حالة العمل بدون إنترنت (<bdi dir="ltr">Offline PWA</bdi>)
            </h3>
            <p className="text-xs text-ink-muted">
              {isOnline ? 'متصل بالشبكة الآن' : 'وضع الأوفلاين نشط'} ·{' '}
              {pwaSwReady
                ? 'خدمة الكاش والتشغيل المسبق مفعّلة (/sw.js)'
                : 'التخزين المحلي والملف التفاعلي جاهزان'}
              {pwaCacheCount > 0 ? ` · ${pwaCacheCount} مخازن كاش` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleRefreshOfflinePwaCache()}
          className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
          <span>تحديث ذاكرة الأوفلاين</span>
        </button>
      </div>
    </div>
  );

  const ensureCurrentMonitorConfig = async (): Promise<TeacherMonitorConfig> => {
    const base = await ensureDefaultTeacherMonitorConfig(
      state.teacherMonitor,
      studentName.trim() || state.settings.userName || 'حسام',
    );
    const resolved: TeacherMonitorConfig = {
      ...base,
      roomCode: teacherRoomCode.trim() || base.roomCode,
      cloudShareEnabled: teacherCloudShareEnabled,
    };
    return resolved;
  };

  const handleToggleTeacherCloudShare = async () => {
    const nextShare = !teacherCloudShareEnabled;
    setTeacherCloudShareEnabled(nextShare);
    const cfg = await ensureCurrentMonitorConfig();
    const updated: TeacherMonitorConfig = {
      ...cfg,
      cloudShareEnabled: nextShare,
    };
    setTeacherRoomCode(updated.roomCode);
    commitTeacherMonitor(updated);
    setFeedbackBanner({
      type: 'success',
      textAr: nextShare
        ? `تم تفعيل المراقبة السحابية لغرفة المعلم (${updated.roomCode}).`
        : 'تم إيقاف المزامنة السحابية التلقائية لغرفة المعلم (يبقى الرمز المحلي متاحاً).',
    });
  };

  const handleRegenerateTeacherRoom = async () => {
    const cfg = await ensureCurrentMonitorConfig();
    const nextRoom = generateAcademyRoomCode();
    const updated: TeacherMonitorConfig = {
      ...cfg,
      roomCode: nextRoom,
    };
    setTeacherRoomCode(nextRoom);
    commitTeacherMonitor(updated);
    setFeedbackBanner({
      type: 'success',
      textAr: `تم إنشاء رمز غرفة معلم جديد: ${nextRoom}. انسخ رابط الدعوة الجديد لإرساله لمعلمك.`,
    });
  };

  const handleSaveTeacherPin = async () => {
    if (teacherPinBusy) return;
    const cleanNew = teacherNewPinInput.trim();
    if (!/^\d{4,6}$/.test(cleanNew)) {
      setFeedbackBanner({
        type: 'error',
        textAr: 'يرجى إدخال رمز سري للمعلم من 4 إلى 6 أرقام فقط (مثل 4829).',
      });
      return;
    }

    setTeacherPinBusy(true);
    try {
      const cfg = await ensureCurrentMonitorConfig();
      const defaultHash = await hashTeacherPin(DEFAULT_TEACHER_PIN);
      const isStillDefault = !cfg.teacherPinHash || cfg.teacherPinHash === defaultHash;
      const oldPin = teacherCurrentPinInput.trim() || (isStillDefault ? DEFAULT_TEACHER_PIN : '');
      if (!oldPin) {
        setFeedbackBanner({
          type: 'error',
          textAr: 'أدخل الرمز السري الحالي للمعلم أولاً قبل تعيين رمز جديد.',
        });
        return;
      }

      const oldPinHash = await hashTeacherPin(oldPin);
      if (oldPinHash !== cfg.teacherPinHash) {
        setFeedbackBanner({
          type: 'error',
          textAr: 'الرمز السري الحالي غير مطابق للمحفوظ محلياً.',
        });
        return;
      }

      const newHash = await hashTeacherPin(cleanNew);
      if (teacherCloudShareEnabled && isSupabaseConfigured()) {
        const rotateRes = await rotateTeacherMonitorPin(cfg.roomCode, oldPin, cleanNew);
        if (!rotateRes.ok && rotateRes.code !== 'room_not_found') {
          setFeedbackBanner({
            type: 'error',
            textAr: rotateRes.errorAr ?? 'تعذر تحديث الرمز السري على السحابة.',
          });
          return;
        }
        if (rotateRes.code === 'room_not_found') {
          await upsertStudentMonitorSnapshot(cfg.roomCode, newHash, {
            ...state,
            teacherMonitor: { ...cfg, teacherPinHash: newHash },
          });
        }
      }

      const updated: TeacherMonitorConfig = {
        ...cfg,
        teacherPinHash: newHash,
      };
      commitTeacherMonitor(updated);
      setTeacherCurrentPinInput('');
      setTeacherNewPinInput('');
      setFeedbackBanner({
        type: 'success',
        textAr: 'تم تحديث الرمز السري للمعلم بنجاح وحفظه مشفّراً.',
      });
    } finally {
      setTeacherPinBusy(false);
    }
  };

  const handleSyncTeacherSnapshotNow = async () => {
    if (teacherSyncBusy) return;
    setTeacherSyncBusy(true);
    try {
      const cfg = await ensureCurrentMonitorConfig();
      const updatedCfg: TeacherMonitorConfig = {
        ...cfg,
        cloudShareEnabled: true,
      };
      setTeacherCloudShareEnabled(true);
      setTeacherRoomCode(updatedCfg.roomCode);

      if (!isSupabaseConfigured()) {
        commitTeacherMonitor(updatedCfg);
        setFeedbackBanner({
          type: 'error',
          textAr:
            'مشروع Supabase غير مربوط حالياً — يمكنك استخدام زر "نسخ كود المتابعة للواتساب" لإرسال تقريرك الفوري بدون إنترنت.',
        });
        return;
      }

      const payloadState: AppState = {
        ...state,
        teacherMonitor: updatedCfg,
      };
      const res = await upsertStudentMonitorSnapshot(
        updatedCfg.roomCode,
        updatedCfg.teacherPinHash,
        payloadState,
      );
      if (!res.ok) {
        commitTeacherMonitor(updatedCfg);
        setFeedbackBanner({
          type: 'error',
          textAr: res.errorAr ?? 'تعذرت المزامنة إلى غرفة المعلم الآن.',
        });
        return;
      }

      const syncedAt = res.updatedAt ?? new Date().toISOString();
      const finalCfg: TeacherMonitorConfig = {
        ...updatedCfg,
        lastSyncedToTeacherAt: syncedAt,
        teacherNameAr: res.teacherName ?? updatedCfg.teacherNameAr,
        lastTeacherSeenAt: res.lastTeacherSeenAt ?? updatedCfg.lastTeacherSeenAt,
      };
      commitTeacherMonitor(finalCfg, res.teacherDirectives);
      setFeedbackBanner({
        type: 'success',
        textAr: `تمت مزامنة أحدث تقدمك لغرفة المعلم (${finalCfg.roomCode}) بنجاح!`,
      });
    } finally {
      setTeacherSyncBusy(false);
    }
  };

  const handleCopyTeacherInviteLink = async () => {
    const cfg = await ensureCurrentMonitorConfig();
    commitTeacherMonitor(cfg);
    setTeacherRoomCode(cfg.roomCode);
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://hossam-english-academy.vercel.app';
    const inviteUrl = `${origin}/?role=teacher&room=${encodeURIComponent(cfg.roomCode)}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedTeacherInvite(true);
      window.setTimeout(() => setCopiedTeacherInvite(false), 2400);
      setFeedbackBanner({
        type: 'success',
        textAr: `تم نسخ رابط دعوة المعلم (${cfg.roomCode}) بنجاح — أرسله لمعلمك لمتابعتك عن بُعد.`,
      });
    } catch {
      setFeedbackBanner({
        type: 'error',
        textAr: `تعذر النسخ التلقائي — الرابط هو: ${inviteUrl}`,
      });
    }
  };

  const handleCopyShareableSnapshotToken = async () => {
    const cfg = await ensureCurrentMonitorConfig();
    const token = encodeShareableMonitorToken({
      ...state,
      teacherMonitor: cfg,
    });
    try {
      await navigator.clipboard.writeText(token);
      setCopiedTeacherSnapshot(true);
      window.setTimeout(() => setCopiedTeacherSnapshot(false), 2400);
      setFeedbackBanner({
        type: 'success',
        textAr:
          'تم نسخ كود اللقطة الفورية (WhatsApp Token) بنجاح! يستطيع معلمك لصقه في بوابة الدخول لفتح تقدمك حتى بدون سحابة.',
      });
    } catch {
      setFeedbackBanner({
        type: 'error',
        textAr: 'تعذر النسخ التلقائي — تأكد من صلاحيات الحافظة في المتصفح.',
      });
    }
  };

  const renderTeacherSupervisionCard = () => {
    const effectiveRoom = teacherRoomCode || state.teacherMonitor?.roomCode || 'جاري الإنشاء...';
    const inviteLinkPreview =
      typeof window !== 'undefined' && window.location.origin
        ? `${window.location.origin}/?role=teacher&room=${encodeURIComponent(effectiveRoom)}`
        : `/?role=teacher&room=${encodeURIComponent(effectiveRoom)}`;

    return (
      <section
        aria-label="إشراف المعلم ورابط المراقبة عن بُعد"
        className="studio-card p-4 sm:p-5 space-y-4 border-primary-border bg-primary-tint/20"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs">
                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إشراف المعلم ورابط المراقبة عن بُعد (Real Teacher Portal)</span>
              </span>
              <span className="studio-badge bg-surface text-ink border-border-strong text-xs tabular-nums">
                غرفة الطالب: <bdi dir="ltr" className="font-mono font-extrabold text-primary">{effectiveRoom}</bdi>
              </span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              شارك رابط الغرفة أو كود اللقطة الفورية مع معلمك ليراجع الفيديوهات والاختبارات ويرسل لك توجيهات ومهام مخصصة مباشرة.
            </p>
          </div>

          <button
            type="button"
            aria-pressed={teacherCloudShareEnabled}
            onClick={() => void handleToggleTeacherCloudShare()}
            className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs shrink-0 ${
              teacherCloudShareEnabled ? 'is-selected' : ''
            }`}
          >
            <Cloud className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>
              المراقبة السحابية: <strong>{teacherCloudShareEnabled ? 'مفعّلة' : 'متوقفة'}</strong>
            </span>
          </button>
        </div>

        <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-ink">رابط دعوة المعلم المباشر:</span>
            {state.teacherMonitor?.lastSyncedToTeacherAt ? (
              <span className="text-ink-muted tabular-nums">
                آخر مزامنة لغرفة المعلم:{' '}
                <bdi dir="ltr">
                  {new Date(state.teacherMonitor.lastSyncedToTeacherAt).toLocaleString('en-GB', {
                    hour12: false,
                  })}
                </bdi>
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              readOnly
              dir="ltr"
              aria-label="رابط دعوة المعلم"
              value={inviteLinkPreview}
              className="studio-input text-xs font-mono bg-surface-muted flex-1 min-w-[14rem]"
            />
            <button
              type="button"
              onClick={() => void handleRegenerateTeacherRoom()}
              className="studio-btn min-h-[38px] py-1.5 px-3 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>تغيير الرمز</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={teacherSyncBusy}
              onClick={() => void handleSyncTeacherSnapshotNow()}
              className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-3.5 text-xs"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {teacherSyncBusy ? 'جاري المزامنة...' : 'مزامنة بياناتي لغرفة المعلم الآن'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyTeacherInviteLink()}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface border-primary-border text-primary"
            >
              <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copiedTeacherInvite ? 'تم نسخ رابط المعلم!' : 'نسخ رابط دعوة المعلم'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyShareableSnapshotToken()}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs"
            >
              <Copy className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>
                {copiedTeacherSnapshot
                  ? 'تم نسخ كود الواتساب!'
                  : 'نسخ كود متابعة للواتساب (بدون سحابة)'}
              </span>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-ink">
              <KeyRound className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              <span>تخصيص الرمز السري للمعلم (Teacher PIN)</span>
            </span>
            <span className="text-[11px] text-ink-muted">
              الرمز الافتراضي الأولي: <bdi dir="ltr" className="font-mono font-bold">2026</bdi>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            <div>
              <label
                htmlFor="teacher-current-pin"
                className="block text-[11px] font-bold text-ink-muted mb-1"
              >
                الرمز الحالي (اتركه فارغاً إن كان 2026)
              </label>
              <input
                id="teacher-current-pin"
                type="password"
                dir="ltr"
                inputMode="numeric"
                maxLength={6}
                placeholder="2026"
                value={teacherCurrentPinInput}
                onChange={(e) => setTeacherCurrentPinInput(e.target.value)}
                className="studio-input text-xs font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="teacher-new-pin"
                className="block text-[11px] font-bold text-ink-muted mb-1"
              >
                الرمز الجديد للمعلم (4 إلى 6 أرقام)
              </label>
              <input
                id="teacher-new-pin"
                type="password"
                dir="ltr"
                inputMode="numeric"
                maxLength={6}
                placeholder="مثال: 4829"
                value={teacherNewPinInput}
                onChange={(e) => setTeacherNewPinInput(e.target.value)}
                className="studio-input text-xs font-mono"
              />
            </div>

            <button
              type="button"
              disabled={teacherPinBusy}
              onClick={() => void handleSaveTeacherPin()}
              className="studio-btn min-h-[40px] py-1.5 px-3 text-xs border-primary-border bg-primary-tint text-primary"
            >
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{teacherPinBusy ? 'جاري التحديث...' : 'حفظ الرمز السري للمعلم'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div
      className={
        inlineMode
          ? 'w-full'
          : 'fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-3 sm:p-5'
      }
      onClick={
        inlineMode
          ? undefined
          : (e) => {
              if (e.target === e.currentTarget) onClose();
            }
      }
    >
      <div
        role={inlineMode ? undefined : 'dialog'}
        aria-modal={inlineMode ? undefined : 'true'}
        aria-labelledby="setup-modal-title"
        className={
          inlineMode
            ? 'w-full flex flex-col rounded-2xl border border-border-hairline bg-surface overflow-hidden'
            : 'w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl border border-border-strong bg-canvas shadow-2xl overflow-hidden'
        }
      >
        {/* Modal / Inline Section Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border-hairline bg-surface px-4 sm:px-6 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-tint text-primary">
              <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="setup-modal-title" className="text-base sm:text-lg font-extrabold text-ink">
                إعدادات الخطة، الذكاء الاصطناعي، المزامنة والأوفلاين
              </h2>
              <p className="text-xs text-ink-muted">
                العقل الموحّد (<bdi dir="ltr">Role Router + MoA Lite</bdi>) · مفاتيح الـ 12 مزوّد ·
                المزامنة السحابية <bdi dir="ltr">Supabase</bdi> · وضع <bdi dir="ltr">PWA</bdi>
              </p>
            </div>
          </div>

          {!inlineMode ? (
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة الإعدادات"
              className="studio-btn studio-btn-ghost p-2 shrink-0"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="أقسام الإعدادات"
          className="studio-scroll-strip flex items-center gap-1.5 border-b border-border-hairline bg-surface-muted px-4 sm:px-6 py-2.5"
        >
          {(
            [
              { id: 'general', label: 'الإتقان والساعات', icon: SlidersHorizontal },
              { id: 'ai', label: 'الذكاء الاصطناعي والمفاتيح', icon: Bot },
              { id: 'tracks', label: 'حدود الحلقات والمسارات', icon: Layers },
              { id: 'custom', label: 'فيديو / قائمة مخصصة', icon: PlusCircle },
              { id: 'backup', label: 'النسخ الاحتياطي JSON', icon: DatabaseBackup },
              { id: 'cloud', label: 'المزامنة (Supabase) والأوفلاين', icon: Cloud },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={section === tab.id}
                onClick={() => {
                  setSection(tab.id);
                  setFeedbackBanner(null);
                }}
                className={`studio-btn shrink-0 whitespace-nowrap text-xs sm:text-sm py-1.5 px-3 ${
                  section === tab.id ? 'is-selected' : ''
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {feedbackBanner ? (
            <div
              role="status"
              className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs sm:text-sm ${
                feedbackBanner.type === 'success'
                  ? 'border-success-border bg-success-tint text-ink'
                  : 'border-danger-border bg-danger-tint text-danger'
              }`}
            >
              {feedbackBanner.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 text-danger shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span className="font-semibold leading-relaxed">{feedbackBanner.textAr}</span>
            </div>
          ) : null}

          {/* SECTION 1: General Settings + Unified AI Overview + Offline PWA + Teacher Portal */}
          {section === 'general' ? (
            <div className="space-y-5">
            <form onSubmit={handleSaveGeneral} className="space-y-5">
              {renderUnifiedAiOverviewCard(true)}

              {/* Personalization row: name + level + Placement Test & Smart Reorder */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="setup-student-name" className="block text-xs font-bold text-ink mb-1">
                    اسمك (يظهر في الترحيب والإشعارات)
                  </label>
                  <input
                    id="setup-student-name"
                    type="text"
                    placeholder="حسام"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="studio-input"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="setup-level" className="block text-xs font-bold text-ink mb-1">
                    مستواك الحالي في الإنجليزية
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      id="setup-level"
                      value={currentLevel}
                      onChange={(e) => setCurrentLevel(e.target.value as EnglishLevel)}
                      className="studio-input text-sm flex-1 min-w-[11rem]"
                    >
                      {ENGLISH_LEVEL_ORDER.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {ENGLISH_LEVEL_METADATA[lvl].labelAr}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      data-tour={placementOpen ? undefined : 'placement-test-header'}
                      onClick={() => setPlacementOpen((prev) => !prev)}
                      className="studio-btn min-h-[42px] py-1.5 px-3 text-xs border-primary-border bg-primary-tint text-primary shrink-0"
                    >
                      <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {placementOpen
                          ? 'إخفاء اختبار المستوى'
                          : 'اختبار تحديد المستوى السريع وإعادة الترتيب'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Smart Progress Reorder + Placement Quick Strip */}
              <div
                data-tour={placementOpen ? undefined : 'placement-test-nav'}
                className="rounded-xl border border-primary-border/60 bg-primary-tint/15 p-3.5 flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="space-y-0.5 text-xs">
                  <p className="font-extrabold text-ink">
                    ضبط نقطة البداية وترتيب الخطة بذكاء
                  </p>
                  <p className="text-ink-muted">
                    {state.placementResult
                      ? state.placementResult.diagnosisSummaryAr
                      : 'ابدأ اختباراً سريعاً من ٨ أسئلة أو أعد ترتيب مهامك تلقائياً حسب نشاطك ودرجاتك الحالية.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const summaryAr = onReorderPlanByProgress
                        ? onReorderPlanByProgress()
                        : reorderPlanByLiveProgress(state).summaryAr;
                      setFeedbackBanner({ type: 'success', textAr: summaryAr });
                    }}
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs bg-surface border-primary-border text-primary"
                  >
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>إعادة ترتيب الخطة بذكاء حسب تقدمي الفعلي</span>
                  </button>
                </div>
              </div>

              {placementOpen ? (
                <SmartPlacementWizard
                  state={state}
                  onEvaluatePlacement={(answers) => {
                    const res = onSubmitPlacementAnswers
                      ? onSubmitPlacementAnswers(answers)
                      : evaluatePlacementAndReorderPlan(state, answers).result;
                    setCurrentLevel(res.detectedBand);
                    setFeedbackBanner({
                      type: 'success',
                      textAr: res.diagnosisSummaryAr,
                    });
                    return res;
                  }}
                  onClose={() => setPlacementOpen(false)}
                />
              ) : null}

              {/* Learning Goal */}
              <div className="space-y-2">
                <span className="block text-sm font-extrabold text-ink">هدف التعلم الرئيسي</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LEARNING_GOAL_ORDER.map((goalId) => {
                    const meta = LEARNING_GOAL_METADATA[goalId];
                    return (
                      <button
                        key={goalId}
                        type="button"
                        aria-pressed={learningGoal === goalId}
                        onClick={() => setLearningGoal(goalId)}
                        className={`studio-card studio-card-interactive p-3 text-start space-y-0.5 ${
                          learningGoal === goalId ? 'is-selected' : ''
                        }`}
                      >
                        <div className="text-sm font-extrabold text-ink">{meta.shortAr}</div>
                        <div className="text-xs text-ink-muted">{meta.descriptionAr}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mastery-First Progression Toggle vs Optional Date */}
              <div className="space-y-2">
                <span className="block text-sm font-extrabold text-ink">
                  نظام التقدم ونهاية المسار
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={masteryMode}
                    onClick={() => setMasteryMode(true)}
                    className={`studio-card studio-card-interactive p-3 text-start space-y-1 ${
                      masteryMode ? 'is-selected' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-ink">
                        تعلّم مستمر حسب الإنجاز (موصى به)
                      </span>
                      {masteryMode ? (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      نهاية المسار بالإتقان واجتياز الخطوات (<bdi dir="ltr">A0 → B1</bdi>) بدون عد تنازلي أو ضغط موعد.
                    </p>
                  </button>

                  <button
                    type="button"
                    aria-pressed={!masteryMode}
                    onClick={() => setMasteryMode(false)}
                    className={`studio-card studio-card-interactive p-3 text-start space-y-1 ${
                      !masteryMode ? 'is-selected' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-ink">
                        تاريخ هدف اختياري
                      </span>
                      {!masteryMode ? (
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      تقدير زمني اختياري لإنهاء المهام بحلول تاريخ محدد من اختيارك.
                    </p>
                  </button>
                </div>
              </div>

              {/* Pace Presets */}
              <div className="space-y-2">
                <span className="block text-sm font-extrabold text-ink">
                  وتيرة الدراسة اليومية وسعة الساعات
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['light', 'balanced', 'intensive'] as const).map((key) => {
                    const preset = PACE_PRESETS[key];
                    const selected = pacePreset === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setPacePreset(key);
                          setDailyHours(preset.dailyHours);
                          setInterviewDate(addDays(startDate, preset.daysCount));
                        }}
                        className={`studio-card studio-card-interactive p-3 text-start space-y-0.5 ${
                          selected ? 'is-selected' : ''
                        }`}
                      >
                        <div className="text-xs font-extrabold text-ink">{preset.labelAr}</div>
                        <div className="text-[11px] text-ink-muted">{preset.descriptionAr}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Plan-Reactive Sources Preview Card */}
              <section
                aria-label="معاينة المصادر النشطة حسب خطتك المختارة"
                className="studio-card p-4 space-y-3.5 border-primary-border bg-primary-tint/25"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="studio-badge bg-primary text-primary-foreground border-primary">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>معاينة مصادر الخطة المختارة تلقائياً</span>
                      </span>
                      <span className="studio-badge bg-surface text-ink border-border-hairline tabular-nums">
                        {planSourcesPreview.rankedVideos.length} مصدر يوتيوب ·{' '}
                        {planSourcesPreview.topExternalChannels.length} منصات عالمية
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted">
                      تتغير قوائم التشغيل والمنصات الخارجية تلقائياً عند تبديل الهدف ({LEARNING_GOAL_METADATA[learningGoal].shortAr}) والمستوى (<bdi dir="ltr">{currentLevel}</bdi>) والوتيرة.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => applyGeneralPlanSettings(true)}
                    className="studio-btn studio-btn-primary min-h-[38px] py-1.5 px-3 text-xs shrink-0"
                  >
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>تطبيق هذه الخطة ومصادرها الآن</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Matched YouTube Resources */}
                  <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-2">
                    <p className="text-xs font-extrabold text-ink flex items-center gap-1.5">
                      <Film className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>أفضل مصادر يوتيوب لخطتك الآن</span>
                    </p>
                    <ul className="space-y-1.5">
                      {planSourcesPreview.rankedVideos.slice(0, 5).map(({ resource, fit }) => (
                        <li
                          key={resource.id}
                          className="rounded-lg bg-surface-muted/60 px-2.5 py-1.5 text-xs flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-ink truncate">{resource.titleAr}</p>
                            <p className="text-[11px] text-ink-muted truncate">
                              {resource.channel} · {fit.reasonAr}
                            </p>
                          </div>
                          <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[10px] shrink-0 tabular-nums">
                            <bdi dir="ltr">{fit.cefrLevel}</bdi> · {fit.score}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Matched External Platforms */}
                  <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-2">
                    <p className="text-xs font-extrabold text-ink flex items-center gap-1.5">
                      <ExternalLink className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                      <span>أفضل المنصات والقنوات المجانية المرافقة</span>
                    </p>
                    <ul className="space-y-1.5">
                      {planSourcesPreview.topExternalChannels.slice(0, 4).map((ch) => (
                        <li
                          key={ch.channelId}
                          className="rounded-lg bg-surface-muted/60 px-2.5 py-1.5 text-xs flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-ink truncate">
                              <bdi dir="ltr">{ch.name}</bdi>
                            </p>
                            <p className="text-[11px] text-ink-muted truncate">{ch.reasonAr}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="studio-badge bg-success-tint text-success border-success-border text-[10px] tabular-nums">
                              {ch.score}%
                            </span>
                            <a
                              href={ch.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`فتح ${ch.name}`}
                              className="text-primary hover:underline p-1"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-ink cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={lockActiveTracks}
                    onChange={(e) => setLockActiveTracks(e.target.checked)}
                    className="h-4 w-4 accent-primary rounded shrink-0"
                  />
                  <span>
                    تثبيت اختياراتي اليدوية للمسارات (عدم استبدال المصادر النشطة تلقائياً عند تغيير الخطة)
                  </span>
                </label>
              </section>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label htmlFor="setup-start-date" className="block text-xs font-bold text-ink mb-1">
                    تاريخ بدء الدراسة
                  </label>
                  <input
                    id="setup-start-date"
                    type="date"
                    dir="ltr"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="studio-input tabular-nums"
                  />
                </div>

                {!masteryMode ? (
                  <div>
                    <label
                      htmlFor="setup-interview-date"
                      className="block text-xs font-bold text-ink mb-1"
                    >
                      تاريخ الهدف الاختياري (تقدير زمني ثانوي)
                    </label>
                    <input
                      id="setup-interview-date"
                      type="date"
                      dir="ltr"
                      value={interviewDate}
                      onChange={(e) => setInterviewDate(e.target.value)}
                      className="studio-input tabular-nums"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-primary-border bg-primary-tint px-3.5 py-2.5 text-xs text-ink leading-relaxed">
                    وضع <strong className="text-primary">الإتقان والإنجاز</strong> مفعّل — يتقدم جدولك
                    بحسب إتقانك للخطوات بدون عد تنازلي.
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label
                    htmlFor="setup-daily-hours"
                    className="block text-xs font-bold text-ink mb-1"
                  >
                    ساعات التفرغ اليومية (<span className="tabular-nums">{dailyHours}</span> ساعات ={' '}
                    <span className="tabular-nums">{Math.round(dailyHours * 60)}</span> دقيقة)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="setup-daily-hours"
                      type="range"
                      min={1}
                      max={14}
                      step={0.5}
                      value={dailyHours}
                      onChange={(e) => setDailyHours(Number(e.target.value))}
                      className="flex-1 accent-primary"
                    />
                    <input
                      type="number"
                      aria-label="عدد الساعات اليومية"
                      min={1}
                      max={14}
                      step={0.5}
                      value={dailyHours}
                      onChange={(e) => setDailyHours(Number(e.target.value))}
                      className="studio-input w-20 text-center tabular-nums"
                    />
                  </div>
                </div>

                {/* 4-Slot Capacity Breakdown Preview */}
                <div className="rounded-xl border border-border-hairline bg-surface p-3 space-y-1.5">
                  <span className="text-[11px] font-bold text-ink-muted block">
                    توزيع الفترات اليومية الأربع:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 text-xs tabular-nums">
                    <div className="rounded-lg bg-surface-muted px-2 py-1">
                      <span className="font-bold text-primary">الصباح ١</span>
                      <span className="text-ink-muted"> {slotPreview.morning1} د</span>
                    </div>
                    <div className="rounded-lg bg-surface-muted px-2 py-1">
                      <span className="font-bold text-primary">الصباح ٢</span>
                      <span className="text-ink-muted"> {slotPreview.morning2} د</span>
                    </div>
                    <div className="rounded-lg bg-surface-muted px-2 py-1">
                      <span className="font-bold text-primary">المساء ١</span>
                      <span className="text-ink-muted"> {slotPreview.evening1} د</span>
                    </div>
                    <div className="rounded-lg bg-surface-muted px-2 py-1">
                      <span className="font-bold text-primary">المساء ٢</span>
                      <span className="text-ink-muted"> {slotPreview.evening2} د</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button type="submit" className="studio-btn studio-btn-primary text-sm">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>حفظ إعدادات حسام وإعادة موازنة الجدول</span>
                </button>
              </div>

              {/* Sequential Step-Locking & Female TTS Voice Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-border-hairline">
                <div className="studio-card p-4 space-y-2.5 bg-surface">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                        <Lock className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                        <span>نظام القفل المتسلسل خطوة بخطوة (إلزامي)</span>
                      </span>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        يفتح كل قسم أو درس تالٍ فقط بعد إكمال الخطوة الحالية واجتياز اختبار الفهم وتقييم{' '}
                        <bdi dir="ltr">AI</bdi> بنسبة <bdi dir="ltr">70%+</bdi> لضمان تدرّج حقيقي من{' '}
                        <bdi dir="ltr">A0</bdi> إلى <bdi dir="ltr">B1</bdi>.
                      </p>
                    </div>
                    <span className="studio-badge bg-primary-tint text-primary border-primary-border text-xs py-1.5 px-3 shrink-0">
                      مفعّل دائماً
                    </span>
                  </div>
                </div>

                {/* Female Voice TTS Sync Card */}
                <div className="studio-card p-4 space-y-2.5 bg-surface">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
                      <Volume2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <span>صوت المعلمة الطبيعي (أنثوي مريح)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakEnglish('Hi Hossam! Let us practice English step by step.', {
                          accent: audioSettings.accent,
                          rate: audioSettings.rate,
                          voicePreference: audioSettings.voicePreference ?? 'female',
                          preferredVoiceName: audioSettings.preferredVoiceName,
                          preferredNeuralVoiceId: audioSettings.preferredNeuralVoiceId,
                        })
                      }
                      className="studio-btn text-xs py-1 px-2.5"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>تجربة الصوت</span>
                    </button>
                  </div>

                  <div>
                    <label htmlFor="setup-neural-voice" className="block text-[11px] font-bold text-ink-muted mb-1">
                      صوت الاستوديو البشري المفضل (Neural Female Voice)
                    </label>
                    <select
                      id="setup-neural-voice"
                      value={audioSettings.preferredNeuralVoiceId ?? 'en-US-AvaNeural'}
                      onChange={(e) => {
                        const voice = NEURAL_FEMALE_VOICES.find((v) => v.id === e.target.value);
                        onUpdateAudioSettings?.({
                          voicePreference: 'female',
                          preferredNeuralVoiceId: e.target.value,
                          ...(voice ? { accent: voice.accent } : {}),
                        });
                        setFeedbackBanner({
                          type: 'success',
                          textAr: `تم اختيار صوت المعلمة الطبيعي: ${voice?.shortName ?? e.target.value}.`,
                        });
                      }}
                      className="studio-input text-xs"
                    >
                      {NEURAL_FEMALE_VOICES.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.labelAr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label htmlFor="setup-voice-pref" className="block text-[11px] font-bold text-ink-muted mb-1">
                        تفضيل الصوت
                      </label>
                      <select
                        id="setup-voice-pref"
                        value={audioSettings.voicePreference ?? 'female'}
                        onChange={(e) => {
                          const nextPref = e.target.value as VoicePreference;
                          onUpdateAudioSettings?.({ voicePreference: nextPref });
                          setFeedbackBanner({
                            type: 'success',
                            textAr:
                              nextPref === 'female'
                                ? 'تم ضبط النطق على صوت المعلمة (أنثى).'
                                : 'تم ضبط النطق على الوضع التلقائي.',
                          });
                        }}
                        className="studio-input text-xs"
                      >
                        <option value="female">صوت المعلمة: أنثى (موصى به)</option>
                        <option value="auto">تلقائي حسب الجهاز</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="setup-voice-name" className="block text-[11px] font-bold text-ink-muted mb-1">
                        بديل المتصفح المحلي (بدون إنترنت)
                      </label>
                      <select
                        id="setup-voice-name"
                        value={audioSettings.preferredVoiceName ?? ''}
                        onChange={(e) => {
                          const nextName = e.target.value || undefined;
                          onUpdateAudioSettings?.({ preferredVoiceName: nextName });
                          setFeedbackBanner({
                            type: 'success',
                            textAr: nextName
                              ? `تم اختيار الصوت البديل: ${nextName}`
                              : 'تم تفعيل الاختيار التلقائي لأفضل صوت أنثوي.',
                          });
                        }}
                        className="studio-input text-xs"
                      >
                        <option value="">تلقائي — {selectedVoiceLabelAr}</option>
                        {femaleVoices.map((v) => (
                          <option key={v.name} value={v.name}>
                            {v.name} ({v.lang})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {renderOfflinePwaCard()}
            </form>
            {renderTeacherSupervisionCard()}
            </div>
          ) : null}

          {/* SECTION 2: Unified AI Coach (Role Router + MoA Lite + 12 Providers) */}
          {section === 'ai' ? (
            <form onSubmit={handleSaveAiKeys} className="space-y-5">
              {renderUnifiedAiOverviewCard(false)}

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">
                    البوابات الصينية والمفتوحة (٦ مزودين — مجانية وسريعة)
                  </h3>
                  <span className="text-xs text-ink-muted">
                    يمكنك لصق مفتاح أو عدة مفاتيح مفصولة بسطر أو فاصلة
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CHINESE_GATEWAY_IDS.map((pid) => renderProviderKeyCard(pid))}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-border-hairline">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">
                    المزودون العالميون والأمريكيون المجانيون (٦ مزودين)
                  </h3>
                  <span className="text-xs text-ink-muted">
                    تُحفظ محلياً فقط وتُحذف تلقائياً من أي مزامنة سحابية
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {GLOBAL_FREE_PROVIDER_IDS.map((pid) => renderProviderKeyCard(pid))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-ink-muted">
                  الأمان: مفاتيح API لا تخرج أبداً في النسخ السحابي لـ Supabase.
                </p>
                <button type="submit" className="studio-btn studio-btn-primary text-sm">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>حفظ مفاتيح الذكاء الاصطناعي وإعدادات Role Router</span>
                </button>
              </div>

              {renderOfflinePwaCard()}
            </form>
          ) : null}

          {/* SECTION 3: Episode Limits & Track Toggles */}
          {section === 'tracks' ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary-border bg-primary-tint p-3.5">
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-ink leading-relaxed">
                    <strong>مصادر خطتك النشطة ({LEARNING_GOAL_METADATA[state.settings.learningGoal]?.shortAr} · <bdi dir="ltr">{state.settings.currentLevel}</bdi>):</strong>{' '}
                    مرتبة ومختارة تلقائياً حسب خطتك، مع إمكانية ضبط حدود حلقات مراد و <bdi dir="ltr">ZAmericanEnglish</bdi> ومقاطع الـ ١٠٠ ساعة أو تفعيل أي مسار إضافي هنا.
                  </p>
                  <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(state.settings.lockActiveTracks)}
                      onChange={(e) => {
                        const locked = e.target.checked;
                        setLockActiveTracks(locked);
                        const res = onApplySettings({ lockActiveTracks: locked });
                        setFeedbackBanner({ type: 'success', textAr: res.rescheduleSummary });
                      }}
                      className="h-4 w-4 accent-primary rounded shrink-0"
                    />
                    <span>تثبيت اختياراتي اليدوية وعدم تحديثها تلقائياً عند تغيير الخطة</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={handleRestoreRecommendedTracks}
                  className="studio-btn studio-btn-primary text-xs py-1.5 px-3 shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>تطبيق مصادر خطتي الحالية</span>
                </button>
              </div>

              {/* 1. Murad Level 2 Controls */}
              <div className="studio-card p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <ListVideo className="h-4 w-4 text-primary" aria-hidden="true" />
                      <h3 className="text-sm sm:text-base font-extrabold text-ink">
                        كورس مراد — المستوى الثاني (٤٠ حلقة)
                      </h3>
                      <bdi
                        dir="ltr"
                        className="studio-badge bg-surface-muted text-ink-muted border-border-hairline"
                      >
                        PLWXso7v6nBWtKbyc1W7x-ZBDG10K1AdS1
                      </bdi>
                    </div>
                    <p className="text-xs text-ink-muted">
                      توقفت عند الحلقة ٣ (<bdi dir="ltr">T4N1GC58hlM</bdi>). اختر الحلقات المنتقاة أو
                      فعّل المتابعة المتسلسلة مع تحديد البداية والنهاية.
                    </p>
                  </div>
                </div>

                {/* Recommended High-Yield Subset */}
                <div className="rounded-xl bg-surface-muted border border-border-hairline p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink">
                      المسار الموصى به (أهم الحلقات المنتقاة لبناء المحادثة والقواعد):
                    </span>
                    <button
                      type="button"
                      aria-pressed={activeSet.has('res-murad-highyield')}
                      onClick={() => handleToggleTrackActive('res-murad-highyield')}
                      className={`studio-btn text-xs py-1 px-2.5 ${
                        activeSet.has('res-murad-highyield') ? 'is-selected' : ''
                      }`}
                    >
                      {activeSet.has('res-murad-highyield') ? 'مفعّل في الجدول' : 'معطّل'}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MURAD_HIGH_YIELD_EPISODES.map((epNum) => {
                      const selected = muradSelectedEps.includes(epNum);
                      return (
                        <button
                          key={epNum}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            setMuradSelectedEps((prev) =>
                              prev.includes(epNum)
                                ? prev.length > 1
                                  ? prev.filter((x) => x !== epNum)
                                  : prev
                                : [...prev, epNum].sort((a, b) => a - b),
                            )
                          }
                          className={`studio-btn text-xs py-1 px-2.5 tabular-nums ${
                            selected ? 'is-selected' : ''
                          }`}
                        >
                          ح{epNum}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleApplyMuradHighYield}
                      className="studio-btn studio-btn-primary text-xs py-1 px-3 ms-auto"
                    >
                      حفظ المنتقاة
                    </button>
                  </div>
                </div>

                {/* Full Sequential Range */}
                <div className="rounded-xl bg-surface border border-border-hairline p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink">
                      المسار الاختياري (المتابعة المتسلسلة لـ ٤٠ حلقة):
                    </span>
                    <button
                      type="button"
                      aria-pressed={activeSet.has('res-murad-l2-full')}
                      onClick={() => handleToggleTrackActive('res-murad-l2-full')}
                      className={`studio-btn text-xs py-1 px-2.5 ${
                        activeSet.has('res-murad-l2-full') ? 'is-selected' : ''
                      }`}
                    >
                      {activeSet.has('res-murad-l2-full')
                        ? 'مفعّل في الجدول'
                        : 'تفعيل المسار الكامل'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
                    <div>
                      <label htmlFor="setup-murad-start" className="block text-[11px] font-bold text-ink-muted mb-1">
                        من الحلقة (1–40)
                      </label>
                      <input
                        id="setup-murad-start"
                        type="number"
                        min={1}
                        max={40}
                        value={muradStartEp}
                        onChange={(e) => setMuradStartEp(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="setup-murad-end" className="block text-[11px] font-bold text-ink-muted mb-1">
                        إلى الحلقة (1–40)
                      </label>
                      <input
                        id="setup-murad-end"
                        type="number"
                        min={1}
                        max={40}
                        value={muradEndEp}
                        onChange={(e) => setMuradEndEp(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyMuradFullLimit(true)}
                      className="studio-btn studio-btn-primary text-xs py-2 col-span-2 sm:col-span-1"
                    >
                      تطبيق وتفعيل ({muradStartEp}–{muradEndEp})
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. ZAmericanEnglish Controls */}
              <div className="studio-card p-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <ListVideo className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">
                    سلاسل <bdi dir="ltr">ZAmericanEnglish</bdi> (الاستماع والمحادثة)
                  </h3>
                </div>

                <div className="rounded-xl bg-surface-muted border border-border-hairline p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-ink block">
                        كورس الاستماع (موصى به — <bdi dir="ltr">PLp22-4PivYmKGwdQda1LVJxE1p7BZYNgJ</bdi>)
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={activeSet.has('res-zamerican-listening')}
                      onClick={() => handleToggleTrackActive('res-zamerican-listening')}
                      className={`studio-btn text-xs py-1 px-2.5 ${
                        activeSet.has('res-zamerican-listening') ? 'is-selected' : ''
                      }`}
                    >
                      {activeSet.has('res-zamerican-listening') ? 'مفعّل' : 'معطّل'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
                    <div>
                      <label htmlFor="setup-zlist-start" className="block text-[11px] font-bold text-ink-muted mb-1">
                        من الحلقة (1–16)
                      </label>
                      <input
                        id="setup-zlist-start"
                        type="number"
                        min={1}
                        max={16}
                        value={zListStart}
                        onChange={(e) => setZListStart(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="setup-zlist-end" className="block text-[11px] font-bold text-ink-muted mb-1">
                        إلى الحلقة (1–16)
                      </label>
                      <input
                        id="setup-zlist-end"
                        type="number"
                        min={1}
                        max={16}
                        value={zListEnd}
                        onChange={(e) => setZListEnd(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyZAmericanList}
                      className="studio-btn studio-btn-primary text-xs py-2 col-span-2 sm:col-span-1"
                    >
                      تطبيق الاستماع
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-surface border border-border-hairline p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-ink block">
                        كورس المحادثة المستوى الأول (موصى به — <bdi dir="ltr">PLp22-4PivYmKp2aC7PI7K0POsf812xLBN</bdi>)
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        ٩ حلقات تبدأ بمحادثة المطار (<bdi dir="ltr">82a1udwePtk</bdi>) — مثالية
                        للمحادثات اليومية والسفر.
                      </span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={activeSet.has('res-zamerican-conversation')}
                      onClick={() => handleToggleTrackActive('res-zamerican-conversation')}
                      className={`studio-btn text-xs py-1 px-2.5 ${
                        activeSet.has('res-zamerican-conversation') ? 'is-selected' : ''
                      }`}
                    >
                      {activeSet.has('res-zamerican-conversation') ? 'مفعّل' : 'تفعيل في الجدول'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
                    <div>
                      <label htmlFor="setup-zconv-start" className="block text-[11px] font-bold text-ink-muted mb-1">
                        من الحلقة (1–9)
                      </label>
                      <input
                        id="setup-zconv-start"
                        type="number"
                        min={1}
                        max={9}
                        value={zConvStart}
                        onChange={(e) => setZConvStart(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="setup-zconv-end" className="block text-[11px] font-bold text-ink-muted mb-1">
                        إلى الحلقة (1–9)
                      </label>
                      <input
                        id="setup-zconv-end"
                        type="number"
                        min={1}
                        max={9}
                        value={zConvEnd}
                        onChange={(e) => setZConvEnd(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyZAmericanConv(true)}
                      className="studio-btn studio-btn-primary text-xs py-2 col-span-2 sm:col-span-1"
                    >
                      تطبيق وتفعيل ({zConvStart}–{zConvEnd})
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. Ahmad Yaghi 100h Video Segments */}
              <div className="studio-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Film className="h-4 w-4 text-primary" aria-hidden="true" />
                      <h3 className="text-sm sm:text-base font-extrabold text-ink">
                        كورس ١٠٠ ساعة — أحمد ياغي
                      </h3>
                      <bdi
                        dir="ltr"
                        className="studio-badge bg-surface-muted text-ink-muted border-border-hairline"
                      >
                        5CiVaKCswRw
                      </bdi>
                    </div>
                    <p className="text-xs text-ink-muted">
                      اختر فصلاً جاهزاً أو حدد دقيقة البداية والنهاية لتضمين مقطع واحد في جدولك.
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={activeSet.has('res-ahmad-yaghi-100h')}
                    onClick={() => handleToggleTrackActive('res-ahmad-yaghi-100h')}
                    className={`studio-btn text-xs py-1 px-2.5 ${
                      activeSet.has('res-ahmad-yaghi-100h') ? 'is-selected' : ''
                    }`}
                  >
                    {activeSet.has('res-ahmad-yaghi-100h') ? 'مفعّل في الجدول' : 'تفعيل المقطع'}
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label
                      htmlFor="setup-ahmad-segment"
                      className="block text-xs font-bold text-ink-muted mb-1"
                    >
                      اختر المقطع المستهدف (من ١٢ فصلاً حقيقياً)
                    </label>
                    <select
                      id="setup-ahmad-segment"
                      value={ahmadSegmentId}
                      onChange={(e) => handleSelectAhmadSegment(e.target.value)}
                      className="studio-input text-sm"
                    >
                      {(ahmadRes?.segments ?? []).map((seg) => (
                        <option key={seg.id} value={seg.id}>
                          #{seg.index} · {seg.titleAr} ({seg.focusTagAr})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end">
                    <div>
                      <label htmlFor="setup-ay-start" className="block text-[11px] font-bold text-ink-muted mb-1">
                        دقيقة البداية
                      </label>
                      <input
                        id="setup-ay-start"
                        type="number"
                        min={0}
                        value={ahmadStartMin}
                        onChange={(e) => setAhmadStartMin(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="setup-ay-end" className="block text-[11px] font-bold text-ink-muted mb-1">
                        دقيقة النهاية
                      </label>
                      <input
                        id="setup-ay-end"
                        type="number"
                        min={1}
                        value={ahmadEndMin}
                        onChange={(e) => setAhmadEndMin(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyAhmadLimit(true)}
                      className="studio-btn studio-btn-primary text-xs py-2 col-span-2 sm:col-span-1"
                    >
                      تطبيق وتفعيل المقطع
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Toggle All Recommended & Optional Resources */}
              <div className="studio-card p-4 space-y-3">
                <h3 className="text-sm font-extrabold text-ink">
                  جميع موارد الخطة مرتبة حسب التطابق ({CURRICULUM_RESOURCES.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[...RECOMMENDED_RESOURCES, ...OPTIONAL_RESOURCES]
                    .map((res) => ({
                      res,
                      fit: getResourcePlanFit(res, state.settings),
                    }))
                    .sort((a, b) => b.fit.score - a.fit.score)
                    .map(({ res, fit }) => {
                    const active = activeSet.has(res.id);
                    return (
                      <label
                        key={res.id}
                        className={`studio-card p-2.5 flex items-start gap-2.5 cursor-pointer text-xs ${
                          active ? 'is-selected' : ''
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() => handleToggleTrackActive(res.id)}
                          className="h-4 w-4 mt-0.5 accent-primary rounded shrink-0"
                        />
                        <div className="min-w-0 space-y-0.5 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="font-bold text-ink block truncate">{res.titleAr}</span>
                            <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[10px] shrink-0 tabular-nums">
                              <bdi dir="ltr">{fit.cefrLevel}</bdi> · {fit.score}%
                            </span>
                          </div>
                          <span className="text-[11px] text-ink-muted block truncate">
                            {res.channel} · {fit.reasonAr} · {res.estMinutes} د
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {/* SECTION 4: Custom YouTube Videos & Playlists */}
          {section === 'custom' ? (
            <div className="space-y-5">
              <form onSubmit={handleCreateCustomResource} className="studio-card p-4 space-y-4">
                <h3 className="text-sm sm:text-base font-extrabold text-ink">
                  أضف فيديو يوتيوب أو قائمة تشغيل خاصة إلى جدولك
                </h3>

                <div className="space-y-1">
                  <label htmlFor="custom-yt-url" className="block text-xs font-bold text-ink">
                    رابط يوتيوب (<bdi dir="ltr">watch?v=... / youtu.be / playlist?list=...</bdi>)
                  </label>
                  <input
                    id="custom-yt-url"
                    type="text"
                    dir="ltr"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    className="studio-input text-sm"
                  />
                  {customUrl.trim() ? (
                    parsedCustomUrl ? (
                      <p className="text-xs font-semibold text-success">
                        تم التعرف على{' '}
                        {parsedCustomUrl.kind === 'playlist' ? 'قائمة تشغيل' : 'فيديو'}:{' '}
                        <bdi dir="ltr">
                          {parsedCustomUrl.playlistId ?? parsedCustomUrl.videoId}
                        </bdi>
                      </p>
                    ) : (
                      <p className="text-xs font-semibold text-danger">
                        لم يتم التعرف على رابط يوتيوب صالح بعد.
                      </p>
                    )
                  ) : null}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="custom-yt-title" className="block text-xs font-bold text-ink mb-1">
                      عنوان الدرس بالعربية
                    </label>
                    <input
                      id="custom-yt-title"
                      type="text"
                      placeholder="مثال: درس محادثة يومية أو قاعدة مهمة"
                      value={customTitleAr}
                      onChange={(e) => setCustomTitleAr(e.target.value)}
                      className="studio-input text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="custom-yt-channel" className="block text-xs font-bold text-ink mb-1">
                      اسم القناة (اختياري)
                    </label>
                    <input
                      id="custom-yt-channel"
                      type="text"
                      placeholder="مثال: BBC Learning English"
                      value={customChannel}
                      onChange={(e) => setCustomChannel(e.target.value)}
                      className="studio-input text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="custom-yt-cat" className="block text-xs font-bold text-ink mb-1">
                      التصنيف
                    </label>
                    <select
                      id="custom-yt-cat"
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value as ResourceCategory)}
                      className="studio-input text-sm"
                    >
                      <option value="conversation">محادثة يومية</option>
                      <option value="listening">استماع طبيعي</option>
                      <option value="grammar">قواعد عملية</option>
                      <option value="shadowing">تظليل صوتي</option>
                      <option value="foundation">تأسيس ومفردات</option>
                      <option value="practice_hub">تطبيق وممارسة</option>
                      <option value="work_career">تواصل مهني</option>
                      <option value="custom">مخصص</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="custom-yt-prio" className="block text-xs font-bold text-ink mb-1">
                      الأولوية في الجدول
                    </label>
                    <select
                      id="custom-yt-prio"
                      value={customPriority}
                      onChange={(e) => setCustomPriority(e.target.value as TaskPriority)}
                      className="studio-input text-sm"
                    >
                      <option value="critical">أساسي للتقدم</option>
                      <option value="high">أولوية عالية</option>
                      <option value="normal">عادي / داعم</option>
                    </select>
                  </div>

                  {parsedCustomUrl?.kind === 'playlist' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="custom-ep-s" className="block text-[11px] font-bold text-ink mb-1">
                          من حلقة
                        </label>
                        <input
                          id="custom-ep-s"
                          type="number"
                          min={1}
                          value={customStartEp}
                          onChange={(e) => setCustomStartEp(Number(e.target.value))}
                          className="studio-input text-sm tabular-nums"
                        />
                      </div>
                      <div>
                        <label htmlFor="custom-ep-e" className="block text-[11px] font-bold text-ink mb-1">
                          إلى حلقة
                        </label>
                        <input
                          id="custom-ep-e"
                          type="number"
                          min={1}
                          value={customEndEp}
                          onChange={(e) => setCustomEndEp(Number(e.target.value))}
                          className="studio-input text-sm tabular-nums"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label htmlFor="custom-yt-min" className="block text-xs font-bold text-ink mb-1">
                        المدة المقدرة (دقائق)
                      </label>
                      <input
                        id="custom-yt-min"
                        type="number"
                        min={5}
                        max={300}
                        value={customMinutes}
                        onChange={(e) => setCustomMinutes(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                  )}
                </div>

                {parsedCustomUrl?.kind !== 'playlist' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="custom-start-m" className="block text-xs font-bold text-ink-muted mb-1">
                        دقيقة البداية (اختياري)
                      </label>
                      <input
                        id="custom-start-m"
                        type="number"
                        min={0}
                        value={customStartMin}
                        onChange={(e) => setCustomStartMin(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="custom-end-m" className="block text-xs font-bold text-ink-muted mb-1">
                        دقيقة النهاية (0 = للنهاية)
                      </label>
                      <input
                        id="custom-end-m"
                        type="number"
                        min={0}
                        value={customEndMin}
                        onChange={(e) => setCustomEndMin(Number(e.target.value))}
                        className="studio-input text-sm tabular-nums"
                      />
                    </div>
                  </div>
                ) : null}

                <div className="flex justify-end">
                  <button type="submit" className="studio-btn studio-btn-primary text-sm">
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    <span>إضافة وتفعيل في الجدول</span>
                  </button>
                </div>
              </form>

              <div className="studio-card p-4 space-y-3">
                <h4 className="text-sm font-extrabold text-ink">
                  الموارد المخصصة المضافة ({state.customResources.length})
                </h4>
                {state.customResources.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    لم تضف أي فيديوهات أو قوائم مخصصة بعد.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {state.customResources.map((res) => (
                      <li
                        key={res.id}
                        className="rounded-xl border border-border-hairline bg-surface-muted p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <span className="text-sm font-bold text-ink block truncate">
                            {res.titleAr}
                          </span>
                          <span className="text-xs text-ink-muted block">
                            {res.channel} · <bdi dir="ltr">{res.youtubeUrl}</bdi>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const r = onRemoveCustomResource(res.id);
                            setFeedbackBanner({ type: 'success', textAr: r.rescheduleSummary });
                          }}
                          aria-label={`حذف ${res.titleAr}`}
                          className="studio-btn studio-btn-danger text-xs py-1.5 px-2.5 shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>حذف</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : null}

          {/* SECTION 5: JSON Export / Import & Reset */}
          {section === 'backup' ? (
            <div className="space-y-5">
              <div className="studio-card p-4 space-y-3">
                <h3 className="text-sm sm:text-base font-extrabold text-ink">
                  تصدير نسخة احتياطية (<bdi dir="ltr">JSON Export</bdi>)
                </h3>
                <p className="text-xs text-ink-muted">
                  احفظ كامل جدولك، تقدم المشاهدة، الموارد المخصصة، ونتائج الاختبارات في ملف{' '}
                  <bdi dir="ltr">.json</bdi> لاستعادتها على أي جهاز.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadBackup}
                    className="studio-btn studio-btn-primary text-xs sm:text-sm"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>تنزيل ملف النسخة الاحتياطية</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyBackup}
                    className="studio-btn text-xs sm:text-sm"
                  >
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>{copiedJson ? 'تم النسخ!' : 'نسخ نص JSON'}</span>
                  </button>
                </div>
                <textarea
                  readOnly
                  dir="ltr"
                  aria-label="محتوى النسخة الاحتياطية JSON"
                  rows={4}
                  value={backupJsonPreview}
                  className="studio-input text-xs font-mono bg-surface-muted"
                />
              </div>

              <div className="studio-card p-4 space-y-3">
                <h3 className="text-sm sm:text-base font-extrabold text-ink">
                  استيراد نسخة احتياطية (<bdi dir="ltr">JSON Import</bdi>)
                </h3>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="studio-btn text-xs sm:text-sm cursor-pointer">
                    <Upload className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>اختيار ملف JSON</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportFile}
                      className="sr-only"
                    />
                  </label>
                </div>
                <textarea
                  dir="ltr"
                  rows={4}
                  placeholder='{"app":"english-interview-coach", ...}'
                  aria-label="لصق محتوى النسخة الاحتياطية JSON"
                  value={importJsonText}
                  onChange={(e) => setImportJsonText(e.target.value)}
                  className="studio-input text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleImportTextSubmit}
                  className="studio-btn studio-btn-primary text-xs sm:text-sm"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>استيراد وتطبيق النسخة الاحتياطية</span>
                </button>
              </div>

              <div className="studio-card p-4 border-danger-border space-y-3">
                <h3 className="text-sm font-extrabold text-danger">
                  إعادة ضبط المصنع إلى الخطة الافتراضية
                </h3>
                <p className="text-xs text-ink-muted">
                  يعيد الخطة إلى إعدادات البداية (خطة ٢٨ يوماً، ٣ ساعات يومياً، المسار المتدرج من الصفر A0) ويمسح التعديلات المحفوظة محلياً.
                </p>
                {!confirmResetOpen ? (
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="studio-btn studio-btn-danger text-xs sm:text-sm"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>إعادة تعيين الخطة بالكامل</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 bg-danger-tint p-3 rounded-xl border border-danger-border">
                    <span className="text-xs font-bold text-danger">
                      تأكيد: سيتم مسح تقدمك الحالي والبدء من جديد.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmResetOpen(false);
                        setFeedbackBanner({
                          type: 'success',
                          textAr: 'تمت إعادة ضبط الخطة والتطبيق إلى الحالة الافتراضية.',
                        });
                      }}
                      className="studio-btn studio-btn-danger text-xs py-1.5 px-3"
                    >
                      نعم، أعد الضبط الآن
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(false)}
                      className="studio-btn text-xs py-1.5 px-3"
                    >
                      إلغاء
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : null}

          {/* SECTION 6: Cloud Sync (Supabase) + Offline PWA + Teacher Portal */}
          {section === 'cloud' ? (
            <div className="space-y-5">
              {renderOfflinePwaCard()}
              {renderTeacherSupervisionCard()}

              <div className="studio-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isCloudSessionActive
                          ? 'bg-success-tint text-success'
                          : supaConfig.isConfigured
                            ? 'bg-primary-tint text-primary'
                            : 'bg-surface-muted text-ink-muted'
                      }`}
                    >
                      {isCloudSessionActive || supaConfig.isConfigured ? (
                        <Cloud className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <CloudOff className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-ink">
                        حالة المزامنة السحابية (<bdi dir="ltr">Supabase</bdi>)
                      </h3>
                      <p className="text-xs text-ink-muted">
                        {supaConfig.source === 'env'
                          ? 'مربوط تلقائياً بمشروع Supabase (VITE_SUPABASE_URL)'
                          : supaConfig.source === 'custom'
                            ? 'مربوط يدوياً عبر إعدادات المتصفح المحلية'
                            : 'حفظ محلي فقط — لم يتم ربط مشروع Supabase بعد'}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`studio-badge ${
                      isCloudSessionActive
                        ? cloudSyncStatus === 'error'
                          ? 'bg-warning-tint text-warning-hover border-warning-border'
                          : 'bg-success-tint text-success border-success-border'
                        : supaConfig.isConfigured
                          ? 'bg-primary-tint text-primary border-primary-border'
                          : 'bg-surface-muted text-ink-muted border-border-strong'
                    }`}
                  >
                    {isCloudSessionActive
                      ? cloudSyncStatus === 'syncing'
                        ? 'جاري المزامنة...'
                        : cloudSyncStatus === 'error'
                          ? 'تعذرت المزامنة'
                          : cloudIsAnonymous
                            ? 'حفظ سحابي تلقائي نشط'
                            : 'متصل بـ Supabase'
                      : supaConfig.isConfigured
                        ? 'جاهز لتسجيل الدخول'
                        : 'حفظ محلي'}
                  </span>
                </div>

                {isCloudSessionActive ? (
                  <div className="rounded-xl border border-success-border bg-success-tint p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span>
                      {cloudUserEmail ? (
                        <>
                          الحساب النشط:{' '}
                          <strong className="text-ink">
                            <bdi dir="ltr">{cloudUserEmail}</bdi>
                          </strong>
                        </>
                      ) : (
                        <>
                          الحفظ التلقائي على <strong className="text-ink"><bdi dir="ltr">Supabase</bdi></strong>{' '}
                          يعمل الآن! تقدّمك ودرجاتك تُرفع تلقائياً للسحابة (مع حذف مفاتيح API قبل الرفع).
                        </>
                      )}
                    </span>
                    {cloudLastSyncedAt ? (
                      <span className="text-ink-muted tabular-nums">
                        آخر مزامنة:{' '}
                        <bdi dir="ltr">
                          {new Date(cloudLastSyncedAt).toLocaleString('en-GB', {
                            hour12: false,
                          })}
                        </bdi>
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {isCloudSessionActive ? (
                <div className="space-y-4">
                  <div className="studio-card p-4 space-y-3">
                    <h3 className="text-sm sm:text-base font-extrabold text-ink">
                      مزامنة الآن (رفع / جلب)
                    </h3>
                    <p className="text-xs text-ink-muted leading-relaxed">
                      تتم مزامنة تعديلاتك تلقائياً بعد كل تغيير، كما يمكنك تشغيل الرفع أو الجلب يدوياً
                      عند الانتقال بين الأجهزة.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={syncBusy}
                        onClick={handleCloudPush}
                        className="studio-btn studio-btn-primary text-xs sm:text-sm"
                      >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        <span>{syncBusy ? 'جاري الرفع...' : 'رفع إلى السحابة الآن'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={syncBusy}
                        onClick={handleCloudPull}
                        className="studio-btn text-xs sm:text-sm"
                      >
                        <RefreshCw className="h-4 w-4 text-primary" aria-hidden="true" />
                        <span>{syncBusy ? 'جاري الجلب...' : 'جلب ودمج من السحابة'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={handleCloudLogout}
                        className="studio-btn studio-btn-danger text-xs sm:text-sm ms-auto"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>تسجيل الخروج</span>
                      </button>
                    </div>
                  </div>

                  {cloudIsAnonymous ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void handleCloudAuth('link');
                      }}
                      className="studio-card p-4 space-y-3"
                    >
                      <div className="space-y-1">
                        <h3 className="text-sm font-extrabold text-ink">
                          ربط التقدم ببريد إلكتروني (اختياري لفتحه من هاتفك)
                        </h3>
                        <p className="text-xs text-ink-muted">
                          حسابك يحفظ الآن تلقائياً على هذا المتصفح في <bdi dir="ltr">Supabase</bdi>. أضف بريداً
                          وكلمة مرور لفتح نفس الخطة والنتائج من أي جهاز آخر، أو سجّل الدخول بحساب موجود.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="cloud-link-email" className="block text-xs font-bold text-ink mb-1">
                            البريد الإلكتروني (<bdi dir="ltr">Email</bdi>)
                          </label>
                          <input
                            id="cloud-link-email"
                            type="email"
                            dir="ltr"
                            placeholder="hossam@example.com"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            className="studio-input text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="cloud-link-password" className="block text-xs font-bold text-ink mb-1">
                            كلمة المرور (<bdi dir="ltr">6+ chars</bdi>)
                          </label>
                          <input
                            id="cloud-link-password"
                            type="password"
                            dir="ltr"
                            placeholder="••••••••"
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            className="studio-input text-sm"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="studio-btn studio-btn-primary text-xs sm:text-sm"
                        >
                          <UserPlus className="h-4 w-4" aria-hidden="true" />
                          <span>{authBusy ? 'جاري الربط...' : 'ربط البريد بالحساب الحالي'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => void handleCloudAuth('signin')}
                          className="studio-btn text-xs sm:text-sm"
                        >
                          <LogIn className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>تسجيل الدخول بحساب موجود</span>
                        </button>
                      </div>
                    </form>
                  ) : null}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleCloudAuth('signin');
                  }}
                  className="studio-card p-4 space-y-4"
                >
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-extrabold text-ink">
                      تفعيل الحفظ والمزامنة السحابية على <bdi dir="ltr">Supabase</bdi>
                    </h3>
                    <p className="text-xs text-ink-muted">
                      احفظ جدولك وتقدمك ونتائج الاختبارات مباشرة في السحابة، أو سجّل الدخول لمزامنة
                      نفس الحساب بين الهاتف والكمبيوتر.
                    </p>
                  </div>

                  {!supaConfig.isConfigured ? (
                    <div className="rounded-xl border border-warning-border bg-warning-tint p-3 text-xs text-warning-hover font-semibold">
                      لم يتم العثور على إعدادات <bdi dir="ltr">Supabase</bdi> بعد. أدخل رابط المشروع
                      ومفتاح <bdi dir="ltr">Anon Key</bdi> في القسم أدناه لتفعيل تسجيل الدخول.
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => void handleCloudInstantSync()}
                        className="studio-btn studio-btn-primary text-xs sm:text-sm"
                      >
                        <Cloud className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {authBusy ? 'جاري التفعيل...' : 'تفعيل الحفظ السحابي الفوري (بنقرة واحدة)'}
                        </span>
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border-hairline">
                    <div>
                      <label htmlFor="cloud-auth-email" className="block text-xs font-bold text-ink mb-1">
                        البريد الإلكتروني (<bdi dir="ltr">Email</bdi>)
                      </label>
                      <input
                        id="cloud-auth-email"
                        type="email"
                        dir="ltr"
                        placeholder="you@example.com"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="studio-input text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="cloud-auth-password" className="block text-xs font-bold text-ink mb-1">
                        كلمة المرور (<bdi dir="ltr">6+ chars</bdi>)
                      </label>
                      <input
                        id="cloud-auth-password"
                        type="password"
                        dir="ltr"
                        placeholder="••••••••"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="studio-input text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      disabled={authBusy || !supaConfig.isConfigured}
                      className="studio-btn text-xs sm:text-sm"
                    >
                      <LogIn className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>{authBusy ? 'جاري التحقق...' : 'تسجيل الدخول'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={authBusy || !supaConfig.isConfigured}
                      onClick={() => void handleCloudAuth('signup')}
                      className="studio-btn text-xs sm:text-sm"
                    >
                      <UserPlus className="h-4 w-4 text-primary" aria-hidden="true" />
                      <span>إنشاء حساب جديد</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Collapsible Manual Supabase Project Connection */}
              <div className="studio-card p-4 space-y-3">
                <button
                  type="button"
                  aria-expanded={showManualSupabase}
                  onClick={() => setShowManualSupabase((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-2 text-start"
                >
                  <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
                    <KeyRound className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      ربط مشروع <bdi dir="ltr">Supabase</bdi> يدوياً (
                      <bdi dir="ltr">URL + Anon Key</bdi>)
                    </span>
                  </span>
                  {showManualSupabase ? (
                    <ChevronUp className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
                  )}
                </button>

                {showManualSupabase ? (
                  <form onSubmit={handleSaveManualSupabase} className="space-y-3 pt-2 border-t border-border-hairline">
                    <p className="text-xs text-ink-muted leading-relaxed">
                      يمكنك ربط مشروعك مباشرة من هنا حتى قبل إضافة متغيرات البيئة في{' '}
                      <bdi dir="ltr">Vercel</bdi>، وتُحفظ المفاتيح محلياً في متصفحك فقط.
                    </p>

                    <div className="grid grid-cols-1 gap-3">
                      <div>
                        <label
                          htmlFor="supabase-manual-url"
                          className="block text-xs font-bold text-ink mb-1"
                        >
                          رابط المشروع (<bdi dir="ltr">Supabase Project URL</bdi>)
                        </label>
                        <input
                          id="supabase-manual-url"
                          type="url"
                          dir="ltr"
                          placeholder="https://your-project-id.supabase.co"
                          value={manualSupabaseUrl}
                          onChange={(e) => setManualSupabaseUrl(e.target.value)}
                          className="studio-input text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="supabase-manual-key"
                          className="block text-xs font-bold text-ink mb-1"
                        >
                          المفتاح العام (<bdi dir="ltr">Anon / Publishable Key</bdi>)
                        </label>
                        <input
                          id="supabase-manual-key"
                          type="text"
                          dir="ltr"
                          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                          value={manualSupabaseKey}
                          onChange={(e) => setManualSupabaseKey(e.target.value)}
                          className="studio-input text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button type="submit" className="studio-btn studio-btn-primary text-xs sm:text-sm">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>حفظ وربط المشروع</span>
                      </button>
                      {supaConfig.source === 'custom' ? (
                        <button
                          type="button"
                          onClick={handleClearManualSupabase}
                          className="studio-btn studio-btn-danger text-xs sm:text-sm"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>حذف الربط اليدوي</span>
                        </button>
                      ) : null}
                    </div>
                  </form>
                ) : null}
              </div>

              {/* SQL Migration Note */}
              <div className="rounded-xl border border-primary-border bg-primary-tint p-3.5 space-y-1.5 text-xs text-ink">
                <p className="font-extrabold text-primary">
                  ملاحظة إعداد قاعدة البيانات (<bdi dir="ltr">SQL Migration</bdi>):
                </p>
                <p className="text-ink-muted leading-relaxed">
                  قبل أول مزامنة، افتح <bdi dir="ltr">SQL Editor</bdi> في لوحة تحكم{' '}
                  <bdi dir="ltr">Supabase</bdi> ونفّذ محتوى الملف{' '}
                  <bdi dir="ltr" className="font-mono font-semibold text-ink">
                    supabase/migrations/20261127000000_interview_coach.sql
                  </bdi>{' '}
                  لإنشاء جدول <bdi dir="ltr">public.interview_coach_states</bdi> وتفعيل سياسات الأمان{' '}
                  <bdi dir="ltr">RLS</bdi> لكل مستخدم.
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default SetupModal;
