import { describe, expect, it } from 'vitest';
import {
  FINGER_ZONES,
  KEYBOARD_ROWS,
  TYPING_ERGONOMICS_RULES,
  TYPING_LESSONS,
  TYPING_TIMED_MODES,
  calculateTimedTypingMetrics,
  calculateTypingMetrics,
  getFingerGuideForChar,
  getShiftHandForChar,
  resolveTypingLessonById,
} from '@/data/typingLessons';
import {
  INTERACTIVE_LESSONS,
  LESSON_VIDEO_CHECKPOINTS,
  getLessonCheckpoints,
  resolveCheckpointVideoIndex,
} from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import {
  CURRICULUM_RESOURCES,
  FLUENCY_PROGRESSION_TIERS,
  LESSON_VIDEO_BUNDLES,
  buildYouTubeEmbedAtTimeUrl,
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  evaluateVideoPlaybackGuard,
  getLessonVideoBundle,
  resolveVideoCefrLevel,
  resolveVideoIntroBoundarySec,
} from '@/data/curriculum';
import { CHANGELOG_ENTRIES, SITE_VERSION } from '@/data/changelog';
import {
  CURATED_EXTERNAL_CHANNELS,
  DAILY_MICRO_CHALLENGES,
  FREE_ENGLISH_BOOKS_LIBRARY,
  INTERACTIVE_CHALLENGES_LIBRARY,
  buildComprehensionQuestionsForResource,
  buildYouGlishUrl,
  filterFreeBooksLibrary,
  getLessonTeacherPrescription,
} from '@/data/learningLibrary';
import {
  askBeeAssistant,
  buildRoleWelcomeSummaryAr,
  buildUnifiedTutorSystemPrompt,
  evaluateNahoolConversationalCoachTurn,
  generateLocalCoachReply,
  parseNahoolSiteCommand,
} from '@/utils/aiTutor';
import {
  buildPersonalTeacherDailyPlan,
  classifyTaskSkillTrack,
  createInitialAppState,
  recordTypingResult,
} from '@/utils/scheduler';
import type { LearningGoal, StudyTask } from '@/types/coach';

const hasArabicChars = (text: string) => /[\u0600-\u06FF]/.test(text);

describe('v2 12-Lesson Typing Dojo', () => {
  it('provides 12 progressive 2-keys-per-step micro-lessons from F & J through timed 15s/30s/60s fluency', () => {
    expect(TYPING_LESSONS.length).toBe(12);
    expect(TYPING_LESSONS.map((l) => l.orderIndex)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);

    expect(TYPING_LESSONS[0].focusKeysEn).toBe('F & J');
    expect(TYPING_LESSONS[1].focusKeysEn).toBe('D & K');
    expect(TYPING_LESSONS[2].focusKeysEn).toBe('S & L');
    expect(TYPING_LESSONS[3].focusKeysEn).toBe('A & ;');
    expect(TYPING_LESSONS[4].focusKeysEn).toBe('G & H');

    // Step 1 strictly uses only F, J, and spaces
    for (const p of TYPING_LESSONS[0].prompts) {
      expect(p.textEn).toMatch(/^[fj ]+$/);
    }
    // Step 2 strictly adds D and K
    for (const p of TYPING_LESSONS[1].prompts) {
      expect(p.textEn).toMatch(/^[fjdk ]+$/);
    }
    // Step 3 strictly adds S and L
    for (const p of TYPING_LESSONS[2].prompts) {
      expect(p.textEn).toMatch(/^[fjdksl ]+$/);
    }
    // Step 6 focuses on real short home-row English words only
    const lesson6Text = TYPING_LESSONS[5].prompts.map((p) => p.textEn).join(' ');
    for (const word of ['dad', 'sad', 'fall', 'ask', 'salad', 'flask', 'glass']) {
      expect(lesson6Text).toContain(word);
    }
    for (const p of TYPING_LESSONS[5].prompts) {
      expect(p.textEn).toMatch(/^[asdfghjkl; ]+$/);
    }

    // Step 7 covers E & I + R & U
    expect(TYPING_LESSONS[6].focusKeysEn).toContain('E & I');
    expect(TYPING_LESSONS[6].focusKeysEn).toContain('R & U');
    // Step 9 covers bottom row C V M N
    expect(TYPING_LESSONS[8].focusKeysEn).toContain('C V M N');
    // Step 10 covers Capitals with Left/Right Shift
    expect(TYPING_LESSONS[9].prompts.some((p) => /[A-Z]/.test(p.textEn))).toBe(true);
    // Step 11 covers Numbers, %, and code/trading symbols
    const step11Text = TYPING_LESSONS[10].prompts.map((p) => p.textEn).join(' ');
    expect(step11Text).toContain('%');
    expect(step11Text).toContain('XAUUSD');
    expect(step11Text).toContain('git push');
    // Step 12 supports 15s, 30s, 60s timed modes with real sentences from Hossam's lessons
    expect(TYPING_LESSONS[11].timedModesSec).toEqual([15, 30, 60]);
    expect(TYPING_TIMED_MODES.map((m) => m.durationSec)).toEqual([15, 30, 60]);
  });

  it('maps home bumps F and J, uppercase letters, Shift hand opposition, space, and % symbols accurately', () => {
    const fGuide = getFingerGuideForChar('f');
    expect(fGuide.baseKey).toBe('F');
    expect(fGuide.handAr).toBe('اليد اليسرى');
    expect(fGuide.requiresShift).toBe(false);

    const upperG = getFingerGuideForChar('G');
    expect(upperG.baseKey).toBe('G');
    expect(upperG.requiresShift).toBe(true);
    // Left-hand capital G uses Right Shift; right-hand capital H uses Left Shift
    expect(getShiftHandForChar('G')).toBe('right');
    expect(getShiftHandForChar('H')).toBe('left');
    expect(getShiftHandForChar('f')).toBeNull();

    const pct = getFingerGuideForChar('%');
    expect(pct.baseKey).toBe('5');
    expect(pct.requiresShift).toBe(true);

    const space = getFingerGuideForChar(' ');
    expect(space.baseKey).toBe('SPACE');
    expect(space.handAr).toBe('كلا الإبهامين');
  });

  it('computes WPM, timed accuracy, legacy ID resolution, and pass thresholds accurately', () => {
    const res = calculateTypingMetrics({
      targetText: 'Hello Hossam 100% ready!', // 24 chars
      typedLength: 24,
      errorCount: 1,
      elapsedMs: 12000,
      targetWpm: 16,
      minAccuracyPct: 88,
    });
    expect(res.progressPct).toBe(100);
    expect(res.accuracyPct).toBe(96);
    expect(res.wpm).toBeGreaterThanOrEqual(20);
    expect(res.passed).toBe(true);

    const timed = calculateTimedTypingMetrics({
      typedText: TYPING_TIMED_MODES[0].passageEn,
      targetText: TYPING_TIMED_MODES[0].passageEn,
      errorCount: 1,
      durationSec: 15,
    });
    expect(timed.wpm).toBeGreaterThanOrEqual(40);
    expect(timed.accuracyPct).toBeGreaterThanOrEqual(95);
    expect(timed.passed).toBe(true);

    expect(resolveTypingLessonById('typing-1-home-row').id).toBe('typing-6-home-row-words');
    expect(resolveTypingLessonById('typing-12-timed-fluency').id).toBe('typing-12-timed-fluency');
  });

  it('provides full ergonomics posture rules, 9 finger-color zones, and home-bump QWERTY mapping', () => {
    expect(TYPING_ERGONOMICS_RULES.length).toBe(4);
    expect(FINGER_ZONES.length).toBe(9);
    const homeRow = KEYBOARD_ROWS[2];
    const bumps = homeRow.filter((k) => k.isHomeBump).map((k) => k.key);
    expect(bumps).toEqual(['F', 'J']);
    expect(
      KEYBOARD_ROWS.flat().every((k) => FINGER_ZONES.some((z) => z.id === k.fingerId)),
    ).toBe(true);
  });

  it('records best WPM, accuracy, attempts, and XP in typingProgress', () => {
    const initial = createInitialAppState();
    const afterFirst = recordTypingResult(initial, 'typing-1-fj-bumps', 18, 92);
    expect(afterFirst.typingProgress?.['typing-1-fj-bumps']?.bestWpm).toBe(18);
    expect(afterFirst.typingProgress?.['typing-1-fj-bumps']?.passed).toBe(true);
    expect(afterFirst.xpPoints).toBe((initial.xpPoints ?? 0) + 25);

    const afterSecond = recordTypingResult(afterFirst, 'typing-1-fj-bumps', 26, 95);
    expect(afterSecond.typingProgress?.['typing-1-fj-bumps']?.bestWpm).toBe(26);
    expect(afterSecond.typingProgress?.['typing-1-fj-bumps']?.attempts).toBe(2);
  });
});

describe('v2 Multi-Video Bundles, Checkpoints & Open Library', () => {
  it('equips all 12 A0-B1 lessons with multi-video bundles (Arabic foundation + native video) and 3-4 Edpuzzle checkpoints', () => {
    expect(INTERACTIVE_LESSONS.length).toBe(12);

    const nativeChannels = new Set([
      'Speak English With Vanessa',
      'English with Lucy',
      'mmmEnglish',
      'Learn English with Bob the Canadian',
      "Rachel's English",
      'BBC Learning English',
      'VOA Learning English',
      'Business English Benjamin · engVid',
    ]);
    const foundationChannels = new Set([
      'zAmericanEnglish',
      'Taleek',
      'تعلم الانجليزية مع مراد English Language',
      'تعلم الإنجليزية مع أحمد ياغي',
    ]);

    for (const lesson of INTERACTIVE_LESSONS) {
      expect(lesson.whyItMattersAr?.length).toBeGreaterThan(15);
      expect(lesson.simpleBreakdownAr?.length).toBe(3);
      expect(lesson.pronunciationSecretAr?.length).toBeGreaterThan(10);

      // Video bundle checks
      expect(lesson.videoBundle.length).toBeGreaterThanOrEqual(2);
      expect(getLessonVideoBundle(lesson.id)).toEqual(lesson.videoBundle);
      expect(
        lesson.videoBundle.some((v) => foundationChannels.has(v.channel)),
        `Missing foundational Arabic video in ${lesson.id}`,
      ).toBe(true);
      expect(
        lesson.videoBundle.some((v) => nativeChannels.has(v.channel)),
        `Missing native English video in ${lesson.id}`,
      ).toBe(true);
      for (const item of lesson.videoBundle) {
        expect(item.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(item.youtubeUrl).toContain(item.videoId);
      }

      // Timestamped Edpuzzle checkpoints (3-4 per lesson, 100% English prompts/options)
      expect(lesson.videoCheckpoints.length).toBeGreaterThanOrEqual(3);
      expect(lesson.videoCheckpoints.length).toBeLessThanOrEqual(4);
      expect(getLessonCheckpoints(lesson.id)).toEqual(lesson.videoCheckpoints);
      for (const cp of lesson.videoCheckpoints) {
        expect(cp.timeSec).toBeGreaterThan(0);
        expect(hasArabicChars(cp.promptEn)).toBe(false);
        expect(cp.options.length).toBeGreaterThanOrEqual(3);
        expect(cp.correctIndex).toBeGreaterThanOrEqual(0);
        expect(cp.correctIndex).toBeLessThan(cp.options.length);
        for (const opt of cp.options) {
          expect(hasArabicChars(opt)).toBe(false);
        }
        expect(hasArabicChars(cp.explanationEn)).toBe(false);
        expect(cp.explanationAr.length).toBeGreaterThan(10);
        const resolvedIdx = resolveCheckpointVideoIndex(lesson, cp);
        expect(resolvedIdx).toBeGreaterThanOrEqual(0);
        expect(resolvedIdx).toBeLessThan(lesson.videoBundle.length);
      }
    }
  });

  it('includes all required free open books/platforms, CEFR filtering, and YouGlish URL builder', () => {
    const allUrls = FREE_ENGLISH_BOOKS_LIBRARY.map((b) => b.url).join(' ');
    expect(allUrls).toContain('elllo.org');
    expect(allUrls).toContain('americanenglish.state.gov');
    expect(allUrls).toContain('learningenglish.voanews.com');
    expect(allUrls).toContain('human.libretexts.org');
    expect(allUrls).toContain('newsinlevels.com');
    expect(allUrls).toContain('youglish.com');
    expect(allUrls).toContain('collectedny.org');
    expect(allUrls).toContain('english-e-reader.net');
    expect(allUrls).toContain('learnenglish.britishcouncil.org');

    expect(CURATED_EXTERNAL_CHANNELS.some((c) => c.name === 'mmmEnglish')).toBe(true);
    expect(
      CURATED_EXTERNAL_CHANNELS.some((c) => c.name.includes('Bob the Canadian')),
    ).toBe(true);

    expect(buildYouGlishUrl('good morning')).toBe(
      'https://youglish.com/pronounce/good%20morning/english/us',
    );
    expect(buildYouGlishUrl('liquidity sweep', 'uk')).toBe(
      'https://youglish.com/pronounce/liquidity%20sweep/english/uk',
    );
    expect(buildYouGlishUrl('   ')).toBe('https://youglish.com/english');

    const a0Books = filterFreeBooksLibrary({ cefrLevel: 'A0' });
    expect(a0Books.length).toBeGreaterThanOrEqual(2);
    expect(a0Books.every((b) => b.cefrLevel === 'A0')).toBe(true);

    const listeningItems = filterFreeBooksLibrary({ domain: 'listening' });
    expect(listeningItems.some((b) => b.url.includes('elllo.org'))).toBe(true);
  });
});

describe('4-track daily classification & 100% English prompts integrity', () => {
  it('classifies daily study tasks cleanly across grammar, expression, conversation, and writing', () => {
    const mkTask = (overrides: Partial<StudyTask>): StudyTask => ({
      id: 't1',
      dayIndex: 1,
      scheduledDate: '2026-11-28',
      slot: 'morning1',
      titleAr: '',
      descriptionAr: '',
      priority: 'normal',
      estMinutes: 20,
      kind: 'video',
      status: 'pending',
      completedEpisodes: [],
      completedMinutes: 0,
      ...overrides,
    });

    expect(classifyTaskSkillTrack(mkTask({ titleAr: 'قواعد حروف الجر' }))).toBe('grammar');
    expect(classifyTaskSkillTrack(mkTask({ titleAr: 'نسب التداول XAUUSD' }))).toBe('expression');
    expect(classifyTaskSkillTrack(mkTask({ titleAr: 'تدريب النطق والمحادثة', kind: 'practice' }))).toBe('conversation');
    expect(classifyTaskSkillTrack(mkTask({ titleAr: 'تمارين الكتابة والإملاء' }))).toBe('writing');
  });

  it('automatically designs a 4-strand balanced Personal Teacher daily plan and advances stages from drafts', () => {
    const base = createInitialAppState();
    const plan0 = buildPersonalTeacherDailyPlan(base);
    expect(plan0.stages.length).toBe(4);
    expect(plan0.stages.reduce((s, x) => s + x.weightPct, 0)).toBe(100);
    expect(plan0.completedStagesCount).toBe(0);
    expect(plan0.stages[0].status).toBe('active');
    expect(plan0.stages[1].status).toBe('up_next');

    const withStep1And2Draft = {
      ...base,
      lessonDrafts: {
        [plan0.activeLessonId]: {
          heardVocabIds: ['v-d1-1'],
          tapSolved: true,
          audioMatchSolved: true,
          videoTakeawaysConfirmed: true,
          practicedPhraseIndices: [],
          dictationInput: '',
          dictationSolved: false,
          aiAnswerInput: '',
          lastStep: 3 as const,
          updatedAt: '2026-11-28T10:00:00Z',
        },
      },
    };
    const planAfter = buildPersonalTeacherDailyPlan(withStep1And2Draft);
    expect(planAfter.completedStagesCount).toBe(2);
    expect(planAfter.stages[0].status).toBe('done');
    expect(planAfter.stages[1].status).toBe('done');
    expect(planAfter.stages[2].status).toBe('active');
    expect(planAfter.nextActiveStageId).toBe('output_speaking');
  });

  it('enforces 100% English prompts and options across all quizzes, lessons, and post-video checks (no Arabic leaks)', () => {
    for (const quiz of QUIZZES) {
      for (const q of quiz.questions) {
        expect(q.promptEn, `Missing promptEn on ${quiz.id}:${q.id}`).toBeTruthy();
        expect(hasArabicChars(q.promptEn!), `Arabic char inside promptEn on ${q.id}`).toBe(false);
        if (q.type === 'mcq') {
          for (const opt of q.options) {
            expect(hasArabicChars(opt), `Arabic char inside MCQ option on ${q.id}: ${opt}`).toBe(false);
          }
        }
      }
    }

    for (const lesson of INTERACTIVE_LESSONS) {
      expect(lesson.tapBuilderTask?.promptEn).toBeTruthy();
      expect(hasArabicChars(lesson.tapBuilderTask!.promptEn!)).toBe(false);
      expect(lesson.audioMatchTask?.promptEn).toBeTruthy();
      expect(hasArabicChars(lesson.audioMatchTask!.promptEn!)).toBe(false);

      const pres = getLessonTeacherPrescription(lesson);
      for (const vq of pres.videoQuizQuestions) {
        expect(vq.questionEn.length).toBeGreaterThan(8);
        expect(hasArabicChars(vq.questionEn)).toBe(false);
        for (const opt of vq.options) {
          expect(hasArabicChars(opt), `Arabic char in lesson video quiz option ${vq.id}: ${opt}`).toBe(false);
        }
      }
    }

      for (const res of CURRICULUM_RESOURCES.slice(0, 6)) {
      const qs = buildComprehensionQuestionsForResource(res);
      for (const q of qs) {
        expect(q.questionEn.length).toBeGreaterThan(8);
        expect(hasArabicChars(q.questionEn)).toBe(false);
        for (const opt of q.options) {
          expect(hasArabicChars(opt), `Arabic char in resource check option ${q.id}: ${opt}`).toBe(false);
        }
      }
    }
  });

  it('maintains valid A0-C1 native-conversation YouTube resources with zero known broken 404/401 video IDs', () => {
    const brokenIds = new Set(['WR2sB5w8uY0', '7v9_kF0lF9k', 'hL1B4sP6s4Y', 'xr2DpHXxY3I']);
    for (const res of CURRICULUM_RESOURCES) {
      if (res.videoId) {
        expect(res.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(brokenIds.has(res.videoId), `Broken videoId found: ${res.videoId}`).toBe(false);
      }
      for (const ep of res.episodes ?? []) {
        expect(ep.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(brokenIds.has(ep.videoId), `Broken episode videoId found: ${ep.videoId}`).toBe(false);
      }
    }

    for (const bundleList of Object.values(LESSON_VIDEO_BUNDLES)) {
      for (const item of bundleList) {
        expect(brokenIds.has(item.videoId), `Broken bundle videoId found: ${item.videoId}`).toBe(false);
      }
    }

    expect(FLUENCY_PROGRESSION_TIERS.map((t) => t.level)).toEqual([
      'A0',
      'A1',
      'A2',
      'B1',
      'B2',
      'C1',
    ]);

    for (const level of ['A1', 'A2', 'B1', 'B2', 'C1'] as const) {
      const nativeMatches = CURRICULUM_RESOURCES.filter(
        (r) => resolveVideoCefrLevel(r) === level && r.nativeConversationTier,
      );
      expect(
        nativeMatches.length,
        `Expected verified native-conversation videos for CEFR ${level}`,
      ).toBeGreaterThanOrEqual(2);

      for (const res of nativeMatches) {
        const qs = buildComprehensionQuestionsForResource(res);
        expect(qs.length).toBeGreaterThanOrEqual(2);
        for (const q of qs) {
          expect(hasArabicChars(q.questionEn)).toBe(false);
          for (const opt of q.options) {
            expect(hasArabicChars(opt)).toBe(false);
          }
        }
      }
    }

    expect(CURATED_EXTERNAL_CHANNELS.some((c) => c.name.includes('All Ears English'))).toBe(true);
    expect(CURATED_EXTERNAL_CHANNELS.some((c) => c.name.includes("Luke's ENGLISH Podcast"))).toBe(true);
    expect(CURATED_EXTERNAL_CHANNELS.some((c) => c.name.includes('Easy English'))).toBe(true);
  });

  it('verifies zero broken/unembeddable YouTube IDs, clean external URLs, plan metadata, and zero colored Unicode emojis across all catalogs', () => {
    const knownBrokenVideoIds = new Set([
      '7v9_kF0lF9k',
      'WR2sB5w8uY0',
      'hL1B4sP6s4Y',
      'xr2DpHXxY3I',
    ]);
    const coloredEmojiRe = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
    const allGoals: LearningGoal[] = [
      'daily_fluency',
      'general_foundation',
      'listening_speaking',
      'work_career',
    ];

    expect(CURRICULUM_RESOURCES.length).toBeGreaterThanOrEqual(75);
    for (const res of CURRICULUM_RESOURCES) {
      expect(res.cefrLevel, `Missing cefrLevel on ${res.id}`).toBeTruthy();
      expect(res.learningGoals?.length, `Missing learningGoals on ${res.id}`).toBeGreaterThan(0);
      expect(res.bestForPlans?.length, `Missing bestForPlans on ${res.id}`).toBeGreaterThan(0);
      expect(res.planPriorityByGoal, `Missing planPriorityByGoal on ${res.id}`).toBeDefined();

      expect(coloredEmojiRe.test(res.titleAr), `Emoji in titleAr of ${res.id}`).toBe(false);
      expect(coloredEmojiRe.test(res.descriptionAr), `Emoji in descriptionAr of ${res.id}`).toBe(false);
      expect(coloredEmojiRe.test(res.channel), `Emoji in channel of ${res.id}`).toBe(false);

      if (res.kind === 'video') {
        expect(res.videoId, `Missing videoId on ${res.id}`).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(knownBrokenVideoIds.has(res.videoId!), `Broken ID on ${res.id}`).toBe(false);
      } else {
        expect(res.playlistId, `Missing playlistId on ${res.id}`).toBeTruthy();
        expect(res.episodes?.length, `Missing episodes on ${res.id}`).toBeGreaterThan(0);
        for (const ep of res.episodes ?? []) {
          expect(ep.videoId, `Invalid episode videoId on ${res.id}#${ep.index}`).toMatch(
            /^[A-Za-z0-9_-]{11}$/,
          );
          expect(knownBrokenVideoIds.has(ep.videoId), `Broken episode ID on ${res.id}`).toBe(false);
          expect(coloredEmojiRe.test(ep.title), `Emoji in episode title ${res.id}#${ep.index}`).toBe(
            false,
          );
        }
      }

      const watchUrl = buildYouTubeWatchUrl(res);
      const embedUrl = buildYouTubeEmbedUrl(res);
      expect(watchUrl).toMatch(/^https:\/\/www\.youtube\.com\//);
      expect(embedUrl).toMatch(/^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\//);
    }

    // Verify all lesson video bundles + timestamped checkpoints resolve cleanly with zero broken IDs
    for (const lesson of INTERACTIVE_LESSONS) {
      const bundle = LESSON_VIDEO_BUNDLES[lesson.id] ?? [];
      const checkpoints = LESSON_VIDEO_CHECKPOINTS[lesson.id] ?? [];
      expect(bundle.length).toBeGreaterThanOrEqual(2);
      expect(checkpoints.length).toBeGreaterThanOrEqual(3);

      for (const item of bundle) {
        expect(item.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
        expect(knownBrokenVideoIds.has(item.videoId), `Broken bundle videoId: ${item.videoId}`).toBe(
          false,
        );
        expect(coloredEmojiRe.test(item.titleAr)).toBe(false);
      }
      for (const cp of checkpoints) {
        if (typeof cp.videoIdOrIndex === 'string') {
          expect(cp.videoIdOrIndex).toMatch(/^[A-Za-z0-9_-]{11}$/);
          expect(
            knownBrokenVideoIds.has(cp.videoIdOrIndex),
            `Broken checkpoint videoId: ${cp.videoIdOrIndex}`,
          ).toBe(false);
          expect(
            bundle.some((b) => b.videoId === cp.videoIdOrIndex),
            `Checkpoint ${cp.id} references video not in ${lesson.id} bundle`,
          ).toBe(true);
        }
        expect(coloredEmojiRe.test(cp.explanationAr)).toBe(false);
      }
    }

    // Verify external channels & free books have valid https URLs, zero stale broken links, zero emojis, and distinct goal priorities
    const staleBrokenUrls = [
      'gdb.voanews.com',
      'open.umn.edu/opentextbooks/subjects/english-as-a-second-language',
      'learningenglish.voanews.com/p/6021.html',
    ];
    for (const ch of CURATED_EXTERNAL_CHANNELS) {
      expect(ch.url).toMatch(/^https:\/\//);
      for (const stale of staleBrokenUrls) {
        expect(ch.url.includes(stale), `Stale URL in channel ${ch.id}`).toBe(false);
      }
      expect(coloredEmojiRe.test(`${ch.name} ${ch.accentLabelAr} ${ch.focusAr}`)).toBe(false);
      expect(ch.planPriorityByGoal, `Missing planPriorityByGoal on channel ${ch.id}`).toBeDefined();
    }

    for (const book of FREE_ENGLISH_BOOKS_LIBRARY) {
      expect(book.url).toMatch(/^https:\/\//);
      for (const stale of staleBrokenUrls) {
        expect(book.url.includes(stale), `Stale URL in book ${book.id}`).toBe(false);
      }
      expect(coloredEmojiRe.test(`${book.titleAr} ${book.descriptionAr}`)).toBe(false);
      expect(book.planPriorityByGoal, `Missing planPriorityByGoal on book ${book.id}`).toBeDefined();
    }

    for (const goal of allGoals) {
      const filteredBooks = filterFreeBooksLibrary({ learningGoal: goal });
      expect(filteredBooks.length).toBeGreaterThanOrEqual(4);
    }
    const workTopChannel = [...CURATED_EXTERNAL_CHANNELS].sort(
      (a, b) =>
        (b.planPriorityByGoal?.work_career ?? 0) - (a.planPriorityByGoal?.work_career ?? 0),
    )[0];
    const foundationTopChannel = [...CURATED_EXTERNAL_CHANNELS].sort(
      (a, b) =>
        (b.planPriorityByGoal?.general_foundation ?? 0) -
        (a.planPriorityByGoal?.general_foundation ?? 0),
    )[0];
    expect(workTopChannel.id).not.toBe(foundationTopChannel.id);

    // Interactive challenges catalog & daily micro-challenges must be complete and emoji-free
    expect(INTERACTIVE_CHALLENGES_LIBRARY.length).toBeGreaterThanOrEqual(10);
    expect(DAILY_MICRO_CHALLENGES.length).toBeGreaterThanOrEqual(6);
    for (const ch of DAILY_MICRO_CHALLENGES) {
      expect(ch.options.length).toBeGreaterThanOrEqual(3);
      expect(ch.correctIndex).toBeGreaterThanOrEqual(0);
      expect(ch.correctIndex).toBeLessThan(ch.options.length);
      expect(ch.learningGoals.length).toBeGreaterThan(0);
      expect(coloredEmojiRe.test(`${ch.titleAr} ${ch.promptAr} ${ch.explanationAr}`)).toBe(false);
    }

    // Opt-in JS API embed URL builds enablejsapi=1 cleanly without altering default behavior
    const firstPlaylist = CURRICULUM_RESOURCES.find((r) => r.kind === 'playlist');
    if (firstPlaylist) {
      expect(buildYouTubeEmbedUrl(firstPlaylist)).not.toContain('enablejsapi=1');
      expect(
        buildYouTubeEmbedUrl(firstPlaylist, {
          enableJsApi: true,
          origin: 'https://hossam-english-academy.vercel.app',
        }),
      ).toContain('enablejsapi=1');
    }
  });
});

describe('v2.7.0 Nahool AI Identity, Mixed Written/Oral/Bilingual Challenges, Video Bridge & Changelog', () => {
  it('verifies SITE_VERSION 3.1.0 and emoji-free major + minor CHANGELOG_ENTRIES', () => {
    const coloredEmojiRe = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
    expect(SITE_VERSION).toBe('3.1.0');
    expect(CHANGELOG_ENTRIES[0].version).toBe('3.1.0');
    expect(CHANGELOG_ENTRIES.length).toBeGreaterThanOrEqual(10);
    expect(CHANGELOG_ENTRIES.some((e) => e.kind === 'major')).toBe(true);
    expect(CHANGELOG_ENTRIES.some((e) => e.kind === 'minor')).toBe(true);
    for (const entry of CHANGELOG_ENTRIES) {
      expect(
        coloredEmojiRe.test(
          `${entry.version} ${entry.dateLabelAr} ${entry.titleAr} ${entry.summaryAr} ${entry.highlightsAr.join(' ')}`,
        ),
        `Colored emoji found in changelog entry ${entry.version}`,
      ).toBe(false);
    }
  });

  it('includes written, oral, and bilingual_bridge modes in DAILY_MICRO_CHALLENGES with zero colored emojis', () => {
    const coloredEmojiRe = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
    const written = DAILY_MICRO_CHALLENGES.filter((c) => c.responseType === 'written');
    const oral = DAILY_MICRO_CHALLENGES.filter((c) => c.responseType === 'oral');
    const bridge = DAILY_MICRO_CHALLENGES.filter(
      (c) => c.responseType === 'bilingual_bridge',
    );

    expect(written.length).toBeGreaterThanOrEqual(2);
    expect(oral.length).toBeGreaterThanOrEqual(2);
    expect(bridge.length).toBeGreaterThanOrEqual(2);

    for (const item of written) {
      expect(item.acceptedAnswers?.length).toBeGreaterThan(0);
      expect(item.options.length).toBeGreaterThanOrEqual(3);
    }
    for (const item of oral) {
      expect(item.targetSpeechEn?.length).toBeGreaterThan(5);
      expect(item.sampleAnswerEn?.length).toBeGreaterThan(5);
      expect(item.options.length).toBeGreaterThanOrEqual(3);
    }
    for (const item of bridge) {
      expect(item.bilingualBridgeArEn?.length).toBeGreaterThan(15);
      expect(hasArabicChars(item.bilingualBridgeArEn!)).toBe(true);
      expect(/[A-Za-z]{2,}/.test(item.bilingualBridgeArEn!)).toBe(true);
      expect(item.acceptedAnswers?.length).toBeGreaterThan(0);
    }
    for (const ch of DAILY_MICRO_CHALLENGES) {
      expect(
        coloredEmojiRe.test(
          `${ch.titleAr} ${ch.skillLabelAr} ${ch.promptAr} ${ch.hintAr} ${ch.bilingualBridgeArEn ?? ''} ${ch.explanationAr}`,
        ),
        `Colored emoji found in challenge ${ch.id}`,
      ).toBe(false);
    }
  });

  it('rebrands welcome summaries to Nahool (نحول), populates A0/A1 checkpoint focus metadata, and enforces adaptive bilingual code-switching', async () => {
    const coloredEmojiRe = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}]/u;
    const a0State = createInitialAppState({
      currentLevel: 'A1-A2',
      aiTutor: {
        providerId: 'local',
        model: 'hossam-coach-v2',
        apiKeys: {},
        autoSpeak: false,
        defaultMode: 'daily_chat',
      },
    });

    const studentWelcome = buildRoleWelcomeSummaryAr(a0State, 'student');
    const teacherWelcome = buildRoleWelcomeSummaryAr(a0State, 'teacher');
    expect(studentWelcome.greetingAr).toContain('نحول');
    expect(teacherWelcome.greetingAr).toContain('نحول');
    expect(coloredEmojiRe.test(studentWelcome.greetingAr + studentWelcome.summaryAr)).toBe(false);
    expect(coloredEmojiRe.test(teacherWelcome.greetingAr + teacherWelcome.summaryAr)).toBe(false);

    // A0 -> A1 -> A2/B1+ adaptive bilingual code-switching
    const a0Prompt = buildUnifiedTutorSystemPrompt({
      state: a0State,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[0],
    });
    expect(a0Prompt).toContain('ADAPTIVE BILINGUAL CODE-SWITCHING RULE');
    expect(a0Prompt).toContain('70% Arabic');

    const a0Reply = generateLocalCoachReply({
      message: 'مرحبا',
      state: a0State,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[0],
    });
    expect(hasArabicChars(a0Reply)).toBe(true);
    expect(a0Reply).toContain('Book');

    const a1State = {
      ...a0State,
      completedLessonIds: [
        'lesson-1-alphabet-greetings',
        'lesson-2-numbers-polite',
        'lesson-3-pronouns-to-be',
      ],
    };
    const a1Prompt = buildUnifiedTutorSystemPrompt({
      state: a1State,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[4],
    });
    expect(a1Prompt).toContain('50/50');
    const a1Reply = generateLocalCoachReply({
      message: 'Hello!',
      state: a1State,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[4],
    });
    expect(hasArabicChars(a1Reply)).toBe(true);
    expect(a1Reply).toContain('50%');

    const b1State = createInitialAppState({ currentLevel: 'A2-B1' });
    const b1Prompt = buildUnifiedTutorSystemPrompt({
      state: b1State,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[10],
    });
    expect(b1Prompt).toContain('100%');
    const b1Reply = generateLocalCoachReply({
      message: 'Hello!',
      state: b1State,
      mode: 'daily_chat',
      lesson: INTERACTIVE_LESSONS[10],
    });
    expect(hasArabicChars(b1Reply)).toBe(false);

    // Video companion queries in Nahool local reply
    for (const q of ['وقف الفيديو', 'لخص اللقطة', 'اختبار كتابي', 'اختبار شفوي']) {
      const res = await askBeeAssistant(a0State, 'student', q);
      expect(res.replyAr.length).toBeGreaterThan(15);
      expect(coloredEmojiRe.test(res.replyAr)).toBe(false);
    }

    // Early A0/A1 checkpoints metadata + embed at time URL
    const earlyCheckpoints = [
      ...(LESSON_VIDEO_CHECKPOINTS['lesson-1-alphabet-greetings'] ?? []),
      ...(LESSON_VIDEO_CHECKPOINTS['lesson-2-numbers-polite'] ?? []),
      ...(LESSON_VIDEO_CHECKPOINTS['lesson-5-present-questions'] ?? []),
    ];
    expect(earlyCheckpoints.some((c) => c.checkpointMode === 'written')).toBe(true);
    expect(earlyCheckpoints.some((c) => c.checkpointMode === 'oral')).toBe(true);
    expect(earlyCheckpoints.some((c) => c.checkpointMode === 'bilingual_bridge')).toBe(true);
    for (const cp of earlyCheckpoints) {
      expect(cp.focusNoteAr?.length).toBeGreaterThan(10);
      expect(cp.keyPhraseEn?.length).toBeGreaterThan(1);
      expect(cp.keyPhraseMeaningAr?.length).toBeGreaterThan(3);
      expect(coloredEmojiRe.test(`${cp.focusNoteAr ?? ''} ${cp.keyPhraseMeaningAr ?? ''}`)).toBe(
        false,
      );
    }

    const timedEmbed = buildYouTubeEmbedAtTimeUrl('77IK9T45kiU', 110);
    expect(timedEmbed).toContain('enablejsapi=1');
    expect(timedEmbed).toContain('start=110');

    // v2.8.0 Nahool autonomous site & video command parser
    const cmdChallenges = parseNahoolSiteCommand('افتح التحديات', a0State, 'student');
    expect(cmdChallenges?.command?.action).toBe('open_studio_tab');
    expect(cmdChallenges?.command?.studioTab).toBe('challenges');

    const cmdTyping = parseNahoolSiteCommand('افتح الكيبورد', a0State, 'student');
    expect(cmdTyping?.command?.action).toBe('navigate_tab');
    expect(cmdTyping?.command?.tab).toBe('typing');

    const cmdDark = parseNahoolSiteCommand('الوضع الداكن', a0State, 'student');
    expect(cmdDark?.command?.action).toBe('toggle_theme');
    expect(cmdDark?.command?.theme).toBe('dark');

    const cmdPause = parseNahoolSiteCommand('أوقف الفيديو', a0State, 'student');
    expect(cmdPause?.command?.action).toBe('video_control');
    expect(cmdPause?.command?.videoControl?.action).toBe('pause');

    const cmdRewind = parseNahoolSiteCommand('أعد 10 ثوان في الفيديو', a0State, 'student');
    expect(cmdRewind?.command?.action).toBe('video_control');
    expect(cmdRewind?.command?.videoControl?.action).toBe('seek_delta');
    expect(cmdRewind?.command?.videoControl?.seconds).toBe(-10);

    const resNav = await askBeeAssistant(a0State, 'student', 'افتح الفيديوهات');
    expect(resNav.siteCommand?.action).toBe('open_studio_tab');
    expect(resNav.siteCommand?.studioTab).toBe('videos');
    expect(coloredEmojiRe.test(resNav.replyAr)).toBe(false);

    // v3.1.0 version & upgraded curated video bundle alignment
    expect(SITE_VERSION).toBe('3.1.0');
    expect(CHANGELOG_ENTRIES[0].version).toBe('3.1.0');
    const l2Videos = LESSON_VIDEO_BUNDLES['lesson-2-numbers-polite'].map((v) => v.videoId);
    expect(l2Videos).toContain('K7W6aCn-i9A');
    const l3Videos = LESSON_VIDEO_BUNDLES['lesson-3-pronouns-to-be'].map((v) => v.videoId);
    expect(l3Videos).toContain('c4oQGTNitZE');
    const l4Videos = LESSON_VIDEO_BUNDLES['lesson-4-articles-objects'].map((v) => v.videoId);
    expect(l4Videos).toContain('5oEhOwtp_nU');
    expect(l4Videos).toContain('8CiA9BCRPBk');
    const l11Videos = LESSON_VIDEO_BUNDLES['lesson-11-opinions-connectors'].map((v) => v.videoId);
    expect(l11Videos).toContain('M_2N2Ts8DxQ');
    expect(l11Videos).toContain('GnzXc66n0T0');
    expect(l11Videos).not.toContain('5CiVaKCswRw');

    const cmdSmartPage = parseNahoolSiteCommand('افتحلي الصفحة', a0State, 'student');
    expect(cmdSmartPage?.command?.action).toBe('open_lesson');

    const cmdLessonsPage = parseNahoolSiteCommand('افتح صفحة الدروس', a0State, 'student');
    expect(cmdLessonsPage?.command?.action).toBe('navigate_tab');
    expect(cmdLessonsPage?.command?.tab).toBe('lessons');

    const cmdPlayVideo = parseNahoolSiteCommand('شغل الفيديو', a0State, 'student');
    expect(cmdPlayVideo?.command?.action).toBe('play_video');
    expect(cmdPlayVideo?.command?.autoplay).toBe(true);

    const cmdPlayGrammarVideo = parseNahoolSiteCommand('شغل فيديو القواعد', a0State, 'student');
    expect(cmdPlayGrammarVideo?.command?.action).toBe('play_video');
    expect(cmdPlayGrammarVideo?.command?.lessonId).toBe('lesson-3-pronouns-to-be');

    const cmdOpenGrammarA0 = parseNahoolSiteCommand('افتح درس القواعد', a0State, 'student');
    expect(cmdOpenGrammarA0?.command?.action).toBe('open_lesson');
    expect(cmdOpenGrammarA0?.command?.lessonId).toBe('lesson-3-pronouns-to-be');

    const cmdOpenLockedA1 = parseNahoolSiteCommand('افتح درس 6', a0State, 'student');
    expect(cmdOpenLockedA1?.command).toBeUndefined();
    expect(cmdOpenLockedA1?.replyAr).toContain('مقفل');

    const cmdBack = parseNahoolSiteCommand('رجوع', a0State, 'student');
    expect(cmdBack?.command?.action).toBe('browser_action');
    expect(cmdBack?.command?.browserOp).toBe('back');

    const cmdScrollDown = parseNahoolSiteCommand('انزل لتحت', a0State, 'student');
    expect(cmdScrollDown?.command?.action).toBe('browser_action');
    expect(cmdScrollDown?.command?.browserOp).toBe('scroll_down');

    const cmdStage2 = parseNahoolSiteCommand('افتح المرحلة الثانية', a0State, 'student');
    expect(cmdStage2?.command?.action).toBe('lesson_stage');
    expect(cmdStage2?.command?.lessonStep).toBe(2);

    // v3.0.0 Video Anti-Skip (Intro Only), 1x Speed Block, Theater Mode & Voice Pronunciation Coach
    const introEnd = resolveVideoIntroBoundarySec(600, [], 0);
    expect(introEnd).toBe(45);

    const introAllowed = evaluateVideoPlaybackGuard({
      currentTimeSec: 30,
      maxWatchedSec: 0,
      playbackRate: 1,
      introBoundarySec: introEnd,
    });
    expect(introAllowed.inIntro).toBe(true);
    expect(introAllowed.skipBlocked).toBe(false);
    expect(introAllowed.speedBlocked).toBe(false);

    const coreSkipBlocked = evaluateVideoPlaybackGuard({
      currentTimeSec: 180,
      maxWatchedSec: 20,
      playbackRate: 1,
      introBoundarySec: introEnd,
    });
    expect(coreSkipBlocked.skipBlocked).toBe(true);
    expect(coreSkipBlocked.safeSeekSec).toBe(20);
    expect(coreSkipBlocked.messageAr).toContain('ممنوع تقديم');

    const speedBlocked = evaluateVideoPlaybackGuard({
      currentTimeSec: 50,
      maxWatchedSec: 50,
      playbackRate: 1.5,
      introBoundarySec: introEnd,
    });
    expect(speedBlocked.speedBlocked).toBe(true);
    expect(speedBlocked.correctedRate).toBe(1);

    const cmdSpeedUp = parseNahoolSiteCommand('سرع الفيديو', a0State, 'student');
    expect(cmdSpeedUp?.command?.videoControl?.rate).toBe(1);
    expect(cmdSpeedUp?.replyAr).toContain('ممنوع');

    const cmdSkipIntro = parseNahoolSiteCommand('تخطي المقدمة', a0State, 'student');
    expect(cmdSkipIntro?.command?.videoControl?.allowIntroSkip).toBe(true);

    const cmdTheater = parseNahoolSiteCommand('كبر الفيديو مع نحول', a0State, 'student');
    expect(cmdTheater?.command?.action).toBe('video_theater');
    expect(cmdTheater?.command?.theaterOpen).toBe(true);

    const voicePronEval = evaluateNahoolConversationalCoachTurn({
      state: a0State,
      userMessage: 'My name Hossam, I am practice speaking',
      targetPhraseEn: 'Hello! My name is Hossam.',
      fromVoiceMic: true,
    });
    expect(voicePronEval.correctedEn).toContain('My name is Hossam');
    expect(voicePronEval.tipAr).toBeTruthy();
    expect(coloredEmojiRe.test(voicePronEval.replyAr)).toBe(false);

    const voiceMatchEval = await askBeeAssistant(
      a0State,
      'student',
      'Hello! My name is Hossam',
      { fromVoiceMic: true, voiceCoachMode: true, targetPhraseEn: 'Hello! My name is Hossam.' },
    );
    expect(voiceMatchEval.accuracyPct).toBeGreaterThanOrEqual(80);
    expect(voiceMatchEval.replyAr).toContain('لفظ ممتاز');
    expect(coloredEmojiRe.test(voiceMatchEval.replyAr)).toBe(false);
  });
});
