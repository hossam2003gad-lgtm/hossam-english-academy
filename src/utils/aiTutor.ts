import {
  AI_PROVIDERS,
  DEFAULT_AI_TUTOR_SETTINGS,
  getAiProviderById,
} from '@/data/aiProviders';
import {
  ENGLISH_LEVEL_METADATA,
  LEARNING_GOAL_METADATA,
} from '@/data/curriculum';
import { QUIZZES } from '@/data/quizzes';
import { getScheduleMetrics } from '@/utils/scheduler';
import type {
  AiChatMessage,
  AiProviderId,
  AiTutorMode,
  AppState,
  StudyTask,
  VideoResource,
} from '@/types/coach';

export interface SendAiTutorOptions {
  userMessage: string;
  state: AppState;
  mode: AiTutorMode;
  history?: AiChatMessage[];
  lessonContext?: StudyTask | VideoResource | null;
  providerIdOverride?: AiProviderId;
  modelOverride?: string;
  apiKeyOverride?: string;
  fetchFn?: typeof fetch;
}

export interface SendAiTutorResult {
  ok: boolean;
  reply: string;
  providerId: AiProviderId;
  model: string;
  usedFallback: boolean;
  fallbackNoticeAr?: string;
  assistantMessage: AiChatMessage;
}

export interface TestProviderConnectionResult {
  ok: boolean;
  providerId: AiProviderId;
  model: string;
  replyPreview?: string;
  errorAr?: string;
}

interface GrammarPatternRule {
  pattern: RegExp;
  wrongExample: string;
  fixedExample: string;
  explanationAr: string;
}

const COMMON_ARABIC_LEARNER_FIXES: GrammarPatternRule[] = [
  {
    pattern: /\b(i|we|you|they)\s+(?:am|are)\s+work(?:s)?\b/i,
    wrongExample: 'I am work',
    fixedExample: 'I work (للروتين) أو I am working (الآن)',
    explanationAr:
      'لا نضع am/are قبل الفعل في المضارع البسيط. نقول I work في الروتين أو I am working للحدث الجاري الآن.',
  },
  {
    pattern: /\b(?:since)\s+(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|a\s+few|many)\s+(?:year|years|month|months|week|weeks|day|days)\b/i,
    wrongExample: 'since two years',
    fixedExample: 'for two years',
    explanationAr:
      'نستخدم for مع المدة الزمنية (for two years)، بينما تأتي since مع نقطة البداية فقط (since 2024).',
  },
  {
    pattern: /\bdid\s*n['’]?t\s+(?:went|came|saw|made|took|bought|had|was|were|did)\b/i,
    wrongExample: "didn't went / didn't saw",
    fixedExample: "didn't go / didn't see",
    explanationAr:
      'بعد didn’t يأتي الفعل في المصدر دائماً بدون تصريف ماضٍ (didn’t go وليس didn’t went).',
  },
  {
    pattern: /\b(?:i\s+am|i'm)\s+graduated\b/i,
    wrongExample: 'I am graduated',
    fixedExample: 'I graduated',
    explanationAr:
      'الفعل graduate في الماضي البسيط لا يحتاج am قبله؛ نقول مباشرة I graduated.',
  },
  {
    pattern: /\b(?:i\s+am|i'm)\s+agree\b/i,
    wrongExample: 'I am agree',
    fixedExample: 'I agree',
    explanationAr:
      'كلمة agree فعل وليست صفة، لذلك نقول I agree مباشرة بدون am.',
  },
  {
    pattern: /\b(?:i\s+am|i'm)\s+\d+\s+years?\s+experience\b/i,
    wrongExample: 'I am ... years experience',
    fixedExample: 'I have ... years of experience',
    explanationAr:
      'الخبرة نمتلكها بالفعل have: نقول I have three years of experience.',
  },
  {
    pattern: /\bgood\s+in\b/i,
    wrongExample: 'good in',
    fixedExample: 'good at',
    explanationAr:
      'مع المهارات والأنشطة نستخدم good at + اسم أو V-ing (مثل good at English / good at speaking).',
  },
  {
    pattern: /\binterested\s+(?:on|at|for)\b/i,
    wrongExample: 'interested on / at',
    fixedExample: 'interested in',
    explanationAr:
      'الصفة interested تتبع دائماً بحرف الجر in (interested in learning English).',
  },
  {
    pattern: /\bresponsible\s+(?:of|about)\b/i,
    wrongExample: 'responsible of',
    fixedExample: 'responsible for',
    explanationAr:
      'نقول responsible for + المهام أو المسؤولية.',
  },
  {
    pattern: /\bwant\s+(?:improve|learn|speak|go|work|practice)\b/i,
    wrongExample: 'want improve / want speak',
    fixedExample: 'want to improve / want to speak',
    explanationAr:
      'بعد الفعل want نضع to قبل الفعل الثاني: want to improve.',
  },
  {
    pattern: /\bdiscuss\s+about\b/i,
    wrongExample: 'discuss about',
    fixedExample: 'discuss (مباشرة بدون about)',
    explanationAr:
      'الفعل discuss يأخذ المفعول مباشرة بدون about (نقول discuss the topic).',
  },
];

function describeLessonContext(
  lessonContext?: StudyTask | VideoResource | null,
): string {
  if (!lessonContext) return '';
  if ('slot' in lessonContext) {
    return `${lessonContext.titleAr}${lessonContext.titleEn ? ` (${lessonContext.titleEn})` : ''}`;
  }
  return `${lessonContext.titleAr}${lessonContext.titleEn ? ` (${lessonContext.titleEn})` : ''}`;
}

export function buildHossamSystemPrompt(
  state: AppState,
  mode: AiTutorMode,
  lessonContext?: StudyTask | VideoResource | null,
): string {
  const userName = state.settings.userName || 'حسام';
  const level = state.settings.currentLevel || 'A2-B1';
  const goal = state.settings.learningGoal || 'daily_fluency';
  const levelLabel = ENGLISH_LEVEL_METADATA[level]?.labelAr ?? level;
  const goalLabel = LEARNING_GOAL_METADATA[goal]?.labelAr ?? goal;
  const metrics = getScheduleMetrics(state);

  const completedTitles = state.tasks
    .filter((t) => t.status === 'completed')
    .slice(-5)
    .map((t) => t.titleAr);

  const nextPendingTask = state.tasks.find(
    (t) => t.status === 'pending' || t.status === 'in_progress',
  );

  const quizEntries = Object.values(state.quizProgress);
  const latestQuiz = [...quizEntries].sort(
    (a, b) =>
      (Date.parse(b.lastAttemptAt || '') || 0) -
      (Date.parse(a.lastAttemptAt || '') || 0),
  )[0];
  const latestQuizObj = latestQuiz
    ? QUIZZES.find((q) => q.id === latestQuiz.quizId)
    : undefined;

  const modeDirectives: Record<AiTutorMode, string> = {
    daily_chat:
      'Mode: Friendly Daily English Conversation. Reply in natural, clear A2-B1 English (2-4 sentences), encourage Hossam warmly, add a concise Arabic tip/translation if helpful, and end with ONE engaging follow-up question in English.',
    grammar_fix:
      'Mode: Sentence Correction & Coach. Check Hossam’s English sentence carefully. Output: (1) Corrected natural English sentence, (2) Gentle Arabic explanation of every correction, (3) One extra similar example sentence so he remembers the pattern.',
    lesson_quiz:
      'Mode: Quick Interactive Mini-Quiz. Give Hossam ONE focused A2-B1 practice question (MCQ, fill-in-the-blank, or fix-the-mistake) tailored to his level/lesson, and wait for his answer — or grade his previous answer with clear Arabic explanation and ask the next question.',
    roleplay:
      'Mode: Real-Life Roleplay. Stay in character (café barista, airport agent, hotel receptionist, colleague, or friend) using simple A2-B1 English (2-3 lines), include a short Arabic hint if a phrase is new, and prompt Hossam for his next spoken line.',
  };

  const contextLines = [
    `You are a warm, patient, bilingual (English + Arabic) AI English Coach speaking directly with "${userName}" (حسام).`,
    `Learner Profile: Name=${userName}, Level=${level} (${levelLabel}), Goal=${goalLabel}.`,
    `Progress Snapshot: ${metrics.completedTasks}/${metrics.totalTasks} tasks completed (${metrics.completionPct}%), average quiz score=${metrics.averageQuizScorePct}% (${metrics.completedQuizzesCount} quizzes completed).`,
    completedTitles.length > 0
      ? `Recently completed lessons: ${completedTitles.join(' | ')}.`
      : 'He is at the beginning of his plan — keep encouragement high and sentences clear.',
    nextPendingTask
      ? `Next scheduled task: ${nextPendingTask.titleAr} (${nextPendingTask.scheduledDate}).`
      : '',
    latestQuizObj && latestQuiz
      ? `Latest quiz: "${latestQuizObj.titleAr}" with score ${latestQuiz.lastScorePct}% (wrong items: ${latestQuiz.wrongQuestionIds.length}).`
      : '',
    lessonContext
      ? `Active Lesson Focus requested by Hossam: ${describeLessonContext(lessonContext)}.`
      : '',
    modeDirectives[mode],
    'Keep formatting clean and easy to read on RTL Arabic + LTR English screens. Never overwhelm him with long essays.',
  ].filter(Boolean);

  return contextLines.join('\n');
}

function detectGrammarCorrections(text: string): GrammarPatternRule[] {
  const hits: GrammarPatternRule[] = [];
  for (const rule of COMMON_ARABIC_LEARNER_FIXES) {
    if (rule.pattern.test(text)) {
      hits.push(rule);
    }
  }
  return hits;
}

function buildAutoCorrectedText(text: string): string {
  let fixed = text.trim();
  fixed = fixed.replace(/\bi\b/g, 'I');
  fixed = fixed.replace(/\bI\s+am\s+work\b/gi, 'I have been working');
  fixed = fixed.replace(/\bsince\s+(two|three|four|five|\d+)\s+(year|years|month|months|week|weeks|day|days)\b/gi, 'for $1 $2');
  fixed = fixed.replace(/\bdid\s*n['’]?t\s+went\b/gi, "didn't go");
  fixed = fixed.replace(/\bdid\s*n['’]?t\s+came\b/gi, "didn't come");
  fixed = fixed.replace(/\bdid\s*n['’]?t\s+saw\b/gi, "didn't see");
  fixed = fixed.replace(/\bI\s+am\s+graduated\b/gi, 'I graduated');
  fixed = fixed.replace(/\bI\s+am\s+agree\b/gi, 'I agree');
  fixed = fixed.replace(/\bgood\s+in\b/gi, 'good at');
  fixed = fixed.replace(/\binterested\s+(?:on|at|for)\b/gi, 'interested in');
  fixed = fixed.replace(/\bresponsible\s+(?:of|about)\b/gi, 'responsible for');
  fixed = fixed.replace(/\bwant\s+(improve|learn|speak|go|work|practice)\b/gi, 'want to $1');
  fixed = fixed.replace(/\bdiscuss\s+about\b/gi, 'discuss');
  return fixed;
}

export function generateLocalCoachReply(options: {
  message: string;
  state: AppState;
  mode: AiTutorMode;
  lessonContext?: StudyTask | VideoResource | null;
}): string {
  const { message, state, mode, lessonContext } = options;
  const userName = state.settings.userName || 'حسام';
  const metrics = getScheduleMetrics(state);
  const trimmed = message.trim();
  const lessonLabel = describeLessonContext(lessonContext);
  const grammarHits = detectGrammarCorrections(trimmed);

  const progressNote =
    metrics.completedTasks > 0
      ? `أنت أنجزت حتى الآن ${metrics.completedTasks} من أصل ${metrics.totalTasks} مهمة (${metrics.completionPct}٪) — استمرار ممتاز يا ${userName}!`
      : `بداية موفقة يا ${userName}! نحن الآن نتابع خطتك (${metrics.totalTasks} مهمة مخصصة لمستواك ${state.settings.currentLevel}).`;

  if (mode === 'grammar_fix' || grammarHits.length > 0) {
    if (grammarHits.length > 0) {
      const cleanedSentence = buildAutoCorrectedText(
        trimmed.replace(/^(?:please\s+)?(?:correct(?:\s+my\s+sentence)?|صحح(?:\s+جملتي)?)\s*:?\s*/i, ''),
      );
      const explanations = grammarHits
        .map(
          (hit, idx) =>
            `${idx + 1}) ❌ "${hit.wrongExample}" ← ✅ "${hit.fixedExample}"\n   💡 ${hit.explanationAr}`,
        )
        .join('\n');

      return [
        `أهلاً يا ${userName}! راجعت جملتك وإليك النسخة الطبيعية الصحيحة:`,
        `✅ ${cleanedSentence}`,
        '',
        explanations,
        '',
        'Try writing another sentence about your day or job so we can polish it together!',
      ].join('\n');
    }

    return [
      `جملتك واضحة ومفهومة جداً يا ${userName}: "${trimmed}"`,
      '💡 نصيحة تحسين للأسلوب: يمكنك إضافة رابط طبيعي مثل "Actually," أو "In addition," لتبدو أكثر طلاقة.',
      'Now try expanding it into two sentences using Past Simple or Present Simple!',
    ].join('\n');
  }

  if (mode === 'lesson_quiz') {
    const activeDay = state.tasks.find((t) => t.status !== 'completed')?.dayIndex ?? 1;
    const dayQuiz =
      QUIZZES.find((q) => q.dayHint === activeDay) ?? QUIZZES[0];
    const sampleQuestion = dayQuiz?.questions[0];

    if (sampleQuestion) {
      const enSnippet = sampleQuestion.promptEn ?? sampleQuestion.promptAr;
      return [
        `ممتاز يا ${userName}! إليك سؤال سريع مرتبط بـ ${lessonLabel || dayQuiz.titleAr}:`,
        `${enSnippet}`,
        sampleQuestion.type === 'mcq'
          ? `Options: ${sampleQuestion.options.map((opt, i) => `${i + 1}) ${opt}`).join(' | ')}`
          : 'Write your full English answer below and I will check it for you!',
        `💡 تلميح بالعربي: ${sampleQuestion.hintAr ?? sampleQuestion.promptAr}`,
      ].join('\n');
    }
  }

  if (mode === 'roleplay') {
    if (/coffee|cafe|wifi|wi-fi|قهوة|مقهى/i.test(trimmed)) {
      return [
        `☕ Welcome to Sunny Café, ${userName}! What can I get for you today? Would you like it hot or iced, and do you need the Wi-Fi password?`,
        '',
        '💡 جرب ترد بـ: "Could I have a medium iced latte, please? Also, what is the Wi-Fi password?"',
      ].join('\n');
    }
    if (/airport|flight|passport|ticket|hotel|مطار|فندق|سفر/i.test(trimmed)) {
      return [
        `✈️ Good morning, ${userName}! May I see your passport and boarding pass, please? Are you checking in any bags today?`,
        '',
        '💡 جرب ترد بـ: "Sure, here you go. I only have one carry-on bag and I am staying for five days."',
      ].join('\n');
    }
    return [
      `🤝 Hello ${userName}! Nice to meet you. Tell me briefly: what do you do, and what do you enjoy doing in your free time?`,
      '',
      `💡 تلميح: استخدم معادلة بسيطة (أنا أعمل كـ... + أحب في وقت فراغي...) بالإنجليزية. ${progressNote}`,
    ].join('\n');
  }

  // Default: daily_chat
  if (/hello|hi|hey|good morning|good evening|مرحبا|اهلا|السلام/i.test(trimmed)) {
    return [
      `Hello ${userName}! Great to practice with you today. How is your day going so far, and what is one thing you learned or watched today?`,
      '',
      `📌 ${progressNote}${lessonLabel ? ` (تركيزنا الحالي: ${lessonLabel})` : ''}`,
    ].join('\n');
  }

  if (/introduce|myself|hossam|my name/i.test(trimmed)) {
    return [
      `Nice to meet you, ${userName}! That is a great start. To sound even more natural, you can say:`,
      `"Hi! I'm Hossam. I'm currently improving my English from ${state.settings.currentLevel}, and I enjoy learning new practical phrases every day."`,
      '',
      'What hobbies or topics do you enjoy talking about in English?',
    ].join('\n');
  }

  return [
    `Thank you for sharing that, ${userName}! Your message is clear: "${trimmed}".`,
    `Let's keep practicing together: can you tell me one detail about what you did yesterday using a Past Simple verb (like went, watched, worked, or learned)?`,
    '',
    `📊 ${progressNote}${lessonLabel ? `\n🎯 درس اليوم: ${lessonLabel}` : ''}`,
  ].join('\n');
}

function extractReplyFromCompletionJson(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const obj = payload as Record<string, unknown>;
  if (typeof obj.reply === 'string' && obj.reply.trim()) {
    return obj.reply.trim();
  }
  const choices = Array.isArray(obj.choices) ? obj.choices : [];
  if (choices.length > 0 && choices[0] && typeof choices[0] === 'object') {
    const first = choices[0] as Record<string, unknown>;
    const msg =
      first.message && typeof first.message === 'object'
        ? (first.message as Record<string, unknown>)
        : null;
    if (msg && typeof msg.content === 'string' && msg.content.trim()) {
      return msg.content.trim();
    }
  }
  return '';
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number = 12000,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function tryDirectBrowserCall(
  providerId: Exclude<AiProviderId, 'local'>,
  model: string,
  apiKey: string | undefined,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  fetchImpl: typeof fetch,
): Promise<string | null> {
  const provider = getAiProviderById(providerId);
  if (!provider.supportsBrowserCors) return null;
  if (provider.requiresKey && !apiKey?.trim()) return null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey?.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }
  if (providerId === 'openrouter') {
    headers['HTTP-Referer'] =
      typeof window !== 'undefined' ? window.location.origin : 'https://localhost';
    headers['X-Title'] = 'Hossam English Learning Academy';
  }

  try {
    const res = await fetchWithTimeout(fetchImpl, provider.chatEndpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 650,
        stream: false,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    const reply = extractReplyFromCompletionJson(data);
    return reply || null;
  } catch {
    return null;
  }
}

async function tryProxyApiCall(
  providerId: Exclude<AiProviderId, 'local'>,
  model: string,
  apiKey: string | undefined,
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  fetchImpl: typeof fetch,
): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(fetchImpl, '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: providerId,
        model,
        apiKey: apiKey?.trim() || undefined,
        messages,
        temperature: 0.7,
        max_tokens: 650,
      }),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;
    const data = (await res.json()) as Record<string, unknown>;
    if (data.ok === false) return null;
    const reply = extractReplyFromCompletionJson(data);
    return reply || null;
  } catch {
    return null;
  }
}

function buildConversationMessages(
  systemPrompt: string,
  history: AiChatMessage[],
  userMessage: string,
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const recent = history
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .slice(-8)
    .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

  return [
    { role: 'system', content: systemPrompt },
    ...recent,
    { role: 'user', content: userMessage.trim() },
  ];
}

export async function sendAiTutorMessage(
  options: SendAiTutorOptions,
): Promise<SendAiTutorResult> {
  const aiSettings = options.state.settings.aiTutor ?? DEFAULT_AI_TUTOR_SETTINGS;
  const requestedProviderId =
    options.providerIdOverride ?? aiSettings.providerId ?? 'ovhcloud';
  const providerInfo = getAiProviderById(requestedProviderId);
  const requestedModel =
    options.modelOverride ??
    (requestedProviderId === aiSettings.providerId && aiSettings.model
      ? aiSettings.model
      : providerInfo.defaultModel);
  const apiKey =
    options.apiKeyOverride ?? aiSettings.apiKeys?.[requestedProviderId];
  const fetchImpl = options.fetchFn ?? globalThis.fetch;

  const createAssistantMsg = (
    content: string,
    providerId: AiProviderId,
    model: string,
    usedFallback: boolean,
  ): AiChatMessage => ({
    id: `ai-msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role: 'assistant',
    content,
    createdAt: new Date().toISOString(),
    providerId,
    model,
    mode: options.mode,
    usedFallback,
    lessonTagAr: options.lessonContext
      ? describeLessonContext(options.lessonContext)
      : undefined,
  });

  if (requestedProviderId === 'local' || typeof fetchImpl !== 'function') {
    const reply = generateLocalCoachReply({
      message: options.userMessage,
      state: options.state,
      mode: options.mode,
      lessonContext: options.lessonContext,
    });
    return {
      ok: true,
      reply,
      providerId: 'local',
      model: 'hossam-coach-v2',
      usedFallback: false,
      assistantMessage: createAssistantMsg(
        reply,
        'local',
        'hossam-coach-v2',
        false,
      ),
    };
  }

  const systemPrompt = buildHossamSystemPrompt(
    options.state,
    options.mode,
    options.lessonContext,
  );
  const messages = buildConversationMessages(
    systemPrompt,
    options.history ?? [],
    options.userMessage,
  );

  // 1. Try selected provider (direct browser CORS if supported, then /api/chat proxy)
  let replyText: string | null = null;
  if (providerInfo.supportsBrowserCors) {
    replyText = await tryDirectBrowserCall(
      requestedProviderId,
      requestedModel,
      apiKey,
      messages,
      fetchImpl,
    );
  }
  if (!replyText && (!providerInfo.requiresKey || Boolean(apiKey?.trim()))) {
    replyText = await tryProxyApiCall(
      requestedProviderId,
      requestedModel,
      apiKey,
      messages,
      fetchImpl,
    );
  } else if (!replyText && !providerInfo.supportsBrowserCors) {
    replyText = await tryProxyApiCall(
      requestedProviderId,
      requestedModel,
      apiKey,
      messages,
      fetchImpl,
    );
  }

  if (replyText) {
    return {
      ok: true,
      reply: replyText,
      providerId: requestedProviderId,
      model: requestedModel,
      usedFallback: false,
      assistantMessage: createAssistantMsg(
        replyText,
        requestedProviderId,
        requestedModel,
        false,
      ),
    };
  }

  // 2. Fallback to OVHcloud anonymous free endpoint if another provider failed
  if (requestedProviderId !== 'ovhcloud') {
    const ovhDefault = getAiProviderById('ovhcloud').defaultModel;
    const ovhReply = await tryDirectBrowserCall(
      'ovhcloud',
      ovhDefault,
      undefined,
      messages,
      fetchImpl,
    );
    if (ovhReply) {
      const notice = `تعذر الوصول إلى ${providerInfo.nameEn} حالياً، فتم التحويل تلقائياً إلى OVHcloud المجاني بدون مفتاح.`;
      return {
        ok: true,
        reply: ovhReply,
        providerId: 'ovhcloud',
        model: ovhDefault,
        usedFallback: true,
        fallbackNoticeAr: notice,
        assistantMessage: createAssistantMsg(
          ovhReply,
          'ovhcloud',
          ovhDefault,
          true,
        ),
      };
    }
  }

  // 3. Final safety net: Built-in Offline English Coach (never fails!)
  const localReply = generateLocalCoachReply({
    message: options.userMessage,
    state: options.state,
    mode: options.mode,
    lessonContext: options.lessonContext,
  });
  const missingKeyNote =
    providerInfo.requiresKey && !apiKey?.trim()
      ? `لم يتم إدخال مفتاح API لـ ${providerInfo.nameEn} بعد، كما تعذر الوصول للبديل السحابي — لذا استجاب لك المدرب الذكي المدمج فوراً.`
      : `تم التبديل تلقائياً للمدرب الذكي المدمج لضمان استمرار تدريبك يا حسام بدون انقطاع.`;

  return {
    ok: true,
    reply: localReply,
    providerId: 'local',
    model: 'hossam-coach-v2',
    usedFallback: true,
    fallbackNoticeAr: missingKeyNote,
    assistantMessage: createAssistantMsg(
      localReply,
      'local',
      'hossam-coach-v2',
      true,
    ),
  };
}

export async function testAiProviderConnection(
  providerId: AiProviderId,
  model?: string,
  apiKey?: string,
  fetchFn?: typeof fetch,
): Promise<TestProviderConnectionResult> {
  const provider = getAiProviderById(providerId);
  const chosenModel = model?.trim() || provider.defaultModel;

  if (providerId === 'local') {
    return {
      ok: true,
      providerId: 'local',
      model: chosenModel,
      replyPreview: 'المدرب المحلي الذكي جاهز ويعمل فوراً 100% بدون مفتاح.',
    };
  }

  if (provider.requiresKey && !apiKey?.trim()) {
    return {
      ok: false,
      providerId,
      model: chosenModel,
      errorAr: `يرجى لصق مفتاح API المجاني الخاص بـ ${provider.nameEn} أولاً.`,
    };
  }

  const impl = fetchFn ?? globalThis.fetch;
  if (typeof impl !== 'function') {
    return {
      ok: false,
      providerId,
      model: chosenModel,
      errorAr: 'بيئة الاتصال fetch غير متوفرة حالياً.',
    };
  }

  const pingMessages: Array<{ role: 'system' | 'user'; content: string }> = [
    {
      role: 'system',
      content: 'You are a concise English tutor for Hossam. Reply in one short sentence.',
    },
    { role: 'user', content: 'Say hello to Hossam in 5 words.' },
  ];

  const direct = provider.supportsBrowserCors
    ? await tryDirectBrowserCall(providerId, chosenModel, apiKey, pingMessages, impl)
    : null;
  const reply =
    direct ??
    (await tryProxyApiCall(providerId, chosenModel, apiKey, pingMessages, impl));

  if (reply) {
    return {
      ok: true,
      providerId,
      model: chosenModel,
      replyPreview: reply,
    };
  }

  return {
    ok: false,
    providerId,
    model: chosenModel,
    errorAr: `تعذر الاتصال بـ ${provider.nameEn}. تحقق من صحة المفتاح أو اتصال الإنترنت، مع بقاء المدرب المدمج جاهزاً للعمل تلقائياً.`,
  };
}

export { AI_PROVIDERS };
