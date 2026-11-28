import { createHash } from 'node:crypto';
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
  DEFAULT_TEACHER_PIN,
  decodeShareableMonitorToken,
  encodeShareableMonitorToken,
  ensureDefaultTeacherMonitorConfig,
  fetchTeacherMonitorView,
  generateAcademyRoomCode,
  getCurrentSession,
  hashTeacherPin,
  hydrateCloudState,
  onCloudAuthStateChange,
  pullCloudState,
  pushCloudState,
  reconcileStates,
  redactSecretsInText,
  rotateTeacherMonitorPin,
  sanitizeStateForCloud,
  signInWithEmail,
  signOutCloud,
  signUpWithEmail,
  submitTeacherChatMessageToCloud,
  submitTeacherDirectiveToCloud,
  submitTeacherResourceToCloud,
  upsertStudentMonitorSnapshot,
} from '@/utils/cloudSync';
import {
  acknowledgeTeacherDirective,
  addTeacherChatMessage,
  applyTeacherDirectiveToState,
  createFsrsCardRecord,
  createInitialAppState,
  createTeacherDirective,
  markSegmentWatched,
  recordCapstoneExamProgress,
  recordCheckpointProgress,
  recordQuizResult,
  recordVideoWatchProgress,
  setDailyMood,
  toggleEpisodeWatched,
  toggleTaskStatus,
  updateLessonStageGate,
  updateStudentPresenceState,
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

  it('strictly strips apiKeys and redacts gsk_, AIza, sk-, and Bearer tokens across all synced fields', async () => {
    const base = createInitialAppState();
    const dirtyState = {
      ...base,
      settings: {
        ...base.settings,
        aiTutor: {
          ...base.settings.aiTutor,
          apiKeys: {
            groq: 'gsk_1234567890abcdef',
            deepseek: 'sk-deepseek9876543210',
            gemini: 'AIzaSyFakeKey1234567890',
          },
        },
      },
      aiChatHistory: [
        {
          id: 'msg-leak-1',
          role: 'user' as const,
          content:
            'Here are tokens gsk_secretLeak999 AIzaSyLeak888 sk-proj-Leak777 and Authorization: Bearer tok_leak_666',
          createdAt: '2026-11-28T10:00:00Z',
        },
      ],
      adaptiveNotesAr: ['Test note Bearer secret_bearer_token_123'],
    };

    expect(redactSecretsInText('gsk_abc12345 AIzaTest9999 sk-live9999 Bearer jwt_token_xyz')).toBe(
      '[REDACTED] [REDACTED] [REDACTED] [REDACTED]',
    );

    const sanitized = sanitizeStateForCloud(dirtyState);
    const serialized = JSON.stringify(sanitized);
    expect(sanitized.settings.aiTutor.apiKeys).toEqual({});
    expect(sanitized.aiChatHistory?.[0].content).toBe(
      'Here are tokens [REDACTED] [REDACTED] [REDACTED] and Authorization: [REDACTED]',
    );
    expect(sanitized.aiChatHistory?.[0].content).not.toContain('gsk_');
    expect(sanitized.aiChatHistory?.[0].content).not.toContain('AIza');
    expect(sanitized.aiChatHistory?.[0].content).not.toContain('sk-');
    expect(sanitized.aiChatHistory?.[0].content).not.toContain('Bearer ');
    expect(serialized).not.toContain('gsk_');
    expect(serialized).not.toContain('AIza');
    expect(serialized).not.toContain('sk-deepseek');
    expect(serialized).not.toContain('sk-proj-');
    expect(serialized).not.toContain('Bearer ');
    expect(serialized).toContain('[REDACTED]');

    let uploadedPayload: Record<string, unknown> | null = null;
    const singleMock = vi.fn().mockResolvedValue({
      data: { updated_at: '2026-11-28T17:00:00Z' },
      error: null,
    });
    const selectMock = vi.fn(() => ({ single: singleMock }));
    const upsertMock = vi.fn((payload: Record<string, unknown>) => {
      uploadedPayload = payload;
      return { select: selectMock };
    });
    const mockClient = { from: vi.fn(() => ({ upsert: upsertMock })) } as unknown as SupabaseClient;

    const pushRes = await pushCloudState('uid-sec', dirtyState, mockClient);
    expect(pushRes.ok).toBe(true);
    const uploadedJson = JSON.stringify(uploadedPayload);
    expect(uploadedJson).not.toContain('gsk_');
    expect(uploadedJson).not.toContain('AIza');
    expect(uploadedJson).not.toContain('sk-deepseek');
    expect(uploadedJson).not.toContain('sk-proj-');
    expect(uploadedJson).not.toContain('Bearer ');
  });

  it('hydrates and reconciles v2 FSRS cards, lesson gates, checkpoints, capstone exams, and dailyMood cleanly', () => {
    let local = createInitialAppState();
    local = setDailyMood(local, 'energized', '2026-11-28');
    local = updateLessonStageGate(local, 'lesson-1-alphabet-greetings', {
      videoWatchedPct: 100,
      videoCheckpointsPassed: ['cp-1'],
      workbookStudied: true,
    });
    local = {
      ...local,
      fsrsCards: [
        createFsrsCardRecord({
          id: 'card-1',
          frontEn: 'Liquidity',
          backAr: 'السيولة',
          lessonId: 'lesson-1-alphabet-greetings',
          now: '2026-11-28T10:00:00Z',
        }),
      ],
      updatedAt: '2026-11-28T14:00:00Z',
    };

    let cloud = createInitialAppState();
    cloud = recordCheckpointProgress(cloud, {
      checkpointId: 'checkpoint-1',
      afterLessonOrder: 3,
      passed: true,
      bestScorePct: 88,
      lastScorePct: 88,
      attemptsCount: 1,
    });
    cloud = recordCapstoneExamProgress(cloud, {
      examId: 'capstone-a0',
      levelGroup: 'A0',
      passed: true,
      scorePct: 84,
      bestScorePct: 84,
      sectionScores: {
        listeningPct: 85,
        readingPct: 80,
        oralPct: 86,
        writtenPct: 85,
      },
      attemptsCount: 1,
    });
    cloud = {
      ...cloud,
      fsrsCards: [
        createFsrsCardRecord({
          id: 'card-2',
          frontEn: 'Drawdown',
          backAr: 'التراجع',
          lessonId: 'lesson-2-numbers-polite',
          now: '2026-11-28T09:00:00Z',
        }),
      ],
      updatedAt: '2026-11-28T12:00:00Z',
    };

    const hydrated = hydrateCloudState(cloud)!;
    expect(hydrated.version).toBe(6);
    expect(hydrated.checkpointProgress?.['checkpoint-1']?.passed).toBe(true);
    expect(hydrated.capstoneExams?.['capstone-a0']?.passed).toBe(true);

    const reconciled = reconcileStates(local, hydrated, hydrated.updatedAt);
    expect(reconciled.state.version).toBe(6);
    expect(reconciled.state.dailyMood).toBe('energized');
    expect(reconciled.state.fsrsCards?.map((c) => c.id).sort()).toEqual(['card-1', 'card-2']);
    expect(reconciled.state.lessonGates?.['lesson-1-alphabet-greetings']?.workbookStudied).toBe(true);
    expect(reconciled.state.checkpointProgress?.['checkpoint-1']?.bestScorePct).toBe(88);
    expect(reconciled.state.capstoneExams?.['capstone-a0']?.bestScorePct).toBe(84);
  });
});

describe('Cross-Device Teacher Supervision Sync, PIN Hashing & Portable Tokens', () => {
  it('computes identical SHA-256 PIN hashes across WebCrypto and pure-JS fallback and generates valid room codes', async () => {
    expect(DEFAULT_TEACHER_PIN).toBe('2026');
    const expectedDigest = createHash('sha256')
      .update('hea-teacher-pin-v1:2026')
      .digest('hex');

    const webCryptoHash = await hashTeacherPin(' 2026 ');
    expect(webCryptoHash).toBe(expectedDigest);
    expect(webCryptoHash).toMatch(/^[a-f0-9]{64}$/);

    // Verify pure-JS SHA-256 fallback produces exact NIST-matching digest when subtle is absent
    const originalCrypto = globalThis.crypto;
    vi.stubGlobal('crypto', { getRandomValues: originalCrypto.getRandomValues.bind(originalCrypto) });
    try {
      const fallbackHash = await hashTeacherPin('2026');
      expect(fallbackHash).toBe(expectedDigest);
    } finally {
      vi.stubGlobal('crypto', originalCrypto);
    }

    const code1 = generateAcademyRoomCode();
    const code2 = generateAcademyRoomCode();
    expect(code1).toMatch(/^HOSSAM-[A-Z2-9]{4}$/);
    expect(code2).toMatch(/^HOSSAM-[A-Z2-9]{4}$/);

    const defaultCfg = await ensureDefaultTeacherMonitorConfig(undefined, 'حسام');
    expect(defaultCfg.roomCode).toMatch(/^HOSSAM-[A-Z2-9]{4}$/);
    expect(defaultCfg.teacherPinHash).toBe(expectedDigest);
    expect(defaultCfg.studentNameAr).toBe('حسام');
    expect(defaultCfg.cloudShareEnabled).toBe(true);
  });

  it('handles unconfigured Supabase and mocked RPC teacher room sync, directives, and PIN rotation', async () => {
    let state = createInitialAppState({ userName: 'حسام' });
    state = {
      ...state,
      settings: {
        ...state.settings,
        aiTutor: {
          ...state.settings.aiTutor,
          apiKeys: { groq: 'gsk_super_secret_999' },
        },
      },
      aiChatHistory: [
        {
          id: 'm1',
          role: 'user',
          content: 'Bearer leak_secret_token_abc',
          createdAt: '2026-11-28T10:00:00Z',
        },
      ],
    };
    const cfg = await ensureDefaultTeacherMonitorConfig(undefined, 'حسام');
    state = { ...state, teacherMonitor: cfg };

    expect((await upsertStudentMonitorSnapshot(cfg.roomCode, cfg.teacherPinHash, state, null)).errorAr).toContain('Supabase');
    expect((await fetchTeacherMonitorView(cfg.roomCode, '2026', null)).errorAr).toContain('Supabase');
    const directive = createTeacherDirective({
      teacherName: 'أستاذ عمر',
      messageAr: 'ركّز على الدرس الأول ومقاطع الاستماع القصيرة.',
      priorityLessonId: 'lesson-1-alphabet-greetings',
      focusSkillAr: 'الصوتيات والحروف',
    });
    expect((await submitTeacherDirectiveToCloud(cfg.roomCode, '2026', 'أستاذ عمر', directive, null)).errorAr).toContain('Supabase');
    expect((await rotateTeacherMonitorPin(cfg.roomCode, '2026', '4567', null)).errorAr).toContain('Supabase');

    const rpcMock = vi.fn(async (fnName: string, params: Record<string, unknown>) => {
      if (fnName === 'upsert_student_monitor_snapshot') {
        const serialized = JSON.stringify(params.p_student_state);
        expect(serialized).not.toContain('gsk_super_secret');
        expect(serialized).not.toContain('leak_secret_token');
        return {
          data: {
            ok: true,
            room_code: cfg.roomCode,
            teacher_directives: [directive],
            teacher_name: 'أستاذ عمر',
            updated_at: '2026-11-28T12:00:00Z',
          },
          error: null,
        };
      }
      if (fnName === 'fetch_teacher_monitor_view') {
        if (params.p_teacher_pin_hash !== cfg.teacherPinHash) {
          return { data: { ok: false, code: 'INVALID_PIN', error: 'Invalid' }, error: null };
        }
        return {
          data: {
            ok: true,
            room_code: cfg.roomCode,
            student_state: sanitizeStateForCloud(state),
            teacher_directives: [directive],
            teacher_name: 'أستاذ عمر',
            last_teacher_seen_at: '2026-11-28T12:05:00Z',
            updated_at: '2026-11-28T12:00:00Z',
          },
          error: null,
        };
      }
      if (fnName === 'submit_teacher_directive') {
        return {
          data: {
            ok: true,
            room_code: cfg.roomCode,
            teacher_directives: [params.p_directive],
            teacher_name: params.p_teacher_name,
            last_teacher_seen_at: '2026-11-28T12:10:00Z',
            updated_at: '2026-11-28T12:10:00Z',
          },
          error: null,
        };
      }
      if (fnName === 'rotate_teacher_pin') {
        return {
          data: { ok: true, room_code: cfg.roomCode, updated_at: '2026-11-28T12:15:00Z' },
          error: null,
        };
      }
      return {
        data: null,
        error: { message: 'could not find the function', code: '42883' },
      };
    });

    const mockClient = { rpc: rpcMock } as unknown as SupabaseClient;

    const upRes = await upsertStudentMonitorSnapshot(cfg.roomCode, cfg.teacherPinHash, state, mockClient);
    expect(upRes.ok).toBe(true);
    expect(upRes.teacherDirectives).toHaveLength(1);

    const badPinRes = await fetchTeacherMonitorView(cfg.roomCode, '9999', mockClient);
    expect(badPinRes.ok).toBe(false);
    expect(badPinRes.code).toBe('INVALID_PIN');
    expect(badPinRes.errorAr).toContain('PIN');

    const goodView = await fetchTeacherMonitorView(cfg.roomCode, '2026', mockClient);
    expect(goodView.ok).toBe(true);
    expect(goodView.state?.settings.userName).toBe('حسام');
    expect(goodView.state?.teacherDirectives?.[0].id).toBe(directive.id);
    expect(goodView.teacherName).toBe('أستاذ عمر');

    const submitRes = await submitTeacherDirectiveToCloud(
      cfg.roomCode,
      '2026',
      'أستاذ عمر',
      directive,
      mockClient,
    );
    expect(submitRes.ok).toBe(true);
    expect(submitRes.teacherDirectives).toHaveLength(1);

    const shortPinRes = await rotateTeacherMonitorPin(cfg.roomCode, '2026', '12', mockClient);
    expect(shortPinRes.ok).toBe(false);

    const rotatedRes = await rotateTeacherMonitorPin(cfg.roomCode, '2026', '4848', mockClient);
    expect(rotatedRes.ok).toBe(true);
    expect(rotatedRes.newPinHash).toBe(await hashTeacherPin('4848'));
  });

  it('encodes & decodes UTF-8 shareable monitor tokens safely without secrets and reconciles directives cleanly', async () => {
    let state = createInitialAppState({ userName: 'حسام' });
    state = recordVideoWatchProgress(state, {
      resourceId: 'res-zamerican-letters',
      titleAr: 'تأسيس الحروف العربية والإنجليزية',
      lastPositionSec: 300,
      durationSec: 600,
      deltaWatchedSeconds: 300,
    });
    const cfg = await ensureDefaultTeacherMonitorConfig(
      {
        roomCode: 'HOSSAM-7K9M',
        teacherPinHash: await hashTeacherPin('2026'),
        studentNameAr: 'حسام',
        cloudShareEnabled: true,
      },
      'حسام',
    );
    const dir = createTeacherDirective({
      id: 'dir-sync-1',
      teacherName: 'المعلم المشرف',
      messageAr: 'استمر في التركيز على نطق الحروف المتحركة.',
      priorityLessonId: 'lesson-1-alphabet-greetings',
    });
    state = applyTeacherDirectiveToState({ ...state, teacherMonitor: cfg }, dir);
    state = {
      ...state,
      settings: {
        ...state.settings,
        aiTutor: {
          ...state.settings.aiTutor,
          apiKeys: { gemini: 'AIzaSecretTokenShouldNeverEncode' },
        },
      },
    };

    const token = encodeShareableMonitorToken(state);
    expect(token.startsWith('HEA1.')).toBe(true);
    expect(token).not.toContain('AIzaSecretTokenShouldNeverEncode');

    const decoded = decodeShareableMonitorToken(token);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.state.settings.userName).toBe('حسام');
      expect(decoded.state.settings.aiTutor.apiKeys).toEqual({});
      expect(decoded.state.teacherMonitor?.roomCode).toBe('HOSSAM-7K9M');
      expect(decoded.state.teacherDirectives?.[0].id).toBe('dir-sync-1');
      expect(decoded.state.studyTelemetry?.videoWatchLogs?.['res-zamerican-letters']?.watchPct).toBe(50);
    }

    expect(decodeShareableMonitorToken('').ok).toBe(false);
    expect(decodeShareableMonitorToken('HEA1.!!!bad_base64').ok).toBe(false);

    // Reconcile merges student acknowledgement with remote directive cleanly
    const ackedLocal = acknowledgeTeacherDirective(state, 'dir-sync-1', 'acknowledged');
    const dir2 = createTeacherDirective({
      id: 'dir-sync-2',
      teacherName: 'المعلم المشرف',
      messageAr: 'أضف ١٠ دقائق مراجعة FSRS اليوم.',
    });
    const remoteWithNewDir = {
      ...state,
      teacherDirectives: [dir2, dir],
      updatedAt: '2026-11-28T19:00:00Z',
    };
    const reconciled = reconcileStates(ackedLocal, remoteWithNewDir, remoteWithNewDir.updatedAt);
    expect(reconciled.state.teacherDirectives?.map((d) => d.id)).toEqual(
      expect.arrayContaining(['dir-sync-1', 'dir-sync-2']),
    );
    expect(
      reconciled.state.teacherDirectives?.find((d) => d.id === 'dir-sync-1')?.status,
    ).toBe('acknowledged');
  });

  it('preserves and merges studentPresence (newest lastSeenAt), teacherChatMessages (dedup + cap 100), and teacherResources', async () => {
    let local = createInitialAppState({ userName: 'حسام' });
    local = updateStudentPresenceState(local, {
      isOnline: true,
      lastSeenAt: '2026-11-28T15:00:00Z',
      currentTabAr: 'الاختبارات',
      sessionMinutesToday: 22,
    });
    local = addTeacherChatMessage(local, {
      senderRole: 'student',
      senderName: 'حسام',
      text: 'رسالة من حسام محلياً',
    });

    const localChat105 = Array.from({ length: 105 }, (_, i) => ({
      id: `chat-bulk-${i + 1}`,
      senderRole: i % 2 === 0 ? ('teacher' as const) : ('student' as const),
      senderName: i % 2 === 0 ? 'المعلم' : 'حسام',
      text: `رسالة مجمعة ${i + 1}`,
      createdAt: new Date(Date.UTC(2026, 10, 28, 12, 0, i)).toISOString(),
    }));

    const localWithResource = {
      ...local,
      teacherChatMessages: [...localChat105, ...(local.teacherChatMessages ?? [])],
      teacherResources: [
        {
          id: 'tres-local-1',
          titleAr: 'ورقة عمل محلية',
          kind: 'pdf_file' as const,
          addedByTeacherName: 'أستاذ كريم',
          aiPlacedDayNumber: 1,
          aiTargetLessonId: 'lesson-1-alphabet-greetings',
          aiTargetCefr: 'A0' as const,
          aiPlacementReasonAr: 'مناسب للتأسيس الأولي.',
          createdAt: '2026-11-28T13:00:00Z',
        },
      ],
      updatedAt: '2026-11-28T14:00:00Z',
    };

    const cloudRaw = {
      ...sanitizeStateForCloud(local),
      studentPresence: {
        isOnline: false,
        lastSeenAt: '2026-11-28T14:10:00Z',
        currentTabAr: 'اليوم الدراسي',
        sessionMinutesToday: 10,
      },
      teacherChatMessages: [
        localChat105[104], // Duplicate ID should be deduped
        {
          id: 'chat-cloud-newest',
          senderRole: 'teacher' as const,
          senderName: 'أستاذ كريم',
          text: 'ممتاز يا حسام، واصل!',
          createdAt: new Date(
            Math.max(Date.now() + 60_000, Date.UTC(2026, 10, 28, 16, 0, 0)),
          ).toISOString(),
        },
      ],
      teacherResources: [
        {
          id: 'tres-local-1',
          titleAr: 'ورقة عمل محلية',
          kind: 'pdf_file' as const,
          addedByTeacherName: 'أستاذ كريم',
          aiPlacedDayNumber: 1,
          aiTargetLessonId: 'lesson-1-alphabet-greetings',
          aiTargetCefr: 'A0' as const,
          aiPlacementReasonAr: 'مناسب للتأسيس الأولي.',
          createdAt: '2026-11-28T13:00:00Z',
        },
        {
          id: 'tres-cloud-2',
          titleAr: 'فيديو استماع من المعلم',
          kind: 'youtube' as const,
          url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          addedByTeacherName: 'أستاذ كريم',
          aiPlacedDayNumber: 8,
          aiTargetLessonId: 'lesson-7-listening-family-city',
          aiTargetCefr: 'A1' as const,
          aiPlacementReasonAr: 'يدعم مهارة الاستماع في اليوم الثامن.',
          createdAt: '2026-11-28T15:30:00Z',
        },
      ],
      updatedAt: '2026-11-28T16:00:00Z',
    };

    const hydratedCloud = hydrateCloudState(cloudRaw)!;
    expect(hydratedCloud.studentPresence?.lastSeenAt).toBe('2026-11-28T14:10:00Z');
    expect(hydratedCloud.teacherChatMessages).toHaveLength(2);
    expect(hydratedCloud.teacherResources).toHaveLength(2);

    const reconciled = reconcileStates(
      localWithResource,
      hydratedCloud,
      hydratedCloud.updatedAt,
    );

    // Presence keeps newest lastSeenAt (local 15:00 > cloud 14:10 even though cloud updatedAt is 16:00)
    expect(reconciled.state.studentPresence?.lastSeenAt).toBe('2026-11-28T15:00:00Z');
    expect(reconciled.state.studentPresence?.isOnline).toBe(true);
    expect(reconciled.state.studentPresence?.currentTabAr).toBe('الاختبارات');

    // Chat messages are deduped, sorted chronologically, and capped at newest 100
    const chats = reconciled.state.teacherChatMessages ?? [];
    expect(chats).toHaveLength(100);
    expect(chats[chats.length - 1].id).toBe('chat-cloud-newest');
    expect(chats.filter((m) => m.id === 'chat-bulk-105')).toHaveLength(1);

    // Teacher resources are deduped by id
    expect(reconciled.state.teacherResources?.map((r) => r.id).sort()).toEqual([
      'tres-cloud-2',
      'tres-local-1',
    ]);

    // Share token roundtrip preserves presence, chat, and teacher resources
    const token = encodeShareableMonitorToken(reconciled.state);
    const decoded = decodeShareableMonitorToken(token);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.state.studentPresence?.currentTabAr).toBe('الاختبارات');
      expect(decoded.state.teacherChatMessages).toHaveLength(100);
      expect(decoded.state.teacherResources).toHaveLength(2);
    }

    // Extended RPC fetchTeacherMonitorView merges presence, chat, and resources cleanly
    const cfg = await ensureDefaultTeacherMonitorConfig(undefined, 'حسام');
    const rpcMock = vi.fn(async () => ({
      data: {
        ok: true,
        room_code: cfg.roomCode,
        student_state: sanitizeStateForCloud(local),
        teacher_directives: [],
        student_presence: {
          isOnline: true,
          lastSeenAt: '2026-11-28T17:00:00Z',
          currentTabAr: 'محادثة المعلم',
        },
        teacher_chat_messages: [
          {
            id: 'chat-rpc-1',
            senderRole: 'teacher',
            senderName: 'أستاذ كريم',
            text: 'أرسلت لك ملف مراجعة جديد.',
            createdAt: '2026-11-28T17:00:00Z',
          },
        ],
        teacher_resources: hydratedCloud.teacherResources,
        updated_at: '2026-11-28T17:00:00Z',
      },
      error: null,
    }));
    const mockClient = { rpc: rpcMock } as unknown as SupabaseClient;
    const view = await fetchTeacherMonitorView(cfg.roomCode, '2026', mockClient);
    expect(view.ok).toBe(true);
    expect(view.supportsTeacherV3Rpcs).toBe(true);
    expect(view.state?.studentPresence?.lastSeenAt).toBe('2026-11-28T17:00:00Z');
    expect(view.state?.teacherChatMessages?.some((m) => m.id === 'chat-rpc-1')).toBe(true);
    expect(view.state?.teacherResources).toHaveLength(2);
  });

  it('avoids 404 v3 RPC calls on v2 Supabase deployments by falling back cleanly to upsertStudentMonitorSnapshot', async () => {
    const v2State = createInitialAppState({ userName: 'حسام' });
    const roomCode = 'HOSSAM-V2OK';
    const pinHash = await hashTeacherPin('2026');
    const rpcMock = vi.fn(async (fnName: string) => {
      if (fnName === 'fetch_teacher_monitor_view') {
        return {
          data: {
            ok: true,
            room_code: roomCode,
            student_state: sanitizeStateForCloud(v2State),
            teacher_directives: [],
            updated_at: '2026-11-28T17:00:00Z',
          },
          error: null,
        };
      }
      if (fnName === 'upsert_student_monitor_snapshot') {
        return {
          data: {
            ok: true,
            room_code: roomCode,
            teacher_directives: [],
            updated_at: '2026-11-28T17:05:00Z',
          },
          error: null,
        };
      }
      throw new Error(`Unexpected RPC call ${fnName} that would cause HTTP 404!`);
    });
    const mockClient = { rpc: rpcMock } as unknown as SupabaseClient;

    const view = await fetchTeacherMonitorView(roomCode, '2026', mockClient);
    expect(view.ok).toBe(true);
    expect(view.supportsTeacherV3Rpcs).toBe(false);

    const chatRes = await submitTeacherChatMessageToCloud(
      roomCode,
      pinHash,
      {
        id: 'chat-v2-1',
        senderRole: 'teacher',
        senderName: 'أستاذ كريم',
        text: 'رسالة بدون أخطاء 404',
        createdAt: '2026-11-28T17:05:00Z',
      },
      v2State,
      mockClient,
    );
    expect(chatRes.ok).toBe(true);
    expect(chatRes.usedSnapshotFallback).toBe(true);

    const resResult = await submitTeacherResourceToCloud(
      roomCode,
      pinHash,
      {
        id: 'tres-v2-1',
        titleAr: 'ملف مراجعة',
        kind: 'pdf_file',
        addedByTeacherName: 'أستاذ كريم',
        aiPlacedDayNumber: 1,
        aiTargetLessonId: 'lesson-1-alphabet-greetings',
        aiTargetCefr: 'A0',
        aiPlacementReasonAr: 'مناسب لليوم الأول.',
        createdAt: '2026-11-28T17:05:00Z',
      },
      v2State,
      mockClient,
    );
    expect(resResult.ok).toBe(true);
    expect(resResult.usedSnapshotFallback).toBe(true);
    expect(rpcMock).not.toHaveBeenCalledWith('submit_teacher_chat_message', expect.anything());
    expect(rpcMock).not.toHaveBeenCalledWith('submit_teacher_resource', expect.anything());
  });
});
