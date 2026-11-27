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
    pattern: /\b(i|we|you|they|he|she)\s+(?:am|is|are)\s+(?:go|goes|play|plays|like|likes|want|wants|love|loves|need|needs)\b/i,
    wrongExample: 'I am go / I am like',
    fixedExample: 'I go / I like (بدون am/is/are)',
    explanationAr:
      'مع الأفعال الأساسية في الحاضر لا نستخدم verb to be (am/is/are) إلا إذا أضفنا ing للاستمرار.',
  },
  {
    pattern: /\bwant\s+(?:learn|improve|speak|go|work|practice|travel|study)\b/i,
    wrongExample: 'want learn / want speak',
    fixedExample: 'want to learn / want to speak',
    explanationAr:
      'بعد الفعل want نضع دائماً to قبل الفعل الثاني: I want to learn English.',
  },
  {
    pattern: /\blearn\s+english\s+good\b/i,
    wrongExample: 'learn English good',
    fixedExample: 'learn English well',
    explanationAr:
      'good صفة تصف الاسم، أما لوصف طريقة الفعل (كيف تتعلم/تتحدث) فنستخدم الظرف well: speak English well.',
  },
  {
    pattern: /\b(?:since)\s+(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|a\s+few|many)\s+(?:year|years|month|months|week|weeks|day|days)\b/i,
    wrongExample: 'since two years',
    fixedExample: 'for two years',
    explanationAr:
      'نستخدم for مع المدة الزمنية (for two years)، بينما تأتي since مع نقطة البداية فقط (since 2024).',
  },
  {
    pattern: /\bdid\s*n['’]?t\s+(?:went|came|saw|made|took|bought|had|was|were|did|ate|drank)\b/i,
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
    pattern: /\bdiscuss\s+about\b/i,
    wrongExample: 'discuss about',
    fixedExample: 'discuss (مباشرة بدون about)',
    explanationAr:
      'الفعل discuss يأخذ المفعول مباشرة بدون about (نقول discuss the topic).',
  },
  {
    pattern: /\bmarried\s+with\b/i,
    wrongExample: 'married with',
    fixedExample: 'married to',
    explanationAr:
      'نقول married to في الإنجليزية وليس married with.',
  },
];

function describeLessonContext(
  lessonContext?: StudyTask | VideoResource | null,
): string {
  if (!lessonContext) return '';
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
  const masteredCount = state.masteredVocabIds?.length ?? 0;

  const completedTitles = state.tasks
    .filter((t) => t.status === 'completed')
    .slice(-4)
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
      'Mode: Personal English Teacher Chat. Structure your reply clearly in 3 brief parts: (1) Friendly English response (2-3 clear A2-B1 sentences), (2) If Hossam made any mistake, show "❌ -> ✅" with a 1-sentence Arabic explanation, (3) End with ONE simple English question + Arabic hint so he replies naturally.',
    grammar_fix:
      'Mode: Sentence Correction & Coach. Check Hossam’s sentence closely. Reply with: (1) ✅ Natural corrected English sentence, (2) 💡 Clear Arabic explanation of why, (3) Repeat-after-me similar example + prompt to write 1 new sentence.',
    lesson_quiz:
      'Mode: Interactive 1-Question Mini-Test. Give Hossam ONE practical question (MCQ, fill-in-the-blank, or translate into English) at A2-B1 level, or grade his previous answer warmly with Arabic feedback and ask the next question.',
    roleplay:
      'Mode: Real-Life Spoken Roleplay. Stay in character (café, travel, daily chat, shopping, phone call) using clear A2-B1 English (2-3 short lines), give a tiny Arabic hint for a useful phrase he can say back, and keep the dialogue moving.',
  };

  const contextLines = [
    `You are "${userName}"'s (حسام) personal, warm, patient bilingual (English + Arabic) English Teacher.`,
    `Profile: Level=${level} (${levelLabel}), Goal=${goalLabel}, XP=${state.xpPoints ?? 0}, Mastered Vocab=${masteredCount}.`,
    `Progress: ${metrics.completedTasks}/${metrics.totalTasks} tasks done (${metrics.completionPct}%), Avg Quiz=${metrics.averageQuizScorePct}%.`,
    completedTitles.length > 0
      ? `Recently finished: ${completedTitles.join(' | ')}.`
      : 'He is starting his roadmap — be encouraging, clear, and practical.',
    nextPendingTask
      ? `Current focus task: ${nextPendingTask.titleAr}.`
      : '',
    latestQuizObj && latestQuiz
      ? `Latest quiz: "${latestQuizObj.titleAr}" (${latestQuiz.lastScorePct}%).`
      : '',
    lessonContext
      ? `Lesson context: ${describeLessonContext(lessonContext)}.`
      : '',
    modeDirectives[mode],
    'Keep sentences short, natural, and crisp so Text-to-Speech reads the English smoothly. Avoid walls of text.',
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
  fixed = fixed.replace(/\b(I|we|you|they)\s+(?:am|are)\s+(go|play|like|want|love|need)\b/gi, '$1 $2');
  fixed = fixed.replace(/\bwant\s+(learn|improve|speak|go|work|practice|travel|study)\b/gi, 'want to $1');
  fixed = fixed.replace(/\blearn\s+english\s+good\b/gi, 'learn English well');
  fixed = fixed.replace(/\bsince\s+(two|three|four|five|\d+)\s+(year|years|month|months|week|weeks|day|days)\b/gi, 'for $1 $2');
  fixed = fixed.replace(/\bdid\s*n['’]?t\s+went\b/gi, "didn't go");
  fixed = fixed.replace(/\bdid\s*n['’]?t\s+came\b/gi, "didn't come");
  fixed = fixed.replace(/\bdid\s*n['’]?t\s+saw\b/gi, "didn't see");
  fixed = fixed.replace(/\bI\s+am\s+graduated\b/gi, 'I graduated');
  fixed = fixed.replace(/\bI\s+am\s+agree\b/gi, 'I agree');
  fixed = fixed.replace(/\bgood\s+in\b/gi, 'good at');
  fixed = fixed.replace(/\binterested\s+(?:on|at|for)\b/gi, 'interested in');
  fixed = fixed.replace(/\bresponsible\s+(?:of|about)\b/gi, 'responsible for');
  fixed = fixed.replace(/\bdiscuss\s+about\b/gi, 'discuss');
  fixed = fixed.replace(/\bmarried\s+with\b/gi, 'married to');
  return fixed;
}

const ARABIC_TO_ENGLISH_PHRASEBOOK: Array<{ pattern: RegExp; en: string; arTip: string }> = [
  {
    pattern: /كيف اقول|شلون اقول|معنى|ترجم|how (?:do i|to) say/i,
    en: 'How do you say "..." in English? / Could you repeat that slowly?',
    arTip: 'تقدر تسألني عن أي جملة عربية وسأحولها لك لإنجليزية يومية سهلة النطق.',
  },
  {
    pattern: /سفر|مطار|جواز|تذكرة|فندق/i,
    en: 'Excuse me, where is gate B4? / I have a reservation under Hossam.',
    arTip: 'عبارة مفيدة للسفر: "Could you show me the way to...?" (هل يمكنك إرشادي إلى...؟).',
  },
  {
    pattern: /شغل|عمل|وظيفة|مكتب|اجتماع/i,
    en: 'I work on daily tasks and collaborate closely with my team.',
    arTip: 'في محادثات العمل استخدم جملاً واضحة مثل: "Let me check and get back to you."',
  },
  {
    pattern: /قهوة|مطعم|أكل|طلب|سعر|بكم/i,
    en: 'Could I have a medium iced coffee, please? How much is it?',
    arTip: 'للّباقة في الطلب استخدم دائماً "Could I have..." أو "I would like..." بدل "Give me".',
  },
];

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
      ? `أنجزت ${metrics.completedTasks} من ${metrics.totalTasks} مهمة (${metrics.completionPct}٪) حتى الآن يا ${userName}.`
      : `نحن في بداية خطتك الشخصية (${metrics.totalTasks} مهمة مخصصة لمستواك ${state.settings.currentLevel}).`;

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
        `أهلاً يا ${userName}! راجعت جملتك وإليك الصياغة الطبيعية الصحيحة:`,
        `✅ ${cleanedSentence}`,
        '',
        explanations,
        '',
        'Now try saying this sentence aloud and write one more sentence about your day!',
      ].join('\n');
    }

    return [
      `جملتك سليمة ومفهومة جداً يا ${userName}: "${trimmed}"`,
      '💡 لتصبح الجملة أكثر طبيعية، جرب إضافة رابط بسيط مثل "Actually," أو "In my opinion,". ',
      'Can you write one more sentence using a Past Simple verb (went, watched, learned)?',
    ].join('\n');
  }

  if (mode === 'lesson_quiz') {
    const activeDay = state.tasks.find((t) => t.status !== 'completed')?.dayIndex ?? 1;
    const dayQuiz = QUIZZES.find((q) => q.dayHint === activeDay) ?? QUIZZES[0];
    const sampleQuestion = dayQuiz?.questions[0];

    if (sampleQuestion) {
      const enSnippet = sampleQuestion.promptEn ?? sampleQuestion.promptAr;
      return [
        `تحدي سريع لك يا ${userName} (${lessonLabel || dayQuiz.titleAr}):`,
        `${enSnippet}`,
        sampleQuestion.type === 'mcq'
          ? `Options: ${sampleQuestion.options.map((opt, i) => `${i + 1}) ${opt}`).join(' | ')}`
          : 'Write your full English answer below and I will grade it!',
        `💡 تلميح بالعربي: ${sampleQuestion.hintAr ?? sampleQuestion.promptAr}`,
      ].join('\n');
    }
  }

  if (mode === 'roleplay') {
    if (/coffee|cafe|wifi|wi-fi|قهوة|مقهى/i.test(trimmed)) {
      return [
        `☕ Welcome to Sunny Café, ${userName}! What can I get for you today? Hot or iced?`,
        '',
        '💡 جرب الرد بـ: "Could I have a medium iced latte, please? Also, what is the Wi-Fi password?"',
      ].join('\n');
    }
    if (/airport|flight|passport|ticket|hotel|مطار|فندق|سفر/i.test(trimmed)) {
      return [
        `✈️ Good morning, ${userName}! May I see your passport and boarding pass, please?`,
        '',
        '💡 جرب الرد بـ: "Sure, here you go. I only have one carry-on bag."',
      ].join('\n');
    }
    return [
      `🤝 Hi ${userName}! Nice to meet you. Tell me briefly: what did you do today, and what is your favorite hobby?`,
      '',
      `💡 تلميح: ابدأ بـ "Today I..." ثم "In my free time, I enjoy...". (${progressNote})`,
    ].join('\n');
  }

  // Handle Arabic queries cleanly
  if (/[\u0600-\u06FF]/.test(trimmed)) {
    for (const item of ARABIC_TO_ENGLISH_PHRASEBOOK) {
      if (item.pattern.test(trimmed)) {
        return [
          `ممتاز يا ${userName}! إليك تعبيراً إنجليزياً عملياً يناسب سؤالك:`,
          `${item.en}`,
          `💡 ${item.arTip}`,
          'Try repeating that sentence aloud and sending your own version in English!',
        ].join('\n');
      }
    }
  }

  if (/hello|hi|hey|good morning|good evening|مرحبا|اهلا|السلام/i.test(trimmed)) {
    return [
      `Hello ${userName}! Great to study with you today. How is your energy right now, and what English phrase did you learn today?`,
      '',
      `📌 ${progressNote}${lessonLabel ? ` (تركيزنا: ${lessonLabel})` : ''}`,
    ].join('\n');
  }

  if (/introduce|myself|hossam|my name/i.test(trimmed)) {
    return [
      `Great start, ${userName}! Here is a smooth natural version you can practice:`,
      `"Hi, I'm Hossam. I'm currently improving my English (${state.settings.currentLevel}) and I enjoy practicing daily conversations."`,
      '',
      'What topics do you enjoy talking about most in English?',
    ].join('\n');
  }

  return [
    `Nice effort, ${userName}! I understood your message: "${trimmed}".`,
    'Let us practice one step deeper: try adding a reason using "because..." or tell me what you did yesterday using Past Simple.',
    '',
    `📊 ${progressNote}${lessonLabel ? `\n🎯 درسنا الحالي: ${lessonLabel}` : ''}`,
  ].join('\n');
}

interface ParsedProxyPayload {
  reply: string;
  provider?: AiProviderId;
  model?: string;
}

function extractReplyFromCompletionJson(payload: unknown): ParsedProxyPayload {
  if (!payload || typeof payload !== 'object') {
    return { reply: '' };
  }
  const obj = payload as Record<string, unknown>;
  const provider =
    typeof obj.provider === 'string' ? (obj.provider as AiProviderId) : undefined;
  const model = typeof obj.model === 'string' ? obj.model : undefined;

  if (typeof obj.reply === 'string' && obj.reply.trim()) {
    return { reply: obj.reply.trim(), provider, model };
  }
  const choices = Array.isArray(obj.choices) ? obj.choices : [];
  if (choices.length > 0 && choices[0] && typeof choices[0] === 'object') {
    const first = choices[0] as Record<string, unknown>;
    const msg =
      first.message && typeof first.message === 'object'
        ? (first.message as Record<string, unknown>)
        : null;
    if (msg && typeof msg.content === 'string' && msg.content.trim()) {
      return { reply: msg.content.trim(), provider, model };
    }
  }
  return { reply: '', provider, model };
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number = 14000,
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
  providerId: Exclude<AiProviderId, 'local' | 'auto'>,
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
        temperature: 0.65,
        max_tokens: 1200,
        stream: false,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    const parsed = extractReplyFromCompletionJson(data);
    return parsed.reply || null;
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
): Promise<ParsedProxyPayload | null> {
  try {
    const res = await fetchWithTimeout(fetchImpl, '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: providerId,
        model,
        apiKey: apiKey?.trim() || undefined,
        messages,
        temperature: 0.65,
        max_tokens: 1200,
      }),
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return null;
    const data = (await res.json()) as Record<string, unknown>;
    if (data.ok === false) return null;
    const parsed = extractReplyFromCompletionJson(data);
    return parsed.reply ? parsed : null;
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
    .slice(-10)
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
    options.providerIdOverride ?? aiSettings.providerId ?? 'auto';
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

  // 1. Try selected provider (direct browser CORS if supported & non-auto, or /api/chat cascade)
  if (requestedProviderId !== 'auto' && providerInfo.supportsBrowserCors) {
    const directReply = await tryDirectBrowserCall(
      requestedProviderId,
      requestedModel,
      apiKey,
      messages,
      fetchImpl,
    );
    if (directReply) {
      return {
        ok: true,
        reply: directReply,
        providerId: requestedProviderId,
        model: requestedModel,
        usedFallback: false,
        assistantMessage: createAssistantMsg(
          directReply,
          requestedProviderId,
          requestedModel,
          false,
        ),
      };
    }
  }

  if (
    requestedProviderId === 'auto' ||
    !providerInfo.requiresKey ||
    Boolean(apiKey?.trim()) ||
    !providerInfo.supportsBrowserCors
  ) {
    const proxyRes = await tryProxyApiCall(
      requestedProviderId,
      requestedModel,
      apiKey,
      messages,
      fetchImpl,
    );
    if (proxyRes?.reply) {
      const actualProvider = proxyRes.provider ?? requestedProviderId;
      const actualModel = proxyRes.model ?? requestedModel;
      return {
        ok: true,
        reply: proxyRes.reply,
        providerId: actualProvider,
        model: actualModel,
        usedFallback: false,
        assistantMessage: createAssistantMsg(
          proxyRes.reply,
          actualProvider,
          actualModel,
          false,
        ),
      };
    }
  }

  // 2. If an explicit key-provider or specific provider failed, cascade through /api/chat 'auto' + direct OVHcloud
  if (requestedProviderId !== 'auto') {
    const autoProxyRes = await tryProxyApiCall(
      'auto',
      'kilo-auto/free',
      undefined,
      messages,
      fetchImpl,
    );
    if (autoProxyRes?.reply) {
      const actualProvider = autoProxyRes.provider ?? 'kilo';
      const actualModel = autoProxyRes.model ?? 'kilo-auto/free';
      const notice = `تعذر الوصول إلى ${providerInfo.nameEn} حالياً، فتم التحويل تلقائياً إلى الموديل المجاني (${actualModel}).`;
      return {
        ok: true,
        reply: autoProxyRes.reply,
        providerId: actualProvider,
        model: actualModel,
        usedFallback: true,
        fallbackNoticeAr: notice,
        assistantMessage: createAssistantMsg(
          autoProxyRes.reply,
          actualProvider,
          actualModel,
          true,
        ),
      };
    }
  }

  // Try direct OVHcloud Qwen3.8-27B as client-side CORS fallback
  const ovhModel = getAiProviderById('ovhcloud').defaultModel;
  const ovhDirect = await tryDirectBrowserCall(
    'ovhcloud',
    ovhModel,
    undefined,
    messages,
    fetchImpl,
  );
  if (ovhDirect) {
    const notice =
      requestedProviderId === 'auto'
        ? undefined
        : `تم التحويل مؤقتاً إلى OVHcloud (${ovhModel}) المجاني لضمان استمرار المحادثة.`;
    return {
      ok: true,
      reply: ovhDirect,
      providerId: 'ovhcloud',
      model: ovhModel,
      usedFallback: requestedProviderId !== 'auto',
      fallbackNoticeAr: notice,
      assistantMessage: createAssistantMsg(
        ovhDirect,
        'ovhcloud',
        ovhModel,
        requestedProviderId !== 'auto',
      ),
    };
  }

  // 3. Final safety net: Built-in Offline English Coach
  const localReply = generateLocalCoachReply({
    message: options.userMessage,
    state: options.state,
    mode: options.mode,
    lessonContext: options.lessonContext,
  });
  const missingKeyNote =
    providerInfo.requiresKey && !apiKey?.trim()
      ? `لم يتم إدخال مفتاح API لـ ${providerInfo.nameEn} بعد، وتعذر الوصول للمزودات المجانية — لذا استجاب لك المدرب الذكي المدمج فوراً.`
      : `المزودات المجانية مشغولة حالياً أو الإنترنت منقطع — استجاب لك المدرب الذكي المدمج فوراً يا حسام.`;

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
      content: 'You are a concise English tutor for Hossam. Reply in one short friendly English sentence.',
    },
    { role: 'user', content: 'Say hello to Hossam in 5 words.' },
  ];

  const direct =
    providerId !== 'auto' && provider.supportsBrowserCors
      ? await tryDirectBrowserCall(providerId, chosenModel, apiKey, pingMessages, impl)
      : null;
  if (direct) {
    return {
      ok: true,
      providerId,
      model: chosenModel,
      replyPreview: direct,
    };
  }

  const proxyRes = await tryProxyApiCall(providerId, chosenModel, apiKey, pingMessages, impl);
  if (proxyRes?.reply) {
    return {
      ok: true,
      providerId: proxyRes.provider ?? providerId,
      model: proxyRes.model ?? chosenModel,
      replyPreview: proxyRes.reply,
    };
  }

  return {
    ok: false,
    providerId,
    model: chosenModel,
    errorAr: `تعذر الاتصال بـ ${provider.nameEn}. تحقق من المفتاح أو جرب "الموجه الذكي المجاني Auto".`,
  };
}

export { AI_PROVIDERS };
