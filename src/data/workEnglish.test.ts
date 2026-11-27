import { describe, expect, it } from 'vitest';
import {
  PERCENTAGE_PATTERNS,
  WORK_DOMAINS_META,
  WORK_PHRASE_TEMPLATES,
  WORK_TERM_ITEMS,
  buildWorkPercentageContextSentences,
  formatPercentageInEnglish,
  getWorkTermsAsVocabCards,
  getWorkTermsByDomain,
  normalizeLocalizedNumberString,
} from '@/data/workEnglish';
import { CURRICULUM_RESOURCES } from '@/data/curriculum';
import { INTERACTIVE_LESSONS, getAllVocabCards } from '@/data/lessons';
import { QUIZZES, getQuizById } from '@/data/quizzes';
import { createInitialAppState } from '@/utils/scheduler';
import { buildHossamSystemPrompt, generateLocalCoachReply } from '@/utils/aiTutor';

describe('Work English & Percentage Expressions', () => {
  it('formats integers, decimals, negative numbers, and large percentages accurately', () => {
    expect(formatPercentageInEnglish(0)).toMatchObject({
      displayPct: '0%',
      spokenEn: 'zero percent',
      isValid: true,
    });
    expect(formatPercentageInEnglish('1%')).toMatchObject({
      displayPct: '1%',
      spokenEn: 'one percent',
      isValid: true,
    });
    expect(formatPercentageInEnglish('0.25')).toMatchObject({
      displayPct: '0.25%',
      spokenEn: 'zero point two five percent',
      isValid: true,
    });
    expect(formatPercentageInEnglish(12.5)).toMatchObject({
      displayPct: '12.5%',
      spokenEn: 'twelve point five percent',
      isValid: true,
    });
    expect(formatPercentageInEnglish('99.95%')).toMatchObject({
      displayPct: '99.95%',
      spokenEn: 'ninety-nine point nine five percent',
      isValid: true,
    });
    expect(formatPercentageInEnglish('-4.2')).toMatchObject({
      displayPct: '-4.2%',
      spokenEn: 'minus four point two percent',
      isValid: true,
    });
    expect(formatPercentageInEnglish('1,250.5%')).toMatchObject({
      displayPct: '1250.5%',
      spokenEn: 'one thousand two hundred fifty point five percent',
      isValid: true,
    });
  });

  it('rejects invalid, empty, and out-of-range percentage inputs safely', () => {
    expect(formatPercentageInEnglish('')).toMatchObject({
      displayPct: '0%',
      spokenEn: 'zero percent',
      isValid: false,
    });
    expect(formatPercentageInEnglish('   ')).toMatchObject({ isValid: false });
    expect(formatPercentageInEnglish('abc')).toMatchObject({ isValid: false });
    expect(formatPercentageInEnglish('1000000')).toMatchObject({ isValid: false });
    expect(formatPercentageInEnglish('-0').spokenEn).toBe('zero percent');
  });

  it('covers all 5 work domains (percentages, trading, ai, programming, networking)', () => {
    expect(WORK_DOMAINS_META.map((d) => d.id)).toEqual([
      'percentages',
      'trading',
      'ai',
      'programming',
      'networking',
    ]);

    for (const meta of WORK_DOMAINS_META) {
      const domainTerms = getWorkTermsByDomain(meta.id);
      expect(domainTerms.length).toBeGreaterThanOrEqual(4);
      const templates = WORK_PHRASE_TEMPLATES.filter((t) => t.domain === meta.id);
      expect(templates.length).toBeGreaterThanOrEqual(2);
    }

    expect(getWorkTermsByDomain('all')).toHaveLength(WORK_TERM_ITEMS.length);
    expect(PERCENTAGE_PATTERNS.length).toBeGreaterThanOrEqual(8);
  });

  it('keeps core getAllVocabCards() unchanged while supporting optional includeWork', () => {
    const coreCards = getAllVocabCards();
    const expectedCoreCount = INTERACTIVE_LESSONS.reduce(
      (sum, lesson) => sum + lesson.vocabCards.length,
      0,
    );
    expect(coreCards).toHaveLength(expectedCoreCount);

    const workCards = getWorkTermsAsVocabCards();
    expect(workCards).toHaveLength(WORK_TERM_ITEMS.length);
    expect(workCards.every((card) => Boolean(card.domain))).toBe(true);

    const combined = getAllVocabCards({ includeWork: true });
    expect(combined).toHaveLength(expectedCoreCount + WORK_TERM_ITEMS.length);
  });

  it('registers valid optional YouTube work resources without overflowing core A0 schedule', () => {
    const workResources = CURRICULUM_RESOURCES.filter((r) =>
      r.id.startsWith('res-work-'),
    );
    expect(workResources).toHaveLength(6);
    for (const res of workResources) {
      expect(res.track).toBe('optional');
      expect(res.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(res.youtubeUrl).toContain(res.videoId!);
    }

    const initialState = createInitialAppState();
    const scheduledWorkQuizzes = initialState.tasks.filter(
      (t) =>
        t.quizId === 'quiz-work-percentages-numbers' ||
        t.quizId === 'quiz-work-domains-terminology',
    );
    // Optional resources are opt-in so initial 28-day A0-B1 baseline stays clean
    expect(scheduledWorkQuizzes).toHaveLength(0);
  });

  it('includes valid percentage and work-domain quizzes in QUIZZES', () => {
    const pctQuiz = getQuizById('quiz-work-percentages-numbers');
    const domainsQuiz = getQuizById('quiz-work-domains-terminology');

    expect(pctQuiz).toBeDefined();
    expect(domainsQuiz).toBeDefined();
    expect(QUIZZES.some((q) => q.id === 'quiz-work-percentages-numbers')).toBe(true);
    expect(QUIZZES.some((q) => q.id === 'quiz-work-domains-terminology')).toBe(true);

    for (const quiz of [pctQuiz!, domainsQuiz!]) {
      expect(quiz.questions.length).toBeGreaterThanOrEqual(5);
      for (const q of quiz.questions) {
        if (q.type === 'mcq') {
          expect(q.options.length).toBeGreaterThanOrEqual(3);
          expect(q.correctIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctIndex).toBeLessThan(q.options.length);
        } else if (q.type === 'fill' || q.type === 'fix') {
          expect(q.acceptedAnswers.length).toBeGreaterThan(0);
        } else {
          expect(q.modelAnswerEn.length).toBeGreaterThan(20);
        }
      }
    }
  });

  it('enriches AI Tutor system prompt and offline coach with percentages & work terminology', () => {
    const state = createInitialAppState();
    const prompt = buildHossamSystemPrompt(state, 'daily_chat');
    expect(prompt).toContain('XAUUSD');
    expect(prompt).toContain('FastAPI');
    expect(prompt).toContain('Cloudflare');
    expect(prompt).toContain('percentages');

    const pctReply = generateLocalCoachReply({
      message: 'كيف اقرأ نسبة مئوية 0.5% بالانجليزي؟',
      mode: 'daily_chat',
      state,
    });
    expect(pctReply).toContain('percent');

    const tradingReply = generateLocalCoachReply({
      message: 'علمني مصطلحات التداول XAUUSD و drawdown',
      mode: 'daily_chat',
      state,
    });
    expect(tradingReply).toContain('XAUUSD');
    expect(tradingReply).toContain('Liquidity Sweep');

    const aiReply = generateLocalCoachReply({
      message: 'How do I talk about AI prompts and latency?',
      mode: 'daily_chat',
      state,
    });
    expect(aiReply.toLowerCase()).toContain('temperature');

    const netReply = generateLocalCoachReply({
      message: 'Nginx returned 502 on Docker container',
      mode: 'daily_chat',
      state,
    });
    expect(netReply).toContain('Nginx');
    expect(netReply).toContain('Docker');
  });

  it('normalizes localized Arabic/English numbers and builds 4 work-domain percentage context sentences', () => {
    expect(normalizeLocalizedNumberString('١٢٫٥٪')).toBe('12.5%');
    expect(normalizeLocalizedNumberString('1,250')).toBe('1250');

    const pct5 = PERCENTAGE_PATTERNS.find((p) => p.id === 'pct-5');
    expect(pct5?.expressionEn).toContain('3.5%');
    expect(pct5?.spokenEn).toContain('three point five percent');

    const posExamples = buildWorkPercentageContextSentences(
      formatPercentageInEnglish('12.5'),
    );
    expect(posExamples.map((e) => e.domain)).toEqual([
      'trading',
      'ai',
      'programming',
      'networking',
    ]);
    expect(posExamples[0].writtenEn).toContain('12.5%');
    expect(posExamples[0].spokenEn).toContain('twelve point five percent');

    const negExamples = buildWorkPercentageContextSentences(
      formatPercentageInEnglish('-4.2'),
    );
    expect(negExamples[0].writtenEn).toContain('-4.2%');
    expect(negExamples[0].writtenEn).toContain('drawdown');
    expect(negExamples[0].spokenEn).toContain('minus four point two percent');
  });
});
