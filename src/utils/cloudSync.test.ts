import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  SUPABASE_CONFIG_STORAGE_KEY,
  clearCustomSupabaseConfig,
  getSupabaseClient,
  getSupabaseConfig,
  isSupabaseConfigured,
  saveCustomSupabaseConfig,
} from '@/lib/supabase';
import {
  CLOUD_STATES_TABLE,
  getCurrentSession,
  onCloudAuthStateChange,
  pullCloudState,
  pushCloudState,
  reconcileStates,
  signInWithEmail,
  signOutCloud,
  signUpWithEmail,
} from '@/utils/cloudSync';
import {
  createInitialAppState,
  markSegmentWatched,
  recordQuizResult,
  toggleEpisodeWatched,
  toggleTaskStatus,
} from '@/utils/scheduler';
import type { StorageLike } from '@/utils/storage';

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

describe('Supabase config & client safety', () => {
  it('handles unconfigured state gracefully without throwing', () => {
    const storage = createMemoryStorage();
    const config = getSupabaseConfig(storage);
    expect(config).toEqual({
      url: '',
      anonKey: '',
      source: 'none',
      isConfigured: false,
    });
    expect(isSupabaseConfigured(storage)).toBe(false);
    expect(getSupabaseClient(storage)).toBeNull();
  });

  it('validates, saves, reads, and clears custom runtime Supabase config', () => {
    const storage = createMemoryStorage();

    const badUrl = saveCustomSupabaseConfig('not-a-url', 'valid-key-1234567890', storage);
    expect(badUrl.ok).toBe(false);

    const badKey = saveCustomSupabaseConfig('https://demo.supabase.co', 'short', storage);
    expect(badKey.ok).toBe(false);

    const valid = saveCustomSupabaseConfig(
      'https://demo-project.supabase.co/',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.testkey',
      storage,
    );
    expect(valid.ok).toBe(true);
    expect(storage.store.has(SUPABASE_CONFIG_STORAGE_KEY)).toBe(true);
    expect(isSupabaseConfigured(storage)).toBe(true);

    const config = getSupabaseConfig(storage);
    expect(config.source).toBe('custom');
    expect(config.url).toBe('https://demo-project.supabase.co');

    const client = getSupabaseClient(storage);
    expect(client).not.toBeNull();

    clearCustomSupabaseConfig(storage);
    expect(storage.store.has(SUPABASE_CONFIG_STORAGE_KEY)).toBe(false);
    expect(getSupabaseClient(storage)).toBeNull();
  });
});

describe('Cloud auth & snapshot sync when unconfigured or mocked', () => {
  it('returns friendly Arabic errors and never throws when Supabase client is null', async () => {
    const state = createInitialAppState();

    const sessionRes = await getCurrentSession(null);
    expect(sessionRes.ok).toBe(false);
    expect(sessionRes.session).toBeNull();
    expect(sessionRes.errorAr).toContain('Supabase');

    const signInRes = await signInWithEmail('user@example.com', 'secret123', null);
    expect(signInRes.ok).toBe(false);
    expect(signInRes.errorAr).toContain('Supabase');

    const signUpRes = await signUpWithEmail('user@example.com', 'secret123', null);
    expect(signUpRes.ok).toBe(false);
    expect(signUpRes.errorAr).toContain('Supabase');

    const signOutRes = await signOutCloud(null);
    expect(signOutRes.ok).toBe(true);

    const pullRes = await pullCloudState('user-1', null);
    expect(pullRes.ok).toBe(false);
    expect(pullRes.errorAr).toContain('Supabase');

    const pushRes = await pushCloudState('user-1', state, null);
    expect(pushRes.ok).toBe(false);
    expect(pushRes.errorAr).toContain('Supabase');

    const unsub = onCloudAuthStateChange(() => {}, null);
    expect(typeof unsub).toBe('function');
    unsub();
  });

  it('handles mocked Supabase auth flows and Arabic error translations', async () => {
    const mockUser = { id: 'uid-123', email: 'learner@example.com' };
    const mockSession = { access_token: 'tok', user: mockUser };

    const mockClient = {
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: mockSession },
          error: null,
        }),
        signInWithPassword: vi
          .fn()
          .mockResolvedValueOnce({
            data: { session: mockSession, user: mockUser },
            error: null,
          })
          .mockResolvedValueOnce({
            data: { session: null, user: null },
            error: { message: 'Invalid login credentials' },
          }),
        signUp: vi.fn().mockResolvedValue({
          data: { session: null, user: mockUser },
          error: null,
        }),
        signOut: vi.fn().mockResolvedValue({ error: null }),
      },
    } as unknown as SupabaseClient;

    const sess = await getCurrentSession(mockClient);
    expect(sess.ok).toBe(true);
    expect(sess.user?.id).toBe('uid-123');

    const okLogin = await signInWithEmail('learner@example.com', '123456', mockClient);
    expect(okLogin.ok).toBe(true);
    expect(okLogin.user?.id).toBe('uid-123');

    const badLogin = await signInWithEmail('learner@example.com', 'wrong', mockClient);
    expect(badLogin.ok).toBe(false);
    expect(badLogin.errorAr).toContain('غير صحيحة');

    const signupPending = await signUpWithEmail('learner@example.com', '123456', mockClient);
    expect(signupPending.ok).toBe(true);
    expect(signupPending.needsEmailConfirmation).toBe(true);
    expect(signupPending.messageAr).toContain('تأكيد');

    const out = await signOutCloud(mockClient);
    expect(out.ok).toBe(true);
  });

  it('pushes and pulls cloud snapshots and explains missing table migration errors', async () => {
    let localState = createInitialAppState({ studentName: 'أحمد' });
    localState = toggleTaskStatus(localState, localState.tasks[0].id, 'completed');

    const upsertSingle = vi.fn().mockResolvedValue({
      data: { updated_at: '2026-11-28T10:00:00Z' },
      error: null,
    });
    const upsertSelect = vi.fn(() => ({ single: upsertSingle }));
    const upsertMock = vi.fn(() => ({ select: upsertSelect }));

    const maybeSingleMock = vi
      .fn()
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({
        data: {
          state: localState,
          updated_at: '2026-11-28T10:00:00Z',
        },
        error: null,
      })
      .mockResolvedValueOnce({
        data: null,
        error: { message: 'relation "interview_coach_states" does not exist', code: '42P01' },
      });

    const eqMock = vi.fn(() => ({ maybeSingle: maybeSingleMock }));
    const selectMock = vi.fn(() => ({ eq: eqMock }));
    const fromMock = vi.fn((table: string) => {
      expect(table).toBe(CLOUD_STATES_TABLE);
      return {
        upsert: upsertMock,
        select: selectMock,
      };
    });

    const mockClient = { from: fromMock } as unknown as SupabaseClient;

    const pushed = await pushCloudState('uid-123', localState, mockClient);
    expect(pushed.ok).toBe(true);
    expect(pushed.updatedAt).toBe('2026-11-28T10:00:00Z');
    expect(upsertMock).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 'uid-123',
        interview_type: localState.settings.interviewType,
        interview_date: localState.settings.interviewDate,
      }),
      { onConflict: 'user_id' },
    );

    const notFoundPull = await pullCloudState('uid-123', mockClient);
    expect(notFoundPull.ok).toBe(true);
    expect(notFoundPull.notFound).toBe(true);

    const validPull = await pullCloudState('uid-123', mockClient);
    expect(validPull.ok).toBe(true);
    expect(validPull.state?.settings.studentName).toBe('أحمد');
    expect(validPull.state?.tasks[0].status).toBe('completed');

    const missingTablePull = await pullCloudState('uid-123', mockClient);
    expect(missingTablePull.ok).toBe(false);
    expect(missingTablePull.errorAr).toContain('20261127000000_interview_coach.sql');
  });
});

describe('reconcileStates smart merge', () => {
  it('prefers existing cloud progress over a blank freshly-initialized local state', () => {
    const freshLocal = {
      ...createInitialAppState(),
      updatedAt: '2026-11-28T18:00:00Z', // newer timestamp on fresh device
    };

    let olderCloud = createInitialAppState({ userName: 'عمر' });
    olderCloud = toggleEpisodeWatched(olderCloud, 'res-murad-highyield', 3, true);
    olderCloud = recordQuizResult(olderCloud, {
      quizId: 'quiz-day1-foundations-pronunciation',
      completed: true,
      bestScorePct: 90,
      lastScorePct: 90,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-27T12:00:00Z',
      wrongQuestionIds: [],
    });
    olderCloud = {
      ...olderCloud,
      updatedAt: '2026-11-27T12:00:00Z',
    };

    const reconciled = reconcileStates(freshLocal, olderCloud, olderCloud.updatedAt);
    expect(reconciled.winner).toBe('cloud');
    expect(reconciled.state.settings.userName).toBe('عمر');
    expect(reconciled.state.watchedEpisodes['res-murad-highyield']).toContain(3);
    expect(
      reconciled.state.quizProgress['quiz-day1-foundations-pronunciation']?.bestScorePct,
    ).toBe(90);
  });

  it('merges watched episodes, segments, and quiz best scores across both states without crashing', () => {
    let localState = createInitialAppState({ dailyHours: 8 });
    localState = toggleEpisodeWatched(localState, 'res-murad-highyield', 3, true);
    localState = markSegmentWatched(localState, 'res-ahmad-yaghi-100h', 'ay-speaking-a1', true);
    localState = recordQuizResult(localState, {
      quizId: 'quiz-day1-foundations-pronunciation',
      completed: true,
      bestScorePct: 78,
      lastScorePct: 78,
      attemptsCount: 1,
      lastAttemptAt: '2026-11-28T14:00:00Z',
      wrongQuestionIds: ['q1-2'],
    });
    localState = { ...localState, updatedAt: '2026-11-28T15:00:00Z' };

    let cloudState = createInitialAppState({ dailyHours: 7 });
    cloudState = toggleEpisodeWatched(cloudState, 'res-murad-highyield', 6, true);
    cloudState = recordQuizResult(cloudState, {
      quizId: 'quiz-day1-foundations-pronunciation',
      completed: true,
      bestScorePct: 95,
      lastScorePct: 95,
      attemptsCount: 2,
      lastAttemptAt: '2026-11-28T13:00:00Z',
      wrongQuestionIds: [],
    });
    cloudState = { ...cloudState, updatedAt: '2026-11-28T13:30:00Z' };

    const result = reconcileStates(localState, cloudState, cloudState.updatedAt);
    expect(result.state.settings.dailyHours).toBe(8);
    expect(result.state.watchedEpisodes['res-murad-highyield']).toEqual([3, 6]);
    expect(result.state.watchedSegments['res-ahmad-yaghi-100h']).toContain('ay-speaking-a1');
    expect(
      result.state.quizProgress['quiz-day1-foundations-pronunciation'].bestScorePct,
    ).toBe(95);
    expect(
      result.state.tasks.find(
        (t) =>
          t.kind === 'quiz' &&
          t.quizId === 'quiz-day1-foundations-pronunciation',
      )?.status,
    ).toBe('completed');

    // Malformed / null cloud state falls back safely to local
    const safeFallback = reconcileStates(localState, null);
    expect(safeFallback.winner).toBe('local');
    expect(safeFallback.state).toBe(localState);
  });

  it('never uploads raw personal API keys in pushStateToCloud and preserves local keys in reconcileStates', async () => {
    const base = createInitialAppState();
    const stateWithSecrets = {
      ...base,
      settings: {
        ...base.settings,
        aiTutor: {
          providerId: 'auto' as const,
          model: 'kilo-auto/free',
          apiKeys: {
            groq: 'gsk_secret_local_only',
            gemini: 'AIza_secret_local_only',
          },
          autoSpeak: true,
          defaultMode: 'daily_chat' as const,
        },
      },
    };

    let uploadedPayload: Record<string, unknown> | null = null;
    const singleMock = vi.fn().mockResolvedValue({
      data: { updated_at: '2026-11-28T16:00:00Z' },
      error: null,
    });
    const selectMock = vi.fn(() => ({ single: singleMock }));
    const upsertMock = vi.fn((payload: Record<string, unknown>) => {
      uploadedPayload = payload;
      return { select: selectMock };
    });
    const fromMock = vi.fn(() => ({ upsert: upsertMock }));
    const mockClient = { from: fromMock } as unknown as SupabaseClient;

    const pushRes = await pushCloudState('uid-123', stateWithSecrets, mockClient);
    expect(pushRes.ok).toBe(true);
    const syncedState = (uploadedPayload as unknown as { state: typeof stateWithSecrets })?.state;
    expect(syncedState.settings.aiTutor?.apiKeys).toEqual({});

    const cloudWithEmptyKeys = {
      ...base,
      updatedAt: '2026-11-29T10:00:00Z',
    };
    const reconciled = reconcileStates(
      stateWithSecrets,
      cloudWithEmptyKeys,
      cloudWithEmptyKeys.updatedAt,
    );
    expect(reconciled.state.settings.aiTutor?.apiKeys).toEqual({
      groq: 'gsk_secret_local_only',
      gemini: 'AIza_secret_local_only',
    });
  });
});
