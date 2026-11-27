import { describe, expect, it } from 'vitest';
import {
  FINGER_ZONES,
  KEYBOARD_ROWS,
  TYPING_ERGONOMICS_RULES,
  TYPING_LESSONS,
  calculateTypingMetrics,
  getFingerGuideForChar,
} from '@/data/typingLessons';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import { QUIZZES } from '@/data/quizzes';
import { CURRICULUM_RESOURCES } from '@/data/curriculum';
import {
  buildComprehensionQuestionsForResource,
  getLessonTeacherPrescription,
} from '@/data/learningLibrary';
import {
  buildPersonalTeacherDailyPlan,
  classifyTaskSkillTrack,
  createInitialAppState,
  recordTypingResult,
} from '@/utils/scheduler';
import type { StudyTask } from '@/types/coach';

describe('typingLessons & 4-track daily classification', () => {
  it('provides 6 progressive English keyboard & work-speed typing lessons', () => {
    expect(TYPING_LESSONS.length).toBe(6);
    expect(TYPING_LESSONS[0].focusKeysEn).toContain('A S D F');
    expect(
      TYPING_LESSONS.some((l) => l.prompts.some((p) => p.textEn.includes('%'))),
    ).toBe(true);
  });

  it('maps home bumps F and J, uppercase letters, space, and % symbols to exact fingers', () => {
    const fGuide = getFingerGuideForChar('f');
    expect(fGuide.baseKey).toBe('F');
    expect(fGuide.handAr).toBe('اليد اليسرى');
    expect(fGuide.requiresShift).toBe(false);

    const upperG = getFingerGuideForChar('G');
    expect(upperG.baseKey).toBe('G');
    expect(upperG.requiresShift).toBe(true);

    const pct = getFingerGuideForChar('%');
    expect(pct.baseKey).toBe('5');
    expect(pct.requiresShift).toBe(true);

    const space = getFingerGuideForChar(' ');
    expect(space.baseKey).toBe('SPACE');
    expect(space.handAr).toBe('كلا الإبهامين');
  });

  it('computes WPM, accuracy percentage, and pass threshold accurately', () => {
    const res = calculateTypingMetrics({
      targetText: 'Hello Hossam 100% ready!', // 24 chars
      typedLength: 24,
      errorCount: 1,
      elapsedMs: 12000, // 0.2 minutes -> ~24 WPM
      targetWpm: 16,
      minAccuracyPct: 88,
    });
    expect(res.progressPct).toBe(100);
    expect(res.accuracyPct).toBe(96);
    expect(res.wpm).toBeGreaterThanOrEqual(20);
    expect(res.passed).toBe(true);
  });

  it('enriches all 12 A0-B1 interactive lessons with structured pedagogical guides', () => {
    expect(INTERACTIVE_LESSONS.length).toBe(12);
    for (const lesson of INTERACTIVE_LESSONS) {
      expect(lesson.whyItMattersAr?.length).toBeGreaterThan(15);
      expect(lesson.simpleBreakdownAr?.length).toBe(3);
      expect(lesson.pronunciationSecretAr?.length).toBeGreaterThan(10);
    }
  });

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

  it('records best WPM, accuracy, attempts, and XP in typingProgress', () => {
    const initial = createInitialAppState();
    const afterFirst = recordTypingResult(initial, 'typing-1-home-row', 18, 92);
    expect(afterFirst.typingProgress?.['typing-1-home-row']?.bestWpm).toBe(18);
    expect(afterFirst.typingProgress?.['typing-1-home-row']?.passed).toBe(true);
    expect(afterFirst.xpPoints).toBe((initial.xpPoints ?? 0) + 25);

    const afterSecond = recordTypingResult(afterFirst, 'typing-1-home-row', 26, 95);
    expect(afterSecond.typingProgress?.['typing-1-home-row']?.bestWpm).toBe(26);
    expect(afterSecond.typingProgress?.['typing-1-home-row']?.attempts).toBe(2);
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
    const hasArabicChars = (text: string) => /[\u0600-\u06FF]/.test(text);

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
});
