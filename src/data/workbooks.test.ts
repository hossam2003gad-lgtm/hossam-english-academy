import { describe, expect, it } from 'vitest';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import {
  INTERACTIVE_WORKBOOKS,
  buildWorkbookYouGlishUrl,
  getWorkbookByLessonId,
  getWorkbooksByCefrLevel,
} from '@/data/interactiveWorkbooks';
import {
  CHECKPOINT_STUDY_SUMMARIES,
  LESSON_PEDAGOGICAL_GUIDES,
  getLessonPedagogicalGuide,
} from '@/data/lessonExplanations';
import {
  CAPSTONE_LEVEL_EXAMS,
  PERIODIC_CHECKPOINT_QUIZZES,
  QUIZZES,
  getCapstoneExamById,
  getCapstoneExamByLevel,
  getPeriodicCheckpointAfterLesson,
  getPeriodicCheckpointById,
  getQuizById,
} from '@/data/quizzes';
import type { FsrsCardRecord, QuizQuestion } from '@/types/coach';
import {
  exportFsrsCardsToAnkiCsv,
  generateSiteGuidePdfBlob,
  generateWorkbookPdfBlob,
  sanitizePdfAsciiText,
} from '@/utils/workbookPdf';
import { FREE_ENGLISH_BOOKS_LIBRARY } from '@/data/learningLibrary';

const ARABIC_RE = /[\u0600-\u06FF]/;

function assertQuestionHasEnglishOnlyPromptAndValidStructure(q: QuizQuestion): void {
  expect(q.promptEn, `${q.id} must have non-empty promptEn`).toBeTruthy();
  expect(
    ARABIC_RE.test(q.promptEn ?? ''),
    `${q.id} promptEn must not contain Arabic characters`,
  ).toBe(false);

  expect(q.hintEn, `${q.id} must have non-empty hintEn`).toBeTruthy();
  expect(
    ARABIC_RE.test(q.hintEn ?? ''),
    `${q.id} hintEn must not contain Arabic characters`,
  ).toBe(false);

  expect(q.explanationAr, `${q.id} must have explanationAr`).toBeTruthy();

  if (q.type === 'mcq') {
    expect(q.options.length).toBeGreaterThanOrEqual(3);
    expect(q.correctIndex).toBeGreaterThanOrEqual(0);
    expect(q.correctIndex).toBeLessThan(q.options.length);
    for (const opt of q.options) {
      expect(ARABIC_RE.test(opt), `${q.id} option should be English-only`).toBe(false);
    }
  } else if (q.type === 'fill') {
    expect(q.sentenceTemplate).toContain('___');
    expect(ARABIC_RE.test(q.sentenceTemplate)).toBe(false);
    expect(q.acceptedAnswers.length).toBeGreaterThan(0);
    expect(q.correctAnswer.trim().length).toBeGreaterThan(0);
  } else if (q.type === 'fix') {
    expect(ARABIC_RE.test(q.incorrectSentence)).toBe(false);
    expect(q.acceptedAnswers.length).toBeGreaterThan(0);
    expect(q.modelCorrection.trim().length).toBeGreaterThan(0);
  } else {
    expect(q.modelAnswerEn.trim().length).toBeGreaterThan(15);
    expect(ARABIC_RE.test(q.modelAnswerEn)).toBe(false);
    expect(q.rubricItemsAr.length).toBeGreaterThanOrEqual(2);
  }
}

describe('Interactive Study Workbooks (All 12 Lessons)', () => {
  it('provides 12 complete workbooks matching every lesson ID in INTERACTIVE_LESSONS', () => {
    expect(INTERACTIVE_WORKBOOKS).toHaveLength(12);
    expect(INTERACTIVE_WORKBOOKS.map((w) => w.orderIndex)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);

    const expectedLessonIds = INTERACTIVE_LESSONS.map((l) => l.id);
    expect(INTERACTIVE_WORKBOOKS.map((w) => w.lessonId)).toEqual(expectedLessonIds);

    for (const lesson of INTERACTIVE_LESSONS) {
      const wb = getWorkbookByLessonId(lesson.id);
      expect(wb).toBeDefined();
      expect(wb?.cefrLevel).toBe(lesson.cefrLevel);
    }

    // Legacy ID mapping compatibility
    expect(getWorkbookByLessonId('lesson-1-sounds-intro')?.lessonId).toBe(
      'lesson-1-alphabet-greetings',
    );
    expect(getWorkbooksByCefrLevel('A0')).toHaveLength(4);
    expect(getWorkbooksByCefrLevel('A1')).toHaveLength(3);
    expect(getWorkbooksByCefrLevel('A2')).toHaveLength(3);
    expect(getWorkbooksByCefrLevel('B1')).toHaveLength(2);
  });

  it('includes Brilliant active discovery, Mango semantic chunks, clickable FSRS word banks, 4 interactive drills, strategies, missions & YouGlish for every lesson', () => {
    const validRoles = new Set(['subject', 'verb', 'connector', 'object', 'filler']);
    const seenMissionDomains = new Set<string>();
    const seenContrastPairs = new Set<string>();
    const seenStrategies = new Set<string>();

    for (const wb of INTERACTIVE_WORKBOOKS) {
      // Grammar summary & Brilliant.org discovery config
      expect(wb.grammarSummary.ruleTitleEn.length).toBeGreaterThan(5);
      expect(wb.grammarSummary.ruleTitleAr.length).toBeGreaterThan(5);
      expect(wb.grammarSummary.examples.length).toBeGreaterThanOrEqual(3);
      expect(wb.grammarSummary.commonMistake.wrongEn).not.toBe(
        wb.grammarSummary.commonMistake.correctEn,
      );

      expect(wb.brilliantDiscovery.controls.length).toBeGreaterThanOrEqual(2);
      const expectedComboCount = wb.brilliantDiscovery.controls.reduce(
        (prod, ctrl) => prod * ctrl.options.length,
        1,
      );
      expect(wb.brilliantDiscovery.previewRules.length).toBe(expectedComboCount);
      for (const rule of wb.brilliantDiscovery.previewRules) {
        expect(rule.outputEn.length).toBeGreaterThan(5);
        expect(rule.explanationEn.length).toBeGreaterThan(5);
        expect(rule.explanationAr.length).toBeGreaterThan(5);
      }

      const diagOpts = wb.brilliantDiscovery.diagnosticQuestion.options;
      expect(diagOpts.filter((o) => o.isCorrect)).toHaveLength(1);
      for (const opt of diagOpts) {
        expect(opt.distractorHintEn.length).toBeGreaterThan(5);
        expect(opt.distractorHintAr.length).toBeGreaterThan(5);
      }

      // Color-coded semantic chunks
      expect(wb.semanticChunks.length).toBeGreaterThanOrEqual(3);
      for (const chunk of wb.semanticChunks) {
        expect(chunk.tokens.length).toBeGreaterThanOrEqual(3);
        expect(chunk.naturalAr.length).toBeGreaterThan(3);
        for (const token of chunk.tokens) {
          expect(validRoles.has(token.role)).toBe(true);
          expect(token.literalAr.length).toBeGreaterThan(0);
        }
      }

      // Dialogue script & Clickable word bank with Arabic contrast tips
      expect(wb.dialogueScript.lines.length).toBeGreaterThanOrEqual(4);
      expect(wb.clickableWordBank.length).toBeGreaterThanOrEqual(6);
      let contrastCount = 0;
      for (const word of wb.clickableWordBank) {
        expect(word.ipa).toMatch(/\/.+\//);
        expect(word.meaningAr.length).toBeGreaterThan(1);
        expect(word.exampleEn.length).toBeGreaterThan(5);
        if (word.arabicContrastTip) {
          contrastCount += 1;
          seenContrastPairs.add(word.arabicContrastTip.pairLabel);
        }
      }
      expect(contrastCount).toBeGreaterThanOrEqual(2);

      // Exercise Set 1: Audio Cloze
      expect(wb.audioClozeItems.length).toBeGreaterThanOrEqual(3);
      for (const cloze of wb.audioClozeItems) {
        expect(cloze.maskedSentenceEn).toContain('___');
        expect(cloze.distractors.length).toBeGreaterThanOrEqual(3);
        expect(cloze.distractors).not.toContain(cloze.missingWord);
      }

      // Exercise Set 2: Sentence Builder (@dnd-kit word-order drills)
      expect(wb.sentenceBuilderItems.length).toBeGreaterThanOrEqual(3);
      for (const builder of wb.sentenceBuilderItems) {
        const expectedTokens = builder.targetSentenceEn.split(' ');
        expect(builder.shuffledTokens).not.toEqual(expectedTokens);
        expect([...builder.shuffledTokens].sort()).toEqual([...expectedTokens].sort());
      }

      // Exercise Set 3: Branching Dialogue (3-4 turns with gentle suboptimal notes)
      expect(wb.branchingDialogue.turns.length).toBeGreaterThanOrEqual(3);
      for (const turn of wb.branchingDialogue.turns) {
        const qualities = new Set(turn.choices.map((c) => c.quality));
        expect(qualities.has('optimal')).toBe(true);
        expect(qualities.has('acceptable')).toBe(true);
        expect(qualities.has('suboptimal')).toBe(true);
        for (const choice of turn.choices) {
          expect(choice.reactionEn.length).toBeGreaterThan(4);
          expect(choice.gentleCoachNoteAr.length).toBeGreaterThan(4);
          expect(choice.gentleCoachNoteEn.length).toBeGreaterThan(4);
        }
      }

      // Exercise Set 4: Pimsleur Delayed Voice Recall
      expect(wb.pimsleurRecallPrompt.startCheckpointEn.length).toBeGreaterThan(10);
      expect(wb.pimsleurRecallPrompt.delayedRecallPromptEn.length).toBeGreaterThan(10);
      expect(wb.pimsleurRecallPrompt.targetResponseEn.length).toBeGreaterThan(10);
      expect(wb.pimsleurRecallPrompt.keyPhrasesToInclude.length).toBeGreaterThanOrEqual(2);

      // Conversation Strategy, Roleplay Mission & YouGlish
      seenStrategies.add(wb.conversationStrategy.primaryStrategyName);
      expect(wb.conversationStrategy.stepsEn.length).toBeGreaterThanOrEqual(3);
      expect(wb.conversationStrategy.activeListeningReactions.length).toBeGreaterThanOrEqual(2);
      expect(wb.conversationStrategy.stallingFillers.length).toBeGreaterThanOrEqual(2);

      seenMissionDomains.add(wb.roleplayMission.domainTag);
      expect(wb.roleplayMission.successCriteriaEn.length).toBeGreaterThanOrEqual(3);

      expect(wb.youglishPhrases.length).toBeGreaterThanOrEqual(3);
      for (const yg of wb.youglishPhrases) {
        expect(yg.url).toBe(buildWorkbookYouGlishUrl(yg.phrase));
        expect(yg.url).toContain('https://youglish.com/pronounce/');
      }
    }

    // Verify all 3 core conversation strategies and 5 real/career mission domains are covered
    expect(seenStrategies).toEqual(
      new Set([
        'Answer -> Add -> Ask',
        'Active Listening Reactions',
        'Natural Stalling Fillers',
      ]),
    );
    expect(seenMissionDomains).toEqual(
      new Set([
        'Airport/Cafe',
        'Daily Standup',
        'Tech Interview',
        'Linux/Docker Ops',
        'XAUUSD Analysis',
      ]),
    );
    // Verify key Arabic contrast tips (/p/ vs /b/, /v/ vs /f/, /θ/, /ð/) exist
    const allLabels = Array.from(seenContrastPairs).join(' ');
    expect(allLabels).toContain('/p/ vs /b/');
    expect(allLabels).toContain('/v/ vs /f/');
    expect(allLabels).toContain('/θ/');
    expect(allLabels).toContain('/ð/');
  });
});

describe('Workbook PDF Generation & Anki FSRS Exporter', () => {
  it('generates valid non-empty %PDF- blobs containing key study sections for all 12 workbooks', async () => {
    for (const wb of INTERACTIVE_WORKBOOKS) {
      const blob = generateWorkbookPdfBlob(wb);
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('application/pdf');
      expect(blob.size).toBeGreaterThan(2500);

      const pdfText = await blob.text();
      expect(pdfText.startsWith('%PDF-')).toBe(true);
      expect(ARABIC_RE.test(pdfText)).toBe(false);

      const unescapedPdf = pdfText.replace(/\\([()\\])/g, '$1');
      expect(unescapedPdf).toContain(sanitizePdfAsciiText(wb.titleEn).slice(0, 32));
      expect(unescapedPdf).toContain('Grammar Patterns');
      expect(unescapedPdf).toContain('Semantic Chunks');
      expect(unescapedPdf).toContain('Dialogue Script');
      expect(unescapedPdf).toContain('Word Bank');
      expect(unescapedPdf).toContain('Conversation Strategy');
      expect(unescapedPdf).toContain('Practice Exercises');
      expect(unescapedPdf).toContain('Pimsleur Recall');
      expect(unescapedPdf).toContain('YouGlish Practice');
    }
  });

  it('sanitizes Arabic and curly Unicode cleanly without garbled bytes in ASCII fallback', () => {
    const cleaned = sanitizePdfAsciiText('Hello — “Hossam’s” /θ/ /ð/ مرحباً → Test');
    expect(cleaned).toBe('Hello - "Hossam\'s" /th/ /dh/ -> Test');
    expect(ARABIC_RE.test(cleaned)).toBe(false);
  });

  it('exports FSRS cards to UTF-8 BOM CSV ready for Anki import', () => {
    const sampleCards: FsrsCardRecord[] = [
      {
        id: 'card-1',
        frontEn: 'Make progress',
        backAr: 'يحرز تقدماً',
        lessonId: 'lesson-12-present-perfect-fluency',
        kind: 'chunk',
        ipa: '/meɪk ˈprɑːɡres/',
        exampleEn: 'I have made real progress, "slowly" and steadily.',
        arabicContrastTip: 'Aspirate /p/ cleanly in progress',
        due: '2026-11-28T00:00:00.000Z',
        stability: 1,
        difficulty: 5,
        scheduled_days: 1,
        learning_steps: 0,
        reps: 0,
        lapses: 0,
        state: 0,
      },
      {
        id: 'card-2',
        frontEn: 'Good at',
        backAr: 'ماهر في',
        lessonId: 'lesson-6-prepositions-rescue',
        kind: 'vocab',
        due: '2026-11-28T00:00:00.000Z',
        stability: 1,
        difficulty: 5,
        scheduled_days: 1,
        learning_steps: 0,
        reps: 0,
        lapses: 0,
        state: 0,
      },
    ];

    const csv = exportFsrsCardsToAnkiCsv(sampleCards);
    expect(csv.startsWith('\uFEFF')).toBe(true);

    const lines = csv.slice(1).trim().split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('Front,Back,Lesson,Kind,Tags');
    expect(lines[1]).toContain('Make progress');
    expect(lines[1]).toContain('""slowly""');
    expect(lines[1]).toContain('يحرز تقدماً');
    expect(lines[2]).toContain('Good at,ماهر في,lesson-6-prepositions-rescue,vocab');

    // Empty array safety
    expect(exportFsrsCardsToAnkiCsv([])).toBe('\uFEFFFront,Back,Lesson,Kind,Tags\n');
  });
});

describe('100% English Quiz Prompts, Periodic Checkpoints & Capstone Exams', () => {
  it('ensures all 18 existing QUIZZES (96 questions) have English-only prompts, English hints & Arabic explanations', () => {
    expect(QUIZZES).toHaveLength(18);
    expect(QUIZZES.map((q) => q.id)).toEqual([
      'quiz-a0-alphabet-greetings',
      'quiz-a0-numbers-polite',
      'quiz-a0-pronouns-to-be',
      'quiz-day1-foundations-pronunciation',
      'quiz-day2-tenses-sentence-building',
      'quiz-day3-daily-conversations',
      'quiz-day4-listening-comprehension',
      'quiz-day5-grammar-prepositions-past',
      'quiz-day6-shadowing-fluency',
      'quiz-day7-comprehensive-ai-review',
      'quiz-murad-l2-checkpoint',
      'quiz-zamerican-conversation-travel',
      'quiz-ahmad-yaghi-checkpoint',
      'quiz-phonetics-mastery',
      'quiz-bbc-listening-connectors',
      'quiz-present-perfect-fluency',
      'quiz-work-percentages-numbers',
      'quiz-work-domains-terminology',
    ]);
    let totalQuestions = 0;

    for (const quiz of QUIZZES) {
      expect(quiz.titleEn).toBeTruthy();
      for (const q of quiz.questions) {
        totalQuestions += 1;
        assertQuestionHasEnglishOnlyPromptAndValidStructure(q);
      }
    }
    expect(totalQuestions).toBe(96);
  });

  it('exports 4 cumulative PERIODIC_CHECKPOINT_QUIZZES (Lessons [1..3], [1..6], [1..9], [1..12])', () => {
    expect(PERIODIC_CHECKPOINT_QUIZZES).toHaveLength(4);
    expect(PERIODIC_CHECKPOINT_QUIZZES.map((cp) => cp.afterLessonOrder)).toEqual([
      3, 6, 9, 12,
    ]);

    const expectedRanges = [
      [1, 2, 3],
      [1, 2, 3, 4, 5, 6],
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    ];

    PERIODIC_CHECKPOINT_QUIZZES.forEach((cp, idx) => {
      expect(cp.checkpointNumber).toBe(idx + 1);
      expect(cp.coveredLessonOrders).toEqual(expectedRanges[idx]);
      expect(cp.coveredLessonIds).toHaveLength(expectedRanges[idx].length);
      expect(cp.passingScorePct).toBeGreaterThanOrEqual(75);
      expect(cp.questions.length).toBeGreaterThanOrEqual(6);

      expect(getPeriodicCheckpointById(cp.id)?.id).toBe(cp.id);
      expect(getPeriodicCheckpointAfterLesson(cp.afterLessonOrder)?.id).toBe(cp.id);
      expect(getQuizById(cp.id)?.id).toBe(cp.id);

      for (const q of cp.questions) {
        assertQuestionHasEnglishOnlyPromptAndValidStructure(q);
      }
    });
  });

  it('exports 3 structured CAPSTONE_LEVEL_EXAMS (A0, A1, A2/B1) with 4 sections and >= 75% pass bar', () => {
    expect(CAPSTONE_LEVEL_EXAMS).toHaveLength(3);
    expect(CAPSTONE_LEVEL_EXAMS.map((e) => e.levelLabel)).toEqual([
      'A0',
      'A1',
      'A2/B1',
    ]);
    expect(getCapstoneExamByLevel('A0')?.id).toBe('capstone-a0');
    expect(getCapstoneExamByLevel('A1')?.id).toBe('capstone-a1');
    expect(getCapstoneExamByLevel('A2/B1')?.id).toBe('capstone-a2-b1');
    expect(getCapstoneExamByLevel('A2-B1')?.id).toBe('capstone-a2-b1');

    for (const exam of CAPSTONE_LEVEL_EXAMS) {
      expect(exam.passingScorePct).toBe(75);
      expect(getCapstoneExamById(exam.id)?.id).toBe(exam.id);

      // 1) Listening Comprehension
      expect(exam.listeningComprehension.audioScriptEn.length).toBeGreaterThan(80);
      expect(exam.listeningComprehension.questions.length).toBeGreaterThanOrEqual(3);
      for (const q of exam.listeningComprehension.questions) {
        assertQuestionHasEnglishOnlyPromptAndValidStructure(q);
      }

      // 2) Reading Passage & Questions
      expect(exam.readingComprehension.passageEn.length).toBeGreaterThan(150);
      expect(exam.readingComprehension.questions.length).toBeGreaterThanOrEqual(3);
      for (const q of exam.readingComprehension.questions) {
        assertQuestionHasEnglishOnlyPromptAndValidStructure(q);
      }

      // 3) AI Oral Discussion Prompt & Rubric
      expect(exam.oralDiscussionRubric.promptEn.length).toBeGreaterThan(40);
      expect(exam.oralDiscussionRubric.passingRubricScorePct).toBe(75);
      expect(exam.oralDiscussionRubric.minTurnsRequired).toBeGreaterThanOrEqual(2);
      const totalRubricWeight = exam.oralDiscussionRubric.rubricCriteria.reduce(
        (sum, c) => sum + c.weightPct,
        0,
      );
      expect(totalRubricWeight).toBe(100);

      // 4) Cumulative Written Exam
      expect(exam.cumulativeWrittenExam.questions.length).toBeGreaterThanOrEqual(6);
      for (const q of exam.cumulativeWrittenExam.questions) {
        assertQuestionHasEnglishOnlyPromptAndValidStructure(q);
      }
    }
  });

  it('provides bilingual pedagogical explanations for all 12 lessons and 4 periodic checkpoints', () => {
    for (const lesson of INTERACTIVE_LESSONS) {
      const guide = getLessonPedagogicalGuide(lesson.id);
      expect(guide).toBeDefined();
      expect(LESSON_PEDAGOGICAL_GUIDES[lesson.id]).toBeDefined();
      expect(guide?.whyItMattersEn?.length).toBeGreaterThan(20);
      expect(guide?.simpleBreakdownEn?.length).toBe(3);
      expect(guide?.pronunciationSecretEn?.length).toBeGreaterThan(15);
    }

    expect(CHECKPOINT_STUDY_SUMMARIES).toHaveLength(4);
    expect(CHECKPOINT_STUDY_SUMMARIES.map((s) => s.checkpointId)).toEqual(
      PERIODIC_CHECKPOINT_QUIZZES.map((cp) => cp.id),
    );
  });

  it('generates valid comprehensive site-guide %PDF- blob and includes upgraded curated learning websites', async () => {
    const guideBlob = generateSiteGuidePdfBlob({ userName: 'Hossam' });
    expect(guideBlob.type).toBe('application/pdf');
    expect(guideBlob.size).toBeGreaterThan(2200);
    const guideText = new TextDecoder().decode(await guideBlob.arrayBuffer());
    expect(guideText.startsWith('%PDF-')).toBe(true);
    expect(guideText).toContain('Hossam English Academy v2 - Complete Site User Guide');
    expect(guideText).toContain('Cambridge Write & Improve');
    expect(guideText).toContain('Breaking News English');
    expect(guideText).toContain('BBC 6 Minute English');

    const expectedUpgradedIds = [
      'book-cambridge-write-improve',
      'book-breaking-news-english',
      'book-bbc-6-minute-english',
      'book-randall-esl-lab',
      'book-ted-ed-lessons',
      'book-forvo-english',
      'book-speechling-coaching',
      'book-oxford-learners-dict',
      'book-readtheory-adaptive',
    ];
    for (const id of expectedUpgradedIds) {
      const found = FREE_ENGLISH_BOOKS_LIBRARY.find((b) => b.id === id);
      expect(found, `Missing curated platform ${id}`).toBeDefined();
      expect(found?.url.startsWith('https://')).toBe(true);
    }
  });
});
