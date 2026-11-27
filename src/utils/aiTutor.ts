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
import {
  evaluateSpokenTranscript,
  normalizeSpeechWords,
} from '@/utils/audio';
import { getScheduleMetrics } from '@/utils/scheduler';
import type {
  AiChatMessage,
  AiLessonVerification,
  AiProviderId,
  AiTutorMode,
  AppState,
  InteractiveLesson,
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

export interface VerifyStudentAnswerOptions {
  lesson: InteractiveLesson;
  studentAnswerEn: string;
  mode?: 'text' | 'speech' | AiTutorMode;
  state: AppState;
  fetchFn?: typeof fetch;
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
    pattern: /\b(i|we|you|they|he|she)\s+(?:am|is|are)\s+(?:go|goes|play|plays|like|likes|want|wants|love|loves|need|needs|live|lives|have|has)\b/i,
    wrongExample: 'I am go / I am live / I am like',
    fixedExample: 'I go / I live / I like (بدون am/is/are)',
    explanationAr:
      'مع الأفعال الأساسية في الحاضر لا نستخدم verb to be (am/is/are) إلا إذا أضفنا ing للاستمرار.',
  },
  {
    pattern: /\bmy\s+name\s+(?!is\b|'s\b)[a-z]+\b/i,
    wrongExample: 'My name Hossam',
    fixedExample: 'My name is Hossam',
    explanationAr:
      'في الإنجليزية لا نخفي الفعل المساعد "is" في الجملة الاسمية؛ نقول My name is ...',
  },
  {
    pattern: /\bi\s+very\s+(?:like|love|want|enjoy)\b/i,
    wrongExample: 'I very like...',
    fixedExample: 'I really like... / I like ... very much',
    explanationAr:
      'لا نضع very مباشرة قبل الأفعال like/love؛ نستخدم really قبل الفعل أو very much في نهاية الجملة.',
  },
  {
    pattern: /\b(he|she)\s+(?:go|work|like|live|play|want|need|have)\b/i,
    wrongExample: 'He work / She like',
    fixedExample: 'He works / She likes / He has',
    explanationAr:
      'في المضارع البسيط مع he و she نضيف s أو es للفعل (مثل works / goes / likes) ومع have نستخدم has.',
  },
  {
    pattern: /\bwant\s+(?:learn|improve|speak|go|work|practice|travel|study)\b/i,
    wrongExample: 'want learn / want speak',
    fixedExample: 'want to learn / want to speak',
    explanationAr:
      'بعد الفعل want نضع دائماً to قبل الفعل الثاني: I want to learn English.',
  },
  {
    pattern: /\b(?:can|will|should|must)\s+to\s+[a-z]+\b/i,
    wrongExample: 'can to speak / will to go',
    fixedExample: 'can speak / will go (بدون to)',
    explanationAr:
      'الأفعال الناقصة مثل can و will يأتي بعدها الفعل في المصدر مباشرة بدون to.',
  },
  {
    pattern: /\b(?:i|we|you|they)\s+going\s+to\b/i,
    wrongExample: 'I going to...',
    fixedExample: 'I am going to...',
    explanationAr:
      'في صيغة المستقبل going to نحتاج إلى am / is / are قبل going: مثل I am going to practice.',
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
    `Hossam's real work domains: Trading & Gold (XAUUSD, SMC, liquidity sweeps, backtesting, drawdown %, risk-to-reward 1:3), AI & LLMs (prompts, context window, tokens, temperature, latency, RAG/embeddings), Programming (Python, FastAPI, React, TypeScript, SQL/Supabase, RLS, Git, API endpoints), and Networking/Security (Linux VPS, SSH, Docker, Nginx, Cloudflare WAF/SSL, UFW firewalls, uptime %).`,
    `When Hossam asks about percentages, decimals, metrics, or any of his work domains, teach him practical short English phrases, correct percentage reading (e.g., 2.5% = "two point five percent", never "percents"), and Arabic explanations he can use directly in charts, prompts, logs, and meetings.`,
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
  fixed = fixed.replace(/\bI\s+am\s+work\b/gi, 'I work');
  fixed = fixed.replace(
    /\b(I|we|you|they)\s+(?:am|are)\s+(go|play|like|want|love|need|live|have)\b/gi,
    '$1 $2',
  );
  fixed = fixed.replace(/\bmy\s+name\s+(?!is\b|'s\b)([a-z]+)/gi, 'My name is $1');
  fixed = fixed.replace(/\bi\s+very\s+(like|love|want|enjoy)\b/gi, 'I really $1');
  fixed = fixed.replace(/\b(he|she)\s+have\b/gi, '$1 has');
  fixed = fixed.replace(/\b(he|she)\s+(work|like|live|play|want|need)\b/gi, '$1 $2s');
  fixed = fixed.replace(/\b(he|she)\s+go\b/gi, '$1 goes');
  fixed = fixed.replace(/\bwant\s+(learn|improve|speak|go|work|practice|travel|study)\b/gi, 'want to $1');
  fixed = fixed.replace(/\b(can|will|should|must)\s+to\s+([a-z]+)\b/gi, '$1 $2');
  fixed = fixed.replace(/\bI\s+going\s+to\b/gi, 'I am going to');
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
    pattern: /نسبة|مئوية|%|percent|decimal|عشري|كسر|ratio|1:3/i,
    en: 'Our win rate rose by 12.5% to 68%, while max drawdown stayed at 0.5% per trade.',
    arTip: 'قاعدة النسبة: 0.5% تُقرأ "zero point five percent"، والـ 12.5% "twelve point five percent" (بدون s في percent). للتغيير نستخدم increased by / dropped by.',
  },
  {
    pattern: /تداول|ذهب|xau|gold|smc|سيولة|drawdown|backtest|صفقة|وقف|مخاطرة|سبريد/i,
    en: 'I entered XAUUSD long after a liquidity sweep with 1% risk and a 1:3 risk-to-reward ratio.',
    arTip: 'مصطلحات التداول الأساسية: Liquidity Sweep (سحب السيولة)، Drawdown (التراجع)، Risk-to-Reward 1:3 (العائد للمخاطرة)، Slippage (الانزلاق السعري).',
  },
  {
    pattern: /\bai\b|ذكاء اصطناعي|prompt|أمر|token|llm|rag|hallucin|model|موديل/i,
    en: 'Keep prompts concise, set temperature to 0.2, and return valid JSON within the context window.',
    arTip: 'لغة الـ AI اليومية: Prompt (أمر التوجيه)، Context Window (نافذة السياق)، Hallucination (هلوسة النموذج)، Inference Latency (زمن الاستجابة).',
  },
  {
    pattern: /برمجة|كود|python|fastapi|react|typescript|sql|supabase|api|endpoint|git|rls|باك/i,
    en: 'The FastAPI endpoint handles async JSON payloads, enforces Row-Level Security, and passed 100% of unit tests.',
    arTip: 'مصطلحات البرمجة: Endpoint (نقطة النهاية)، Payload (حزمة البيانات)، Edge Cases (الحالات الحدية)، Schema Migration (ترحيل الجداول).',
  },
  {
    pattern: /شبكات|سيرفر|docker|nginx|cloudflare|vps|ssh|firewall|ufw|ssl|uptime|port|502/i,
    en: 'Nginx returned a 502 error on port 8000, so we checked Docker logs and verified 99.9% uptime behind Cloudflare.',
    arTip: 'مصطلحات السيرفرات والشبكات: Reverse Proxy (بروكسي عكسي)، Uptime 99.9% (نسبة التشغيل)، Firewall Rule (قاعدة جدار ناري)، Packet Loss (فقد الحزم).',
  },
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

  // Handle work-domain queries in English or Arabic directly
  for (const item of ARABIC_TO_ENGLISH_PHRASEBOOK.slice(0, 5)) {
    if (item.pattern.test(trimmed)) {
      return [
        `💼 ممتاز يا ${userName}! إليك جملة عملية لمجال عملك:`,
        `"${item.en}"`,
        `💡 ${item.arTip}`,
        'حاول نطق الجملة أو تعديل الأرقام لتعبر عن مشروعك اليوم!',
      ].join('\n');
    }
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
  callConfig?: { temperature?: number; maxTokens?: number },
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
        temperature: callConfig?.temperature ?? 0.65,
        max_tokens: callConfig?.maxTokens ?? 1200,
      }),
    });
    if (!res.ok) return null;
    const contentType = res.headers?.get?.('content-type') ?? 'application/json';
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

function parseAiVerificationPayload(
  rawReply: string,
  lesson: InteractiveLesson,
  studentAnswerEn: string,
): AiLessonVerification | null {
  const withoutThink = rawReply.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidateBlock = fencedMatch ? fencedMatch[1].trim() : withoutThink;

  const firstBrace = candidateBlock.indexOf('{');
  const lastBrace = candidateBlock.lastIndexOf('}');

  let parsedObj: Record<string, unknown> | null = null;
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const jsonSlice = candidateBlock
      .slice(firstBrace, lastBrace + 1)
      .replace(/,\s*([}\]])/g, '$1');
    try {
      const candidate = JSON.parse(jsonSlice) as unknown;
      if (candidate && typeof candidate === 'object') {
        parsedObj = candidate as Record<string, unknown>;
      }
    } catch {
      parsedObj = null;
    }
  }

  let scorePct: number | null = null;
  let passedHint: boolean | null = null;
  let feedbackAr = '';
  let correctedEn = '';

  if (parsedObj) {
    const rawScore = parsedObj.scorePct ?? parsedObj.score;
    if (typeof rawScore === 'number' && Number.isFinite(rawScore)) {
      scorePct = rawScore;
    } else if (typeof rawScore === 'string') {
      const num = Number.parseFloat(rawScore.replace(/%/g, '').trim());
      if (Number.isFinite(num)) scorePct = num;
    }
    if (typeof parsedObj.passed === 'boolean') {
      passedHint = parsedObj.passed;
    }
    if (typeof parsedObj.feedbackAr === 'string') {
      feedbackAr = parsedObj.feedbackAr.trim();
    }
    if (typeof parsedObj.correctedEn === 'string') {
      correctedEn = parsedObj.correctedEn.trim();
    }
  } else {
    // Fallback regex extraction if an upstream model slightly broke JSON quotes
    const scoreMatch = withoutThink.match(/"?(?:scorePct|score)"?\s*:\s*"?(\d{1,3})/i);
    const passedMatch = withoutThink.match(/"?passed"?\s*:\s*(true|false)/i);
    const feedbackMatch = withoutThink.match(/"?feedbackAr"?\s*:\s*"([^"]+)"/i);
    const correctedMatch = withoutThink.match(/"?correctedEn"?\s*:\s*"([^"]+)"/i);
    if (scoreMatch) {
      scorePct = Number.parseInt(scoreMatch[1], 10);
    }
    if (passedMatch) {
      passedHint = passedMatch[1].toLowerCase() === 'true';
    }
    if (feedbackMatch) {
      feedbackAr = feedbackMatch[1].trim();
    }
    if (correctedMatch) {
      correctedEn = correctedMatch[1].trim();
    }
  }

  if (scorePct === null && passedHint === null) {
    return null;
  }

  const normalizedScore = Math.round(
    Math.min(100, Math.max(0, scorePct ?? (passedHint ? 84 : 48))),
  );
  const passed = normalizedScore >= 70;
  const fallbackCorrected =
    lesson.aiVerificationSampleEn || lesson.correctFormEn || studentAnswerEn;

  return {
    lessonId: lesson.id,
    passed,
    scorePct: normalizedScore,
    feedbackAr:
      feedbackAr ||
      (passed
        ? `ممتاز يا حسام! أجبت بنجاح (${normalizedScore}٪) على اختبار درس "${lesson.titleAr}".`
        : `محاولة جيدة (${normalizedScore}٪)، راجع التصحيح الإنجليزي وأعد الإرسال لتجاوز 70٪.`),
    correctedEn: correctedEn || fallbackCorrected,
    studentAnswerEn,
    verifiedAt: new Date().toISOString(),
  };
}

const ENGLISH_STRUCTURE_MARKERS = new Set([
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'our',
  'am', 'is', 'are', 'was', 'were', 'be', 'do', 'does', 'did', 'have', 'has', 'had',
  'can', 'could', 'will', 'would', 'should', 'want', 'like', 'love', 'live', 'work',
  'go', 'went', 'study', 'studied', 'learn', 'learned', 'practice', 'practiced',
  'hello', 'hi', 'hey', 'good', 'morning', 'evening', 'please', 'thank', 'thanks',
  'sorry', 'excuse', 'name', 'yes', 'no', 'not', 'a', 'an', 'the', 'in', 'on', 'at',
  'for', 'since', 'from', 'to', 'with', 'and', 'but', 'because', 'however', 'opinion',
  'this', 'that', 'these', 'those', 'there', 'here', 'going', 'meet', 'nice',
]);

function looksLikeNonEnglishGibberish(words: string[]): boolean {
  if (words.length === 0) return true;
  const longWords = words.filter((w) => w.length >= 3 && !/^\d+$/.test(w));
  if (longWords.length === 0) return false;
  const badWords = longWords.filter(
    (w) => !/[aeiouy]/i.test(w) || /(.)\1{3,}/i.test(w),
  );
  return badWords.length / longWords.length > 0.5;
}

function gradeStudentAnswerLocally(
  lesson: InteractiveLesson,
  studentAnswerEn: string,
): AiLessonVerification {
  const trimmed = studentAnswerEn.trim();
  const sampleFallback =
    lesson.aiVerificationSampleEn || lesson.correctFormEn || trimmed;
  const verifiedAt = new Date().toISOString();

  if (!trimmed) {
    return {
      lessonId: lesson.id,
      passed: false,
      scorePct: 0,
      feedbackAr: 'اكتب أو انطق إجابتك بالإنجليزية أولاً ليقوم المعلم الذكي بتقييمها.',
      correctedEn: sampleFallback,
      studentAnswerEn: trimmed,
      verifiedAt,
    };
  }

  if (!/[a-zA-Z]/.test(trimmed)) {
    return {
      lessonId: lesson.id,
      passed: false,
      scorePct: 15,
      feedbackAr:
        'أحسنت المحاولة، لكن اختبار التخرج من الدرس يتطلب كتابة الإجابة باللغة الإنجليزية.',
      correctedEn: sampleFallback,
      studentAnswerEn: trimmed,
      verifiedAt,
    };
  }

  const studentWords = normalizeSpeechWords(trimmed);
  if (looksLikeNonEnglishGibberish(studentWords)) {
    return {
      lessonId: lesson.id,
      passed: false,
      scorePct: 18,
      feedbackAr:
        'النص المدخل لا يبدو كجملة إنجليزية مفهومة. استمع للنموذج المساعد واكتب جملة إنجليزية واضحة.',
      correctedEn: sampleFallback,
      studentAnswerEn: trimmed,
      verifiedAt,
    };
  }

  const grammarHits = detectGrammarCorrections(trimmed);
  const normalizedMistake = normalizeSpeechWords(lesson.commonMistakeEn).join(' ');
  const normalizedStudent = studentWords.join(' ');
  const matchesCommonMistake =
    Boolean(normalizedMistake) &&
    normalizedMistake.split(' ').length >= 2 &&
    (normalizedStudent.includes(normalizedMistake) ||
      evaluateSpokenTranscript(lesson.commonMistakeEn, trimmed).accuracyPct >= 85) &&
    evaluateSpokenTranscript(lesson.correctFormEn, trimmed).accuracyPct < 90;

  const candidateTargets = [
    lesson.aiVerificationSampleEn,
    lesson.correctFormEn,
    lesson.dictationSentenceEn,
    ...lesson.speakingPhrases.map((p) => p.en),
  ].filter(Boolean);

  const bestSimilarity = Math.max(
    ...candidateTargets.map(
      (target) => evaluateSpokenTranscript(target, trimmed).accuracyPct,
    ),
    0,
  );

  const lessonKeywordPool = new Set(
    [
      lesson.aiVerificationSampleEn,
      lesson.correctFormEn,
      lesson.aiVerificationPromptEn,
      lesson.dictationSentenceEn,
      ...lesson.vocabCards.map((v) => `${v.wordEn} ${v.exampleEn}`),
      ...lesson.speakingPhrases.map((p) => p.en),
    ]
      .flatMap((chunk) => normalizeSpeechWords(chunk))
      .filter((w) => w.length >= 2 || w === 'a' || w === 'i'),
  );

  const matchedConceptCount = new Set(
    studentWords.filter((w) => lessonKeywordPool.has(w)),
  ).size;
  const hasEnglishStructure = studentWords.some((w) =>
    ENGLISH_STRUCTURE_MARKERS.has(w),
  );

  const wordCount = studentWords.length;
  const lengthScore =
    wordCount >= 6
      ? 32
      : wordCount >= 4
        ? 28
        : wordCount === 3
          ? 22
          : wordCount === 2
            ? 14
            : 6;
  const similarityScore = Math.round(bestSimilarity * 0.38);
  const conceptDenominator = Math.max(2, Math.min(4, wordCount));
  const conceptScore = Math.round(
    Math.min(1, matchedConceptCount / conceptDenominator) * 20,
  );
  const structureBonus =
    hasEnglishStructure && wordCount >= 3 ? 16 : hasEnglishStructure ? 8 : 0;
  const penalty = grammarHits.length * 22 + (matchesCommonMistake ? 26 : 0);

  let rawScore =
    lengthScore + similarityScore + conceptScore + structureBonus - penalty;

  if (grammarHits.length > 0 || matchesCommonMistake) {
    rawScore = Math.min(rawScore, 64);
  }
  if (wordCount < 3 && bestSimilarity < 80) {
    rawScore = Math.min(rawScore, 55);
  }

  const scorePct = Math.round(Math.min(98, Math.max(12, rawScore)));
  const passed = scorePct >= 70;

  let correctedEn = sampleFallback;
  if (grammarHits.length > 0) {
    const fixed = buildAutoCorrectedText(trimmed);
    correctedEn = fixed !== trimmed ? fixed : sampleFallback;
  } else if (passed) {
    const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    correctedEn = /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
  }

  let feedbackAr = '';
  if (grammarHits.length > 0) {
    feedbackAr = `انتبه لقاعدة القواعد: ${grammarHits[0].explanationAr} جرّب الجملة المصححة ثم أعد الإرسال.`;
  } else if (matchesCommonMistake) {
    feedbackAr = `وقعت في الخطأ الشائع لهذا الدرس (${lesson.commonMistakeEn}). الصيغة الصحيحة هي: ${lesson.correctFormEn}.`;
  } else if (wordCount < 3 && !passed) {
    feedbackAr =
      'إجابتك قصيرة جداً. اكتب جملة إنجليزية كاملة من ٣ كلمات على الأقل تناسب السؤال.';
  } else if (passed) {
    feedbackAr = `ممتاز يا حسام! إجابتك سليمة ومرتبطة بدرس "${lesson.titleAr}" وحققت ${scorePct}٪ (تم اجتياز بوابة الدرس بنجاح).`;
  } else {
    feedbackAr = `محاولة جيدة (${scorePct}٪)، لكن نحتاج لتوظيف قاعدة "${lesson.ruleTitleAr}" بشكل أوضح. راجع المثال المقترح وحاول مجدداً.`;
  }

  return {
    lessonId: lesson.id,
    passed,
    scorePct,
    feedbackAr,
    correctedEn,
    studentAnswerEn: trimmed,
    verifiedAt,
  };
}

export async function verifyStudentAnswerWithAi(
  options: VerifyStudentAnswerOptions,
): Promise<AiLessonVerification> {
  const { lesson, studentAnswerEn, state, mode = 'text', fetchFn } = options;
  const trimmedAnswer = studentAnswerEn.trim();

  if (!trimmedAnswer || !/[a-zA-Z]/.test(trimmedAnswer)) {
    return gradeStudentAnswerLocally(lesson, trimmedAnswer);
  }

  const aiSettings = state.settings.aiTutor ?? DEFAULT_AI_TUTOR_SETTINGS;
  const configuredProviderId = aiSettings.providerId ?? 'auto';
  const fetchImpl = fetchFn ?? globalThis.fetch;

  if (configuredProviderId === 'local' || typeof fetchImpl !== 'function') {
    return gradeStudentAnswerLocally(lesson, trimmedAnswer);
  }

  const providerInfo = getAiProviderById(configuredProviderId);
  const apiKey = aiSettings.apiKeys?.[configuredProviderId];
  const proxyProvider: Exclude<AiProviderId, 'local'> =
    providerInfo.requiresKey && !apiKey?.trim()
      ? 'auto'
      : configuredProviderId;
  const chosenModel =
    proxyProvider === configuredProviderId && aiSettings.model?.trim()
      ? aiSettings.model.trim()
      : getAiProviderById(proxyProvider).defaultModel;

  const gradingMessages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }> = [
    {
      role: 'system',
      content: [
        'You are Hossam’s encouraging yet accurate English lesson examiner.',
        `Lesson (${lesson.cefrLevel ?? 'A0'}): ${lesson.titleEn} — ${lesson.titleAr}`,
        `Grammar rule: ${lesson.ruleTitleAr} | Correct pattern: "${lesson.correctFormEn}"`,
        `Common mistake to catch: "${lesson.commonMistakeEn}"`,
        `Task prompt: "${lesson.aiVerificationPromptEn}"`,
        `Reference sample: "${lesson.aiVerificationSampleEn || lesson.correctFormEn}"`,
        `Answer input mode: ${mode}`,
        'Grade Hossam’s answer and reply ONLY with valid JSON matching:',
        '{"passed": boolean, "scorePct": number, "feedbackAr": string, "correctedEn": string}',
        'Set passed = true if scorePct >= 70, else false. Give warm, concise Arabic feedback in feedbackAr and natural English in correctedEn.',
      ].join('\n'),
    },
    {
      role: 'user',
      content: `Student answer: ${trimmedAnswer}`,
    },
  ];

  const proxyRes = await tryProxyApiCall(
    proxyProvider,
    chosenModel,
    proxyProvider === configuredProviderId ? apiKey : undefined,
    gradingMessages,
    fetchImpl,
    { temperature: 0.2, maxTokens: 900 },
  );

  if (proxyRes?.reply) {
    const parsed = parseAiVerificationPayload(
      proxyRes.reply,
      lesson,
      trimmedAnswer,
    );
    if (parsed) {
      return parsed;
    }
  }

  return gradeStudentAnswerLocally(lesson, trimmedAnswer);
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
