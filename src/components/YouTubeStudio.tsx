import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  FastForward,
  Film,
  Flame,
  GraduationCap,
  Layers,
  Link2,
  ListVideo,
  Loader2,
  Maximize2,
  Mic,
  Minimize2,
  Pause,
  Play,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Volume2,
} from 'lucide-react';
import {
  exitContainerFullscreen,
  getActiveFullscreenElement,
  requestContainerFullscreen,
} from '@/utils/fullscreen';
import type {
  AiSourceAndLessonRecommendation,
  AppState,
  CefrLevel,
  ChallengeResponseType,
  DailyMicroChallenge,
  EpisodeRange,
  InteractiveLesson,
  LessonStageGateState,
  PlaylistEpisode,
  PostVideoComprehensionRecord,
  StudyTask,
  UserSettings,
  VideoResource,
  VideoSegment,
  VideoTimeRange,
} from '@/types/coach';
import { EnglishQuestionHeader } from './EnglishQuestionHeader';
import {
  CURRICULUM_RESOURCES,
  ENGLISH_LEVEL_METADATA,
  FLUENCY_PROGRESSION_TIERS,
  LEARNING_GOAL_METADATA,
  PACE_PRESETS,
  buildYouTubeEmbedAtTimeUrl,
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  emitNahoolVideoGuardAlert,
  evaluateVideoPlaybackGuard,
  getResourceById,
  getSelectedEpisodes,
  resolveVideoCefrLevel,
  resolveVideoIntroBoundarySec,
  type HeaVideoControlPayload,
  type HeaVideoTelemetryPayload,
} from '@/data/curriculum';
import {
  getFluencyRoadmapProgress,
  getRecommendedTrackIdsForPlan,
  getResourcePlanFit,
  type VideoWatchUpdateInput,
} from '@/utils/scheduler';
import {
  INTERACTIVE_LESSONS,
  getLessonById,
  getLessonCheckpoints,
  getLessonVideoBundle,
  resolveCheckpointVideoIndex,
  type LessonVideoBundleItem,
  type VideoCheckpointItem,
} from '@/data/lessons';
import { buildWorkbookYouGlishUrl } from '@/data/interactiveWorkbooks';
import {
  CURATED_EXTERNAL_CHANNELS,
  DAILY_MICRO_CHALLENGES,
  FREE_ENGLISH_BOOKS_LIBRARY,
  buildComprehensionQuestionsForResource,
  filterFreeBooksLibrary,
} from '@/data/learningLibrary';
import { QUIZZES, getQuizzesForResource } from '@/data/quizzes';
import {
  buildLocalAiSourceAndLessonRecommendation,
  evaluatePostVideoUnderstandingWithAi,
  rankSourcesAndPickNextLessonWithAi,
  type PostVideoUnderstandingEvaluation,
} from '@/utils/aiTutor';
import { AnimatedProgressBar } from '@/components/MotionPrimitives';
import {
  evaluateSpokenTranscript,
  extractEnglishForSpeech,
  getSpeechRecognitionCtor,
  playFeedbackTone,
  speakEnglish,
  type SpeechRecognitionCtor,
} from '@/utils/audio';
import {
  hasSeenGuidedTour,
  isGuidedTourActive,
  startBooksGuidedTour,
  startChallengesGuidedTour,
  startMediaStudioGuidedTour,
} from '@/utils/guidedTour';

export interface YouTubeStudioProps {
  /** Combined curriculum + custom resources; falls back to CURRICULUM_RESOURCES if omitted */
  resources?: VideoResource[];
  activeResourceId?: string;
  activeTask?: StudyTask;
  /** Optional full task list so Studio can match pending tasks when browsing freely */
  tasks?: StudyTask[];
  settings: UserSettings;
  watchedEpisodes: Record<string, number[]>;
  watchedSegments: Record<string, string[]>;
  state?: AppState;
  readBookIds?: string[];
  postVideoChecks?: Record<string, PostVideoComprehensionRecord>;
  onToggleBookRead?: (bookId: string) => void;
  onRecordPostVideoCheck?: (
    record: PostVideoComprehensionRecord,
    adaptPlanRequestAr?: string,
  ) => void;
  onSelectResource?: (resourceId: string) => void;
  onSelectQuiz?: (quizId: string) => void;
  onUpdatePlaylistLimit: (resourceId: string, range: EpisodeRange) => void;
  onUpdateVideoTimeLimit: (resourceId: string, range: VideoTimeRange) => void;
  onToggleEpisodeWatched: (resourceId: string, episodeIndex: number, watched?: boolean) => void;
  onToggleSegmentWatched: (resourceId: string, segmentId: string, watched?: boolean) => void;
  onCompleteTask?: (taskId: string) => void;
  onDelayTask?: (taskId: string, reasonAr?: string) => void;
  onAddCustomResource?: (resource: VideoResource) => void;
  onClose?: () => void;
  /** Optional v2 Lesson Stage Gate hook */
  lessonGates?: Record<string, LessonStageGateState>;
  onUpdateLessonGate?: (
    lessonId: string,
    patch: Partial<LessonStageGateState>,
  ) => void;
  aiRecommendation?: AiSourceAndLessonRecommendation;
  aiFocusNote?: string;
  onChangeAiFocusNote?: (note: string) => void;
  isRankingSources?: boolean;
  onRankSourcesWithAi?: (focusNoteAr?: string) => Promise<AiSourceAndLessonRecommendation>;
  onOpenLesson?: (lesson: InteractiveLesson, initialStep?: 1 | 2 | 3 | 4) => void;
  initialEpisodeIndex?: number;
  initialSegmentId?: string;
  initialStudioTab?: 'videos' | 'books' | 'challenges';
  onVideoWatchProgress?: (update: VideoWatchUpdateInput) => void;
  onStartLiveVoiceForVideo?: (resource: VideoResource, episode?: PlaylistEpisode) => void;
  onSaveVideoMomentToFsrs?: (card: {
    frontEn: string;
    backAr: string;
    lessonId: string;
    exampleEn?: string;
  }) => void;
  onCompleteChallenge?: (
    challengeId: string,
    scorePct: number,
    xpReward: number,
    titleAr: string,
  ) => void;
  onVisitExternalPlatform?: (channelId: string, name: string) => void;
}

interface ParsedYouTubeTarget {
  kind: 'video' | 'playlist';
  videoId?: string;
  playlistId?: string;
  startSec?: number;
  canonicalUrl: string;
}

function parseYouTubeTimestamp(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    return Number(trimmed);
  }
  const match = trimmed.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/i);
  if (!match) return undefined;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  const total = hours * 3600 + minutes * 60 + seconds;
  return total > 0 ? total : undefined;
}

/**
 * Parses a YouTube video URL, short link, embed URL, playlist URL, or raw ID.
 */
export function parseYouTubeUrl(input: string): ParsedYouTubeTarget | null {
  const raw = input.trim();
  if (!raw) return null;

  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) {
    return {
      kind: 'video',
      videoId: raw,
      canonicalUrl: `https://www.youtube.com/watch?v=${raw}`,
    };
  }

  if (/^(PL|UU|OL|RD)[A-Za-z0-9_-]{10,}$/.test(raw)) {
    return {
      kind: 'playlist',
      playlistId: raw,
      canonicalUrl: `https://www.youtube.com/playlist?list=${raw}`,
    };
  }

  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    const isYouTube =
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtu.be' ||
      host === 'youtube-nocookie.com';

    if (!isYouTube) return null;

    const listId = url.searchParams.get('list')?.trim() || undefined;
    const startSec = parseYouTubeTimestamp(
      url.searchParams.get('t') ?? url.searchParams.get('start'),
    );

    if (host === 'youtu.be') {
      const vid = url.pathname.split('/').filter(Boolean)[0];
      if (vid && /^[A-Za-z0-9_-]{11}$/.test(vid)) {
        return {
          kind: listId ? 'playlist' : 'video',
          videoId: vid,
          playlistId: listId,
          startSec,
          canonicalUrl: listId
            ? `https://www.youtube.com/watch?v=${vid}&list=${listId}`
            : `https://www.youtube.com/watch?v=${vid}`,
        };
      }
      return null;
    }

    const vParam = url.searchParams.get('v')?.trim();
    if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) {
      if (url.pathname.includes('/playlist') && listId) {
        return {
          kind: 'playlist',
          playlistId: listId,
          videoId: vParam,
          canonicalUrl: `https://www.youtube.com/playlist?list=${listId}`,
        };
      }
      return {
        kind: listId && !url.searchParams.has('t') && url.pathname === '/playlist' ? 'playlist' : 'video',
        videoId: vParam,
        playlistId: listId,
        startSec,
        canonicalUrl: listId
          ? `https://www.youtube.com/watch?v=${vParam}&list=${listId}`
          : `https://www.youtube.com/watch?v=${vParam}`,
      };
    }

    const parts = url.pathname.split('/').filter(Boolean);
    if (parts[0] === 'playlist' && listId) {
      return {
        kind: 'playlist',
        playlistId: listId,
        canonicalUrl: `https://www.youtube.com/playlist?list=${listId}`,
      };
    }

    if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
      const vid = parts[1];
      if (vid === 'videoseries' && listId) {
        return {
          kind: 'playlist',
          playlistId: listId,
          canonicalUrl: `https://www.youtube.com/playlist?list=${listId}`,
        };
      }
      if (/^[A-Za-z0-9_-]{11}$/.test(vid)) {
        return {
          kind: 'video',
          videoId: vid,
          playlistId: listId,
          startSec,
          canonicalUrl: `https://www.youtube.com/watch?v=${vid}`,
        };
      }
    }

    if (listId) {
      return {
        kind: 'playlist',
        playlistId: listId,
        canonicalUrl: `https://www.youtube.com/playlist?list=${listId}`,
      };
    }

    return null;
  } catch {
    return null;
  }
}

function formatSecondsHMS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

type TrackFilter = 'my_plan' | 'all' | 'recommended' | 'optional' | 'custom';

const CHALLENGE_TYPE_BADGES: Record<
  ChallengeResponseType,
  { labelAr: string; filterLabelAr: string; badgeClass: string }
> = {
  mcq: {
    labelAr: 'اختيار من متعدد',
    filterLabelAr: 'اختيار',
    badgeClass: 'bg-surface-muted text-ink-muted border-border-hairline',
  },
  written: {
    labelAr: 'كتابي',
    filterLabelAr: 'كتابي',
    badgeClass: 'bg-primary-tint text-primary border-primary-border',
  },
  oral: {
    labelAr: 'شفوي بالمايكروفون',
    filterLabelAr: 'شفوي',
    badgeClass: 'bg-warning-tint text-warning-hover border-warning-border',
  },
  bilingual_bridge: {
    labelAr: 'دمج عربي-إنجليزي',
    filterLabelAr: 'دمج عربي-إنجليزي',
    badgeClass: 'bg-success-tint text-success border-success-border',
  },
};

function resolveChallengeType(ch: DailyMicroChallenge): ChallengeResponseType {
  if (ch.responseType) return ch.responseType;
  if (ch.bilingualBridgeArEn) return 'bilingual_bridge';
  return 'mcq';
}

function normalizeChallengeAnswer(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:'"()[\]{}\-—–/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isWrittenAnswerMatch(
  input: string,
  ch: DailyMicroChallenge,
): boolean {
  const normInput = normalizeChallengeAnswer(input);
  if (!normInput) return false;
  const candidates =
    ch.acceptedAnswers && ch.acceptedAnswers.length > 0
      ? ch.acceptedAnswers
      : [ch.sampleAnswerEn, ch.options[ch.correctIndex]].filter(
          (v): v is string => Boolean(v && v.trim()),
        );
  return candidates.some((acc) => {
    const normAcc = normalizeChallengeAnswer(acc);
    return Boolean(normAcc && normInput === normAcc);
  });
}

function resolveOralTargetSpeech(ch: DailyMicroChallenge): string {
  if (ch.targetSpeechEn?.trim()) return ch.targetSpeechEn.trim();
  if (ch.sampleAnswerEn?.trim()) return ch.sampleAnswerEn.trim();
  const opt = ch.options[ch.correctIndex];
  if (opt?.trim()) return opt.trim();
  return extractEnglishForSpeech(ch.promptEn) || ch.promptEn;
}

function findLinkedLessonForResource(resource: VideoResource | undefined) {
  if (!resource) return undefined;
  return INTERACTIVE_LESSONS.find(
    (l) =>
      l.linkedResourceId === resource.id ||
      getLessonVideoBundle(l.id).some(
        (vb) =>
          vb.linkedResourceId === resource.id ||
          (Boolean(resource.videoId) && vb.videoId === resource.videoId),
      ),
  );
}

export function YouTubeStudio({
  resources,
  activeResourceId,
  activeTask,
  tasks,
  settings,
  watchedEpisodes,
  watchedSegments,
  state,
  readBookIds = [],
  postVideoChecks = {},
  onToggleBookRead,
  onRecordPostVideoCheck,
  onSelectResource,
  onSelectQuiz,
  onUpdatePlaylistLimit,
  onUpdateVideoTimeLimit,
  onToggleEpisodeWatched,
  onToggleSegmentWatched,
  onCompleteTask,
  onDelayTask,
  onAddCustomResource,
  onClose,
  lessonGates,
  onUpdateLessonGate,
  aiRecommendation,
  aiFocusNote,
  onChangeAiFocusNote,
  isRankingSources = false,
  onRankSourcesWithAi,
  onOpenLesson,
  initialEpisodeIndex,
  initialSegmentId,
  initialStudioTab = 'videos',
  onVideoWatchProgress,
  onStartLiveVoiceForVideo,
  onSaveVideoMomentToFsrs,
  onCompleteChallenge,
  onVisitExternalPlatform: _onVisitExternalPlatform,
}: YouTubeStudioProps) {
  const catalog = useMemo(() => {
    const base = resources && resources.length > 0 ? resources : CURRICULUM_RESOURCES;
    const seen = new Set<string>();
    const deduped: VideoResource[] = [];
    for (const item of base) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        deduped.push(item);
      }
    }
    return deduped;
  }, [resources]);

  const planRecommendedIds = useMemo(
    () => getRecommendedTrackIdsForPlan(settings, catalog),
    [settings, catalog],
  );
  const planRecommendedSet = useMemo(
    () => new Set(planRecommendedIds),
    [planRecommendedIds],
  );
  const myPlanResourceSet = useMemo(() => {
    const ids = new Set<string>(
      settings.lockActiveTracks
        ? settings.activeTrackIds ?? planRecommendedIds
        : planRecommendedIds,
    );
    for (const r of catalog) {
      if (r.isCustom || r.track === 'custom') {
        ids.add(r.id);
      }
    }
    return ids;
  }, [settings.lockActiveTracks, settings.activeTrackIds, planRecommendedIds, catalog]);

  const planFitById = useMemo(
    () => new Map(catalog.map((r) => [r.id, getResourcePlanFit(r, settings)])),
    [catalog, settings],
  );

  const [localFocusNote, setLocalFocusNote] = useState('');
  const [localAiRec, setLocalAiRec] = useState<AiSourceAndLessonRecommendation | null>(null);
  const [localRankingBusy, setLocalRankingBusy] = useState(false);

  const focusNoteValue = aiFocusNote ?? localFocusNote;
  const setFocusNoteValue = (val: string) => {
    if (onChangeAiFocusNote) {
      onChangeAiFocusNote(val);
    } else {
      setLocalFocusNote(val);
    }
  };

  const effectiveStateForAi = useMemo<AppState>(() => {
    if (state) return state;
    return {
      version: 2,
      settings,
      customResources: catalog.filter((r) => r.isCustom || r.track === 'custom'),
      tasks: tasks ?? [],
      watchedEpisodes,
      watchedSegments,
      quizProgress: {},
      rescheduleHistory: [],
      lessonGates,
      studyTelemetry: {
        totalActiveSeconds: 0,
        byDateSeconds: {},
        byBucketSeconds: {
          lessons: 0,
          video_books: 0,
          quizzes: 0,
          speaking: 0,
          typing: 0,
          ai_tutor: 0,
          general: 0,
        },
        sessionsCount: 0,
        lastActiveDate: settings.currentDate,
        activeDates: [],
        readBookIds,
        completedVideoIds: [],
        postVideoChecks,
      },
      updatedAt: new Date().toISOString(),
    };
  }, [
    state,
    settings,
    catalog,
    tasks,
    watchedEpisodes,
    watchedSegments,
    lessonGates,
    readBookIds,
    postVideoChecks,
  ]);

  const fallbackAiRec = useMemo(
    () =>
      buildLocalAiSourceAndLessonRecommendation(
        effectiveStateForAi,
        focusNoteValue.trim() || undefined,
        catalog,
        CURATED_EXTERNAL_CHANNELS,
      ),
    [effectiveStateForAi, focusNoteValue, catalog],
  );
  const effectiveAiRec = aiRecommendation ?? localAiRec ?? fallbackAiRec;
  const rankingBusy = isRankingSources || localRankingBusy;

  const aiRankedVideoById = useMemo(
    () => new Map(effectiveAiRec.rankedVideoSources.map((v) => [v.resourceId, v])),
    [effectiveAiRec.rankedVideoSources],
  );

  const resolvedResourceId =
    activeResourceId ??
    activeTask?.resourceId ??
    planRecommendedIds[0] ??
    catalog[0]?.id ??
    '';

  const userPickedResourceRef = useRef(false);
  const [internalResourceId, setInternalResourceId] = useState<string>(resolvedResourceId);
  const [previewResource, setPreviewResource] = useState<VideoResource | null>(null);
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('my_plan');
  const [sortByPlan, setSortByPlan] = useState<boolean>(true);
  const [cefrVideoFilter, setCefrVideoFilter] = useState<'all' | CefrLevel>('all');
  const [nativeConversationOnly, setNativeConversationOnly] = useState(false);
  const [libraryTab, setLibraryTab] = useState<'videos' | 'books' | 'challenges'>(
    initialStudioTab,
  );
  useEffect(() => {
    setLibraryTab(initialStudioTab);
  }, [initialStudioTab]);

  // Real-time YouTube IFrame postMessage Watch Monitor + Shadowing speed controls
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const theaterWrapperRef = useRef<HTMLDivElement | null>(null);
  const studioNativeFsRef = useRef(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [studioAutoplayActive, setStudioAutoplayActive] = useState<boolean>(false);
  const [isVideoTheaterOpen, setIsVideoTheaterOpen] = useState<boolean>(false);

  const toggleStudioFullscreen = (desired?: boolean) => {
    setIsVideoTheaterOpen((prev) => {
      const next = typeof desired === 'boolean' ? desired : !prev;
      if (next) {
        void requestContainerFullscreen(theaterWrapperRef.current).then((ok) => {
          studioNativeFsRef.current = ok;
        });
      } else {
        studioNativeFsRef.current = false;
        void exitContainerFullscreen(theaterWrapperRef.current);
      }
      return next;
    });
  };
  const toggleStudioFullscreenRef = useRef(toggleStudioFullscreen);
  toggleStudioFullscreenRef.current = toggleStudioFullscreen;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onFsChange = () => {
      const el = getActiveFullscreenElement();
      if (el && el === theaterWrapperRef.current) {
        studioNativeFsRef.current = true;
        setIsVideoTheaterOpen(true);
      } else if (studioNativeFsRef.current) {
        studioNativeFsRef.current = false;
        setIsVideoTheaterOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isVideoTheaterOpen) {
        studioNativeFsRef.current = false;
        setIsVideoTheaterOpen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isVideoTheaterOpen]);
  const [guardBannerAr, setGuardBannerAr] = useState<string | null>(null);
  const [liveTimeSec, setLiveTimeSec] = useState<number>(0);
  const [liveDurationSec, setLiveDurationSec] = useState<number>(0);
  const [livePlayerState, setLivePlayerState] = useState<number>(-1);
  const [fsrsPhraseEn, setFsrsPhraseEn] = useState('');
  const [fsrsMeaningAr, setFsrsMeaningAr] = useState('');
  const lastWatchFlushRef = useRef<number>(0);
  const lastSampleSecRef = useRef<number>(0);
  const maxLegitWatchedSecRef = useRef<number>(0);
  const lastGuardAlertAtRef = useRef<number>(0);
  const playerScrollRafRef = useRef<number | null>(null);
  const playerScrollTimerRef = useRef<number | null>(null);
  const selectedPlayResourceRef = useRef<{ id: string; at: number } | null>(null);

  // In-app Interactive Challenges state (one-challenge-at-a-time stepper)
  const [challengeModeFilter, setChallengeModeFilter] = useState<'all' | ChallengeResponseType>('all');
  const [challengeAnswers, setChallengeAnswers] = useState<Record<string, number>>({});
  const [challengeSubmitted, setChallengeSubmitted] = useState<Record<string, boolean>>({});
  const [challengeWrittenInputs, setChallengeWrittenInputs] = useState<Record<string, string>>({});
  const [challengeWrittenPassed, setChallengeWrittenPassed] = useState<Record<string, boolean>>({});
  const [challengeShowHelpOptions, setChallengeShowHelpOptions] = useState<Record<string, boolean>>({});
  const [challengeOralTranscripts, setChallengeOralTranscripts] = useState<Record<string, string>>({});
  const [challengeOralResults, setChallengeOralResults] = useState<
    Record<
      string,
      {
        accuracyPct: number;
        passed: boolean;
        feedbackAr: string;
        usedManualConfirm?: boolean;
      }
    >
  >({});
  const [challengeListeningId, setChallengeListeningId] = useState<string | null>(null);
  const [challengeSpeechNoticeAr, setChallengeSpeechNoticeAr] = useState<
    Record<string, string>
  >({});
  const challengeRecognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);
  const [challengeStepIdx, setChallengeStepIdx] = useState(0);
  const [bookCefrFilter, setBookCefrFilter] = useState<'all' | CefrLevel | 'A0-B1'>('all');
  const [bookPlanOnly, setBookPlanOnly] = useState(false);
  const [pendingTargetJump, setPendingTargetJump] = useState<{
    resourceId: string;
    episodeIndex?: number;
    segmentId?: string;
  } | null>(null);
  const [videoCompAnswers, setVideoCompAnswers] = useState<Record<string, number>>({});
  const [videoCompIdx, setVideoCompIdx] = useState(0);
  const [videoCompSummary, setVideoCompSummary] = useState('');
  const [videoCompBusy, setVideoCompBusy] = useState(false);
  const [videoCompEval, setVideoCompEval] =
    useState<PostVideoUnderstandingEvaluation | null>(null);

  const fluencyRoadmap = useMemo(
    () => (state ? getFluencyRoadmapProgress(state) : null),
    [state],
  );

  // Paste URL state
  const [pasteUrl, setPasteUrl] = useState('');
  const [pasteTitleAr, setPasteTitleAr] = useState('');
  const [pasteErrorAr, setPasteErrorAr] = useState<string | null>(null);
  const [actionBannerAr, setActionBannerAr] = useState<string | null>(null);

  // Linked lesson video bundle & Edpuzzle checkpoints state (one-checkpoint-at-a-time stepper)
  const [activeBundleVideo, setActiveBundleVideo] = useState<{
    item: LessonVideoBundleItem;
    seekSec?: number;
  } | null>(null);
  const [studioCheckpointAnswers, setStudioCheckpointAnswers] = useState<Record<string, number>>({});
  const [passedStudioCheckpoints, setPassedStudioCheckpoints] = useState<string[]>([]);
  const [studioCheckpointIdx, setStudioCheckpointIdx] = useState(0);
  const studioCheckpointAdvanceTimerRef = useRef<number | null>(null);

  // Sync external activeResourceId or activeTask, or adapt default when plan changes
  useEffect(() => {
    if (activeResourceId) {
      setInternalResourceId(activeResourceId);
      setPreviewResource(null);
      if (initialEpisodeIndex !== undefined || initialSegmentId) {
        setPendingTargetJump({
          resourceId: activeResourceId,
          episodeIndex: initialEpisodeIndex,
          segmentId: initialSegmentId,
        });
      }
    } else if (activeTask?.resourceId) {
      setInternalResourceId(activeTask.resourceId);
      setPreviewResource(null);
    } else if (!userPickedResourceRef.current && planRecommendedIds[0]) {
      setInternalResourceId(planRecommendedIds[0]);
    }
  }, [
    activeResourceId,
    activeTask?.resourceId,
    initialEpisodeIndex,
    initialSegmentId,
    planRecommendedIds,
  ]);

  const activeResource: VideoResource | undefined = useMemo(() => {
    if (previewResource) return previewResource;
    const idToFind = activeResourceId ?? internalResourceId;
    return (
      catalog.find((r) => r.id === idToFind) ??
      getResourceById(idToFind, catalog) ??
      catalog[0]
    );
  }, [previewResource, activeResourceId, internalResourceId, catalog]);

  const linkedLessonForVideo = useMemo(
    () => findLinkedLessonForResource(activeResource),
    [activeResource],
  );

  const lessonVideoBundle = useMemo(
    () => (linkedLessonForVideo ? getLessonVideoBundle(linkedLessonForVideo.id) : []),
    [linkedLessonForVideo?.id],
  );

  const lessonCheckpoints = useMemo(
    () => (linkedLessonForVideo ? getLessonCheckpoints(linkedLessonForVideo.id) : []),
    [linkedLessonForVideo?.id],
  );

  useEffect(() => {
    setActiveBundleVideo(null);
    setStudioCheckpointAnswers({});
    setStudioCheckpointIdx(0);
    setVideoCompIdx(0);
    if (studioCheckpointAdvanceTimerRef.current !== null) {
      window.clearTimeout(studioCheckpointAdvanceTimerRef.current);
      studioCheckpointAdvanceTimerRef.current = null;
    }
    if (linkedLessonForVideo) {
      const gatePassed =
        (lessonGates ?? state?.lessonGates)?.[linkedLessonForVideo.id]?.videoCheckpointsPassed ?? [];
      setPassedStudioCheckpoints(gatePassed);
    } else {
      setPassedStudioCheckpoints([]);
    }
  }, [activeResource?.id, linkedLessonForVideo?.id]);

  useEffect(() => {
    return () => {
      if (studioCheckpointAdvanceTimerRef.current !== null) {
        window.clearTimeout(studioCheckpointAdvanceTimerRef.current);
      }
      if (playerScrollRafRef.current !== null) {
        window.cancelAnimationFrame(playerScrollRafRef.current);
      }
      if (playerScrollTimerRef.current !== null) {
        window.clearTimeout(playerScrollTimerRef.current);
      }
    };
  }, []);

  // Auto-start scoped guided tour once per tab ('media_studio', 'challenges_tab', 'books_tab')
  useEffect(() => {
    const scope =
      libraryTab === 'challenges'
        ? 'challenges_tab'
        : libraryTab === 'books'
          ? 'books_tab'
          : 'media_studio';
    const isMediaTourSuppressed = () =>
      scope === 'media_studio' &&
      typeof window !== 'undefined' &&
      Date.now() <
        ((window as unknown as { __heaSuppressMediaTourUntil?: number })
          .__heaSuppressMediaTourUntil ?? 0);
    if (hasSeenGuidedTour(scope) || isMediaTourSuppressed()) return;
    const timer = window.setTimeout(() => {
      if (hasSeenGuidedTour(scope) || isGuidedTourActive() || isMediaTourSuppressed()) return;
      if (scope === 'challenges_tab') {
        startChallengesGuidedTour();
      } else if (scope === 'books_tab') {
        startBooksGuidedTour();
      } else {
        startMediaStudioGuidedTour();
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [libraryTab]);

  // Resolve matching StudyTask if activeTask wasn't directly supplied
  const matchedTask: StudyTask | undefined = useMemo(() => {
    if (activeTask) return activeTask;
    if (!tasks || !activeResource) return undefined;
    return (
      tasks.find(
        (t) =>
          t.resourceId === activeResource.id &&
          (t.status === 'pending' || t.status === 'in_progress' || t.status === 'delayed'),
      ) ?? tasks.find((t) => t.resourceId === activeResource.id)
    );
  }, [activeTask, tasks, activeResource]);

  // Playlist episode selection state
  const effectivePlaylistRange: EpisodeRange | undefined = useMemo(() => {
    if (!activeResource || activeResource.kind !== 'playlist') return undefined;
    return (
      settings.playlistLimits[activeResource.id] ??
      activeTask?.episodeRange ??
      activeResource.defaultRange ?? {
        startEpisode: 1,
        endEpisode: activeResource.episodes?.length ?? 1,
      }
    );
  }, [activeResource, settings.playlistLimits, activeTask?.episodeRange]);

  const activeEpisodes: PlaylistEpisode[] = useMemo(() => {
    if (!activeResource || activeResource.kind !== 'playlist') return [];
    return getSelectedEpisodes(activeResource, effectivePlaylistRange);
  }, [activeResource, effectivePlaylistRange]);

  const [selectedEpisodeIndex, setSelectedEpisodeIndex] = useState<number | null>(null);
  const [showAllPlaylistEpisodes, setShowAllPlaylistEpisodes] = useState(false);

  // Reset selected episode when resource or range changes (unless a pending jump targets this resource)
  useEffect(() => {
    if (!activeResource || activeResource.kind !== 'playlist') {
      setSelectedEpisodeIndex(null);
      return;
    }
    if (
      pendingTargetJump &&
      pendingTargetJump.resourceId === activeResource.id &&
      pendingTargetJump.episodeIndex !== undefined
    ) {
      const targetEp = activeResource.episodes?.find(
        (ep) => ep.index === pendingTargetJump.episodeIndex,
      );
      if (targetEp) {
        setSelectedEpisodeIndex(targetEp.index);
        setPendingTargetJump(null);
        return;
      }
    }
    const watched = new Set(watchedEpisodes[activeResource.id] ?? []);
    const firstUnwatched =
      activeEpisodes.find((ep) => !watched.has(ep.index)) ??
      activeEpisodes[0] ??
      activeResource.episodes?.[0];
    setSelectedEpisodeIndex(firstUnwatched ? firstUnwatched.index : null);
  }, [
    activeResource?.id,
    effectivePlaylistRange?.startEpisode,
    effectivePlaylistRange?.endEpisode,
    pendingTargetJump,
  ]);

  const currentEpisode: PlaylistEpisode | undefined = useMemo(() => {
    if (!activeResource || activeResource.kind !== 'playlist') return undefined;
    const allEps = activeResource.episodes ?? [];
    return (
      allEps.find((ep) => ep.index === selectedEpisodeIndex) ??
      activeEpisodes[0] ??
      allEps[0]
    );
  }, [activeResource, selectedEpisodeIndex, activeEpisodes]);

  // Single-video time range state (respects activeTask.videoSegment when opening a specific chunk)
  const [taskScopedTimeRange, setTaskScopedTimeRange] = useState<VideoTimeRange | undefined>(
    activeTask?.videoSegment,
  );

  useEffect(() => {
    if (
      activeResource?.kind === 'video' &&
      pendingTargetJump &&
      pendingTargetJump.resourceId === activeResource.id &&
      pendingTargetJump.segmentId
    ) {
      const seg = activeResource.segments?.find(
        (s) => s.id === pendingTargetJump.segmentId,
      );
      if (seg) {
        setTaskScopedTimeRange({
          startSec: seg.startSec,
          endSec: seg.endSec,
          segmentId: seg.id,
          titleAr: seg.titleAr,
        });
        setPendingTargetJump(null);
        return;
      }
    }
    setTaskScopedTimeRange(activeTask?.videoSegment);
  }, [activeTask?.id, activeResource, pendingTargetJump]);

  const effectiveTimeRange: VideoTimeRange | undefined = useMemo(() => {
    if (!activeResource || activeResource.kind !== 'video') return undefined;
    if (
      taskScopedTimeRange &&
      activeTask?.resourceId === activeResource.id
    ) {
      return taskScopedTimeRange;
    }
    const saved = settings.videoTimeLimits[activeResource.id];
    if (saved) return saved;
    if (typeof activeResource.startSec === 'number') {
      return {
        startSec: activeResource.startSec,
        endSec: activeResource.endSec ?? activeResource.durationSec ?? activeResource.startSec + 2700,
        segmentId: activeResource.segments?.[0]?.id,
        titleAr: activeResource.segments?.[0]?.titleAr,
      };
    }
    return undefined;
  }, [activeResource, taskScopedTimeRange, activeTask?.resourceId, settings.videoTimeLimits]);

  const sendYouTubeCommand = (func: string, args: unknown[] = []) => {
    const targetWindow = iframeRef.current?.contentWindow;
    if (!targetWindow) return;
    try {
      targetWindow.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        'https://www.youtube.com',
      );
    } catch {
      // Ignore cross-origin frame cleanup timing errors
    }
  };

  useEffect(() => {
    const sel = selectedPlayResourceRef.current;
    const keepPlaying = Boolean(
      sel && sel.id === activeResource?.id && Date.now() - sel.at < 500,
    );
    if (keepPlaying) {
      selectedPlayResourceRef.current = null;
    }
    setLiveTimeSec(0);
    setLiveDurationSec(0);
    setLivePlayerState(keepPlaying ? 1 : -1);
    lastSampleSecRef.current = 0;
  }, [activeResource?.id, currentEpisode?.index, activeBundleVideo?.item.id]);

  const studioDurationEstimateSec =
    liveDurationSec ||
    activeResource?.durationSec ||
    (activeResource?.estMinutes || 10) * 60;
  const studioStartBaseSec = effectiveTimeRange?.startSec ?? 0;
  const studioIntroBoundarySec = resolveVideoIntroBoundarySec(
    studioDurationEstimateSec,
    lessonCheckpoints,
    studioStartBaseSec,
  );

  useEffect(() => {
    const savedSec =
      activeResource?.id
        ? state?.studyTelemetry?.videoWatchLogs?.[activeResource.id]?.lastPositionSec ?? 0
        : 0;
    maxLegitWatchedSecRef.current = Math.max(studioStartBaseSec, savedSec);
    setGuardBannerAr(null);
  }, [activeResource?.id, activeBundleVideo?.item.videoId, studioStartBaseSec]);

  useEffect(() => {
    if (typeof window === 'undefined' || !activeResource) return;

    const handleYouTubeMessage = (event: MessageEvent) => {
      if (
        event.origin !== 'https://www.youtube.com' &&
        event.origin !== 'https://www.youtube-nocookie.com'
      ) {
        return;
      }
      if (typeof event.data !== 'string' || !event.data.startsWith('{')) return;
      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(event.data) as Record<string, unknown>;
      } catch {
        return;
      }
      if (parsed.event !== 'infoDelivery' || !parsed.info || typeof parsed.info !== 'object') {
        return;
      }
      const info = parsed.info as Record<string, unknown>;
      const rawTime =
        typeof info.currentTime === 'number' && Number.isFinite(info.currentTime)
          ? info.currentTime
          : undefined;
      const rawDur =
        typeof info.duration === 'number' && Number.isFinite(info.duration) && info.duration > 0
          ? info.duration
          : undefined;
      const rawPlayerState =
        typeof info.playerState === 'number' && Number.isInteger(info.playerState)
          ? info.playerState
          : undefined;
      const rawRate =
        typeof info.playbackRate === 'number' && Number.isFinite(info.playbackRate)
          ? info.playbackRate
          : undefined;

      if (rawDur !== undefined) setLiveDurationSec(rawDur);
      if (rawPlayerState !== undefined) setLivePlayerState(rawPlayerState);

      if (rawRate !== undefined) {
        if (rawRate > 1.02) {
          sendYouTubeCommand('setPlaybackRate', [1]);
          setPlaybackRate(1);
          const speedMsg =
            'ممنوع تسريع الفيديو فوق 1x يا حسام حتى تستوعب كل معلومة ونطق — أرجعت السرعة إلى 1x.';
          setGuardBannerAr(speedMsg);
          if (Date.now() - lastGuardAlertAtRef.current > 2200) {
            lastGuardAlertAtRef.current = Date.now();
            playFeedbackTone('error', settings.audio?.soundEffects);
            emitNahoolVideoGuardAlert({
              kind: 'speed_blocked',
              blockedRate: rawRate,
              messageAr: speedMsg,
              speakEn:
                'Do not speed up the lesson past 1x so you catch every explanation clearly.',
            });
          }
        } else {
          setPlaybackRate(rawRate);
        }
      }

      if (rawTime !== undefined) {
        const currentIntroEnd = resolveVideoIntroBoundarySec(
          rawDur ?? liveDurationSec ?? (activeResource.estMinutes || 10) * 60,
          lessonCheckpoints,
          effectiveTimeRange?.startSec ?? 0,
        );
        const guardCheck = evaluateVideoPlaybackGuard({
          currentTimeSec: rawTime,
          maxWatchedSec: maxLegitWatchedSecRef.current,
          playbackRate: rawRate ?? playbackRate,
          introBoundarySec: currentIntroEnd,
          toleranceSec: 12,
        });

        if (guardCheck.skipBlocked) {
          sendYouTubeCommand('seekTo', [guardCheck.safeSeekSec, true]);
          sendYouTubeCommand('pauseVideo');
          setLivePlayerState(2);
          setLiveTimeSec(guardCheck.safeSeekSec);
          if (guardCheck.messageAr) {
            setGuardBannerAr(guardCheck.messageAr);
          }
          if (Date.now() - lastGuardAlertAtRef.current > 2400) {
            lastGuardAlertAtRef.current = Date.now();
            playFeedbackTone('error', settings.audio?.soundEffects);
            emitNahoolVideoGuardAlert({
              kind: 'skip_blocked',
              safeTimeSec: guardCheck.safeSeekSec,
              introBoundarySec: currentIntroEnd,
              messageAr:
                guardCheck.messageAr ??
                'ممنوع تقديم الشرح الأساسي — مسموح فقط تخطي المقدمة.',
              speakEn:
                'Hold on! Let us watch the explanation step by step without skipping ahead.',
            });
          }
          return;
        }

        if (rawTime > maxLegitWatchedSecRef.current) {
          maxLegitWatchedSecRef.current = rawTime;
        }
        setLiveTimeSec(rawTime);
        const now = Date.now();
        const isPausedOrEnded = rawPlayerState === 2 || rawPlayerState === 0;
        if (isPausedOrEnded || now - lastWatchFlushRef.current >= 4500) {
          const prevSample = lastSampleSecRef.current;
          const delta =
            rawTime > prevSample && rawTime - prevSample <= 15
              ? Math.round(rawTime - prevSample)
              : 0;
          lastSampleSecRef.current = rawTime;
          lastWatchFlushRef.current = now;
          onVideoWatchProgress?.({
            resourceId: activeResource.id,
            videoId: activeBundleVideo?.item.videoId ?? currentEpisode?.videoId ?? activeResource.videoId,
            titleAr: currentEpisode?.titleAr ?? activeResource.titleAr,
            episodeIndex: currentEpisode?.index,
            segmentId: effectiveTimeRange?.segmentId,
            lastPositionSec: Math.floor(rawTime),
            durationSec: Math.floor(rawDur ?? liveDurationSec ?? (activeResource.estMinutes || 10) * 60),
            deltaWatchedSeconds: delta,
            playbackRate: rawRate ?? playbackRate,
            ended: rawPlayerState === 0,
          });
        }
      } else if (rawPlayerState === 0) {
        onVideoWatchProgress?.({
          resourceId: activeResource.id,
          videoId: activeBundleVideo?.item.videoId ?? currentEpisode?.videoId ?? activeResource.videoId,
          titleAr: currentEpisode?.titleAr ?? activeResource.titleAr,
          episodeIndex: currentEpisode?.index,
          segmentId: effectiveTimeRange?.segmentId,
          lastPositionSec: Math.floor(liveTimeSec),
          durationSec: Math.floor(liveDurationSec || (activeResource.estMinutes || 10) * 60),
          playbackRate,
          ended: true,
        });
      }
    };

    window.addEventListener('message', handleYouTubeMessage);
    return () => window.removeEventListener('message', handleYouTubeMessage);
  }, [
    activeResource,
    activeBundleVideo?.item.videoId,
    currentEpisode?.videoId,
    currentEpisode?.titleAr,
    currentEpisode?.index,
    effectiveTimeRange?.segmentId,
    liveDurationSec,
    liveTimeSec,
    playbackRate,
    onVideoWatchProgress,
  ]);

  const resolvedTelemetryVideoId =
    activeBundleVideo?.item.videoId ?? currentEpisode?.videoId ?? activeResource?.videoId;
  const resolvedTelemetryTitleAr =
    activeBundleVideo?.item.titleAr ?? currentEpisode?.titleAr ?? activeResource?.titleAr ?? '';
  const resolvedTelemetryTitleEn =
    activeBundleVideo?.item.titleEn ?? currentEpisode?.title ?? activeResource?.titleEn;

  const buildStudioTelemetryPayload = (overrides?: {
    resource?: VideoResource;
    episode?: PlaylistEpisode;
    isPlaying?: boolean;
    currentTimeSec?: number;
  }): HeaVideoTelemetryPayload | null => {
    const targetRes = overrides?.resource ?? activeResource;
    if (!targetRes) return null;
    const isCurrentActive = targetRes.id === activeResource?.id;
    const targetLesson = isCurrentActive
      ? linkedLessonForVideo
      : findLinkedLessonForResource(targetRes);
    const targetCheckpoints = isCurrentActive
      ? lessonCheckpoints
      : targetLesson
        ? getLessonCheckpoints(targetLesson.id)
        : [];
    const targetPassed = isCurrentActive
      ? passedStudioCheckpoints
      : targetLesson
        ? (lessonGates ?? state?.lessonGates)?.[targetLesson.id]?.videoCheckpointsPassed ?? []
        : [];
    const targetVideoId = overrides?.episode
      ? overrides.episode.videoId
      : isCurrentActive
        ? resolvedTelemetryVideoId
        : targetRes.videoId;
    const targetTitleAr = overrides?.episode
      ? overrides.episode.titleAr ?? targetRes.titleAr
      : isCurrentActive
        ? resolvedTelemetryTitleAr
        : targetRes.titleAr;
    const targetTitleEn = overrides?.episode
      ? overrides.episode.title
      : isCurrentActive
        ? resolvedTelemetryTitleEn
        : targetRes.titleEn;

    return {
      source: 'youtube_studio',
      resourceId: targetRes.id,
      lessonId: targetLesson?.id,
      videoId: targetVideoId,
      titleAr: targetTitleAr,
      titleEn: targetTitleEn,
      currentTimeSec:
        overrides?.currentTimeSec ?? (isCurrentActive ? liveTimeSec : 0),
      durationSec:
        (isCurrentActive ? liveDurationSec : 0) || (targetRes.estMinutes || 10) * 60,
      isPlaying: overrides?.isPlaying ?? livePlayerState === 1,
      playbackRate,
      checkpoints: targetCheckpoints,
      passedCheckpointIds: targetPassed,
    };
  };

  useEffect(() => {
    if (typeof window === 'undefined' || libraryTab !== 'videos' || !activeResource) return;
    const detail = buildStudioTelemetryPayload();
    if (!detail) return;
    window.dispatchEvent(
      new CustomEvent<HeaVideoTelemetryPayload>('hea:video-telemetry', { detail }),
    );
  }, [
    libraryTab,
    activeResource,
    linkedLessonForVideo?.id,
    resolvedTelemetryVideoId,
    resolvedTelemetryTitleAr,
    resolvedTelemetryTitleEn,
    liveTimeSec,
    liveDurationSec,
    livePlayerState,
    playbackRate,
    lessonCheckpoints,
    passedStudioCheckpoints,
  ]);

  const checkpointBridgeRef = useRef({
    linkedLessonForVideo,
    lessonCheckpoints,
    passedStudioCheckpoints,
    onUpdateLessonGate,
  });
  checkpointBridgeRef.current = {
    linkedLessonForVideo,
    lessonCheckpoints,
    passedStudioCheckpoints,
    onUpdateLessonGate,
  };

  const studioGuardBridgeRef = useRef({
    introBoundarySec: studioIntroBoundarySec,
  });
  studioGuardBridgeRef.current = {
    introBoundarySec: studioIntroBoundarySec,
  };

  const studioPlayBridgeRef = useRef({
    catalog,
    activeResource,
    handleSelectResource: (_id: string) => {},
    sendYouTubeCommand,
  });
  studioPlayBridgeRef.current = {
    catalog,
    activeResource,
    handleSelectResource: (id: string) => handleSelectResource(id),
    sendYouTubeCommand,
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleVideoControl = (event: Event) => {
      const detail = (event as CustomEvent<HeaVideoControlPayload>).detail;
      if (!detail || !detail.action) return;
      if (detail.action === 'pause') {
        setStudioAutoplayActive(false);
        sendYouTubeCommand('pauseVideo');
        setLivePlayerState(2);
        if (detail.reasonAr) setActionBannerAr(detail.reasonAr);
      } else if (detail.action === 'play') {
        setStudioAutoplayActive(true);
        sendYouTubeCommand('playVideo');
        setLivePlayerState(1);
      } else if (
        detail.action === 'seek' &&
        typeof detail.seconds === 'number' &&
        Number.isFinite(detail.seconds)
      ) {
        const targetSec = Math.max(0, Math.floor(detail.seconds));
        const guardCheck = evaluateVideoPlaybackGuard({
          currentTimeSec: targetSec,
          maxWatchedSec: maxLegitWatchedSecRef.current,
          playbackRate: 1,
          introBoundarySec: studioGuardBridgeRef.current.introBoundarySec,
          toleranceSec: 2,
        });
        if (
          guardCheck.skipBlocked &&
          !(detail.allowIntroSkip && guardCheck.inIntro)
        ) {
          const msg =
            guardCheck.messageAr ??
            'ممنوع تقديم الشرح الأساسي — مسموح فقط تخطي مقدمة الفيديو.';
          setGuardBannerAr(msg);
          emitNahoolVideoGuardAlert({
            kind: 'skip_blocked',
            safeTimeSec: guardCheck.safeSeekSec,
            introBoundarySec: studioGuardBridgeRef.current.introBoundarySec,
            messageAr: msg,
            speakEn: 'Skipping the lesson explanation is locked. Let us watch it together!',
          });
          return;
        }
        if (detail.allowIntroSkip || targetSec > maxLegitWatchedSecRef.current) {
          maxLegitWatchedSecRef.current = Math.max(maxLegitWatchedSecRef.current, targetSec);
        }
        sendYouTubeCommand('seekTo', [targetSec, true]);
        setLiveTimeSec(targetSec);
      } else if (
        detail.action === 'seek_delta' &&
        typeof detail.seconds === 'number' &&
        Number.isFinite(detail.seconds)
      ) {
        const baseSec = Math.max(0, liveTimeSec || 0);
        const targetSec = Math.max(0, Math.floor(baseSec + detail.seconds));
        if (detail.seconds > 0) {
          const introEnd = studioGuardBridgeRef.current.introBoundarySec;
          if (baseSec > introEnd || targetSec > Math.max(introEnd, maxLegitWatchedSecRef.current)) {
            const msg = `تخطي المقدمة فقط مسموح (أول ${introEnd} ثانية) — لا يمكن تقديم الشرح المتقدم قبل مشاهدته.`;
            setGuardBannerAr(msg);
            emitNahoolVideoGuardAlert({
              kind: 'skip_blocked',
              safeTimeSec: Math.floor(maxLegitWatchedSecRef.current),
              introBoundarySec: introEnd,
              messageAr: msg,
              speakEn: 'Only the intro can be skipped so you never lose main lesson points!',
            });
            return;
          }
          maxLegitWatchedSecRef.current = Math.max(maxLegitWatchedSecRef.current, targetSec);
        }
        sendYouTubeCommand('seekTo', [targetSec, true]);
        sendYouTubeCommand('playVideo');
        setLiveTimeSec(targetSec);
        setLivePlayerState(1);
        if (detail.reasonAr) setActionBannerAr(detail.reasonAr);
      } else if (
        detail.action === 'rate' &&
        typeof detail.rate === 'number' &&
        Number.isFinite(detail.rate)
      ) {
        const clampedRate = detail.rate > 1 ? 1 : detail.rate;
        setPlaybackRate(clampedRate);
        sendYouTubeCommand('setPlaybackRate', [clampedRate]);
        if (detail.rate > 1.02) {
          const msg =
            'حماية الاستيعاب مفعلة: الحد الأقصى للسرعة هو 1x حتى لا تضيع المعلومات ومخارج الحروف.';
          setGuardBannerAr(msg);
          emitNahoolVideoGuardAlert({
            kind: 'speed_blocked',
            blockedRate: detail.rate,
            messageAr: msg,
            speakEn: 'Speed above 1x is blocked so every word stays clear!',
          });
        }
      }
    };

    const handleCheckpointPassedFromNahool = (event: Event) => {
      const detail = (
        event as CustomEvent<{ lessonId?: string; checkpointId?: string }>
      ).detail;
      if (!detail?.checkpointId) return;
      const {
        linkedLessonForVideo: activeLesson,
        lessonCheckpoints: activeCheckpoints,
        passedStudioCheckpoints: currentPassed,
        onUpdateLessonGate: updateGate,
      } = checkpointBridgeRef.current;
      if (detail.lessonId && activeLesson && detail.lessonId !== activeLesson.id) {
        return;
      }
      const matchedCp = activeCheckpoints.find(
        (item) => item.id === detail.checkpointId,
      );
      if (!matchedCp) return;

      setStudioCheckpointAnswers((prev) => ({
        ...prev,
        [matchedCp.id]: matchedCp.correctIndex,
      }));
      const nextPassed = currentPassed.includes(matchedCp.id)
        ? currentPassed
        : [...currentPassed, matchedCp.id];
      if (nextPassed !== currentPassed) {
        setPassedStudioCheckpoints(nextPassed);
        if (activeLesson) {
          const reachedThreshold =
            activeCheckpoints.length > 0 &&
            nextPassed.length >=
              Math.max(1, Math.ceil(activeCheckpoints.length * 0.7));
          updateGate?.(activeLesson.id, {
            videoCheckpointsPassed: nextPassed,
            videoWatchedPct: reachedThreshold
              ? 100
              : Math.round(
                  (nextPassed.length / Math.max(1, activeCheckpoints.length)) *
                    100,
                ),
          });
        }
      }
    };

    window.addEventListener('hea:video-control', handleVideoControl);
    window.addEventListener(
      'hea:video-checkpoint-passed',
      handleCheckpointPassedFromNahool,
    );
    const handleStudioPlayVideo = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          resourceId?: string;
          videoQuery?: string;
          autoplay?: boolean;
        }>
      ).detail;
      if (!detail) return;
      const bridge = studioPlayBridgeRef.current;
      const cleanQuery = (detail.videoQuery ?? '').trim().toLowerCase();
      const targetRes =
        (detail.resourceId
          ? bridge.catalog.find((r) => r.id === detail.resourceId)
          : undefined) ??
        (cleanQuery
          ? bridge.catalog.find(
              (r) =>
                r.titleAr.toLowerCase().includes(cleanQuery) ||
                (r.titleEn ?? '').toLowerCase().includes(cleanQuery) ||
                (r.descriptionAr ?? '').toLowerCase().includes(cleanQuery),
            )
          : undefined) ??
        bridge.activeResource;
      setLibraryTab('videos');
      setStudioAutoplayActive(Boolean(detail.autoplay ?? true));
      if (targetRes) {
        bridge.handleSelectResource(targetRes.id);
      }
      setLivePlayerState(1);
      window.setTimeout(() => {
        bridge.sendYouTubeCommand('playVideo');
      }, 280);
    };

    const handleTheaterToggleEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      toggleStudioFullscreenRef.current(Boolean(detail?.open ?? true));
    };

    window.addEventListener('hea:studio-play-video', handleStudioPlayVideo);
    window.addEventListener('hea:video-theater', handleTheaterToggleEvent);
    return () => {
      window.removeEventListener('hea:video-control', handleVideoControl);
      window.removeEventListener(
        'hea:video-checkpoint-passed',
        handleCheckpointPassedFromNahool,
      );
      window.removeEventListener('hea:studio-play-video', handleStudioPlayVideo);
      window.removeEventListener('hea:video-theater', handleTheaterToggleEvent);
    };
  }, []);

  const sortedDailyChallenges = useMemo<DailyMicroChallenge[]>(() => {
    const goal = settings.learningGoal;
    return [...DAILY_MICRO_CHALLENGES].sort((a, b) => {
      const aMatch = a.learningGoals.includes(goal) ? 1 : 0;
      const bMatch = b.learningGoals.includes(goal) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return a.xpReward - b.xpReward;
    });
  }, [settings.learningGoal]);

  const challengeModeCounts = useMemo(() => {
    const counts: Record<'all' | ChallengeResponseType, number> = {
      all: sortedDailyChallenges.length,
      written: 0,
      oral: 0,
      bilingual_bridge: 0,
      mcq: 0,
    };
    for (const ch of sortedDailyChallenges) {
      counts[resolveChallengeType(ch)] += 1;
    }
    return counts;
  }, [sortedDailyChallenges]);

  const filteredDailyChallenges = useMemo<DailyMicroChallenge[]>(() => {
    if (challengeModeFilter === 'all') return sortedDailyChallenges;
    return sortedDailyChallenges.filter(
      (ch) => resolveChallengeType(ch) === challengeModeFilter,
    );
  }, [sortedDailyChallenges, challengeModeFilter]);

  useEffect(() => {
    setChallengeStepIdx(0);
  }, [settings.learningGoal, challengeModeFilter]);

  const safeChallengeIdx =
    filteredDailyChallenges.length > 0
      ? Math.min(challengeStepIdx, filteredDailyChallenges.length - 1)
      : 0;
  const activeChallenge = filteredDailyChallenges[safeChallengeIdx];
  const activeChallengeChecked = activeChallenge
    ? Boolean(challengeSubmitted[activeChallenge.id])
    : false;

  const stopStudioChallengeMic = () => {
    try {
      challengeRecognitionRef.current?.stop();
    } catch {
      // ignore stop timing errors
    }
    challengeRecognitionRef.current = null;
    setChallengeListeningId(null);
  };

  useEffect(() => {
    stopStudioChallengeMic();
  }, [activeChallenge?.id, libraryTab]);

  useEffect(() => {
    return () => {
      try {
        challengeRecognitionRef.current?.stop();
      } catch {
        // ignore cleanup errors
      }
      challengeRecognitionRef.current = null;
    };
  }, []);

  const handleToggleOralStudioChallenge = (
    ch: DailyMicroChallenge,
    targetSpeech: string,
  ) => {
    if (challengeListeningId === ch.id) {
      stopStudioChallengeMic();
      return;
    }
    stopStudioChallengeMic();
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setChallengeSpeechNoticeAr((prev) => ({
        ...prev,
        [ch.id]:
          'التعرّف الصوتي غير متاح في هذا المتصفح — استمع للنطق ببطء ثم اضغط «نطقتها بوضوح (تأكيد)».',
      }));
      return;
    }
    try {
      const rec = new Ctor();
      rec.lang = 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      challengeRecognitionRef.current = rec;
      setChallengeListeningId(ch.id);
      setChallengeSpeechNoticeAr((prev) => ({
        ...prev,
        [ch.id]: 'جاري الاستماع باللغة الإنجليزية... تحدث بهدوء ووضوح.',
      }));

      let latestTranscript = '';
      rec.onresult = (ev) => {
        const parts: string[] = [];
        for (let i = 0; i < ev.results.length; i += 1) {
          const item = ev.results[i]?.[0]?.transcript;
          if (item) parts.push(item);
        }
        const spoken = parts.join(' ').trim();
        if (!spoken) return;
        latestTranscript = spoken;
        setChallengeOralTranscripts((prev) => ({ ...prev, [ch.id]: spoken }));
        const evalRes = evaluateSpokenTranscript(targetSpeech, spoken);
        const passed = evalRes.accuracyPct >= 60;
        setChallengeOralResults((prev) => ({
          ...prev,
          [ch.id]: {
            accuracyPct: evalRes.accuracyPct,
            passed,
            feedbackAr: evalRes.feedbackAr,
          },
        }));
        if (passed) {
          setChallengeSubmitted((prev) => ({ ...prev, [ch.id]: true }));
        }
      };

      rec.onerror = (ev) => {
        setChallengeListeningId((prev) => (prev === ch.id ? null : prev));
        challengeRecognitionRef.current = null;
        const msg =
          ev.error === 'not-allowed'
            ? 'المايكروفون غير مسموح في المتصفح — يمكنك استخدام زر «نطقتها بوضوح (تأكيد)».'
            : 'تعذر التقاط الصوت من المايكروفون — جرّب مرة أخرى أو اضغط «نطقتها بوضوح (تأكيد)».';
        setChallengeSpeechNoticeAr((prev) => ({ ...prev, [ch.id]: msg }));
      };

      rec.onend = () => {
        setChallengeListeningId((prev) => (prev === ch.id ? null : prev));
        challengeRecognitionRef.current = null;
        if (latestTranscript) {
          const evalRes = evaluateSpokenTranscript(targetSpeech, latestTranscript);
          const passed = evalRes.accuracyPct >= 60;
          playFeedbackTone(
            passed ? 'success' : 'error',
            settings.audio?.soundEffects,
          );
          if (passed && onCompleteChallenge) {
            onCompleteChallenge(ch.id, evalRes.accuracyPct, ch.xpReward, ch.titleAr);
          }
          setChallengeSpeechNoticeAr((prev) => ({
            ...prev,
            [ch.id]: evalRes.feedbackAr,
          }));
        }
      };

      rec.start();
    } catch {
      setChallengeListeningId(null);
      challengeRecognitionRef.current = null;
      setChallengeSpeechNoticeAr((prev) => ({
        ...prev,
        [ch.id]:
          'تعذر تشغيل المايكروفون الآن — يمكنك الاستماع ثم تأكيد النطق يدوياً.',
      }));
    }
  };

  useEffect(() => {
    if (libraryTab !== 'challenges' || filteredDailyChallenges.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.repeat) return;
      if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"], .driver-popover')) return;
      const target = e.target;
      if (target instanceof HTMLElement) {
        if (target.isContentEditable) return;
        if (target.closest('input, textarea, select, a, summary, [role="tab"], [role="link"]')) {
          return;
        }
        const btn = target.closest('button');
        if (btn) {
          const isAnsweredChallengeOpt =
            btn.dataset.challengeOption === 'true' && activeChallengeChecked;
          if (!isAnsweredChallengeOpt) return;
        }
      }
      if (safeChallengeIdx < filteredDailyChallenges.length - 1) {
        e.preventDefault();
        setChallengeStepIdx((prev) => Math.min(filteredDailyChallenges.length - 1, prev + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [libraryTab, safeChallengeIdx, filteredDailyChallenges.length, activeChallengeChecked]);

  const [customStartMin, setCustomStartMin] = useState<string>('0');
  const [customEndMin, setCustomEndMin] = useState<string>('45');

  useEffect(() => {
    if (!activeResource || activeResource.kind !== 'video') return;
    const startSec = effectiveTimeRange?.startSec ?? 0;
    const defaultEnd =
      effectiveTimeRange?.endSec ??
      activeResource.durationSec ??
      Math.max(startSec + (activeResource.estMinutes || 30) * 60, 1800);
    setCustomStartMin(String(Math.floor(startSec / 60)));
    setCustomEndMin(String(Math.max(Math.floor(startSec / 60) + 1, Math.ceil(defaultEnd / 60))));
  }, [activeResource?.id, effectiveTimeRange?.startSec, effectiveTimeRange?.endSec]);

  // Range inputs local string state for smooth typing & arrow stepping
  const [rangeStartText, setRangeStartText] = useState<string>('1');
  const [rangeEndText, setRangeEndText] = useState<string>('5');

  useEffect(() => {
    if (!activeResource || activeResource.kind !== 'playlist') return;
    const total = activeResource.episodes?.length ?? 1;
    const s = Math.max(1, Math.min(total, effectivePlaylistRange?.startEpisode ?? 1));
    const e = Math.max(s, Math.min(total, effectivePlaylistRange?.endEpisode ?? total));
    setRangeStartText(String(s));
    setRangeEndText(String(e));
  }, [
    activeResource?.id,
    effectivePlaylistRange?.startEpisode,
    effectivePlaylistRange?.endEpisode,
    activeResource?.episodes?.length,
  ]);

  const filteredCatalog = useMemo(() => {
    const matched = catalog.filter((res) => {
      if (trackFilter === 'my_plan') {
        if (!myPlanResourceSet.has(res.id)) return false;
      } else if (trackFilter === 'recommended') {
        if (res.track === 'optional' || res.isCustom || res.track === 'custom') return false;
      } else if (trackFilter === 'optional') {
        if (res.track !== 'optional') return false;
      } else if (trackFilter === 'custom') {
        if (!res.isCustom && res.track !== 'custom') return false;
      }

      if (cefrVideoFilter !== 'all' && resolveVideoCefrLevel(res) !== cefrVideoFilter) {
        return false;
      }

      if (nativeConversationOnly && !res.nativeConversationTier) {
        return false;
      }

      return true;
    });

    if (!sortByPlan && trackFilter !== 'my_plan') {
      return matched;
    }

    return [...matched].sort((a, b) => {
      const aiA = aiRankedVideoById.get(a.id);
      const aiB = aiRankedVideoById.get(b.id);
      if (aiA && aiB && aiA.rank !== aiB.rank) return aiA.rank - aiB.rank;
      const scoreA = aiA?.score ?? planFitById.get(a.id)?.score ?? 0;
      const scoreB = aiB?.score ?? planFitById.get(b.id)?.score ?? 0;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return a.id.localeCompare(b.id);
    });
  }, [
    catalog,
    trackFilter,
    myPlanResourceSet,
    cefrVideoFilter,
    nativeConversationOnly,
    sortByPlan,
    aiRankedVideoById,
    planFitById,
  ]);

  const linkedQuiz = useMemo(() => {
    if (!activeResource) return undefined;
    if (activeResource.linkedQuizId) {
      const found = QUIZZES.find((q) => q.id === activeResource.linkedQuizId);
      if (found) return found;
    }
    return getQuizzesForResource(activeResource.id)[0];
  }, [activeResource]);

  if (!activeResource) {
    return (
      <div className="studio-card p-6 text-center" role="status">
        <p className="text-ink-muted">لا توجد موارد فيديو متاحة حالياً.</p>
      </div>
    );
  }

  const jsApiOrigin = typeof window !== 'undefined' ? window.location.origin : undefined;

  // Build iframe & fallback watch URLs (with enablejsapi=1 for real-time playback monitoring)
  const embedUrl = activeBundleVideo
    ? buildYouTubeEmbedAtTimeUrl(
        activeBundleVideo.item.videoId,
        activeBundleVideo.seekSec ?? activeBundleVideo.item.startSec,
        activeBundleVideo.item.endSec,
        studioAutoplayActive,
      )
    : activeResource.kind === 'playlist'
      ? buildYouTubeEmbedUrl(activeResource, {
          episode: currentEpisode,
          enableJsApi: true,
          origin: jsApiOrigin,
          autoplay: studioAutoplayActive,
        })
      : buildYouTubeEmbedUrl(activeResource, {
          startSec: effectiveTimeRange?.startSec,
          endSec: effectiveTimeRange?.endSec,
          enableJsApi: true,
          origin: jsApiOrigin,
          autoplay: studioAutoplayActive,
        });

  const watchUrl = activeBundleVideo
    ? activeBundleVideo.item.youtubeUrl
    : activeResource.kind === 'playlist'
      ? buildYouTubeWatchUrl(activeResource, { episode: currentEpisode })
      : buildYouTubeWatchUrl(activeResource, {
          startSec: effectiveTimeRange?.startSec,
        });

  const handleJumpToLessonCheckpoint = (cp: VideoCheckpointItem) => {
    if (lessonVideoBundle.length === 0) return;
    const idx = resolveCheckpointVideoIndex({ videoBundle: lessonVideoBundle }, cp);
    const targetItem = lessonVideoBundle[idx] ?? lessonVideoBundle[0];
    if (!targetItem) return;
    setActiveBundleVideo({ item: targetItem, seekSec: cp.timeSec });
    setActionBannerAr(`تم القفز في الفيديو إلى الدقيقة ${Math.floor(cp.timeSec / 60)}:${String(cp.timeSec % 60).padStart(2, '0')}.`);
  };

  const handleAnswerStudioCheckpoint = (cp: VideoCheckpointItem, optIdx: number) => {
    setStudioCheckpointAnswers((prev) => ({ ...prev, [cp.id]: optIdx }));
    const isCorrect = optIdx === cp.correctIndex;
    playFeedbackTone(isCorrect ? 'success' : 'error', state?.settings.audio?.soundEffects);
    if (studioCheckpointAdvanceTimerRef.current !== null) {
      window.clearTimeout(studioCheckpointAdvanceTimerRef.current);
      studioCheckpointAdvanceTimerRef.current = null;
    }
    if (isCorrect) {
      if (linkedLessonForVideo) {
        const nextPassed = passedStudioCheckpoints.includes(cp.id)
          ? passedStudioCheckpoints
          : [...passedStudioCheckpoints, cp.id];
        setPassedStudioCheckpoints(nextPassed);
        const reachedThreshold =
          lessonCheckpoints.length > 0 &&
          nextPassed.length >= Math.max(1, Math.ceil(lessonCheckpoints.length * 0.7));
        onUpdateLessonGate?.(linkedLessonForVideo.id, {
          videoCheckpointsPassed: nextPassed,
          videoWatchedPct: reachedThreshold
            ? 100
            : Math.round((nextPassed.length / Math.max(1, lessonCheckpoints.length)) * 100),
        });
      }
      const currentIdx = lessonCheckpoints.findIndex((item) => item.id === cp.id);
      if (currentIdx >= 0 && currentIdx < lessonCheckpoints.length - 1) {
        studioCheckpointAdvanceTimerRef.current = window.setTimeout(() => {
          setStudioCheckpointIdx((prev) =>
            Math.min(lessonCheckpoints.length - 1, Math.max(prev + 1, currentIdx + 1)),
          );
          studioCheckpointAdvanceTimerRef.current = null;
        }, 850);
      }
    }
  };

  const watchedEpSet = new Set(watchedEpisodes[activeResource.id] ?? []);
  const watchedSegSet = new Set(watchedSegments[activeResource.id] ?? []);

  const playlistSliceWatchedCount = activeEpisodes.filter((ep) =>
    watchedEpSet.has(ep.index),
  ).length;
  const playlistSliceProgressPct =
    activeEpisodes.length > 0
      ? Math.round((playlistSliceWatchedCount / activeEpisodes.length) * 100)
      : 0;

  const segmentsList: VideoSegment[] = activeResource.segments ?? [];
  const segmentsWatchedCount = segmentsList.filter((s) => watchedSegSet.has(s.id)).length;
  const segmentsProgressPct =
    segmentsList.length > 0
      ? Math.round((segmentsWatchedCount / segmentsList.length) * 100)
      : 0;

  const isCuratedMode = Boolean(
    effectivePlaylistRange?.selectedEpisodes &&
      effectivePlaylistRange.selectedEpisodes.length > 0,
  );

  const handleSelectResource = (
    id: string,
    opts?: { episodeIndex?: number; segmentId?: string; skipScroll?: boolean },
  ) => {
    userPickedResourceRef.current = true;
    setPreviewResource(null);
    setInternalResourceId(id);
    setActionBannerAr(null);
    if (opts?.episodeIndex !== undefined || opts?.segmentId) {
      setPendingTargetJump({
        resourceId: id,
        episodeIndex: opts.episodeIndex,
        segmentId: opts.segmentId,
      });
    }
    onSelectResource?.(id);

    if (opts?.skipScroll || typeof window === 'undefined') {
      return;
    }

    (
      window as unknown as { __heaSuppressMediaTourUntil?: number }
    ).__heaSuppressMediaTourUntil = Date.now() + 2500;

    if (libraryTab !== 'videos') {
      setLibraryTab('videos');
    }
    selectedPlayResourceRef.current = { id, at: Date.now() };
    setLivePlayerState(1);

    const targetRes = catalog.find((r) => r.id === id) ?? getResourceById(id, catalog);
    const targetEp =
      targetRes?.kind === 'playlist'
        ? targetRes.episodes?.find((ep) => ep.index === opts?.episodeIndex) ??
          getSelectedEpisodes(
            targetRes,
            settings.playlistLimits[targetRes.id] ?? targetRes.defaultRange,
          )[0] ??
          targetRes.episodes?.[0]
        : undefined;

    if (playerScrollRafRef.current !== null) {
      window.cancelAnimationFrame(playerScrollRafRef.current);
      playerScrollRafRef.current = null;
    }
    if (playerScrollTimerRef.current !== null) {
      window.clearTimeout(playerScrollTimerRef.current);
      playerScrollTimerRef.current = null;
    }

    // Smoothly scroll player into center view and emit telemetry so Nahool flies straight to it
    playerScrollRafRef.current = window.requestAnimationFrame(() => {
      playerScrollRafRef.current = null;
      playerScrollTimerRef.current = window.setTimeout(() => {
        playerScrollTimerRef.current = null;
        const playerEl = document.querySelector<HTMLElement>(
          '[data-tour="studio-video-player"]',
        );
        if (playerEl) {
          playerEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        if (targetRes) {
          const detail = buildStudioTelemetryPayload({
            resource: targetRes,
            episode: targetEp,
            isPlaying: true,
            currentTimeSec: targetRes.id === activeResource?.id ? liveTimeSec : 0,
          });
          if (detail) {
            window.dispatchEvent(
              new CustomEvent<HeaVideoTelemetryPayload>('hea:video-telemetry', {
                detail,
              }),
            );
          }
        }
        sendYouTubeCommand('playVideo');
      }, 80);
    });
  };

  const handleRunAiSourceRanking = async (customNoteOverride?: string) => {
    if (rankingBusy) return;
    const noteText =
      typeof customNoteOverride === 'string' ? customNoteOverride : focusNoteValue;
    let nextRec: AiSourceAndLessonRecommendation;
    if (onRankSourcesWithAi) {
      nextRec = await onRankSourcesWithAi(noteText);
    } else {
      setLocalRankingBusy(true);
      try {
        nextRec = await rankSourcesAndPickNextLessonWithAi({
          state: effectiveStateForAi,
          userFocusNoteAr: noteText.trim() || undefined,
          resources: catalog,
          externalChannels: CURATED_EXTERNAL_CHANNELS,
        });
        setLocalAiRec(nextRec);
      } finally {
        setLocalRankingBusy(false);
      }
    }
    setSortByPlan(true);
    playFeedbackTone('success', settings.audio?.soundEffects);
    if (nextRec.topVideoResourceId) {
      handleSelectResource(nextRec.topVideoResourceId, {
        episodeIndex: nextRec.topVideoEpisodeIndex,
        segmentId: nextRec.topVideoSegmentId,
        skipScroll: true,
      });
      const topVid = catalog.find((r) => r.id === nextRec.topVideoResourceId);
      setActionBannerAr(
        `رتّب المعلم الذكي المصادر حسب خطتك واختار «${topVid?.titleAr ?? nextRec.topVideoResourceId}» والدرس #${nextRec.nextLesson.orderIndex}.`,
      );
    }
  };

  const handleApplyPlaylistRange = (nextStart: number, nextEnd: number) => {
    if (!activeResource || activeResource.kind !== 'playlist') return;
    const total = activeResource.episodes?.length ?? 1;
    const clampedStart = Math.max(1, Math.min(total, nextStart));
    const clampedEnd = Math.max(clampedStart, Math.min(total, nextEnd));
    setRangeStartText(String(clampedStart));
    setRangeEndText(String(clampedEnd));

    if (previewResource) {
      setPreviewResource({
        ...previewResource,
        defaultRange: { startEpisode: clampedStart, endEpisode: clampedEnd },
      });
    } else {
      onUpdatePlaylistLimit(activeResource.id, {
        startEpisode: clampedStart,
        endEpisode: clampedEnd,
      });
    }
    setActionBannerAr(
      `تم ضبط نطاق المشاهدة من الحلقة ${clampedStart} إلى الحلقة ${clampedEnd} (${clampedEnd - clampedStart + 1} حلقات).`,
    );
  };

  const handleRestoreCuratedEpisodes = () => {
    if (!activeResource?.recommendedEpisodes?.length) return;
    const recs = [...activeResource.recommendedEpisodes].sort((a, b) => a - b);
    onUpdatePlaylistLimit(activeResource.id, {
      startEpisode: recs[0],
      endEpisode: recs[recs.length - 1],
      selectedEpisodes: recs,
    });
    setActionBannerAr(`تم تفعيل الحلقات المنتقاة الموصى بها (${recs.length} حلقات مركّزة).`);
  };

  const handleToggleCuratedEpisode = (epIndex: number) => {
    if (!activeResource || activeResource.kind !== 'playlist') return;
    const currentList = effectivePlaylistRange?.selectedEpisodes ?? [];
    const exists = currentList.includes(epIndex);
    const updated = exists
      ? currentList.filter((i) => i !== epIndex)
      : [...currentList, epIndex].sort((a, b) => a - b);

    if (updated.length === 0) return;
    onUpdatePlaylistLimit(activeResource.id, {
      startEpisode: updated[0],
      endEpisode: updated[updated.length - 1],
      selectedEpisodes: updated,
    });
  };

  const handleSelectSegment = (seg: VideoSegment) => {
    if (!activeResource) return;
    const nextRange: VideoTimeRange = {
      startSec: seg.startSec,
      endSec: seg.endSec,
      segmentId: seg.id,
      titleAr: seg.titleAr,
    };
    setTaskScopedTimeRange(nextRange);
    if (previewResource) {
      setPreviewResource({ ...previewResource, startSec: seg.startSec, endSec: seg.endSec });
    } else {
      onUpdateVideoTimeLimit(activeResource.id, nextRange);
    }
    setActionBannerAr(`تم الانتقال إلى: ${seg.titleAr}`);
  };

  const handleApplyCustomTimeRange = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeResource || activeResource.kind !== 'video') return;
    const parsedStart = Math.max(0, Math.floor(Number(customStartMin) || 0));
    const parsedEnd = Math.max(parsedStart + 1, Math.floor(Number(customEndMin) || parsedStart + 30));
    const maxSec = activeResource.durationSec;
    const startSec = maxSec ? Math.min(parsedStart * 60, Math.max(0, maxSec - 60)) : parsedStart * 60;
    const endSec = maxSec ? Math.min(parsedEnd * 60, maxSec) : parsedEnd * 60;

    const nextRange: VideoTimeRange = {
      startSec,
      endSec,
      titleAr: `مقطع مخصص (${Math.floor(startSec / 60)}–${Math.ceil(endSec / 60)} دقيقة)`,
    };

    setTaskScopedTimeRange(nextRange);
    if (previewResource) {
      setPreviewResource({ ...previewResource, startSec, endSec });
    } else {
      onUpdateVideoTimeLimit(activeResource.id, nextRange);
    }
    setActionBannerAr(
      `تم ضبط الفيديو من الدقيقة ${Math.floor(startSec / 60)} إلى الدقيقة ${Math.ceil(endSec / 60)}.`,
    );
  };

  const handleQuickChunkMinutes = (minutes: number) => {
    const startM = Math.max(0, Math.floor(Number(customStartMin) || 0));
    const endM = startM + minutes;
    setCustomEndMin(String(endM));
    if (!activeResource || activeResource.kind !== 'video') return;
    const startSec = startM * 60;
    const endSec = activeResource.durationSec
      ? Math.min(endM * 60, activeResource.durationSec)
      : endM * 60;

    const nextRange: VideoTimeRange = {
      startSec,
      endSec,
      titleAr: `مقطع ${minutes} دقيقة (من الدقيقة ${startM})`,
    };
    setTaskScopedTimeRange(nextRange);
    if (previewResource) {
      setPreviewResource({ ...previewResource, startSec, endSec });
    } else {
      onUpdateVideoTimeLimit(activeResource.id, nextRange);
    }
    setActionBannerAr(`تم ضبط مقطع ${minutes} دقيقة بدءاً من الدقيقة ${startM}.`);
  };

  const handleResetVideoRange = () => {
    if (!activeResource || activeResource.kind !== 'video') return;
    const startSec = activeResource.startSec ?? 0;
    const endSec = activeResource.endSec ?? activeResource.durationSec ?? startSec + 2700;
    const nextRange: VideoTimeRange = {
      startSec,
      endSec,
      segmentId: activeResource.segments?.[0]?.id,
      titleAr: activeResource.segments?.[0]?.titleAr,
    };
    setTaskScopedTimeRange(nextRange);
    onUpdateVideoTimeLimit(activeResource.id, nextRange);
    setActionBannerAr('تمت إعادة النطاق الزمني إلى الإعداد الافتراضي.');
  };

  const handleMarkWatchedAndComplete = () => {
    if (activeResource.kind === 'playlist' && currentEpisode) {
      onToggleEpisodeWatched(activeResource.id, currentEpisode.index, true);
    } else if (activeResource.kind === 'video' && effectiveTimeRange?.segmentId) {
      onToggleSegmentWatched(activeResource.id, effectiveTimeRange.segmentId, true);
    }
    const estDurSec = Math.max(
      60,
      Math.round(liveDurationSec || (activeResource.estMinutes || 10) * 60),
    );
    onVideoWatchProgress?.({
      resourceId: activeResource.id,
      videoId: activeBundleVideo?.item.videoId ?? currentEpisode?.videoId ?? activeResource.videoId,
      titleAr: currentEpisode?.titleAr ?? activeResource.titleAr,
      episodeIndex: currentEpisode?.index,
      segmentId: effectiveTimeRange?.segmentId,
      lastPositionSec: estDurSec,
      durationSec: estDurSec,
      deltaWatchedSeconds: liveTimeSec > 10 ? 0 : Math.min(300, Math.round(estDurSec * 0.25)),
      playbackRate,
      ended: true,
    });
    if (matchedTask && onCompleteTask) {
      onCompleteTask(matchedTask.id);
      setActionBannerAr('تم تسجيل إنهاء المشاهدة وإكمال الجلسة بنجاح! يمكنك الآن اختبار نفسك.');
    } else {
      setActionBannerAr('تم تسجيل تقدمك في المشاهدة بنسبة 100%! جرّب الاختبار التفاعلي أو التحدي لتثبيت المعلومات.');
    }
  };

  const handleDelayAction = () => {
    if (matchedTask && onDelayTask) {
      onDelayTask(matchedTask.id, 'تأجيل سريع من استوديو المشاهدة');
      setActionBannerAr('تم تسجيل التأخير وإعادة جدولة الجلسات تلقائياً بما يناسب وقتك.');
    } else {
      setActionBannerAr(
        'هذا المورد غير مرتبط بجلسة مجدولة حالياً — يمكنك تفعيله في الخطة أو تأجيل أي جلسة من الجدول اليومي.',
      );
    }
  };

  const buildCustomResourceFromInput = (): VideoResource | null => {
    const parsed = parseYouTubeUrl(pasteUrl);
    if (!parsed) {
      setPasteErrorAr(
        'الرابط غير صالح. الصق رابط فيديو YouTube (مثل watch?v=...) أو رابط قائمة تشغيل (playlist?list=...).',
      );
      return null;
    }
    setPasteErrorAr(null);
    const titleFallback =
      parsed.kind === 'playlist'
        ? `قائمة يوتيوب مخصصة (${parsed.playlistId?.slice(0, 10) ?? ''})`
        : `فيديو يوتيوب مخصص (${parsed.videoId ?? ''})`;

    return {
      id: `custom-${parsed.videoId ?? parsed.playlistId ?? Date.now()}`,
      kind: parsed.kind,
      track: 'custom',
      isCustom: true,
      titleAr: pasteTitleAr.trim() || titleFallback,
      channel: 'مصدر مضاف يدوياً',
      category: 'custom',
      descriptionAr: 'مورد يوتيوب مضاف للمعاينة والتعلم المباشر داخل الاستوديو.',
      youtubeUrl: parsed.canonicalUrl,
      videoId: parsed.videoId,
      playlistId: parsed.playlistId,
      startSec: parsed.startSec,
      estMinutes: 30,
      priority: 'normal',
    };
  };

  const handlePreviewUrl = () => {
    const built = buildCustomResourceFromInput();
    if (!built) return;
    setPreviewResource({ ...built, id: `preview-${Date.now()}` });
    setActionBannerAr('تم تحميل الرابط للمعاينة الفورية داخل المشغل.');
  };

  const handleSaveCustomUrl = () => {
    const built = buildCustomResourceFromInput();
    if (!built) return;
    if (onAddCustomResource) {
      onAddCustomResource(built);
      setPreviewResource(null);
      setInternalResourceId(built.id);
      onSelectResource?.(built.id);
      setPasteUrl('');
      setPasteTitleAr('');
      setActionBannerAr('تمت إضافة المورد إلى مكتبتك الخاصة والجدول!');
    } else {
      setPreviewResource(built);
      setActionBannerAr('تم تحميل المورد للمعاينة داخل الاستوديو.');
    }
  };

  const displayedPlaylistEpisodes = showAllPlaylistEpisodes
    ? activeResource.episodes ?? []
    : activeEpisodes;

  const isRecommended = activeResource.track !== 'optional' && !activeResource.isCustom;
  const comprehensionQs = useMemo(
    () => buildComprehensionQuestionsForResource(activeResource, linkedLessonForVideo),
    [activeResource, linkedLessonForVideo],
  );
  const savedVideoCheck = postVideoChecks[activeResource.id];
  const readBooksSet = new Set(readBookIds);
  const visibleBooks = useMemo(
    () =>
      filterFreeBooksLibrary({
        cefrLevel: bookCefrFilter,
        learningGoal: bookPlanOnly ? settings.learningGoal : 'all',
      }),
    [bookCefrFilter, bookPlanOnly, settings.learningGoal],
  );
  const goalMeta =
    LEARNING_GOAL_METADATA[settings.learningGoal] ?? LEARNING_GOAL_METADATA.daily_fluency;
  const levelMeta =
    ENGLISH_LEVEL_METADATA[settings.currentLevel] ?? ENGLISH_LEVEL_METADATA['A1-A2'];
  const paceMeta =
    PACE_PRESETS[settings.pacePreset ?? 'balanced'] ?? PACE_PRESETS.balanced;
  const aiPickedLessonObj = getLessonById(effectiveAiRec.nextLesson.lessonId);
  const aiTopVideoObj = catalog.find((r) => r.id === effectiveAiRec.topVideoResourceId);
  const aiTopVideoRank = aiRankedVideoById.get(effectiveAiRec.topVideoResourceId);
  const myPlanCatalogCount = catalog.filter((r) => myPlanResourceSet.has(r.id)).length;

  return (
    <section
      aria-label="مكتبة الكتب المجانية واستوديو الفيديو واختبار الفهم"
      className="space-y-5"
    >
      {/* Top Bar: Clean Library Switch (Videos & Comprehension vs Free Books Library) */}
      <div className="studio-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-tint text-primary">
              {libraryTab === 'books' ? (
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              ) : libraryTab === 'challenges' ? (
                <Award className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Film className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-ink">
                مكتبة الكتب المجانية واستوديو الفيديو والتحديات (<bdi dir="ltr">Open Library, Video & Challenges</bdi>)
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                شاهد الفيديوهات مع مراقبة نسبة المشاهدة الفورية، تدرّب بالتحديات التفاعلية، واقرأ الكتب المجانية ليطوّر المعلم الذكي خطتك
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div data-tour="studio-library-tabs" className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLibraryTab('videos')}
                className={`studio-btn min-h-[44px] sm:min-h-[40px] text-xs sm:text-sm py-1.5 px-3.5 ${
                  libraryTab === 'videos' ? 'studio-btn-primary' : ''
                }`}
              >
                <Film className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>استوديو الفيديو + اختبار الفهم</span>
              </button>
              <button
                type="button"
                onClick={() => setLibraryTab('challenges')}
                className={`studio-btn min-h-[44px] sm:min-h-[40px] text-xs sm:text-sm py-1.5 px-3.5 ${
                  libraryTab === 'challenges' ? 'studio-btn-primary' : ''
                }`}
              >
                <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>التحديات التفاعلية ({DAILY_MICRO_CHALLENGES.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setLibraryTab('books')}
                className={`studio-btn min-h-[44px] sm:min-h-[40px] text-xs sm:text-sm py-1.5 px-3.5 ${
                  libraryTab === 'books' ? 'studio-btn-primary' : ''
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>الكتب والملفات المجانية ({FREE_ENGLISH_BOOKS_LIBRARY.length})</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                if (libraryTab === 'challenges') {
                  startChallengesGuidedTour();
                } else if (libraryTab === 'books') {
                  startBooksGuidedTour();
                } else {
                  startMediaStudioGuidedTour();
                }
              }}
              className="studio-btn min-h-[44px] sm:min-h-[40px] py-1.5 px-3.5 text-xs sm:text-sm bg-surface border-primary-border text-primary hover:bg-primary-tint/40"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {libraryTab === 'challenges'
                  ? 'جولة التحديات'
                  : libraryTab === 'books'
                    ? 'جولة الكتب'
                    : 'جولة الفيديوهات والكتب'}
              </span>
            </button>
            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="studio-btn studio-btn-ghost min-h-[44px] sm:min-h-[40px] text-sm"
              >
                العودة إلى الجدول
              </button>
            ) : null}
          </div>
        </div>

        {libraryTab === 'books' ? (
          <div data-tour="studio-books" className="space-y-4 pt-2 border-t border-border-hairline">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `كل المستويات (${FREE_ENGLISH_BOOKS_LIBRARY.length})` },
                    { id: 'A0', label: 'A0 · الصفر' },
                    { id: 'A1', label: 'A1 · مبتدئ' },
                    { id: 'A2', label: 'A2 · تواصل' },
                    { id: 'B1', label: 'B1 · متوسط' },
                    { id: 'A0-B1', label: 'شامل A0–B1' },
                  ] as const
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setBookCefrFilter(lvl.id)}
                    className={`studio-btn min-h-[44px] sm:min-h-[40px] text-xs py-1.5 px-3 ${
                      bookCefrFilter === lvl.id ? 'is-selected' : ''
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  aria-pressed={bookPlanOnly}
                  onClick={() => setBookPlanOnly((prev) => !prev)}
                  className={`studio-btn min-h-[44px] sm:min-h-[40px] text-xs py-1.5 px-3 ${
                    bookPlanOnly ? 'is-selected' : ''
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{bookPlanOnly ? `مصادر خطتي (${goalMeta.shortAr})` : `فلتر خطتي (${goalMeta.shortAr})`}</span>
                </button>
                <span className="studio-badge bg-success-tint text-success border-success-border text-xs tabular-nums">
                  مقروء: {readBooksSet.size} / {FREE_ENGLISH_BOOKS_LIBRARY.length}
                </span>
              </div>
            </div>

            <div data-tour="studio-books-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {visibleBooks.map((book) => {
                const isRead = readBooksSet.has(book.id);
                return (
                  <article
                    key={book.id}
                    className={`studio-card p-4 flex flex-col justify-between gap-3 ${
                      isRead ? 'border-success-border bg-success-tint/15' : 'bg-surface-muted/35'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px]">
                          <bdi dir="ltr">{book.cefrLevel}</bdi> ·{' '}
                          {book.isDownloadablePdf ? 'PDF مجاني' : 'كتاب ويب مجاني'}
                        </span>
                        <span className="text-ink-muted font-bold tabular-nums">
                          ~{book.estMinutes} د
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-ink leading-snug">
                        {book.titleAr}
                      </h3>
                      <p className="text-xs text-ink-muted leading-relaxed">
                        {book.descriptionAr}
                      </p>
                      <p className="text-xs font-semibold text-primary">
                         {book.chaptersHintAr}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border-hairline">
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="studio-btn studio-btn-primary min-h-[44px] py-1.5 px-3 text-xs flex-1"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{book.isDownloadablePdf ? 'فتح / تحميل PDF' : 'قراءة الكتاب'}</span>
                      </a>
                      {onToggleBookRead ? (
                        <button
                          type="button"
                          onClick={() => onToggleBookRead(book.id)}
                          className={`studio-btn min-h-[44px] py-1.5 px-3 text-xs ${
                            isRead ? 'is-selected' : ''
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{isRead ?'مقروء':'تمت القراءة'}</span>
                        </button>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ) : libraryTab === 'challenges' ? (
          <div data-tour="studio-challenges" className="space-y-5 pt-3 border-t border-border-hairline">
            <div className="rounded-xl border border-primary-border/60 bg-primary-tint/20 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-extrabold text-ink flex items-center gap-2">
                  <Flame className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>التحديات التفاعلية المدمجة داخل الأكاديمية (100% هنا بالموقع)</span>
                </p>
                <p className="text-xs sm:text-sm text-ink-muted">
                  تحدٍ واحد مركّز في كل مرة (كتابي، شفوي، ودمج تدريجي عربي-إنجليزي) حسب خطتك ({goalMeta.shortAr} · <bdi dir="ltr">{settings.currentLevel}</bdi>) لتكسب نقاط <bdi dir="ltr">XP</bdi> داخل المنصة فقط.
                </p>
              </div>
              <span className="studio-badge bg-success-tint text-success border-success-border text-xs tabular-nums">
                منجز: {(state?.studyTelemetry?.completedChallengeIds ?? []).length} / {DAILY_MICRO_CHALLENGES.length}
              </span>
            </div>

            {/* Challenge Mode Filter Pills */}
            <div
              role="group"
              aria-label="تصفية التحديات حسب نوع التمرين"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'all' as const, label: `الكل (${challengeModeCounts.all})` },
                  { id: 'written' as const, label: `كتابي (${challengeModeCounts.written})` },
                  { id: 'oral' as const, label: `شفوي (${challengeModeCounts.oral})` },
                  {
                    id: 'bilingual_bridge' as const,
                    label: `دمج عربي-إنجليزي (${challengeModeCounts.bilingual_bridge})`,
                  },
                  { id: 'mcq' as const, label: `اختيار (${challengeModeCounts.mcq})` },
                ] as const
              ).map((pill) => {
                const isActive = challengeModeFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    data-testid={`studio-challenge-filter-${pill.id}`}
                    aria-pressed={isActive}
                    onClick={() => setChallengeModeFilter(pill.id)}
                    className={`studio-btn min-h-[38px] py-1.5 px-3 text-xs ${
                      isActive ? 'studio-btn-primary' : 'bg-surface'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {/* Built-in Interactive Micro-Challenges: ONE-CHALLENGE-AT-A-TIME Focus View */}
            {activeChallenge ? (() => {
              const ch = activeChallenge;
              const chMode = resolveChallengeType(ch);
              const typeBadge = CHALLENGE_TYPE_BADGES[chMode];
              const picked = challengeAnswers[ch.id];
              const checked = Boolean(challengeSubmitted[ch.id]);
              const alreadySaved = (state?.studyTelemetry?.completedChallengeIds ?? []).includes(ch.id);
              const matchesPlan = ch.learningGoals.includes(settings.learningGoal);
              const totalChallenges = filteredDailyChallenges.length;
              const progressPct = ((safeChallengeIdx + 1) / Math.max(1, totalChallenges)) * 100;
              const writtenVal = challengeWrittenInputs[ch.id] ?? '';
              const writtenPassed = Boolean(challengeWrittenPassed[ch.id]);
              const showHelpOptions = Boolean(challengeShowHelpOptions[ch.id]);
              const oralTarget = resolveOralTargetSpeech(ch);
              const oralTranscript = challengeOralTranscripts[ch.id] ?? '';
              const oralResult = challengeOralResults[ch.id];
              const isListeningThis = challengeListeningId === ch.id;
              const speechNotice = challengeSpeechNoticeAr[ch.id];

              return (
                <div data-tour="challenges-card" className="max-w-3xl mx-auto space-y-4">
                  {/* Stepper Progress Header */}
                  <div className="rounded-xl border border-border-hairline bg-surface-muted/40 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="studio-badge bg-primary text-primary-foreground border-primary text-xs tabular-nums">
                        التحدي {safeChallengeIdx + 1} من {totalChallenges}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {filteredDailyChallenges.map((item, idx) => {
                          const isCurrent = idx === safeChallengeIdx;
                          const isItemDone =
                            Boolean(challengeSubmitted[item.id]) ||
                            (state?.studyTelemetry?.completedChallengeIds ?? []).includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setChallengeStepIdx(idx)}
                              aria-label={`التحدي ${idx + 1}`}
                              aria-current={isCurrent ? 'step' : undefined}
                              className={`min-h-[32px] min-w-[32px] rounded-lg border px-2 text-xs font-bold tabular-nums transition-colors ${
                                isCurrent
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : isItemDone
                                    ? 'border-success-border bg-success-tint text-success'
                                    : 'border-border-hairline bg-surface text-ink-muted hover:text-ink'
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <AnimatedProgressBar
                      valuePct={progressPct}
                      label="تقدم التحديات التفاعلية"
                      heightClass="h-2"
                    />
                  </div>

                  {/* Single Focused Challenge Card */}
                  <article
                    className={`studio-card p-5 sm:p-6 space-y-4 ${
                      alreadySaved ? 'border-success-border bg-success-tint/15' : 'bg-surface'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border text-xs">
                          <bdi dir="ltr">{ch.cefrLevel}</bdi> · {ch.skillLabelAr}
                        </span>
                        <span
                          data-testid="studio-challenge-type-badge"
                          className={`studio-badge text-[11px] ${typeBadge.badgeClass}`}
                        >
                          {typeBadge.labelAr}
                        </span>
                        {matchesPlan ? (
                          <span className="studio-badge bg-success-tint text-success border-success-border text-[11px]">
                            مناسب لخطتك
                          </span>
                        ) : null}
                      </div>
                      <span className="text-xs font-extrabold text-primary tabular-nums">
                        +<bdi dir="ltr">{ch.xpReward} XP</bdi> {alreadySaved ? '· مكتمل' : ''}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-base sm:text-lg font-extrabold text-ink">{ch.titleAr}</h3>
                      <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">{ch.promptAr}</p>
                      <p
                        dir="ltr"
                        className="rounded-xl border border-border-hairline bg-surface-muted/45 px-4 py-3 text-sm sm:text-base font-latin font-bold text-ink"
                      >
                        {ch.promptEn}
                      </p>

                      {ch.bilingualBridgeArEn ? (
                        <div
                          data-testid="studio-bilingual-bridge-box"
                          className="rounded-xl border border-success-border/70 bg-success-tint/20 p-3.5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-success">
                              بيئة الدمج التدريجي عربي-إنجليزي
                            </span>
                            {extractEnglishForSpeech(ch.bilingualBridgeArEn) ? (
                              <button
                                type="button"
                                onClick={() =>
                                  speakEnglish(
                                    extractEnglishForSpeech(ch.bilingualBridgeArEn!),
                                    {
                                      accent: settings.audio?.accent,
                                      rate: 0.85,
                                      preferredVoiceName: settings.audio?.preferredVoiceName,
                                      preferredNeuralVoiceId:
                                        settings.audio?.preferredNeuralVoiceId,
                                    },
                                  )
                                }
                                className="studio-btn min-h-[32px] py-1 px-2.5 text-[11px] bg-surface"
                              >
                                <Volume2 className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                                <span>استمع للكلمات الإنجليزية</span>
                              </button>
                            ) : null}
                          </div>
                          <p className="text-sm sm:text-base font-bold text-ink leading-relaxed">
                            {ch.bilingualBridgeArEn}
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {chMode === 'written' ? (
                      <div className="space-y-3">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!writtenVal.trim()) return;
                            const ok = isWrittenAnswerMatch(writtenVal, ch);
                            setChallengeSubmitted((prev) => ({ ...prev, [ch.id]: true }));
                            setChallengeWrittenPassed((prev) => ({ ...prev, [ch.id]: ok }));
                            playFeedbackTone(
                              ok ? 'success' : 'error',
                              settings.audio?.soundEffects,
                            );
                            if (ok && onCompleteChallenge) {
                              onCompleteChallenge(ch.id, 100, ch.xpReward, ch.titleAr);
                            }
                          }}
                          className="flex flex-col sm:flex-row gap-2.5"
                        >
                          <input
                            type="text"
                            dir="ltr"
                            value={writtenVal}
                            onChange={(e) =>
                              setChallengeWrittenInputs((prev) => ({
                                ...prev,
                                [ch.id]: e.target.value,
                              }))
                            }
                            placeholder="Type your English answer here..."
                            aria-label="اكتب إجابتك بالإنجليزية"
                            className="studio-input min-h-[46px] text-sm font-latin flex-1"
                          />
                          <button
                            type="submit"
                            disabled={!writtenVal.trim()}
                            className="studio-btn studio-btn-primary min-h-[46px] py-2 px-5 text-xs sm:text-sm shrink-0"
                          >
                            <span>تحقق من الكتابة</span>
                          </button>
                        </form>

                        {checked ? (
                          <div
                            role="status"
                            className={`rounded-xl border p-3 text-xs sm:text-sm ${
                              writtenPassed
                                ? 'border-success-border bg-success-tint/30 text-success font-bold'
                                : 'border-danger-border bg-danger-tint/30 text-danger font-semibold'
                            }`}
                          >
                            {writtenPassed
                              ? `إجابة كتابية صحيحة! تم احتساب +${ch.xpReward} XP.`
                              : 'راجع الإملاء أو الكلمات المطلوبة ثم أعد المحاولة.'}
                          </div>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            aria-expanded={showHelpOptions}
                            onClick={() =>
                              setChallengeShowHelpOptions((prev) => ({
                                ...prev,
                                [ch.id]: !prev[ch.id],
                              }))
                            }
                            className="studio-btn min-h-[38px] py-1.5 px-3 text-xs"
                          >
                            <span>
                              {showHelpOptions ? 'إخفاء خيارات مساعدة' : 'إظهار خيارات مساعدة'}
                            </span>
                          </button>
                        </div>

                        {showHelpOptions ? (
                          <div dir="ltr" className="space-y-2 pt-1">
                            {ch.options.map((opt, idx) => {
                              const isPicked = picked === idx;
                              const isRight = idx === ch.correctIndex;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  data-challenge-option="true"
                                  onClick={() => {
                                    setChallengeAnswers((prev) => ({ ...prev, [ch.id]: idx }));
                                    setChallengeSubmitted((prev) => ({ ...prev, [ch.id]: true }));
                                    const ok = idx === ch.correctIndex;
                                    setChallengeWrittenPassed((prev) => ({
                                      ...prev,
                                      [ch.id]: ok,
                                    }));
                                    if (ok) {
                                      setChallengeWrittenInputs((prev) => ({
                                        ...prev,
                                        [ch.id]: opt,
                                      }));
                                    }
                                    playFeedbackTone(
                                      ok ? 'success' : 'error',
                                      settings.audio?.soundEffects,
                                    );
                                    if (ok && onCompleteChallenge) {
                                      onCompleteChallenge(ch.id, 100, ch.xpReward, ch.titleAr);
                                    }
                                  }}
                                  className={`studio-card-interactive w-full min-h-[46px] p-3.5 text-start text-xs sm:text-sm font-latin font-semibold flex items-center justify-between gap-2 ${
                                    checked && isRight
                                      ? 'border-success bg-success-tint/40 text-success'
                                      : checked && isPicked && !isRight
                                        ? 'border-danger bg-danger-tint/40 text-danger'
                                        : isPicked
                                          ? 'is-selected border-primary bg-primary-tint/30'
                                          : 'bg-surface-muted/40 text-ink'
                                  }`}
                                >
                                  <bdi dir="ltr">{opt}</bdi>
                                  {checked && isRight ? (
                                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    ) : chMode === 'oral' ? (
                      <div className="space-y-3">
                        <div
                          dir="ltr"
                          className="rounded-xl border border-primary-border/60 bg-primary-tint/15 px-4 py-3 text-sm sm:text-base font-latin font-bold text-ink"
                        >
                          {oralTarget}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              speakEnglish(oralTarget, {
                                accent: settings.audio?.accent,
                                rate: 0.75,
                                preferredVoiceName: settings.audio?.preferredVoiceName,
                                preferredNeuralVoiceId: settings.audio?.preferredNeuralVoiceId,
                              })
                            }
                            className="studio-btn min-h-[44px] py-2 px-3.5 text-xs sm:text-sm bg-surface"
                          >
                            <Volume2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                            <span>استمع للنطق ببطء (0.75x)</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleOralStudioChallenge(ch, oralTarget)}
                            className={`studio-btn min-h-[44px] py-2 px-4 text-xs sm:text-sm ${
                              isListeningThis ? 'studio-btn-warning' : 'studio-btn-primary'
                            }`}
                          >
                            <Mic className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>
                              {isListeningThis ? 'إيقاف التسجيل الآن' : 'اختبار شفوي — انطق الآن'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              stopStudioChallengeMic();
                              setChallengeSubmitted((prev) => ({ ...prev, [ch.id]: true }));
                              setChallengeOralResults((prev) => ({
                                ...prev,
                                [ch.id]: {
                                  accuracyPct: 100,
                                  passed: true,
                                  feedbackAr: 'تم تأكيد النطق بوضوح — أحسنت!',
                                  usedManualConfirm: true,
                                },
                              }));
                              playFeedbackTone('success', settings.audio?.soundEffects);
                              if (onCompleteChallenge) {
                                onCompleteChallenge(ch.id, 100, ch.xpReward, ch.titleAr);
                              }
                            }}
                            className="studio-btn min-h-[44px] py-2 px-3.5 text-xs sm:text-sm bg-surface border-success-border text-success"
                          >
                            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>نطقتها بوضوح (تأكيد)</span>
                          </button>
                        </div>

                        {speechNotice ? (
                          <div
                            role="status"
                            className="rounded-xl border border-border-hairline bg-surface-muted/45 p-3 text-xs sm:text-sm text-ink-muted"
                          >
                            {speechNotice}
                          </div>
                        ) : null}

                        {oralTranscript || oralResult ? (
                          <div
                            role="status"
                            className={`rounded-xl border p-3.5 text-xs sm:text-sm space-y-1.5 ${
                              oralResult?.passed
                                ? 'border-success-border bg-success-tint/25 text-ink'
                                : 'border-warning-border bg-warning-tint/25 text-ink'
                            }`}
                          >
                            {oralTranscript ? (
                              <p>
                                سمعتك تقول:{' '}
                                <bdi dir="ltr" className="font-latin font-bold">
                                  {oralTranscript}
                                </bdi>
                              </p>
                            ) : null}
                            {oralResult ? (
                              <p className="font-semibold">
                                تطابق النطق: {oralResult.accuracyPct}% — {oralResult.feedbackAr}
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <div dir="ltr" className="space-y-2">
                        {ch.options.map((opt, idx) => {
                          const isPicked = picked === idx;
                          const isRight = idx === ch.correctIndex;
                          return (
                            <button
                              key={idx}
                              type="button"
                              data-challenge-option="true"
                              onClick={() => {
                                setChallengeAnswers((prev) => ({ ...prev, [ch.id]: idx }));
                                setChallengeSubmitted((prev) => ({ ...prev, [ch.id]: true }));
                                const ok = idx === ch.correctIndex;
                                playFeedbackTone(
                                  ok ? 'success' : 'error',
                                  settings.audio?.soundEffects,
                                );
                                if (ok && onCompleteChallenge) {
                                  onCompleteChallenge(ch.id, 100, ch.xpReward, ch.titleAr);
                                }
                              }}
                              className={`studio-card-interactive w-full min-h-[46px] p-3.5 text-start text-xs sm:text-sm font-latin font-semibold flex items-center justify-between gap-2 ${
                                checked && isRight
                                  ? 'border-success bg-success-tint/40 text-success'
                                  : checked && isPicked && !isRight
                                    ? 'border-danger bg-danger-tint/40 text-danger'
                                    : isPicked
                                      ? 'is-selected border-primary bg-primary-tint/30'
                                      : 'bg-surface-muted/40 text-ink'
                              }`}
                            >
                              <bdi dir="ltr">{opt}</bdi>
                              {checked && isRight ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {checked ? (
                      <div
                        role="status"
                        className="rounded-xl border border-border-hairline bg-surface-muted/45 p-3.5 text-xs sm:text-sm text-ink-muted leading-relaxed"
                      >
                        <strong className="text-ink">الشرح: </strong>
                        {ch.explanationAr}
                      </div>
                    ) : (
                      <p className="text-xs text-ink-subtle">تلميح: {ch.hintAr}</p>
                    )}

                    {/* Calm Prev / Next Navigation Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-hairline">
                      <button
                        type="button"
                        disabled={safeChallengeIdx === 0}
                        onClick={() => setChallengeStepIdx((prev) => Math.max(0, prev - 1))}
                        className="studio-btn min-h-[44px] py-2 px-4 text-xs sm:text-sm"
                      >
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>السابق</span>
                      </button>

                      <span className="text-xs font-bold text-ink-muted tabular-nums">
                        {safeChallengeIdx + 1} / {totalChallenges}
                      </span>

                      <button
                        type="button"
                        disabled={safeChallengeIdx >= totalChallenges - 1}
                        onClick={() =>
                          setChallengeStepIdx((prev) => Math.min(totalChallenges - 1, prev + 1))
                        }
                        className={`studio-btn min-h-[44px] py-2 px-4 text-xs sm:text-sm ${
                          checked && safeChallengeIdx < totalChallenges - 1
                            ? 'studio-btn-primary'
                            : 'bg-surface'
                        }`}
                      >
                        <span>التالي</span>
                        <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {safeChallengeIdx < totalChallenges - 1 ? (
                          <kbd
                            dir="ltr"
                            className="inline-flex items-center rounded border border-current/30 bg-current/10 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none"
                          >
                            Enter
                          </kbd>
                        ) : null}
                      </button>
                    </div>
                  </article>
                </div>
              );
            })() : (
              <div className="rounded-xl border border-border-hairline bg-surface-muted/40 p-6 text-center space-y-3">
                <p className="text-sm font-bold text-ink">
                  لا توجد تحديات ضمن هذا التصنيف حالياً.
                </p>
                <button
                  type="button"
                  onClick={() => setChallengeModeFilter('all')}
                  className="studio-btn studio-btn-primary min-h-[40px] py-1.5 px-4 text-xs"
                >
                  عرض كل التحديات
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Interactive In-App AI Source Ranker & Next Lesson Card */}
            <div
              aria-label="المعلم الذكي — ترتيب المصادر واختيار الدرس التالي"
              className="rounded-2xl border border-primary-border bg-primary-tint/30 p-4 space-y-3.5"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="studio-badge bg-primary text-primary-foreground border-primary">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>المعلم الذكي · ترتيب المصادر واختيار الدرس التالي</span>
                    </span>
                    <span className="studio-badge bg-surface text-ink border-border-hairline">
                      {goalMeta.shortAr} · <bdi dir="ltr">{settings.currentLevel}</bdi>
                    </span>
                    <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline text-[11px]">
                      {paceMeta.subtitleAr}
                    </span>
                    <span className="studio-badge bg-surface text-primary border-primary-border text-[11px]">
                      {effectiveAiRec.usedFallback
                        ? 'ترتيب فوري حسب الخطة والتقدم'
                        : `توجيه AI (${effectiveAiRec.model})`}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold text-ink">
                    {effectiveAiRec.headlineAr}
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {effectiveAiRec.summaryAr}
                  </p>
                  {effectiveAiRec.weakSpotFocusAr && effectiveAiRec.weakSpotFocusAr.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] font-bold text-ink-muted">نقاط التركيز المرصودة:</span>
                      {effectiveAiRec.weakSpotFocusAr.map((tag, idx) => (
                        <span
                          key={idx}
                          className="studio-badge bg-warning-tint text-warning-hover border-warning-border text-[10px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Custom Goal Note Input + Quick Focus Presets + Re-rank Button */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleRunAiSourceRanking();
                }}
                className="space-y-2"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={focusNoteValue}
                    onChange={(e) => setFocusNoteValue(e.target.value)}
                    aria-label="ملاحظة هدف مخصص للترشيح الذكي في الاستوديو"
                    placeholder="اكتب هدفاً مخصصاً للترتيب (مثال: عمل وتقنية وذكاء اصطناعي، أو تداول XAUUSD، أو استماع بطيء)..."
                    className="studio-input min-h-[42px] text-xs sm:text-sm flex-1 bg-surface"
                  />
                  <button
                    type="submit"
                    disabled={rankingBusy}
                    className="studio-btn studio-btn-primary min-h-[42px] py-2 px-4 text-xs sm:text-sm shrink-0"
                  >
                    {rankingBusy ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                        <span>جاري الترتيب والاختيار...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>أعد الترتيب والاختيار بالـ AI</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    'عمل وتقنية وذكاء اصطناعي AI',
                    'تداول وأسواق مالية XAUUSD',
                    'استماع ونطق واضح بطيء',
                    'محادثات يومية تلقائية',
                  ].map((presetNote) => (
                    <button
                      key={presetNote}
                      type="button"
                      onClick={() => {
                        setFocusNoteValue(presetNote);
                        void handleRunAiSourceRanking(presetNote);
                      }}
                      className="studio-btn min-h-[32px] py-1 px-2.5 text-[11px] bg-surface"
                    >
                      {presetNote}
                    </button>
                  ))}
                </div>
              </form>

              {/* 3 Picked Items with 1-Click Open Buttons */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* 1. Best Next Lesson */}
                <div className="rounded-xl border border-primary-border bg-surface p-3.5 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1.5 text-[11px]">
                      <span className="font-extrabold text-primary">١. الدرس التالي المرشّح</span>
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums">
                        خطوة {effectiveAiRec.nextLesson.orderIndex} ·{' '}
                        <bdi dir="ltr">{effectiveAiRec.nextLesson.cefrLevel}</bdi>
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                      {effectiveAiRec.nextLesson.titleAr}
                    </p>
                    <p className="text-[11px] text-ink-muted leading-relaxed">
                      {effectiveAiRec.nextLesson.reasonAr}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenLesson && aiPickedLessonObj) {
                        onOpenLesson(aiPickedLessonObj, effectiveAiRec.nextLesson.suggestedStep);
                      } else if (aiPickedLessonObj?.linkedResourceId) {
                        handleSelectResource(aiPickedLessonObj.linkedResourceId);
                      }
                    }}
                    className="studio-btn studio-btn-primary min-h-[38px] py-1.5 px-3 text-xs w-full"
                  >
                    <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>افتح الدرس الآن (مرحلة {effectiveAiRec.nextLesson.suggestedStep})</span>
                  </button>
                </div>

                {/* 2. Best YouTube Video / Episode */}
                <div className="rounded-xl border border-border-hairline bg-surface p-3.5 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1.5 text-[11px]">
                      <span className="font-extrabold text-primary">٢. أفضل فيديو / قائمة الآن</span>
                      {aiTopVideoRank ? (
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums">
                          {aiTopVideoRank.score}% تطابق
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-ink leading-snug line-clamp-2">
                      {aiTopVideoObj?.titleAr ?? effectiveAiRec.topVideoResourceId}
                    </p>
                    <p className="text-[11px] text-ink-muted leading-relaxed">
                      {aiTopVideoObj?.channel ? `${aiTopVideoObj.channel} · ` : ''}
                      {effectiveAiRec.topVideoEpisodeIndex
                        ? `الحلقة #${effectiveAiRec.topVideoEpisodeIndex} · `
                        : ''}
                      {effectiveAiRec.topVideoReasonAr}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="studio-ai-play-recommended-video-btn"
                    onClick={() =>
                      handleSelectResource(effectiveAiRec.topVideoResourceId, {
                        episodeIndex: effectiveAiRec.topVideoEpisodeIndex,
                        segmentId: effectiveAiRec.topVideoSegmentId,
                      })
                    }
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs w-full"
                  >
                    <Play className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>تشغيل الفيديو المرشح الآن</span>
                  </button>
                </div>

                {/* 3. Built-in Interactive Challenges */}
                <div className="rounded-xl border border-border-hairline bg-surface p-3.5 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1.5 text-[11px]">
                      <span className="font-extrabold text-primary">٣. تحديات تفاعلية مدمجة هنا</span>
                      <span className="studio-badge bg-success-tint text-success border-success-border tabular-nums">
                        {DAILY_MICRO_CHALLENGES.length} تحدياً
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-extrabold text-ink leading-snug">
                      كتابة · نطق شفوي · دمج عربي-إنجليزي ({levelMeta.labelAr})
                    </p>
                    <p className="text-[11px] text-ink-muted leading-relaxed">
                      كل التمارين والتحديات مدمجة 100% داخل الأكاديمية بدون خروج لأي موقع خارجي.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLibraryTab('challenges')}
                    className="studio-btn min-h-[38px] py-1.5 px-3 text-xs w-full"
                  >
                    <Award className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>افتح التحديات المدمجة الآن</span>
                  </button>
                </div>
              </div>
            </div>

        {/* Progressive Native-Speaker Fluency Ladder (A0 -> C1) */}
        <div className="rounded-xl border border-primary-border/60 bg-primary-tint/25 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-extrabold text-ink">
                سُلّم التدرج نحو الطلاقة الكاملة عبر محادثات الأجانب (<bdi dir="ltr">A0 → B1 → B2 → C1</bdi>)
              </p>
              <p className="text-xs text-ink-muted">
                كلما تقدّمت في المستوى تُفتح لك فيديوهات وبودكاست أصلية أسرع وأقرب للحديث الحقيقي مع الأجانب حتى تصل لطلاقة <bdi dir="ltr">C1</bdi>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {fluencyRoadmap?.nextRecommendedResourceId ? (
                <button
                  type="button"
                  onClick={() => handleSelectResource(fluencyRoadmap.nextRecommendedResourceId!)}
                  className="studio-btn studio-btn-primary min-h-[38px] py-1.5 px-3 text-xs"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>رشّح لي فيديو محادثة لمستواي ({fluencyRoadmap.currentFluencyLevel})</span>
                </button>
              ) : null}
              <button
                type="button"
                aria-pressed={nativeConversationOnly}
                onClick={() => setNativeConversationOnly((prev) => !prev)}
                className={`studio-btn min-h-[38px] py-1.5 px-3 text-xs ${
                  nativeConversationOnly ? 'is-selected' : 'bg-surface'
                }`}
              >
                <span>{nativeConversationOnly ? 'محادثات الأجانب فقط (مفعّل)' : 'تصفية: محادثات الأجانب فقط'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={cefrVideoFilter === 'all'}
              onClick={() => setCefrVideoFilter('all')}
              className={`studio-btn min-h-[38px] py-1 px-3 text-xs ${
                cefrVideoFilter === 'all' ? 'is-selected' : 'bg-surface'
              }`}
            >
              كل المستويات (<bdi dir="ltr">{catalog.length}</bdi>)
            </button>
            {FLUENCY_PROGRESSION_TIERS.map((tier) => {
              const count = catalog.filter((r) => resolveVideoCefrLevel(r) === tier.level).length;
              const isCurrent = fluencyRoadmap?.currentFluencyLevel === tier.level;
              return (
                <button
                  key={tier.level}
                  type="button"
                  aria-pressed={cefrVideoFilter === tier.level}
                  onClick={() => {
                    setCefrVideoFilter(tier.level);
                    if (resolveVideoCefrLevel(activeResource) !== tier.level) {
                      const tierMatch =
                        catalog.find(
                          (r) => resolveVideoCefrLevel(r) === tier.level && r.nativeConversationTier,
                        ) ?? catalog.find((r) => resolveVideoCefrLevel(r) === tier.level);
                      if (tierMatch) handleSelectResource(tierMatch.id);
                    }
                  }}
                  className={`studio-btn min-h-[38px] py-1 px-3 text-xs ${
                    cefrVideoFilter === tier.level ? 'is-selected' : 'bg-surface'
                  }`}
                >
                  <bdi dir="ltr">{tier.level}</bdi>
                  <span>· {count}</span>
                  {isCurrent ? (
                    <span className="text-[10px] font-extrabold text-primary">(مستواك)</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {cefrVideoFilter !== 'all' ? (() => {
            const activeTierDesc = FLUENCY_PROGRESSION_TIERS.find((t) => t.level === cefrVideoFilter);
            return activeTierDesc ? (
              <div className="rounded-lg bg-surface border border-border-hairline px-3 py-2 text-xs text-ink-muted flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-ink">{activeTierDesc.titleAr}:</strong> {activeTierDesc.conversationProtocolAr}
                </span>
                <span className="text-[11px] text-primary font-semibold">{activeTierDesc.accentStyleAr}</span>
              </div>
            ) : null;
          })() : null}
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="تصفية مسارات الفيديو">
            {(
              [
                { id: 'my_plan', label: `مصادر خطتي الآن (${myPlanCatalogCount})` },
                { id: 'all', label: `الكل (${catalog.length})` },
                {
                  id: 'recommended',
                  label: `الخطة الذهبية الموصى بها (${catalog.filter((r) => r.track !== 'optional' && !r.isCustom && r.track !== 'custom').length})`,
                },
                {
                  id: 'optional',
                  label: `مسارات متخصصة واختيارية (${catalog.filter((r) => r.track === 'optional').length})`,
                },
                {
                  id: 'custom',
                  label: `مواردي المضافة (${catalog.filter((r) => r.isCustom || r.track === 'custom').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={trackFilter === tab.id}
                onClick={() => setTrackFilter(tab.id)}
                className={`studio-btn min-h-[44px] sm:min-h-[40px] text-xs sm:text-sm py-1.5 px-3.5 ${
                  trackFilter === tab.id ? 'is-selected' : ''
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={sortByPlan}
            onClick={() => setSortByPlan((prev) => !prev)}
            className={`studio-btn min-h-[40px] text-xs py-1.5 px-3 ${
              sortByPlan ? 'is-selected' : ''
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{sortByPlan ? 'مرتّب حسب خطتي والـ AI' : 'ترتيب الفهرس الافتراضي'}</span>
          </button>
        </div>

        {/* Horizontal resource cards strip */}
        <div className="studio-scroll-strip flex items-stretch gap-3">
          {filteredCatalog.length === 0 ? (
            <div className="w-full rounded-xl border border-dashed border-border-strong bg-surface-muted/60 px-4 py-3 text-sm text-ink-muted">
              لا توجد موارد في هذا التصنيف حالياً. يمكنك لصق أي رابط يوتيوب أدناه لإضافته فوراً.
            </div>
          ) : (
            filteredCatalog.map((res) => {
              const selected = !previewResource && activeResource.id === res.id;
              const resLevel = resolveVideoCefrLevel(res);
              const fit = planFitById.get(res.id);
              const aiRank = aiRankedVideoById.get(res.id);
              const displayScore = aiRank?.score ?? fit?.score ?? 0;
              const isInMyPlan = planRecommendedSet.has(res.id);
              return (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => handleSelectResource(res.id)}
                  aria-pressed={selected}
                  className={`studio-card studio-card-interactive shrink-0 w-[16.5rem] sm:w-64 min-h-[132px] p-3.5 text-start flex flex-col justify-between gap-2 ${
                    selected ? 'is-selected ring-2 ring-primary/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5 w-full">
                    <div className="flex flex-wrap items-center gap-1">
                      <span
                        className={`studio-badge text-[10px] ${
                          resLevel === 'B2' || resLevel === 'C1'
                            ? 'bg-success-tint text-success border-success-border'
                            : res.track === 'optional'
                              ? 'bg-warning-tint text-warning-hover border-warning-border'
                              : res.isCustom
                                ? 'bg-slate-tint text-slate-accent border-border-strong'
                                : 'bg-primary-tint text-primary border-primary-border'
                        }`}
                      >
                        <bdi dir="ltr">{resLevel}</bdi>
                      </span>
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[10px] tabular-nums">
                        {displayScore}%
                      </span>
                      {isInMyPlan ? (
                        <span className="studio-badge bg-success-tint text-success border-success-border text-[10px]">
                          لخطتك
                        </span>
                      ) : null}
                      {res.nativeConversationTier ? (
                        <span className="studio-badge bg-primary-tint/70 text-primary border-primary-border text-[10px]">
                          محادثة أجانب
                        </span>
                      ) : null}
                    </div>
                    <span className="text-xs font-bold text-ink-muted tabular-nums shrink-0">
                      {res.estMinutes} د
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-ink line-clamp-2 leading-snug">
                      {res.titleAr}
                    </p>
                    <p className="text-xs text-ink-muted truncate">
                      {res.channel} · {res.conversationStyleAr ?? (res.kind === 'playlist' ? 'قائمة تشغيل' : 'فيديو')}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Paste ANY YouTube video or playlist URL */}
        <div className="rounded-xl border border-border-hairline bg-surface-muted/60 p-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-ink">
            <Link2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <span>الصق أي رابط فيديو أو قائمة تشغيل يوتيوب للمعاينة أو الإضافة الفورية:</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
            <div className="md:col-span-5">
              <input
                type="url"
                dir="ltr"
                value={pasteUrl}
                onChange={(e) => {
                  setPasteUrl(e.target.value);
                  if (pasteErrorAr) setPasteErrorAr(null);
                }}
                placeholder="https://www.youtube.com/watch?v=... or playlist?list=..."
                aria-label="رابط فيديو أو قائمة تشغيل يوتيوب"
                className="studio-input min-h-[44px] text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <input
                type="text"
                value={pasteTitleAr}
                onChange={(e) => setPasteTitleAr(e.target.value)}
                placeholder="اسم المورد (اختياري)"
                aria-label="اسم المورد بالعربية"
                className="studio-input min-h-[44px] text-sm"
              />
            </div>
            <div className="md:col-span-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handlePreviewUrl}
                className="studio-btn min-h-[44px] text-xs sm:text-sm flex-1"
              >
                <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>معاينة فورية</span>
              </button>
              <button
                type="button"
                onClick={handleSaveCustomUrl}
                className="studio-btn studio-btn-primary min-h-[44px] text-xs sm:text-sm flex-1"
              >
                <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>إضافة للموارد</span>
              </button>
            </div>
          </div>
          {pasteErrorAr ? (
            <p className="text-xs font-semibold text-danger" role="alert">
              {pasteErrorAr}
            </p>
          ) : null}
        </div>
          </>
        )}
      </div>

      {libraryTab === 'videos' ? (
        <>
      {/* Feedback Banner */}
      {actionBannerAr ? (
        <div
          role="status"
          className="rounded-xl border border-primary-border bg-primary-tint px-4 py-3 text-sm font-semibold text-primary flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{actionBannerAr}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionBannerAr(null)}
            className="text-xs underline hover:no-underline"
          >
            إخفاء
          </button>
        </div>
      ) : null}

      {/* Full-Width Cinema Player + Clean Notes / Playlist Section Below */}
      <div className="space-y-5">
        <div className="w-full space-y-4">
          {isVideoTheaterOpen ? (
            <div
              aria-hidden="true"
              className="fixed inset-0 z-[43] bg-black"
            />
          ) : null}
          <div
            ref={theaterWrapperRef}
            className={
              isVideoTheaterOpen
                ? 'fixed inset-0 w-screen h-screen z-[44] flex flex-col justify-between bg-slate-950 text-white rounded-none border-0 overflow-hidden'
                : 'studio-card overflow-hidden'
            }
          >
            {/* Header Info */}
            <div className={isVideoTheaterOpen ? 'px-4 py-2 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-950/95 text-white' : 'p-4 sm:p-5 border-b border-border-hairline space-y-2'}>
              {isVideoTheaterOpen ? (
                <>
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="studio-badge bg-warning text-slate-950 border-warning font-extrabold shrink-0">
                      ملء الشاشة مع نحول
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-white truncate">
                      {activeResource.titleAr}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStudioFullscreen(false)}
                    className="studio-btn py-1 px-3 text-xs border-warning bg-warning text-slate-950 font-extrabold shrink-0"
                  >
                    <Minimize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>خروج من ملء الشاشة</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`studio-badge ${
                          isRecommended
                            ? 'bg-primary-tint text-primary border-primary-border'
                            : 'bg-warning-tint text-warning border-warning-border'
                        }`}
                      >
                        {previewResource
                          ? 'معاينة رابط مباشر'
                          : isRecommended
                            ? 'المسار الذهبي الموصى به'
                            : activeResource.isCustom
                              ? 'مورد مضاف'
                              : 'مسار اختياري قابل للتخصيص'}
                      </span>
                      <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline">
                        {activeResource.channel}
                      </span>
                      {matchedTask ? (
                        <span className="studio-badge bg-slate-tint text-slate-accent border-border-strong tabular-nums">
                          جلسة مجدولة · {matchedTask.scheduledDate}
                        </span>
                      ) : null}
                    </div>
                    <span className="text-xs font-bold text-ink-subtle tabular-nums flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{activeResource.estMinutes} دقيقة تقريباً</span>
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-ink leading-snug">
                    {activeResource.titleAr}
                  </h3>
                  {activeResource.titleEn ? (
                    <p className="text-xs sm:text-sm text-ink-subtle">
                      <bdi dir="ltr">{activeResource.titleEn}</bdi>
                    </p>
                  ) : null}
                  <p className="text-sm text-ink-muted">{activeResource.descriptionAr}</p>
                  {activeResource.whyRecommendedAr ? (
                    <div className="rounded-lg bg-surface-muted/80 border border-border-hairline px-3 py-2 text-xs sm:text-sm text-ink">
                      <span className="font-bold text-primary">لماذا هذا الاختيار؟ </span>
                      {activeResource.whyRecommendedAr}
                    </div>
                  ) : null}

                  {/* Linked Lesson Multi-Video Bundle Switcher (Arabic Foundation + Foreign Teacher) */}
                  {lessonVideoBundle.length > 0 && linkedLessonForVideo ? (
                    <div className="pt-2 space-y-2 border-t border-border-hairline">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-extrabold text-ink">
                           حزمة الدرس <bdi dir="ltr">{linkedLessonForVideo.orderIndex}</bdi> (عربي تأسيسي + معلم أجنبي):
                        </span>
                        {activeBundleVideo ? (
                          <button
                            type="button"
                            onClick={() => setActiveBundleVideo(null)}
                            className="text-xs font-bold text-primary underline hover:no-underline"
                          >
                            العودة لقائمة المورد الكاملة
                          </button>
                        ) : null}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {lessonVideoBundle.map((item) => {
                          const active = activeBundleVideo?.item.id === item.id;
                          const roleTag =
                            item.role === 'foundation_ar'
                              ? 'شرح عربي'
                              : item.role === 'dialogue_immersion'
                                ? 'حوار أجنبي'
                                : 'نطق أصلي';
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setActiveBundleVideo({ item })}
                              aria-pressed={active}
                              className={`studio-card-interactive p-2.5 text-start space-y-1 ${
                                active ? 'is-selected bg-primary-tint/30' : 'bg-surface'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 text-[10px]">
                                <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                                  {roleTag}
                                </span>
                                <span className="font-bold text-ink-muted tabular-nums">
                                  ~{item.estMinutes} د
                                </span>
                              </div>
                              <p className="text-xs font-bold text-ink line-clamp-2">{item.titleAr}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>

            {/* Embedded YouTube Player */}
            <div
              data-tour="studio-video-player"
              className={
                isVideoTheaterOpen
                  ? 'relative flex-1 min-h-0 w-full h-full bg-black'
                  : 'relative aspect-video w-full min-h-[280px] sm:min-h-[440px] lg:min-h-[540px] bg-slate-950'
              }
            >
              <iframe
                ref={iframeRef}
                key={embedUrl}
                src={embedUrl}
                title={activeResource.titleAr}
                onLoad={() => {
                  const targetWindow = iframeRef.current?.contentWindow;
                  if (!targetWindow) return;
                  try {
                    targetWindow.postMessage(
                      JSON.stringify({ event: 'listening', id: activeResource.id, channel: 'widget' }),
                      'https://www.youtube.com',
                    );
                  } catch {
                    // ignore
                  }
                }}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>

            {/* Real-Time Video Watch Monitor & Shadowing Speed Bar */}
            {(() => {
              const savedWatch = state?.studyTelemetry?.videoWatchLogs?.[activeResource.id];
              const displayDur = Math.max(
                liveDurationSec || savedWatch?.durationSec || (activeResource.estMinutes || 10) * 60,
                1,
              );
              const displayPos = Math.round(liveTimeSec || savedWatch?.lastPositionSec || 0);
              const displayPct =
                liveTimeSec > 0 && liveDurationSec > 0
                  ? Math.min(100, Math.round((liveTimeSec / liveDurationSec) * 100))
                  : savedWatch?.watchPct ?? 0;
              const isPlayingNow = livePlayerState === 1;
              return (
                <div
                  className={
                    isVideoTheaterOpen
                      ? 'px-4 py-2.5 bg-slate-950/95 border-t border-slate-800 text-white space-y-2'
                      : 'px-4 py-3 bg-primary-tint/20 border-t border-primary-border/40 space-y-2.5'
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`studio-badge tabular-nums ${
                          isVideoTheaterOpen
                            ? 'bg-slate-900 text-white border-slate-700'
                            : 'bg-surface text-primary border-primary-border'
                        }`}
                      >
                        مراقب المشاهدة الفوري: {displayPct}%
                      </span>
                      <span className={`${isVideoTheaterOpen ? 'text-slate-300' : 'text-ink-muted'} tabular-nums`}>
                        <bdi dir="ltr">
                          {formatSecondsHMS(displayPos)} / {formatSecondsHMS(displayDur)}
                        </bdi>
                        {isPlayingNow ? ' · قيد التشغيل' : displayPct >= 80 ? ' · مكتمل تلقائياً' : ''}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`text-[11px] font-bold ${isVideoTheaterOpen ? 'text-slate-300' : 'text-ink-muted'}`}>
                        السرعة (حد أقصى 1x):
                      </span>
                      {[0.75, 0.9, 1].map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => {
                            setPlaybackRate(rate);
                            sendYouTubeCommand('setPlaybackRate', [rate]);
                          }}
                          className={`studio-btn min-h-[30px] py-0.5 px-2 text-[11px] tabular-nums ${
                            Math.abs(playbackRate - rate) < 0.05
                              ? 'is-selected'
                              : isVideoTheaterOpen
                                ? 'bg-slate-900 border-slate-700 text-slate-100'
                                : 'bg-surface'
                          }`}
                        >
                          <bdi dir="ltr">{rate}x</bdi>
                        </button>
                      ))}
                      <button
                        type="button"
                        data-testid="studio-skip-intro-btn"
                        disabled={displayPos >= studioIntroBoundarySec}
                        onClick={() => {
                          if (displayPos >= studioIntroBoundarySec) return;
                          maxLegitWatchedSecRef.current = Math.max(
                            maxLegitWatchedSecRef.current,
                            studioIntroBoundarySec,
                          );
                          sendYouTubeCommand('seekTo', [studioIntroBoundarySec, true]);
                          sendYouTubeCommand('playVideo');
                          setLiveTimeSec(studioIntroBoundarySec);
                          setLivePlayerState(1);
                          setGuardBannerAr(
                            `تم تخطي المقدمة فقط (إلى ${formatSecondsHMS(studioIntroBoundarySec)}) لنبدأ لب الدرس.`,
                          );
                          emitNahoolVideoGuardAlert({
                            kind: 'intro_skipped',
                            introBoundarySec: studioIntroBoundarySec,
                            messageAr: `تخطّيت المقدمة وبدأت الشرح الأساسي من الدقيقة ${formatSecondsHMS(studioIntroBoundarySec)} — سأركز معك الآن.`,
                            speakEn: 'Intro skipped! Let us pay close attention to the lesson now.',
                          });
                        }}
                        title={
                          displayPos < studioIntroBoundarySec
                            ? `مسموح تخطي المقدمة فقط حتى ${formatSecondsHMS(studioIntroBoundarySec)}`
                            : 'تجاوزت المقدمة — تقديم الشرح الأساسي محظور لضمان الفهم'
                        }
                        className={`studio-btn min-h-[30px] py-0.5 px-2 text-[11px] disabled:opacity-45 ${
                          isVideoTheaterOpen ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-surface'
                        }`}
                      >
                        <FastForward className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
                        <span>تخطي المقدمة فقط</span>
                      </button>
                      <button
                        type="button"
                        data-testid="studio-theater-toggle"
                        aria-pressed={isVideoTheaterOpen}
                        onClick={() => toggleStudioFullscreen()}
                        title="تكبير ملء الشاشة مع بقاء نحول ظاهراً"
                        className={`studio-btn min-h-[30px] py-0.5 px-3 text-[11px] font-extrabold ${
                          isVideoTheaterOpen
                            ? 'border-warning bg-warning text-slate-950'
                            : 'studio-btn-primary'
                        }`}
                      >
                        {isVideoTheaterOpen ? (
                          <>
                            <Minimize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>خروج من ملء الشاشة</span>
                          </>
                        ) : (
                          <>
                            <Maximize2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>ملء الشاشة (مع نحول)</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const seekTarget = Math.max(0, Math.floor((liveTimeSec || displayPos) - 10));
                          sendYouTubeCommand('seekTo', [seekTarget, true]);
                          sendYouTubeCommand('playVideo');
                          setActionBannerAr(
                            `تم إرجاع الفيديو ١٠ ثوانٍ (إلى ${formatSecondsHMS(seekTarget)}) للتكرار والتظليل.`,
                          );
                        }}
                        className="studio-btn min-h-[30px] py-0.5 px-2.5 text-[11px] bg-surface"
                      >
                        <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>أعد ١٠ ثوانٍ (Shadowing)</span>
                      </button>
                    </div>
                  </div>

                  {guardBannerAr ? (
                    <div
                      role="status"
                      data-testid="studio-video-guard-banner"
                      className="flex items-center justify-between gap-2 rounded-lg border border-warning-border bg-warning-tint/70 px-3 py-1.5 text-[11px] font-bold text-warning-hover"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{guardBannerAr}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setGuardBannerAr(null)}
                        className="underline text-[10px]"
                      >
                        إغلاق
                      </button>
                    </div>
                  ) : null}

                  {!isVideoTheaterOpen ? (
                  <>
                  <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.max(displayPct, isPlayingNow ? 5 : 0)}%` }}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      data-testid="studio-nahool-focus-btn"
                      onClick={() => {
                        sendYouTubeCommand('pauseVideo');
                        setLivePlayerState(2);
                        const telemetry = buildStudioTelemetryPayload({
                          isPlaying: false,
                          currentTimeSec: displayPos,
                        });
                        if (typeof window !== 'undefined' && telemetry) {
                          window.dispatchEvent(
                            new CustomEvent<HeaVideoTelemetryPayload>('hea:video-telemetry', {
                              detail: telemetry,
                            }),
                          );
                          window.dispatchEvent(
                            new CustomEvent<HeaVideoTelemetryPayload>('hea:video-focus-request', {
                              detail: telemetry,
                            }),
                          );
                        }
                        playFeedbackTone('step', settings.audio?.soundEffects);
                        setActionBannerAr(
                          'تم إيقاف الفيديو مؤقتاً وتوجيه نحول للتركيز معك على هذه اللقطة.',
                        );
                      }}
                      className="studio-btn min-h-[36px] py-1 px-3 text-xs bg-primary-tint border-primary-border text-primary font-bold"
                    >
                      <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>اطلب من نحول التركيز وإيقاف الفيديو</span>
                    </button>

                    {onStartLiveVoiceForVideo ? (
                      <button
                        type="button"
                        onClick={() => onStartLiveVoiceForVideo(activeResource, currentEpisode)}
                        className="studio-btn min-h-[36px] py-1 px-3 text-xs bg-surface border-primary-border text-primary"
                      >
                        <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>ناقش هذا الفيديو صوتياً مع المعلم</span>
                      </button>
                    ) : null}

                    {onSaveVideoMomentToFsrs ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!fsrsPhraseEn.trim()) return;
                          onSaveVideoMomentToFsrs({
                            frontEn: fsrsPhraseEn.trim(),
                            backAr: fsrsMeaningAr.trim() || `عبارة من: ${activeResource.titleAr}`,
                            lessonId: linkedLessonForVideo?.id ?? activeResource.id,
                            exampleEn: `Watched at ${formatSecondsHMS(displayPos)} (${activeResource.channel})`,
                          });
                          setFsrsPhraseEn('');
                          setFsrsMeaningAr('');
                          playFeedbackTone('success', settings.audio?.soundEffects);
                          setActionBannerAr('تم حفظ العبارة مباشرة في مراجعات الذاكرة المتباعدة FSRS.');
                        }}
                        className="flex flex-wrap items-center gap-1.5 flex-1 min-w-[14rem]"
                      >
                        <input
                          type="text"
                          dir="ltr"
                          value={fsrsPhraseEn}
                          onChange={(e) => setFsrsPhraseEn(e.target.value)}
                          placeholder="Save heard phrase to FSRS..."
                          aria-label="احفظ جملة إنجليزية من الفيديو للمراجعة"
                          className="studio-input min-h-[34px] text-xs flex-1 min-w-[9rem] bg-surface"
                        />
                        <input
                          type="text"
                          value={fsrsMeaningAr}
                          onChange={(e) => setFsrsMeaningAr(e.target.value)}
                          placeholder="المعنى (اختياري)"
                          aria-label="المعنى بالعربية"
                          className="studio-input min-h-[34px] text-xs w-32 bg-surface"
                        />
                        <button
                          type="submit"
                          disabled={!fsrsPhraseEn.trim()}
                          className="studio-btn min-h-[34px] py-1 px-2.5 text-[11px] bg-surface"
                        >
                          <PlusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>حفظ FSRS</span>
                        </button>
                      </form>
                    ) : null}
                  </div>
                  </>
                  ) : null}
                </div>
              );
            })()}

            {/* Player Footer Controls: Watch status, Delay, Quiz, Open in YouTube (hidden while Cinema Theater is active) */}
            {!isVideoTheaterOpen ? (
            <div className="p-4 bg-surface-muted/40 border-t border-border-hairline space-y-3.5">
              {/* Active Segment / Episode summary bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                {activeResource.kind === 'playlist' && currentEpisode ? (
                  <div className="flex items-center gap-2">
                    <ListVideo className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      تشاهد الآن: <strong className="text-ink">الحلقة {currentEpisode.index}</strong> —{' '}
                      {currentEpisode.titleAr ?? currentEpisode.title}
                    </span>
                  </div>
                ) : effectiveTimeRange ? (
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      النطاق الزمني النشط:{' '}
                      <bdi dir="ltr" className="font-bold text-ink tabular-nums">
                        {formatSecondsHMS(effectiveTimeRange.startSec)} →{' '}
                        {formatSecondsHMS(effectiveTimeRange.endSec)}
                      </bdi>
                      {effectiveTimeRange.titleAr ? ` (${effectiveTimeRange.titleAr})` : ''}
                    </span>
                  </div>
                ) : (
                  <span>فيديو كامل جاهز للمشاهدة المباشرة</span>
                )}

                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2 font-bold text-primary hover:underline rounded-lg"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>فتح في يوتيوب</span>
                </a>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleMarkWatchedAndComplete}
                  className="studio-btn studio-btn-primary min-h-[44px] text-sm flex-1 min-w-[10rem]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>أنهيت المشاهدة</span>
                </button>

                <button
                  type="button"
                  onClick={handleDelayAction}
                  className="studio-btn studio-btn-warning min-h-[44px] text-sm flex-1 min-w-[11rem]"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>تأخرت في هذا الفيديو / أجّل الموعد</span>
                </button>

                {linkedQuiz && onSelectQuiz ? (
                  <button
                    type="button"
                    onClick={() => onSelectQuiz(linkedQuiz.id)}
                    className={`studio-btn min-h-[44px] text-sm ${
                      playlistSliceWatchedCount > 0 || segmentsWatchedCount > 0
                        ? 'is-selected'
                        : ''
                    }`}
                  >
                    <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>اختبرني على هذا الجزء</span>
                  </button>
                ) : null}
              </div>

              {/* Edpuzzle Checkpoints & YouGlish Real-Speaker Links for Linked Lesson (ONE-AT-A-TIME Stepper) */}
              {linkedLessonForVideo && lessonCheckpoints.length > 0 ? (() => {
                const safeCpIdx = Math.min(
                  studioCheckpointIdx,
                  Math.max(0, lessonCheckpoints.length - 1),
                );
                const cp = lessonCheckpoints[safeCpIdx];
                const chosen = cp ? studioCheckpointAnswers[cp.id] : undefined;
                const isPassed = cp ? passedStudioCheckpoints.includes(cp.id) : false;
                const mins = cp ? Math.floor(cp.timeSec / 60) : 0;
                const secs = cp ? String(cp.timeSec % 60).padStart(2, '0') : '00';
                const cpProgressPct = ((safeCpIdx + 1) / lessonCheckpoints.length) * 100;

                const goStudioCp = (targetIdx: number) => {
                  if (studioCheckpointAdvanceTimerRef.current !== null) {
                    window.clearTimeout(studioCheckpointAdvanceTimerRef.current);
                    studioCheckpointAdvanceTimerRef.current = null;
                  }
                  setStudioCheckpointIdx(
                    Math.max(0, Math.min(lessonCheckpoints.length - 1, targetIdx)),
                  );
                };

                return (
                <div className="rounded-xl border border-primary-border/60 bg-surface p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs sm:text-sm font-extrabold text-ink flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                        <span>
                          نقطة الفهم {safeCpIdx + 1} من {lessonCheckpoints.length}
                        </span>
                      </p>
                      <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[11px] tabular-nums">
                        مجتاز: <bdi dir="ltr">{passedStudioCheckpoints.length}/{lessonCheckpoints.length}</bdi>
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      {lessonCheckpoints.map((item, idx) => {
                        const itemPassed = passedStudioCheckpoints.includes(item.id);
                        const itemCurrent = idx === safeCpIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => goStudioCp(idx)}
                            aria-label={`نقطة الفهم ${idx + 1}`}
                            aria-current={itemCurrent ? 'step' : undefined}
                            className={`min-h-[28px] min-w-[28px] rounded-lg border px-2 text-[11px] font-bold tabular-nums transition-colors ${
                              itemCurrent
                                ? 'border-primary bg-primary text-primary-foreground'
                                : itemPassed
                                  ? 'border-success-border bg-success-tint text-success'
                                  : 'border-border-hairline bg-surface-muted/40 text-ink-muted'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <AnimatedProgressBar
                    valuePct={cpProgressPct}
                    label="تقدم نقاط الفهم التفاعلية"
                    heightClass="h-2"
                  />

                  {cp ? (
                    <div
                      key={cp.id}
                      className={`rounded-xl border p-4 space-y-3 ${
                        isPassed
                          ? 'border-success-border bg-success-tint/25'
                          : 'border-border-hairline bg-surface-muted/35'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleJumpToLessonCheckpoint(cp)}
                          className="studio-badge bg-primary-tint text-primary border-primary-border text-xs tabular-nums cursor-pointer"
                        >
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            اقفز إلى <bdi dir="ltr">{mins}:{secs}</bdi>
                          </span>
                        </button>
                        {isPassed ? (
                          <span className="studio-badge bg-success text-white border-success text-[11px]">
                            مجتاز
                          </span>
                        ) : null}
                      </div>
                      <p dir="ltr" className="text-sm font-latin font-bold text-ink leading-relaxed">
                        {cp.promptEn}
                      </p>
                      <div dir="ltr" className="space-y-2">
                        {cp.options.map((opt, oIdx) => {
                          const picked = chosen === oIdx;
                          const isRight = oIdx === cp.correctIndex;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => handleAnswerStudioCheckpoint(cp, oIdx)}
                              className={`studio-card-interactive w-full min-h-[42px] p-3 text-xs sm:text-sm font-latin font-semibold text-start flex items-center justify-between gap-2 ${
                                picked && isRight
                                  ? 'border-success bg-success-tint/40 text-success'
                                  : picked && !isRight
                                    ? 'border-danger bg-danger-tint/40 text-danger'
                                    : 'bg-surface text-ink'
                              }`}
                            >
                              <bdi dir="ltr">{opt}</bdi>
                              {picked && isRight ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                      {chosen !== undefined ? (
                        <p className="text-xs sm:text-sm text-ink-muted pt-2 border-t border-border-hairline leading-relaxed">
                          {cp.explanationAr}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
                        <button
                          type="button"
                          disabled={safeCpIdx === 0}
                          onClick={() => goStudioCp(safeCpIdx - 1)}
                          className="studio-btn min-h-[40px] py-1.5 px-3.5 text-xs"
                        >
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>السابق</span>
                        </button>
                        <button
                          type="button"
                          disabled={safeCpIdx >= lessonCheckpoints.length - 1}
                          onClick={() => goStudioCp(safeCpIdx + 1)}
                          className={`studio-btn min-h-[40px] py-1.5 px-3.5 text-xs ${
                            isPassed && safeCpIdx < lessonCheckpoints.length - 1
                              ? 'studio-btn-primary'
                              : 'bg-surface'
                          }`}
                        >
                          <span>التالي</span>
                          <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border-hairline">
                    <span className="text-[11px] font-bold text-ink-muted">
                      اسمع العبارات من متحدثين أصليين على YouGlish:
                    </span>
                    <a
                      href={buildWorkbookYouGlishUrl(linkedLessonForVideo.correctFormEn)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-btn py-1 px-2.5 text-[11px] font-latin"
                    >
                      <bdi dir="ltr">{linkedLessonForVideo.correctFormEn}</bdi>
                      <ExternalLink className="h-3 w-3 text-primary" aria-hidden="true" />
                    </a>
                    {linkedLessonForVideo.vocabCards.slice(0, 2).map((vc) => (
                      <a
                        key={vc.id}
                        href={buildWorkbookYouGlishUrl(vc.wordEn)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="studio-btn py-1 px-2.5 text-[11px] font-latin"
                      >
                        <bdi dir="ltr">{vc.wordEn}</bdi>
                        <ExternalLink className="h-3 w-3 text-primary" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
                );
              })() : null}

              {/* Post-Video Comprehension Check ("ماذا فهمت من الفيديو؟") inside Video Studio (1-Question Stepper) */}
              <div
                data-tour="studio-comprehension"
                className="rounded-xl border border-primary-border/70 bg-surface p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm font-extrabold text-ink flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <span>اختبار الفهم بعد الفيديو — ليعرف معلمك ماذا فهمت ويحدّث خطتك</span>
                  </p>
                  <div className="flex items-center gap-2">
                    {comprehensionQs.length > 0 ? (
                      <span className="studio-badge bg-primary text-primary-foreground border-primary text-[11px] tabular-nums">
                        السؤال {Math.min(videoCompIdx, comprehensionQs.length - 1) + 1} من {comprehensionQs.length}
                      </span>
                    ) : null}
                    {savedVideoCheck ? (
                      <span className="studio-badge bg-success-tint text-success border-success-border text-[11px] tabular-nums">
                        آخر فحص: {savedVideoCheck.scorePct}%
                      </span>
                    ) : null}
                  </div>
                </div>

                {comprehensionQs.length > 0 ? (() => {
                  const safeCompIdx = Math.min(videoCompIdx, comprehensionQs.length - 1);
                  const cq = comprehensionQs[safeCompIdx];
                  if (!cq) return null;
                  const answeredThis = videoCompAnswers[cq.id] !== undefined;
                  return (
                    <div key={cq.id} className="space-y-3">
                      <AnimatedProgressBar
                        valuePct={((safeCompIdx + 1) / comprehensionQs.length) * 100}
                        label="تقدم اختبار الفهم بعد الفيديو"
                        heightClass="h-1.5"
                      />
                      <EnglishQuestionHeader
                        questionNumberLabel={`${safeCompIdx + 1}.`}
                        questionEn={cq.questionEn}
                        promptAr={cq.questionAr}
                        hintEn={cq.hintEn}
                        hintAr={cq.explanationAr}
                        audio={state?.settings.audio}
                        resetKey={`${activeResource.id}-${cq.id}`}
                        compact
                      />
                      <div dir="ltr" className="grid grid-cols-1 gap-2">
                        {cq.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              setVideoCompAnswers((prev) => ({
                                ...prev,
                                [cq.id]: oIdx,
                              }));
                              if (safeCompIdx < comprehensionQs.length - 1) {
                                setVideoCompIdx((prev) =>
                                  Math.min(comprehensionQs.length - 1, prev + 1),
                                );
                              }
                            }}
                            className={`studio-card-interactive min-h-[44px] p-3 text-xs sm:text-sm font-latin font-semibold text-start ${
                              videoCompAnswers[cq.id] === oIdx
                                ? 'is-selected border-primary bg-primary-tint/35'
                                : 'bg-surface'
                            }`}
                          >
                            <bdi dir="ltr">{opt}</bdi>
                          </button>
                        ))}
                      </div>
                      {comprehensionQs.length > 1 ? (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            disabled={safeCompIdx === 0}
                            onClick={() => setVideoCompIdx((prev) => Math.max(0, prev - 1))}
                            className="studio-btn min-h-[38px] py-1 px-3 text-xs"
                          >
                            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>السابق</span>
                          </button>
                          <button
                            type="button"
                            disabled={safeCompIdx >= comprehensionQs.length - 1}
                            onClick={() =>
                              setVideoCompIdx((prev) =>
                                Math.min(comprehensionQs.length - 1, prev + 1),
                              )
                            }
                            className={`studio-btn min-h-[38px] py-1 px-3 text-xs ${
                              answeredThis && safeCompIdx < comprehensionQs.length - 1
                                ? 'studio-btn-primary'
                                : 'bg-surface'
                            }`}
                          >
                            <span>التالي</span>
                            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })() : null}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={videoCompSummary}
                    onChange={(e) => setVideoCompSummary(e.target.value)}
                    placeholder="لخّص ما فهمته (مثال: We use is after my name)..."
                    className="studio-input min-h-[44px] text-xs sm:text-sm flex-1"
                  />
                  <button
                    type="button"
                    disabled={
                      videoCompBusy ||
                      comprehensionQs.some((q) => videoCompAnswers[q.id] === undefined)
                    }
                    onClick={async () => {
                      if (videoCompBusy || !state) return;
                      setVideoCompBusy(true);
                      try {
                        let right = 0;
                        const missedAr: string[] = [];
                        for (const q of comprehensionQs) {
                          if (videoCompAnswers[q.id] === q.correctIndex) right += 1;
                          else missedAr.push(q.questionAr);
                        }
                        const score =
                          comprehensionQs.length > 0
                            ? Math.round((right / comprehensionQs.length) * 100)
                            : 80;
                        const evalRes = await evaluatePostVideoUnderstandingWithAi({
                          videoTitleAr: activeResource.titleAr,
                          studentSummary: videoCompSummary,
                          quizScorePct: score,
                          missedQuestionsAr: missedAr,
                          state,
                        });
                        setVideoCompEval(evalRes);
                        if (onRecordPostVideoCheck) {
                          onRecordPostVideoCheck(
                            {
                              resourceId: activeResource.id,
                              videoTitleAr: activeResource.titleAr,
                              scorePct: evalRes.scorePct,
                              passed: evalRes.passed,
                              studentSummary: videoCompSummary.trim() || undefined,
                              teacherFeedbackAr: evalRes.teacherFeedbackAr,
                              completedAt: new Date().toISOString(),
                            },
                            evalRes.shouldAdaptSchedule
                              ? evalRes.recommendedPlanRequestAr
                              : undefined,
                          );
                        }
                      } finally {
                        setVideoCompBusy(false);
                      }
                    }}
                    className="studio-btn studio-btn-primary min-h-[44px] text-xs sm:text-sm py-2 px-4 shrink-0"
                  >
                    {videoCompBusy ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>جاري التقييم...</span>
                      </>
                    ) : (
                      <span>تقييم فهمي وتحديث الخطة</span>
                    )}
                  </button>
                </div>

                {videoCompEval ? (
                  <div
                    role="status"
                    className={`rounded-lg border p-3 text-xs sm:text-sm ${
                      videoCompEval.passed
                        ? 'border-success-border bg-success-tint/35 text-ink'
                        : 'border-warning-border bg-warning-tint/40 text-ink'
                    }`}
                  >
                    <p className="font-bold">
                      تقييم الفهم: {videoCompEval.scorePct}% — {videoCompEval.teacherFeedbackAr}
                    </p>
                  </div>
                ) : null}
              </div>

              <p className="text-xs text-ink-muted">
                ملاحظة: إذا منع صاحب الفيديو التشغيل المضمّن داخل الصفحة، اضغط على «فتح في يوتيوب» لمشاهدته في تبويب جديد ثم عد لتسجيل التقدم وحل الاختبار.
              </p>
            </div>
            ) : null}
          </div>
        </div>

        {/* Clean Notes & Playlist Details Below Enlarged Video */}
        <div className="w-full space-y-4">
          {activeResource.kind === 'playlist' &&
          activeResource.episodes &&
          activeResource.episodes.length > 0 ? (
            <div className="studio-card p-4 sm:p-5 space-y-4">
              {/* Episode Range Limit Editor */}
              <div className="space-y-3 border-b border-border-hairline pb-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h4 className="text-base font-bold text-ink">حد الحلقات القابل للتخصيص</h4>
                  </div>
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border tabular-nums">
                    <bdi dir="ltr">
                      {activeEpisodes.length} / {activeResource.episodes.length}
                    </bdi>{' '}
                    حلقة
                  </span>
                </div>

                {activeResource.recommendedEpisodes && activeResource.recommendedEpisodes.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleRestoreCuratedEpisodes}
                      aria-pressed={isCuratedMode}
                      className={`studio-btn min-h-[40px] text-xs py-1.5 px-3 ${
                        isCuratedMode ? 'is-selected' : ''
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>الحلقات المنتقاة ({activeResource.recommendedEpisodes.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleApplyPlaylistRange(
                          Number(rangeStartText) || 1,
                          Number(rangeEndText) || activeResource.episodes?.length || 1,
                        )
                      }
                      aria-pressed={!isCuratedMode}
                      className={`studio-btn min-h-[40px] text-xs py-1.5 px-3 ${
                        !isCuratedMode ? 'is-selected' : ''
                      }`}
                    >
                      <span>نطاق متسلسل (من — إلى)</span>
                    </button>
                  </div>
                ) : null}

                {/* Sequential From -> To Controls */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const totalEps = activeResource.episodes?.length ?? 1;
                    const s = Number.parseInt(rangeStartText, 10);
                    const endVal = Number.parseInt(rangeEndText, 10);
                    const safeStart = Number.isFinite(s) && s >= 1 ? Math.min(s, totalEps) : 1;
                    const safeEnd =
                      Number.isFinite(endVal) && endVal >= 1
                        ? Math.min(endVal, totalEps)
                        : totalEps;
                    handleApplyPlaylistRange(Math.min(safeStart, safeEnd), safeEnd);
                  }}
                  className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-end"
                >
                  <div>
                    <label
                      htmlFor="ep-range-start"
                      className="block text-xs font-bold text-ink-muted mb-1"
                    >
                      من الحلقة
                    </label>
                    <input
                      id="ep-range-start"
                      type="number"
                      min={1}
                      max={activeResource.episodes.length}
                      value={rangeStartText}
                      onChange={(e) => {
                        const rawVal = e.target.value;
                        setRangeStartText(rawVal);
                        if (!rawVal.trim()) return;
                        const parsed = Number(rawVal);
                        const endParsed = Number(rangeEndText);
                        const totalEps = activeResource.episodes?.length ?? 1;
                        if (
                          Number.isInteger(parsed) &&
                          parsed >= 1 &&
                          parsed <= totalEps &&
                          Number.isInteger(endParsed) &&
                          parsed <= endParsed
                        ) {
                          handleApplyPlaylistRange(parsed, endParsed);
                        }
                      }}
                      className="studio-input min-h-[44px] text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ep-range-end"
                      className="block text-xs font-bold text-ink-muted mb-1"
                    >
                      إلى الحلقة
                    </label>
                    <input
                      id="ep-range-end"
                      type="number"
                      min={1}
                      max={activeResource.episodes.length}
                      value={rangeEndText}
                      onChange={(e) => {
                        const rawVal = e.target.value;
                        setRangeEndText(rawVal);
                        if (!rawVal.trim()) return;
                        const parsed = Number(rawVal);
                        const startParsed = Number(rangeStartText);
                        const totalEps = activeResource.episodes?.length ?? 1;
                        if (
                          Number.isInteger(parsed) &&
                          parsed >= 1 &&
                          parsed <= totalEps &&
                          Number.isInteger(startParsed) &&
                          parsed >= startParsed
                        ) {
                          handleApplyPlaylistRange(startParsed, parsed);
                        }
                      }}
                      className="studio-input min-h-[44px] text-sm tabular-nums"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <button
                      type="submit"
                      className="studio-btn studio-btn-primary min-h-[44px] text-xs w-full"
                    >
                      تطبيق الحد
                    </button>
                  </div>
                </form>

                {/* Curated quick episode selector chips */}
                {isCuratedMode && activeResource.recommendedEpisodes ? (
                  <div className="space-y-1.5">
                    <p className="text-xs text-ink-muted">
                      اضغط لتضمين أو استبعاد أي حلقة من الحلقات المنتقاة:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {activeResource.recommendedEpisodes.map((idx) => {
                        const included = effectivePlaylistRange?.selectedEpisodes?.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleToggleCuratedEpisode(idx)}
                            aria-pressed={Boolean(included)}
                            className={`studio-btn min-h-[40px] text-xs py-1.5 px-3 tabular-nums ${
                              included ? 'is-selected' : ''
                            }`}
                          >
                            حلقة {idx}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Progress Bar for current episode slice */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-ink-muted">تقدم النطاق الحالي (تمت المشاهدة)</span>
                    <span className="text-primary tabular-nums">
                      <bdi dir="ltr">
                        {playlistSliceWatchedCount} / {activeEpisodes.length}
                      </bdi>{' '}
                      (<bdi dir="ltr">{playlistSliceProgressPct}%</bdi>)
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={playlistSliceProgressPct}
                    aria-label="نسبة الحلقات المشاهدة في النطاق"
                    className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${playlistSliceProgressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Episode Checklist */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="text-sm font-bold text-ink">قائمة الحلقات</h5>
                  <button
                    type="button"
                    onClick={() => setShowAllPlaylistEpisodes((prev) => !prev)}
                    className="studio-btn studio-btn-ghost min-h-[36px] py-1 px-2 text-xs font-bold text-primary"
                  >
                    {showAllPlaylistEpisodes
                      ? `عرض النطاق المحدد فقط (${activeEpisodes.length})`
                      : `عرض كل الحلقات (${activeResource.episodes.length})`}
                  </button>
                </div>

                <ul className="max-h-[28rem] overflow-y-auto space-y-2 pe-1">
                  {displayedPlaylistEpisodes.map((ep) => {
                    const isPlaying = currentEpisode?.index === ep.index;
                    const isWatched = watchedEpSet.has(ep.index);
                    const inActiveSlice = activeEpisodes.some((a) => a.index === ep.index);
                    return (
                      <li
                        key={ep.index}
                        className={`studio-card p-3 flex items-start justify-between gap-2.5 ${
                          isPlaying
                            ? 'is-selected'
                            : isWatched
                              ? 'is-completed'
                              : !inActiveSlice
                                ? 'bg-surface-muted border-dashed border-border-strong text-ink-muted'
                                : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedEpisodeIndex(ep.index)}
                          className="flex-1 text-start flex items-start gap-2.5 min-w-0 min-h-[40px]"
                        >
                          <span
                            className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold tabular-nums ${
                              isPlaying
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-surface text-ink border border-border-hairline'
                            }`}
                          >
                            {ep.index}
                          </span>
                          <div className="min-w-0 space-y-1">
                            <p className="text-xs sm:text-sm font-bold text-ink leading-snug">
                              {ep.titleAr ?? ep.title}
                            </p>
                            {ep.titleAr && ep.title !== ep.titleAr ? (
                              <p className="text-xs text-ink-muted truncate">{ep.title}</p>
                            ) : null}
                            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted tabular-nums">
                              <span>{ep.estMinutes} د</span>
                              {ep.isHighYield ? (
                                <span className="text-primary font-bold">عالية الأهمية</span>
                              ) : null}
                              {!inActiveSlice ? (
                                <span className="inline-flex items-center rounded-full border border-border-strong bg-surface px-2 py-0.5 text-[11px] font-bold text-ink-muted">
                                  خارج الحد الحالي
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleEpisodeWatched(activeResource.id, ep.index)}
                          aria-pressed={isWatched}
                          aria-label={
                            isWatched
                              ? `إلغاء تحديد الحلقة ${ep.index} كمشاهدة`
                              : `تحديد الحلقة ${ep.index} كتمت مشاهدتها`
                          }
                          className={`studio-btn shrink-0 min-h-[44px] sm:min-h-[40px] text-xs py-1.5 px-3 ${
                            isWatched ? 'is-selected' : 'bg-surface'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{isWatched ? 'تمت' : 'تمت المشاهدة'}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                {linkedQuiz && onSelectQuiz ? (
                  <button
                    type="button"
                    onClick={() => onSelectQuiz(linkedQuiz.id)}
                    className="studio-btn studio-btn-primary min-h-[44px] w-full text-sm mt-2"
                  >
                    <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>اختبرني على هذا الجزء ({linkedQuiz.titleAr})</span>
                  </button>
                ) : null}
              </div>
            </div>
          ) : activeResource.kind === 'playlist' ? (
            <div className="studio-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2">
                <ListVideo className="h-4 w-4 text-primary" aria-hidden="true" />
                <h4 className="text-base font-bold text-ink">قائمة تشغيل يوتيوب مخصصة</h4>
              </div>
              <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                هذه القائمة مضافة مباشرة من رابط يوتيوب؛ يمكنك تصفح الحلقات والتنقل بينها عبر أيقونة القائمة داخل نافذة المشغل، أو فتحها بالكامل في يوتيوب.
              </p>
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="studio-btn studio-btn-primary min-h-[44px] text-sm w-full"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>فتح قائمة التشغيل في يوتيوب</span>
              </a>
            </div>
          ) : (
            /* Single Video Panel: Custom Timestamp Range + Mega-Video Chapters/Segments */
            <div className="studio-card p-4 sm:p-5 space-y-4">
              <div className="space-y-3 border-b border-border-hairline pb-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h4 className="text-base font-bold text-ink">تحديد نطاق زمني مخصص (بالدقائق)</h4>
                  </div>
                  {activeResource.durationSec ? (
                    <span className="text-xs font-bold text-ink-muted tabular-nums">
                      المدة الكلية:{' '}
                      <bdi dir="ltr">{formatSecondsHMS(activeResource.durationSec)}</bdi>
                    </span>
                  ) : null}
                </div>

                <form onSubmit={handleApplyCustomTimeRange} className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="video-start-min"
                        className="block text-xs font-bold text-ink-muted mb-1"
                      >
                        دقيقة البداية
                      </label>
                      <input
                        id="video-start-min"
                        type="number"
                        min={0}
                        value={customStartMin}
                        onChange={(e) => setCustomStartMin(e.target.value)}
                        className="studio-input min-h-[44px] text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="video-end-min"
                        className="block text-xs font-bold text-ink-muted mb-1"
                      >
                        دقيقة النهاية
                      </label>
                      <input
                        id="video-end-min"
                        type="number"
                        min={1}
                        value={customEndMin}
                        onChange={(e) => setCustomEndMin(e.target.value)}
                        className="studio-input min-h-[44px] text-sm tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      className="studio-btn studio-btn-primary min-h-[44px] text-xs sm:text-sm flex-1"
                    >
                      تطبيق النطاق الزمني
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickChunkMinutes(45)}
                      className="studio-btn min-h-[44px] text-xs py-1.5 px-3 tabular-nums"
                    >
                      +45 د
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickChunkMinutes(60)}
                      className="studio-btn min-h-[44px] text-xs py-1.5 px-3 tabular-nums"
                    >
                      +60 د
                    </button>
                    <button
                      type="button"
                      onClick={handleResetVideoRange}
                      aria-label="إعادة ضبط النطاق الزمني"
                      className="studio-btn studio-btn-ghost min-h-[44px] min-w-[44px] text-xs p-2"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Segments List (for 100-hour video 5CiVaKCswRw or any segmented video) */}
              {segmentsList.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                      <h5 className="text-sm font-bold text-ink">فصول ومقاطع الفيديو ({segmentsList.length})</h5>
                    </div>
                    <span className="text-xs font-bold text-primary tabular-nums">
                      <bdi dir="ltr">
                        {segmentsWatchedCount} / {segmentsList.length}
                      </bdi>{' '}
                      (<bdi dir="ltr">{segmentsProgressPct}%</bdi>)
                    </span>
                  </div>

                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={segmentsProgressPct}
                    aria-label="تقدم مقاطع الفيديو"
                    className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle"
                  >
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${segmentsProgressPct}%` }}
                    />
                  </div>

                  <ul className="max-h-[26rem] overflow-y-auto space-y-2 pe-1">
                    {segmentsList.map((seg) => {
                      const isActiveSeg =
                        effectiveTimeRange?.segmentId === seg.id ||
                        (effectiveTimeRange?.startSec === seg.startSec &&
                          effectiveTimeRange?.endSec === seg.endSec);
                      const isWatched = watchedSegSet.has(seg.id);
                      return (
                        <li
                          key={seg.id}
                          className={`studio-card p-3 flex items-start justify-between gap-2.5 ${
                            isActiveSeg ? 'is-selected' : isWatched ? 'is-completed' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectSegment(seg)}
                            className="flex-1 text-start space-y-1 min-w-0 min-h-[40px]"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="studio-badge bg-surface-muted text-ink border-border-hairline tabular-nums">
                                <bdi dir="ltr">
                                  {formatSecondsHMS(seg.startSec)} – {formatSecondsHMS(seg.endSec)}
                                </bdi>
                              </span>
                              {seg.focusTagAr ? (
                                <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                                  {seg.focusTagAr}
                                </span>
                              ) : null}
                            </div>
                            <p className="text-xs sm:text-sm font-bold text-ink leading-snug">
                              {seg.titleAr}
                            </p>
                            {seg.descriptionAr ? (
                              <p className="text-xs text-ink-muted line-clamp-2">
                                {seg.descriptionAr}
                              </p>
                            ) : null}
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleSegmentWatched(activeResource.id, seg.id)}
                            aria-pressed={isWatched}
                            className={`studio-btn shrink-0 min-h-[44px] sm:min-h-[40px] text-xs py-1.5 px-3 ${
                              isWatched ? 'is-selected' : ''
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isWatched ? 'تمت' : 'تمت المشاهدة'}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <div className="rounded-xl bg-surface-muted/60 border border-border-hairline p-3.5 space-y-2 text-xs sm:text-sm text-ink-muted">
                  <p className="font-bold text-ink">نصيحة المشاهدة الفعّالة لتعلم الإنجليزية:</p>
                  <ul className="list-disc ps-5 space-y-1">
                    <li>شاهد المقطع مع تدوين ٣ جمل جاهزة بصوت مسموع (لا تكتفِ بالقراءة الصامتة).</li>
                    <li>أوقف الفيديو بعد كل جملة أو سؤال وحاول الرد بصوتك خلال ٣٠-٤٥ ثانية.</li>
                    <li>بعد الانتهاء، اضغط «اختبرني على هذا الجزء» أو جرّب المعلم الذكي AI لتثبيت التراكيب فوراً.</li>
                  </ul>
                </div>
              )}

              {linkedQuiz && onSelectQuiz ? (
                <button
                  type="button"
                  onClick={() => onSelectQuiz(linkedQuiz.id)}
                  className="studio-btn studio-btn-primary min-h-[44px] w-full text-sm"
                >
                  <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>اختبرني على هذا الجزء ({linkedQuiz.titleAr})</span>
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
        </>
      ) : null}
    </section>
  );
}

export default YouTubeStudio;
