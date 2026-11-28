import { describe, expect, it, vi } from 'vitest';
import {
  CURRICULUM_RESOURCES,
  DEFAULT_USER_SETTINGS,
} from '@/data/curriculum';
import { INTERACTIVE_LESSONS, PHONETIC_DRILLS } from '@/data/lessons';
import { hydrateCloudState, reconcileStates } from '@/utils/cloudSync';
import {
  analyzeAndPlaceTeacherResourceWithAi,
  askBeeAssistant,
  buildLocalAiSourceAndLessonRecommendation,
  buildRoleWelcomeSummaryAr,
  buildUnifiedTutorSystemPrompt,
  generateLocalCoachReply,
  isFoundationalZeroBeginner,
  rankSourcesAndPickNextLessonWithAi,
} from '@/utils/aiTutor';
import { createLiveVoiceController } from '@/utils/liveVoiceEngine';
import {
  Rating,
  SMART_PLACEMENT_QUESTIONS,
  State,
  acknowledgeTeacherDirective,
  adaptScheduleToProgress,
  addCustomResource,
  addTeacherChatMessage,
  analyzeProgressAndEvolvePlan,
  analyzeWeakSpots,
  applyAiBrainPlanChanges,
  applyPlanEvolution,
  applySettingsAndReschedule,
  applyStreakFreezeIfNeeded,
  applyTeacherDirectiveToState,
  createFsrsCardRecord,
  createInitialAppState,
  createTeacherDirective,
  evaluatePlacementAndReorderPlan,
  generateSchedule,
  generateWeeklyGrowthReport,
  getCurrentStreakDays,
  getDaySummaries,
  getDueFsrsCards,
  getFluencyRoadmapProgress,
  getLearnerProgressReport,
  getMaxDailyCapacityMinutes,
  getRecommendedTrackIdsForPlan,
  getResourcePlanFit,
  getScheduleMetrics,
  getSlotCapacities,
  getStudyDates,
  isCapstoneUnlocked,
  isCheckpointUnlocked,
  isLessonUnlocked,
  markSegmentWatched,
  mergeStudyTelemetry,
  rebalancePlanMicroCadence,
  recordActiveStudySeconds,
  recordAiLessonVerification,
  recordCapstoneExamProgress,
  recordChallengeCompletion,
  recordCheckpointProgress,
  recordExternalPlatformVisit,
  recordLearnerMemoryError,
  recordPostVideoComprehension,
  recordPronunciationScore,
  recordQuizResult,
  recordSiteActivityEvent,
  recordVideoWatchProgress,
  recordVoiceSessionTelemetry,
  reorderPlanByLiveProgress,
  rescheduleOnDelay,
  reviewFsrsCardInState,
  sanitizeStudyTelemetry,
  saveLessonDraft,
  scheduleFsrsReview,
  scoreResourceForPlan,
  setDailyMood,
  switchTodayLessonByPreference,
  toggleBookReadStatus,
  toggleEpisodeWatched,
  toggleLessonCompleted,
  toggleStrictStepLock,
  toggleTaskStatus,
  toggleVocabMastered,
  updateAudioSettings,
  updateLessonStageGate,
  updatePlaylistLimit,
  updateSettingsAndRebalance,
  updateStudentPresenceState,
  updateVideoTimeLimit,
  upsertFsrsCardInState,
} from '@/utils/scheduler';
import {
  buildTeacherSummaryTextAr,
  generateTeacherProgressPdfBlob,
} from '@/utils/workbookPdf';
import {
  CURATED_EXTERNAL_CHANNELS,
  FREE_ENGLISH_BOOKS_LIBRARY,
  getLessonTeacherPrescription,
} from '@/data/learningLibrary';
import {
  STORAGE_KEY,
  exportBackupJson,
  importBackupJson,
  loadAppState,
  resetAppState,
  saveAppState,
  type StorageLike,
} from '@/utils/storage';
import type {
  AiBrainPlanDecision,
  AppState,
  EnglishLevel,
  LearningGoal,
  VideoResource,
} from '@/types/coach';

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, val) => {
      store.set(key, val);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe('Date helpers & slot capacities', () => {
  it('builds study dates from startDate up to the day before interviewDate', () => {
    const dates = getStudyDates('2026-11-28', '2026-12-05');
    expect(dates).toEqual([
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
    ]);
  });

  it('scales slot capacities proportionally when dailyHours changes', () => {
    const caps4h = getSlotCapacities(4);
    expect(
      caps4h.morning1 + caps4h.morning2 + caps4h.evening1 + caps4h.evening2,
    ).toBe(240);

    const capsCustom = getSlotCapacities(6, {
      morning1: 60,
      morning2: 60,
      evening1: 120,
      evening2: 120,
    });
    expect(capsCustom).toEqual({
      morning1: 60,
      morning2: 60,
      evening1: 120,
      evening2: 120,
    });
  });
});

describe('Initial schedule generation', () => {
  it('generates a balanced 28-day personal academy plan matching 3 dailyHours and recommended tracks only', () => {
    const state = createInitialAppState();
    const summaries = getDaySummaries(state);

    expect(summaries).toHaveLength(28);
    expect(summaries[0].date).toBe('2026-11-28');
    expect(summaries[0].dayNameAr).toBe('السبت');
    expect(summaries[27].date).toBe('2026-12-25');

    // Every day has tasks and stays comfortably within 3 hours/day (180 min, or <= 1.15x buffer)
    const maxAllowed = getMaxDailyCapacityMinutes(state.settings.dailyHours);
    for (const day of summaries) {
      expect(day.totalMinutes).toBeGreaterThan(0);
      expect(day.totalMinutes).toBeLessThanOrEqual(maxAllowed);
    }

    expect(state.settings.userName).toBe('حسام');
    expect(state.settings.learningGoal).toBe('daily_fluency');
    expect(state.settings.pacePreset).toBe('balanced');
    expect(state.settings.audio?.accent).toBe('en-US');

    // Recommended tracks are active across Weeks 1–4; optional career/full tracks are excluded by default
    const resourceIds = new Set(state.tasks.map((t) => t.resourceId));
    expect(resourceIds.has('res-zamerican-phonetics')).toBe(true);
    expect(resourceIds.has('res-zamerican-grammar')).toBe(true);
    expect(resourceIds.has('res-zamerican-listening')).toBe(true);
    expect(resourceIds.has('res-bbc-tim-pronunciation')).toBe(true);
    expect(resourceIds.has('res-bbc-6min-english')).toBe(true);
    expect(resourceIds.has('res-murad-highyield')).toBe(true);
    expect(resourceIds.has('res-zamerican-conversation')).toBe(true);
    expect(resourceIds.has('res-ahmad-yaghi-100h')).toBe(true);
    expect(resourceIds.has('res-vanessa-speakwithme')).toBe(true);
    expect(resourceIds.has('res-sondos-interview')).toBe(false);
    expect(resourceIds.has('res-murad-l2-full')).toBe(false);

    // Also supports 7-day intensive mode cleanly
    const intensive = createInitialAppState({
      targetDate: '2026-12-05',
      dailyHours: 7,
      pacePreset: 'intensive',
    });
    expect(getDaySummaries(intensive)).toHaveLength(7);
  });

  it('adapts proportionally when the user has fewer or more days before targetDate', () => {
    const shortTasks = generateSchedule({
      ...DEFAULT_USER_SETTINGS,
      startDate: '2026-12-02',
      targetDate: '2026-12-05',
    });
    const shortDates = new Set(shortTasks.map((t) => t.scheduledDate));
    expect(
      Array.from(shortDates).every(
        (d) => d >= '2026-12-02' && d <= '2026-12-04',
      ),
    ).toBe(true);

    const longTasks = generateSchedule({
      ...DEFAULT_USER_SETTINGS,
      startDate: '2026-11-28',
      targetDate: '2026-12-08',
    });
    const longDates = new Set(longTasks.map((t) => t.scheduledDate));
    expect(longDates.has('2026-12-07')).toBe(true);
    expect(longDates.has('2026-12-08')).toBe(false);
  });
});

describe('Playlist episode limits & video timestamp ranges', () => {
  it('updates playlist limit from 8 episodes down to 5 and up to 15 while preserving completed episodes', () => {
    let state = createInitialAppState({
      activeTrackIds: [
        ...DEFAULT_USER_SETTINGS.activeTrackIds,
        'res-murad-l2-full',
      ],
    });

    // Default limit on res-murad-l2-full is 3..10 (8 episodes)
    const initialEpisodes = state.tasks
      .filter((t) => t.resourceId === 'res-murad-l2-full')
      .flatMap((t) => t.episodeRange?.selectedEpisodes ?? []);
    expect(initialEpisodes).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);

    // Watch episodes 3, 4, 5 (and episode 6 partial)
    state = toggleEpisodeWatched(state, 'res-murad-l2-full', 3, true);
    state = toggleEpisodeWatched(state, 'res-murad-l2-full', 4, true);
    state = toggleEpisodeWatched(state, 'res-murad-l2-full', 5, true);

    // Shrink from 8 episodes (3..10) down to 5 episodes (3..7)
    const shrunk = updatePlaylistLimit(state, 'res-murad-l2-full', {
      startEpisode: 3,
      endEpisode: 7,
    });
    state = shrunk.state;

    const shrunkSlices = state.tasks.filter(
      (t) => t.resourceId === 'res-murad-l2-full',
    );
    const shrunkEps = shrunkSlices.flatMap(
      (t) => t.episodeRange?.selectedEpisodes ?? [],
    );
    expect(shrunkEps).toEqual([3, 4, 5, 6, 7]);
    const completedAfterShrink = shrunkSlices.flatMap(
      (t) => t.completedEpisodes,
    );
    expect(completedAfterShrink).toEqual([3, 4, 5]);
    expect(shrunkSlices[0].status).toBe('in_progress');

    // Watch episode 6 as well -> first slice [3,4,5,6] becomes completed
    state = toggleEpisodeWatched(state, 'res-murad-l2-full', 6, true);
    expect(
      state.tasks.filter((t) => t.resourceId === 'res-murad-l2-full')[0].status,
    ).toBe('completed');

    // Expand up to 15 episodes (3..17)
    const expanded = updatePlaylistLimit(state, 'res-murad-l2-full', {
      startEpisode: 3,
      endEpisode: 17,
    });
    state = expanded.state;

    const expandedSlices = state.tasks.filter(
      (t) => t.resourceId === 'res-murad-l2-full',
    );
    const expandedEps = expandedSlices.flatMap(
      (t) => t.episodeRange?.selectedEpisodes ?? [],
    );
    expect(expandedEps).toHaveLength(15);
    expect(expandedEps[0]).toBe(3);
    expect(expandedEps[expandedEps.length - 1]).toBe(17);

    // Completed episodes [3, 4, 5, 6] MUST remain preserved!
    expect(state.watchedEpisodes['res-murad-l2-full']).toEqual([3, 4, 5, 6]);
    expect(expandedSlices.flatMap((t) => t.completedEpisodes)).toEqual([
      3, 4, 5, 6,
    ]);
  });

  it('respects video timestamp startSec..endSec limits and preserves watched segments', () => {
    let state = createInitialAppState({
      activeTrackIds: [
        ...DEFAULT_USER_SETTINGS.activeTrackIds,
        'res-ahmad-yaghi-100h',
      ],
    });

    const ahmadTask = state.tasks.find(
      (t) => t.resourceId === 'res-ahmad-yaghi-100h',
    );
    expect(ahmadTask).toBeDefined();
    expect(ahmadTask?.videoSegment?.startSec).toBe(35920);
    expect(ahmadTask?.videoSegment?.endSec).toBe(39220);
    expect(ahmadTask?.estMinutes).toBe(55);

    // Mark segment watched, then switch to another segment and switch back
    state = markSegmentWatched(
      state,
      'res-ahmad-yaghi-100h',
      'ay-speaking-a1',
      true,
    );
    expect(
      state.tasks.find((t) => t.resourceId === 'res-ahmad-yaghi-100h')?.status,
    ).toBe('completed');

    const updated = updateVideoTimeLimit(state, 'res-ahmad-yaghi-100h', {
      startSec: 130898,
      endSec: 134498,
      segmentId: 'ay-sentence-analysis',
      titleAr: 'تحليل الجملة: كيف تركب جملة سليمة بلا تردد (60 دقيقة)',
    });
    const newTask = updated.state.tasks.find(
      (t) => t.resourceId === 'res-ahmad-yaghi-100h',
    );
    expect(newTask?.estMinutes).toBe(60);
    expect(newTask?.videoSegment?.startSec).toBe(130898);
    expect(newTask?.status).toBe('pending');
    expect(updated.state.watchedSegments['res-ahmad-yaghi-100h']).toContain(
      'ay-speaking-a1',
    );
  });
});

describe('Smart Delay & Auto-Rescheduler', () => {
  it('delays a single task forward without exceeding dailyHours * 1.15', () => {
    const initial = createInitialAppState();
    const targetTask = initial.tasks.find(
      (t) => t.dayIndex === 1 && t.kind === 'practice',
    )!;
    expect(targetTask.scheduledDate).toBe('2026-11-28');

    const result = rescheduleOnDelay(initial, {
      mode: 'delay_task',
      taskId: targetTask.id,
      reasonAr: 'ظرف عائلي طارئ',
    });

    expect(result.shiftedTasksCount).toBeGreaterThanOrEqual(1);
    expect(result.compressionMode).toBe(false);
    expect(result.overCapacityWarning).toBe(false);
    expect(result.rescheduleSummary).toContain('السبب: ظرف عائلي طارئ');

    const moved = result.state.tasks.find((t) => t.id === targetTask.id)!;
    expect(moved.scheduledDate > '2026-11-28').toBe(true);
    expect(moved.status).toBe('delayed');
    expect(moved.delayCount).toBe(1);
    expect(moved.originalScheduledDate).toBe('2026-11-28');

    const maxAllowed = getMaxDailyCapacityMinutes(
      result.state.settings.dailyHours,
    );
    for (const day of getDaySummaries(result.state)) {
      expect(day.totalMinutes).toBeLessThanOrEqual(maxAllowed);
    }
  });

  it('shifts an entire missed day onto remaining days within 1.15x daily capacity', () => {
    const initial = createInitialAppState();
    const day1Count = initial.tasks.filter(
      (t) => t.scheduledDate === '2026-11-28',
    ).length;
    expect(day1Count).toBeGreaterThan(0);

    const result = rescheduleOnDelay(initial, {
      mode: 'delay_day',
      dayIndex: 1,
      date: '2026-11-28',
    });

    expect(result.shiftedTasksCount).toBeGreaterThanOrEqual(day1Count);
    expect(result.compressionMode).toBe(false);
    expect(result.overCapacityWarning).toBe(false);

    // No incomplete tasks remain on 2026-11-28
    const remainingOnDay1 = result.state.tasks.filter(
      (t) => t.scheduledDate === '2026-11-28' && t.status !== 'completed',
    );
    expect(remainingOnDay1).toHaveLength(0);

    // All remaining days respect dailyHours * 1.15
    const maxAllowed = getMaxDailyCapacityMinutes(
      result.state.settings.dailyHours,
    );
    for (const day of getDaySummaries(result.state)) {
      if (day.date > '2026-11-28') {
        expect(day.totalMinutes).toBeLessThanOrEqual(maxAllowed);
      }
    }
  });

  it('auto-detects overdue incomplete tasks prior to currentDate while keeping completed ones in place', () => {
    let state = createInitialAppState();
    const day1Tasks = state.tasks.filter((t) => t.dayIndex === 1);
    // Complete first task on Day 1, leave the rest incomplete
    state = toggleTaskStatus(state, day1Tasks[0].id, 'completed');

    // Simulate moving clock forward to Day 3 (2026-11-30)
    const result = rescheduleOnDelay(state, {
      mode: 'auto_overdue',
      currentDate: '2026-11-30',
    });

    expect(result.shiftedTasksCount).toBeGreaterThan(0);
    expect(result.state.settings.currentDate).toBe('2026-11-30');
    expect(result.rescheduleSummary).toContain('إعادة جدولة');

    // Completed task stays on 2026-11-28
    const keptCompleted = result.state.tasks.find(
      (t) => t.id === day1Tasks[0].id,
    )!;
    expect(keptCompleted.status).toBe('completed');
    expect(keptCompleted.scheduledDate).toBe('2026-11-28');

    // Zero incomplete tasks remain prior to 2026-11-30
    const overdueAfter = result.state.tasks.filter(
      (t) => t.status !== 'completed' && t.scheduledDate < '2026-11-30',
    );
    expect(overdueAfter).toHaveLength(0);
  });

  it('activates Emergency Compression Mode near targetDate, preserving critical tasks & quizzes and trimming optional/normal load', () => {
    // Enable all optional tracks + simulate reaching 2026-12-24 (only 2 days left before 2026-12-26!) with nothing completed
    const state = createInitialAppState({
      activeTrackIds: CURRICULUM_RESOURCES.map((r) => r.id),
      currentDate: '2026-11-28',
    });

    const criticalIdsBefore = state.tasks
      .filter((t) => t.priority === 'critical' || t.kind === 'quiz')
      .filter((t) => t.id.startsWith('task-quiz-quiz-day') || t.priority === 'critical')
      .map((t) => t.id);

    const result = rescheduleOnDelay(state, {
      mode: 'auto_overdue',
      currentDate: '2026-12-24',
    });

    expect(result.compressionMode).toBe(true);
    expect(result.trimmedTasksCount).toBeGreaterThan(0);
    expect(result.rescheduleSummary).toContain('وضع الضغط الطارئ');

    const remainingIds = new Set(result.state.tasks.map((t) => t.id));
    // Every single critical task & all core daily quizzes MUST survive compression
    for (const id of criticalIdsBefore) {
      expect(remainingIds.has(id)).toBe(true);
    }

    // Optional tracks (40-episode full Murad & Sondos optional interview) should have been trimmed first
    expect(remainingIds.has('task-vid-res-sondos-interview')).toBe(false);
    expect(remainingIds.has('task-slice-res-murad-l2-full-1')).toBe(false);
  });

  it('raises overCapacityWarning when even critical tasks exceed remaining dailyHours * 1.15', () => {
    const state = createInitialAppState({
      dailyHours: 1.5, // 90m/day, max 104m/day
      currentDate: '2026-12-25', // Last day before targetDate 2026-12-26!
    });

    const result = rescheduleOnDelay(state, {
      mode: 'auto_overdue',
      currentDate: '2026-12-25',
    });

    expect(result.compressionMode).toBe(true);
    expect(result.overCapacityWarning).toBe(true);
    expect(result.rescheduleSummary).toContain('تنبيه');
  });

  it('handles delaying a task on the final study day and sequential multi-day delays cleanly', () => {
    const initial = createInitialAppState();
    const lastDayTask = initial.tasks.find(
      (t) => t.scheduledDate === '2026-12-25' && t.kind === 'practice',
    )!;

    const finalDayDelay = rescheduleOnDelay(initial, {
      mode: 'delay_task',
      taskId: lastDayTask.id,
    });
    const stayed = finalDayDelay.state.tasks.find(
      (t) => t.id === lastDayTask.id,
    )!;
    expect(stayed.scheduledDate).toBe('2026-12-25');
    expect(stayed.status).toBe('delayed');
    expect(stayed.delayCount).toBe(1);

    // Sequential multi-day delays under 7-day intensive mode: miss Day 1, then advance to Day 4 and miss Day 4
    const intensive = createInitialAppState({
      targetDate: '2026-12-05',
      dailyHours: 6,
      pacePreset: 'intensive',
    });
    const afterDay1 = rescheduleOnDelay(intensive, {
      mode: 'delay_day',
      dayIndex: 1,
      date: '2026-11-28',
    });
    const afterDay4 = rescheduleOnDelay(afterDay1.state, {
      mode: 'delay_day',
      dayIndex: 4,
      date: '2026-12-01',
      currentDate: '2026-12-01',
    });
    expect(afterDay4.compressionMode).toBe(true);
    expect(afterDay4.trimmedTasksCount).toBeGreaterThan(0);
    expect(afterDay4.state.rescheduleHistory.length).toBe(2);
    expect(
      afterDay4.state.tasks.filter(
        (t) => t.status !== 'completed' && t.scheduledDate < '2026-12-02',
      ),
    ).toHaveLength(0);
  });
});

describe('Partial progress, quizzes, custom resources, and metrics', () => {
  it('preserves partial episode & quiz progress across settings rebalance', () => {
    let state = createInitialAppState();
    const muradSlice1 = state.tasks.find(
      (t) => t.resourceId === 'res-murad-highyield' && t.kind === 'playlist_slice',
    )!;
    const firstEp = muradSlice1.episodeRange!.selectedEpisodes![0];

    state = toggleEpisodeWatched(state, 'res-murad-highyield', firstEp, true);
    const partialSlice = state.tasks.find((t) => t.id === muradSlice1.id)!;
    expect(partialSlice.status).toBe('in_progress');
    expect(partialSlice.completedEpisodes).toEqual([firstEp]);
    expect(partialSlice.completedMinutes).toBeGreaterThan(0);

    state = recordQuizResult(state, {
      quizId: 'quiz-day1-foundations-pronunciation',
      completed: true,
      bestScorePct: 88,
      lastScorePct: 88,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-28T20:00:00Z',
      wrongQuestionIds: ['q1-4'],
    });

    const quizTask = state.tasks.find(
      (t) => t.quizId === 'quiz-day1-foundations-pronunciation' && t.kind === 'quiz',
    )!;
    expect(quizTask.status).toBe('completed');

    // Change dailyHours and verify partial episodes & quiz completion survive
    const rebalanced = updateSettingsAndRebalance(state, { dailyHours: 8 });
    const afterMurad = rebalanced.state.tasks.find(
      (t) => t.id === muradSlice1.id,
    )!;
    expect(afterMurad.completedEpisodes).toContain(firstEp);
    expect(afterMurad.status).toBe('in_progress');

    const afterQuiz = rebalanced.state.tasks.find((t) => t.id === quizTask.id)!;
    expect(afterQuiz.status).toBe('completed');

    const metrics = getScheduleMetrics(rebalanced.state);
    expect(metrics.averageQuizScorePct).toBe(88);
    expect(metrics.completedQuizzesCount).toBe(1);
    expect(metrics.daysUntilInterview).toBe(29);
    expect(metrics.xpPoints).toBeGreaterThanOrEqual(40);
  });

  it('tracks interactive lessons, vocab flashcards, pronunciation scores, audio preferences, and XP cleanly', () => {
    let state = createInitialAppState();
    expect(state.settings.audio?.voicePreference).toBe('female');
    expect(state.strictStepLock).toBe(true);
    expect(state.aiVerifiedLessons).toEqual({});

    state = toggleLessonCompleted(state, 'lesson-1-alphabet-greetings', true);
    expect(state.completedLessonIds).toEqual(['lesson-1-alphabet-greetings']);
    expect(state.xpPoints).toBe(35);

    state = toggleVocabMastered(state, 'v-d1-1', true);
    expect(state.masteredVocabIds).toEqual(['v-d1-1']);
    expect(state.xpPoints).toBe(45);

    state = recordPronunciationScore(state, 'ph-p-b', 88);
    expect(state.pronunciationScores?.['ph-p-b']).toBe(88);
    expect(state.xpPoints).toBe(60);

    state = updateAudioSettings(state, {
      accent: 'en-GB',
      rate: 0.7,
      voicePreference: 'female',
      preferredVoiceName: 'Microsoft Sonia Online (Natural)',
    });
    expect(state.settings.audio?.accent).toBe('en-GB');
    expect(state.settings.audio?.rate).toBe(0.7);
    expect(state.settings.audio?.voicePreference).toBe('female');
    expect(state.settings.audio?.preferredVoiceName).toBe(
      'Microsoft Sonia Online (Natural)',
    );
  });

  it('adds a custom YouTube video and schedules it cleanly', () => {
    const state = createInitialAppState();
    const customVideo: VideoResource = {
      id: 'custom-vid-1',
      kind: 'video',
      track: 'custom',
      titleAr: 'فيديو إضافي مخصص للمقابلة التقنية',
      channel: 'Custom Channel',
      category: 'custom',
      descriptionAr: 'فيديو أضافه المستخدم للمراجعة.',
      youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      videoId: 'dQw4w9WgXcQ',
      estMinutes: 15,
      dayHint: 3,
      slotHint: 'evening2',
      priority: 'high',
    };

    const res = addCustomResource(state, customVideo);
    expect(res.state.customResources).toHaveLength(1);
    expect(res.state.settings.activeTrackIds).toContain('custom-vid-1');
    expect(
      res.state.tasks.some((t) => t.resourceId === 'custom-vid-1'),
    ).toBe(true);
  });

  it('overrides curated selectedEpisodes on res-murad-highyield when user sets contiguous start..end range', () => {
    let state = createInitialAppState();
    state = toggleEpisodeWatched(state, 'res-murad-highyield', 3, true);
    state = toggleEpisodeWatched(state, 'res-murad-highyield', 6, true);

    const updated = updatePlaylistLimit(state, 'res-murad-highyield', {
      startEpisode: 3,
      endEpisode: 7,
    });
    const eps = updated.state.tasks
      .filter((t) => t.resourceId === 'res-murad-highyield')
      .flatMap((t) => t.episodeRange?.selectedEpisodes ?? []);
    expect(eps).toEqual([3, 4, 5, 6, 7]);
    const completed = updated.state.tasks
      .filter((t) => t.resourceId === 'res-murad-highyield')
      .flatMap((t) => t.completedEpisodes);
    expect(completed).toEqual([3, 6]);
  });
});

describe('Storage & Backup JSON persistence', () => {
  it('saves, loads, and resets AppState in localStorage safely', () => {
    const storage = createMemoryStorage();
    let state: AppState = createInitialAppState({ studentName: 'سارة' });
    state = toggleTaskStatus(state, state.tasks[0].id, 'completed');

    expect(saveAppState(state, storage)).toBe(true);
    expect(storage.store.has(STORAGE_KEY)).toBe(true);

    const loaded = loadAppState(storage);
    expect(loaded.settings.studentName).toBe('سارة');
    expect(loaded.tasks[0].status).toBe('completed');

    // Corrupted JSON gracefully falls back to clean default state
    storage.setItem(STORAGE_KEY, '{corrupted json');
    const fallback = loadAppState(storage);
    expect(fallback.tasks.length).toBeGreaterThan(0);
    expect(fallback.settings.startDate).toBe('2026-11-28');

    const reset = resetAppState(storage);
    expect(reset.tasks.every((t) => t.status === 'pending')).toBe(true);
  });

  it('migrates legacy v1 stored state cleanly to v2 Hossam academy schema', () => {
    const storage = createMemoryStorage();
    const legacyPayload = {
      version: 1,
      settings: {
        studentName: 'حسام',
        interviewType: 'general',
        interviewDate: '2026-12-06',
        startDate: '2026-11-28',
        currentDate: '2026-11-27',
        dailyHours: 6,
        activeTrackIds: ['res-clinic-basics', 'res-murad-highyield'],
        playlistLimits: {},
        videoTimeLimits: {},
      },
      customResources: [],
      tasks: [],
      watchedEpisodes: { 'res-murad-highyield': [3, 4] },
      watchedSegments: {},
      quizProgress: {},
      rescheduleHistory: [],
      updatedAt: '2026-11-27T10:00:00Z',
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(legacyPayload));

    const migrated = loadAppState(storage);
    expect(migrated.version).toBe(6);
    expect(migrated.strictStepLock).toBe(true);
    expect(migrated.settings.masteryMode).toBe(true);
    expect(migrated.aiVerifiedLessons).toEqual({});
    expect(migrated.settings.userName).toBe('حسام');
    expect(migrated.settings.learningGoal).toBe('daily_fluency');
    expect(migrated.settings.targetDate).toBe('2026-12-06');
    expect(migrated.settings.aiTutor.providerId).toBe('auto');
    expect(migrated.watchedEpisodes['res-murad-highyield']).toEqual([3, 4]);
    expect(migrated.tasks.length).toBeGreaterThan(10);
  });

  it('exports and imports backup JSON with validation', () => {
    const storage = createMemoryStorage();
    let state = createInitialAppState({ dailyHours: 6 });
    state = toggleEpisodeWatched(state, 'res-zamerican-listening', 2, true);
    state = recordQuizResult(state, {
      quizId: 'quiz-day2-tenses-sentence-building',
      completed: true,
      bestScorePct: 92,
      lastScorePct: 92,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-29T18:00:00Z',
      wrongQuestionIds: [],
    });

    const json = exportBackupJson(state);
    const imported = importBackupJson(json, storage);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.settings.dailyHours).toBe(6);
      expect(imported.state.watchedEpisodes['res-zamerican-listening']).toEqual([
        2,
      ]);
      expect(
        imported.state.quizProgress['quiz-day2-tenses-sentence-building']
          .bestScorePct,
      ).toBe(92);
    }

    const badJson = importBackupJson('not json', storage);
    expect(badJson.ok).toBe(false);
    if (!badJson.ok) {
      expect(badJson.errorAr).toContain('صيغة JSON');
    }

    const emptyJson = importBackupJson('   ', storage);
    expect(emptyJson.ok).toBe(false);
  });
});

describe('V4 sequential step-locking, AI lesson verification, and CEFR progress', () => {
  it('provides 12 complete sequential lessons starting at A0 with tapBuilder, audioMatch, and AI gate fields', () => {
    expect(INTERACTIVE_LESSONS).toHaveLength(12);
    expect(INTERACTIVE_LESSONS.map((l) => l.orderIndex)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
    expect(INTERACTIVE_LESSONS.map((l) => l.cefrLevel)).toEqual([
      'A0', 'A0', 'A0', 'A0',
      'A1', 'A1', 'A1',
      'A2', 'A2', 'A2',
      'B1', 'B1',
    ]);

    for (const lesson of INTERACTIVE_LESSONS) {
      expect(lesson.vocabCards.length).toBeGreaterThanOrEqual(4);
      expect(lesson.speakingPhrases.length).toBeGreaterThanOrEqual(2);
      expect(lesson.tapBuilderTask).toBeDefined();
      const targetWords = lesson.tapBuilderTask!.targetSentenceEn.split(/\s+/);
      for (const word of targetWords) {
        expect(lesson.tapBuilderTask!.wordBank).toContain(word);
      }
      expect(lesson.audioMatchTask).toBeDefined();
      expect(lesson.audioMatchTask!.options.length).toBeGreaterThanOrEqual(4);
      expect(
        lesson.audioMatchTask!.options[lesson.audioMatchTask!.correctIndex]?.wordEn,
      ).toBe(lesson.audioMatchTask!.spokenWordEn);
      expect(lesson.aiVerificationPromptAr.length).toBeGreaterThan(10);
      expect(lesson.aiVerificationPromptEn.length).toBeGreaterThan(10);
      expect(lesson.aiVerificationSampleEn.length).toBeGreaterThan(10);
    }
  });

  it('locks Step 2+ until previous step is completed AND passes AI verification, awarding +50 XP', () => {
    let state = createInitialAppState();
    const step1 = INTERACTIVE_LESSONS[0];
    const step2 = INTERACTIVE_LESSONS[1];

    // Step 1 unlocked by default; Step 2..12 locked under strictStepLock
    expect(isLessonUnlocked(state, 1)).toBe(true);
    expect(isLessonUnlocked(state, 2)).toBe(false);
    expect(isLessonUnlocked(state, 12)).toBe(false);

    // Manually completing Step 1 without AI pass does NOT unlock Step 2
    state = toggleLessonCompleted(state, step1.id, true);
    expect(isLessonUnlocked(state, 2)).toBe(false);

    // Reset back and test failing AI verification first (passed: false)
    state = toggleLessonCompleted(state, step1.id, false);
    state = recordAiLessonVerification(state, {
      lessonId: step1.id,
      passed: false,
      scorePct: 55,
      feedbackAr: 'حاول إضافة الفعل is في الجملة.',
      correctedEn: 'Good morning! My name is Hossam.',
      studentAnswerEn: 'Good morning my name Hossam',
      verifiedAt: '2026-11-28T10:00:00Z',
    });
    expect(state.aiVerifiedLessons?.[step1.id]?.passed).toBe(false);
    expect(state.completedLessonIds).not.toContain(step1.id);
    expect(state.xpPoints).toBe(35); // unchanged from prior toggle (+35)
    expect(isLessonUnlocked(state, 2)).toBe(false);

    // Now pass AI verification on Step 1 -> marks completed, awards +50 XP, unlocks Step 2 only
    state = recordAiLessonVerification(state, {
      lessonId: step1.id,
      passed: true,
      scorePct: 92,
      feedbackAr: 'ممتاز يا حسام! تحية واضحة وجملة سليمة.',
      correctedEn: 'Good morning! My name is Hossam. Nice to meet you.',
      studentAnswerEn: 'Good morning! My name is Hossam. Nice to meet you.',
      verifiedAt: '2026-11-28T10:05:00Z',
    });
    expect(state.aiVerifiedLessons?.[step1.id]?.passed).toBe(true);
    expect(state.aiVerifiedLessons?.[step1.id]?.scorePct).toBe(92);
    expect(state.completedLessonIds).toContain(step1.id);
    expect(state.xpPoints).toBe(85); // 35 + 50
    expect(isLessonUnlocked(state, 2)).toBe(true);
    expect(isLessonUnlocked(state, 3)).toBe(false);

    // Re-verifying Step 1 does not double-award +50 XP
    state = recordAiLessonVerification(state, {
      lessonId: step1.id,
      passed: true,
      scorePct: 96,
      feedbackAr: 'أداء أروع!',
      studentAnswerEn: 'Hello, my name is Hossam!',
      verifiedAt: '2026-11-28T10:10:00Z',
    });
    expect(state.xpPoints).toBe(85);
    expect(state.aiVerifiedLessons?.[step1.id]?.scorePct).toBe(96);

    // Turning off strictStepLock unlocks all steps; turning back on enforces sequential lock
    state = toggleStrictStepLock(state, false);
    expect(isLessonUnlocked(state, 5)).toBe(true);
    expect(isLessonUnlocked(state, 12)).toBe(true);

    state = toggleStrictStepLock(state, true);
    expect(isLessonUnlocked(state, 2)).toBe(true);
    expect(isLessonUnlocked(state, 3)).toBe(false);
    expect(step2.orderIndex).toBe(2);
  });

  it('computes CEFR breakdown (A0/A1/A2/B1), current level progression, unlockedStepNumber, and overallSuccessRatePct', () => {
    let state = createInitialAppState();
    const initialReport = getLearnerProgressReport(state);
    expect(initialReport.currentCefrLevel).toBe('A0');
    expect(initialReport.unlockedStepNumber).toBe(1);
    expect(initialReport.completedStepsCount).toBe(0);
    expect(initialReport.overallSuccessRatePct).toBe(0);
    expect(initialReport.cefrBreakdown.map((b) => [b.level, b.totalLessons])).toEqual([
      ['A0', 4],
      ['A1', 3],
      ['A2', 3],
      ['B1', 2],
    ]);

    // Pass all 4 A0 lessons via AI verification
    for (let i = 0; i < 4; i += 1) {
      state = recordAiLessonVerification(state, {
        lessonId: INTERACTIVE_LESSONS[i].id,
        passed: true,
        scorePct: 90,
        feedbackAr: 'ممتاز',
        studentAnswerEn: INTERACTIVE_LESSONS[i].aiVerificationSampleEn,
        verifiedAt: `2026-11-28T11:0${i}:00Z`,
      });
    }
    state = recordQuizResult(state, {
      quizId: 'quiz-day1-foundations-pronunciation',
      completed: true,
      bestScorePct: 86,
      lastScorePct: 86,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-28T12:00:00Z',
      wrongQuestionIds: [],
    });
    state = recordPronunciationScore(state, 'ph-p-b', 84);

    const afterA0 = getLearnerProgressReport(state);
    expect(afterA0.currentCefrLevel).toBe('A1');
    expect(afterA0.unlockedStepNumber).toBe(5);
    expect(afterA0.completedStepsCount).toBe(4);
    expect(afterA0.verifiedStepsCount).toBe(4);
    expect(afterA0.cefrBreakdown[0].completionPct).toBe(100);
    expect(afterA0.cefrBreakdown[0].averageAiScorePct).toBe(90);
    expect(afterA0.cefrBreakdown[1].completionPct).toBe(0);
    expect(afterA0.averageQuizScorePct).toBe(86);
    expect(afterA0.averageAiVerificationScorePct).toBe(90);
    expect(afterA0.averagePronunciationScorePct).toBe(84);
    expect(afterA0.overallSuccessRatePct).toBeGreaterThan(70);
    expect(afterA0.overallSuccessRatePct).toBeLessThanOrEqual(100);
  });

  it('persists aiVerifiedLessons, strictStepLock, and female audio preference in storage and cloudSync', () => {
    const storage = createMemoryStorage();
    let local = createInitialAppState();
    local = recordAiLessonVerification(local, {
      lessonId: INTERACTIVE_LESSONS[0].id,
      passed: true,
      scorePct: 91,
      feedbackAr: 'ممتاز',
      studentAnswerEn: 'Good morning! My name is Hossam.',
      verifiedAt: '2026-11-28T10:00:00Z',
    });
    local = updateAudioSettings(local, {
      voicePreference: 'female',
      preferredVoiceName: 'Microsoft Aria Online (Natural)',
    });
    saveAppState(local, storage);

    const loaded = loadAppState(storage);
    expect(loaded.version).toBe(6);
    expect(loaded.settings.masteryMode).toBe(true);
    expect(loaded.aiVerifiedLessons?.[INTERACTIVE_LESSONS[0].id]?.scorePct).toBe(91);
    expect(loaded.strictStepLock).toBe(true);
    expect(loaded.settings.audio?.voicePreference).toBe('female');
    expect(loaded.settings.audio?.preferredVoiceName).toBe(
      'Microsoft Aria Online (Natural)',
    );

    // Cloud sync merges passed AI verifications cleanly
    let cloud = createInitialAppState();
    cloud = recordAiLessonVerification(cloud, {
      lessonId: INTERACTIVE_LESSONS[1].id,
      passed: true,
      scorePct: 87,
      feedbackAr: 'رائع',
      studentAnswerEn: 'Excuse me, please help me.',
      verifiedAt: '2026-11-28T09:00:00Z',
    });
    const reconciled = reconcileStates(local, cloud, cloud.updatedAt);
    expect(reconciled.state.aiVerifiedLessons?.[INTERACTIVE_LESSONS[0].id]?.passed).toBe(true);
    expect(reconciled.state.aiVerifiedLessons?.[INTERACTIVE_LESSONS[1].id]?.passed).toBe(true);
    expect(isLessonUnlocked(reconciled.state, 3)).toBe(true);
  });

  it('persists lessonDrafts across storage and cloudSync merge, and keeps frontier unlockedStepNumber accurate during temporary free-browse', () => {
    const storage = createMemoryStorage();
    let local = createInitialAppState();
    const step1Id = INTERACTIVE_LESSONS[0].id;
    const step2Id = INTERACTIVE_LESSONS[1].id;

    // Track frontier step even when strictStepLock is temporarily disabled
    local = toggleStrictStepLock(local, false);
    expect(isLessonUnlocked(local, 12)).toBe(true);
    expect(getLearnerProgressReport(local).unlockedStepNumber).toBe(1);

    local = recordAiLessonVerification(local, {
      lessonId: step1Id,
      passed: true,
      scorePct: 88,
      feedbackAr: 'ممتاز',
      studentAnswerEn: INTERACTIVE_LESSONS[0].aiVerificationSampleEn,
      verifiedAt: '2026-11-28T10:00:00Z',
    });
    expect(getLearnerProgressReport(local).unlockedStepNumber).toBe(2);

    // Save Step 2 in-progress draft (e.g. before jumping to YouTube Studio)
    local = saveLessonDraft(local, step2Id, {
      heardVocabIds: ['v-1', 'v-2'],
      tapSolved: true,
      audioMatchSolved: true,
      lastStep: 2,
      dictationInput: 'Excuse me',
    });
    saveAppState(local, storage);

    const loaded = loadAppState(storage);
    expect(loaded.lessonDrafts?.[step2Id]?.tapSolved).toBe(true);
    expect(loaded.lessonDrafts?.[step2Id]?.lastStep).toBe(2);
    expect(loaded.lessonDrafts?.[step2Id]?.heardVocabIds).toEqual(['v-1', 'v-2']);

    let peer = createInitialAppState();
    peer = saveLessonDraft(peer, step2Id, {
      heardVocabIds: ['v-2', 'v-3'],
      videoTakeawaysConfirmed: true,
      lastStep: 3,
      aiAnswerInput: 'Excuse me, thank you.',
    });
    const reconciled = reconcileStates(loaded, peer, peer.updatedAt);
    const mergedDraft = reconciled.state.lessonDrafts?.[step2Id];
    expect(mergedDraft?.tapSolved).toBe(true);
    expect(mergedDraft?.videoTakeawaysConfirmed).toBe(true);
    expect(mergedDraft?.heardVocabIds.sort()).toEqual(['v-1', 'v-2', 'v-3']);
    expect(mergedDraft?.lastStep).toBe(3);
  });
});

describe('V5 Mastery Mode migration & Adaptive Dynamic Schedule Engine', () => {
  it('migrates legacy 2026-12-05 local and cloud states cleanly to masteryMode: true and 2026-12-26 while preserving all progress', () => {
    const storage = createMemoryStorage();
    const legacyV4 = {
      version: 4,
      settings: {
        userName: 'حسام',
        studentName: 'حسام',
        currentLevel: 'A1-A2',
        learningGoal: 'daily_fluency',
        interviewType: 'daily_fluency',
        targetDate: '2026-12-05',
        interviewDate: '2026-12-05',
        startDate: '2026-11-28',
        currentDate: '2026-11-29',
        dailyHours: 7,
        pacePreset: 'intensive',
        activeTrackIds: DEFAULT_USER_SETTINGS.activeTrackIds,
        playlistLimits: {},
        videoTimeLimits: {},
      },
      customResources: [],
      tasks: [
        {
          id: 'task-quiz-quiz-a0-alphabet-greetings',
          dayIndex: 1,
          scheduledDate: '2026-11-28',
          slot: 'evening2',
          titleAr: 'اختبار اليوم ١',
          descriptionAr: 'اختبار',
          priority: 'critical',
          estMinutes: 10,
          kind: 'quiz',
          quizId: 'quiz-a0-alphabet-greetings',
          status: 'completed',
          completedEpisodes: [],
          completedMinutes: 10,
        },
      ],
      watchedEpisodes: { 'res-murad-highyield': [3, 4, 5] },
      watchedSegments: { 'res-ahmad-yaghi-100h': ['ay-speaking-a1'] },
      quizProgress: {
        'quiz-a0-alphabet-greetings': {
          quizId: 'quiz-a0-alphabet-greetings',
          completed: true,
          bestScorePct: 95,
          lastScorePct: 95,
          attemptsCount: 1,
          lastAttemptAt: '2026-11-28T14:00:00Z',
          wrongQuestionIds: [],
        },
      },
      rescheduleHistory: [],
      completedLessonIds: ['lesson-1-alphabet-greetings'],
      masteredVocabIds: ['v-d1-1', 'v-d1-2'],
      pronunciationScores: { 'ph-p-b': 86 },
      aiVerifiedLessons: {
        'lesson-1-alphabet-greetings': {
          lessonId: 'lesson-1-alphabet-greetings',
          passed: true,
          scorePct: 94,
          feedbackAr: 'ممتاز يا حسام!',
          studentAnswerEn: 'Good morning! My name is Hossam.',
          verifiedAt: '2026-11-28T15:00:00Z',
        },
      },
      xpPoints: 235,
      updatedAt: '2026-11-29T10:00:00Z',
    };

    storage.setItem(STORAGE_KEY, JSON.stringify(legacyV4));
    const migratedLocal = loadAppState(storage);

    expect(migratedLocal.version).toBe(6);
    expect(migratedLocal.settings.masteryMode).toBe(true);
    expect(migratedLocal.masteryMode).toBe(true);
    expect(migratedLocal.settings.targetDate).toBe('2026-12-26');
    expect(migratedLocal.settings.interviewDate).toBe('2026-12-26');
    expect(migratedLocal.settings.dailyHours).toBe(3);
    expect(migratedLocal.settings.pacePreset).toBe('balanced');
    expect(getDaySummaries(migratedLocal)).toHaveLength(28);

    // All progress strictly preserved
    expect(migratedLocal.watchedEpisodes['res-murad-highyield']).toEqual([3, 4, 5]);
    expect(migratedLocal.watchedSegments['res-ahmad-yaghi-100h']).toEqual(['ay-speaking-a1']);
    expect(migratedLocal.quizProgress['quiz-a0-alphabet-greetings']?.bestScorePct).toBe(95);
    expect(migratedLocal.completedLessonIds).toEqual(['lesson-1-alphabet-greetings']);
    expect(migratedLocal.masteredVocabIds).toEqual(['v-d1-1', 'v-d1-2']);
    expect(migratedLocal.pronunciationScores).toEqual({ 'ph-p-b': 86 });
    expect(migratedLocal.aiVerifiedLessons?.['lesson-1-alphabet-greetings']?.scorePct).toBe(94);
    expect(migratedLocal.xpPoints).toBe(235);
    expect(
      migratedLocal.tasks.find((t) => t.id === 'task-quiz-quiz-a0-alphabet-greetings')?.status,
    ).toBe('completed');

    // Cloud hydration performs the exact same safe migration
    const migratedCloud = hydrateCloudState(legacyV4)!;
    expect(migratedCloud).not.toBeNull();
    expect(migratedCloud.version).toBe(6);
    expect(migratedCloud.settings.masteryMode).toBe(true);
    expect(migratedCloud.settings.targetDate).toBe('2026-12-26');
    expect(migratedCloud.settings.dailyHours).toBe(3);
    expect(migratedCloud.xpPoints).toBe(235);
    expect(migratedCloud.aiVerifiedLessons?.['lesson-1-alphabet-greetings']?.passed).toBe(true);

    // Explicit masteryMode === false opts out of migration
    const explicitOptOut = {
      ...legacyV4,
      settings: {
        ...legacyV4.settings,
        masteryMode: false,
      },
    };
    storage.setItem(STORAGE_KEY, JSON.stringify(explicitOptOut));
    const keptFixedDate = loadAppState(storage);
    expect(keptFixedDate.settings.masteryMode).toBe(false);
    expect(keptFixedDate.settings.targetDate).toBe('2026-12-05');
    expect(keptFixedDate.settings.dailyHours).toBe(7);
  });

  it('analyzes weak spots and injects/refreshes dynamic remedial tasks without exceeding capacity or erasing completed items', () => {
    let state = createInitialAppState();
    const firstCompletedTask = state.tasks[0];
    state = toggleTaskStatus(state, firstCompletedTask.id, 'completed');

    // Clean state with no weak spots
    const cleanAnalysis = analyzeWeakSpots(state);
    expect(cleanAnalysis.weakAreasAr).toEqual([]);
    expect(cleanAnalysis.remedialTasksAdded).toBe(0);

    // Introduce weak pronunciation (< 75%), quiz misses, low AI verification (< 80%), and overdue task
    state = recordPronunciationScore(state, 'ph-p-b', 54);
    state = recordPronunciationScore(state, 'wt-trd-drawdown', 62);
    state = recordQuizResult(state, {
      quizId: 'quiz-work-percentages-numbers',
      completed: false,
      bestScorePct: 60,
      lastScorePct: 60,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-29T12:00:00Z',
      wrongQuestionIds: ['q-work-pct-1', 'q-work-pct-2'],
    });
    state = recordAiLessonVerification(state, {
      lessonId: INTERACTIVE_LESSONS[0].id,
      passed: false,
      scorePct: 65,
      feedbackAr: 'تحتاج لمراجعة كتابة الجملة مع is.',
      studentAnswerEn: 'Good morning my name Hossam',
      verifiedAt: '2026-11-29T12:15:00Z',
    });
    state = {
      ...state,
      settings: {
        ...state.settings,
        currentDate: '2026-11-29',
      },
    };

    const previewAnalysis = analyzeWeakSpots(state);
    expect(previewAnalysis.weakAreasAr.length).toBeGreaterThanOrEqual(3);
    expect(previewAnalysis.focusLessonIds).toContain(INTERACTIVE_LESSONS[0].id);
    expect(previewAnalysis.remedialTasksAdded).toBeGreaterThan(0);

    const adapted1 = adaptScheduleToProgress(state);
    expect(adapted1.analysis.remedialTasksAdded).toBeGreaterThan(0);
    expect(adapted1.state.lastAdaptiveUpdate).toEqual(adapted1.analysis);
    expect((adapted1.state.adaptiveNotesAr ?? []).length).toBeGreaterThan(0);

    const adaptiveTasks1 = adapted1.state.tasks.filter((t) =>
      t.id.startsWith('task-adaptive-'),
    );
    expect(adaptiveTasks1.length).toBe(adapted1.analysis.remedialTasksAdded);
    expect(
      adaptiveTasks1.every((t) => t.scheduledDate >= '2026-11-29'),
    ).toBe(true);

    // Completed task must remain completed
    expect(
      adapted1.state.tasks.find((t) => t.id === firstCompletedTask.id)?.status,
    ).toBe('completed');

    // Every day must respect max daily capacity (dailyHours * 1.15)
    const maxAllowed = getMaxDailyCapacityMinutes(
      adapted1.state.settings.dailyHours,
    );
    for (const day of getDaySummaries(adapted1.state)) {
      expect(day.totalMinutes).toBeLessThanOrEqual(maxAllowed);
    }

    // Complete one adaptive task, then re-run adaptScheduleToProgress -> completed adaptive task survives without duplicates
    const completedAdaptiveId = adaptiveTasks1[0].id;
    const withCompletedAdaptive = toggleTaskStatus(
      adapted1.state,
      completedAdaptiveId,
      'completed',
    );
    const adapted2 = adaptScheduleToProgress(withCompletedAdaptive);
    const preservedAdaptive = adapted2.state.tasks.find(
      (t) => t.id === completedAdaptiveId,
    );
    expect(preservedAdaptive?.status).toBe('completed');
    const idSet = new Set(adapted2.state.tasks.map((t) => t.id));
    expect(idSet.size).toBe(adapted2.state.tasks.length);
  });

  it('applies AI Thinking Brain plan changes: injects task-ai-* tasks, postpones requested items, sets gentle ease pace, and preserves completed tasks', () => {
    const storage = createMemoryStorage();
    let state = createInitialAppState({ currentDate: '2026-11-28' });
    state = updateAudioSettings(state, {
      preferredNeuralVoiceId: 'en-US-AvaNeural',
    });

    const day1Tasks = state.tasks.filter((t) => t.scheduledDate === '2026-11-28');
    const completedTask = day1Tasks[0];
    const taskToPostpone = day1Tasks.find(
      (t) => t.id !== completedTask.id && t.status !== 'completed',
    )!;
    state = toggleTaskStatus(state, completedTask.id, 'completed');

    const firstDecision: AiBrainPlanDecision = {
      reasoningAr: 'رصدنا حاجتك لتركيز إضافي على مصطلحات التداول مع تخفيف حمل اليوم.',
      headlineAr: 'خطة مركزة لمصطلحات التداول وتخفيف ضغط اليوم',
      difficultyAdjustment: 'ease',
      focusDomainAr: 'التداول والذهب XAUUSD',
      newAdaptiveTasks: [
        {
          titleAr: 'تدريب مصطلحات السيولة والذهب (XAUUSD)',
          titleEn: 'XAUUSD Liquidity & Drawdown Drill',
          descriptionAr: 'تطبيق ٥ جمل عملية على السيولة ونسبة المخاطرة ٢٪.',
          slot: 'evening1',
          estMinutes: 15,
          priority: 'high',
          workDomain: 'trading',
        },
        {
          titleAr: 'مراجعة سريعة لقراءة النسب المئوية في التقارير',
          descriptionAr: 'نطق 0.25% و 12.5% بصوت المعلمة.',
          slot: 'evening2',
          estMinutes: 15,
          priority: 'normal',
          workDomain: 'general',
        },
      ],
      postponeTaskIds: [taskToPostpone.id],
      highlightTipAr: 'ركز على نطق percent مفردة بدون s.',
      providerId: 'pollinations',
      model: 'openai',
      usedFallback: false,
      createdAt: '2026-11-28T11:00:00Z',
    };

    const applied1 = applyAiBrainPlanChanges(state, firstDecision);
    expect(applied1.analysis.remedialTasksAdded).toBe(2);
    expect(applied1.state.settings.pacePreset).toBe('light');
    expect(applied1.state.lastAiBrainDecision?.headlineAr).toBe(
      firstDecision.headlineAr,
    );
    expect(applied1.state.lastAdaptiveUpdate).toEqual(applied1.analysis);
    expect((applied1.state.adaptiveNotesAr ?? []).length).toBeGreaterThan(0);
    expect(applied1.state.rescheduleHistory[0]?.shiftedTasksCount).toBe(1);

    // Completed task stays intact on 2026-11-28
    const keptCompleted = applied1.state.tasks.find(
      (t) => t.id === completedTask.id,
    );
    expect(keptCompleted?.status).toBe('completed');
    expect(keptCompleted?.scheduledDate).toBe('2026-11-28');

    // Postponed task moved forward to a future date and marked delayed
    const movedTask = applied1.state.tasks.find(
      (t) => t.id === taskToPostpone.id,
    )!;
    expect(movedTask.scheduledDate > '2026-11-28').toBe(true);
    expect(movedTask.status).toBe('delayed');
    expect(movedTask.delayCount).toBe(1);

    // AI tasks exist with task-ai-* prefix and trading domain resource/quiz linked
    const aiTasks1 = applied1.state.tasks.filter((t) =>
      t.id.startsWith('task-ai-'),
    );
    expect(aiTasks1).toHaveLength(2);
    expect(aiTasks1[0].resourceId).toBe('res-work-trading-english');
    expect(aiTasks1[0].quizId).toBe('quiz-work-domains-terminology');

    // Daily capacity buffer strictly respected across every day
    const maxAllowed = getMaxDailyCapacityMinutes(
      applied1.state.settings.dailyHours,
    );
    for (const day of getDaySummaries(applied1.state)) {
      expect(day.totalMinutes).toBeLessThanOrEqual(maxAllowed);
    }

    // Complete first AI task, then apply a second AI Brain decision -> completed task stays while uncompleted AI tasks refresh
    const completedAiTaskId = aiTasks1[0].id;
    const uncompletedAiTaskId = aiTasks1[1].id;
    const withCompletedAi = toggleTaskStatus(
      applied1.state,
      completedAiTaskId,
      'completed',
    );

    const secondDecision: AiBrainPlanDecision = {
      reasoningAr: 'حان وقت الانتقال إلى مصطلحات الشبكات والسيرفرات.',
      headlineAr: 'تركيز جديد على الشبكات و Nginx',
      difficultyAdjustment: 'steady',
      focusDomainAr: 'الشبكات والسيرفرات',
      newAdaptiveTasks: [
        {
          titleAr: 'تدريب تشخيص أخطاء Nginx و Cloudflare بالإنجليزية',
          descriptionAr: 'اكتب وانطق جملتين عن 502 و SSL.',
          slot: 'evening1',
          estMinutes: 15,
          priority: 'high',
          workDomain: 'networking',
        },
      ],
      highlightTipAr: 'استخدم latency و uptime في وصف حالة السيرفر.',
      providerId: 'auto',
      model: 'kilo-auto/free',
      usedFallback: false,
      createdAt: '2026-11-28T14:00:00Z',
    };

    const applied2 = applyAiBrainPlanChanges(withCompletedAi, secondDecision);
    expect(
      applied2.state.tasks.find((t) => t.id === completedAiTaskId)?.status,
    ).toBe('completed');
    expect(
      applied2.state.tasks.find((t) => t.id === uncompletedAiTaskId),
    ).toBeUndefined();
    const newNetworkingAi = applied2.state.tasks.find((t) =>
      t.id.startsWith('task-ai-networking'),
    );
    expect(newNetworkingAi).toBeDefined();
    expect(newNetworkingAi?.resourceId).toBe('res-work-networking-terms');

    // Persist through storage and cloudSync hydration cleanly
    saveAppState(applied2.state, storage);
    const loaded = loadAppState(storage);
    expect(loaded.settings.audio?.preferredNeuralVoiceId).toBe('en-US-AvaNeural');
    expect(loaded.lastAiBrainDecision?.headlineAr).toBe(secondDecision.headlineAr);

    const cloudHydrated = hydrateCloudState(loaded)!;
    expect(cloudHydrated.lastAiBrainDecision?.focusDomainAr).toBe(
      'الشبكات والسيرفرات',
    );
    expect(cloudHydrated.settings.audio?.preferredNeuralVoiceId).toBe(
      'en-US-AvaNeural',
    );
  });

  it('tracks active study hours, read free books, post-video checks, and preserves telemetry across storage & cloudSync', () => {
    const storage = createMemoryStorage();
    let state = createInitialAppState({ currentDate: '2026-11-28' });

    // Free curated library & multi-source lesson prescriptions are populated
    expect(FREE_ENGLISH_BOOKS_LIBRARY.length).toBeGreaterThanOrEqual(10);
    expect(CURATED_EXTERNAL_CHANNELS.length).toBeGreaterThanOrEqual(5);
    const lesson1Prescription = getLessonTeacherPrescription(INTERACTIVE_LESSONS[0]);
    expect(lesson1Prescription.primaryBookId).toBe('book-voa-level1-pdf');
    expect(lesson1Prescription.videoQuizQuestions.length).toBe(3);

    // Record real active seconds in lessons & video_books
    state = recordActiveStudySeconds(state, 'lessons', 900, '2026-11-28');
    state = recordActiveStudySeconds(state, 'video_books', 450, '2026-11-29');
    expect(state.studyTelemetry?.totalActiveSeconds).toBe(1350);
    expect(state.studyTelemetry?.byBucketSeconds.lessons).toBe(900);
    expect(state.studyTelemetry?.byDateSeconds['2026-11-29']).toBe(450);

    // Toggle book read awards +20 XP once
    const xpBeforeBook = state.xpPoints ?? 0;
    state = toggleBookReadStatus(state, 'book-voa-level1-pdf', true);
    expect(state.studyTelemetry?.readBookIds).toContain('book-voa-level1-pdf');
    expect(state.xpPoints).toBe(xpBeforeBook + 20);

    // Record post-video comprehension
    state = recordPostVideoComprehension(state, {
      resourceId: 'res-zamerican-letters',
      lessonId: INTERACTIVE_LESSONS[0].id,
      videoTitleAr: 'الحروف الإنجليزية',
      scorePct: 88,
      passed: true,
      studentSummary: 'Understood the 5 English vowels and My name is.',
      teacherFeedbackAr: 'ممتاز!',
      completedAt: '2026-11-28T15:00:00Z',
    });
    expect(state.studyTelemetry?.completedVideoIds).toContain('res-zamerican-letters');
    expect(state.studyTelemetry?.postVideoChecks['res-zamerican-letters']?.scorePct).toBe(88);

    // Persist & hydrate via storage and cloudSync + merge telemetry
    saveAppState(state, storage);
    const loaded = loadAppState(storage);
    expect(loaded.studyTelemetry?.totalActiveSeconds).toBe(1350);
    expect(loaded.studyTelemetry?.readBookIds).toEqual(['book-voa-level1-pdf']);
    expect(sanitizeStudyTelemetry(null)).toBeUndefined();

    const cloudHydrated = hydrateCloudState(loaded)!;
    const extraRemote = recordActiveStudySeconds(cloudHydrated, 'typing', 300, '2026-11-30');
    const mergedTelemetry = mergeStudyTelemetry(
      loaded.studyTelemetry,
      extraRemote.studyTelemetry,
    );
    expect(mergedTelemetry?.byBucketSeconds.lessons).toBe(900);
    expect(mergedTelemetry?.byBucketSeconds.typing).toBe(300);
    expect(mergedTelemetry?.activeDates).toContain('2026-11-30');
  });
});

describe('V6 FSRS Spaced Repetition, Streak Freeze, Weekly Growth & Gates', () => {
  it('integrates ts-fsrs to schedule card reviews across Good, Easy, and Again ratings and filters due cards', () => {
    const t0 = '2026-11-28T10:00:00.000Z';
    const card1 = createFsrsCardRecord({
      id: 'fsrs-vocab-1',
      frontEn: 'Liquidity',
      backAr: 'السيولة في السوق',
      lessonId: 'lesson-1-alphabet-greetings',
      kind: 'vocab',
      now: t0,
    });
    expect(card1.state).toBe(State.New);
    expect(card1.reps).toBe(0);
    expect(card1.lapses).toBe(0);

    // Card is immediately due at t0
    expect(getDueFsrsCards([card1], t0).map((c) => c.id)).toEqual(['fsrs-vocab-1']);

    const afterGood = scheduleFsrsReview(card1, Rating.Good, t0);
    expect(afterGood.reps).toBe(1);
    expect(afterGood.stability).toBeGreaterThan(0);
    expect(Date.parse(afterGood.due)).toBeGreaterThan(Date.parse(t0));

    const afterEasy = scheduleFsrsReview(card1, Rating.Easy, t0);
    expect(afterEasy.state).toBe(State.Review);
    expect(afterEasy.scheduled_days).toBeGreaterThanOrEqual(1);
    expect(Date.parse(afterEasy.due)).toBeGreaterThan(Date.parse(afterGood.due));

    // Not due 1 hour after Easy review
    expect(getDueFsrsCards([afterEasy], '2026-11-28T11:00:00.000Z')).toHaveLength(0);

    // Due once future review timestamp passes, and Rating.Again increments lapses
    const futureReview = afterEasy.due;
    expect(getDueFsrsCards([afterEasy], futureReview)).toHaveLength(1);
    const lapsed = scheduleFsrsReview(afterEasy, Rating.Again, futureReview);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.state).toBe(State.Relearning);

    // State-level upsert + review updates fsrsCards and learnerMemory cleanly
    let state = createInitialAppState();
    state = upsertFsrsCardInState(state, {
      id: 'fsrs-chunk-1',
      frontEn: 'Could you clarify that?',
      backAr: 'هل يمكنك توضيح ذلك؟',
      lessonId: 'lesson-2-numbers-polite',
      kind: 'chunk',
      now: t0,
    });
    state = upsertFsrsCardInState(state, {
      id: 'fsrs-chunk-1',
      frontEn: 'Could you clarify that?',
      backAr: 'هل يمكنك توضيح ذلك؟',
      lessonId: 'lesson-2-numbers-polite',
      kind: 'chunk',
      now: t0,
    });
    expect(state.fsrsCards).toHaveLength(1);
    expect(state.learnerMemory?.learningWordIds).toContain('fsrs-chunk-1');

    state = reviewFsrsCardInState(state, 'fsrs-chunk-1', Rating.Easy, t0);
    expect(state.fsrsCards?.[0].reps).toBe(1);
  });

  it('applies Streak Freeze automatically on missed days, preserves streak, and handles exhaustion safely', () => {
    // Blank state with zero study activity does not burn freezes
    const blank = createInitialAppState({ currentDate: '2026-11-28' });
    const blankRes = applyStreakFreezeIfNeeded(blank, '2026-11-30');
    expect(blankRes.freezeApplied).toBe(false);
    expect(blankRes.state.streakFreeze?.availableFreezes).toBe(2);

    // Learner studies on Nov 28, misses Nov 29, returns Nov 30 -> 1 freeze used
    let active = createInitialAppState({ currentDate: '2026-11-28' });
    active = recordActiveStudySeconds(active, 'lessons', 600, '2026-11-28');
    const saved = applyStreakFreezeIfNeeded(active, '2026-11-30');
    expect(saved.freezeApplied).toBe(true);
    expect(saved.streakPreserved).toBe(true);
    expect(saved.state.streakFreeze?.availableFreezes).toBe(1);
    expect(saved.state.streakFreeze?.frozenDates).toEqual(['2026-11-29']);
    expect(getCurrentStreakDays(saved.state, '2026-11-30')).toBe(2);

    // Calling again on the same day is idempotent
    const repeat = applyStreakFreezeIfNeeded(saved.state, '2026-11-30');
    expect(repeat.freezeApplied).toBe(false);
    expect(repeat.streakPreserved).toBe(true);
    expect(repeat.state.streakFreeze?.availableFreezes).toBe(1);

    // Missing more days than available freezes fails gracefully without burning freezes
    const longBreak = applyStreakFreezeIfNeeded(repeat.state, '2026-12-05');
    expect(longBreak.freezeApplied).toBe(false);
    expect(longBreak.streakPreserved).toBe(false);
    expect(longBreak.state.streakFreeze?.availableFreezes).toBe(1);
  });

  it('generates a WeeklyGrowthReport combining minutes, completed lessons, WPM, improved errors, and priorities', () => {
    let state = createInitialAppState({
      startDate: '2026-11-28',
      currentDate: '2026-12-02',
    });
    state = recordActiveStudySeconds(state, 'lessons', 1800, '2026-11-28'); // 30m
    state = recordActiveStudySeconds(state, 'typing', 900, '2026-11-30'); // 15m
    state = recordAiLessonVerification(state, {
      lessonId: INTERACTIVE_LESSONS[0].id,
      passed: true,
      scorePct: 92,
      feedbackAr: 'ممتاز',
      studentAnswerEn: INTERACTIVE_LESSONS[0].aiVerificationSampleEn,
      verifiedAt: '2026-11-28T12:00:00Z',
    });
    state = recordPronunciationScore(state, 'ph-p-b', 84);
    state = recordLearnerMemoryError(state, {
      tag: 'missing-to-be',
      exampleEn: 'I happy',
      correctionEn: 'I am happy',
    });
    state = recordLearnerMemoryError(state, {
      tag: 'missing-to-be',
      exampleEn: 'My name Hossam',
      correctionEn: 'My name is Hossam',
    });
    state = upsertFsrsCardInState(state, {
      id: 'due-card-1',
      frontEn: 'Drawdown',
      backAr: 'التراجع',
      lessonId: INTERACTIVE_LESSONS[0].id,
      now: '2026-11-28T10:00:00Z',
    });
    state = {
      ...state,
      typingProgress: {
        'typing-1': {
          lessonId: 'typing-1',
          bestWpm: 38,
          bestAccuracyPct: 96,
          attempts: 3,
          passed: true,
          completedAt: '2026-11-30T10:00:00Z',
        },
      },
    };

    const report = generateWeeklyGrowthReport(state, '2026-11-28');
    expect(report.weekStart).toBe('2026-11-28');
    expect(report.totalMinutes).toBe(45);
    expect(report.lessonsCompleted).toBe(1);
    expect(report.bestTypingWpm).toBe(38);
    expect(report.improvedErrors.some((e) => e.includes('/p/ vs /b/'))).toBe(true);
    expect(report.nextFocusPriorities.some((p) => p.includes('FSRS'))).toBe(true);
    expect(report.nextFocusPriorities.some((p) => p.includes('missing-to-be'))).toBe(true);
  });

  it('enforces sequential unlocks for Periodic Spiral Checkpoints (3,6,9,12) and CEFR Capstone Exams', () => {
    let state = createInitialAppState();
    expect(isCheckpointUnlocked(state, 3)).toBe(false);
    expect(isCheckpointUnlocked(state, 6)).toBe(false);
    expect(isCapstoneUnlocked(state, 'A0')).toBe(false);
    expect(isCapstoneUnlocked(state, 'A1')).toBe(false);
    expect(isCapstoneUnlocked(state, 'A2-B1')).toBe(false);

    // Complete Lessons 1..3 -> unlocks Checkpoint 3 only, A0 Capstone still locked until Lesson 4
    for (let i = 0; i < 3; i += 1) {
      state = recordAiLessonVerification(state, {
        lessonId: INTERACTIVE_LESSONS[i].id,
        passed: true,
        scorePct: 88,
        feedbackAr: 'ممتاز',
        studentAnswerEn: INTERACTIVE_LESSONS[i].aiVerificationSampleEn,
        verifiedAt: '2026-11-28T10:00:00Z',
      });
    }
    expect(isCheckpointUnlocked(state, 3)).toBe(true);
    expect(isCheckpointUnlocked(state, 6)).toBe(false);
    expect(isCapstoneUnlocked(state, 'A0')).toBe(false);

    // Complete Lesson 4 (via v2 LessonStageGateState) -> unlocks A0 Capstone
    state = updateLessonStageGate(state, INTERACTIVE_LESSONS[3].id, {
      videoWatchedPct: 100,
      workbookStudied: true,
      discussionPassed: true,
      discussionTurns: 3,
      quizPassed: true,
      quizScorePct: 90,
    });
    expect(isCapstoneUnlocked(state, 'A0')).toBe(true);
    expect(isCapstoneUnlocked(state, 'A1')).toBe(false);

    // Complete Lessons 5..7 -> unlocks Checkpoint 6 and A1 Capstone
    for (let i = 4; i < 7; i += 1) {
      state = recordAiLessonVerification(state, {
        lessonId: INTERACTIVE_LESSONS[i].id,
        passed: true,
        scorePct: 85,
        feedbackAr: 'جيد جداً',
        studentAnswerEn: INTERACTIVE_LESSONS[i].aiVerificationSampleEn,
        verifiedAt: '2026-11-29T10:00:00Z',
      });
    }
    expect(isCheckpointUnlocked(state, 6)).toBe(true);
    expect(isCapstoneUnlocked(state, 'A1')).toBe(true);
    expect(isCheckpointUnlocked(state, 9)).toBe(false);

    // Disabling strictStepLock unlocks all checkpoints and capstones
    const unlockedAll = toggleStrictStepLock(state, false);
    expect(isCheckpointUnlocked(unlockedAll, 12)).toBe(true);
    expect(isCapstoneUnlocked(unlockedAll, 'A2-B1')).toBe(true);
  });

  it('hydrates v5 storage cleanly to v6 with safe v2 defaults and persists v6 fields across localStorage', () => {
    const storage = createMemoryStorage();
    const legacyV5 = {
      ...createInitialAppState(),
      version: 5,
    };
    delete (legacyV5 as Partial<AppState>).fsrsCards;
    delete (legacyV5 as Partial<AppState>).streakFreeze;
    delete (legacyV5 as Partial<AppState>).learnerMemory;
    delete (legacyV5 as Partial<AppState>).dailyMood;
    storage.setItem(STORAGE_KEY, JSON.stringify(legacyV5));

    const migrated = loadAppState(storage);
    expect(migrated.version).toBe(6);
    expect(migrated.dailyMood).toBe('steady');
    expect(migrated.moaLiteEnabled).toBe(true);
    expect(migrated.streakFreeze?.availableFreezes).toBe(2);
    expect(migrated.fsrsCards).toEqual([]);
    expect(migrated.lessonGates).toEqual({});
    expect(migrated.checkpointProgress).toEqual({});
    expect(migrated.capstoneExams).toEqual({});

    let v6 = setDailyMood(migrated, 'tired', '2026-11-28');
    v6 = upsertFsrsCardInState(v6, {
      id: 'persisted-card-1',
      frontEn: 'Breakout',
      backAr: 'اختراق سعري',
      lessonId: INTERACTIVE_LESSONS[0].id,
      now: '2026-11-28T10:00:00Z',
    });
    v6 = recordCheckpointProgress(v6, {
      checkpointId: 'checkpoint-1',
      afterLessonOrder: 3,
      passed: true,
      bestScorePct: 91,
      lastScorePct: 91,
      attemptsCount: 1,
    });
    v6 = recordCapstoneExamProgress(v6, {
      examId: 'capstone-a0',
      levelGroup: 'A0',
      passed: true,
      scorePct: 88,
      bestScorePct: 88,
      sectionScores: {
        listeningPct: 90,
        readingPct: 86,
        oralPct: 88,
        writtenPct: 88,
      },
      attemptsCount: 1,
    });
    saveAppState(v6, storage);

    const reloaded = loadAppState(storage);
    expect(reloaded.version).toBe(6);
    expect(reloaded.dailyMood).toBe('tired');
    expect(reloaded.learnerMemory?.moodHistory).toEqual([
      { date: '2026-11-28', mood: 'tired' },
    ]);
    expect(reloaded.fsrsCards?.[0].id).toBe('persisted-card-1');
    expect(reloaded.checkpointProgress?.['checkpoint-1']?.bestScorePct).toBe(91);
    expect(reloaded.capstoneExams?.['capstone-a0']?.bestScorePct).toBe(88);
  });

  it('tracks full A0 -> C1 Native Conversation Fluency roadmap progression beyond B1', () => {
    let state = createInitialAppState();
    const initial = getFluencyRoadmapProgress(state);
    expect(initial.currentFluencyLevel).toBe('A0');
    expect(initial.tiers.map((t) => t.level)).toEqual([
      'A0',
      'A1',
      'A2',
      'B1',
      'B2',
      'C1',
    ]);

    for (const lesson of INTERACTIVE_LESSONS) {
      state = recordAiLessonVerification(state, {
        lessonId: lesson.id,
        passed: true,
        scorePct: 90,
        feedbackAr: 'ممتاز',
        studentAnswerEn: lesson.aiVerificationSampleEn,
        verifiedAt: '2026-11-30T10:00:00Z',
      });
    }

    const afterB1 = getFluencyRoadmapProgress(state);
    expect(afterB1.currentFluencyLevel).toBe('B2');
    expect(afterB1.nextRecommendedResourceId).toBe('res-all-ears-english-b2');

    // Watch B2 native conversation playlists -> advances smoothly into C1 mastery
    state = toggleEpisodeWatched(state, 'res-all-ears-english-b2', 1, true);
    state = toggleEpisodeWatched(state, 'res-easy-english-podcast-b2', 1, true);
    state = toggleEpisodeWatched(state, 'res-vanessa-fast-native-b2', 1, true);

    const afterB2 = getFluencyRoadmapProgress(state);
    expect(afterB2.tiers.find((t) => t.level === 'B2')?.completed).toBe(true);
    expect(afterB2.currentFluencyLevel).toBe('C1');
    expect(afterB2.nextRecommendedResourceId).toBe('res-luke-podcast-c1');
  });
});

describe('Dynamic Plan-Reactive Sources & Track Recommendations', () => {
  it('computes distinct active tracks and plan suitability scores across all LearningGoal and EnglishLevel plans', () => {
    const goals: LearningGoal[] = [
      'daily_fluency',
      'general_foundation',
      'listening_speaking',
      'work_career',
    ];
    const levels: EnglishLevel[] = ['A1-A2', 'A2-B1', 'B1-B2', 'B2-C1'];

    const goalSignatures = new Set<string>();
    for (const goal of goals) {
      const ids = getRecommendedTrackIdsForPlan({
        ...DEFAULT_USER_SETTINGS,
        learningGoal: goal,
        currentLevel: 'A2-B1',
        pacePreset: 'balanced',
      });
      expect(ids.length).toBeGreaterThanOrEqual(8);
      goalSignatures.add(ids.slice(0, 8).join('|'));
    }
    expect(goalSignatures.size).toBe(4);

    const levelSignatures = new Set<string>();
    for (const level of levels) {
      const ids = getRecommendedTrackIdsForPlan({
        ...DEFAULT_USER_SETTINGS,
        learningGoal: 'daily_fluency',
        currentLevel: level,
        pacePreset: 'balanced',
      });
      levelSignatures.add(ids.slice(0, 8).join('|'));
    }
    expect(levelSignatures.size).toBe(4);

    // Work/career prioritizes career/tech/business tracks above general_foundation tracks
    const workTracks = getRecommendedTrackIdsForPlan({
      ...DEFAULT_USER_SETTINGS,
      learningGoal: 'work_career',
      currentLevel: 'B1-B2',
      pacePreset: 'balanced',
    });
    expect(
      workTracks.some((id) =>
        ['res-bbc-english-at-work', 'res-english-for-it-tech', 'res-bep-job-interviews', 'res-work-percentages-english'].includes(id),
      ),
    ).toBe(true);

    const foundationTracks = getRecommendedTrackIdsForPlan({
      ...DEFAULT_USER_SETTINGS,
      learningGoal: 'general_foundation',
      currentLevel: 'A1-A2',
      pacePreset: 'balanced',
    });
    expect(
      foundationTracks.some((id) =>
        ['res-zamerican-letters', 'res-zamerican-grammar', 'res-engvid-beginner-grammar'].includes(id),
      ),
    ).toBe(true);

    // Pace preset scales track count cleanly
    const lightTracks = getRecommendedTrackIdsForPlan({
      ...DEFAULT_USER_SETTINGS,
      pacePreset: 'light',
      dailyHours: 1.5,
    });
    const intensiveTracks = getRecommendedTrackIdsForPlan({
      ...DEFAULT_USER_SETTINGS,
      pacePreset: 'intensive',
      dailyHours: 7,
    });
    expect(lightTracks.length).toBeLessThan(intensiveTracks.length);

    // Score helper reflects plan fit
    const careerRes = CURRICULUM_RESOURCES.find((r) => r.id === 'res-english-for-it-tech')!;
    const workFit = getResourcePlanFit(careerRes, {
      ...DEFAULT_USER_SETTINGS,
      learningGoal: 'work_career',
      currentLevel: 'B1-B2',
    });
    const foundationFit = scoreResourceForPlan(careerRes, {
      ...DEFAULT_USER_SETTINGS,
      learningGoal: 'general_foundation',
      currentLevel: 'A1-A2',
    });
    expect(workFit.score).toBeGreaterThan(foundationFit);
  });

  it('updates activeTrackIds smoothly via applySettingsAndReschedule while preserving completed/custom tracks and honoring lockActiveTracks', () => {
    let state = createInitialAppState();
    const customId = 'custom-work-vid-test-1';
    state = addCustomResource(state, {
      id: customId,
      titleAr: 'فيديو مخصص للعمل',
      channel: 'Custom',
      category: 'custom',
      descriptionAr: 'مورد مخصص محفوظ',
      youtubeUrl: 'https://www.youtube.com/watch?v=77IK9T45kiU',
      videoId: '77IK9T45kiU',
      estMinutes: 15,
      priority: 'normal',
      kind: 'video',
    }).state;
    state = toggleEpisodeWatched(state, 'res-zamerican-letters', 1, true);

    const switched = applySettingsAndReschedule(state, {
      learningGoal: 'work_career',
      currentLevel: 'B1-B2',
    });
    expect(switched.state.settings.activeTrackIds).toContain(customId);
    expect(switched.state.settings.activeTrackIds).toContain('res-zamerican-letters');
    expect(switched.state.settings.activeTrackIds).not.toEqual(state.settings.activeTrackIds);

    const videoTasks = switched.state.tasks.filter((t) => Boolean(t.resourceId));
    expect(videoTasks.length).toBeGreaterThan(0);
    expect(videoTasks.every((t) => typeof t.planSuitabilityScore === 'number')).toBe(true);
    expect(videoTasks.every((t) => Boolean(t.planMatchReasonAr))).toBe(true);

    // Locked mode keeps manual activeTrackIds intact
    const manualTracks = ['res-zamerican-letters', 'res-bbc-6min-english'];
    const lockedState: AppState = {
      ...switched.state,
      settings: {
        ...switched.state.settings,
        activeTrackIds: manualTracks,
        lockActiveTracks: true,
      },
    };
    const afterLockedSwitch = applySettingsAndReschedule(lockedState, {
      learningGoal: 'listening_speaking',
      currentLevel: 'A1-A2',
      lockActiveTracks: true,
    });
    expect(afterLockedSwitch.state.settings.activeTrackIds).toEqual(manualTracks);
  });
});

describe('In-App AI Source Ranking & Next Lesson Picker', () => {
  const emojiRegex = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;

  it('builds deterministic local rankings & next lesson responsive to plan, progress, weak spots, and focus note', async () => {
    const workB2State = createInitialAppState({
      learningGoal: 'work_career',
      currentLevel: 'B2-C1',
      aiTutor: {
        providerId: 'local',
        model: 'hossam-coach-v2',
        apiKeys: {},
        autoSpeak: false,
        defaultMode: 'daily_chat',
      },
    });
    const foundationA1State = createInitialAppState({
      learningGoal: 'general_foundation',
      currentLevel: 'A1-A2',
      aiTutor: {
        providerId: 'local',
        model: 'hossam-coach-v2',
        apiKeys: {},
        autoSpeak: false,
        defaultMode: 'daily_chat',
      },
    });

    const workRec = await rankSourcesAndPickNextLessonWithAi({ state: workB2State });
    const foundationRec = await rankSourcesAndPickNextLessonWithAi({ state: foundationA1State });

    expect(workRec.usedFallback).toBe(true);
    expect(workRec.rankedVideoSources.length).toBe(CURRICULUM_RESOURCES.length);
    expect(workRec.rankedExternalChannels.length).toBe(CURATED_EXTERNAL_CHANNELS.length);
    expect(workRec.rankedVideoSources.map((v) => v.rank)).toEqual(
      workRec.rankedVideoSources.map((_, idx) => idx + 1),
    );
    expect(workRec.topVideoResourceId).not.toBe(foundationRec.topVideoResourceId);
    expect(workRec.topExternalChannelId).not.toBe(foundationRec.topExternalChannelId);

    // Zero Unicode emojis in any recommendation text
    const textDump = [
      workRec.headlineAr,
      workRec.summaryAr,
      workRec.planFitNoteAr,
      workRec.topVideoReasonAr,
      workRec.topExternalChannelReasonAr,
      workRec.nextLesson.reasonAr,
      workRec.nextLesson.recommendedActionAr,
      ...workRec.rankedVideoSources.slice(0, 10).map((v) => v.reasonAr),
      ...workRec.rankedExternalChannels.slice(0, 10).map((c) => c.reasonAr),
    ].join(' ');
    expect(emojiRegex.test(textDump)).toBe(false);

    // Custom focus note shifts top recommendation toward AI / LLMs
    const aiFocused = buildLocalAiSourceAndLessonRecommendation(
      workB2State,
      'أريد التركيز على الذكاء الاصطناعي AI والـ LLM',
    );
    const top5AiIds = aiFocused.rankedVideoSources.slice(0, 5).map((v) => v.resourceId);
    expect(
      top5AiIds.some((id) => ['res-3b1b-ai-llms', 'res-work-ai-prompts', 'res-career-ai-agents-rag'].includes(id)),
    ).toBe(true);

    // Progress (passing lesson 1 + failing lesson 2 + weak pronunciation) adapts nextLesson & score
    let progressed = recordAiLessonVerification(foundationA1State, {
      lessonId: INTERACTIVE_LESSONS[0].id,
      passed: true,
      scorePct: 92,
      feedbackAr: 'ممتاز',
      studentAnswerEn: INTERACTIVE_LESSONS[0].aiVerificationSampleEn,
      verifiedAt: '2026-11-28T10:00:00Z',
    });
    progressed = recordAiLessonVerification(progressed, {
      lessonId: INTERACTIVE_LESSONS[1].id,
      passed: false,
      scorePct: 54,
      feedbackAr: 'راجع نطق الأرقام',
      studentAnswerEn: 'Fourteen forty',
      verifiedAt: '2026-11-28T10:30:00Z',
    });
    progressed = recordPronunciationScore(progressed, 'ph-p-b', 45);
    progressed = recordPostVideoComprehension(progressed, {
      resourceId: 'res-bbc-tim-pronunciation',
      videoTitleAr: 'ورشة نطق BBC Tim',
      scorePct: 50,
      passed: false,
      teacherFeedbackAr: 'تحتاج لمراجعة مخارج الأصوات القصيرة.',
      completedAt: '2026-11-28T11:00:00Z',
    });

    const progRec = buildLocalAiSourceAndLessonRecommendation(progressed);
    expect(progRec.nextLesson.lessonId).toBe(INTERACTIVE_LESSONS[1].id);
    const timEntry = progRec.rankedVideoSources.find(
      (v) => v.resourceId === 'res-bbc-tim-pronunciation',
    );
    expect(timEntry?.score).toBeGreaterThan(60);
  });

  it('parses mocked multi-key AI JSON responses and enforces strict ID validation rejecting hallucinated IDs', async () => {
    const state = createInitialAppState({
      learningGoal: 'work_career',
      currentLevel: 'B1-B2',
    });

    const validMockFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        provider: 'groq',
        model: 'llama-3.3-70b-versatile',
        choices: [
          {
            message: {
              content: JSON.stringify({
                headlineAr: 'خطة عمل احترافية 🚀',
                summaryAr: 'تم اختيار أفضل مسار لك لتقوية لغة العمل.',
                nextLessonId: 'lesson-1-alphabet-greetings',
                nextLessonReasonAr: 'أول خطوة مفتوحة الآن 💡',
                nextLessonActionAr: 'ابدأ بحل التمرين التفاعلي الأول.',
                suggestedStep: 2,
                topVideoResourceId: 'res-english-for-it-tech',
                topVideoEpisodeIndex: 2,
                topVideoReasonAr: 'مناسب مباشرة لاجتماعات المطورين والتقنية.',
                topExternalChannelId: 'plat-bc-business',
                topExternalChannelReasonAr: 'بوابة إنجليزية الأعمال الرسمية.',
                rankedVideoSources: [
                  {
                    resourceId: 'res-english-for-it-tech',
                    score: 97,
                    reasonAr: 'ممتاز لاجتماعات العمل.',
                  },
                  {
                    resourceId: 'hallucinated-fake-video-999',
                    score: 99,
                    reasonAr: 'Should be ignored',
                  },
                ],
                rankedExternalChannels: [
                  {
                    channelId: 'plat-bc-business',
                    score: 96,
                    reasonAr: 'أقوى منصة للأعمال.',
                  },
                  {
                    channelId: 'fake-channel-xyz',
                    score: 100,
                    reasonAr: 'Should be ignored',
                  },
                ],
              }),
            },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const aiRec = await rankSourcesAndPickNextLessonWithAi({
      state,
      userFocusNoteAr: 'أحتاج لغة عمل واجتماعات برمجة',
      fetchFn: validMockFetch,
    });

    expect(aiRec.usedFallback).toBe(false);
    expect(aiRec.providerId).toBe('groq');
    expect(aiRec.topVideoResourceId).toBe('res-english-for-it-tech');
    expect(aiRec.topVideoEpisodeIndex).toBe(2);
    expect(aiRec.topExternalChannelId).toBe('plat-bc-business');
    expect(aiRec.nextLesson.lessonId).toBe('lesson-1-alphabet-greetings');
    expect(aiRec.nextLesson.suggestedStep).toBe(2);
    expect(aiRec.rankedVideoSources.some((v) => v.resourceId === 'hallucinated-fake-video-999')).toBe(
      false,
    );
    expect(aiRec.rankedExternalChannels.some((c) => c.channelId === 'fake-channel-xyz')).toBe(false);
    // Emoji stripping verified
    expect(emojiRegex.test(`${aiRec.headlineAr} ${aiRec.nextLesson.reasonAr}`)).toBe(false);

    // Locked or hallucinated top IDs fall back strictly to valid local choices
    const badIdMockFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        provider: 'kilo',
        model: 'kilo-auto/free',
        choices: [
          {
            message: {
              content: JSON.stringify({
                headlineAr: 'ترشيح مخصص',
                summaryAr: 'تجربة التحقق الصارم.',
                nextLessonId: 'lesson-12-present-perfect-fluency', // locked when step 1
                topVideoResourceId: 'non-existent-video-id',
                topExternalChannelId: 'non-existent-channel-id',
              }),
            },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const validatedRec = await rankSourcesAndPickNextLessonWithAi({
      state,
      fetchFn: badIdMockFetch,
    });
    expect(validatedRec.nextLesson.lessonId).toBe(INTERACTIVE_LESSONS[0].id);
    expect(
      CURRICULUM_RESOURCES.some((r) => r.id === validatedRec.topVideoResourceId),
    ).toBe(true);
    expect(
      CURATED_EXTERNAL_CHANNELS.some((c) => c.id === validatedRec.topExternalChannelId),
    ).toBe(true);
  });

  it('tracks live YouTube video watch %, challenges, site-wide events, feeds AI prompt, and evolves plan', () => {
    let state = createInitialAppState({ currentLevel: 'A1-A2', learningGoal: 'daily_fluency' });

    // Partial watch (<80%) records telemetry & boosts continue-watching score without marking complete
    state = recordVideoWatchProgress(state, {
      resourceId: 'res-all-ears-english-b2',
      videoId: 'FRpY0CJAqkQ',
      titleAr: 'حوار بودكاست أمريكي عن العمل',
      episodeIndex: 1,
      lastPositionSec: 240,
      durationSec: 800,
      deltaWatchedSeconds: 120,
      playbackRate: 0.9,
    });
    expect(state.studyTelemetry?.videoWatchLogs?.['res-all-ears-english-b2']?.watchPct).toBe(30);
    expect(state.studyTelemetry?.completedVideoIds).not.toContain('res-all-ears-english-b2');

    // Finishing >= 80% automatically marks episode & completedVideoIds
    state = recordVideoWatchProgress(state, {
      resourceId: 'res-all-ears-english-b2',
      videoId: 'FRpY0CJAqkQ',
      titleAr: 'حوار بودكاست أمريكي عن العمل',
      episodeIndex: 1,
      lastPositionSec: 680,
      durationSec: 800,
      deltaWatchedSeconds: 180,
      playbackRate: 1,
    });
    expect(state.studyTelemetry?.videoWatchLogs?.['res-all-ears-english-b2']?.watchPct).toBe(85);
    expect(state.studyTelemetry?.completedVideoIds).toContain('res-all-ears-english-b2');
    expect(state.watchedEpisodes['res-all-ears-english-b2']).toContain(1);

    // Record interactive challenge + external platform visit + generic tab activity
    state = recordChallengeCompletion(state, 'mc-a1-listening-connected', 100, 30, 'تحدي أذن المتحدث');
    state = recordExternalPlatformVisit(state, 'plat-voscreen', 'Voscreen Interactive Video Challenges');
    state = recordSiteActivityEvent(state, {
      kind: 'tab_visit',
      titleAr: 'انتقلت إلى مختبر الكتابة السريعة بالكيبورد',
      routeTab: 'typing',
    });

    expect(state.studyTelemetry?.completedChallengeIds).toContain('mc-a1-listening-connected');
    expect(state.studyTelemetry?.externalPlatformHits?.['plat-voscreen']?.clicks).toBe(1);
    expect((state.studyTelemetry?.recentEvents ?? []).length).toBeGreaterThanOrEqual(4);

    // Unified AI prompt sees live watched video & site activity
    const prompt = buildUnifiedTutorSystemPrompt({
      state,
      mode: 'daily_chat',
    });
    expect(prompt).toContain('حوار بودكاست أمريكي عن العمل');
    expect(prompt).toContain('Completed challenges=1');
    expect(prompt).toContain('Recent site-wide activity feed');

    // Sanitize & merge preserve all new telemetry structures cleanly
    const rehydrated = sanitizeStudyTelemetry(JSON.parse(JSON.stringify(state.studyTelemetry)));
    expect(rehydrated?.videoWatchLogs?.['res-all-ears-english-b2']?.watchPct).toBe(85);
    expect(rehydrated?.completedChallengeIds).toEqual(['mc-a1-listening-connected']);
    const merged = mergeStudyTelemetry(rehydrated, createInitialAppState().studyTelemetry);
    expect(merged?.externalPlatformHits?.['plat-voscreen']?.clicks).toBe(1);

    // Completing early A0-A1 lessons triggers Plan Evolution readiness A1-A2 -> A2-B1
    for (let i = 0; i < 6; i += 1) {
      state = recordAiLessonVerification(state, {
        lessonId: INTERACTIVE_LESSONS[i].id,
        passed: true,
        scorePct: 88,
        feedbackAr: 'ممتاز',
        studentAnswerEn: INTERACTIVE_LESSONS[i].aiVerificationSampleEn,
        verifiedAt: '2026-11-28T10:00:00Z',
      });
    }
    const evolution = analyzeProgressAndEvolvePlan(state);
    expect(evolution.shouldUpgradeLevel).toBe(true);
    expect(evolution.suggestedNextLevel).toBe('A2-B1');

    const evolved = applyPlanEvolution(state);
    expect(evolved.evolved).toBe(true);
    expect(evolved.nextLevel).toBe('A2-B1');
    expect(evolved.state.settings.currentLevel).toBe('A2-B1');
  });
});

describe('A0 Foundational Zero Pedagogy, Smart Placement & Live Plan Reordering', () => {
  it('marks Lessons 1-3 as A0 listen-only & foundational-zero with A-Z vowel and single starter word drills', () => {
    expect(INTERACTIVE_LESSONS[0].cefrLevel).toBe('A0');
    expect(INTERACTIVE_LESSONS[0].isListenOnlyStage3).toBe(true);
    expect(INTERACTIVE_LESSONS[0].isFoundationalZero).toBe(true);
    expect(INTERACTIVE_LESSONS[1].isListenOnlyStage3).toBe(true);
    expect(INTERACTIVE_LESSONS[1].isFoundationalZero).toBe(true);
    expect(INTERACTIVE_LESSONS[2].isListenOnlyStage3).toBe(true);
    expect(INTERACTIVE_LESSONS[2].isFoundationalZero).toBe(true);
    expect(INTERACTIVE_LESSONS[3].isListenOnlyStage3).toBeUndefined();

    const l1Words = INTERACTIVE_LESSONS[0].vocabCards.map((c) => c.wordEn);
    expect(l1Words).toEqual(
      expect.arrayContaining(['A, E, I, O, U', 'Book', 'Pen', 'Name', 'Hello / Hi']),
    );
    expect(PHONETIC_DRILLS.some((d) => d.id === 'ph-az-vowels')).toBe(true);

    const freshState = createInitialAppState({ currentLevel: 'A1-A2' });
    expect(isFoundationalZeroBeginner(freshState, INTERACTIVE_LESSONS[0])).toBe(true);

    const prompt = buildUnifiedTutorSystemPrompt({
      state: freshState,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[0],
    });
    expect(prompt).toContain('FOUNDATIONAL ZERO (A0) STRICT RULE');
    expect(prompt).toContain('STRICTLY FORBID open-ended English conversation questions');

    const localReply = generateLocalCoachReply({
      message: 'مرحبا',
      state: freshState,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[0],
    });
    expect(localReply).toContain('A, E, I, O, U');
    expect(localReply).toContain('Book');
    expect(localReply).not.toContain('Past Simple');
  });

  it('evaluates SMART_PLACEMENT_QUESTIONS accurately for A0 zero, A2 intermediate, and B2-C1 mastery and persists via storage', () => {
    expect(SMART_PLACEMENT_QUESTIONS).toHaveLength(8);
    const baseState = createInitialAppState();

    // Case 1: Learner picks "unknown" on Q1 -> A0 starting at Step 1 with phonics/Murad/Taleek first
    const a0Outcome = evaluatePlacementAndReorderPlan(baseState, {
      'pl-q1-a0-alphabet': 'unknown',
    });
    expect(a0Outcome.result.detectedCefr).toBe('A0');
    expect(a0Outcome.result.detectedBand).toBe('A1-A2');
    expect(a0Outcome.result.startingLessonOrder).toBe(1);
    expect(a0Outcome.nextState.settings.currentLevel).toBe('A1-A2');
    expect(a0Outcome.nextState.placementResult?.detectedCefr).toBe('A0');
    expect(a0Outcome.nextState.lastAiBrainDecision?.headlineAr).toContain('A0');
    expect(getLearnerProgressReport(a0Outcome.nextState).unlockedStepNumber).toBe(1);

    const day1IdsA0 = a0Outcome.nextState.tasks
      .filter((t) => t.dayIndex === 1)
      .map((t) => t.resourceId)
      .filter(Boolean);
    expect(day1IdsA0).toEqual(
      expect.arrayContaining(['res-zamerican-letters']),
    );

    // Storage round-trip keeps placementResult & smartPlanNotesAr intact
    const memStorage = createMemoryStorage();
    saveAppState(a0Outcome.nextState, memStorage);
    const reloaded = loadAppState(memStorage);
    expect(reloaded.placementResult?.detectedCefr).toBe('A0');
    expect((reloaded.smartPlanNotesAr ?? []).length).toBeGreaterThan(0);

    // Case 2: Passes Q1-Q4, misses Q5 (past tense) -> A2-B1 starting at Step 8
    const a2Answers: Record<string, number | 'unknown'> = {};
    SMART_PLACEMENT_QUESTIONS.slice(0, 4).forEach((q) => {
      a2Answers[q.id] = q.correctIndex;
    });
    a2Answers['pl-q5-a2-past'] = 0; // wrong 'goed'
    const a2Outcome = evaluatePlacementAndReorderPlan(baseState, a2Answers);
    expect(a2Outcome.result.detectedCefr).toBe('A2');
    expect(a2Outcome.result.detectedBand).toBe('A2-B1');
    expect(a2Outcome.result.startingLessonOrder).toBe(8);
    expect(getLearnerProgressReport(a2Outcome.nextState).unlockedStepNumber).toBe(8);

    // Case 3: Passes all 8 questions -> B2-C1 with all 12 core lessons unlocked
    const allCorrect: Record<string, number> = {};
    SMART_PLACEMENT_QUESTIONS.forEach((q) => {
      allCorrect[q.id] = q.correctIndex;
    });
    const b2Outcome = evaluatePlacementAndReorderPlan(baseState, allCorrect);
    expect(b2Outcome.result.detectedBand).toBe('B2-C1');
    expect(b2Outcome.result.correctCount).toBe(8);
    expect(getLearnerProgressReport(b2Outcome.nextState).completedStepsCount).toBe(12);
  });

  it('reorders incomplete tasks non-randomly via reorderPlanByLiveProgress based on telemetry, quizzes, pronunciation, and lessonGates', () => {
    let state = createInitialAppState({ currentLevel: 'A1-A2' });
    // Complete one task first to ensure completed tasks stay untouched
    const firstTaskId = state.tasks[0].id;
    state = toggleTaskStatus(state, firstTaskId, 'completed');
    const completedSnapshot = state.tasks.find((t) => t.id === firstTaskId)!;

    // Pick a lower-priority task deep in the schedule and simulate partial watch + active lesson gate + weak quiz
    const deepVideoTask = [...state.tasks]
      .reverse()
      .find((t) => t.status === 'pending' && Boolean(t.resourceId));
    expect(deepVideoTask).toBeDefined();
    const targetResId = deepVideoTask!.resourceId!;

    state = recordVideoWatchProgress(state, {
      resourceId: targetResId,
      titleAr: deepVideoTask!.titleAr,
      lastPositionSec: 180,
      durationSec: 600,
      deltaWatchedSeconds: 180,
    });
    state = recordPronunciationScore(state, 'ph-p-b', 45);
    state = recordChallengeCompletion(state, 'mc-a0-intro', 60, 25, 'تحدي البداية');
    state = recordQuizResult(state, {
      quizId: 'quiz-a0-alphabet-greetings',
      completed: false,
      bestScorePct: 50,
      lastScorePct: 50,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-28T11:00:00Z',
      wrongQuestionIds: ['q1'],
    });
    state = updateLessonStageGate(state, 'lesson-1-alphabet-greetings', {
      videoWatchedPct: 50,
      workbookStudied: true,
    });

    const { nextState, summaryAr } = reorderPlanByLiveProgress(state);
    expect(summaryAr).toContain('إعادة ترتيب');
    expect(nextState.lastAiBrainDecision?.model).toBe('live-progress-rebalancer-v1');

    // Completed task preserved on its original day & slot
    const preservedCompleted = nextState.tasks.find((t) => t.id === firstTaskId);
    expect(preservedCompleted?.status).toBe('completed');
    expect(preservedCompleted?.dayIndex).toBe(completedSnapshot.dayIndex);
    expect(preservedCompleted?.slot).toBe(completedSnapshot.slot);

    // Partially watched resource was promoted ahead to the earliest incomplete day
    const movedVideoTask = nextState.tasks.find(
      (t) => t.resourceId === targetResId && t.status !== 'completed',
    );
    expect(movedVideoTask).toBeDefined();
    expect(movedVideoTask!.dayIndex).toBeLessThan(deepVideoTask!.dayIndex);
    expect(movedVideoTask!.planMatchReasonAr).toContain('استكمال فيديو بدأته بالفعل');
  });

  it('forces liveVoiceEngine Track 2 opening greeting on Lesson 1 to echo letter sounds & single starter words without open-ended conversation', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ ok: false, configured: false }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    try {
      const controller = createLiveVoiceController({
        state: createInitialAppState({ currentLevel: 'A1-A2' }),
        lesson: INTERACTIVE_LESSONS[0],
        mode: 'daily_chat',
      });
      await controller.start();
      const turns = controller.getTranscript();
      await controller.stop();

      expect(turns.length).toBeGreaterThanOrEqual(1);
      expect(turns[0].textEn).toContain('Book');
      expect(turns[0].textEn).toContain('Pen');
      expect(turns[0].textAr).toContain('أصوات الحروف');
      expect(turns[0].textEn).not.toContain('say one sentence');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Teacher Directives, Voice Session Telemetry, Micro-Cadence Plan & Reports', () => {
  const emojiRegex = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
  const arabicRegex = /[\u0600-\u06FF]/;

  it('applies teacher directives, honors priorityLessonId & recommendedLevel, acknowledges status, and persists via storage', () => {
    const storage = createMemoryStorage();
    let state = createInitialAppState({ currentLevel: 'A1-A2' });
    state = {
      ...state,
      teacherMonitor: {
        roomCode: 'HOSSAM-4T2P',
        teacherPinHash: 'a'.repeat(64),
        studentNameAr: 'حسام',
        teacherNameAr: 'أستاذ كريم',
        cloudShareEnabled: true,
      },
    };

    const directive = createTeacherDirective({
      teacherName: 'أستاذ كريم',
      messageAr: 'ابدأ بمراجعة زمن المضارع البسيط مع تمارين الجمل اليوم.',
      priorityLessonId: 'lesson-5-daily-routine-present',
      focusSkillAr: 'المضارع البسيط',
      recommendedLevel: 'A2-B1',
    });

    state = applyTeacherDirectiveToState(state, directive);
    expect(state.settings.currentLevel).toBe('A2-B1');
    expect(state.teacherDirectives).toHaveLength(1);
    expect(state.teacherDirectives?.[0].status).toBe('active');
    expect(state.studyTelemetry?.recentEvents?.[0].kind).toBe('teacher_directive');

    // Assigned lesson resource/quiz or injected teacher task is prioritized to earliest incomplete day
    const prioritizedTask = state.tasks.find(
      (t) =>
        t.status !== 'completed' &&
        (t.id === `task-ai-teacher-${directive.id}` ||
          t.resourceId === 'res-zamerican-grammar' ||
          t.quizId === 'quiz-day2-tenses-sentence-building'),
    );
    expect(prioritizedTask).toBeDefined();
    expect(prioritizedTask?.priority).toBe('critical');
    expect(prioritizedTask?.dayIndex).toBe(1);

    // Acknowledge persists cleanly across storage save/load and backup JSON import/export
    state = acknowledgeTeacherDirective(state, directive.id, 'acknowledged');
    expect(state.teacherDirectives?.[0].status).toBe('acknowledged');

    saveAppState(state, storage);
    const reloaded = loadAppState(storage);
    expect(reloaded.teacherMonitor?.roomCode).toBe('HOSSAM-4T2P');
    expect(reloaded.teacherDirectives?.[0].status).toBe('acknowledged');

    const exported = exportBackupJson(state);
    const imported = importBackupJson(exported, storage);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.teacherMonitor?.roomCode).toBe('HOSSAM-4T2P');
      expect(imported.state.teacherDirectives?.[0].id).toBe(directive.id);
    }
  });

  it('records voice session telemetry into speaking bucket, lesson gate, XP, and activity events', () => {
    let state = createInitialAppState();
    state = recordVoiceSessionTelemetry(state, {
      turnsCount: 4,
      durationSec: 180,
      spokeWordsCount: 38,
      lessonId: 'lesson-1-alphabet-greetings',
    });

    expect(state.studyTelemetry?.byBucketSeconds.speaking).toBe(180);
    expect(state.lessonGates?.['lesson-1-alphabet-greetings']?.discussionTurns).toBe(4);
    expect(state.lessonGates?.['lesson-1-alphabet-greetings']?.discussionPassed).toBe(true);
    expect(state.xpPoints).toBeGreaterThanOrEqual(20);
    expect(state.studyTelemetry?.recentEvents?.[0].kind).toBe('speaking_drill');
  });

  it('splits oversized tasks (>30m) into <=30m micro-sessions and balances daily Input + Vocabulary + Output cadence', () => {
    let state = createInitialAppState();
    expect(state.tasks.some((t) => t.estMinutes > 30)).toBe(true);

    // Complete first task to ensure completed items are preserved intact
    const completedId = state.tasks[0].id;
    state = toggleTaskStatus(state, completedId, 'completed');
    const completedBefore = state.tasks.find((t) => t.id === completedId)!;

    // Add a teacher directive to verify teacher priority stays at the front after micro-cadence rebalance
    const dir = createTeacherDirective({
      teacherName: 'المشرف',
      messageAr: 'أولوية الدرس الأول اليوم.',
      priorityLessonId: 'lesson-1-alphabet-greetings',
    });
    state = applyTeacherDirectiveToState(state, dir);

    const rebalanced = rebalancePlanMicroCadence(state);
    const incompleteAfter = rebalanced.tasks.filter((t) => t.status !== 'completed');
    expect(incompleteAfter.length).toBeGreaterThan(0);
    for (const task of incompleteAfter) {
      expect(task.estMinutes).toBeLessThanOrEqual(30);
    }

    const completedAfter = rebalanced.tasks.find((t) => t.id === completedId)!;
    expect(completedAfter.status).toBe('completed');
    expect(completedAfter.dayIndex).toBe(completedBefore.dayIndex);
    expect(completedAfter.estMinutes).toBe(completedBefore.estMinutes);

    // Active days feature balanced cadence (multiple slots / pillars on Day 1+)
    const day1Incomplete = incompleteAfter.filter((t) => t.dayIndex === 1);
    expect(day1Incomplete.length).toBeGreaterThanOrEqual(2);
    expect(rebalanced.lastAiBrainDecision?.model).toBe('micro-cadence-v1');
    expect(emojiRegex.test(rebalanced.smartPlanNotesAr?.join(' ') ?? '')).toBe(false);
  });

  it('generates clean Arabic WhatsApp teacher summary without emojis and valid PDF progress report', async () => {
    let state = createInitialAppState({ userName: 'حسام' });
    state = {
      ...state,
      teacherMonitor: {
        roomCode: 'HOSSAM-9X4B',
        teacherPinHash: 'b'.repeat(64),
        studentNameAr: 'حسام',
        cloudShareEnabled: true,
      },
    };
    state = recordVideoWatchProgress(state, {
      resourceId: 'res-zamerican-phonetics',
      titleAr: 'كورس الصوتيات',
      lastPositionSec: 450,
      durationSec: 500,
      deltaWatchedSeconds: 450,
    });
    state = recordVoiceSessionTelemetry(state, {
      turnsCount: 3,
      durationSec: 120,
      spokeWordsCount: 24,
      lessonId: 'lesson-1-alphabet-greetings',
    });

    const summaryText = buildTeacherSummaryTextAr(state);
    expect(summaryText).toContain('تقرير متابعة المعلم');
    expect(summaryText).toContain('HOSSAM-9X4B');
    expect(summaryText).toContain('كورس الصوتيات');
    expect(summaryText).toContain('90%');
    expect(emojiRegex.test(summaryText)).toBe(false);

    const pdfBlob = generateTeacherProgressPdfBlob(state);
    expect(pdfBlob).toBeInstanceOf(Blob);
    expect(pdfBlob.type).toBe('application/pdf');
    expect(pdfBlob.size).toBeGreaterThan(1500);
    const pdfText = await pdfBlob.text();
    expect(pdfText.startsWith('%PDF-')).toBe(true);
    expect(arabicRegex.test(pdfText)).toBe(false);
    expect(pdfText).toContain('Teacher Supervision Progress Report');
    expect(pdfText).toContain('HOSSAM-9X4B');
  });
});

describe('V8 Student Presence, Teacher Chat, AI Resource Placement, Lesson-Swap & 3D Bee Assistant', () => {
  const emojiRegex = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;

  it('tracks live student presence heartbeat and persists across storage roundtrip', () => {
    const storage = createMemoryStorage();
    let state = createInitialAppState();
    const today = state.settings.currentDate;
    state = recordActiveStudySeconds(state, 'lessons', 900, today);

    state = updateStudentPresenceState(state, {
      isOnline: true,
      currentTabAr: 'اليوم الدراسي',
      currentLessonTitleAr: 'الخطوة ١: الحروف الإنجليزية',
    });

    expect(state.studentPresence?.isOnline).toBe(true);
    expect(state.studentPresence?.currentTabAr).toBe('اليوم الدراسي');
    expect(state.studentPresence?.currentLessonTitleAr).toBe('الخطوة ١: الحروف الإنجليزية');
    expect(state.studentPresence?.sessionMinutesToday).toBe(15);

    state = updateStudentPresenceState(state, {
      isOnline: false,
      currentLessonTitleAr: undefined,
    });
    expect(state.studentPresence?.isOnline).toBe(false);
    expect(state.studentPresence?.currentLessonTitleAr).toBeUndefined();

    saveAppState(state, storage);
    const reloaded = loadAppState(storage);
    expect(reloaded.studentPresence?.isOnline).toBe(false);
    expect(reloaded.studentPresence?.currentTabAr).toBe('اليوم الدراسي');
  });

  it('adds Teacher <-> Student chat messages, logs teacher_chat events, and caps history at 100', () => {
    let state = createInitialAppState();
    state = addTeacherChatMessage(state, {
      senderRole: 'teacher',
      senderName: 'أستاذ كريم',
      text: 'أهلاً حسام، ركّز اليوم على نطق الحروف المتحركة.',
      attachmentTitle: 'ملف الصوتيات',
      attachmentUrl: 'https://example.com/phonics.pdf',
    });
    expect(state.teacherChatMessages).toHaveLength(1);
    expect(state.teacherChatMessages?.[0].senderRole).toBe('teacher');
    expect(state.teacherChatMessages?.[0].attachmentTitle).toBe('ملف الصوتيات');
    expect(state.studyTelemetry?.recentEvents?.[0].kind).toBe('teacher_chat');

    // Empty message is a no-op
    const unchanged = addTeacherChatMessage(state, {
      senderRole: 'student',
      senderName: 'حسام',
      text: '   ',
    });
    expect(unchanged.teacherChatMessages).toHaveLength(1);

    // Seed 105 messages to confirm chronological cap at newest 100
    const many = Array.from({ length: 105 }, (_, i) => ({
      id: `m-${i + 1}`,
      senderRole: i % 2 === 0 ? ('teacher' as const) : ('student' as const),
      senderName: i % 2 === 0 ? 'المعلم' : 'حسام',
      text: `رسالة رقم ${i + 1}`,
      createdAt: new Date(Date.UTC(2026, 10, 28, 10, 0, i)).toISOString(),
    }));
    const cappedState = addTeacherChatMessage(
      { ...state, teacherChatMessages: many },
      {
        senderRole: 'student',
        senderName: 'حسام',
        text: 'تم يا أستاذ، فهمت القاعدة!',
      },
    );
    expect(cappedState.teacherChatMessages).toHaveLength(100);
    expect(
      cappedState.teacherChatMessages?.[cappedState.teacherChatMessages.length - 1].text,
    ).toBe('تم يا أستاذ، فهمت القاعدة!');
  });

  it('allows same-level horizontal lesson swaps while strictly blocking locked higher CEFR levels', () => {
    const base = createInitialAppState({ currentLevel: 'A1-A2' });

    // On A0 (strictStepLock: true), student can switch topics ONLY within A0 (Lessons 1-4)
    const allowedA0Cases: Array<[string, string]> = [
      ['lesson-4-articles-objects', 'lesson-4-articles-objects'],
      ['أسهل / حروف', 'lesson-1-alphabet-greetings'],
      ['أرقام', 'lesson-2-numbers-polite'],
      ['قواعد', 'lesson-3-pronouns-to-be'],
    ];

    for (const [preference, expectedId] of allowedA0Cases) {
      const outcome = switchTodayLessonByPreference(base, preference);
      expect(outcome.wasBlocked).toBeFalsy();
      expect(outcome.selectedLesson.id).toBe(expectedId);
      expect(outcome.selectedLesson.cefrLevel).toBe('A0');
      expect(outcome.nextState.strictStepLock).toBe(true);
      expect(emojiRegex.test(outcome.confirmationAr)).toBe(false);
      expect(outcome.nextState.studyTelemetry?.recentEvents?.[0].kind).toBe('lesson_swapped');
      expect(outcome.nextState.smartPlanNotesAr?.[0]).toContain(
        outcome.selectedLesson.titleAr,
      );

      // Selected lesson is promoted to morning1 critical on the active day
      const activeDay = getDaySummaries(outcome.nextState).find((d) =>
        d.tasks.some((t) => t.notesAr?.includes(expectedId)),
      );
      expect(activeDay).toBeDefined();
      const topTask = activeDay?.tasks.find((t) => t.slot === 'morning1' && t.status !== 'completed');
      expect(topTask?.priority).toBe('critical');
      expect(topTask?.notesAr).toContain(expectedId);
    }

    // Higher CEFR levels (A1/A2/B1) MUST be blocked while learner is on A0
    for (const blockedPref of ['lesson-9-daily-errands', 'استماع', 'متقدم', 'حروف الجر']) {
      const blockedOutcome = switchTodayLessonByPreference(base, blockedPref);
      expect(blockedOutcome.wasBlocked).toBe(true);
      expect(blockedOutcome.nextState).toBe(base);
      expect(blockedOutcome.confirmationAr).toContain('مقفل');
      expect(blockedOutcome.nextState.strictStepLock).toBe(true);
    }

    // When learner explicitly unlocks all levels (strictStepLock: false), upper topics map accurately
    const unlockedBase = { ...base, strictStepLock: false };
    const unlockedCases: Array<[string, string]> = [
      ['استماع', 'lesson-7-listening-family-city'],
      ['محادثة', 'lesson-9-daily-errands'],
      ['حروف الجر', 'lesson-6-prepositions-rescue'],
      ['عمل / تقنية', 'lesson-12-present-perfect-fluency'],
    ];
    for (const [preference, expectedId] of unlockedCases) {
      const outcome = switchTodayLessonByPreference(unlockedBase, preference);
      expect(outcome.wasBlocked).toBeFalsy();
      expect(outcome.selectedLesson.id).toBe(expectedId);
      expect(isLessonUnlocked(outcome.nextState, outcome.selectedLesson.orderIndex)).toBe(true);
    }
  });

  it('analyzes and places teacher-attached YouTube and PDF resources into plan via AI + deterministic fallback', async () => {
    const base = createInitialAppState({
      currentLevel: 'A1-A2',
      aiTutor: {
        providerId: 'local',
        model: 'hossam-coach-v2',
        apiKeys: {},
        autoSpeak: false,
        defaultMode: 'daily_chat',
      },
    });

    // 1. YouTube listening resource -> deterministic fallback places in listening lesson & customResources
    const ytRes = await analyzeAndPlaceTeacherResourceWithAi(base, {
      titleAr: 'BBC Listening Practice for Family & City',
      kind: 'youtube',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      notesAr: 'تدريب استماع قصير للمستوى الأول',
      addedByTeacherName: 'أستاذ كريم',
    });

    expect(ytRes.placedResource.kind).toBe('youtube');
    expect(ytRes.placedResource.aiTargetLessonId).toBe('lesson-7-listening-family-city');
    expect(ytRes.placedResource.aiTargetCefr).toBe('A1');
    expect(ytRes.placedResource.aiPlacedDayNumber).toBeGreaterThanOrEqual(1);
    expect(emojiRegex.test(ytRes.explanationAr)).toBe(false);

    expect(ytRes.nextState.teacherResources).toHaveLength(1);
    expect(ytRes.nextState.customResources).toHaveLength(1);
    expect(ytRes.nextState.customResources[0].videoId).toBe('dQw4w9WgXcQ');
    expect(
      ytRes.nextState.settings.activeTrackIds.includes(
        ytRes.nextState.customResources[0].id,
      ),
    ).toBe(true);
    expect(
      ytRes.nextState.tasks.some(
        (t) =>
          t.dayIndex === ytRes.placedResource.aiPlacedDayNumber &&
          t.resourceId === ytRes.nextState.customResources[0].id,
      ),
    ).toBe(true);
    expect(ytRes.nextState.studyTelemetry?.recentEvents?.[0].kind).toBe(
      'teacher_resource',
    );

    // 2. PDF Phonics practice sheet with online AI router override
    const onlineState = createInitialAppState({
      aiTutor: {
        providerId: 'auto',
        model: 'kilo-auto/free',
        apiKeys: {},
        autoSpeak: false,
        defaultMode: 'daily_chat',
      },
    });
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          ok: true,
          provider: 'pollinations',
          model: 'openai',
          reply: JSON.stringify({
            aiPlacedDayNumber: 2,
            aiTargetLessonId: 'lesson-1-alphabet-greetings',
            aiTargetCefr: 'A0',
            aiPlacementReasonAr: 'ورقة تدريب مثالية لتثبيت أصوات الحروف في بداية الخطة.',
          }),
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    ) as unknown as typeof fetch;

    const pdfRes = await analyzeAndPlaceTeacherResourceWithAi(onlineState, {
      titleAr: 'English Phonics Practice Sheet',
      kind: 'pdf_file',
      fileName: 'phonics_sheet.pdf',
      fileDataUrl: 'data:application/pdf;base64,JVBERi0xLjQK',
      addedByTeacherName: 'أستاذ كريم',
      fetchFn: mockFetch,
    });

    expect(pdfRes.placedResource.aiPlacedDayNumber).toBe(2);
    expect(pdfRes.placedResource.aiTargetLessonId).toBe('lesson-1-alphabet-greetings');
    expect(pdfRes.placedResource.aiTargetCefr).toBe('A0');
    expect(pdfRes.placedResource.aiPlacementReasonAr).toContain('تثبيت أصوات الحروف');
    expect(pdfRes.nextState.tasks.some((t) => t.dayIndex === 2 && t.titleAr.includes('English Phonics Practice Sheet'))).toBe(true);
  });

  it('builds role welcome summaries and handles Bee assistant questions & automatic student lesson swaps', async () => {
    let state = createInitialAppState({
      userName: 'حسام',
      aiTutor: {
        providerId: 'local',
        model: 'hossam-coach-v2',
        apiKeys: {},
        autoSpeak: false,
        defaultMode: 'daily_chat',
      },
    });
    state = updateStudentPresenceState(state, {
      isOnline: true,
      currentTabAr: 'الاستوديو',
      currentLessonTitleAr: 'الخطوة ١',
      sessionMinutesToday: 18,
    });
    state = addTeacherChatMessage(state, {
      senderRole: 'teacher',
      senderName: 'أستاذ عمر',
      text: 'أحسنت يا حسام في تدريب اليوم.',
    });

    const studentWelcome = buildRoleWelcomeSummaryAr(state, 'student');
    expect(studentWelcome.greetingAr).toContain('حسام');
    expect(studentWelcome.summaryAr.length).toBeGreaterThan(20);
    expect(studentWelcome.speakTextEn.length).toBeGreaterThan(10);
    expect(studentWelcome.highlightsAr.length).toBeGreaterThanOrEqual(2);
    expect(emojiRegex.test(studentWelcome.greetingAr + studentWelcome.summaryAr)).toBe(false);

    const teacherWelcome = buildRoleWelcomeSummaryAr(state, 'teacher');
    expect(teacherWelcome.summaryAr).toContain('نشط الآن');
    expect(teacherWelcome.speakTextEn).toContain('online');
    expect(emojiRegex.test(teacherWelcome.greetingAr + teacherWelcome.summaryAr)).toBe(false);

    // Informational question about today's lesson MUST NOT swap lesson
    const infoAnswer = await askBeeAssistant(state, 'student', 'شو درس اليوم؟');
    expect(infoAnswer.updatedState).toBeUndefined();
    expect(infoAnswer.replyAr).toContain('الخطوة ١');
    expect(infoAnswer.speakEn).toBeTruthy();

    // Student request to swap to same-level grammar MUST execute swap and return updatedState
    const swapAnswer = await askBeeAssistant(state, 'student', 'أريد قواعد الآن');
    expect(swapAnswer.updatedState).toBeDefined();
    expect(swapAnswer.actionTakenAr).toContain('الخطوة ٣');
    expect(swapAnswer.updatedState?.studyTelemetry?.recentEvents?.[0].kind).toBe(
      'lesson_swapped',
    );
    expect(emojiRegex.test(swapAnswer.replyAr)).toBe(false);

    // Higher-level jump on A0 must be gracefully blocked without mutating state
    const blockedSwapAnswer = await askBeeAssistant(state, 'student', 'بدي محادثة يومية');
    expect(blockedSwapAnswer.updatedState).toBeUndefined();
    expect(blockedSwapAnswer.replyAr).toContain('مقفل');

    // Welcome summary and Today lesson query MUST reflect the swapped A0 grammar lesson (Lesson 3), not Lesson 1
    const swappedWelcome = buildRoleWelcomeSummaryAr(
      swapAnswer.updatedState!,
      'student',
    );
    expect(swappedWelcome.summaryAr).toContain('الخطوة ٣');
    expect(swappedWelcome.highlightsAr[0]).toContain('الخطوة ٣');
    const swappedTodayInfo = await askBeeAssistant(
      swapAnswer.updatedState!,
      'student',
      'شو درس اليوم؟',
    );
    expect(swappedTodayInfo.replyAr).toContain('الخطوة ٣');

    // Teacher presence & weak spot queries
    const teacherPresenceReply = await askBeeAssistant(
      state,
      'teacher',
      'هل حسام نشط الآن؟',
    );
    expect(teacherPresenceReply.replyAr).toContain('نشط الآن');
    expect(teacherPresenceReply.replyAr).toContain('18 دقيقة');
  });

  it('preserves teacher_chat, teacher_resource, and lesson_swapped activity events across storage and cloud hydration', async () => {
    const storage = createMemoryStorage();
    let state = createInitialAppState({
      aiTutor: {
        providerId: 'local',
        model: 'hossam-coach-v2',
        apiKeys: {},
        autoSpeak: false,
        defaultMode: 'daily_chat',
      },
    });
    state = addTeacherChatMessage(state, {
      senderRole: 'student',
      senderName: 'حسام',
      text: 'مرحباً أستاذ، هذا سؤال سريع.',
    });
    const placed = await analyzeAndPlaceTeacherResourceWithAi(state, {
      titleAr: 'ملخص حروف الجر',
      kind: 'pdf_file',
      fileName: 'prep.pdf',
      addedByTeacherName: 'أستاذ كريم',
    });
    state = placed.nextState;
    state = switchTodayLessonByPreference(state, 'قواعد').nextState;

    const kindsBefore = (state.studyTelemetry?.recentEvents ?? []).map((e) => e.kind);
    expect(kindsBefore).toEqual(
      expect.arrayContaining(['teacher_chat', 'teacher_resource', 'lesson_swapped']),
    );

    saveAppState(state, storage);
    const loaded = loadAppState(storage);
    const kindsAfterStorage = (loaded.studyTelemetry?.recentEvents ?? []).map(
      (e) => e.kind,
    );
    expect(kindsAfterStorage).toEqual(
      expect.arrayContaining(['teacher_chat', 'teacher_resource', 'lesson_swapped']),
    );

    const hydratedCloud = hydrateCloudState(state)!;
    const reconciled = reconcileStates(loaded, hydratedCloud, hydratedCloud.updatedAt);
    const kindsAfterCloud = (reconciled.state.studyTelemetry?.recentEvents ?? []).map(
      (e) => e.kind,
    );
    expect(kindsAfterCloud).toEqual(
      expect.arrayContaining(['teacher_chat', 'teacher_resource', 'lesson_swapped']),
    );
  });
});
