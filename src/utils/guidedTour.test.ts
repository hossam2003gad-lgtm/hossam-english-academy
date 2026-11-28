import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Config, Driver } from 'driver.js';

const driverMockState = vi.hoisted(() => {
  const instances: Array<{
    config: Config;
    driveCalls: number[];
    destroyCalls: number;
    simulateHighlight: () => void;
    simulateDestroy: (reason: 'done' | 'close' | 'escape' | 'overlay' | 'api') => void;
  }> = [];

  const driverSpy = vi.fn((config: Config): Driver => {
    const record = {
      config,
      driveCalls: [] as number[],
      destroyCalls: 0,
      simulateHighlight: () => {
        const steps = config.steps ?? [];
        const firstStep = steps[0] ?? {};
        config.onHighlightStarted?.(undefined, firstStep, {
          config,
          state: { activeIndex: 0 },
          driver: mockDriver,
          index: 0,
        });
        config.onHighlighted?.(undefined, firstStep, {
          config,
          state: { activeIndex: 0 },
          driver: mockDriver,
          index: 0,
        });
      },
      simulateDestroy: (reason: 'done' | 'close' | 'escape' | 'overlay' | 'api') => {
        const steps = config.steps ?? [];
        const firstStep = steps[0] ?? {};
        config.onDestroyed?.(undefined, firstStep, {
          config,
          state: { activeIndex: 0 },
          driver: mockDriver,
          index: 0,
          reason,
        });
      },
    };

    const mockDriver: Driver = {
      isActive: () => true,
      refresh: vi.fn(),
      drive: vi.fn((stepIndex = 0) => {
        record.driveCalls.push(stepIndex);
      }),
      setConfig: vi.fn(),
      setSteps: vi.fn(),
      getConfig: () => config,
      getState: () => ({}),
      getActiveIndex: () => 0,
      isFirstStep: () => true,
      isLastStep: () => (config.steps?.length ?? 0) <= 1,
      getActiveStep: () => config.steps?.[0],
      getActiveElement: () => undefined,
      getPreviousElement: () => undefined,
      getPreviousStep: () => undefined,
      getNextStep: () => config.steps?.[1],
      moveNext: vi.fn(),
      movePrevious: vi.fn(),
      moveTo: vi.fn(),
      hasNextStep: () => (config.steps?.length ?? 0) > 1,
      hasPreviousStep: () => false,
      highlight: vi.fn(),
      updatePopover: vi.fn(),
      advance: vi.fn(),
      nudge: vi.fn(),
      destroy: vi.fn(() => {
        record.destroyCalls += 1;
        record.simulateDestroy('api');
      }),
    };

    instances.push(record);
    return mockDriver;
  });

  return { driverSpy, instances };
});

vi.mock('driver.js', () => ({
  driver: driverMockState.driverSpy,
}));

vi.mock('driver.js/dist/driver.css', () => ({}));

import {
  GUIDED_TOUR_STORAGE_KEY,
  dismissActiveGuidedTour,
  getGuidedTourSteps,
  hasSeenGuidedTour,
  isGuidedTourActive,
  markGuidedTourSeen,
  resetAllGuidedTours,
  startAiObserverGuidedTour,
  startAppOnboardingTour,
  startBooksGuidedTour,
  startChallengesGuidedTour,
  startLessonStepTour,
  startMediaStudioGuidedTour,
  startProfileGuidedTour,
  startQuizGuidedTour,
  startSetupPlacementGuidedTour,
  startTypingGuidedTour,
  startWorkEnglishGuidedTour,
  type GuidedTourScope,
} from '@/utils/guidedTour';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function stubWindowStorage(storage: Storage | undefined) {
  vi.stubGlobal('window', storage ? { localStorage: storage } : {});
  vi.stubGlobal('localStorage', storage);
}

describe('guidedTour', () => {
  beforeEach(() => {
    driverMockState.driverSpy.mockClear();
    driverMockState.instances.length = 0;
  });

  afterEach(() => {
    resetAllGuidedTours();
    vi.unstubAllGlobals();
  });

  describe('localStorage persistence & SSR/error safety', () => {
    it('safely returns false and no-ops when window/localStorage are unavailable (Node/SSR)', () => {
      vi.stubGlobal('window', undefined);
      vi.stubGlobal('localStorage', undefined);

      expect(hasSeenGuidedTour('app_onboarding')).toBe(false);
      expect(() => markGuidedTourSeen('app_onboarding')).not.toThrow();
      expect(() => resetAllGuidedTours()).not.toThrow();
      expect(hasSeenGuidedTour('app_onboarding')).toBe(false);
    });

    it('persists seen state per scope under english-interview-coach:guided-tours:v2 and resets cleanly', () => {
      const storage = createMemoryStorage();
      stubWindowStorage(storage);

      const scopes: GuidedTourScope[] = [
        'app_onboarding',
        'lesson_workspace',
        'quiz_engine',
        'typing_lab',
        'media_studio',
      ];
      for (const scope of scopes) {
        expect(hasSeenGuidedTour(scope)).toBe(false);
      }

      markGuidedTourSeen('app_onboarding');
      expect(hasSeenGuidedTour('app_onboarding')).toBe(true);
      expect(hasSeenGuidedTour('lesson_workspace')).toBe(false);
      expect(storage.getItem(GUIDED_TOUR_STORAGE_KEY)).toBe(
        JSON.stringify({ app_onboarding: true }),
      );

      markGuidedTourSeen('quiz_engine');
      expect(hasSeenGuidedTour('app_onboarding')).toBe(true);
      expect(hasSeenGuidedTour('quiz_engine')).toBe(true);

      resetAllGuidedTours();
      expect(storage.getItem(GUIDED_TOUR_STORAGE_KEY)).toBeNull();
      for (const scope of scopes) {
        expect(hasSeenGuidedTour(scope)).toBe(false);
      }
    });

    it('handles corrupted storage JSON and throwing Storage methods gracefully', () => {
      const storage = createMemoryStorage();
      storage.setItem(GUIDED_TOUR_STORAGE_KEY, '{broken-json');
      stubWindowStorage(storage);

      expect(hasSeenGuidedTour('typing_lab')).toBe(false);
      markGuidedTourSeen('typing_lab');
      expect(hasSeenGuidedTour('typing_lab')).toBe(true);

      const throwingStorage: Storage = {
        length: 0,
        clear: () => {
          throw new Error('denied');
        },
        getItem: () => {
          throw new Error('SecurityError');
        },
        key: () => null,
        removeItem: () => {
          throw new Error('SecurityError');
        },
        setItem: () => {
          throw new Error('QuotaExceededError');
        },
      };
      stubWindowStorage(throwingStorage);

      expect(hasSeenGuidedTour('media_studio')).toBe(false);
      expect(() => markGuidedTourSeen('media_studio')).not.toThrow();
      expect(() => resetAllGuidedTours()).not.toThrow();
    });
  });

  describe('getGuidedTourSteps builders across all v2 scopes', () => {
    it('builds all 6 v2 app_onboarding steps aligned with simplified 3-tab navigation and Arabic copy', () => {
      const steps = getGuidedTourSteps('app_onboarding');
      expect(steps.map((s) => s.element)).toEqual([
        '[data-tour="header-status-pills"]',
        '[data-tour="header-nav-tabs"]',
        '[data-tour="today-hero-card"]',
        '[data-tour="today-teacher-roadmap"]',
        '[data-tour="today-ai-brain"]',
        '[data-tour="header-tour-launcher"]',
      ]);

      const navStep = steps[1];
      expect(navStep.popover?.description).toContain('حصتي الآن');
      expect(navStep.popover?.description).toContain('الكيبورد السريع');
      expect(navStep.popover?.description).toContain('تقدمي والامتحانات الشاملة');

      for (const step of steps) {
        expect(step.popover?.title).toBeTruthy();
        expect(step.popover?.description).toBeTruthy();
      }
    });

    it('builds lesson_workspace steps cleanly for v2 stages 1..4 with stepper first and footer last', () => {
      const step1 = getGuidedTourSteps('lesson_workspace', 1, 3);
      expect(step1.map((s) => s.element)).toEqual([
        '[data-tour="lesson-stepper-tabs"]',
        '[data-tour="lesson-step1-video"]',
        '[data-tour="lesson-step1-edpuzzle"]',
        '[data-tour="lesson-step-footer"]',
      ]);
      expect(step1[0].popover?.title).toContain('3');

      const step2 = getGuidedTourSteps('lesson_workspace', 2);
      expect(step2.map((s) => s.element)).toEqual([
        '[data-tour="lesson-stepper-tabs"]',
        '[data-tour="lesson-step2-workbook"]',
        '[data-tour="lesson-step2-fsrs"]',
        '[data-tour="lesson-step2-drills"]',
        '[data-tour="lesson-step-footer"]',
      ]);

      const step3 = getGuidedTourSteps('lesson_workspace', 3);
      expect(step3.map((s) => s.element)).toEqual([
        '[data-tour="lesson-stepper-tabs"]',
        '[data-tour="lesson-step3-livevoice"]',
        '[data-tour="lesson-step3-socratic"]',
        '[data-tour="lesson-step-footer"]',
      ]);

      const step4 = getGuidedTourSteps('lesson_workspace', 4);
      expect(step4.map((s) => s.element)).toEqual([
        '[data-tour="lesson-stepper-tabs"]',
        '[data-tour="lesson-step4-quiz"]',
        '[data-tour="lesson-step-footer"]',
      ]);
    });

    it('builds quiz_engine, typing_lab (with typing-workspace-root), and media_studio steps with exact selectors', () => {
      expect(getGuidedTourSteps('quiz_engine').map((s) => s.element)).toEqual([
        '[data-tour="quiz-selector-strip"]',
        '[data-tour="quiz-step-pills"]',
        '[data-tour="quiz-question-card"]',
        '[data-tour="quiz-footer-nav"]',
      ]);

      expect(getGuidedTourSteps('typing_lab').map((s) => s.element)).toEqual([
        '[data-tour="typing-workspace-root"]',
        '[data-tour="typing-hands-visual"]',
        '[data-tour="typing-arena"]',
        '[data-tour="typing-keyboard"]',
      ]);

      expect(getGuidedTourSteps('media_studio').map((s) => s.element)).toEqual([
        '[data-tour="studio-library-tabs"]',
        '[data-tour="studio-video-player"]',
        '[data-tour="studio-comprehension"]',
      ]);
    });

    it('builds all new section scopes with 3-5 Arabic steps and zero colored Unicode emojis', () => {
      const newScopes: GuidedTourScope[] = [
        'challenges_tab',
        'books_tab',
        'work_english',
        'setup_placement',
        'ai_observer',
        'profile_hub',
      ];
      const emojiRe = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

      for (const scope of newScopes) {
        const steps = getGuidedTourSteps(scope);
        expect(steps.length).toBeGreaterThanOrEqual(3);
        expect(steps.length).toBeLessThanOrEqual(5);
        for (const step of steps) {
          expect(typeof step.element).toBe('string');
          expect(step.popover?.title).toBeTruthy();
          expect(step.popover?.description).toBeTruthy();
          expect(emojiRe.test(`${step.popover?.title} ${step.popover?.description}`)).toBe(false);
        }
      }

      expect(getGuidedTourSteps('challenges_tab').map((s) => s.element)).toEqual([
        '[data-tour="studio-library-tabs"]',
        '[data-tour="studio-challenges"]',
        '[data-tour="challenges-card"]',
        '[data-tour="challenges-platforms"]',
      ]);
      expect(getGuidedTourSteps('books_tab').map((s) => s.element)).toEqual([
        '[data-tour="studio-library-tabs"]',
        '[data-tour="studio-books"]',
        '[data-tour="studio-books-grid"]',
      ]);
      expect(getGuidedTourSteps('ai_observer').map((s) => s.element)).toEqual([
        '[data-tour="today-ai-observer"]',
        '[data-tour="today-ai-observer-highlights"]',
        '[data-tour="today-ai-observer-evolve"]',
        '[data-tour="today-ai-brain"]',
      ]);
      expect(getGuidedTourSteps('setup_placement').map((s) => s.element)).toEqual([
        '[data-tour="placement-test-header"]',
        '[data-tour="placement-test-question"]',
        '[data-tour="placement-test-nav"]',
      ]);
    });
  });

  describe('DOM filtering, lifecycle, and no-DOM fallback', () => {
    it('returns cleanly without marking seen when document is undefined, and invokes onComplete', () => {
      const storage = createMemoryStorage();
      stubWindowStorage(storage);
      vi.stubGlobal('document', undefined);

      const callbacks = Array.from({ length: 5 }, () => vi.fn());
      startAppOnboardingTour({ onComplete: callbacks[0] });
      startLessonStepTour(1, { onComplete: callbacks[1] });
      startQuizGuidedTour({ onComplete: callbacks[2] });
      startTypingGuidedTour({ onComplete: callbacks[3] });
      startMediaStudioGuidedTour({ onComplete: callbacks[4] });

      expect(driverMockState.driverSpy).not.toHaveBeenCalled();
      for (const cb of callbacks) {
        expect(cb).toHaveBeenCalledTimes(1);
      }
      expect(hasSeenGuidedTour('app_onboarding')).toBe(false);
      expect(hasSeenGuidedTour('lesson_workspace')).toBe(false);
      expect(hasSeenGuidedTour('quiz_engine')).toBe(false);
      expect(hasSeenGuidedTour('typing_lab')).toBe(false);
      expect(hasSeenGuidedTour('media_studio')).toBe(false);
    });

    it('skips launch and does NOT mark seen when 0 selectors match in DOM', () => {
      const storage = createMemoryStorage();
      stubWindowStorage(storage);
      vi.stubGlobal('document', {
        querySelector: vi.fn(() => null),
      });

      const onComplete = vi.fn();
      startAppOnboardingTour({ onComplete });

      expect(driverMockState.driverSpy).not.toHaveBeenCalled();
      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(hasSeenGuidedTour('app_onboarding')).toBe(false);
    });

    it('filters mounted steps, applies RTL driver config, destroys prior driver, and marks seen on highlight/finish', () => {
      const storage = createMemoryStorage();
      stubWindowStorage(storage);

      const mounted = new Set([
        '[data-tour="header-status-pills"]',
        '[data-tour="today-hero-card"]',
        '[data-tour="quiz-question-card"]',
      ]);
      vi.stubGlobal('document', {
        querySelector: vi.fn((selector: string) => (mounted.has(selector) ? {} : null)),
      });

      const onFirstComplete = vi.fn();
      startAppOnboardingTour({ onComplete: onFirstComplete });

      expect(driverMockState.driverSpy).toHaveBeenCalledTimes(1);
      const firstRun = driverMockState.instances[0];
      expect(firstRun.driveCalls).toEqual([0]);
      expect(firstRun.config).toMatchObject({
        showProgress: true,
        animate: true,
        smoothScroll: true,
        overlayOpacity: 0.62,
        stagePadding: 8,
        stageRadius: 14,
        popoverClass: 'hossam-driver-popover',
        nextBtnText: 'التالي ←',
        prevBtnText: '→ السابق',
        doneBtnText: 'تم فهمت',
        progressText: '{{current}} من {{total}}',
      });
      expect(firstRun.config.steps?.map((s) => s.element)).toEqual([
        '[data-tour="header-status-pills"]',
        '[data-tour="today-hero-card"]',
      ]);

      expect(hasSeenGuidedTour('app_onboarding')).toBe(false);
      firstRun.simulateHighlight();
      expect(hasSeenGuidedTour('app_onboarding')).toBe(true);

      const onQuizComplete = vi.fn();
      startQuizGuidedTour({ onComplete: onQuizComplete });

      expect(firstRun.destroyCalls).toBe(1);
      expect(onFirstComplete).toHaveBeenCalledTimes(1);
      expect(driverMockState.driverSpy).toHaveBeenCalledTimes(2);

      const secondRun = driverMockState.instances[1];
      expect(secondRun.config.steps?.map((s) => s.element)).toEqual([
        '[data-tour="quiz-question-card"]',
      ]);
      expect(hasSeenGuidedTour('quiz_engine')).toBe(false);

      secondRun.simulateDestroy('done');
      expect(hasSeenGuidedTour('quiz_engine')).toBe(true);
      expect(onQuizComplete).toHaveBeenCalledTimes(1);
    });

    it('marks tour seen when user dismisses via close or overlay click and fires onComplete once', () => {
      const storage = createMemoryStorage();
      stubWindowStorage(storage);
      vi.stubGlobal('document', {
        querySelector: vi.fn((selector: string) =>
          selector === '[data-tour="typing-workspace-root"]' ||
          selector === '[data-tour="typing-arena"]'
            ? {}
            : null,
        ),
      });

      const onComplete = vi.fn();
      startTypingGuidedTour({ onComplete });
      const run = driverMockState.instances[0];
      expect(run.config.steps?.map((s) => s.element)).toEqual([
        '[data-tour="typing-workspace-root"]',
        '[data-tour="typing-arena"]',
      ]);
      run.simulateDestroy('overlay');

      expect(hasSeenGuidedTour('typing_lab')).toBe(true);
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    it('tracks active driver state and launches new scoped tours cleanly', () => {
      const storage = createMemoryStorage();
      stubWindowStorage(storage);
      const mounted = new Set([
        '[data-tour="studio-library-tabs"]',
        '[data-tour="studio-challenges"]',
        '[data-tour="studio-books"]',
        '[data-tour="work-hero"]',
        '[data-tour="placement-test-header"]',
        '[data-tour="today-ai-observer"]',
        '[data-tour="profile-summary-metrics"]',
      ]);
      vi.stubGlobal('document', {
        querySelector: vi.fn((selector: string) => (mounted.has(selector) ? {} : null)),
      });

      expect(isGuidedTourActive()).toBe(false);

      startChallengesGuidedTour();
      expect(isGuidedTourActive()).toBe(true);
      driverMockState.instances[0].simulateDestroy('done');
      expect(isGuidedTourActive()).toBe(false);
      expect(hasSeenGuidedTour('challenges_tab')).toBe(true);

      startBooksGuidedTour();
      expect(isGuidedTourActive()).toBe(true);
      dismissActiveGuidedTour();
      expect(isGuidedTourActive()).toBe(false);

      startWorkEnglishGuidedTour();
      driverMockState.instances[2].simulateDestroy('done');
      expect(hasSeenGuidedTour('work_english')).toBe(true);

      startSetupPlacementGuidedTour();
      driverMockState.instances[3].simulateDestroy('done');
      expect(hasSeenGuidedTour('setup_placement')).toBe(true);

      startAiObserverGuidedTour();
      driverMockState.instances[4].simulateDestroy('done');
      expect(hasSeenGuidedTour('ai_observer')).toBe(true);

      startProfileGuidedTour();
      driverMockState.instances[5].simulateDestroy('done');
      expect(hasSeenGuidedTour('profile_hub')).toBe(true);
    });
  });
});
