import type { ActiveTab } from '@/components/HeaderStats';
import type { SetupSection } from '@/components/SetupModal';
import { getLessonById, getLessonByOrderIndex } from '@/data/lessons';
import { TYPING_LESSONS, resolveTypingLessonById } from '@/data/typingLessons';

/** Profile view sub-tab identifiers */
export type ProfileSubView = 'achievements' | 'settings';

/** Interactive lesson 4-stage classroom step */
export type LessonStep = 1 | 2 | 3 | 4;

/** Assessment pyramid mode for `/quiz` routes */
export type QuizRouteMode = 'units' | 'checkpoints' | 'capstone';

/** Recognized feature subdomain prefixes */
export type SubdomainKey =
  | 'typing'
  | 'progress'
  | 'exams'
  | 'settings'
  | 'ai'
  | 'coach'
  | 'voice'
  | 'lessons';

/**
 * Initial route resolved purely from the request hostname/subdomain.
 */
export interface SubdomainInitialRoute {
  tab: ActiveTab;
  profileSubView?: ProfileSubView;
  openVoice?: boolean;
  matchedSubdomain?: SubdomainKey;
}

/**
 * Full serializable router state synchronized between React state and browser History API.
 */
export interface AppRouteState {
  tab: ActiveTab;
  profileSubView?: ProfileSubView;
  setupSection?: SetupSection;
  lessonId?: string;
  lessonStep?: LessonStep;
  typingLessonId?: string;
  openVoice?: boolean;
  studioResourceId?: string;
  quizMode?: QuizRouteMode;
  quizId?: string;
  entryRole?: 'student' | 'teacher';
  teacherRoom?: string;
}

/**
 * Payload stored inside `window.history.state` for loop-free Back/Forward restoration.
 */
export interface ManagedHistoryState {
  __heaManaged: true;
  __heaBase?: boolean;
  resolvedLessonStep?: LessonStep;
  route: AppRouteState;
}

/**
 * Accurate deployment notes for Vercel subdomains vs sibling aliases and path routes:
 * - Wildcard subdomains such as `typing.hossam-english-academy.vercel.app` require
 *   attaching a custom domain with wildcard DNS on Vercel (because Vercel reserves
 *   multi-level `*.vercel.app` namespaces).
 * - Sibling project aliases on free `.vercel.app` (e.g. `typing-hossam-academy.vercel.app`,
 *   `progress-hossam-academy.vercel.app`, `settings-hossam-academy.vercel.app`,
 *   `ai-hossam-academy.vercel.app`, `voice-hossam-academy.vercel.app`) and path routes
 *   (`/typing`, `/progress`, `/settings`, `/ai`, `/lesson/:lessonId`) work out of the box
 *   on free `.vercel.app` deployments.
 */
export const VERCEL_SUBDOMAIN_DEPLOYMENT_NOTES = {
  wildcardRequiresCustomDomain: true,
  freeVercelSiblingPattern: '<feature>-hossam-academy.vercel.app',
  customDomainWildcardPattern: '<feature>.<custom-domain>',
  supportedFeatures: [
    'typing',
    'progress',
    'exams',
    'settings',
    'ai',
    'coach',
    'voice',
    'lessons',
  ] as readonly SubdomainKey[],
} as const;

const VALID_SETUP_SECTIONS: ReadonlySet<SetupSection> = new Set([
  'general',
  'ai',
  'tracks',
  'custom',
  'backup',
  'cloud',
]);

const VALID_QUIZ_MODES: ReadonlySet<QuizRouteMode> = new Set([
  'units',
  'checkpoints',
  'capstone',
]);

const SUBDOMAIN_ROUTE_MAP: Record<SubdomainKey, Omit<SubdomainInitialRoute, 'matchedSubdomain'>> = {
  typing: { tab: 'typing' },
  progress: { tab: 'profile', profileSubView: 'achievements' },
  exams: { tab: 'profile', profileSubView: 'achievements' },
  settings: { tab: 'profile', profileSubView: 'settings' },
  ai: { tab: 'ai' },
  coach: { tab: 'ai' },
  voice: { tab: 'today', openVoice: true },
  lessons: { tab: 'today' },
};

const SUBDOMAIN_KEYS: readonly SubdomainKey[] = [
  'typing',
  'progress',
  'exams',
  'settings',
  'ai',
  'coach',
  'voice',
  'lessons',
];

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function normalizeHostname(hostname: string): string {
  const trimmed = (hostname ?? '').trim().toLowerCase();
  if (!trimmed) return '';
  return trimmed.replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
}

function isPlainLocalOrIpHost(host: string): boolean {
  if (!host || host === 'localhost') return true;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return true;
  if (host.includes(':')) return true;
  return false;
}

function normalizePathname(pathname: string): string {
  const raw = safeDecode((pathname ?? '').trim());
  if (!raw || raw === '/') return '/';
  const collapsed = raw.replace(/\/+/g, '/');
  const withoutTrailing = collapsed.length > 1 ? collapsed.replace(/\/+$/, '') : collapsed;
  const withLeading = withoutTrailing.startsWith('/') ? withoutTrailing : `/${withoutTrailing}`;
  if (withLeading.toLowerCase() === '/index.html') return '/';
  return withLeading;
}

function parseLessonStep(rawStep: string | null): LessonStep | undefined {
  if (!rawStep) return undefined;
  const trimmed = rawStep.trim();
  if (trimmed === '1') return 1;
  if (trimmed === '2') return 2;
  if (trimmed === '3') return 3;
  if (trimmed === '4') return 4;
  return undefined;
}

function resolveCanonicalLessonId(rawLessonSegment: string | undefined): string | undefined {
  if (!rawLessonSegment) return undefined;
  const trimmed = rawLessonSegment.trim();
  if (!trimmed) return undefined;

  const direct = getLessonById(trimmed);
  if (direct) return direct.id;

  if (/^\d+$/.test(trimmed)) {
    const byOrder = getLessonByOrderIndex(Number(trimmed));
    if (byOrder) return byOrder.id;
  }

  return undefined;
}

function resolveCanonicalTypingLessonId(rawSegment: string | undefined): string | undefined {
  if (!rawSegment) return undefined;
  const trimmed = rawSegment.trim();
  if (!trimmed) return undefined;

  if (/^\d+$/.test(trimmed)) {
    const order = Number(trimmed);
    const byOrder = TYPING_LESSONS.find((lesson) => lesson.orderIndex === order);
    if (byOrder) return byOrder.id;
    return undefined;
  }

  const exact = TYPING_LESSONS.find((lesson) => lesson.id === trimmed);
  if (exact) return exact.id;

  const resolved = resolveTypingLessonById(trimmed);
  if (resolved.id !== TYPING_LESSONS[0]?.id || trimmed === TYPING_LESSONS[0]?.id) {
    return resolved.id;
  }

  return undefined;
}

function parseVoiceFlag(params: URLSearchParams): boolean | undefined {
  const raw = params.get('voice')?.trim().toLowerCase();
  if (!raw) return undefined;
  if (raw === '1' || raw === 'true') return true;
  if (raw === '0' || raw === 'false') return false;
  return undefined;
}

function parseEntryRoleFlag(params: URLSearchParams): 'student' | 'teacher' | undefined {
  const raw = params.get('role')?.trim().toLowerCase();
  if (raw === 'teacher' || raw === 'student') {
    return raw;
  }
  return undefined;
}

function parseTeacherRoomParam(params: URLSearchParams): string | undefined {
  const raw = params.get('room')?.trim();
  return raw ? raw : undefined;
}

/**
 * Resolves the initial application view from a hostname or sibling alias.
 *
 * Supported prefixes (`<key>.*` or `<key>-*`):
 * - `typing.*` / `typing-*` -> `{ tab: 'typing' }`
 * - `progress.*` / `exams.*` -> `{ tab: 'profile', profileSubView: 'achievements' }`
 * - `settings.*` -> `{ tab: 'profile', profileSubView: 'settings' }`
 * - `ai.*` / `coach.*` -> `{ tab: 'ai' }`
 * - `voice.*` -> `{ tab: 'today', openVoice: true }`
 * - `lessons.*` -> `{ tab: 'today' }`
 * - Standard root / `www` / `localhost` -> `{ tab: 'today' }`
 */
export function resolveSubdomainInitialRoute(hostname: string): SubdomainInitialRoute {
  const normalized = normalizeHostname(hostname);
  if (isPlainLocalOrIpHost(normalized)) {
    return { tab: 'today' };
  }

  const withoutWww = normalized.startsWith('www.') ? normalized.slice(4) : normalized;
  const firstLabel = withoutWww.split('.')[0] ?? '';
  if (!firstLabel) {
    return { tab: 'today' };
  }

  for (const key of SUBDOMAIN_KEYS) {
    if (firstLabel === key || firstLabel.startsWith(`${key}-`)) {
      return {
        ...SUBDOMAIN_ROUTE_MAP[key],
        matchedSubdomain: key,
      };
    }
  }

  return { tab: 'today' };
}

/**
 * Parses `pathname`, `search`, and `hostname` into a canonical `AppRouteState`.
 * Invalid paths, malformed percent-encoding, or out-of-range parameters safely fall
 * back to the subdomain/root default without throwing.
 */
export function parseAppRouteFromLocation(
  pathname: string,
  search = '',
  hostname = '',
): AppRouteState {
  const sub = resolveSubdomainInitialRoute(hostname);
  const cleanSearch = (search ?? '').startsWith('?') ? search.slice(1) : (search ?? '');
  const params = new URLSearchParams(cleanSearch);
  const explicitVoice = parseVoiceFlag(params);
  const entryRole = parseEntryRoleFlag(params);
  const teacherRoom = parseTeacherRoomParam(params);
  const normalizedPath = normalizePathname(pathname);
  const segments = normalizedPath === '/' ? [] : normalizedPath.slice(1).split('/');
  const primary = (segments[0] ?? '').toLowerCase();

  const withOptionalVoice = (base: AppRouteState): AppRouteState => {
    if (explicitVoice === true) {
      return { ...base, openVoice: true };
    }
    return base;
  };

  const withRoleMeta = (base: AppRouteState): AppRouteState => ({
    ...base,
    ...(entryRole ? { entryRole } : {}),
    ...(teacherRoom ? { teacherRoom } : {}),
  });

  if (normalizedPath === '/') {
    const result: AppRouteState = {
      tab: sub.tab,
      ...(sub.profileSubView ? { profileSubView: sub.profileSubView } : {}),
    };
    if (explicitVoice !== undefined) {
      result.openVoice = explicitVoice;
    } else if (sub.openVoice) {
      result.openVoice = true;
    }
    return withRoleMeta(result);
  }

  if (primary === 'today') {
    return withRoleMeta(withOptionalVoice({ tab: 'today' }));
  }

  if (primary === 'typing') {
    const typingLessonId = resolveCanonicalTypingLessonId(segments[1]);
    return withRoleMeta(
      withOptionalVoice({
        tab: 'typing',
        ...(typingLessonId ? { typingLessonId } : {}),
      }),
    );
  }

  if (primary === 'progress' || primary === 'profile' || primary === 'exams') {
    return withRoleMeta(
      withOptionalVoice({
        tab: 'profile',
        profileSubView: 'achievements',
      }),
    );
  }

  if (primary === 'settings') {
    const rawSection = params.get('section')?.trim().toLowerCase() as SetupSection | undefined;
    const setupSection =
      rawSection && VALID_SETUP_SECTIONS.has(rawSection) ? rawSection : undefined;
    return withRoleMeta(
      withOptionalVoice({
        tab: 'profile',
        profileSubView: 'settings',
        ...(setupSection && setupSection !== 'general' ? { setupSection } : {}),
      }),
    );
  }

  if (primary === 'lesson') {
    const lessonId = resolveCanonicalLessonId(segments[1]);
    if (lessonId) {
      const lessonStep = parseLessonStep(params.get('step'));
      return withRoleMeta(
        withOptionalVoice({
          tab: 'today',
          lessonId,
          ...(lessonStep ? { lessonStep } : {}),
        }),
      );
    }
    // Invalid or missing lesson ID falls back cleanly without opening a broken modal
    return withRoleMeta(
      withOptionalVoice({
        tab: sub.tab,
        ...(sub.profileSubView ? { profileSubView: sub.profileSubView } : {}),
      }),
    );
  }

  if (primary === 'lessons') {
    return withRoleMeta(withOptionalVoice({ tab: 'lessons' }));
  }

  if (primary === 'studio') {
    const studioResourceId = params.get('resource')?.trim() || undefined;
    return withRoleMeta(
      withOptionalVoice({
        tab: 'studio',
        ...(studioResourceId ? { studioResourceId } : {}),
      }),
    );
  }

  if (primary === 'quiz') {
    const rawMode = params.get('mode')?.trim().toLowerCase() as QuizRouteMode | undefined;
    const quizMode = rawMode && VALID_QUIZ_MODES.has(rawMode) ? rawMode : undefined;
    const rawQuizId = (
      segments[1] ??
      params.get('id') ??
      params.get('quiz') ??
      params.get('quizId') ??
      ''
    ).trim();
    const quizId = rawQuizId || undefined;
    return withRoleMeta(
      withOptionalVoice({
        tab: 'quiz',
        ...(quizMode && quizMode !== 'units' ? { quizMode } : {}),
        ...(quizId ? { quizId } : {}),
      }),
    );
  }

  if (primary === 'phonetics') {
    return withRoleMeta(withOptionalVoice({ tab: 'phonetics' }));
  }

  if (primary === 'work') {
    return withRoleMeta(withOptionalVoice({ tab: 'work' }));
  }

  if (primary === 'ai' || primary === 'coach') {
    return withRoleMeta(withOptionalVoice({ tab: 'ai' }));
  }

  if (primary === 'timeline') {
    return withRoleMeta(withOptionalVoice({ tab: 'timeline' }));
  }

  // Unrecognized path fallback
  const fallback: AppRouteState = {
    tab: sub.tab,
    ...(sub.profileSubView ? { profileSubView: sub.profileSubView } : {}),
  };
  if (explicitVoice === true) {
    fallback.openVoice = true;
  } else if (explicitVoice === undefined && sub.openVoice) {
    fallback.openVoice = true;
  }
  return withRoleMeta(fallback);
}

/**
 * Serializes an `AppRouteState` into a relative `pathname + search` string.
 */
export function buildPathFromAppRoute(route: AppRouteState, hostname = ''): string {
  const sub = resolveSubdomainInitialRoute(hostname);
  const params = new URLSearchParams();
  let pathname = '/';

  if (route.lessonId) {
    pathname = `/lesson/${encodeURIComponent(route.lessonId)}`;
    if (route.lessonStep) {
      params.set('step', String(route.lessonStep));
    }
  } else {
    switch (route.tab) {
      case 'typing':
        pathname = route.typingLessonId
          ? `/typing/${encodeURIComponent(route.typingLessonId)}`
          : '/typing';
        break;
      case 'profile':
        if (route.profileSubView === 'settings') {
          pathname = '/settings';
          if (route.setupSection && route.setupSection !== 'general') {
            params.set('section', route.setupSection);
          }
        } else {
          pathname = '/progress';
        }
        break;
      case 'lessons':
        pathname = '/lessons';
        break;
      case 'studio':
        pathname = '/studio';
        if (route.studioResourceId) {
          params.set('resource', route.studioResourceId);
        }
        break;
      case 'quiz':
        pathname = '/quiz';
        if (route.quizMode && route.quizMode !== 'units') {
          params.set('mode', route.quizMode);
          if (route.quizId) {
            params.set('id', route.quizId);
          }
        } else if (route.quizId) {
          params.set('quiz', route.quizId);
        }
        break;
      case 'phonetics':
        pathname = '/phonetics';
        break;
      case 'work':
        pathname = '/work';
        break;
      case 'ai':
        pathname = '/ai';
        break;
      case 'timeline':
        pathname = '/timeline';
        break;
      case 'today':
      default:
        pathname = sub.tab !== 'today' ? '/today' : '/';
        break;
    }
  }

  if (route.openVoice) {
    if (!(sub.openVoice && pathname === '/')) {
      params.set('voice', '1');
    }
  } else if (route.openVoice === false && sub.openVoice && pathname === '/') {
    params.set('voice', '0');
  }

  if (route.entryRole === 'teacher' || route.entryRole === 'student') {
    params.set('role', route.entryRole);
  }
  const cleanRoom = route.teacherRoom?.trim();
  if (cleanRoom) {
    params.set('room', cleanRoom);
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

/**
 * Produces a deterministic comparison signature for two route states so duplicate
 * history entries are never pushed when path and state remain unchanged.
 */
export function buildRouteSignature(route: AppRouteState, hostname = ''): string {
  const path = buildPathFromAppRoute(route, hostname);
  return JSON.stringify({
    path,
    tab: route.tab,
    profileSubView: route.profileSubView ?? null,
    setupSection: route.setupSection ?? null,
    lessonId: route.lessonId ?? null,
    lessonStep: route.lessonStep ?? null,
    typingLessonId: route.typingLessonId ?? null,
    openVoice: Boolean(route.openVoice),
    studioResourceId: route.studioResourceId ?? null,
    quizMode: route.quizMode ?? null,
    quizId: route.quizId ?? null,
    entryRole: route.entryRole ?? null,
    teacherRoom: route.teacherRoom?.trim() || null,
  });
}

/**
 * Splits a relative URL string into `{ pathname, search }`.
 */
export function splitPathAndSearch(pathWithSearch: string): {
  pathname: string;
  search: string;
} {
  const qIndex = pathWithSearch.indexOf('?');
  if (qIndex === -1) {
    return { pathname: pathWithSearch || '/', search: '' };
  }
  return {
    pathname: pathWithSearch.slice(0, qIndex) || '/',
    search: pathWithSearch.slice(qIndex),
  };
}

/**
 * Returns the safe root/home route for the current host.
 * On feature subdomains (`typing.*`, `voice.*`, etc.), stepping back once lands on
 * the main academy dashboard (`today`, voice closed) instead of exiting the site.
 */
export function getSafeBaseRouteForHost(hostname = ''): AppRouteState {
  const sub = resolveSubdomainInitialRoute(hostname);
  if (sub.openVoice) {
    return { tab: 'today', openVoice: false };
  }
  return { tab: 'today' };
}

/**
 * Returns `true` when the initial landing view is a deep path, open modal, voice call,
 * or non-root feature subdomain where a single Back press should step back inside the
 * academy instead of kicking the learner out of the website.
 */
export function isNonRootOrSubdomainRoute(
  route: AppRouteState,
  hostname = '',
): boolean {
  const sub = resolveSubdomainInitialRoute(hostname);
  if (sub.matchedSubdomain && sub.matchedSubdomain !== 'lessons') {
    return true;
  }
  if (route.tab !== 'today') return true;
  if (route.lessonId) return true;
  if (route.openVoice) return true;
  if (route.profileSubView === 'settings') return true;
  return false;
}

/**
 * Type guard for `window.history.state` entries created by this router.
 */
export function isManagedHistoryState(value: unknown): value is ManagedHistoryState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<ManagedHistoryState>;
  return candidate.__heaManaged === true && Boolean(candidate.route && candidate.route.tab);
}

/**
 * Computes a clean contextual Arabic `document.title` matching the active section.
 */
export function getDocumentTitleForRoute(
  route: AppRouteState,
  options?: { lessonTitleAr?: string; typingLessonTitleAr?: string },
): string {
  if (route.entryRole === 'teacher') {
    return 'أكاديمية حسام — بوابة المعلم المشرف';
  }
  if (route.openVoice) {
    return 'أكاديمية حسام — المكالمة الصوتية الحية';
  }
  if (route.lessonId) {
    return options?.lessonTitleAr
      ? `أكاديمية حسام — ${options.lessonTitleAr}`
      : 'أكاديمية حسام — الدرس التفاعلي';
  }

  switch (route.tab) {
    case 'typing':
      return options?.typingLessonTitleAr
        ? `أكاديمية حسام — ${options.typingLessonTitleAr}`
        : 'أكاديمية حسام — التدريب على الكيبورد';
    case 'profile':
      return route.profileSubView === 'settings'
        ? 'أكاديمية حسام — الإعدادات والحساب السحابي'
        : 'أكاديمية حسام — تقدمي والامتحانات الشاملة';
    case 'lessons':
      return 'أكاديمية حسام — خريطة المنهج التفاعلي';
    case 'studio':
      return 'أكاديمية حسام — استوديو الفيديو والكتب';
    case 'quiz':
      return 'أكاديمية حسام — الاختبارات والتقييم';
    case 'phonetics':
      return 'أكاديمية حسام — مختبر النطق والصوتيات';
    case 'work':
      return 'أكاديمية حسام — إنجليزية العمل';
    case 'ai':
      return 'أكاديمية حسام — المعلم الذكي AI';
    case 'timeline':
      return 'أكاديمية حسام — الجدول الزمني للخطة';
    case 'today':
    default:
      return 'أكاديمية حسام — حصتي الآن';
  }
}
