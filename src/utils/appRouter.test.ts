import { describe, expect, it } from 'vitest';
import {
  buildPathFromAppRoute,
  buildRouteSignature,
  getDocumentTitleForRoute,
  getSafeBaseRouteForHost,
  isManagedHistoryState,
  isNonRootOrSubdomainRoute,
  parseAppRouteFromLocation,
  resolveSubdomainInitialRoute,
  splitPathAndSearch,
  type AppRouteState,
} from '@/utils/appRouter';

describe('appRouter', () => {
  describe('resolveSubdomainInitialRoute', () => {
    it('resolves typing.* and typing-* hosts to typing tab', () => {
      expect(resolveSubdomainInitialRoute('typing.hossam.com')).toEqual({
        tab: 'typing',
        matchedSubdomain: 'typing',
      });
      expect(resolveSubdomainInitialRoute('typing-hossam-academy.vercel.app')).toEqual({
        tab: 'typing',
        matchedSubdomain: 'typing',
      });
      expect(resolveSubdomainInitialRoute('typing.localhost:5173')).toEqual({
        tab: 'typing',
        matchedSubdomain: 'typing',
      });
    });

    it('resolves progress.*, exams.*, and settings.* hosts to profile subviews', () => {
      expect(resolveSubdomainInitialRoute('progress.hossam.com')).toEqual({
        tab: 'profile',
        profileSubView: 'achievements',
        matchedSubdomain: 'progress',
      });
      expect(resolveSubdomainInitialRoute('exams-hossam.vercel.app')).toEqual({
        tab: 'profile',
        profileSubView: 'achievements',
        matchedSubdomain: 'exams',
      });
      expect(resolveSubdomainInitialRoute('settings.hossam.com')).toEqual({
        tab: 'profile',
        profileSubView: 'settings',
        matchedSubdomain: 'settings',
      });
    });

    it('resolves ai.*, coach.*, voice.*, and lessons.* hosts accurately', () => {
      expect(resolveSubdomainInitialRoute('ai.hossam.com')).toEqual({
        tab: 'ai',
        matchedSubdomain: 'ai',
      });
      expect(resolveSubdomainInitialRoute('coach-hossam.vercel.app')).toEqual({
        tab: 'ai',
        matchedSubdomain: 'coach',
      });
      expect(resolveSubdomainInitialRoute('voice.hossam.com')).toEqual({
        tab: 'today',
        openVoice: true,
        matchedSubdomain: 'voice',
      });
      expect(resolveSubdomainInitialRoute('lessons.hossam.com')).toEqual({
        tab: 'today',
        matchedSubdomain: 'lessons',
      });
    });

    it('resolves standard root, www, localhost, and IP hosts to today', () => {
      expect(resolveSubdomainInitialRoute('hossam-english-academy.vercel.app')).toEqual({
        tab: 'today',
      });
      expect(resolveSubdomainInitialRoute('www.hossam-english-academy.vercel.app')).toEqual({
        tab: 'today',
      });
      expect(resolveSubdomainInitialRoute('localhost')).toEqual({ tab: 'today' });
      expect(resolveSubdomainInitialRoute('127.0.0.1:4173')).toEqual({ tab: 'today' });
      expect(resolveSubdomainInitialRoute('')).toEqual({ tab: 'today' });
    });
  });

  describe('parseAppRouteFromLocation', () => {
    it('parses all top-level path routes cleanly', () => {
      expect(parseAppRouteFromLocation('/', '', 'localhost')).toEqual({ tab: 'today' });
      expect(parseAppRouteFromLocation('/typing')).toEqual({ tab: 'typing' });
      expect(parseAppRouteFromLocation('/progress')).toEqual({
        tab: 'profile',
        profileSubView: 'achievements',
      });
      expect(parseAppRouteFromLocation('/settings')).toEqual({
        tab: 'profile',
        profileSubView: 'settings',
      });
      expect(parseAppRouteFromLocation('/settings', '?section=cloud')).toEqual({
        tab: 'profile',
        profileSubView: 'settings',
        setupSection: 'cloud',
      });
      expect(parseAppRouteFromLocation('/lessons')).toEqual({ tab: 'lessons' });
      expect(parseAppRouteFromLocation('/studio', '?resource=res-abc')).toEqual({
        tab: 'studio',
        studioResourceId: 'res-abc',
      });
      expect(parseAppRouteFromLocation('/quiz', '?quiz=quiz-1')).toEqual({
        tab: 'quiz',
        quizId: 'quiz-1',
      });
      expect(parseAppRouteFromLocation('/quiz', '?mode=capstone&id=cap-a1')).toEqual({
        tab: 'quiz',
        quizMode: 'capstone',
        quizId: 'cap-a1',
      });
      expect(parseAppRouteFromLocation('/phonetics')).toEqual({ tab: 'phonetics' });
      expect(parseAppRouteFromLocation('/work')).toEqual({ tab: 'work' });
      expect(parseAppRouteFromLocation('/ai')).toEqual({ tab: 'ai' });
      expect(parseAppRouteFromLocation('/timeline')).toEqual({ tab: 'timeline' });
    });

    it('parses /typing/:lessonId and /lesson/:lessonId with optional ?step=1..4', () => {
      expect(parseAppRouteFromLocation('/typing/typing-3-sl-ring')).toEqual({
        tab: 'typing',
        typingLessonId: 'typing-3-sl-ring',
      });
      expect(parseAppRouteFromLocation('/typing/3')).toEqual({
        tab: 'typing',
        typingLessonId: 'typing-3-sl-ring',
      });
      expect(parseAppRouteFromLocation('/typing/99')).toEqual({
        tab: 'typing',
      });
      expect(parseAppRouteFromLocation('/typing/typing-1-home-row')).toEqual({
        tab: 'typing',
        typingLessonId: 'typing-6-home-row-words',
      });
      expect(
        parseAppRouteFromLocation('/lesson/lesson-1-alphabet-greetings', '?step=2'),
      ).toEqual({
        tab: 'today',
        lessonId: 'lesson-1-alphabet-greetings',
        lessonStep: 2,
      });
      expect(parseAppRouteFromLocation('/lesson/3', '?step=4')).toEqual({
        tab: 'today',
        lessonId: 'lesson-3-pronouns-to-be',
        lessonStep: 4,
      });
    });

    it('handles ?voice=1 across paths and voice.* subdomain overrides', () => {
      expect(parseAppRouteFromLocation('/', '?voice=1')).toEqual({
        tab: 'today',
        openVoice: true,
      });
      expect(parseAppRouteFromLocation('/typing', '?voice=1')).toEqual({
        tab: 'typing',
        openVoice: true,
      });
      expect(parseAppRouteFromLocation('/', '', 'voice.hossam.com')).toEqual({
        tab: 'today',
        openVoice: true,
      });
      expect(parseAppRouteFromLocation('/', '?voice=0', 'voice.hossam.com')).toEqual({
        tab: 'today',
        openVoice: false,
      });
    });

    it('lets explicit pathname override subdomain default on non-root paths', () => {
      expect(parseAppRouteFromLocation('/progress', '', 'typing.hossam.com')).toEqual({
        tab: 'profile',
        profileSubView: 'achievements',
      });
      expect(parseAppRouteFromLocation('/today', '', 'typing.hossam.com')).toEqual({
        tab: 'today',
      });
    });

    it('falls back safely on invalid paths, malformed encoding, and invalid params', () => {
      expect(parseAppRouteFromLocation('/unknown/deep/path', '', 'localhost')).toEqual({
        tab: 'today',
      });
      expect(parseAppRouteFromLocation('/%E0%A4%A', '', 'typing.hossam.com')).toEqual({
        tab: 'typing',
      });
      expect(
        parseAppRouteFromLocation('/lesson/nonexistent-lesson-id', '?step=99'),
      ).toEqual({
        tab: 'today',
      });
      expect(
        parseAppRouteFromLocation('/lesson/lesson-1-alphabet-greetings', '?step=99'),
      ).toEqual({
        tab: 'today',
        lessonId: 'lesson-1-alphabet-greetings',
      });
      expect(parseAppRouteFromLocation('/typing/nonexistent-typing-lesson')).toEqual({
        tab: 'typing',
      });
      expect(parseAppRouteFromLocation('/settings', '?section=invalid-sec')).toEqual({
        tab: 'profile',
        profileSubView: 'settings',
      });
    });
  });

  describe('buildPathFromAppRoute & round-tripping', () => {
    const routesToRoundTrip: AppRouteState[] = [
      { tab: 'today' },
      { tab: 'today', openVoice: true },
      { tab: 'typing' },
      { tab: 'typing', typingLessonId: 'typing-5-gh-home-combos' },
      { tab: 'typing', typingLessonId: 'typing-2-dk-middle', openVoice: true },
      { tab: 'profile', profileSubView: 'achievements' },
      { tab: 'profile', profileSubView: 'settings' },
      { tab: 'profile', profileSubView: 'settings', setupSection: 'cloud' },
      { tab: 'today', lessonId: 'lesson-1-alphabet-greetings' },
      { tab: 'today', lessonId: 'lesson-4-articles-objects', lessonStep: 3 },
      {
        tab: 'today',
        lessonId: 'lesson-2-numbers-polite',
        lessonStep: 2,
        openVoice: true,
      },
      { tab: 'lessons' },
      { tab: 'studio' },
      { tab: 'studio', studioResourceId: 'zamerican-english-a1' },
      { tab: 'quiz' },
      { tab: 'quiz', quizId: 'quiz-unit-1' },
      { tab: 'quiz', quizMode: 'checkpoints', quizId: 'checkpoint-1' },
      { tab: 'phonetics' },
      { tab: 'work' },
      { tab: 'ai' },
      { tab: 'timeline' },
    ];

    it('round-trips every route cleanly on standard host', () => {
      for (const route of routesToRoundTrip) {
        const built = buildPathFromAppRoute(route, 'hossam-english-academy.vercel.app');
        const { pathname, search } = splitPathAndSearch(built);
        const parsed = parseAppRouteFromLocation(
          pathname,
          search,
          'hossam-english-academy.vercel.app',
        );
        expect(parsed).toEqual(route);
      }
    });

    it('round-trips today and voice state cleanly on feature subdomains', () => {
      const todayOnTyping = buildPathFromAppRoute({ tab: 'today' }, 'typing.hossam.com');
      expect(todayOnTyping).toBe('/today');
      expect(parseAppRouteFromLocation('/today', '', 'typing.hossam.com')).toEqual({
        tab: 'today',
      });

      const voiceOpen = buildPathFromAppRoute(
        { tab: 'today', openVoice: true },
        'voice.hossam.com',
      );
      expect(voiceOpen).toBe('/');
      expect(parseAppRouteFromLocation('/', '', 'voice.hossam.com')).toEqual({
        tab: 'today',
        openVoice: true,
      });

      const voiceClosed = buildPathFromAppRoute(
        { tab: 'today', openVoice: false },
        'voice.hossam.com',
      );
      expect(voiceClosed).toBe('/?voice=0');
      expect(parseAppRouteFromLocation('/', '?voice=0', 'voice.hossam.com')).toEqual({
        tab: 'today',
        openVoice: false,
      });
    });

    it('detects non-root / subdomain entries and managed history state guards', () => {
      expect(isNonRootOrSubdomainRoute({ tab: 'today' }, 'localhost')).toBe(false);
      expect(isNonRootOrSubdomainRoute({ tab: 'typing' }, 'localhost')).toBe(true);
      expect(
        isNonRootOrSubdomainRoute({ tab: 'typing' }, 'typing.hossam.com'),
      ).toBe(true);
      expect(
        isNonRootOrSubdomainRoute(
          { tab: 'today', lessonId: 'lesson-1-alphabet-greetings' },
          'localhost',
        ),
      ).toBe(true);
      expect(getSafeBaseRouteForHost('voice.hossam.com')).toEqual({
        tab: 'today',
        openVoice: false,
      });
      expect(
        isManagedHistoryState({ __heaManaged: true, route: { tab: 'typing' } }),
      ).toBe(true);
      expect(isManagedHistoryState({ random: true })).toBe(false);
      expect(buildRouteSignature({ tab: 'typing' })).not.toBe(
        buildRouteSignature({ tab: 'typing', openVoice: true }),
      );
    });

    it('produces clean contextual Arabic document titles', () => {
      expect(getDocumentTitleForRoute({ tab: 'typing' })).toBe(
        'أكاديمية حسام — التدريب على الكيبورد',
      );
      expect(getDocumentTitleForRoute({ tab: 'today', openVoice: true })).toBe(
        'أكاديمية حسام — المكالمة الصوتية الحية',
      );
      expect(
        getDocumentTitleForRoute(
          { tab: 'today', lessonId: 'lesson-1-alphabet-greetings' },
          { lessonTitleAr: 'الحروف والتحيات' },
        ),
      ).toBe('أكاديمية حسام — الحروف والتحيات');
      expect(
        getDocumentTitleForRoute({ tab: 'profile', profileSubView: 'settings' }),
      ).toBe('أكاديمية حسام — الإعدادات والحساب السحابي');
      expect(
        getDocumentTitleForRoute({
          tab: 'today',
          entryRole: 'teacher',
          teacherRoom: 'HOSSAM-7K',
        }),
      ).toBe('أكاديمية حسام — بوابة المعلم المشرف');
    });

    it('parses, serializes, and round-trips ?role=teacher&room=HOSSAM-7K cleanly while keeping default student routes clean', () => {
      expect(parseAppRouteFromLocation('/', '?role=teacher&room=HOSSAM-7K')).toEqual({
        tab: 'today',
        entryRole: 'teacher',
        teacherRoom: 'HOSSAM-7K',
      });

      expect(
        parseAppRouteFromLocation('/progress', '?role=teacher&room=HOSSAM-7K'),
      ).toEqual({
        tab: 'profile',
        profileSubView: 'achievements',
        entryRole: 'teacher',
        teacherRoom: 'HOSSAM-7K',
      });

      const teacherRoute: AppRouteState = {
        tab: 'today',
        entryRole: 'teacher',
        teacherRoom: 'HOSSAM-7K',
      };
      const builtTeacher = buildPathFromAppRoute(
        teacherRoute,
        'hossam-english-academy.vercel.app',
      );
      expect(builtTeacher).toBe('/?role=teacher&room=HOSSAM-7K');
      const { pathname, search } = splitPathAndSearch(builtTeacher);
      expect(
        parseAppRouteFromLocation(pathname, search, 'hossam-english-academy.vercel.app'),
      ).toEqual(teacherRoute);

      expect(buildPathFromAppRoute({ tab: 'today' })).toBe('/');
      expect(buildRouteSignature({ tab: 'today' })).not.toBe(
        buildRouteSignature(teacherRoute),
      );
      expect(
        buildRouteSignature({ tab: 'today', entryRole: 'teacher', teacherRoom: 'HOSSAM-7K' }),
      ).not.toBe(
        buildRouteSignature({ tab: 'today', entryRole: 'teacher', teacherRoom: 'OTHER-9Z' }),
      );
    });
  });
});
