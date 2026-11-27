import { describe, expect, it, vi } from 'vitest';
import {
  buildHossamSystemPrompt,
  generateLocalCoachReply,
  sendAiTutorMessage,
  testAiProviderConnection,
} from '@/utils/aiTutor';
import {
  createInitialAppState,
  recordQuizResult,
  toggleTaskStatus,
} from '@/utils/scheduler';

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
