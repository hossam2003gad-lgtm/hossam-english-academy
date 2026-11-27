import { afterEach, describe, expect, it, vi } from 'vitest';
import type { InteractiveLesson } from '@/types/coach';
import chatHandler from '../../api/chat';
import {
  AI_PROVIDERS,
  FREE_API_KEY_GUIDE,
  GITHUB_FREE_LLM_REPOS,
  RETIRED_PROVIDER_NOTICES,
} from '@/data/aiProviders';
import {
  buildHossamSystemPrompt,
  diagnoseSpokenWithAi,
  generateLocalCoachReply,
  sendAiTutorMessage,
  testAiProviderConnection,
  thinkAndModifyScheduleWithAi,
  verifyStudentAnswerWithAi,
} from '@/utils/aiTutor';
import {
  createInitialAppState,
  recordQuizResult,
  toggleTaskStatus,
} from '@/utils/scheduler';

const SAMPLE_A0_LESSON: InteractiveLesson = {
  id: 'lesson-1-a0-greetings',
  orderIndex: 1,
  cefrLevel: 'A0',
  dayNumber: 1,
  weekNumber: 1,
  titleAr: 'الحروف الإنجليزية والتحيات الأولى',
  titleEn: 'Alphabet Basics & First Greetings',
  goalAr: 'معرفة الحروف وتقديم اسمك بأدب في جملتين.',
  ruleTitleAr: 'قاعدة تقديم الاسم بدون حذف is',
  ruleExplanationAr: 'نستخدم دائماً My name is ثم الاسم ولا نحذف is أبداً.',
  commonMistakeEn: 'My name Hossam and I am work.',
  correctFormEn: 'Hello! My name is Hossam. Nice to meet you.',
  vocabCards: [
    {
      id: 'v-test-1',
      wordEn: 'Hello',
      phoneticAr: 'هيلو',
      meaningAr: 'مرحباً',
      exampleEn: 'Hello! My name is Hossam.',
      exampleAr: 'مرحباً! اسمي حسام.',
      lessonDay: 1,
    },
    {
      id: 'v-test-2',
      wordEn: 'Meet',
      phoneticAr: 'ميت',
      meaningAr: 'يقابل',
      exampleEn: 'Nice to meet you!',
      exampleAr: 'سعيد بلقائك!',
      lessonDay: 1,
    },
  ],
  speakingPhrases: [
    {
      en: 'Hello! My name is Hossam.',
      ar: 'مرحباً! اسمي حسام.',
      phoneticAr: 'هيلو! ماي نيم إز حسام.',
    },
    {
      en: 'Nice to meet you.',
      ar: 'تشرفت بلقائك.',
      phoneticAr: 'نايس تو ميت يو.',
    },
  ],
  dictationSentenceEn: 'Hello! My name is Hossam. Nice to meet you.',
  dictationHintAr: 'جملة ترحيب وتقديم اسمك.',
  aiVerificationPromptAr: 'اكتب تحية قصيرة وقدّم اسمك بالإنجليزية في جملتين.',
  aiVerificationPromptEn: 'Write a short greeting and introduce your name in 2 sentences.',
  aiVerificationSampleEn: 'Hello! My name is Hossam. Nice to meet you.',
};

describe('AI Tutor personalization & offline coach', () => {
  it('builds personalized system prompt for Hossam including progress, quizzes, and lesson context', () => {
    let state = createInitialAppState({
      userName: 'حسام',
      currentLevel: 'A2-B1',
      learningGoal: 'daily_fluency',
    });
    state = toggleTaskStatus(state, state.tasks[0].id, 'completed');
    state = recordQuizResult(state, {
      quizId: 'quiz-day1-foundations-pronunciation',
      completed: true,
      bestScorePct: 86,
      lastScorePct: 86,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-28T20:00:00Z',
      wrongQuestionIds: ['q1-4'],
    });

    const prompt = buildHossamSystemPrompt(
      state,
      'grammar_fix',
      state.tasks[1],
    );
    expect(prompt).toContain('حسام');
    expect(prompt).toContain('A2-B1');
    expect(prompt).toContain('86%');
    expect(prompt).toContain(state.tasks[1].titleAr);
    expect(prompt).toContain('Sentence Correction');
  });

  it('corrects common Arabic-speaker grammar errors cleanly in local coach fallback', () => {
    const state = createInitialAppState();
    const reply = generateLocalCoachReply({
      message: "I am work here since two years and I didn't went yesterday.",
      state,
      mode: 'grammar_fix',
    });

    expect(reply).toContain('حسام');
    expect(reply).toContain('for two years');
    expect(reply).toContain("didn't go");
    expect(reply).toContain('I work');

    const quizReply = generateLocalCoachReply({
      message: 'Quiz me',
      state,
      mode: 'lesson_quiz',
    });
    expect(quizReply).toContain('حسام');

    const roleplayReply = generateLocalCoachReply({
      message: 'Let us practice ordering coffee and wifi',
      state,
      mode: 'roleplay',
    });
    expect(roleplayReply).toContain('Sunny Café');
  });
});

describe('sendAiTutorMessage provider routing & fallback chain', () => {
  it('routes default auto mode cleanly through /api/chat smart cascade', async () => {
    const state = createInitialAppState();
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        provider: 'kilo',
        model: 'kilo-auto/free',
        choices: [
          {
            message: {
              content:
                'Hello Hossam! Your sentence is great. Try adding one detail about your day!',
            },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const result = await sendAiTutorMessage({
      userMessage: 'Hello teacher!',
      state,
      mode: 'daily_chat',
      fetchFn: mockFetch,
    });

    expect(result.ok).toBe(true);
    expect(result.usedFallback).toBe(false);
    expect(result.providerId).toBe('kilo');
    expect(result.model).toBe('kilo-auto/free');
    expect(result.reply).toContain('Hello Hossam');
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect((mockFetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0]).toBe(
      '/api/chat',
    );
  });

  it('calls OVHcloud directly via browser CORS with Qwen3.8-27B when selected', async () => {
    const state = createInitialAppState();
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        choices: [
          {
            message: {
              content:
                'Great progress Hossam! Let us practice past tense today.',
            },
          },
        ],
      }),
    }) as unknown as typeof fetch;

    const result = await sendAiTutorMessage({
      userMessage: 'Hi!',
      state,
      mode: 'daily_chat',
      providerIdOverride: 'ovhcloud',
      fetchFn: mockFetch,
    });

    expect(result.ok).toBe(true);
    expect(result.usedFallback).toBe(false);
    expect(result.providerId).toBe('ovhcloud');
    expect(result.model).toBe('Qwen3.8-27B');
    expect((mockFetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][0]).toContain(
      'endpoints.kepler.ai.cloud.ovh.net',
    );
  });

  it('routes non-CORS proxy providers (kilo) via /api/chat and falls back to OVHcloud then local coach if unavailable', async () => {
    const state = createInitialAppState();

    // 1. Proxy /api/chat fails for kilo AND auto proxy -> falls back cleanly to direct OVHcloud
    const fallbackToOvhFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        headers: new Headers({ 'content-type': 'text/html' }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 502,
        headers: new Headers({ 'content-type': 'application/json' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({
          choices: [{ message: { content: 'OVHcloud backup reply for Hossam!' } }],
        }),
      }) as unknown as typeof fetch;

    const ovhFallbackRes = await sendAiTutorMessage({
      userMessage: 'Hi!',
      state,
      mode: 'daily_chat',
      providerIdOverride: 'kilo',
      fetchFn: fallbackToOvhFetch,
    });

    expect(ovhFallbackRes.ok).toBe(true);
    expect(ovhFallbackRes.usedFallback).toBe(true);
    expect(ovhFallbackRes.providerId).toBe('ovhcloud');
    expect(ovhFallbackRes.reply).toContain('OVHcloud backup reply');
    expect(ovhFallbackRes.fallbackNoticeAr).toContain('OVHcloud');

    // 2. Both proxy AND OVHcloud fail -> falls back gracefully to built-in local coach (never crashes)
    const allOfflineFetch = vi
      .fn()
      .mockRejectedValue(new Error('Network offline')) as unknown as typeof fetch;

    const localFallbackRes = await sendAiTutorMessage({
      userMessage: 'I am agree and good in English',
      state,
      mode: 'grammar_fix',
      providerIdOverride: 'groq',
      apiKeyOverride: 'gsk_test_key',
      fetchFn: allOfflineFetch,
    });

    expect(localFallbackRes.ok).toBe(true);
    expect(localFallbackRes.usedFallback).toBe(true);
    expect(localFallbackRes.providerId).toBe('local');
    expect(localFallbackRes.reply).toContain('I agree');
    expect(localFallbackRes.reply).toContain('good at');
    expect(localFallbackRes.fallbackNoticeAr).toBeTruthy();
  });

  it('validates provider connection cleanly via testAiProviderConnection', async () => {
    const missingKey = await testAiProviderConnection('groq', undefined, '');
    expect(missingKey.ok).toBe(false);
    expect(missingKey.errorAr).toContain('مفتاح API');

    const localOk = await testAiProviderConnection('local');
    expect(localOk.ok).toBe(true);

    const groqFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        choices: [{ message: { content: 'Hello Hossam, ready to learn!' } }],
      }),
    }) as unknown as typeof fetch;

    const groqOk = await testAiProviderConnection(
      'groq',
      'openai/gpt-oss-120b',
      'gsk_demo_key_12345',
      groqFetch,
    );
    expect(groqOk.ok).toBe(true);
    expect(groqOk.replyPreview).toContain('Hello Hossam');
  });
});

describe('verifyStudentAnswerWithAi lesson gate grader', () => {
  it('parses fenced markdown JSON pass & fail responses from /api/chat (max_tokens 900)', async () => {
    const state = createInitialAppState();

    const passFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        provider: 'kilo',
        model: 'baidu/ernie-5.5-flash-preview:free',
        reply: [
          '```json',
          JSON.stringify({
            passed: true,
            scorePct: 92,
            feedbackAr: 'ممتاز يا حسام! استخدمت التحية وتقديم الاسم بشكل سليم تماماً.',
            correctedEn: 'Hello! My name is Hossam. Nice to meet you.',
          }),
          '```',
        ].join('\n'),
      }),
    }) as unknown as typeof fetch;

    const passRes = await verifyStudentAnswerWithAi({
      lesson: SAMPLE_A0_LESSON,
      studentAnswerEn: 'Hello! My name is Hossam. Nice to meet you.',
      mode: 'text',
      state,
      fetchFn: passFetch,
    });

    expect(passRes.lessonId).toBe(SAMPLE_A0_LESSON.id);
    expect(passRes.passed).toBe(true);
    expect(passRes.scorePct).toBe(92);
    expect(passRes.feedbackAr).toContain('حسام');
    expect(passRes.correctedEn).toContain('My name is Hossam');

    const callInit = (passFetch as unknown as ReturnType<typeof vi.fn>).mock
      .calls[0][1] as RequestInit;
    const sentBody = JSON.parse(String(callInit.body)) as Record<string, unknown>;
    expect(sentBody.max_tokens).toBe(900);
    expect(sentBody.provider).toBe('auto');

    // Online AI fail response (< 70%)
    const failFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        reply: JSON.stringify({
          passed: false,
          scorePct: 52,
          feedbackAr: 'نسيت الفعل المساعد is بعد My name.',
          correctedEn: 'Hello! My name is Hossam.',
        }),
      }),
    }) as unknown as typeof fetch;

    const failRes = await verifyStudentAnswerWithAi({
      lesson: SAMPLE_A0_LESSON,
      studentAnswerEn: 'My name Hossam',
      state,
      fetchFn: failFetch,
    });
    expect(failRes.passed).toBe(false);
    expect(failRes.scorePct).toBe(52);
    expect(failRes.feedbackAr).toContain('is');
  });

  it('grades intelligently offline when API is unreachable (passing strong answers, catching mistakes)', async () => {
    const state = createInitialAppState();
    const offlineFetch = vi
      .fn()
      .mockRejectedValue(new Error('Offline')) as unknown as typeof fetch;

    const goodOffline = await verifyStudentAnswerWithAi({
      lesson: SAMPLE_A0_LESSON,
      studentAnswerEn: 'Hi! My name is Hossam and nice to meet you.',
      mode: 'speech',
      state,
      fetchFn: offlineFetch,
    });

    expect(goodOffline.passed).toBe(true);
    expect(goodOffline.scorePct).toBeGreaterThanOrEqual(70);
    expect(goodOffline.feedbackAr).toContain('حسام');
    expect(goodOffline.correctedEn).toBeTruthy();

    const mistakeOffline = await verifyStudentAnswerWithAi({
      lesson: SAMPLE_A0_LESSON,
      studentAnswerEn: 'My name Hossam and I am work here',
      state,
      fetchFn: offlineFetch,
    });

    expect(mistakeOffline.passed).toBe(false);
    expect(mistakeOffline.scorePct).toBeLessThan(70);
    expect(mistakeOffline.feedbackAr).toBeTruthy();
    expect(mistakeOffline.correctedEn).toContain('My name is Hossam');

    const emptyOffline = await verifyStudentAnswerWithAi({
      lesson: SAMPLE_A0_LESSON,
      studentAnswerEn: '   ',
      state,
      fetchFn: offlineFetch,
    });
    expect(emptyOffline.passed).toBe(false);
    expect(emptyOffline.scorePct).toBe(0);
  });
});

describe('V5 2026 Free AI Providers (Cerebras, Mistral, Guide) & Spoken AI Diagnosis', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('publishes FREE_API_KEY_GUIDE ranking Groq, Gemini, OpenRouter, Cerebras, Mistral + built-in keyless trio and retires GitHub Models', () => {
    expect(FREE_API_KEY_GUIDE.map((item) => item.providerId)).toEqual([
      'groq',
      'gemini',
      'openrouter',
      'cerebras',
      'mistral',
      'auto',
    ]);
    expect(FREE_API_KEY_GUIDE.every((item) => item.creditCardRequired === false)).toBe(true);
    expect(AI_PROVIDERS.some((p) => p.id === 'cerebras' && p.defaultModel === 'gpt-oss-120b')).toBe(
      true,
    );
    expect(AI_PROVIDERS.some((p) => p.id === 'mistral' && p.defaultModel === 'mistral-small-latest')).toBe(
      true,
    );
    expect(
      AI_PROVIDERS.some((p) => p.docsUrl.includes('models.github.ai') || p.baseUrl.includes('models.github.ai')),
    ).toBe(false);
    expect(RETIRED_PROVIDER_NOTICES[0]).toMatchObject({
      id: 'github-models',
      retiredDate: '2026-07-30',
    });
  });

  it('routes Cerebras and Mistral cleanly via /api/chat proxy handler and validates missing keys', async () => {
    const getResPayload: { status?: number; body?: Record<string, unknown> } = {};
    const mockGetRes = {
      status(code: number) {
        getResPayload.status = code;
        return mockGetRes;
      },
      setHeader: vi.fn(),
      json(payload: Record<string, unknown>) {
        getResPayload.body = payload;
      },
      end: vi.fn(),
    };
    await chatHandler({ method: 'GET' }, mockGetRes);
    expect(getResPayload.status).toBe(200);
    expect(getResPayload.body?.supportedProviders).toContain('cerebras');
    expect(getResPayload.body?.supportedProviders).toContain('mistral');

    const upstreamFetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          model: 'gpt-oss-120b',
          choices: [{ message: { content: 'Cerebras reply for Hossam!' } }],
        }),
    });
    vi.stubGlobal('fetch', upstreamFetch);

    const postResPayload: { status?: number; body?: Record<string, unknown> } = {};
    const mockPostRes = {
      status(code: number) {
        postResPayload.status = code;
        return mockPostRes;
      },
      setHeader: vi.fn(),
      json(payload: Record<string, unknown>) {
        postResPayload.body = payload;
      },
      end: vi.fn(),
    };
    await chatHandler(
      {
        method: 'POST',
        body: {
          provider: 'cerebras',
          apiKey: 'csk_demo_123',
          messages: [{ role: 'user', content: 'Hello!' }],
        },
      },
      mockPostRes,
    );
    expect(postResPayload.status).toBe(200);
    expect(postResPayload.body?.provider).toBe('cerebras');
    expect(upstreamFetch.mock.calls[0][0]).toBe('https://api.cerebras.ai/v1/chat/completions');

    // Missing key returns 400 clearly for cerebras/mistral
    const missingKeyPayload: { status?: number; body?: Record<string, unknown> } = {};
    const mockMissingKeyRes = {
      status(code: number) {
        missingKeyPayload.status = code;
        return mockMissingKeyRes;
      },
      setHeader: vi.fn(),
      json(payload: Record<string, unknown>) {
        missingKeyPayload.body = payload;
      },
      end: vi.fn(),
    };
    await chatHandler(
      {
        method: 'POST',
        body: {
          provider: 'mistral',
          messages: [{ role: 'user', content: 'Hello!' }],
        },
      },
      mockMissingKeyRes,
    );
    expect(missingKeyPayload.status).toBe(400);
    expect(missingKeyPayload.body?.ok).toBe(false);

    // Mistral via testAiProviderConnection client path -> /api/chat
    const clientProxyFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        provider: 'mistral',
        model: 'mistral-small-latest',
        reply: 'Mistral ready!',
      }),
    }) as unknown as typeof fetch;

    const mistralCheck = await testAiProviderConnection(
      'mistral',
      'mistral-small-latest',
      'mst_demo_123',
      clientProxyFetch,
    );
    expect(mistralCheck.ok).toBe(true);
    expect(mistralCheck.providerId).toBe('mistral');
    expect(mistralCheck.model).toBe('mistral-small-latest');
  });

  it('combines word-level phonetic diagnosis with optional /api/chat critique in diagnoseSpokenWithAi', async () => {
    const state = createInitialAppState();
    const onlineFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        provider: 'kilo',
        model: 'kilo-auto/free',
        reply: 'يا حسام: اضغط شفتيك جيداً مع دفعة هواء لحرف P في كلمة park بدلاً من bark.',
      }),
    }) as unknown as typeof fetch;

    const onlineRes = await diagnoseSpokenWithAi({
      targetEn: 'I think we should park here',
      spokenEn: 'I sink we should bark here',
      peakLevelPct: 48,
      state,
      fetchFn: onlineFetch,
    });
    expect(onlineRes.usedOnlineAi).toBe(true);
    expect(onlineRes.diagnosis.closeWords).toEqual(['think', 'park']);
    expect(onlineRes.diagnosis.audioDetected).toBe(true);
    expect(onlineRes.aiCoachFeedbackAr).toContain('park');

    const offlineFetch = vi
      .fn()
      .mockRejectedValue(new Error('Offline')) as unknown as typeof fetch;
    const offlineRes = await diagnoseSpokenWithAi({
      targetEn: 'Please park near the market',
      spokenEn: 'Please bark near the market',
      peakLevelPct: 35,
      state,
      fetchFn: offlineFetch,
    });
    expect(offlineRes.usedOnlineAi).toBe(false);
    expect(offlineRes.providerId).toBe('local');
    expect(offlineRes.diagnosis.closeWords).toEqual(['park']);
    expect(offlineRes.aiCoachFeedbackAr).toContain('park');
  });
});

describe('V6 Pollinations Keyless AI, GitHub AI Studio Repos & Thinking AI Brain Planner', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('includes Pollinations keyless provider in api/chat & aiProviders and updated GitHub free AI Studio repos', async () => {
    expect(AI_PROVIDERS.some((p) => p.id === 'pollinations' && !p.requiresKey)).toBe(true);
    expect(
      FREE_API_KEY_GUIDE.find((g) => g.providerId === 'gemini')?.recommendedModels,
    ).toContain('gemma-3-27b-it');
    expect(GITHUB_FREE_LLM_REPOS.map((r) => r.name)).toContain(
      'MrOwaisAbdullah/gemini-free-router',
    );
    expect(GITHUB_FREE_LLM_REPOS.map((r) => r.name)).toContain('pollinations/pollinations');

    const getResPayload: { status?: number; body?: Record<string, unknown> } = {};
    const mockGetRes = {
      status(code: number) {
        getResPayload.status = code;
        return mockGetRes;
      },
      setHeader: vi.fn(),
      json(payload: Record<string, unknown>) {
        getResPayload.body = payload;
      },
      end: vi.fn(),
    };
    await chatHandler({ method: 'GET' }, mockGetRes);
    expect(getResPayload.status).toBe(200);
    expect(getResPayload.body?.supportedProviders).toContain('pollinations');
  });

  it('parses online AI Thinking Brain JSON decisions and adapts intelligently offline on user requests', async () => {
    const state = createInitialAppState();
    const validPendingId = state.tasks.find((t) => t.status !== 'completed')?.id;

    const onlineFetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        ok: true,
        provider: 'pollinations',
        model: 'openai',
        reply: [
          '```json',
          JSON.stringify({
            headlineAr: 'خطة مركّزة لمصطلحات التداول والنطق',
            reasoningAr: 'تم تحليل مستواك وإضافة تدريب تداول عملي.',
            difficultyAdjustment: 'ease',
            focusDomainAr: 'التداول والذهب XAUUSD',
            newAdaptiveTasks: [
              {
                titleAr: 'العقل المفكر: نطق نسب XAUUSD و 1:3',
                titleEn: 'XAUUSD Risk Ratio Practice',
                descriptionAr: 'تدرّب على نطق 2.5% و liquidity sweep.',
                slot: 'evening1',
                estMinutes: 25,
                priority: 'critical',
                workDomain: 'trading',
              },
            ],
            postponeTaskIds: [validPendingId, 'non-existent-task-id'],
            highlightTipAr: 'استمع بصوت Ava الطبيعي ثم سجل نطقك.',
          }),
          '```',
        ].join('\n'),
      }),
    }) as unknown as typeof fetch;

    const onlineDecision = await thinkAndModifyScheduleWithAi({
      state,
      userRequestAr: 'ركّز غداً على مصطلحات التداول وخفف اليوم',
      fetchFn: onlineFetch,
    });
    expect(onlineDecision.usedFallback).toBe(false);
    expect(onlineDecision.providerId).toBe('pollinations');
    expect(onlineDecision.difficultyAdjustment).toBe('ease');
    expect(onlineDecision.newAdaptiveTasks).toHaveLength(1);
    expect(onlineDecision.newAdaptiveTasks[0].workDomain).toBe('trading');
    expect(onlineDecision.postponeTaskIds).toEqual(validPendingId ? [validPendingId] : undefined);

    const offlineFetch = vi
      .fn()
      .mockRejectedValue(new Error('Offline')) as unknown as typeof fetch;
    const offlineDecision = await thinkAndModifyScheduleWithAi({
      state,
      userRequestAr: 'خفف اليوم واسألني في الشبكات',
      fetchFn: offlineFetch,
    });
    expect(offlineDecision.usedFallback).toBe(true);
    expect(offlineDecision.providerId).toBe('local');
    expect(offlineDecision.difficultyAdjustment).toBe('ease');
    expect(offlineDecision.newAdaptiveTasks[0].workDomain).toBe('networking');
    expect(offlineDecision.reasoningAr).toContain('خفف');
  });
});
