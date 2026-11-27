import type { CefrLevel } from '@/types/coach';

export type SemanticRole = 'subject' | 'verb' | 'connector' | 'object' | 'filler';

export type WorkbookRoleplayDomain =
  | 'Airport/Cafe'
  | 'Daily Standup'
  | 'Tech Interview'
  | 'Linux/Docker Ops'
  | 'XAUUSD Analysis';

export type ConversationStrategyType =
  | 'Answer -> Add -> Ask'
  | 'Active Listening Reactions'
  | 'Natural Stalling Fillers';

export interface BrilliantDiscoveryOption {
  value: string;
  labelEn: string;
  labelAr: string;
}

export interface BrilliantDiscoveryControl {
  id: string;
  labelEn: string;
  labelAr: string;
  options: BrilliantDiscoveryOption[];
}

export interface BrilliantDiscoveryPreviewRule {
  combinationKey: string;
  outputEn: string;
  translationAr: string;
  explanationEn: string;
  explanationAr: string;
}

export interface BrilliantDiagnosticOption {
  labelEn: string;
  isCorrect: boolean;
  distractorHintEn: string;
  distractorHintAr: string;
}

export interface BrilliantDiscoveryConfig {
  conceptTitleEn: string;
  conceptTitleAr: string;
  promptEn: string;
  controls: BrilliantDiscoveryControl[];
  previewRules: BrilliantDiscoveryPreviewRule[];
  diagnosticQuestion: {
    promptEn: string;
    options: BrilliantDiagnosticOption[];
  };
}

export interface SemanticChunkToken {
  textEn: string;
  role: SemanticRole;
  literalAr: string;
}

export interface SemanticChunk {
  id: string;
  titleEn: string;
  tokens: SemanticChunkToken[];
  naturalAr: string;
  usageContextEn: string;
}

export interface DialogueLine {
  id: string;
  speaker: string;
  textEn: string;
  naturalAr: string;
  focusNoteEn?: string;
}

export interface ArabicContrastTip {
  pairLabel: string;
  tipAr: string;
  tipEn: string;
}

export interface ClickableWordItem {
  id: string;
  word: string;
  ipa: string;
  meaningAr: string;
  exampleEn: string;
  exampleAr: string;
  partOfSpeech:
    | 'noun'
    | 'verb'
    | 'adjective'
    | 'adverb'
    | 'phrase'
    | 'preposition'
    | 'pronoun'
    | 'connector';
  arabicContrastTip?: ArabicContrastTip;
}

export interface AudioClozeItem {
  id: string;
  spokenSentenceEn: string;
  maskedSentenceEn: string;
  missingWord: string;
  distractors: string[];
  meaningAr: string;
  hintEn: string;
}

export interface SentenceBuilderItem {
  id: string;
  instructionEn: string;
  targetSentenceEn: string;
  shuffledTokens: string[];
  translationAr: string;
  hintEn: string;
}

export interface BranchingChoice {
  id: string;
  textEn: string;
  quality: 'optimal' | 'acceptable' | 'suboptimal';
  reactionEn: string;
  gentleCoachNoteAr: string;
  gentleCoachNoteEn: string;
  nextTurnId?: string;
}

export interface BranchingTurn {
  id: string;
  partnerPromptEn: string;
  choices: BranchingChoice[];
}

export interface BranchingDialogueTree {
  id: string;
  partnerName: string;
  partnerRoleEn: string;
  openingMessageEn: string;
  turns: BranchingTurn[];
}

export interface PimsleurRecallPrompt {
  id: string;
  scenarioEn: string;
  startCheckpointEn: string;
  delayedRecallPromptEn: string;
  targetResponseEn: string;
  keyPhrasesToInclude: string[];
  coachReminderAr: string;
}

export interface ConversationStrategyGuide {
  primaryStrategyName: ConversationStrategyType;
  titleEn: string;
  titleAr: string;
  stepsEn: string[];
  stepsAr: string[];
  starterPhrases: Array<{ en: string; ar: string; whenToUseEn: string }>;
  activeListeningReactions: string[];
  stallingFillers: string[];
}

export interface RoleplayMission {
  domainTag: WorkbookRoleplayDomain;
  titleEn: string;
  titleAr: string;
  missionGoalEn: string;
  missionGoalAr: string;
  openingLineEn: string;
  successCriteriaEn: string[];
  modelExchangeEn: Array<{ speaker: 'Partner' | 'Hossam'; lineEn: string }>;
}

export interface YouGlishTargetPhrase {
  phrase: string;
  focusNoteEn: string;
  focusNoteAr: string;
  url: string;
}

export interface InteractiveWorkbook {
  lessonId: string;
  orderIndex: number;
  cefrLevel: CefrLevel;
  titleEn: string;
  titleAr: string;
  estimatedMinutes: number;
  coreGoalEn: string;
  coreGoalAr: string;
  grammarSummary: {
    ruleTitleEn: string;
    ruleTitleAr: string;
    explanationEn: string;
    explanationAr: string;
    formulaPattern: string;
    examples: Array<{ en: string; ar: string; highlightEn: string }>;
    commonMistake: {
      wrongEn: string;
      correctEn: string;
      whyEn: string;
      whyAr: string;
    };
  };
  brilliantDiscovery: BrilliantDiscoveryConfig;
  semanticChunks: SemanticChunk[];
  dialogueScript: {
    sceneTitleEn: string;
    sceneTitleAr: string;
    participants: string[];
    lines: DialogueLine[];
  };
  clickableWordBank: ClickableWordItem[];
  audioClozeItems: AudioClozeItem[];
  sentenceBuilderItems: SentenceBuilderItem[];
  branchingDialogue: BranchingDialogueTree;
  pimsleurRecallPrompt: PimsleurRecallPrompt;
  conversationStrategy: ConversationStrategyGuide;
  roleplayMission: RoleplayMission;
  youglishPhrases: YouGlishTargetPhrase[];
}

export function buildWorkbookYouGlishUrl(phrase: string): string {
  return `https://youglish.com/pronounce/${encodeURIComponent(phrase.trim())}/english`;
}

function makeYouGlishPhrase(
  phrase: string,
  focusNoteEn: string,
  focusNoteAr: string,
): YouGlishTargetPhrase {
  return {
    phrase,
    focusNoteEn,
    focusNoteAr,
    url: buildWorkbookYouGlishUrl(phrase),
  };
}

export const INTERACTIVE_WORKBOOKS: InteractiveWorkbook[] = [
  // =========================================================================
  // LESSON 1 (A0) — Alphabet A-Z, Vowels & First Greetings
  // =========================================================================
  {
    lessonId: 'lesson-1-alphabet-greetings',
    orderIndex: 1,
    cefrLevel: 'A0',
    titleEn: 'Workbook 1: Alphabet Sounds, Vowels & Confident First Greetings',
    titleAr: 'كراسة الدرس ١: أصوات الحروف المتحركة وأول تحية واثقة',
    estimatedMinutes: 18,
    coreGoalEn:
      'Separate English vowels from consonants, hear aspirated /p/ vs /b/, and introduce yourself using complete "to be" greeting frames.',
    coreGoalAr:
      'التمييز بين الحروف المتحركة والساكنة ونطق /p/ مقابل /b/ وتقديم نفسك بجملة إنجليزية كاملة.',
    grammarSummary: {
      ruleTitleEn: 'Vowels + Complete Greeting Formula (Never Drop "is")',
      ruleTitleAr: 'الحروف المتحركة الخمسة + صيغة التحية الكاملة بدون حذف is',
      explanationEn:
        'English has 5 core vowels (A, E, I, O, U) and 21 consonants. Unlike Arabic nominal sentences, every English sentence requires a verb: always say "My name is..." or "I am...", never "My name Hossam".',
      explanationAr:
        'في الإنجليزية ٥ حروف متحركة أساسية (A, E, I, O, U) و٢١ حرفاً ساكناً. وبعكس الجملة الاسمية العربية، يجب وجود فعل دائماً مثل My name is أو I am.',
      formulaPattern: 'Greeting + My name is [Name] / I am [Name] + Nice to meet you!',
      examples: [
        {
          en: 'Good morning! My name is Hossam.',
          ar: 'صباح الخير! اسمي حسام.',
          highlightEn: 'My name is',
        },
        {
          en: 'Hi Sara, I am glad to meet you.',
          ar: 'أهلاً سارة، أنا سعيد بلقائك.',
          highlightEn: 'I am',
        },
        {
          en: 'A, E, I, O, and U are the five English vowels.',
          ar: 'الحروف المتحركة الخمسة في الإنجليزية هي A و E و I و O و U.',
          highlightEn: 'are',
        },
      ],
      commonMistake: {
        wrongEn: 'Hello, my name Hossam. Nice meet you.',
        correctEn: 'Hello, my name is Hossam. Nice to meet you.',
        whyEn: 'English requires the linking verb "is" after "my name" and "to" inside "Nice to meet you".',
        whyAr: 'تحتاج الجملة لفعل الربط is بعد my name، وحرف الجر to في عبارة Nice to meet you.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Greeting & Name Bridge Builder',
      conceptTitleAr: 'مختبر تركيب التحية واسمك',
      promptEn: 'Slide between time of day and introduction style to observe how the verb bridge stays present.',
      controls: [
        {
          id: 'time',
          labelEn: 'Time of Day',
          labelAr: 'وقت اليوم',
          options: [
            { value: 'morning', labelEn: 'Morning', labelAr: 'صباحاً' },
            { value: 'anytime', labelEn: 'Anytime', labelAr: 'أي وقت' },
          ],
        },
        {
          id: 'style',
          labelEn: 'Intro Pattern',
          labelAr: 'صيغة التعريف',
          options: [
            { value: 'my_name', labelEn: 'My name is...', labelAr: 'اسمي هو...' },
            { value: 'i_am', labelEn: 'I am...', labelAr: 'أنا...' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'morning+my_name',
          outputEn: 'Good morning! My name is Hossam. Nice to meet you.',
          translationAr: 'صباح الخير! اسمي حسام. تشرفت بلقائك.',
          explanationEn: '"My name" is singular, so it always locks onto "is".',
          explanationAr: 'كلمة My name مفردة فتأخذ دائماً الفعل is.',
        },
        {
          combinationKey: 'morning+i_am',
          outputEn: 'Good morning! I am Hossam. Nice to meet you.',
          translationAr: 'صباح الخير! أنا حسام. تشرفت بلقائك.',
          explanationEn: 'When using "I", switch the linking verb to "am".',
          explanationAr: 'مع الضمير I نستخدم الفعل am مباشرة.',
        },
        {
          combinationKey: 'anytime+my_name',
          outputEn: 'Hello! My name is Hossam. Nice to meet you.',
          translationAr: 'مرحباً! اسمي حسام. تشرفت بلقائك.',
          explanationEn: '"Hello" works all day and pairs cleanly with "My name is".',
          explanationAr: 'كلمة Hello مناسبة لكل الأوقات وتأتي مع My name is.',
        },
        {
          combinationKey: 'anytime+i_am',
          outputEn: 'Hi! I am Hossam. Glad to meet you.',
          translationAr: 'أهلاً! أنا حسام. سعيد بلقائك.',
          explanationEn: '"Hi! I am..." sounds warm and natural in casual introductions.',
          explanationAr: 'صيغة Hi! I am ودودة وطبيعية جداً في التعارف اليومي.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which introduction sounds complete and natural to a native listener?',
        options: [
          {
            labelEn: 'Good morning! My name Hossam.',
            isCorrect: false,
            distractorHintEn: 'Missing the linking verb "is" between "name" and "Hossam".',
            distractorHintAr: 'ينقصها الفعل المساعد is بين name و Hossam.',
          },
          {
            labelEn: 'Good morning! My name is Hossam.',
            isCorrect: true,
            distractorHintEn: 'Exact match: greeting + singular subject + linking verb "is" + name.',
            distractorHintAr: 'صحيح تماماً: تحية ثم فاعل مفرد ثم is ثم الاسم.',
          },
          {
            labelEn: 'Good morning! I is Hossam.',
            isCorrect: false,
            distractorHintEn: 'The pronoun "I" takes "am", never "is".',
            distractorHintAr: 'الضمير I يأخذ am وليس is.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l1-1',
        titleEn: 'Friendly First Introduction',
        tokens: [
          { textEn: 'Well,', role: 'filler', literalAr: 'حسناً' },
          { textEn: 'my name', role: 'subject', literalAr: 'اسمي' },
          { textEn: 'is', role: 'verb', literalAr: 'يكون' },
          { textEn: 'Hossam.', role: 'object', literalAr: 'حسام' },
        ],
        naturalAr: 'حسناً، اسمي حسام.',
        usageContextEn: 'Use when introducing yourself gently in a study group or café.',
      },
      {
        id: 'sc-l1-2',
        titleEn: 'Greeting + Connection',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'am', role: 'verb', literalAr: 'أكون' },
          { textEn: 'happy to meet you', role: 'object', literalAr: 'سعيد بلقائك' },
          { textEn: 'because', role: 'connector', literalAr: 'لأن' },
          { textEn: 'we study together.', role: 'object', literalAr: 'نحن ندرس معاً' },
        ],
        naturalAr: 'أنا سعيد بلقائك لأننا ندرس معاً.',
        usageContextEn: 'Great for welcoming a new classmate or language partner.',
      },
      {
        id: 'sc-l1-3',
        titleEn: 'Polite Morning Opener',
        tokens: [
          { textEn: 'Good morning,', role: 'filler', literalAr: 'صباح الخير' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'have', role: 'verb', literalAr: 'أملك / لدي' },
          { textEn: 'a blue pen.', role: 'object', literalAr: 'قلماً أزرق' },
        ],
        naturalAr: 'صباح الخير، لدي قلم أزرق.',
        usageContextEn: 'Notice the puffed /p/ sound in "pen".',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'First Morning Check-In at an English Workshop',
      sceneTitleAr: 'أول تعارف صباحي في ورشة لغة إنجليزية',
      participants: ['Maya', 'Hossam'],
      lines: [
        {
          id: 'dl-l1-1',
          speaker: 'Maya',
          textEn: 'Good morning! Welcome to the English studio. My name is Maya.',
          naturalAr: 'صباح الخير! أهلاً بك في استوديو الإنجليزية. اسمي مايا.',
          focusNoteEn: 'Notice "My name is" — keep "is" clear.',
        },
        {
          id: 'dl-l1-2',
          speaker: 'Hossam',
          textEn: 'Good morning, Maya! My name is Hossam. Nice to meet you.',
          naturalAr: 'صباح الخير يا مايا! اسمي حسام. تشرفت بلقائك.',
          focusNoteEn: 'Smile lightly on "meet" (/iː/) and lift tone on "you".',
        },
        {
          id: 'dl-l1-3',
          speaker: 'Maya',
          textEn: 'Nice to meet you too, Hossam! Do you have a pen and a notebook?',
          naturalAr: 'تشرفت بلقائك أيضاً يا حسام! هل معك قلم ودفتر؟',
          focusNoteEn: 'Listen for the air puff on "pen" (/p/).',
        },
        {
          id: 'dl-l1-4',
          speaker: 'Hossam',
          textEn: 'Yes, I have a black pen and a blue book. I am ready to start!',
          naturalAr: 'نعم، معي قلم أسود وكتاب أزرق. أنا مستعد للبدء!',
          focusNoteEn: 'Clean contrast between /p/ in "pen" and /b/ in "book".',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l1-1',
        word: 'pen',
        ipa: '/pen/',
        meaningAr: 'قلم حبر',
        exampleEn: 'Please put the pen on the desk.',
        exampleAr: 'من فضلك ضع القلم على المكتب.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'حرف P يخرج بدفعة هواء قوية من الشفتين بدون اهتزاز الحنجرة، عكس B في book.',
          tipEn: 'Release a clear puff of air on /p/ ("pen") so it never sounds like "Ben".',
        },
      },
      {
        id: 'wb-l1-2',
        word: 'book',
        ipa: '/bʊk/',
        meaningAr: 'كتاب',
        exampleEn: 'I read an English book every day.',
        exampleAr: 'أقرأ كتاباً إنجليزياً كل يوم.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'صوت /b/ مجهور يهز الحلق دون نفخة هواء قوية مثل /p/.',
          tipEn: 'Keep /b/ voiced in your throat without strong aspiration.',
        },
      },
      {
        id: 'wb-l1-3',
        word: 'vowel',
        ipa: '/ˈvaʊəl/',
        meaningAr: 'حرف متحرك (A, E, I, O, U)',
        exampleEn: 'Every English syllable needs a vowel sound.',
        exampleAr: 'كل مقطع إنجليزي يحتاج صوتاً متحركاً.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'في حرف V لامس الشفة السفلى بالأسنان العليا مع اهتزاز الصوت، لا تقل "فاول".',
          tipEn: 'Vibrate your bottom lip against upper teeth for /v/ in "vowel" — never /f/.',
        },
      },
      {
        id: 'wb-l1-4',
        word: 'Good morning',
        ipa: '/ɡʊd ˈmɔːrnɪŋ/',
        meaningAr: 'صباح الخير',
        exampleEn: 'Good morning! How is your day starting?',
        exampleAr: 'صباح الخير! كيف يبدأ يومك؟',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l1-5',
        word: 'Nice to meet you',
        ipa: '/naɪs tuː miːt juː/',
        meaningAr: 'تشرفت بلقائك',
        exampleEn: 'Hi Karim, nice to meet you!',
        exampleAr: 'أهلاً كريم، تشرفت بلقائك!',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l1-6',
        word: 'voice',
        ipa: '/vɔɪs/',
        meaningAr: 'صوت بشري',
        exampleEn: 'Speak with a calm, clear voice.',
        exampleAr: 'تحدث بصوت هادئ وواضح.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'ابدأ الكلمة بصوت ڤ مجهور وليس ف — جرّب نطقها بوضع إصبعك على الحنجرة.',
          tipEn: 'Buzz /v/ in "voice" so it stays distinct from voiceless /f/.',
        },
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l1-1',
        spokenSentenceEn: 'Good morning! My name is Hossam.',
        maskedSentenceEn: 'Good morning! My ___ is Hossam.',
        missingWord: 'name',
        distractors: ['book', 'vowel', 'hello'],
        meaningAr: 'صباح الخير! اسمي حسام.',
        hintEn: 'Listen for the word right after "My" when introducing yourself.',
      },
      {
        id: 'ac-l1-2',
        spokenSentenceEn: 'Hi Sara, nice to meet you!',
        maskedSentenceEn: 'Hi Sara, nice to ___ you!',
        missingWord: 'meet',
        distractors: ['read', 'name', 'pen'],
        meaningAr: 'أهلاً سارة، تشرفت بلقائك!',
        hintEn: 'This verb has a long /iː/ sound and completes the first-meeting phrase.',
      },
      {
        id: 'ac-l1-3',
        spokenSentenceEn: 'Please bring a pen and a blue book.',
        maskedSentenceEn: 'Please bring a ___ and a blue book.',
        missingWord: 'pen',
        distractors: ['Ben', 'voice', 'morning'],
        meaningAr: 'من فضلك أحضر قلماً وكتاباً أزرق.',
        hintEn: 'Listen for the sharp burst of air on /p/.',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l1-1',
        instructionEn: 'Arrange the words to introduce your name politely:',
        targetSentenceEn: 'Good morning my name is Hossam',
        shuffledTokens: ['is', 'my', 'Good', 'Hossam', 'name', 'morning'],
        translationAr: 'صباح الخير اسمي حسام.',
        hintEn: 'Start with the morning greeting, then "my name is Hossam".',
      },
      {
        id: 'sb-l1-2',
        instructionEn: 'Build a warm response after meeting someone new:',
        targetSentenceEn: 'Hello nice to meet you',
        shuffledTokens: ['you', 'to', 'Hello', 'meet', 'nice'],
        translationAr: 'مرحباً، تشرفت بلقائك.',
        hintEn: 'Begin with "Hello", then "nice to meet you".',
      },
      {
        id: 'sb-l1-3',
        instructionEn: 'State the five English vowels clearly:',
        targetSentenceEn: 'I am ready to learn English',
        shuffledTokens: ['learn', 'am', 'English', 'I', 'to', 'ready'],
        translationAr: 'أنا مستعد لتعلم الإنجليزية.',
        hintEn: 'Subject "I" + "am" + "ready to learn English".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l1',
      partnerName: 'Maya',
      partnerRoleEn: 'English Studio Host',
      openingMessageEn: 'Good morning! Welcome to Day 1. What is your name?',
      turns: [
        {
          id: 'bd-l1-t1',
          partnerPromptEn: 'Good morning! Welcome to Day 1. What is your name?',
          choices: [
            {
              id: 'bd-l1-t1-a',
              textEn: 'Good morning! My name is Hossam. Nice to meet you!',
              quality: 'optimal',
              reactionEn: 'Nice to meet you too, Hossam! Love the clear pronunciation.',
              gentleCoachNoteAr: 'ممتاز! تحية كاملة مع فعل is وعبارة ودودة.',
              gentleCoachNoteEn: 'Natural greeting, complete "is" bridge, and polite closer.',
              nextTurnId: 'bd-l1-t2',
            },
            {
              id: 'bd-l1-t1-b',
              textEn: 'Hello, I am Hossam.',
              quality: 'acceptable',
              reactionEn: 'Hello Hossam! Glad you are here today.',
              gentleCoachNoteAr: 'صحيحة ومفهومة! ويمكنك إضافة Nice to meet you لتبدو أدفأ.',
              gentleCoachNoteEn: 'Clean and grammatically right; adding "Nice to meet you" sounds warmer.',
              nextTurnId: 'bd-l1-t2',
            },
            {
              id: 'bd-l1-t1-c',
              textEn: 'Morning. My name Hossam.',
              quality: 'suboptimal',
              reactionEn: 'Oh, hi Hossam! Nice to meet you — let us add "is": "My name is Hossam."',
              gentleCoachNoteAr: 'لا تنسَ الفعل is بعد My name حتى تكتمل الجملة الإنجليزية.',
              gentleCoachNoteEn: 'Gentle fix: include "is" after "My name" so the sentence has a verb.',
              nextTurnId: 'bd-l1-t2',
            },
          ],
        },
        {
          id: 'bd-l1-t2',
          partnerPromptEn: 'Which English letters are vowels? Can you name them?',
          choices: [
            {
              id: 'bd-l1-t2-a',
              textEn: 'Yes, A, E, I, O, and U are the five vowels.',
              quality: 'optimal',
              reactionEn: 'Spot on! You got all five right away.',
              gentleCoachNoteAr: 'دقة ١٠٠٪ واستخدام سليم لفعل الجمع are.',
              gentleCoachNoteEn: 'Accurate list and plural verb "are".',
              nextTurnId: 'bd-l1-t3',
            },
            {
              id: 'bd-l1-t2-b',
              textEn: 'They are A, E, I, O, U.',
              quality: 'acceptable',
              reactionEn: 'Exactly right! Five easy vowels to remember.',
              gentleCoachNoteAr: 'إجابة صحيحة ومباشرة باستخدام They are.',
              gentleCoachNoteEn: 'Concise and accurate using "They are".',
              nextTurnId: 'bd-l1-t3',
            },
            {
              id: 'bd-l1-t2-c',
              textEn: 'Maybe B, C, D?',
              quality: 'suboptimal',
              reactionEn: 'Those are consonants! No worries — the five vowels are A, E, I, O, U.',
              gentleCoachNoteAr: 'B و C و D حروف ساكنة؛ الحروف المتحركة الخمسة هي A, E, I, O, U.',
              gentleCoachNoteEn: 'B, C, and D are consonants; vowels are A, E, I, O, U.',
              nextTurnId: 'bd-l1-t3',
            },
          ],
        },
        {
          id: 'bd-l1-t3',
          partnerPromptEn: 'Awesome! Are you ready to practice your first words out loud?',
          choices: [
            {
              id: 'bd-l1-t3-a',
              textEn: 'Yes, I am ready! By the way, how is your day going?',
              quality: 'optimal',
              reactionEn: 'It is going great, thanks for asking! Let us begin.',
              gentleCoachNoteAr: 'رائع! طبّقت استراتيجية Answer -> Add -> Ask.',
              gentleCoachNoteEn: 'Great use of Answer -> Add -> Ask to keep the chat flowing.',
            },
            {
              id: 'bd-l1-t3-b',
              textEn: 'Yes, I am ready.',
              quality: 'acceptable',
              reactionEn: 'Perfect, let us jump right in!',
              gentleCoachNoteAr: 'جملة سليمة وواضحة جداً.',
              gentleCoachNoteEn: 'Clear and grammatically solid response.',
            },
            {
              id: 'bd-l1-t3-c',
              textEn: 'Ready.',
              quality: 'suboptimal',
              reactionEn: 'Glad to hear it! Try saying the full sentence: "Yes, I am ready."',
              gentleCoachNoteAr: 'الرد بكلمة واحدة صحيح لكن الجملة الكاملة I am ready تدرب لسانك أفضل.',
              gentleCoachNoteEn: 'Try answering with a full clause ("Yes, I am ready") to build speaking muscle.',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l1',
      scenarioEn: 'You meet an international teammate for the first time at 9:00 AM.',
      startCheckpointEn: 'Say out loud: "Good morning! My name is Hossam. Nice to meet you."',
      delayedRecallPromptEn:
        'Without looking back at the dialogue, greet Maya at 9:00 AM, state your name with "is", and add a polite closing.',
      targetResponseEn: 'Good morning! My name is Hossam. Nice to meet you!',
      keyPhrasesToInclude: ['Good morning', 'My name is', 'Nice to meet you'],
      coachReminderAr: 'تأكد من نطق is بوضوح ومن نفخة الهواء في أي كلمة تبدأ بحرف P.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Answer -> Add -> Ask',
      titleEn: 'Open & Extend Your Very First Greeting (Answer -> Add -> Ask)',
      titleAr: 'استراتيجية فتح الحوار الأول (أجب ← أضف ← اسأل)',
      stepsEn: [
        'Answer directly using a complete sentence ("My name is Hossam.").',
        'Add one friendly phrase ("I am excited to learn English.").',
        'Ask a simple return question ("What is your name?" or "How are you?").',
      ],
      stepsAr: [
        'أجب بجملة كاملة تحتوي فعلاً (My name is Hossam).',
        'أضف معلومة بسيطة لطيفة (I am happy to be here).',
        'اسأل سؤالاً سهلاً ليعود الحديث إليك (What is your name?).',
      ],
      starterPhrases: [
        { en: 'Nice to meet you! What is your name?', ar: 'تشرفت بلقائك! ما اسمك؟', whenToUseEn: 'After introducing yourself' },
        { en: 'How is your day going?', ar: 'كيف يسير يومك؟', whenToUseEn: 'Warm greeting follow-up' },
      ],
      activeListeningReactions: ['Nice to meet you!', 'Glad to hear that!', 'Oh, awesome!'],
      stallingFillers: ['Well...', 'Let me see...', 'Actually...'],
    },
    roleplayMission: {
      domainTag: 'Airport/Cafe',
      titleEn: 'Mission 1: Friendly Welcome at an International Study Café',
      titleAr: 'مهمة ١: ترحيب وتعارف لطيف في مقهى الدراسة الدولي',
      missionGoalEn: 'Greet the host at the table, state your name accurately, and ask their name.',
      missionGoalAr: 'رحّب بالمضيف في الطاولة وعرّف اسمك بجملة كاملة ثم اسأله عن اسمه.',
      openingLineEn: 'Good morning! Is this seat free? Welcome to the table!',
      successCriteriaEn: [
        'Use a time-appropriate greeting ("Good morning" or "Hello")',
        'Include "is" or "am" when stating your name',
        'End with a friendly question back to your partner',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Good morning! Welcome to the study café.' },
        { speaker: 'Hossam', lineEn: 'Good morning! My name is Hossam. Nice to meet you. What is your name?' },
        { speaker: 'Partner', lineEn: 'I am Maya! Great to meet you, Hossam.' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('nice to meet you', 'Notice how native speakers blend "nice to" smoothly.', 'لاحظ دمج nice to بسلاسة في الكلام الطبيعي.'),
      makeYouGlishPhrase('my name is', 'Hear clear linking between "name" and "is".', 'اسمع الربط الصوتي بين name و is.'),
      makeYouGlishPhrase('good morning', 'Check the relaxed rising-falling greeting rhythm.', 'اسمع إيقاع التحية الصباحية الطبيعي.'),
    ],
  },

  // =========================================================================
  // LESSON 2 (A0) — Numbers 1-20, Colors & Polite Requests
  // =========================================================================
  {
    lessonId: 'lesson-2-numbers-polite',
    orderIndex: 2,
    cefrLevel: 'A0',
    titleEn: 'Workbook 2: Numbers 1-20, Colors & Polite Requests',
    titleAr: 'كراسة الدرس ٢: الأرقام ١–٢٠، الألوان، وأدب الطلب والاعتذار',
    estimatedMinutes: 18,
    coreGoalEn:
      'Stress -teen vs -ty numbers clearly, put color adjectives before nouns, and use Excuse me, Please, Thank you, and Sorry accurately.',
    coreGoalAr:
      'نطق أرقام ١٣–١٩ بوضوح وتقديم اللون على الاسم والتمييز بين Excuse me و Sorry.',
    grammarSummary: {
      ruleTitleEn: 'Adjective Before Noun + Polite Request Frames',
      ruleTitleAr: 'تقديم الصفة/اللون على الاسم + قوالب الطلب المهذب',
      explanationEn:
        'In English, adjectives (colors, sizes, numbers) always come BEFORE the noun: "two blue pens", not "pens blue". Use "Excuse me" BEFORE asking or passing, and "Sorry" AFTER a mistake.',
      explanationAr:
        'في الإنجليزية تأتي الصفة واللون قبل الاسم دائماً (two blue pens). ونستخدم Excuse me قبل السؤال أو الاستئذان، و Sorry للاعتذار بعد الخطأ.',
      formulaPattern: 'Excuse me + Number + Color + Noun + please',
      examples: [
        {
          en: 'Excuse me, two blue pens, please.',
          ar: 'لو سمحت، قلمان أزرقان من فضلك.',
          highlightEn: 'two blue pens',
        },
        {
          en: 'Thank you for the fifteen green notebooks.',
          ar: 'شكراً على الدفاتر الخضراء الخمسة عشر.',
          highlightEn: 'fifteen green notebooks',
        },
        {
          en: 'I am sorry I meant number fifty, not fifteen.',
          ar: 'أنا آسف، قصدت الرقم ٥٠ وليس ١٥.',
          highlightEn: 'sorry',
        },
      ],
      commonMistake: {
        wrongEn: 'Sorry sir, give me one pen red.',
        correctEn: 'Excuse me, could I have one red pen, please?',
        whyEn: 'Use "Excuse me" (not "Sorry") to get attention, soften "give me", and put "red" before "pen".',
        whyAr: 'لفت الانتباه يبدأ بـ Excuse me لا Sorry، ونضع اللون red قبل الاسم pen.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Number-Color Order & Politeness Explorer',
      conceptTitleAr: 'مكتشف ترتيب الرقم واللون وعبارات اللطف',
      promptEn: 'Switch situation and number to verify adjective order and -teen/-ty stress.',
      controls: [
        {
          id: 'intent',
          labelEn: 'Situation',
          labelAr: 'الموقف',
          options: [
            { value: 'ask', labelEn: 'Get attention / Order', labelAr: 'طلب ولفت انتباه' },
            { value: 'apology', labelEn: 'Fix a mistake', labelAr: 'الاعتذار عن خطأ' },
          ],
        },
        {
          id: 'count',
          labelEn: 'Number',
          labelAr: 'الرقم',
          options: [
            { value: '15', labelEn: '15 (fif-TEEN)', labelAr: '١٥' },
            { value: '50', labelEn: '50 (FIF-ty)', labelAr: '٥٠' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'ask+15',
          outputEn: 'Excuse me, could I have fifteen blue pens, please?',
          translationAr: 'لو سمحت، هل يمكنني الحصول على ١٥ قلماً أزرق من فضلك؟',
          explanationEn: 'Stress the second syllable in "fif-TEEN" and keep "blue" before "pens".',
          explanationAr: 'نضغط على المقطع الثاني في fif-TEEN ونضع blue قبل pens.',
        },
        {
          combinationKey: 'ask+50',
          outputEn: 'Excuse me, could I have fifty blue pens, please?',
          translationAr: 'لو سمحت، هل يمكنني الحصول على ٥٠ قلماً أزرق من فضلك؟',
          explanationEn: 'Stress the first syllable in "FIF-ty" so 50 never sounds like 15.',
          explanationAr: 'نضغط على المقطع الأول في FIF-ty لكي لا تختلط بـ ١٥.',
        },
        {
          combinationKey: 'apology+15',
          outputEn: 'I am sorry, I wrote number fifteen by mistake.',
          translationAr: 'أنا آسف، كتبتُ الرقم ١٥ بالخطأ.',
          explanationEn: '"I am sorry" fits after an actual slip; keep "fifteen" clear with -teen stress.',
          explanationAr: 'نستخدم I am sorry بعد حدوث الخطأ مع تشديد مقطع teen.',
        },
        {
          combinationKey: 'apology+50',
          outputEn: 'I am sorry, I meant fifty percent, not fifteen percent.',
          translationAr: 'أنا آسف، قصدتُ ٥٠٪ وليس ١٥٪.',
          explanationEn: 'Clear FIF-ty vs fif-TEEN stress protects percentages and prices.',
          explanationAr: 'وضوح النبر يمنع أخطاء الأرقام والنسب المئوية.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which phrase places number, color, and noun in the right English order?',
        options: [
          {
            labelEn: 'three notebooks green',
            isCorrect: false,
            distractorHintEn: 'In English, color adjectives cannot follow the noun like in Arabic.',
            distractorHintAr: 'في الإنجليزية لا يأتي اللون بعد الاسم كما في العربية.',
          },
          {
            labelEn: 'three green notebooks',
            isCorrect: true,
            distractorHintEn: 'Exact sequence: Number ("three") -> Color ("green") -> Plural Noun ("notebooks").',
            distractorHintAr: 'ترتيب سليم: الرقم ثم اللون ثم الاسم الجمع.',
          },
          {
            labelEn: 'green three notebook',
            isCorrect: false,
            distractorHintEn: 'Put the number before the color, and add -s for plural "notebooks".',
            distractorHintAr: 'ضع الرقم قبل اللون وأضف s للجمع.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l2-1',
        titleEn: 'Polite Shop Request',
        tokens: [
          { textEn: 'Excuse me,', role: 'filler', literalAr: 'لو سمحت' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'would like', role: 'verb', literalAr: 'أود أن أحصل على' },
          { textEn: 'two red cups, please.', role: 'object', literalAr: 'كوبين أحمرين من فضلك' },
        ],
        naturalAr: 'لو سمحت، أود كوبين أحمرين من فضلك.',
        usageContextEn: 'Polite café or stationery counter order.',
      },
      {
        id: 'sc-l2-2',
        titleEn: 'Adding Detail with Connector',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'have', role: 'verb', literalAr: 'لدي' },
          { textEn: 'five blue pens', role: 'object', literalAr: 'خمسة أقلام زرقاء' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'one white book.', role: 'object', literalAr: 'كتاباً أبيض واحداً' },
        ],
        naturalAr: 'لدي خمسة أقلام زرقاء وكتاب أبيض واحد.',
        usageContextEn: 'Describing supplies with numbers and colors.',
      },
      {
        id: 'sc-l2-3',
        titleEn: 'Polite Thank You',
        tokens: [
          { textEn: 'Thank you very much', role: 'filler', literalAr: 'شكراً جزيلاً' },
          { textEn: 'for', role: 'connector', literalAr: 'على' },
          { textEn: 'your help.', role: 'object', literalAr: 'مساعدتك' },
        ],
        naturalAr: 'شكراً جزيلاً على مساعدتك.',
        usageContextEn: 'Warm closing gratitude after receiving service.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Buying Supplies at a Stationery Counter',
      sceneTitleAr: 'شراء أدوات مكتبية بلباقة',
      participants: ['Clerk', 'Hossam'],
      lines: [
        {
          id: 'dl-l2-1',
          speaker: 'Hossam',
          textEn: 'Excuse me! Could I have three blue pens and one green notebook, please?',
          naturalAr: 'لو سمحت! هل يمكنني الحصول على ثلاثة أقلام زرقاء ودفتر أخضر، من فضلك؟',
          focusNoteEn: 'Notice /θ/ in "three" and color before noun.',
        },
        {
          id: 'dl-l2-2',
          speaker: 'Clerk',
          textEn: 'Of course! Anything else? We also have black folders for fifteen pounds.',
          naturalAr: 'بالطبع! أي شيء آخر؟ لدينا أيضاً ملفات سوداء بخمسة عشر جنيهاً.',
          focusNoteEn: 'Listen for the ending stress on "fif-TEEN".',
        },
        {
          id: 'dl-l2-3',
          speaker: 'Hossam',
          textEn: 'Oh, sorry — did you say fifteen or fifty?',
          naturalAr: 'عذراً — هل قلتَ خمسة عشر أم خمسين؟',
          focusNoteEn: 'Polite clarification comparing -teen and -ty.',
        },
        {
          id: 'dl-l2-4',
          speaker: 'Clerk',
          textEn: 'Fifteen! Here are your three blue pens and green notebook.',
          naturalAr: 'خمسة عشر! تفضل أقلامك الزرقاء الثلاثة والدفتر الأخضر.',
        },
        {
          id: 'dl-l2-5',
          speaker: 'Hossam',
          textEn: 'Thank you very much! Have a nice day.',
          naturalAr: 'شكراً جزيلاً لك! أتمنى لك يوماً سعيداً.',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l2-1',
        word: 'Thank you',
        ipa: '/ˈθæŋk juː/',
        meaningAr: 'شكراً لك',
        exampleEn: 'Thank you for waiting five minutes.',
        exampleAr: 'شكراً لانتظارك خمس دقائق.',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/θ/ vs /s/ or /t/',
          tipAr: 'أخرج طرف اللسان بلطف بين الأسنان لتنطق ثاء حقيقية — لا تنطقها ثانك بالسين أو التاء.',
          tipEn: 'Place your tongue tip lightly between teeth for /θ/ in "thank" — not /s/ or /t/.',
        },
      },
      {
        id: 'wb-l2-2',
        word: 'three',
        ipa: '/θriː/',
        meaningAr: 'ثلاثة (3)',
        exampleEn: 'I need three clean cups of water.',
        exampleAr: 'أحتاج ثلاثة أكواب ماء نظيفة.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/θ/ vs /t/',
          tipAr: 'نطق three بالتاء يحوّلها إلى tree (شجرة)! أخرج اللسان قليلاً في البداية.',
          tipEn: 'Use voiceless /θ/ at the start of "three" so it never sounds like "tree".',
        },
      },
      {
        id: 'wb-l2-3',
        word: 'five',
        ipa: '/faɪv/',
        meaningAr: 'خمسة (5)',
        exampleEn: 'The meeting starts in five minutes.',
        exampleAr: 'يبدأ الاجتماع خلال خمس دقائق.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'الكلمة تبدأ بـ /f/ (ف) وتنتهي بـ /v/ (ڤ مهتزة) — لا تقل "فايف" بفاءين.',
          tipEn: 'Start "five" with voiceless /f/ and end clearly on voiced /v/.',
        },
      },
      {
        id: 'wb-l2-4',
        word: 'Excuse me',
        ipa: '/ɪkˈskjuːz miː/',
        meaningAr: 'عفواً / لو سمحت',
        exampleEn: 'Excuse me, where is room twelve?',
        exampleAr: 'لو سمحت، أين الغرفة رقم ١٢؟',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l2-5',
        word: 'please',
        ipa: '/pliːz/',
        meaningAr: 'من فضلك',
        exampleEn: 'One black coffee, please.',
        exampleAr: 'قهوة سوداء واحدة، من فضلك.',
        partOfSpeech: 'adverb',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'ادفع هواءً قوياً على P في بداية please ولا تفتح شفتيك كـ B.',
          tipEn: 'Keep initial /p/ voiceless and aspirated in "please".',
        },
      },
      {
        id: 'wb-l2-6',
        word: 'fifteen',
        ipa: '/ˌfɪfˈtiːn/',
        meaningAr: 'خمسة عشر (15)',
        exampleEn: 'Lesson two takes fifteen minutes.',
        exampleAr: 'يستغرق الدرس الثاني خمس عشرة دقيقة.',
        partOfSpeech: 'noun',
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l2-1',
        spokenSentenceEn: 'Excuse me, could I have two blue notebooks, please?',
        maskedSentenceEn: '___ me, could I have two blue notebooks, please?',
        missingWord: 'Excuse',
        distractors: ['Sorry', 'Thank', 'Hello'],
        meaningAr: 'لو سمحت، هل يمكنني الحصول على دفترين أزرقين من فضلك؟',
        hintEn: 'Use this phrase BEFORE interrupting someone politely.',
      },
      {
        id: 'ac-l2-2',
        spokenSentenceEn: 'Thank you very much for the red pen.',
        maskedSentenceEn: '___ you very much for the red pen.',
        missingWord: 'Thank',
        distractors: ['Please', 'Sorry', 'Excuse'],
        meaningAr: 'شكراً جزيلاً على القلم الأحمر.',
        hintEn: 'Listen for the /θ/ sound showing gratitude.',
      },
      {
        id: 'ac-l2-3',
        spokenSentenceEn: 'I need fifteen green cards, not fifty.',
        maskedSentenceEn: 'I need ___ green cards, not fifty.',
        missingWord: 'fifteen',
        distractors: ['five', 'fifty', 'fourteen'],
        meaningAr: 'أحتاج ١٥ بطاقة خضراء، وليس ٥٠.',
        hintEn: 'Hear the stressed -TEEN syllable at the end.',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l2-1',
        instructionEn: 'Put the number, color, and noun in natural order:',
        targetSentenceEn: 'I have three blue pens',
        shuffledTokens: ['pens', 'three', 'I', 'blue', 'have'],
        translationAr: 'لدي ثلاثة أقلام زرقاء.',
        hintEn: 'Subject + verb + number + color + plural noun.',
      },
      {
        id: 'sb-l2-2',
        instructionEn: 'Build a polite request for water:',
        targetSentenceEn: 'Excuse me water please',
        shuffledTokens: ['please', 'me', 'water', 'Excuse'],
        translationAr: 'لو سمحت، ماء من فضلك.',
        hintEn: 'Start with "Excuse me" and finish with "please".',
      },
      {
        id: 'sb-l2-3',
        instructionEn: 'Express warm appreciation:',
        targetSentenceEn: 'Thank you very much',
        shuffledTokens: ['much', 'Thank', 'very', 'you'],
        translationAr: 'شكراً جزيلاً لك.',
        hintEn: 'Two-word gratitude + "very much".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l2',
      partnerName: 'Omar',
      partnerRoleEn: 'Campus Shop Assistant',
      openingMessageEn: 'Hi there! How can I help you today?',
      turns: [
        {
          id: 'bd-l2-t1',
          partnerPromptEn: 'Hi there! How can I help you today?',
          choices: [
            {
              id: 'bd-l2-t1-a',
              textEn: 'Excuse me, I would like two blue pens, please.',
              quality: 'optimal',
              reactionEn: 'Sure thing! Two blue pens coming right up.',
              gentleCoachNoteAr: 'ممتاز: Excuse me + الرقم قبل اللون قبل الاسم + please.',
              gentleCoachNoteEn: 'Polite opener, exact adjective order, and "please".',
              nextTurnId: 'bd-l2-t2',
            },
            {
              id: 'bd-l2-t1-b',
              textEn: 'Two blue pens, please.',
              quality: 'acceptable',
              reactionEn: 'Of course! Here you go.',
              gentleCoachNoteAr: 'مقبولة ومهذبة بوجود please، وتقديم blue على pens صحيح.',
              gentleCoachNoteEn: 'Short and polite thanks to "please" and right word order.',
              nextTurnId: 'bd-l2-t2',
            },
            {
              id: 'bd-l2-t1-c',
              textEn: 'Give me pens blue two.',
              quality: 'suboptimal',
              reactionEn: 'Got it — two blue pens! Just soften it to "Two blue pens, please."',
              gentleCoachNoteAr: 'في الإنجليزية الرقم ثم اللون ثم الاسم، ونستبدل Give me بـ please.',
              gentleCoachNoteEn: 'Put number -> color -> noun ("two blue pens") and add "please".',
              nextTurnId: 'bd-l2-t2',
            },
          ],
        },
        {
          id: 'bd-l2-t2',
          partnerPromptEn: 'That will be fifteen pounds in total. Is fifteen okay?',
          choices: [
            {
              id: 'bd-l2-t2-a',
              textEn: 'Yes, fifteen pounds is great. Here you are, thank you!',
              quality: 'optimal',
              reactionEn: 'Thank you! Let me pack these for you.',
              gentleCoachNoteAr: 'رد واثق وواضح مع تأكيد الرقم ١٥ والشكر.',
              gentleCoachNoteEn: 'Smooth confirmation of 15 and natural gratitude.',
              nextTurnId: 'bd-l2-t3',
            },
            {
              id: 'bd-l2-t2-b',
              textEn: 'Yes, thank you.',
              quality: 'acceptable',
              reactionEn: 'Awesome, thank you too!',
              gentleCoachNoteAr: 'رد سليم ومختصر.',
              gentleCoachNoteEn: 'Brief and polite.',
              nextTurnId: 'bd-l2-t3',
            },
            {
              id: 'bd-l2-t2-c',
              textEn: 'Sorry? Fiveteen?',
              quality: 'suboptimal',
              reactionEn: 'Yes, fifteen (15)! Notice the spelling f-i-f-t-e-e-n.',
              gentleCoachNoteAr: 'الرقم ١٥ يُكتب fifteen وليس fiveteen، وللاستيضاح قل Excuse me.',
              gentleCoachNoteEn: '15 is spelled "fifteen" (not "fiveteen").',
              nextTurnId: 'bd-l2-t3',
            },
          ],
        },
        {
          id: 'bd-l2-t3',
          partnerPromptEn: 'Oops, I accidentally gave you a black pen instead of blue!',
          choices: [
            {
              id: 'bd-l2-t3-a',
              textEn: 'No problem at all! Could I switch it for a blue one, please?',
              quality: 'optimal',
              reactionEn: 'Of course! Sorry about that — here is the blue pen.',
              gentleCoachNoteAr: 'أسلوب راقٍ جداً: طمأنة سريعة ثم طلب التبديل بلطف.',
              gentleCoachNoteEn: 'Warm reaction ("No problem") + polite swap request.',
            },
            {
              id: 'bd-l2-t3-b',
              textEn: 'That is okay, I need a blue pen please.',
              quality: 'acceptable',
              reactionEn: 'Right away! Here is a blue one.',
              gentleCoachNoteAr: 'واضحة ولطيفة.',
              gentleCoachNoteEn: 'Clear and polite.',
            },
            {
              id: 'bd-l2-t3-c',
              textEn: 'Bad pen! Wrong color!',
              quality: 'suboptimal',
              reactionEn: 'My apologies! Let me swap it for a blue pen right away.',
              gentleCoachNoteAr: 'الألطف أن نقول Excuse me, could I get a blue pen instead, please?',
              gentleCoachNoteEn: 'Soften corrections with "Excuse me, could I get a blue one, please?".',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l2',
      scenarioEn: 'You are at a counter and need 14 green folders politely.',
      startCheckpointEn: 'Say out loud: "Excuse me, fourteen green folders, please. Thank you!"',
      delayedRecallPromptEn:
        'Without looking back, politely get the clerk’s attention, order 14 green folders with color before noun, and thank them.',
      targetResponseEn: 'Excuse me, could I have fourteen green folders, please? Thank you!',
      keyPhrasesToInclude: ['Excuse me', 'fourteen green', 'please', 'Thank you'],
      coachReminderAr: 'تذكر نطق th في Thank you بالثاء الواضحة والضغط على مقطع teen في fourteen.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Active Listening Reactions',
      titleEn: 'Polite Clarifications & Warm Shop Reactions',
      titleAr: 'ردود الاستماع النشط وتصحيح الأرقام بلطف',
      stepsEn: [
        'Use "Excuse me" gently before asking any question.',
        'React warmly if there is a tiny mistake ("No problem at all!").',
        'Close every transaction with a clear "Thank you!".',
      ],
      stepsAr: [
        'ابدأ أي سؤال بـ Excuse me قبل مقاطعة المتحدث.',
        'تفاعل بلطف مع الأخطاء الصغيرة بعبارة No problem at all!',
        'اختم أي معاملة بعبارة Thank you واضحة.',
      ],
      starterPhrases: [
        { en: 'Excuse me, did you say fifteen or fifty?', ar: 'عفواً، هل قلت ١٥ أم ٥٠؟', whenToUseEn: 'When double-checking a number' },
        { en: 'No problem at all! Thank you.', ar: 'لا مشكلة إطلاقاً! شكراً لك.', whenToUseEn: 'Accepting an apology warmly' },
      ],
      activeListeningReactions: ['Of course!', 'No problem at all!', 'Got it, thank you!'],
      stallingFillers: ['Let me check...', 'Just a second...', 'Actually...'],
    },
    roleplayMission: {
      domainTag: 'Airport/Cafe',
      titleEn: 'Mission 2: Ordering Drinks & Snacks by Number and Color',
      titleAr: 'مهمة ٢: طلب المشروبات والوجبات الخفيفة بالأرقام والألوان',
      missionGoalEn: 'Order two green teas and one white pastry politely, confirm the price (15), and thank the cashier.',
      missionGoalAr: 'اطلب ٢ شاي أخضر و١ قطعة معجنات بأدب، وأكد السعر ١٥، ثم اشكر الكاشير.',
      openingLineEn: 'Welcome to Nile Café! What can I get for you today?',
      successCriteriaEn: [
        'Put color before noun ("green tea")',
        'Include "please" and "thank you"',
        'Distinguish 15 cleanly in confirmation',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Welcome to Nile Café! What can I get for you?' },
        { speaker: 'Hossam', lineEn: 'Excuse me, two green teas and one small cake, please.' },
        { speaker: 'Partner', lineEn: 'Sure, that is fifteen dollars.' },
        { speaker: 'Hossam', lineEn: 'Fifteen dollars — great. Thank you very much!' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('excuse me please', 'Listen to the soft rising politeness on "please".', 'استمع لنبرة اللطف عند دمج Excuse me و please.'),
      makeYouGlishPhrase('thank you very much', 'Hear real /θ/ tongue placement in "thank".', 'لاحظ مخرج حرف الثاء في thank.'),
      makeYouGlishPhrase('fifteen minutes', 'Check -TEEN stress in natural speech.', 'اسمع الضغط الصوتي في آخر fifteen.'),
    ],
  },

  // =========================================================================
  // LESSON 3 (A0) — Subject Pronouns & Verb to Be
  // =========================================================================
  {
    lessonId: 'lesson-3-pronouns-to-be',
    orderIndex: 3,
    cefrLevel: 'A0',
    titleEn: 'Workbook 3: Subject Pronouns & Verb to Be (am / is / are)',
    titleAr: 'كراسة الدرس ٣: ضمائر الفاعل وفعل الكينونة (am / is / are)',
    estimatedMinutes: 20,
    coreGoalEn:
      'Match all 7 subject pronouns to am/is/are accurately, build negatives with not, and flip subjects/verbs for yes/no questions.',
    coreGoalAr:
      'ربط الضمائر السبعة بـ am / is / are بدقة، وبناء النفي بـ not والسؤال بعكس الكلمتين.',
    grammarSummary: {
      ruleTitleEn: 'Subject Pronouns + Verb to Be Matrix',
      ruleTitleAr: 'جدول ضمائر الفاعل وفعل الكينونة في الإثبات والنفي والسؤال',
      explanationEn:
        'Use "I am" (I’m), "He/She/It is" (He’s/She’s/It’s), and "You/We/They are" (You’re/We’re/They’re). To make negatives, place "not" directly after Be. To ask a yes/no question, invert Be before the subject.',
      explanationAr:
        'تأخذ I الفعل am، ويأخذ المفرد He/She/It الفعل is، ويأخذ الجمع و You الفعل are. للنفي نضع not بعد الفعل مباشرة، وللسؤال نعكس أول كلمتين.',
      formulaPattern: 'Positive: S + am/is/are | Negative: S + am/is/are + not | Question: Am/Is/Are + S?',
      examples: [
        {
          en: 'I am Hossam, and I am ready to learn.',
          ar: 'أنا حسام، وأنا مستعد للتعلم.',
          highlightEn: 'I am',
        },
        {
          en: 'She is a helpful teacher, and he is not tired.',
          ar: 'هي معلمة متعاونة، وهو ليس متعباً.',
          highlightEn: 'is / is not',
        },
        {
          en: 'Are they from Cairo? Yes, we are all from Egypt!',
          ar: 'هل هم من القاهرة؟ نعم، كلنا من مصر!',
          highlightEn: 'Are they / we are',
        },
      ],
      commonMistake: {
        wrongEn: 'He happy today, and we is students.',
        correctEn: 'He is happy today, and we are students.',
        whyEn: 'Never omit "is" before adjectives ("happy"), and match plural "we" with "are".',
        whyAr: 'لا نحذف is قبل الصفة happy، والضمير الجمع we يأخذ are لا is.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Pronoun x Polarity Verb-to-Be Machine',
      conceptTitleAr: 'آلة تبديل الضمائر وحالة الجملة (إثبات/نفي/سؤال)',
      promptEn: 'Test any subject pronoun with Positive, Negative, or Question to see "am / is / are" adapt instantly.',
      controls: [
        {
          id: 'subject',
          labelEn: 'Subject Pronoun',
          labelAr: 'الضمير',
          options: [
            { value: 'I', labelEn: 'I', labelAr: 'أنا' },
            { value: 'She', labelEn: 'She / He', labelAr: 'هي / هو' },
            { value: 'They', labelEn: 'They / We', labelAr: 'هم / نحن' },
          ],
        },
        {
          id: 'mode',
          labelEn: 'Sentence Form',
          labelAr: 'الصيغة',
          options: [
            { value: 'pos', labelEn: 'Positive', labelAr: 'إثبات' },
            { value: 'neg', labelEn: 'Negative', labelAr: 'نفي' },
            { value: 'q', labelEn: 'Question', labelAr: 'سؤال' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'I+pos',
          outputEn: 'I am ready for English practice.',
          translationAr: 'أنا مستعد للتدرب على الإنجليزية.',
          explanationEn: '"I" is unique and always pairs with "am" (I’m).',
          explanationAr: 'الضمير I منفرد ويأخذ am دائماً.',
        },
        {
          combinationKey: 'I+neg',
          outputEn: 'I am not tired today.',
          translationAr: 'لستُ متعباً اليوم.',
          explanationEn: 'Place "not" right after "am" (never "amn’t").',
          explanationAr: 'نضع not بعد am مباشرة.',
        },
        {
          combinationKey: 'I+q',
          outputEn: 'Am I on time for the lesson?',
          translationAr: 'هل أنا في الموعد للدرس؟',
          explanationEn: 'Invert "Am" before "I" to ask a yes/no question.',
          explanationAr: 'نعكس Am قبل I لتكوين السؤال.',
        },
        {
          combinationKey: 'She+pos',
          outputEn: 'She is very focused today.',
          translationAr: 'هي مركّزة جداً اليوم.',
          explanationEn: 'Singular third-person pronouns (He, She, It) always take "is".',
          explanationAr: 'ضمائر المفرد الغائب He و She و It تأخذ is.',
        },
        {
          combinationKey: 'She+neg',
          outputEn: 'She is not (isn’t) late.',
          translationAr: 'هي ليست متأخرة.',
          explanationEn: 'Add "not" after "is" (contraction: "isn’t").',
          explanationAr: 'نضيف not بعد is أو نختصرها إلى isn’t.',
        },
        {
          combinationKey: 'She+q',
          outputEn: 'Is she a developer too?',
          translationAr: 'هل هي مطوّرة برامج أيضاً؟',
          explanationEn: 'Move "Is" to the front before "she".',
          explanationAr: 'ننقل Is إلى بداية السؤال قبل she.',
        },
        {
          combinationKey: 'They+pos',
          outputEn: 'They are great teammates.',
          translationAr: 'هم زملاء عمل رائعون.',
          explanationEn: 'Plural subjects (We, They) and "You" always take "are".',
          explanationAr: 'الجمع We و They وكذلك You تأخذ are دائماً.',
        },
        {
          combinationKey: 'They+neg',
          outputEn: 'They are not (aren’t) busy right now.',
          translationAr: 'هم ليسوا مشغولين الآن.',
          explanationEn: 'Place "not" after "are" (contraction: "aren’t").',
          explanationAr: 'نضع not بعد are أو نختصرها إلى aren’t.',
        },
        {
          combinationKey: 'They+q',
          outputEn: 'Are they ready to join the call?',
          translationAr: 'هل هم مستعدون للانضمام للمكالمة؟',
          explanationEn: 'Start with "Are" + subject + complement.',
          explanationAr: 'نبدأ السؤال بـ Are ثم الفاعل ثم التكملة.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which sentence correctly builds a negative statement with "we"?',
        options: [
          {
            labelEn: 'We not are ready yet.',
            isCorrect: false,
            distractorHintEn: '"not" must go AFTER "are", not before it.',
            distractorHintAr: 'كلمة not تأتي بعد are وليس قبلها.',
          },
          {
            labelEn: 'We isn’t ready yet.',
            isCorrect: false,
            distractorHintEn: 'Plural "We" requires "are not / aren’t", not "isn’t".',
            distractorHintAr: 'الضمير We للجمع فيأخذ aren’t لا isn’t.',
          },
          {
            labelEn: 'We are not ready yet.',
            isCorrect: true,
            distractorHintEn: 'Correct: plural pronoun "We" + "are" + "not".',
            distractorHintAr: 'صحيح تماماً: We ثم are ثم not.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l3-1',
        titleEn: 'Describing a Team Member',
        tokens: [
          { textEn: 'Actually,', role: 'filler', literalAr: 'في الحقيقة' },
          { textEn: 'he', role: 'subject', literalAr: 'هو' },
          { textEn: 'is', role: 'verb', literalAr: 'يكون' },
          { textEn: 'my brother', role: 'object', literalAr: 'أخي' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'we are partners.', role: 'object', literalAr: 'نحن شريكان' },
        ],
        naturalAr: 'في الحقيقة، هو أخي ونحن شريكان.',
        usageContextEn: 'Introducing two people together cleanly.',
      },
      {
        id: 'sc-l3-2',
        titleEn: 'Confirming Readiness',
        tokens: [
          { textEn: 'They', role: 'subject', literalAr: 'هم' },
          { textEn: 'are', role: 'verb', literalAr: 'يكونون' },
          { textEn: 'very happy', role: 'object', literalAr: 'سعداء جداً' },
          { textEn: 'because', role: 'connector', literalAr: 'لأن' },
          { textEn: 'the system is online.', role: 'object', literalAr: 'النظام يعمل' },
        ],
        naturalAr: 'هم سعداء جداً لأن النظام يعمل.',
        usageContextEn: 'Explaining a current state cleanly with "is/are".',
      },
      {
        id: 'sc-l3-3',
        titleEn: 'Calm Negative Statement',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'am not', role: 'verb', literalAr: 'لستُ' },
          { textEn: 'nervous anymore.', role: 'object', literalAr: 'متوتراً بعد الآن' },
        ],
        naturalAr: 'لستُ متوتراً بعد الآن.',
        usageContextEn: 'Expressing calm confidence.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Quick Online Team Check-In',
      sceneTitleAr: 'تعارف سريع قبل مكالمة عمل جماعية',
      participants: ['Sarah', 'Hossam', 'Tarek'],
      lines: [
        {
          id: 'dl-l3-1',
          speaker: 'Sarah',
          textEn: 'Hi everyone! Are you ready for our short morning check-in?',
          naturalAr: 'مرحباً جميعاً! هل أنتم مستعدون لاجتماع الصباح القصير؟',
          focusNoteEn: 'Inversion question: "Are you...?"',
        },
        {
          id: 'dl-l3-2',
          speaker: 'Hossam',
          textEn: 'Yes, I am ready! This is my friend Tarek. He is from Cairo too.',
          naturalAr: 'نعم، أنا مستعد! هذا صديقي طارق. هو من القاهرة أيضاً.',
          focusNoteEn: 'Notice /ð/ in "this" and singular "is".',
        },
        {
          id: 'dl-l3-3',
          speaker: 'Tarek',
          textEn: 'Hello Sarah! We are excited to be here. You are very welcoming!',
          naturalAr: 'مرحباً سارة! نحن متحمسون لوجودنا هنا. أنتِ مرحّبة جداً!',
        },
        {
          id: 'dl-l3-4',
          speaker: 'Sarah',
          textEn: 'Glad to hear it! They are still connecting the audio, so we are not late.',
          naturalAr: 'يسعدني سماع ذلك! هم ما زالوا يوصلون الصوت، لذا نحن لسنا متأخرين.',
          focusNoteEn: 'Notice voiced /ð/ in "They" and negative "are not".',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l3-1',
        word: 'they',
        ipa: '/ðeɪ/',
        meaningAr: 'هم / هن',
        exampleEn: 'They are ready to test the app.',
        exampleAr: 'هم مستعدون لاختبار التطبيق.',
        partOfSpeech: 'pronoun',
        arabicContrastTip: {
          pairLabel: '/ð/ vs /z/ or /d/',
          tipAr: 'صوت /ð/ هو حرف الذال العربي مع اهتزاز الحنجرة — تجنب قلبه إلى "زي" أو "دي".',
          tipEn: 'Place tongue between teeth with voice vibration for /ð/ in "they".',
        },
      },
      {
        id: 'wb-l3-2',
        word: 'this',
        ipa: '/ðɪs/',
        meaningAr: 'هذا / هذه (للقريب)',
        exampleEn: 'This is my daily study plan.',
        exampleAr: 'هذه خطة دراستي اليومية.',
        partOfSpeech: 'pronoun',
        arabicContrastTip: {
          pairLabel: '/ð/ vs /z/ or /d/',
          tipAr: 'انطق أولها بالذال /ð/ مع كسرة قصيرة خفيفة (/ðɪs/) لا "دِس" ولا "ذيس" الطويلة.',
          tipEn: 'Keep /ð/ voiced at the start and short relaxed /ɪ/ in the middle.',
        },
      },
      {
        id: 'wb-l3-3',
        word: 'brother',
        ipa: '/ˈbrʌðər/',
        meaningAr: 'أخ',
        exampleEn: 'My brother is a network engineer.',
        exampleAr: 'أخي مهندس شبكات.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/ð/ vs /z/',
          tipAr: 'في وسط brother يوجد صوت الذال /ð/ وليس حرف الزاي — لا تقل "برازر".',
          tipEn: 'Use voiced /ð/ in the middle of "brother", not /z/.',
        },
      },
      {
        id: 'wb-l3-4',
        word: 'very',
        ipa: '/ˈveri/',
        meaningAr: 'جداً',
        exampleEn: 'You are very patient and helpful.',
        exampleAr: 'أنت صبور ومتعاون جداً.',
        partOfSpeech: 'adverb',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'احذر نطقها "فيري" بالفاء! الشفة السفلى تهتز برفق لصوت /v/.',
          tipEn: 'Start "very" with voiced /v/, never voiceless /f/.',
        },
      },
      {
        id: 'wb-l3-5',
        word: 'ready',
        ipa: '/ˈredi/',
        meaningAr: 'مستعد / جاهز',
        exampleEn: 'Are you ready for the next step?',
        exampleAr: 'هل أنت مستعد للخطوة التالية؟',
        partOfSpeech: 'adjective',
      },
      {
        id: 'wb-l3-6',
        word: 'I am / We are',
        ipa: '/aɪ æm/ /wiː ɑːr/',
        meaningAr: 'أنا أكون / نحن نكون',
        exampleEn: 'I am from Cairo, and we are a strong team.',
        exampleAr: 'أنا من القاهرة، ونحن فريق قوي.',
        partOfSpeech: 'verb',
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l3-1',
        spokenSentenceEn: 'She is my sister and they are students.',
        maskedSentenceEn: 'She is my sister and ___ are students.',
        missingWord: 'they',
        distractors: ['he', 'I', 'it'],
        meaningAr: 'هي أختي وهم طلاب.',
        hintEn: 'Only plural pronouns or "you" pair with "are".',
      },
      {
        id: 'ac-l3-2',
        spokenSentenceEn: 'I am very happy to learn English today.',
        maskedSentenceEn: 'I ___ very happy to learn English today.',
        missingWord: 'am',
        distractors: ['is', 'are', 'be'],
        meaningAr: 'أنا سعيد جداً بتعلم الإنجليزية اليوم.',
        hintEn: 'Which form of "to be" always follows "I"?',
      },
      {
        id: 'ac-l3-3',
        spokenSentenceEn: 'We are not late for the meeting.',
        maskedSentenceEn: 'We are ___ late for the meeting.',
        missingWord: 'not',
        distractors: ['no', 'is', 'am'],
        meaningAr: 'نحن لسنا متأخرين عن الاجتماع.',
        hintEn: 'Place this negative word right after "are".',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l3-1',
        instructionEn: 'Build a positive sentence combining "She is" and "we are":',
        targetSentenceEn: 'She is happy and we are ready',
        shuffledTokens: ['we', 'is', 'ready', 'She', 'and', 'are', 'happy'],
        translationAr: 'هي سعيدة ونحن مستعدون.',
        hintEn: 'Match "She" with "is" and "we" with "are".',
      },
      {
        id: 'sb-l3-2',
        instructionEn: 'Turn the statement into a polite question:',
        targetSentenceEn: 'Are you ready to start now',
        shuffledTokens: ['start', 'ready', 'you', 'now', 'Are', 'to'],
        translationAr: 'هل أنت مستعد للبدء الآن؟',
        hintEn: 'Start with "Are", then "you".',
      },
      {
        id: 'sb-l3-3',
        instructionEn: 'Build a negative sentence using "he is not":',
        targetSentenceEn: 'He is not busy right now',
        shuffledTokens: ['now', 'not', 'He', 'busy', 'is', 'right'],
        translationAr: 'هو ليس مشغولاً الآن.',
        hintEn: 'Put "not" directly after "is".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l3',
      partnerName: 'Sarah',
      partnerRoleEn: 'Project Coordinator',
      openingMessageEn: 'Hi Hossam! Quick check: are you and Tarek ready for the demo?',
      turns: [
        {
          id: 'bd-l3-t1',
          partnerPromptEn: 'Hi Hossam! Quick check: are you and Tarek ready for the demo?',
          choices: [
            {
              id: 'bd-l3-t1-a',
              textEn: 'Yes, we are ready! Tarek is online and I am sharing my screen.',
              quality: 'optimal',
              reactionEn: 'Awesome! Love how organized you both are.',
              gentleCoachNoteAr: 'إتقان رائع للضمائر: we are + Tarek is + I am.',
              gentleCoachNoteEn: 'Clean pronoun-verb matches across "we", "Tarek", and "I".',
              nextTurnId: 'bd-l3-t2',
            },
            {
              id: 'bd-l3-t1-b',
              textEn: 'Yes, we are ready.',
              quality: 'acceptable',
              reactionEn: 'Great! Let us get started.',
              gentleCoachNoteAr: 'إجابة صحيحة باستخدام we are.',
              gentleCoachNoteEn: 'Accurate plural agreement ("we are").',
              nextTurnId: 'bd-l3-t2',
            },
            {
              id: 'bd-l3-t1-c',
              textEn: 'Yes, we is ready and Tarek ready.',
              quality: 'suboptimal',
              reactionEn: 'Great! Remember: "we ARE ready" and "Tarek IS ready".',
              gentleCoachNoteAr: 'الجمع we يأخذ are، واسم المفرد Tarek يحتاج الفعل is.',
              gentleCoachNoteEn: 'Use "are" with "we" and never skip "is" after a singular name.',
              nextTurnId: 'bd-l3-t2',
            },
          ],
        },
        {
          id: 'bd-l3-t2',
          partnerPromptEn: 'Is our new designer Maya here yet?',
          choices: [
            {
              id: 'bd-l3-t2-a',
              textEn: 'No, she is not here yet, but she is on her way.',
              quality: 'optimal',
              reactionEn: 'Thanks for the update! We can wait two minutes.',
              gentleCoachNoteAr: 'استخدام ممتاز للنفي she is not مع الاستدراك بـ but.',
              gentleCoachNoteEn: 'Accurate negative + helpful follow-up.',
              nextTurnId: 'bd-l3-t3',
            },
            {
              id: 'bd-l3-t2-b',
              textEn: 'No, she isn’t here yet.',
              quality: 'acceptable',
              reactionEn: 'Okay, good to know.',
              gentleCoachNoteAr: 'سليمة باختصار isn’t.',
              gentleCoachNoteEn: 'Clean contraction with "isn’t".',
              nextTurnId: 'bd-l3-t3',
            },
            {
              id: 'bd-l3-t2-c',
              textEn: 'No, she not here.',
              quality: 'suboptimal',
              reactionEn: 'Got it — try the full form: "She is not here yet."',
              gentleCoachNoteAr: 'لا نكتفي بـ not وحدها: لازم is not أو isn’t.',
              gentleCoachNoteEn: 'Always keep "is" before "not": "she is not here".',
              nextTurnId: 'bd-l3-t3',
            },
          ],
        },
        {
          id: 'bd-l3-t3',
          partnerPromptEn: 'Where are you based, Hossam?',
          choices: [
            {
              id: 'bd-l3-t3-a',
              textEn: 'I am from Cairo, Egypt, and we are a remote team! How about you?',
              quality: 'optimal',
              reactionEn: 'Cairo is amazing! I am based in London.',
              gentleCoachNoteAr: 'رائع! جملة كاملة وسؤال متبادل لبق.',
              gentleCoachNoteEn: 'Complete "to be" clauses + natural return question.',
            },
            {
              id: 'bd-l3-t3-b',
              textEn: 'I am in Cairo.',
              quality: 'acceptable',
              reactionEn: 'Nice! Cairo is a lively city.',
              gentleCoachNoteAr: 'صحيحة وواضحة.',
              gentleCoachNoteEn: 'Short and grammatically accurate.',
            },
            {
              id: 'bd-l3-t3-c',
              textEn: 'I Cairo.',
              quality: 'suboptimal',
              reactionEn: 'Oh nice! Remember to add "am from": "I am from Cairo."',
              gentleCoachNoteAr: 'تذكر إضافة am from: I am from Cairo.',
              gentleCoachNoteEn: 'Include "am from" between "I" and the city/country.',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l3',
      scenarioEn: 'Introduce yourself and a colleague in a short standup intro.',
      startCheckpointEn: 'Say out loud: "I am Hossam, he is Tarek, and we are ready."',
      delayedRecallPromptEn:
        'Say three linked sentences from memory: who you are, who your friend is, and confirm you are not late.',
      targetResponseEn: 'I am Hossam, he is my friend Tarek, and we are not late.',
      keyPhrasesToInclude: ['I am', 'he is', 'we are not'],
      coachReminderAr: 'اضبط مخرج حرف الذال في they/this والڤاء في very بدون تعجل.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Answer -> Add -> Ask',
      titleEn: 'Keep Introductions Alive with "Answer -> Add -> Ask"',
      titleAr: 'تطوير التعارف باستخدام (أجب ← أضف ← اسأل)',
      stepsEn: [
        'Answer with "I am..." or "We are...".',
        'Add one fact about a friend or teammate ("He is...", "They are...").',
        'Ask a mirror question ("Are you...?" or "Where are you from?").',
      ],
      stepsAr: [
        'أجب بـ I am أو We are.',
        'أضف جملة عن زميل أو صديق (He is... / They are...).',
        'اطرح سؤالاً عكسياً بـ Are you...? لتفتح حواراً مريحاً.',
      ],
      starterPhrases: [
        { en: 'Where are you from?', ar: 'من أين أنت؟', whenToUseEn: 'Mirroring origin question' },
        { en: 'Are you on the tech team too?', ar: 'هل أنت في الفريق التقني أيضاً؟', whenToUseEn: 'Asking about someone’s role' },
      ],
      activeListeningReactions: ['Oh, really?', 'That is awesome!', 'Nice!'],
      stallingFillers: ['Actually...', 'Let me think...', 'You know...'],
    },
    roleplayMission: {
      domainTag: 'Daily Standup',
      titleEn: 'Mission 3: First 30-Second Team Roll Call',
      titleAr: 'مهمة ٣: أول تعريف سريع في اجتماع الفريق الصباحي',
      missionGoalEn: 'Confirm your readiness, introduce one teammate with "he/she is", and check if the team is ready.',
      missionGoalAr: 'أكد جاهزيتك، وقدّم زميلاً بـ he/she is، واسأل إن كان الفريق جاهزاً.',
      openingLineEn: 'Morning team! Quick roll call before we start — who is online?',
      successCriteriaEn: [
        'Use "I am" accurately without omitting "am"',
        'Introduce a partner with "He is" or "She is"',
        'Ask one yes/no question starting with "Are..." or "Is..."',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Morning team! Who is online right now?' },
        { speaker: 'Hossam', lineEn: 'Good morning! I am Hossam, and this is Ali. He is ready too. Are we starting now?' },
        { speaker: 'Partner', lineEn: 'Yes, we are! Let us go.' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('we are ready', 'Hear how "we are" contracts smoothly to "we’re".', 'اسمع سلاسة ربط we are في الكلام.'),
      makeYouGlishPhrase('they are not', 'Notice the voiced /ð/ at the start of "they".', 'ركّز على صوت الذال المجهور في they.'),
      makeYouGlishPhrase('this is my', 'Listen for natural linking between "this" and "is".', 'اسمع ربط this مع is ككتلة واحدة.'),
    ],
  },

  // =========================================================================
  // LESSON 4 (A0) — Articles (a/an/the), Singular/Plural & Everyday Objects
  // =========================================================================
  {
    lessonId: 'lesson-4-articles-objects',
    orderIndex: 4,
    cefrLevel: 'A0',
    titleEn: 'Workbook 4: Articles (a / an / the) & Everyday Desk Objects',
    titleAr: 'كراسة الدرس ٤: أدوات التعريف والتنكير (a / an / the) والمفرد والجمع',
    estimatedMinutes: 18,
    coreGoalEn:
      'Choose a vs an by opening spoken sound, apply "the" for specific known items, and pluralize countable objects cleanly.',
    coreGoalAr:
      'اختيار a أو an حسب الصوت الأول للكلمة واستخدام the للمحدد وجمع الأسماء بدقة.',
    grammarSummary: {
      ruleTitleEn: 'Sound-First Article Rule (a / an / the) + Plurals',
      ruleTitleAr: 'قاعدة الصوت الأول في a/an و أداة التحديد the والجمع',
      explanationEn:
        'Never leave a singular countable noun bare! Use "a" before consonant sounds (a pen, a university), "an" before vowel sounds (an apple, an hour), and "the" when both speakers know the exact item. Plurals drop "a/an" and add -s/-es.',
      explanationAr:
        'لا يُترك الاسم المفرد المعدود بدون أداة. نضع a قبل الصوت الساكن (a book, a university)، و an قبل الصوت المتحرك (an apple, an hour)، و the للشيء المحدد. ومع الجمع لا نضع a/an.',
      formulaPattern: 'a + consonant sound | an + vowel sound | the + specific noun | plural -s (no a/an)',
      examples: [
        {
          en: 'I have a notebook, an apple, and an hour to study.',
          ar: 'لدي دفتر وتفاحة وساعة للمذاكرة.',
          highlightEn: 'a notebook / an apple / an hour',
        },
        {
          en: 'The keys are right next to the laptop.',
          ar: 'المفاتيح بجانب اللابتوب تماماً.',
          highlightEn: 'The keys / the laptop',
        },
        {
          en: 'She bought two pens and three umbrellas.',
          ar: 'اشترت قلمين وثلاث مظلات.',
          highlightEn: 'two pens / three umbrellas',
        },
      ],
      commonMistake: {
        wrongEn: 'I have a orange, a hour break, and two pen on table.',
        correctEn: 'I have an orange, an hour break, and two pens on the table.',
        whyEn: '"Orange" and silent-h "hour" start with vowel sounds ("an"), "two pens" needs plural -s, and "the table" needs "the".',
        whyAr: 'كلمتا orange و hour تبدآن بصوت متحرك فتأخذان an، و two pens جمع بالـ s، و the table محددة بـ the.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Opening Sound & Specificity Article Detector',
      conceptTitleAr: 'كاشف الصوت الأول وأداة التعريف المناسبة',
      promptEn: 'Switch between noun sounds and specificity to see why spelling alone can fool learners.',
      controls: [
        {
          id: 'noun',
          labelEn: 'Noun Item',
          labelAr: 'الاسم',
          options: [
            { value: 'hour', labelEn: 'hour (silent h)', labelAr: 'hour (h صامت)' },
            { value: 'university', labelEn: 'university (/j/ sound)', labelAr: 'university (يبدأ بصوت y)' },
            { value: 'books', labelEn: 'books (plural)', labelAr: 'books (جمع)' },
          ],
        },
        {
          id: 'scope',
          labelEn: 'Context',
          labelAr: 'السياق',
          options: [
            { value: 'general', labelEn: 'Any / Unspecified', labelAr: 'غير محدد (نكرة)' },
            { value: 'specific', labelEn: 'Known / On this desk', labelAr: 'محدد معروف' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'hour+general',
          outputEn: 'I study English for an hour every day.',
          translationAr: 'أدرس الإنجليزية لمدة ساعة كل يوم.',
          explanationEn: 'Because "h" in "hour" is silent, it starts with the vowel sound /aʊ/, so use "an".',
          explanationAr: 'حرف h في hour صامت، لذا تبدأ الكلمة بصوت متحرك وتأخذ an.',
        },
        {
          combinationKey: 'hour+specific',
          outputEn: 'The hour we practiced together helped a lot!',
          translationAr: 'الساعة التي تدربنا فيها معاً أفادت كثيراً!',
          explanationEn: 'When referring to one specific hour both speakers know, switch to "the".',
          explanationAr: 'عند تحديد ساعة بعينها يعرفها السامع نستخدم the.',
        },
        {
          combinationKey: 'university+general',
          outputEn: 'He visits a university in Cairo.',
          translationAr: 'يزور جامعة في القاهرة.',
          explanationEn: '"University" starts with the consonant /j/ ("yoo") sound, so it takes "a"!',
          explanationAr: 'تبدأ university بصوت الساكن y ("يو") لذا تأخذ a لا an!',
        },
        {
          combinationKey: 'university+specific',
          outputEn: 'The university near the metro is very big.',
          translationAr: 'الجامعة القريبة من المترو كبيرة جداً.',
          explanationEn: 'Specific location -> "the university".',
          explanationAr: 'جامعة محددة بوصف واضح تأخذ the.',
        },
        {
          combinationKey: 'books+general',
          outputEn: 'I carry English books in my backpack.',
          translationAr: 'أحمل كتباً إنجليزية في حقيبتي.',
          explanationEn: 'Plural countable nouns never take "a" or "an".',
          explanationAr: 'الجمع العام لا يأخذ a أو an أبداً.',
        },
        {
          combinationKey: 'books+specific',
          outputEn: 'The books on the desk are mine.',
          translationAr: 'الكتب الموجودة على المكتب لي.',
          explanationEn: '"the" works smoothly with specific plural nouns too.',
          explanationAr: 'تُستخدم the مع الجمع المحدد بشكل طبيعي.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which phrase correctly uses "an" based on opening SPOKEN sound?',
        options: [
          {
            labelEn: 'an university',
            isCorrect: false,
            distractorHintEn: 'Even though "u" is a vowel letter, "university" begins with the consonant /j/ ("yoo") sound.',
            distractorHintAr: 'رغم أنها تبدأ بحرف u، نطقها يبدأ بصوت الساكن y فتأخذ a.',
          },
          {
            labelEn: 'an honest mistake',
            isCorrect: true,
            distractorHintEn: 'Correct! Silent "h" in "honest" makes it start with the vowel sound /ɒ/.',
            distractorHintAr: 'صحيح! حرف h في honest صامت فتبدأ بصوت متحرك وتأخذ an.',
          },
          {
            labelEn: 'an books',
            isCorrect: false,
            distractorHintEn: 'Never use "a/an" before plural nouns.',
            distractorHintAr: 'لا نستخدم a أو an قبل الجمع أبداً.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l4-1',
        titleEn: 'Items on My Study Desk',
        tokens: [
          { textEn: 'Well,', role: 'filler', literalAr: 'حسناً' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'keep', role: 'verb', literalAr: 'أضع / أحتفظ بـ' },
          { textEn: 'a pen', role: 'object', literalAr: 'قلماً' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'an apple on the desk.', role: 'object', literalAr: 'تفاحة على المكتب' },
        ],
        naturalAr: 'حسناً، أحتفظ بقلم وتفاحة على المكتب.',
        usageContextEn: 'Mixing a, an, and specific "the" naturally.',
      },
      {
        id: 'sc-l4-2',
        titleEn: 'Daily Study Habit',
        tokens: [
          { textEn: 'An hour of practice', role: 'subject', literalAr: 'ساعة من التدريب' },
          { textEn: 'makes', role: 'verb', literalAr: 'تصنع' },
          { textEn: 'a huge difference.', role: 'object', literalAr: 'فرقاً كبيراً' },
        ],
        naturalAr: 'ساعة من التدريب تصنع فرقاً كبيراً.',
        usageContextEn: 'Motivational sentence showing silent-h "an hour".',
      },
      {
        id: 'sc-l4-3',
        titleEn: 'Locating Everyday Keys',
        tokens: [
          { textEn: 'The keys', role: 'subject', literalAr: 'المفاتيح' },
          { textEn: 'are', role: 'verb', literalAr: 'تكون' },
          { textEn: 'inside the bag', role: 'object', literalAr: 'داخل الحقيبة' },
          { textEn: 'near', role: 'connector', literalAr: 'قرب' },
          { textEn: 'the door.', role: 'object', literalAr: 'الباب' },
        ],
        naturalAr: 'المفاتيح داخل الحقيبة قرب الباب.',
        usageContextEn: 'Pointing to specific known items around a room.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Packing a Backpack Before Heading Out',
      sceneTitleAr: 'تجهيز حقيبة العمل والدراسة قبل الخروج',
      participants: ['Nadia', 'Hossam'],
      lines: [
        {
          id: 'dl-l4-1',
          speaker: 'Nadia',
          textEn: 'Hey Hossam, it looks cloudy. Do you have an umbrella in your bag?',
          naturalAr: 'أهلاً حسام، الجو غائم. هل معك مظلة في حقيبتك؟',
          focusNoteEn: 'Vowel sound in "umbrella" takes "an".',
        },
        {
          id: 'dl-l4-2',
          speaker: 'Hossam',
          textEn: 'Yes! I have an umbrella, a notebook, and two pens.',
          naturalAr: 'نعم! معي مظلة ودفتر وقلمان.',
        },
        {
          id: 'dl-l4-3',
          speaker: 'Nadia',
          textEn: 'Great! Where are the office keys?',
          naturalAr: 'ممتاز! أين مفاتيح المكتب؟',
          focusNoteEn: '"the office keys" — both speakers know which keys.',
        },
        {
          id: 'dl-l4-4',
          speaker: 'Hossam',
          textEn: 'The keys are on the kitchen table, next to an orange!',
          naturalAr: 'المفاتيح على طاولة المطبخ، بجانب برتقالة!',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l4-1',
        word: 'umbrella',
        ipa: '/ʌmˈbrelə/',
        meaningAr: 'مظلة (شمسية)',
        exampleEn: 'Take an umbrella before leaving.',
        exampleAr: 'خذ مظلة قبل المغادرة.',
        partOfSpeech: 'noun',
      },
      {
        id: 'wb-l4-2',
        word: 'hour',
        ipa: '/ˈaʊər/',
        meaningAr: 'ساعة (٦٠ دقيقة)',
        exampleEn: 'I practiced speaking for an hour.',
        exampleAr: 'تدربتُ على التحدث لمدة ساعة.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: 'Silent H + an',
          tipAr: 'حرف H في hour صامت تماماً! ننطقها "آور" لذلك تأخذ an لا a.',
          tipEn: 'The "h" in "hour" is completely silent, so it starts with a vowel sound ("an hour").',
        },
      },
      {
        id: 'wb-l4-3',
        word: 'the',
        ipa: '/ðə/ or /ðiː/',
        meaningAr: 'أداة التعريف (الـ)',
        exampleEn: 'Open the window and the email.',
        exampleAr: 'افتح النافذة والبريد الإلكتروني.',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/ð/ + /ðiː/ before vowels',
          tipAr: 'ننطق the بذال واضحة (/ð/)، وتصير "ذي" قبل الصوت المتحرك مثل the apple.',
          tipEn: 'Say /ðə/ before consonants ("the book") and /ðiː/ before vowels ("the apple").',
        },
      },
      {
        id: 'wb-l4-4',
        word: 'laptop',
        ipa: '/ˈlæptɑːp/',
        meaningAr: 'حاسوب محمول',
        exampleEn: 'The laptop is fully charged.',
        exampleAr: 'اللابتوب مشحون بالكامل.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'في laptop يوجد صوتان /p/ في الوسط والنهاية — أخرجهما بهواء واضح لا باء.',
          tipEn: 'Keep both /p/ sounds crisp in "laptop" — avoid saying "labtob".',
        },
      },
      {
        id: 'wb-l4-5',
        word: 'notebook',
        ipa: '/ˈnoʊtbʊk/',
        meaningAr: 'دفتر ملاحظات',
        exampleEn: 'Write new chunks in a notebook.',
        exampleAr: 'اكتب العبارات الجديدة في دفتر.',
        partOfSpeech: 'noun',
      },
      {
        id: 'wb-l4-6',
        word: 'envelope',
        ipa: '/ˈenvəloʊp/',
        meaningAr: 'مظروف / ظرف بريدي',
        exampleEn: 'Put the letter inside an envelope.',
        exampleAr: 'ضع الرسالة داخل مظروف.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'حرف V في منتصف envelope و P في آخرها يتطلبان وضوحاً: /v/ مهتز و /p/ بهواء.',
          tipEn: 'Buzz /v/ in the middle and aspirate final /p/ cleanly.',
        },
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l4-1',
        spokenSentenceEn: 'I have an apple and a notebook on the desk.',
        maskedSentenceEn: 'I have ___ apple and a notebook on the desk.',
        missingWord: 'an',
        distractors: ['a', 'two', 'are'],
        meaningAr: 'لدي تفاحة ودفتر على المكتب.',
        hintEn: '"Apple" starts with a vowel sound.',
      },
      {
        id: 'ac-l4-2',
        spokenSentenceEn: 'She waited for an hour near the station.',
        maskedSentenceEn: 'She waited for an ___ near the station.',
        missingWord: 'hour',
        distractors: ['minute', 'book', 'university'],
        meaningAr: 'انتظرت لمدة ساعة قرب المحطة.',
        hintEn: 'Silent-h time word that pairs with "an".',
      },
      {
        id: 'ac-l4-3',
        spokenSentenceEn: 'The phone on the table is mine.',
        maskedSentenceEn: '___ phone on the table is mine.',
        missingWord: 'The',
        distractors: ['An', 'Two', 'These'],
        meaningAr: 'الهاتف الذي على الطاولة لي.',
        hintEn: 'Both speakers know which exact phone.',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l4-1',
        instructionEn: 'Arrange the words using "an" and "the" cleanly:',
        targetSentenceEn: 'I have an apple on the desk',
        shuffledTokens: ['the', 'apple', 'I', 'on', 'an', 'desk', 'have'],
        translationAr: 'لدي تفاحة على المكتب.',
        hintEn: '"an" before "apple", and "the" before "desk".',
      },
      {
        id: 'sb-l4-2',
        instructionEn: 'Describe your study time with silent-h "hour":',
        targetSentenceEn: 'We studied for an hour today',
        shuffledTokens: ['hour', 'today', 'for', 'We', 'an', 'studied'],
        translationAr: 'درسنا لمدة ساعة اليوم.',
        hintEn: 'Subject + verb + "for an hour today".',
      },
      {
        id: 'sb-l4-3',
        instructionEn: 'Describe specific plural objects on the table:',
        targetSentenceEn: 'The keys are on the table',
        shuffledTokens: ['table', 'are', 'The', 'on', 'the', 'keys'],
        translationAr: 'المفاتيح على الطاولة.',
        hintEn: 'Start with "The keys are...".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l4',
      partnerName: 'Nadia',
      partnerRoleEn: 'Study Partner',
      openingMessageEn: 'Ready to head to the library? What do you have in your bag?',
      turns: [
        {
          id: 'bd-l4-t1',
          partnerPromptEn: 'Ready to head to the library? What do you have in your bag?',
          choices: [
            {
              id: 'bd-l4-t1-a',
              textEn: 'I have a laptop, an umbrella, and two notebooks!',
              quality: 'optimal',
              reactionEn: 'All set for rain or shine! Good packing.',
              gentleCoachNoteAr: 'إتقان كامل: a قبل الساكن، an قبل المتحرك، والجمع بدون أداة تنكير.',
              gentleCoachNoteEn: 'Accurate "a", "an", and plural noun without "a".',
              nextTurnId: 'bd-l4-t2',
            },
            {
              id: 'bd-l4-t1-b',
              textEn: 'I have a laptop and an umbrella.',
              quality: 'acceptable',
              reactionEn: 'Smart! You won’t get caught in the rain.',
              gentleCoachNoteAr: 'جملة سليمة وواضحة.',
              gentleCoachNoteEn: 'Clean use of "a" and "an".',
              nextTurnId: 'bd-l4-t2',
            },
            {
              id: 'bd-l4-t1-c',
              textEn: 'I have laptop and a umbrella.',
              quality: 'suboptimal',
              reactionEn: 'Nice! Just remember: "a laptop" and "an umbrella".',
              gentleCoachNoteAr: 'الاسم المفرد لا يُترك عارياً (a laptop)، و umbrella تأخذ an.',
              gentleCoachNoteEn: 'Keep "a" before "laptop" and use "an" before vowel-sound "umbrella".',
              nextTurnId: 'bd-l4-t2',
            },
          ],
        },
        {
          id: 'bd-l4-t2',
          partnerPromptEn: 'How long are we going to study at the library?',
          choices: [
            {
              id: 'bd-l4-t2-a',
              textEn: 'Let us study for an hour and take a short break.',
              quality: 'optimal',
              reactionEn: 'An hour plus a quick break sounds ideal!',
              gentleCoachNoteAr: 'ممتاز: an hour لأن h صامت و a short break.',
              gentleCoachNoteEn: 'Spot-on silent-h "an hour" and "a short break".',
              nextTurnId: 'bd-l4-t3',
            },
            {
              id: 'bd-l4-t2-b',
              textEn: 'For an hour.',
              quality: 'acceptable',
              reactionEn: 'An hour works well for me!',
              gentleCoachNoteAr: 'إجابة قصيرة وصحيحة.',
              gentleCoachNoteEn: 'Short and accurate "an hour".',
              nextTurnId: 'bd-l4-t3',
            },
            {
              id: 'bd-l4-t2-c',
              textEn: 'For a hour.',
              quality: 'suboptimal',
              reactionEn: 'Close! Remember "h" is silent in "hour", so say "an hour".',
              gentleCoachNoteAr: 'تذكر أن h في hour صامتة فنقول an hour.',
              gentleCoachNoteEn: 'Silent "h" -> vowel opening sound -> "an hour".',
              nextTurnId: 'bd-l4-t3',
            },
          ],
        },
        {
          id: 'bd-l4-t3',
          partnerPromptEn: 'Wait — where is the library card?',
          choices: [
            {
              id: 'bd-l4-t3-a',
              textEn: 'Look! The card is right under the green notebook on the desk.',
              quality: 'optimal',
              reactionEn: 'Aha, found it! Thank you — let us go!',
              gentleCoachNoteAr: 'توظيف ذكي لأداة التعريف the للأشياء المعروفة للمتحدثين.',
              gentleCoachNoteEn: 'Accurate "the" for specific visible objects.',
            },
            {
              id: 'bd-l4-t3-b',
              textEn: 'The card is on the desk.',
              quality: 'acceptable',
              reactionEn: 'Got it, thanks!',
              gentleCoachNoteAr: 'جملة دقيقة وبسيطة.',
              gentleCoachNoteEn: 'Clear and grammatically accurate.',
            },
            {
              id: 'bd-l4-t3-c',
              textEn: 'Card on desk!',
              quality: 'suboptimal',
              reactionEn: 'There it is! Full sentence: "The card is on the desk."',
              gentleCoachNoteAr: 'أضف the والفعل is: The card is on the desk.',
              gentleCoachNoteEn: 'Include "the" and the verb "is" for a complete sentence.',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l4',
      scenarioEn: 'List three items on your desk and state how long you study.',
      startCheckpointEn: 'Say out loud: "I have a pen, an apple, and two notebooks for an hour."',
      delayedRecallPromptEn:
        'Describe two items on your desk using "a" and "an", plus one specific item using "the".',
      targetResponseEn: 'I have a pen and an umbrella. The laptop is on the desk for an hour.',
      keyPhrasesToInclude: ['a pen', 'an', 'the', 'an hour'],
      coachReminderAr: 'تذكر دائماً: a university (بصوت y) مقابل an hour (h صامت).',
    },
    conversationStrategy: {
      primaryStrategyName: 'Natural Stalling Fillers',
      titleEn: 'Natural Stalling While Scanning Your Bag or Room',
      titleAr: 'استخدام عبارات التفكير الطبيعية أثناء البحث عن الأشياء',
      stepsEn: [
        'Use a soft stalling filler ("Let me check...", "Hold on a second...") while thinking.',
        'Name items clearly with a/an/the or plural numbers.',
        'Add one extra detail ("The keys are next to the door.").',
      ],
      stepsAr: [
        'استخدم عبارة تفكير طبيعية مثل Let me check... بدل الصمت المفاجئ.',
        'اذكر الأشياء بأدواتها الصحيحة (a/an/the أو الجمع).',
        'أضف مكان الشيء لتكتمل الفائدة.',
      ],
      starterPhrases: [
        { en: 'Let me check my bag for a second...', ar: 'دعني أتفقد حقيبتي لثانية...', whenToUseEn: 'Buying time while looking for an item' },
        { en: 'Wait, here is the notebook!', ar: 'لحظة، ها هو الدفتر!', whenToUseEn: 'Finding a specific item' },
      ],
      activeListeningReactions: ['Oh, found it!', 'Good catch!', 'That helps!'],
      stallingFillers: ['Let me check...', 'Wait a second...', 'Actually, let me look...'],
    },
    roleplayMission: {
      domainTag: 'Airport/Cafe',
      titleEn: 'Mission 4: Airport Security & Bag Check Clarity',
      titleAr: 'مهمة ٤: فحص الحقيبة وتحديد الأغراض في المطار',
      missionGoalEn: 'Name your electronic and personal items clearly with a, an, the, and plurals.',
      missionGoalAr: 'اذكر أغراض حقيبتك بوضوح مستخدماً a و an و the والجمع.',
      openingLineEn: 'Hello! Please tell me what electronics or liquids are inside your backpack.',
      successCriteriaEn: [
        'Use "a" before "laptop" or "charger"',
        'Use "an" before a vowel-sound word (e.g. "an umbrella" or "an adapter")',
        'Use "the" for a specific bag or tray',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Hello! What electronics are inside your bag today?' },
        { speaker: 'Hossam', lineEn: 'Let me check! I have a laptop, an adapter, and two phones inside the backpack.' },
        { speaker: 'Partner', lineEn: 'Thank you, please place the laptop in the grey tray.' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('for an hour', 'Notice silent H and linking between "for", "an", and "hour".', 'اسمع ربط for an hour مع صمت حرف H.'),
      makeYouGlishPhrase('on the desk', 'Hear relaxed /ðə/ before consonant /d/.', 'اسمع نطق the الخفيف قبل الساكن.'),
      makeYouGlishPhrase('a university', 'Hear why "university" uses "a" instead of "an".', 'تحقق سمعياً من سبب أخذ university للأداة a.'),
    ],
  },

  // =========================================================================
  // LESSON 5 (A1) — Present Simple Habits & Do/Does vs Are
  // =========================================================================
  {
    lessonId: 'lesson-5-present-questions',
    orderIndex: 5,
    cefrLevel: 'A1',
    titleEn: 'Workbook 5: Present Simple Routines & Do/Does vs Am/Is/Are',
    titleAr: 'كراسة الدرس ٥: المضارع البسيط للروتين والأسئلة بـ Do/Does مقابل Are',
    estimatedMinutes: 22,
    coreGoalEn:
      'Describe daily habits using Present Simple (with -s for he/she/it), place frequency adverbs accurately, and separate Do/Does from Are.',
    coreGoalAr:
      'وصف روتينك اليومي بالمضارع البسيط والتفريق القاطع بين Do/Does و Am/Is/Are.',
    grammarSummary: {
      ruleTitleEn: 'Action Questions (Do/Does) vs State Questions (Am/Is/Are)',
      ruleTitleAr: 'سؤال الفعل بـ Do/Does مقابل سؤال الصفة والمكان بـ Am/Is/Are',
      explanationEn:
        'Use Present Simple for habits and truths; add -s/-es to affirmative verbs ONLY for he/she/it ("He works"). To ask or negate with an action verb, use Do/Does (or don’t/doesn’t) and reset the main verb to base form ("Does he work?"). Use Am/Is/Are only when there is NO action verb (adjectives, nouns, locations).',
      explanationAr:
        'المضارع البسيط يصف العادات والحقائق (ونضيف s مع he/she/it في الإثبات فقط). عند السؤال أو النفي مع فعل حركة نستخدم Do/Does ويعود الفعل للمصدر، بينما نستخدم Am/Is/Are مع الصفات والأسماء والأماكن فقط.',
      formulaPattern: 'Action Q: Do/Does + S + V1? | State Q: Am/Is/Are + S + Adj/Noun/Place?',
      examples: [
        {
          en: 'I usually practice English before breakfast.',
          ar: 'عادةً أتدرب على الإنجليزية قبل الإفطار.',
          highlightEn: 'usually practice',
        },
        {
          en: 'Does she live in Alexandria? No, she doesn’t.',
          ar: 'هل تعيش في الإسكندرية؟ لا، ليست كذلك.',
          highlightEn: 'Does she live / doesn’t',
        },
        {
          en: 'Do you work remotely, and are you free at noon?',
          ar: 'هل تعمل عن بُعد، وهل أنت متفرغ ظهراً؟',
          highlightEn: 'Do you work / are you free',
        },
      ],
      commonMistake: {
        wrongEn: 'Are you speak English? Does he works here?',
        correctEn: 'Do you speak English? Does he work here?',
        whyEn: '"speak" is an action verb so use "Do"; after "Does", drop the -s on "work".',
        whyAr: 'الفعل speak فعل حركة فيحتاج Do لا Are، وبعد Does نحذف s من work.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Action Verb vs State Question Switcher',
      conceptTitleAr: 'مبدّل أسئلة الفعل مقابل الصفة/الحالة',
      promptEn: 'Toggle predicate type and subject to observe when English picks Do/Does vs Am/Is/Are.',
      controls: [
        {
          id: 'predicate',
          labelEn: 'Question Target',
          labelAr: 'نوع السؤال',
          options: [
            { value: 'action', labelEn: 'Action Verb (work / practice)', labelAr: 'فعل حركة' },
            { value: 'state', labelEn: 'Adjective / Place (ready / free)', labelAr: 'صفة أو مكان' },
          ],
        },
        {
          id: 'subj',
          labelEn: 'Subject',
          labelAr: 'الفاعل',
          options: [
            { value: 'you', labelEn: 'you', labelAr: 'أنت' },
            { value: 'he', labelEn: 'he / she', labelAr: 'هو / هي' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'action+you',
          outputEn: 'Do you practice English every morning?',
          translationAr: 'هل تتدرب على الإنجليزية كل صباح؟',
          explanationEn: '"practice" is an action verb and "you" pairs with "Do".',
          explanationAr: 'الفعل practice فعل حركة ويأخذ Do مع الضمير you.',
        },
        {
          combinationKey: 'action+he',
          outputEn: 'Does he practice English every morning?',
          translationAr: 'هل يتدرب هو على الإنجليزية كل صباح؟',
          explanationEn: 'With "he/she", use "Does" and keep "practice" in base form (no -s)!',
          explanationAr: 'مع he/she نستخدم Does ويعود الفعل practice للمصدر بلا s.',
        },
        {
          combinationKey: 'state+you',
          outputEn: 'Are you ready for the morning standup?',
          translationAr: 'هل أنت مستعد لاجتماع الصباح؟',
          explanationEn: '"ready" is an adjective (no action verb), so use "Are you...?".',
          explanationAr: 'كلمة ready صفة وليست فعلاً، لذا نسأل بـ Are you.',
        },
        {
          combinationKey: 'state+he',
          outputEn: 'Is he available at five o’clock?',
          translationAr: 'هل هو متاح الساعة الخامسة؟',
          explanationEn: '"available" is an adjective for singular "he", so ask "Is he...?".',
          explanationAr: 'كلمة available صفة للمفرد he، لذا نبدأ بـ Is he.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which question asks correctly about someone’s daily coding routine?',
        options: [
          {
            labelEn: 'Are you write Python every day?',
            isCorrect: false,
            distractorHintEn: '"write" is a main action verb, so "Are" cannot introduce it in Present Simple.',
            distractorHintAr: 'الفعل write فعل حركة ولا يُسأل عنه بـ Are في المضارع البسيط.',
          },
          {
            labelEn: 'Do you writes Python every day?',
            isCorrect: false,
            distractorHintEn: '"you" never adds -s to the verb.',
            distractorHintAr: 'الضمير you لا يأخذ s مع الفعل.',
          },
          {
            labelEn: 'Do you write Python every day?',
            isCorrect: true,
            distractorHintEn: 'Exact match: "Do" + "you" + base action verb "write".',
            distractorHintAr: 'صحيح تماماً: Do + you + الفعل المجرد write.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l5-1',
        titleEn: 'Daily Study Routine',
        tokens: [
          { textEn: 'Usually,', role: 'filler', literalAr: 'عادةً' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'review', role: 'verb', literalAr: 'أراجع' },
          { textEn: 'new words', role: 'object', literalAr: 'كلمات جديدة' },
          { textEn: 'before', role: 'connector', literalAr: 'قبل' },
          { textEn: 'work starts.', role: 'object', literalAr: 'بداية العمل' },
        ],
        naturalAr: 'عادةً أراجع كلمات جديدة قبل بداية العمل.',
        usageContextEn: 'Stating an everyday personal habit.',
      },
      {
        id: 'sc-l5-2',
        titleEn: 'Action Question in Routine',
        tokens: [
          { textEn: 'Do', role: 'verb', literalAr: 'هل' },
          { textEn: 'you', role: 'subject', literalAr: 'أنت' },
          { textEn: 'understand', role: 'verb', literalAr: 'تفهم' },
          { textEn: 'every English video?', role: 'object', literalAr: 'كل فيديو إنجليزي' },
        ],
        naturalAr: 'هل تفهم كل فيديو إنجليزي؟',
        usageContextEn: 'Asking a study partner about comprehension.',
      },
      {
        id: 'sc-l5-3',
        titleEn: 'Third-Person Habit',
        tokens: [
          { textEn: 'My teammate', role: 'subject', literalAr: 'زميلي' },
          { textEn: 'checks', role: 'verb', literalAr: 'يتفقد' },
          { textEn: 'the logs', role: 'object', literalAr: 'السجلات' },
          { textEn: 'every morning.', role: 'object', literalAr: 'كل صباح' },
        ],
        naturalAr: 'يتفقد زميلي السجلات كل صباح.',
        usageContextEn: 'Remembering the -s on singular third-person verbs.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Comparing Morning Routines Before Work',
      sceneTitleAr: 'مقارنة الروتين الصباحي قبل بدء العمل',
      participants: ['Liam', 'Hossam'],
      lines: [
        {
          id: 'dl-l5-1',
          speaker: 'Liam',
          textEn: 'Hey Hossam! Do you usually start work early in the morning?',
          naturalAr: 'أهلاً حسام! هل تبدأ عملك باكراً في الصباح عادةً؟',
          focusNoteEn: 'Frequency adverb "usually" goes right before "start".',
        },
        {
          id: 'dl-l5-2',
          speaker: 'Hossam',
          textEn: 'Yes, I usually wake up at seven and practice English for twenty minutes.',
          naturalAr: 'نعم، عادةً أستيقظ في السابعة وأتدرب على الإنجليزية لعشرين دقيقة.',
        },
        {
          id: 'dl-l5-3',
          speaker: 'Liam',
          textEn: 'Nice! Does your brother study English every day too?',
          naturalAr: 'رائع! هل يدرس أخوك الإنجليزية كل يوم أيضاً؟',
          focusNoteEn: 'Look at "Does your brother study" (base verb!).',
        },
        {
          id: 'dl-l5-4',
          speaker: 'Hossam',
          textEn: 'He doesn’t study in the morning, because he works late, so he practices at night.',
          naturalAr: 'هو لا يدرس صباحاً لأنه يعمل متأخراً، لذا يتدرب ليلاً.',
          focusNoteEn: 'Clean "doesn’t study" vs "works" + "practices".',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l5-1',
        word: 'every',
        ipa: '/ˈevri/',
        meaningAr: 'كل (للروتين والتكرار)',
        exampleEn: 'I write code every day.',
        exampleAr: 'أكتب الكود كل يوم.',
        partOfSpeech: 'adjective',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'انطق حرف V في every باهتزاز الشفة (/v/) — ولا تدمج every day ككلمة واحدة إلا كصفة.',
          tipEn: 'Vibrate /v/ cleanly in "every" (never /f/), and write "every day" as two words for "each day".',
        },
      },
      {
        id: 'wb-l5-2',
        word: 'usually',
        ipa: '/ˈjuːʒuəli/',
        meaningAr: 'عادةً (حوالي ٨٠٪)',
        exampleEn: 'She usually listens to podcasts after lunch.',
        exampleAr: 'هي تستمع للبودكاست بعد الغداء عادةً.',
        partOfSpeech: 'adverb',
      },
      {
        id: 'wb-l5-3',
        word: 'practice',
        ipa: '/ˈpræktɪs/',
        meaningAr: 'يتدرب / يمارس',
        exampleEn: 'How often do you practice speaking?',
        exampleAr: 'كم مرة تتدرب على التحدث؟',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'حرف P في بداية practice يُنطق بدفعة هواء قوية — ليس "براكتس" بالباء.',
          tipEn: 'Aspirate the opening /p/ in "practice" so it does not sound like /b/.',
        },
      },
      {
        id: 'wb-l5-4',
        word: 'understand',
        ipa: '/ˌʌndərˈstænd/',
        meaningAr: 'يفهم',
        exampleEn: 'Do you understand the main rule?',
        exampleAr: 'هل تفهم القاعدة الأساسية؟',
        partOfSpeech: 'verb',
      },
      {
        id: 'wb-l5-5',
        word: 'evening',
        ipa: '/ˈiːvnɪŋ/',
        meaningAr: 'المساء',
        exampleEn: 'We study in the evening.',
        exampleAr: 'ندرس في المساء.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'صوت V في evening مجهور (/iːvnɪŋ/) — ركّز على عدم قلبه لفاء.',
          tipEn: 'Voice /v/ in "evening" instead of /f/.',
        },
      },
      {
        id: 'wb-l5-6',
        word: 'look for',
        ipa: '/lʊk fɔːr/',
        meaningAr: 'يبحث عن',
        exampleEn: 'What tools are you looking for?',
        exampleAr: 'ما الأدوات التي تبحث عنها؟',
        partOfSpeech: 'phrase',
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l5-1',
        spokenSentenceEn: 'Do you practice speaking English every evening?',
        maskedSentenceEn: '___ you practice speaking English every evening?',
        missingWord: 'Do',
        distractors: ['Are', 'Does', 'Is'],
        meaningAr: 'هل تتدرب على التحدث بالإنجليزية كل مساء؟',
        hintEn: '"Practice" is an action verb with "you".',
      },
      {
        id: 'ac-l5-2',
        spokenSentenceEn: 'She usually checks her trade journal at eight.',
        maskedSentenceEn: 'She ___ checks her trade journal at eight.',
        missingWord: 'usually',
        distractors: ['yesterday', 'tomorrow', 'never'],
        meaningAr: 'هي تراجع سجل تداولها الساعة الثامنة عادةً.',
        hintEn: 'Listen for the frequency adverb between subject and main verb.',
      },
      {
        id: 'ac-l5-3',
        spokenSentenceEn: 'Does he live near the office?',
        maskedSentenceEn: 'Does he ___ near the office?',
        missingWord: 'live',
        distractors: ['lives', 'living', 'lived'],
        meaningAr: 'هل يعيش قرب المكتب؟',
        hintEn: 'After "Does", the main verb returns to base form.',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l5-1',
        instructionEn: 'Form a clean Present Simple habit question:',
        targetSentenceEn: 'Do you practice English every morning',
        shuffledTokens: ['morning', 'Do', 'you', 'every', 'English', 'practice'],
        translationAr: 'هل تتدرب على الإنجليزية كل صباح؟',
        hintEn: 'Start with "Do you" + base verb.',
      },
      {
        id: 'sb-l5-2',
        instructionEn: 'Place "usually" in its natural English position:',
        targetSentenceEn: 'I usually study before work',
        shuffledTokens: ['before', 'usually', 'I', 'work', 'study'],
        translationAr: 'عادةً أذاكر قبل العمل.',
        hintEn: 'Subject "I" + adverb "usually" + verb "study".',
      },
      {
        id: 'sb-l5-3',
        instructionEn: 'Ask about someone’s brother using Does:',
        targetSentenceEn: 'Does he work from home',
        shuffledTokens: ['from', 'he', 'work', 'Does', 'home'],
        translationAr: 'هل يعمل من المنزل؟',
        hintEn: 'Use "Does he" + base verb "work".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l5',
      partnerName: 'Liam',
      partnerRoleEn: 'Remote Developer Peer',
      openingMessageEn: 'Morning Hossam! How do you structure your study mornings?',
      turns: [
        {
          id: 'bd-l5-t1',
          partnerPromptEn: 'Morning Hossam! How do you structure your study mornings?',
          choices: [
            {
              id: 'bd-l5-t1-a',
              textEn: 'I usually listen to a short lesson first, then I review my cards. Do you study mornings too?',
              quality: 'optimal',
              reactionEn: 'Love that flow! Yes, I usually read articles with coffee at 8 AM.',
              gentleCoachNoteAr: 'تطبيق مثالي لـ usually + مضارع بسيط + سؤال Do you.',
              gentleCoachNoteEn: 'Natural routine order + "usually" + "Do you...?" follow-up.',
              nextTurnId: 'bd-l5-t2',
            },
            {
              id: 'bd-l5-t1-b',
              textEn: 'I usually study for thirty minutes before work.',
              quality: 'acceptable',
              reactionEn: 'Thirty minutes every morning adds up fast!',
              gentleCoachNoteAr: 'جملة مضبوطة جداً في موضع usually.',
              gentleCoachNoteEn: 'Clean Present Simple habit statement.',
              nextTurnId: 'bd-l5-t2',
            },
            {
              id: 'bd-l5-t1-c',
              textEn: 'Usually I am study English every morning.',
              quality: 'suboptimal',
              reactionEn: 'Awesome habit! Tip: say "I usually study" without "am".',
              gentleCoachNoteAr: 'لا نضع am قبل الفعل المجرد في الروتين؛ الصحيح I usually study.',
              gentleCoachNoteEn: 'Drop "am" before a base routine verb and put "usually" after "I".',
              nextTurnId: 'bd-l5-t2',
            },
          ],
        },
        {
          id: 'bd-l5-t2',
          partnerPromptEn: 'Wait — does our teammate Sami live in Cairo or Alexandria?',
          choices: [
            {
              id: 'bd-l5-t2-a',
              textEn: 'He lives in Alexandria, and he works remotely from there.',
              quality: 'optimal',
              reactionEn: 'Oh nice! Alexandria is beautiful by the sea.',
              gentleCoachNoteAr: 'أحسنت! أضفت s الفعل مع He في lives و works.',
              gentleCoachNoteEn: 'Accurate third-person singular -s on both "lives" and "works".',
              nextTurnId: 'bd-l5-t3',
            },
            {
              id: 'bd-l5-t2-b',
              textEn: 'He lives in Alexandria.',
              quality: 'acceptable',
              reactionEn: 'Got it, thanks!',
              gentleCoachNoteAr: 'صحيحة ودقيقة.',
              gentleCoachNoteEn: 'Accurate singular verb agreement.',
              nextTurnId: 'bd-l5-t3',
            },
            {
              id: 'bd-l5-t2-c',
              textEn: 'He live in Alexandria.',
              quality: 'suboptimal',
              reactionEn: 'Aha! Small reminder: with "He", add -s -> "He lives in Alexandria."',
              gentleCoachNoteAr: 'في الإثبات مع He/She/It نضيف s للفعل: He lives.',
              gentleCoachNoteEn: 'Affirmative statements with "he" take -s: "He lives".',
              nextTurnId: 'bd-l5-t3',
            },
          ],
        },
        {
          id: 'bd-l5-t3',
          partnerPromptEn: 'Quick question before I go: are you free for a quick call later?',
          choices: [
            {
              id: 'bd-l5-t3-a',
              textEn: 'Yes, I am free at six! Does that time work for you?',
              quality: 'optimal',
              reactionEn: 'Six o’clock works great — talk soon!',
              gentleCoachNoteAr: 'رائع! فرّقت بين I am free (صفة) و Does that time work (فعل).',
              gentleCoachNoteEn: 'Great mix of state ("I am free") and action question ("Does... work?").',
            },
            {
              id: 'bd-l5-t3-b',
              textEn: 'Yes, I am free at six.',
              quality: 'acceptable',
              reactionEn: 'Perfect, see you at six!',
              gentleCoachNoteAr: 'إجابة واضحة وسليمة.',
              gentleCoachNoteEn: 'Clear and accurate.',
            },
            {
              id: 'bd-l5-t3-c',
              textEn: 'Yes, I do free at six.',
              quality: 'suboptimal',
              reactionEn: 'Sounds good! For adjectives like "free", use "I am free at six."',
              gentleCoachNoteAr: 'كلمة free صفة، فتأخذ I am free وليس I do free.',
              gentleCoachNoteEn: '"free" is an adjective, so pair it with "I am", not "I do".',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l5',
      scenarioEn: 'Ask a developer peer about their daily habit and share yours.',
      startCheckpointEn: 'Say out loud: "I usually practice every morning. Do you study at night?"',
      delayedRecallPromptEn:
        'Without reading back, state one daily habit with "usually" and ask two questions: one using "Do you..." and one using "Are you...".',
      targetResponseEn: 'I usually study every morning. Do you work remotely? Are you free later?',
      keyPhrasesToInclude: ['usually', 'Do you', 'Are you'],
      coachReminderAr: 'تذكر أن Action Verb يأخذ Do/Does والصفة أو المكان يأخذ Am/Is/Are.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Answer -> Add -> Ask',
      titleEn: 'Daily Routine Conversations with "Answer -> Add -> Ask"',
      titleAr: 'إدارة حوار الروتين اليومي بقاعدة (أجب ← أضف ← اسأل)',
      stepsEn: [
        'Answer with your daily habit ("I usually wake up at 7.").',
        'Add a concrete detail ("I practice speaking for 20 minutes.").',
        'Ask a natural Do/Does or Are question ("How often do you practice?").',
      ],
      stepsAr: [
        'أجب عن عادتك اليومية باستخدام usually أو every day.',
        'أضف تفصيلاً محدداً (الوقت أو النشاط).',
        'اسأل سؤالاً باستخدام Do you أو Are you ليكمل زميلك الحديث.',
      ],
      starterPhrases: [
        { en: 'How often do you check the server logs?', ar: 'كم مرة تراجع سجلات السيرفر؟', whenToUseEn: 'Asking about work habits' },
        { en: 'Do you usually work from home?', ar: 'هل تعمل من المنزل عادةً؟', whenToUseEn: 'Casual remote work small talk' },
      ],
      activeListeningReactions: ['That’s a solid habit!', 'Makes sense!', 'Oh, cool!'],
      stallingFillers: ['Well, usually...', 'To be honest...', 'Let me think...'],
    },
    roleplayMission: {
      domainTag: 'Daily Standup',
      titleEn: 'Mission 5: Daily Work & Study Habit Check-In',
      titleAr: 'مهمة ٥: حوار الروتين اليومي في فريق العمل',
      missionGoalEn: 'Describe your usual morning coding/study routine and ask one action question + one state question.',
      missionGoalAr: 'صف روتينك الصباحي المعتاد واسأل زميلك سؤال فعل بـ Do وسؤال حالة بـ Are.',
      openingLineEn: 'Hey Hossam! What does your typical morning routine look like?',
      successCriteriaEn: [
        'Place "usually" or "always" before the main verb',
        'Use "Do you..." or "Does..." with an action verb',
        'Use "Are you..." only with an adjective, noun, or location',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Hey Hossam! What does your typical morning look like?' },
        { speaker: 'Hossam', lineEn: 'I usually wake up at seven and review my Python tasks. Do you start early too? Are you busy right now?' },
        { speaker: 'Partner', lineEn: 'I start at eight, and yes, I am free for five minutes!' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('do you usually', 'Hear how "do you" blends smoothly before "usually".', 'اسمع دمج do you قبل usually في الكلام السريع.'),
      makeYouGlishPhrase('are you ready', 'Compare "Are you" state intonation vs "Do you" action questions.', 'قارن نغمة سؤال الحالة Are you بسؤال الفعل.'),
      makeYouGlishPhrase('every morning', 'Check voiced /v/ inside "every".', 'تأكد من اهتزاز حرف V في every.'),
    ],
  },

  // =========================================================================
  // LESSON 6 (A1) — Prepositions Rescue (in, on, at, for, since)
  // =========================================================================
  {
    lessonId: 'lesson-6-prepositions-rescue',
    orderIndex: 6,
    cefrLevel: 'A1',
    titleEn: 'Workbook 6: Prepositions Pyramid (in, on, at, for, since) & Collocations',
    titleAr: 'كراسة الدرس ٦: هرم حروف الجر (in, on, at, for, since) والتراكيب الثابتة',
    estimatedMinutes: 22,
    coreGoalEn:
      'Stop translating Arabic prepositions literally by locking in AT/ON/IN, distinguishing FOR vs SINCE, and using fixed chunks like "good at" and "interested in".',
    coreGoalAr:
      'التخلص من الترجمة الحرفية لحروف الجر عبر هرم AT/ON/IN والفرق بين for و since وحفظ التراكيب الجاهزة.',
    grammarSummary: {
      ruleTitleEn: 'The AT-ON-IN Pyramid + FOR/SINCE + Fixed Adjective Pairs',
      ruleTitleAr: 'هرم الوقت والمكان (AT / ON / IN) + FOR و SINCE + حروف الجر الثابتة',
      explanationEn:
        'Use AT for exact clock points & specific spots (at 9 AM, at home, at night), ON for days & dates (on Monday, on May 5), and IN for wider containers like months, years, cities, and morning/evening (in Cairo, in the morning). Use FOR + length of time (for 2 years) and SINCE + starting point (since 2024). Memorize "good at", "interested in", "proud of", and "on time".',
      explanationAr:
        'نستخدم AT للساعات المحددة والأماكن الدقيقة (at 9 AM, at home, at night)، و ON للأيام والتواريخ (on Monday)، و IN للشهور والسنوات والمدن وفترات اليوم (in Cairo, in the morning). للمدة المحسوبة نستخدم for ولبداية التاريخ since. ونحفظ: good at و interested in و on time.',
      formulaPattern: 'AT (point/time) < ON (day/date) < IN (month/city/period) | FOR + duration vs SINCE + start point',
      examples: [
        {
          en: 'Our sprint review starts at 10 AM on Monday in Cairo.',
          ar: 'تبدأ مراجعة العمل الساعة ١٠ صباحاً يوم الاثنين في القاهرة.',
          highlightEn: 'at 10 AM / on Monday / in Cairo',
        },
        {
          en: 'I have studied trading for two years, since 2024.',
          ar: 'أدرس التداول منذ سنتين، منذ عام ٢٠٢٤.',
          highlightEn: 'for two years / since 2024',
        },
        {
          en: 'Hossam is good at debugging and interested in AI agents.',
          ar: 'حسام بارع في تتبع الأخطاء ومهتم بوكلاء الذكاء الاصطناعي.',
          highlightEn: 'good at / interested in',
        },
      ],
      commonMistake: {
        wrongEn: 'I am good in coding on the morning since two years.',
        correctEn: 'I am good at coding in the morning, and I have coded for two years.',
        whyEn: 'Say "good at" (not "good in"), "in the morning" (not "on"), and "for" before duration ("two years").',
        whyAr: 'نقول good at لا good in، و in the morning لا on، ومع المدة المحسوبة نضع for لا since.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Time-Scale & Preposition Pyramid Simulator',
      conceptTitleAr: 'محاكي هرم حروف الجر (نقطة ← يوم ← شهر/فترة)',
      promptEn: 'Select a time/place unit or duration marker to reveal the exact preposition rule.',
      controls: [
        {
          id: 'category',
          labelEn: 'Reference Type',
          labelAr: 'النوع',
          options: [
            { value: 'clock', labelEn: 'Clock Time (9:00 AM)', labelAr: 'ساعة دقيقة' },
            { value: 'day', labelEn: 'Day / Date (Friday)', labelAr: 'يوم / تاريخ' },
            { value: 'period', labelEn: 'City / Morning / Month', labelAr: 'مدينة / فترة / شهر' },
          ],
        },
        {
          id: 'span',
          labelEn: 'Time Span',
          labelAr: 'المدة أو البداية',
          options: [
            { value: 'for', labelEn: 'Length (2 years)', labelAr: 'مدة محسوبة' },
            { value: 'since', labelEn: 'Start Point (2024)', labelAr: 'نقطة البداية' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'clock+for',
          outputEn: 'We meet at 9:00 AM and practice for thirty minutes.',
          translationAr: 'نلتقي الساعة ٩ صباحاً ونتدرب لمدة ٣٠ دقيقة.',
          explanationEn: 'Exact clock time uses "at"; length of time uses "for".',
          explanationAr: 'الساعة الدقيقة تأخذ at، والمدة المحسوبة تأخذ for.',
        },
        {
          combinationKey: 'clock+since',
          outputEn: 'He has been online at his desk since 9:00 AM.',
          translationAr: 'هو متصل على مكتبه منذ الساعة ٩ صباحاً.',
          explanationEn: '"at his desk" marks the spot; "since 9:00 AM" marks the start time.',
          explanationAr: 'المكان الدقيق يأخذ at، وبداية الزمن تأخذ since.',
        },
        {
          combinationKey: 'day+for',
          outputEn: 'I work on Friday for four hours.',
          translationAr: 'أعمل يوم الجمعة لمدة أربع ساعات.',
          explanationEn: 'Days of the week always use "on"; duration uses "for".',
          explanationAr: 'أيام الأسبوع تأخذ on دائماً، والمدة تأخذ for.',
        },
        {
          combinationKey: 'day+since',
          outputEn: 'The server has been stable since Friday on our VPS.',
          translationAr: 'السيرفر مستقر منذ يوم الجمعة على خادمنا.',
          explanationEn: '"since Friday" marks the starting day up to now.',
          explanationAr: 'since Friday تحدد يوم البداية وحتى الآن.',
        },
        {
          combinationKey: 'period+for',
          outputEn: 'I live in Cairo and study in the morning for two hours.',
          translationAr: 'أعيش في القاهرة وأدرس في الصباح لمدة ساعتين.',
          explanationEn: 'Cities and "the morning" use "in"; total length uses "for".',
          explanationAr: 'المدن وفترات اليوم (ما عدا at night) تأخذ in.',
        },
        {
          combinationKey: 'period+since',
          outputEn: 'I have lived in Cairo since 2021.',
          translationAr: 'أعيش في القاهرة منذ عام ٢٠٢١.',
          explanationEn: 'Cities take "in"; starting year takes "since".',
          explanationAr: 'المدينة تأخذ in وسنة البداية تأخذ since.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Choose the sentence with zero preposition errors:',
        options: [
          {
            labelEn: 'I am interested on AI and good in Python since three years.',
            isCorrect: false,
            distractorHintEn: 'Fixes needed: "interested IN", "good AT", and "FOR three years".',
            distractorHintAr: 'الصواب: interested in و good at و for three years.',
          },
          {
            labelEn: 'I am interested in AI and good at Python for three years.',
            isCorrect: true,
            distractorHintEn: 'Spot on: fixed pairs "interested in" + "good at" + duration "for".',
            distractorHintAr: 'دقيقة تماماً: interested in و good at و for للمدة.',
          },
          {
            labelEn: 'I am interested at AI on the morning.',
            isCorrect: false,
            distractorHintEn: 'Use "interested IN" and "IN the morning".',
            distractorHintAr: 'نقول interested in و in the morning.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l6-1',
        titleEn: 'Skills & Focus Chunk',
        tokens: [
          { textEn: 'Personally,', role: 'filler', literalAr: 'شخصياً' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'am good at', role: 'verb', literalAr: 'ماهر في' },
          { textEn: 'Python', role: 'object', literalAr: 'بايثون' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'interested in AI.', role: 'object', literalAr: 'مهتم بالذكاء الاصطناعي' },
        ],
        naturalAr: 'شخصياً، أنا بارع في بايثون ومهتم بالذكاء الاصطناعي.',
        usageContextEn: 'Great self-introduction chunk for tech or career chats.',
      },
      {
        id: 'sc-l6-2',
        titleEn: 'Schedule Time Pyramid',
        tokens: [
          { textEn: 'Our session', role: 'subject', literalAr: 'جلستنا' },
          { textEn: 'starts', role: 'verb', literalAr: 'تبدأ' },
          { textEn: 'at nine o’clock', role: 'object', literalAr: 'الساعة التاسعة' },
          { textEn: 'on Monday.', role: 'object', literalAr: 'يوم الاثنين' },
        ],
        naturalAr: 'تبدأ جلستنا الساعة التاسعة يوم الاثنين.',
        usageContextEn: 'Combining AT (hour) and ON (day) smoothly.',
      },
      {
        id: 'sc-l6-3',
        titleEn: 'Experience Duration',
        tokens: [
          { textEn: 'We', role: 'subject', literalAr: 'نحن' },
          { textEn: 'have worked together', role: 'verb', literalAr: 'عملنا معاً' },
          { textEn: 'for two years', role: 'object', literalAr: 'لمدة سنتين' },
          { textEn: 'since 2024.', role: 'object', literalAr: 'منذ ٢٠٢٤' },
        ],
        naturalAr: 'عملنا معاً لمدة سنتين منذ عام ٢٠٢٤.',
        usageContextEn: 'Separating duration ("for") from origin year ("since").',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Pre-Project Kickoff Chat About Skills & Timing',
      sceneTitleAr: 'دردشة تنسيق المواعيد والمهارات قبل بدء المشروع',
      participants: ['Elena', 'Hossam'],
      lines: [
        {
          id: 'dl-l6-1',
          speaker: 'Elena',
          textEn: 'Welcome aboard, Hossam! What areas are you most interested in?',
          naturalAr: 'أهلاً بك معنا يا حسام! ما المجالات التي تهتم بها أكثر؟',
          focusNoteEn: 'Notice "interested in" (never "interested on").',
        },
        {
          id: 'dl-l6-2',
          speaker: 'Hossam',
          textEn: 'Thank you! I am interested in AI systems, and I am pretty good at FastAPI and Docker.',
          naturalAr: 'شكراً لك! أنا مهتم بأنظمة الذكاء الاصطناعي، وماهر جداً في FastAPI و Docker.',
        },
        {
          id: 'dl-l6-3',
          speaker: 'Elena',
          textEn: 'Awesome! How long have you built apps in Python?',
          naturalAr: 'ممتاز! منذ متى وأنت تبني تطبيقات بلغة بايثون؟',
        },
        {
          id: 'dl-l6-4',
          speaker: 'Hossam',
          textEn: 'I have built APIs for three years, since 2023. Let us meet at 10 AM on Tuesday!',
          naturalAr: 'أبني واجهات برمجية منذ ثلاث سنوات، منذ ٢٠٢٣. لنلتقِ الساعة ١٠ صباحاً يوم الثلاثاء!',
          focusNoteEn: '"for three years" + "since 2023" + "at 10 AM on Tuesday".',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l6-1',
        word: 'good at',
        ipa: '/ɡʊd æt/',
        meaningAr: 'ماهر في / جيد في',
        exampleEn: 'She is good at explaining math.',
        exampleAr: 'هي بارعة في شرح الرياضيات.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l6-2',
        word: 'interested in',
        ipa: '/ˈɪntrəstɪd ɪn/',
        meaningAr: 'مهتم بـ',
        exampleEn: 'I am interested in building LLM tools.',
        exampleAr: 'أنا مهتم ببناء أدوات النماذج اللغوية.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l6-3',
        word: 'on time',
        ipa: '/ɑːn taɪm/',
        meaningAr: 'في الموعد بالضبط',
        exampleEn: 'The deploy finished on time.',
        exampleAr: 'اكتمل النشر في الموعد المحدد.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l6-4',
        word: 'for / since',
        ipa: '/fɔːr/ /sɪns/',
        meaningAr: 'لمدة / منذ',
        exampleEn: 'I studied for an hour since 8 AM.',
        exampleAr: 'درستُ لمدة ساعة منذ الثامنة صباحاً.',
        partOfSpeech: 'preposition',
      },
      {
        id: 'wb-l6-5',
        word: 'proud of',
        ipa: '/praʊd ʌv/',
        meaningAr: 'فخور بـ',
        exampleEn: 'I am proud of my steady progress.',
        exampleAr: 'أنا فخور بتقدمي المستمر.',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/ + /v/ in of',
          tipAr: 'ابدأ proud بـ /p/ بهواء واضح، وتذكّر أن كلمة of تُنطق /ʌv/ بـ V لا F!',
          tipEn: 'Aspirate /p/ in "proud" and voice the final /v/ in "of" (/ʌv/, not /ʌf/).',
        },
      },
      {
        id: 'wb-l6-6',
        word: 'Thursday',
        ipa: '/ˈθɜːrzdeɪ/',
        meaningAr: 'يوم الخميس',
        exampleEn: 'Our review is on Thursday.',
        exampleAr: 'مراجعتنا يوم الخميس.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/θ/ vs /t/',
          tipAr: 'تبدأ كلمة Thursday بصوت الثاء /θ/ مع طي اللسان قليلاً في المقطع الأول — ليس "تيرزداي".',
          tipEn: 'Open "Thursday" with voiceless interdental /θ/, never /t/ or /s/.',
        },
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l6-1',
        spokenSentenceEn: 'I study English at nine in the morning on Saturday.',
        maskedSentenceEn: 'I study English ___ nine in the morning on Saturday.',
        missingWord: 'at',
        distractors: ['on', 'in', 'since'],
        meaningAr: 'أدرس الإنجليزية الساعة التاسعة صباحاً يوم السبت.',
        hintEn: 'Exact clock times take the smallest time-point preposition.',
      },
      {
        id: 'ac-l6-2',
        spokenSentenceEn: 'Hossam is really good at troubleshooting servers.',
        maskedSentenceEn: 'Hossam is really good ___ troubleshooting servers.',
        missingWord: 'at',
        distractors: ['in', 'on', 'for'],
        meaningAr: 'حسام بارع حقاً في تشخيص أعطال السيرفرات.',
        hintEn: 'Never translate literally from Arabic "في" — lock in "good ___".',
      },
      {
        id: 'ac-l6-3',
        spokenSentenceEn: 'We have tested this bot for six months.',
        maskedSentenceEn: 'We have tested this bot ___ six months.',
        missingWord: 'for',
        distractors: ['since', 'at', 'on'],
        meaningAr: 'اختبرنا هذا البوت لمدة ستة أشهر.',
        hintEn: '"Six months" is a duration length, not a starting date.',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l6-1',
        instructionEn: 'Build a schedule sentence using "at" and "on":',
        targetSentenceEn: 'I study English at nine on Monday',
        shuffledTokens: ['on', 'nine', 'English', 'I', 'at', 'Monday', 'study'],
        translationAr: 'أدرس الإنجليزية الساعة التاسعة يوم الاثنين.',
        hintEn: 'Place "at" before "nine" and "on" before "Monday".',
      },
      {
        id: 'sb-l6-2',
        instructionEn: 'Combine two fixed skill collocations:',
        targetSentenceEn: 'She is good at math and interested in AI',
        shuffledTokens: ['in', 'good', 'and', 'AI', 'She', 'at', 'interested', 'is', 'math'],
        translationAr: 'هي بارعة في الرياضيات ومهتمة بالذكاء الاصطناعي.',
        hintEn: 'Pair "good at" and "interested in".',
      },
      {
        id: 'sb-l6-3',
        instructionEn: 'Express a duration and starting year cleanly:',
        targetSentenceEn: 'We worked here for two years',
        shuffledTokens: ['two', 'here', 'for', 'worked', 'years', 'We'],
        translationAr: 'عملنا هنا لمدة سنتين.',
        hintEn: 'Duration "two years" follows "for".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l6',
      partnerName: 'Elena',
      partnerRoleEn: 'Engineering Team Lead',
      openingMessageEn: 'Hi Hossam! When can we schedule our next API review, and what are you focusing on?',
      turns: [
        {
          id: 'bd-l6-t1',
          partnerPromptEn: 'Hi Hossam! When can we schedule our next API review?',
          choices: [
            {
              id: 'bd-l6-t1-a',
              textEn: 'Let us meet on Thursday at 10 AM. I work best in the morning!',
              quality: 'optimal',
              reactionEn: 'Thursday at 10 AM works great for me too!',
              gentleCoachNoteAr: 'تطبيق مثالي لهرم الزمن: on Thursday + at 10 AM + in the morning.',
              gentleCoachNoteEn: 'Spot-on ON day, AT clock time, IN period of day.',
              nextTurnId: 'bd-l6-t2',
            },
            {
              id: 'bd-l6-t1-b',
              textEn: 'We can meet on Thursday at ten.',
              quality: 'acceptable',
              reactionEn: 'Sounds good, see you Thursday at ten!',
              gentleCoachNoteAr: 'حروف الجر مضبوطة تماماً.',
              gentleCoachNoteEn: 'Accurate ON + AT pairing.',
              nextTurnId: 'bd-l6-t2',
            },
            {
              id: 'bd-l6-t1-c',
              textEn: 'Let us meet in Thursday on 10 AM at the morning.',
              quality: 'suboptimal',
              reactionEn: 'Got it! Quick tweak: "on Thursday at 10 AM in the morning".',
              gentleCoachNoteAr: 'رتّب الهرم: ON لليوم، AT للساعة، IN لفترة الصباح.',
              gentleCoachNoteEn: 'Remember the pyramid: ON Thursday, AT 10 AM, IN the morning.',
              nextTurnId: 'bd-l6-t2',
            },
          ],
        },
        {
          id: 'bd-l6-t2',
          partnerPromptEn: 'Great! How long have you worked with Docker and Nginx?',
          choices: [
            {
              id: 'bd-l6-t2-a',
              textEn: 'I have used them for two years, since 2024, and I am proud of our uptime.',
              quality: 'optimal',
              reactionEn: 'Solid experience! 99.9% uptime is something to be proud of.',
              gentleCoachNoteAr: 'ممتاز: for للمدة و since لبداية السنة و proud of.',
              gentleCoachNoteEn: 'Accurate "for" duration, "since" start year, and "proud of".',
              nextTurnId: 'bd-l6-t3',
            },
            {
              id: 'bd-l6-t2-b',
              textEn: 'For two years.',
              quality: 'acceptable',
              reactionEn: 'Two years is great practical experience.',
              gentleCoachNoteAr: 'استخدام صحيح لـ for مع المدة.',
              gentleCoachNoteEn: 'Correct "for" before a length of time.',
              nextTurnId: 'bd-l6-t3',
            },
            {
              id: 'bd-l6-t2-c',
              textEn: 'Since two years.',
              quality: 'suboptimal',
              reactionEn: 'Nice! Remember: "for two years" (length) or "since 2024" (start point).',
              gentleCoachNoteAr: 'مع المدة المحسوبة نستخدم for (وليس since): for two years.',
              gentleCoachNoteEn: 'Use "for" for durations ("for two years") and "since" for start points ("since 2024").',
              nextTurnId: 'bd-l6-t3',
            },
          ],
        },
        {
          id: 'bd-l6-t3',
          partnerPromptEn: 'Which part of the stack do you enjoy most?',
          choices: [
            {
              id: 'bd-l6-t3-a',
              textEn: 'I am good at backend Python APIs and really interested in LLM routing. What about your focus?',
              quality: 'optimal',
              reactionEn: 'LLM routing is huge right now! I focus mostly on cloud reliability.',
              gentleCoachNoteAr: 'تطبيق كامل: good at + interested in + سؤال متبادل.',
              gentleCoachNoteEn: 'Exact collocations + Answer-Add-Ask closing.',
            },
            {
              id: 'bd-l6-t3-b',
              textEn: 'I am interested in backend APIs.',
              quality: 'acceptable',
              reactionEn: 'Cool, backend skills are always in demand!',
              gentleCoachNoteAr: 'استخدام سليم لـ interested in.',
              gentleCoachNoteEn: 'Accurate "interested in" usage.',
            },
            {
              id: 'bd-l6-t3-c',
              textEn: 'I am good in backend and interested on AI.',
              quality: 'suboptimal',
              reactionEn: 'Great skills! Just lock in the pairs: "good AT" and "interested IN".',
              gentleCoachNoteAr: 'احفظهما كقالب واحد: good at و interested in.',
              gentleCoachNoteEn: 'Always pair "good AT" and "interested IN".',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l6',
      scenarioEn: 'Schedule a meeting and highlight your top strength and interest.',
      startCheckpointEn: 'Say out loud: "I am good at English and interested in speaking at nine on Monday."',
      delayedRecallPromptEn:
        'Without peeking, state your city (in), study time (at), day (on), duration (for), and one "good at / interested in" phrase.',
      targetResponseEn:
        'I live in Cairo and study at nine on Monday. I am good at coding and interested in AI for two years.',
      keyPhrasesToInclude: ['in', 'at', 'on', 'good at', 'interested in'],
      coachReminderAr: 'تجنب "good in" و "since two years" — احفظ القوالب الجاهزة كاملة.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Answer -> Add -> Ask',
      titleEn: 'Share Skills & Lock Times Smoothly',
      titleAr: 'الحديث عن المهارات والمواعيد بأسلوب (أجب ← أضف ← اسأل)',
      stepsEn: [
        'Answer with exact time/place prepositions ("At 10 AM on Thursday").',
        'Add your core skill chunk ("I am good at... and interested in...").',
        'Ask a confirming question ("Does Thursday work for you?").',
      ],
      stepsAr: [
        'أجب بتحديد الوقت والمكان بدقة (at للساعة، on لليوم، in للمكان/الفترة).',
        'أضف مهارتك واهتمامك باستخدام good at و interested in.',
        'اسأل للتأكيد (Does Thursday work for you?).',
      ],
      starterPhrases: [
        { en: 'Does Thursday at 10 AM work for you?', ar: 'هل يناسبك الخميس الساعة العاشرة صباحاً؟', whenToUseEn: 'Proposing a meeting slot' },
        { en: 'Actually, I have worked with Linux for three years.', ar: 'في الحقيقة، أعمل على لينكس منذ ثلاث سنوات.', whenToUseEn: 'Adding experience duration' },
      ],
      activeListeningReactions: ['Oh, impressive!', 'That sounds useful!', 'Good to know!'],
      stallingFillers: ['Well, let me check my calendar...', 'Actually...', 'To be honest...'],
    },
    roleplayMission: {
      domainTag: 'Tech Interview',
      titleEn: 'Mission 6: Quick Intro Call on Tech Stack & Availability',
      titleAr: 'مهمة ٦: مكالمة تعارف تقنية حول مهاراتك ومواعيدك',
      missionGoalEn: 'State your city, experience duration (for/since), two skills (good at / interested in), and propose a meeting slot.',
      missionGoalAr: 'اذكر مدينتك ومدة خبرتك بـ for/since ومهارتين بـ good at / interested in واقترح موعداً.',
      openingLineEn: 'Hi Hossam! Tell me what tools you enjoy working with and when you are available this week.',
      successCriteriaEn: [
        'Use "in" for city/period, "on" for weekday, and "at" for clock time',
        'Use "good at" and "interested in" accurately',
        'Distinguish "for" (duration) vs "since" (start point)',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Hi Hossam! What tools do you enjoy, and when are you available?' },
        { speaker: 'Hossam', lineEn: 'I live in Cairo. I am good at Python and interested in AI, and I have built APIs for two years. I am free on Thursday at 10 AM!' },
        { speaker: 'Partner', lineEn: 'Great! See you on Thursday at 10 AM.' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('good at', 'Hear how "good at" links smoothly without pausing.', 'اسمع دمج good at ككلمة متصلة.'),
      makeYouGlishPhrase('interested in', 'Notice how Americans soften the middle syllable in "interested".', 'اسمع نطق interested السلس قبل in.'),
      makeYouGlishPhrase('on time', 'Hear everyday use of "on time" vs "in time".', 'اسمع استخدام on time في مواقف المواعيد.'),
    ],
  },

  // =========================================================================
  // LESSON 7 (A1) — Listening Basics & Talking About Family and City
  // =========================================================================
  {
    lessonId: 'lesson-7-listening-family-city',
    orderIndex: 7,
    cefrLevel: 'A1',
    titleEn: 'Workbook 7: Keyword Listening & Describing Family and City',
    titleAr: 'كراسة الدرس ٧: أساسيات الاستماع والحديث عن العائلة والمدينة (There is / There are)',
    estimatedMinutes: 22,
    coreGoalEn:
      'Describe places naturally with "There is / There are" instead of "have", catch connected speech reductions, and distinguish short /ɪ/ vs long /iː/.',
    coreGoalAr:
      'وصف المدينة والمنزل بـ There is / There are بدل have الخاطئة، والتقاط الكلام المتصل والفرق بين /ɪ/ و /iː/.',
    grammarSummary: {
      ruleTitleEn: 'Existence in Places (There is / There are) + Connected Speech Listening',
      ruleTitleAr: 'وصف الوجود في المكان (There is / There are) ومهارة التقاط الكلمات المفتاحية',
      explanationEn:
        'To state what exists in a city, home, or system, use "There is + singular" and "There are + plural" — never "In my city have...". In fast listening, catch keywords (subject + verb + main noun) and recognize natural reductions like "want to -> wanna" and "going to -> gonna".',
      explanationAr:
        'لوصف ما يوجد في مدينة أو بيت نستخدم There is للمفرد و There are للجمع — ولا تقل In my city have أبداً. أثناء الاستماع السريع التقط الفاعل والفعل والكلمة المفتاحية وتابع السياق دون توقف.',
      formulaPattern: 'There is + a/an + Singular Noun | There are + Plural Noun + Place',
      examples: [
        {
          en: 'There is a quiet library near my neighborhood.',
          ar: 'توجد مكتبة هادئة قرب حيي السكني.',
          highlightEn: 'There is',
        },
        {
          en: 'There are five people in my family and two parks nearby.',
          ar: 'يوجد خمسة أفراد في عائلتي وحديقتان بالجوار.',
          highlightEn: 'There are',
        },
        {
          en: 'My city has great cafés, and I live near the sea.',
          ar: 'مدينتي بها مقاهٍ رائعة، وأعيش قرب البحر.',
          highlightEn: 'My city has / live',
        },
      ],
      commonMistake: {
        wrongEn: 'In my city have many parks, and I leave in Cairo.',
        correctEn: 'There are many parks in my city, and I live in Cairo.',
        whyEn: 'Use "There are" for existence (never "have"), and short /ɪ/ "live" (reside) instead of long /iː/ "leave" (depart).',
        whyAr: 'نستخدم There are للوجود بدل have، والكسرة القصيرة live بمعنى يعيش لا leave بمعنى يغادر.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Singular vs Plural Existence Explorer',
      conceptTitleAr: 'مستكشف There is / There are وحالة النفي والسؤال',
      promptEn: 'Pick noun count and sentence mode to verify agreement with "There is / There are".',
      controls: [
        {
          id: 'count',
          labelEn: 'Noun Count',
          labelAr: 'العدد',
          options: [
            { value: 'singular', labelEn: 'Singular (a park)', labelAr: 'مفرد' },
            { value: 'plural', labelEn: 'Plural (parks / cafés)', labelAr: 'جمع' },
          ],
        },
        {
          id: 'form',
          labelEn: 'Form',
          labelAr: 'الصيغة',
          options: [
            { value: 'pos', labelEn: 'Positive', labelAr: 'إثبات' },
            { value: 'neg', labelEn: 'Negative / Question', labelAr: 'نفي / سؤال' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'singular+pos',
          outputEn: 'There is a calm park near my family’s house.',
          translationAr: 'توجد حديقة هادئة قرب بيت عائلتي.',
          explanationEn: 'One singular place takes "There is a...".',
          explanationAr: 'المكان المفرد يأخذ There is.',
        },
        {
          combinationKey: 'singular+neg',
          outputEn: 'Is there a quiet café nearby? No, there isn’t.',
          translationAr: 'هل يوجد مقهى هادئ بالجوار؟ لا، لا يوجد.',
          explanationEn: 'Flip to "Is there...?" for singular questions.',
          explanationAr: 'نعكس الكلمتين في السؤال المفرد: Is there...?',
        },
        {
          combinationKey: 'plural+pos',
          outputEn: 'There are five people in my family.',
          translationAr: 'يوجد خمسة أشخاص في عائلتي.',
          explanationEn: 'Two or more items always require "There are" (not "There is").',
          explanationAr: 'الجمع يأخذ There are دائماً.',
        },
        {
          combinationKey: 'plural+neg',
          outputEn: 'Are there many libraries here? Yes, there are.',
          translationAr: 'هل توجد مكتبات كثيرة هنا؟ نعم، توجد.',
          explanationEn: 'Use "Are there + plural noun?" for plural existence questions.',
          explanationAr: 'للسؤال عن الجمع نستخدم Are there...?',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which sentence describes a neighborhood naturally in English?',
        options: [
          {
            labelEn: 'In my neighborhood have two coffee shops.',
            isCorrect: false,
            distractorHintEn: 'Do not translate Arabic "يوجد في..." as "have" without a subject.',
            distractorHintAr: 'تجنب ترجمة "يوجد" إلى have؛ استخدم There are.',
          },
          {
            labelEn: 'There are two coffee shops in my neighborhood.',
            isCorrect: true,
            distractorHintEn: 'Exact match: "There are" + plural "two coffee shops" + location.',
            distractorHintAr: 'صحيح تماماً: There are مع الاسم الجمع والمكان.',
          },
          {
            labelEn: 'There is two coffee shops in my neighborhood.',
            isCorrect: false,
            distractorHintEn: 'Plural "two coffee shops" needs "There are", not "There is".',
            distractorHintAr: 'العدد اثنان جمع ويأخذ There are لا There is.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l7-1',
        titleEn: 'Neighborhood Overview',
        tokens: [
          { textEn: 'Basically,', role: 'filler', literalAr: 'بشكل أساسي' },
          { textEn: 'there are', role: 'verb', literalAr: 'يوجد' },
          { textEn: 'quiet parks', role: 'object', literalAr: 'حدائق هادئة' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'nice cafés nearby.', role: 'object', literalAr: 'مقاهٍ لطيفة بالجوار' },
        ],
        naturalAr: 'بشكل أساسي، توجد حدائق هادئة ومقاهٍ لطيفة بالجوار.',
        usageContextEn: 'Describing your area quickly to a new acquaintance.',
      },
      {
        id: 'sc-l7-2',
        titleEn: 'Family Home Statement',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'live', role: 'verb', literalAr: 'أعيش' },
          { textEn: 'with my family', role: 'object', literalAr: 'مع عائلتي' },
          { textEn: 'in', role: 'connector', literalAr: 'في' },
          { textEn: 'a friendly city.', role: 'object', literalAr: 'مدينة ودودة' },
        ],
        naturalAr: 'أعيش مع عائلتي في مدينة ودودة.',
        usageContextEn: 'Notice short vowel /ɪ/ in "live".',
      },
      {
        id: 'sc-l7-3',
        titleEn: 'Connected Speech Habit',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'want to', role: 'verb', literalAr: 'أريد أن' },
          { textEn: 'catch the main idea', role: 'object', literalAr: 'ألتقط الفكرة الرئيسية' },
          { textEn: 'even when', role: 'connector', literalAr: 'حتى عندما' },
          { textEn: 'people speak fast.', role: 'object', literalAr: 'يتحدث الناس بسرعة' },
        ],
        naturalAr: 'أريد التقاط الفكرة الرئيسية حتى عندما يتحدث الناس بسرعة.',
        usageContextEn: 'Smart listening mindset for natural English audio.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Chatting About Hometowns & Neighborhoods',
      sceneTitleAr: 'حديث ودي عن مدينتك وحيّك السكني',
      participants: ['Emma', 'Hossam'],
      lines: [
        {
          id: 'dl-l7-1',
          speaker: 'Emma',
          textEn: 'Tell me about where you live, Hossam! Is your neighborhood quiet or crowded?',
          naturalAr: 'أخبرني عن مكان سكنك يا حسام! هل حيك هادئ أم مزدحم؟',
          focusNoteEn: 'Listen for /v/ and short /ɪ/ in "live".',
        },
        {
          id: 'dl-l7-2',
          speaker: 'Hossam',
          textEn: 'I live with my parents in a calm neighborhood. There is a green park right across the street.',
          naturalAr: 'أعيش مع والديّ في حي هادئ. توجد حديقة خضراء عبر الشارع مباشرة.',
        },
        {
          id: 'dl-l7-3',
          speaker: 'Emma',
          textEn: 'That sounds lovely! Are there good places nearby to study or grab coffee?',
          naturalAr: 'يبدو ذلك رائعاً! هل توجد أماكن جيدة بالجوار للمذاكرة أو لشرب القهوة؟',
        },
        {
          id: 'dl-l7-4',
          speaker: 'Hossam',
          textEn: 'Yes! There are three quiet cafés and a library nearby, so I never want to leave!',
          naturalAr: 'نعم! توجد ثلاثة مقاهٍ هادئة ومكتبة بالجوار، لذا لا أريد المغادرة أبداً!',
          focusNoteEn: 'Clean contrast: "live" (/lɪv/) vs "leave" (/liːv/).',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l7-1',
        word: 'live vs leave',
        ipa: '/lɪv/ vs /liːv/',
        meaningAr: 'يعيش (قصيرة) مقابل يغادر (طويلة)',
        exampleEn: 'I live in Cairo and leave for work at eight.',
        exampleAr: 'أعيش في القاهرة وأغادر للعمل الساعة الثامنة.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/ɪ/ vs /iː/ + /v/',
          tipAr: 'في live الكسرة سريعة ومرتخية، وفي leave تمد الياء بابتسامة، وكلاهما ينتهي بـ V مهتزة لا F.',
          tipEn: 'Keep "live" short (/ɪ/) and stretch "leave" (/iː/); end both with voiced /v/.',
        },
      },
      {
        id: 'wb-l7-2',
        word: 'neighborhood',
        ipa: '/ˈneɪbərhʊd/',
        meaningAr: 'الحي السكني',
        exampleEn: 'Our neighborhood is safe and friendly.',
        exampleAr: 'حينا السكني آمن وودود.',
        partOfSpeech: 'noun',
      },
      {
        id: 'wb-l7-3',
        word: 'parents',
        ipa: '/ˈperənts/',
        meaningAr: 'الوالدان',
        exampleEn: 'My parents visit every weekend.',
        exampleAr: 'يزورني والداي كل عطلة أسبوع.',
        partOfSpeech: 'noun',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'ابدأ parents بنفخة هواء واضحة على /p/ — لا تنطقها "بيرنتس" بالباء.',
          tipEn: 'Aspirate initial /p/ cleanly in "parents".',
        },
      },
      {
        id: 'wb-l7-4',
        word: 'There is / There are',
        ipa: '/ðer ɪz/ /ðer ɑːr/',
        meaningAr: 'يوجد (للمفرد / للجمع)',
        exampleEn: 'There are two metro stops nearby.',
        exampleAr: 'توجد محطتا مترو بالجوار.',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/ð/ in There',
          tipAr: 'ابدأ There بالذال المجهورة /ð/ ثم اربطها بسلاسة مع are.',
          tipEn: 'Start "There" with voiced /ð/ and link smoothly into "is/are".',
        },
      },
      {
        id: 'wb-l7-5',
        word: 'nearby',
        ipa: '/ˌnɪrˈbaɪ/',
        meaningAr: 'بالجوار / قريب',
        exampleEn: 'There is a quiet gym nearby.',
        exampleAr: 'يوجد نادٍ رياضي هادئ بالجوار.',
        partOfSpeech: 'adverb',
      },
      {
        id: 'wb-l7-6',
        word: 'crowded',
        ipa: '/ˈkraʊdɪd/',
        meaningAr: 'مزدحم',
        exampleEn: 'Downtown gets crowded in the evening.',
        exampleAr: 'يصبح وسط المدينة مزدحماً في المساء.',
        partOfSpeech: 'adjective',
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l7-1',
        spokenSentenceEn: 'There are many parks and cafés near my home.',
        maskedSentenceEn: 'There ___ many parks and cafés near my home.',
        missingWord: 'are',
        distractors: ['is', 'have', 'has'],
        meaningAr: 'توجد حدائق ومقاهٍ كثيرة قرب بيتي.',
        hintEn: 'Plural places require the plural existence verb.',
      },
      {
        id: 'ac-l7-2',
        spokenSentenceEn: 'I live with my family in a quiet neighborhood.',
        maskedSentenceEn: 'I ___ with my family in a quiet neighborhood.',
        missingWord: 'live',
        distractors: ['leave', 'sleep', 'seat'],
        meaningAr: 'أعيش مع عائلتي في حي هادئ.',
        hintEn: 'Short vowel /ɪ/ meaning reside.',
      },
      {
        id: 'ac-l7-3',
        spokenSentenceEn: 'There is a helpful library nearby.',
        maskedSentenceEn: 'There ___ a helpful library nearby.',
        missingWord: 'is',
        distractors: ['are', 'have', 'am'],
        meaningAr: 'توجد مكتبة مفيدة بالجوار.',
        hintEn: 'One singular library takes singular "is".',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l7-1',
        instructionEn: 'Describe places around your house cleanly:',
        targetSentenceEn: 'There are nice parks near my home',
        shuffledTokens: ['home', 'parks', 'There', 'my', 'nice', 'are', 'near'],
        translationAr: 'توجد حدائق لطيفة قرب بيتي.',
        hintEn: 'Begin with "There are", then the plural noun.',
      },
      {
        id: 'sb-l7-2',
        instructionEn: 'Describe your family home without using "have":',
        targetSentenceEn: 'There is a library in my neighborhood',
        shuffledTokens: ['neighborhood', 'library', 'is', 'my', 'There', 'in', 'a'],
        translationAr: 'توجد مكتبة في حيي السكني.',
        hintEn: 'Singular "a library" pairs with "There is".',
      },
      {
        id: 'sb-l7-3',
        instructionEn: 'Contrast "live" and "leave" in one natural sentence:',
        targetSentenceEn: 'I live here and leave at eight',
        shuffledTokens: ['eight', 'leave', 'here', 'live', 'I', 'at', 'and'],
        translationAr: 'أعيش هنا وأغادر الساعة الثامنة.',
        hintEn: 'First reside ("live"), then depart ("leave").',
      },
    ],
    branchingDialogue: {
      id: 'bd-l7',
      partnerName: 'Emma',
      partnerRoleEn: 'Podcast Study Buddy',
      openingMessageEn: 'Hi Hossam! Tell me about your city and family.',
      turns: [
        {
          id: 'bd-l7-t1',
          partnerPromptEn: 'Tell me about your city and neighborhood!',
          choices: [
            {
              id: 'bd-l7-t1-a',
              textEn: 'I live in Cairo. There are great parks and quiet cafés in my neighborhood!',
              quality: 'optimal',
              reactionEn: 'That sounds awesome! Parks and cafés make studying fun.',
              gentleCoachNoteAr: 'تطبيق مثالي: I live + There are + in my neighborhood.',
              gentleCoachNoteEn: 'Accurate "live" and plural "There are" existence structure.',
              nextTurnId: 'bd-l7-t2',
            },
            {
              id: 'bd-l7-t1-b',
              textEn: 'I live in Cairo and there is a big park nearby.',
              quality: 'acceptable',
              reactionEn: 'Nice! A nearby park is great for clearing your head.',
              gentleCoachNoteAr: 'جملة دقيقة باستخدام There is مع المفرد.',
              gentleCoachNoteEn: 'Clean singular "There is a...".',
              nextTurnId: 'bd-l7-t2',
            },
            {
              id: 'bd-l7-t1-c',
              textEn: 'I leave in Cairo. In my city have many parks.',
              quality: 'suboptimal',
              reactionEn: 'Cairo sounds lively! Two tiny fixes: "I LIVE in Cairo" and "THERE ARE many parks".',
              gentleCoachNoteAr: 'تذكّر: يعيش = live بالكسرة القصيرة، ويوجد للجمع = There are لا have.',
              gentleCoachNoteEn: 'Use short-"i" "live" (reside) and "There are" instead of "have".',
              nextTurnId: 'bd-l7-t2',
            },
          ],
        },
        {
          id: 'bd-l7-t2',
          partnerPromptEn: 'How many people are in your family?',
          choices: [
            {
              id: 'bd-l7-t2-a',
              textEn: 'There are five people in my family — my parents, my siblings, and me.',
              quality: 'optimal',
              reactionEn: 'What a warm family size! Are they in Cairo too?',
              gentleCoachNoteAr: 'رائع! خمسة أشخاص بالجمع أخذت There are.',
              gentleCoachNoteEn: 'Natural use of "There are five people in my family".',
              nextTurnId: 'bd-l7-t3',
            },
            {
              id: 'bd-l7-t2-b',
              textEn: 'There are five people in my family.',
              quality: 'acceptable',
              reactionEn: 'Nice! Five is a great number.',
              gentleCoachNoteAr: 'سليمة وواضحة.',
              gentleCoachNoteEn: 'Grammatically accurate.',
              nextTurnId: 'bd-l7-t3',
            },
            {
              id: 'bd-l7-t2-c',
              textEn: 'My family have five people.',
              quality: 'suboptimal',
              reactionEn: 'Nice! Say "There are five people in my family" or "My family has five people."',
              gentleCoachNoteAr: 'عائلة مفرد فتأخذ has، أو الأفضل والأكثر طبيعية: There are five people in my family.',
              gentleCoachNoteEn: '"Family" is singular ("has"), or even more natural: "There are five people...".',
              nextTurnId: 'bd-l7-t3',
            },
          ],
        },
        {
          id: 'bd-l7-t3',
          partnerPromptEn: 'By the way, when I speak fast on calls, do you catch everything?',
          choices: [
            {
              id: 'bd-l7-t3-a',
              textEn: 'Mostly yes! And if I miss a word, I focus on the main idea or ask politely.',
              quality: 'optimal',
              reactionEn: 'That is the best listening habit you can build!',
              gentleCoachNoteAr: 'استراتيجية استماع ناضجة: التركيز على المعنى العام وطلب التوضيح بأدب.',
              gentleCoachNoteEn: 'Smart real-world listening strategy!',
            },
            {
              id: 'bd-l7-t3-b',
              textEn: 'Sorry, could you repeat that a little slower, please?',
              quality: 'acceptable',
              reactionEn: 'Of course! Happy to slow down anytime.',
              gentleCoachNoteAr: 'سؤال مهذب وممتاز لطلب التمهّل.',
              gentleCoachNoteEn: 'Polite clarification request.',
            },
            {
              id: 'bd-l7-t3-c',
              textEn: 'I stop listening when I miss one word.',
              quality: 'suboptimal',
              reactionEn: 'Don’t stop! Keep listening for the big picture — context fills the gap.',
              gentleCoachNoteAr: 'لا تتوقف عند كلمة واحدة؛ تابع الفكرة العامة وسيوضحها السياق.',
              gentleCoachNoteEn: 'Keep flowing with context keywords instead of freezing on one word.',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l7',
      scenarioEn: 'Describe your family and neighborhood in 20 seconds without translating word by word.',
      startCheckpointEn: 'Say out loud: "I live in a calm neighborhood. There are nice parks nearby."',
      delayedRecallPromptEn:
        'Describe your family size using "There are", name two places in your area using "There is/are", and use "live" accurately.',
      targetResponseEn:
        'I live in Cairo. There are five people in my family, and there is a quiet library near my home.',
      keyPhrasesToInclude: ['live', 'There are', 'There is'],
      coachReminderAr: 'ركّز على التمييز الصوتي بين live القصيرة و leave الطويلة.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Active Listening Reactions',
      titleEn: 'Active Listening + Polite Clarification When Audio Moves Fast',
      titleAr: 'ردود الاستماع النشط وطلب الإبطاء بأسلوب طبيعي',
      stepsEn: [
        'React naturally while someone describes their day ("Oh, that sounds quiet!").',
        'If you miss a phrase, do not freeze — catch the surrounding nouns and verbs.',
        'Ask gently when needed ("Sorry, I didn’t quite catch that — could you say it again?").',
      ],
      stepsAr: [
        'تفاعل أثناء سماع الطرف الآخر بعبارات قصيرة (Oh, nice! / That sounds great!).',
        'إذا فاتتك كلمة لا تتوقف ذهنياً — التقط الفاعل والفعل وبقية الجملة.',
        'استخدم طلباً مهذباً عند الحاجة: Sorry, I didn’t quite catch that.',
      ],
      starterPhrases: [
        { en: 'Sorry, I didn’t quite catch that.', ar: 'عذراً، لم ألتقط تلك الجملة جيداً.', whenToUseEn: 'When fast speech blurs a word' },
        { en: 'That sounds like a great neighborhood!', ar: 'يبدو حياً رائعاً!', whenToUseEn: 'Warm active listening reaction' },
      ],
      activeListeningReactions: ['That sounds lovely!', 'Oh, nice!', 'I see what you mean!'],
      stallingFillers: ['Let’s see...', 'Basically...', 'I mean...'],
    },
    roleplayMission: {
      domainTag: 'Airport/Cafe',
      titleEn: 'Mission 7: Recommending Spots in Your City to a Visiting Friend',
      titleAr: 'مهمة ٧: ترشيح أماكن جميلة في مدينتك لصديق زائر',
      missionGoalEn: 'Describe your neighborhood accurately with "There is / There are" and clarify one fast-spoken detail.',
      missionGoalAr: 'صف حيّك ومدينتك بـ There is / There are وتأكد من فهم تفصيل سريع.',
      openingLineEn: 'Hey Hossam! I am visiting Cairo next week — what is your neighborhood like?',
      successCriteriaEn: [
        'Use "There is" with a singular spot and "There are" with plural places',
        'Never say "In my city have..."',
        'React warmly and ask a follow-up question',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'I am visiting Cairo next week — what is your neighborhood like?' },
        { speaker: 'Hossam', lineEn: 'I live in a friendly area! There is a calm park near my home and there are great cafés nearby. Are you staying downtown?' },
        { speaker: 'Partner', lineEn: 'Yes, for five days! Can’t wait to grab coffee.' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('there are many', 'Notice smooth linking between "there" and "are".', 'اسمع اندماج there are في الكلام الطبيعي.'),
      makeYouGlishPhrase('live near', 'Check short /ɪ/ in "live" across real native clips.', 'تأكد من نطق live بالكسرة القصيرة لا الطويلة.'),
      makeYouGlishPhrase('catch that', 'Hear how people say "I didn’t quite catch that" politely.', 'اسمع نغمة طلب الإعادة المهذبة.'),
    ],
  },

  // =========================================================================
  // LESSON 8 (A2) — Past Simple Storytelling & Irregular Verbs
  // =========================================================================
  {
    lessonId: 'lesson-8-past-simple',
    orderIndex: 8,
    cefrLevel: 'A2',
    titleEn: 'Workbook 8: Past Simple Storytelling, Irregular Verbs & -ed Endings',
    titleAr: 'كراسة الدرس ٨: حكايات الماضي البسيط، الأفعال الشاذة، ونطق -ed',
    estimatedMinutes: 24,
    coreGoalEn:
      'Narrate yesterday’s actions and bug fixes using Past Simple V2, pull verbs back to base form after "did/didn’t", and pronounce -ed endings (/t/, /d/, /ɪd/) accurately.',
    coreGoalAr:
      'سرد أحداث الأمس بالماضي البسيط مع إرجاع الفعل للمصدر بعد did/didn’t وضبط نطق نهايات -ed.',
    grammarSummary: {
      ruleTitleEn: 'V2 in Positives ONLY — Base Verb After did / didn’t',
      ruleTitleAr: 'التصريف الثاني في الإثبات فقط + الفعل المجرد بعد did / didn’t',
      explanationEn:
        'Use Past Simple V2 (regular -ed like "worked", or irregular like "went, saw, had, met, made") ONLY in positive sentences. In negatives and questions, "did / didn’t" carries the past tense, so the main verb MUST return to V1 ("I didn’t go", "Did you see?"). Never place "was" before a regular active verb ("I was traveled" is wrong).',
      explanationAr:
        'نستخدم التصريف الثاني للفعل فقط في الجملة المثبتة. أما في النفي والسؤال فتحمل did/didn’t زمن الماضي ويعود الفعل للمصدر المجرد (I didn’t go). ولا تضع was أبداً قبل الفعل الماضي المبني للمعلوم.',
      formulaPattern: 'Pos: S + V2 | Neg: S + didn’t + V1 | Q: Did + S + V1?',
      examples: [
        {
          en: 'Yesterday I went to the office and fixed a Docker bug.',
          ar: 'أمس ذهبتُ إلى المكتب وأصلحتُ خطأ في Docker.',
          highlightEn: 'went / fixed',
        },
        {
          en: 'I didn’t stay late because the test passed quickly.',
          ar: 'لم أبقَ متأخراً لأن الاختبار نجح بسرعة.',
          highlightEn: 'didn’t stay / passed',
        },
        {
          en: 'Did you watch the lesson last night? Yes, I practiced for an hour.',
          ar: 'هل شاهدت الدرس الليلة الماضية؟ نعم، تدربت لساعة.',
          highlightEn: 'Did you watch / practiced',
        },
      ],
      commonMistake: {
        wrongEn: 'Yesterday I didn’t went out and I was worked on my VPS.',
        correctEn: 'Yesterday I didn’t go out and I worked on my VPS.',
        whyEn: 'After "didn’t", reset "went" to base "go"; drop "was" before active past verb "worked".',
        whyAr: 'بعد didn’t يرجع الفعل للمصدر go، ونحذف was قبل الفعل الماضي worked.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Past Tense Polarity & Irregular Verb Switcher',
      conceptTitleAr: 'مبدّل الماضي البسيط (إثبات / نفي / سؤال) والأفعال الشاذة',
      promptEn: 'Compare Positive vs Negative vs Question to see how "did" pulls the past tense off the main verb.',
      controls: [
        {
          id: 'verb',
          labelEn: 'Verb Type',
          labelAr: 'نوع الفعل',
          options: [
            { value: 'go', labelEn: 'go -> went (Irregular)', labelAr: 'فعل شاذ (go)' },
            { value: 'work', labelEn: 'work -> worked (-ed /t/)', labelAr: 'فعل منتظم (work)' },
            { value: 'decide', labelEn: 'decide -> decided (-ed /ɪd/)', labelAr: 'منتظم ينتهي بـ d' },
          ],
        },
        {
          id: 'mode',
          labelEn: 'Mode',
          labelAr: 'الصيغة',
          options: [
            { value: 'pos', labelEn: 'Positive (V2)', labelAr: 'إثبات' },
            { value: 'neg', labelEn: 'Negative (didn’t + V1)', labelAr: 'نفي' },
            { value: 'q', labelEn: 'Question (Did + V1)', labelAr: 'سؤال' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'go+pos',
          outputEn: 'Yesterday I went to a quiet café.',
          translationAr: 'أمس ذهبتُ إلى مقهى هادئ.',
          explanationEn: 'Positive irregular past uses V2 ("went").',
          explanationAr: 'الإثبات مع الفعل الشاذ يستخدم التصريف الثاني went.',
        },
        {
          combinationKey: 'go+neg',
          outputEn: 'Yesterday I didn’t go outside.',
          translationAr: 'أمس لم أخرج للخارج.',
          explanationEn: '"didn’t" already carries past time, so "went" resets to "go"!',
          explanationAr: 'حملت didn’t زمن الماضي، فعاد الفعل إلى أصله go.',
        },
        {
          combinationKey: 'go+q',
          outputEn: 'Did you go to the library last night?',
          translationAr: 'هل ذهبت إلى المكتبة الليلة الماضية؟',
          explanationEn: '"Did" + subject + base verb "go".',
          explanationAr: 'السؤال بـ Did يليه الفاعل ثم الفعل المجرد go.',
        },
        {
          combinationKey: 'work+pos',
          outputEn: 'I worked on the Linux firewall for an hour.',
          translationAr: 'عملتُ على جدار حماية لينكس لمدة ساعة.',
          explanationEn: 'Because "work" ends in voiceless /k/, "-ed" sounds like /t/ ("workt").',
          explanationAr: 'لأن work تنتهي بصوت مهموس /k/ تُنطق -ed مثل التاء الخفيفة (ووركت).',
        },
        {
          combinationKey: 'work+neg',
          outputEn: 'I didn’t work on Sunday.',
          translationAr: 'لم أعمل يوم الأحد.',
          explanationEn: 'Reset "worked" back to "work" right after "didn’t".',
          explanationAr: 'نرجع worked إلى work بعد didn’t.',
        },
        {
          combinationKey: 'work+q',
          outputEn: 'Did she work remotely yesterday?',
          translationAr: 'هل عملت عن بُعد أمس؟',
          explanationEn: 'No -ed on "work" inside a "Did..." question.',
          explanationAr: 'لا نضيف -ed مع السؤال بـ Did.',
        },
        {
          combinationKey: 'decide+pos',
          outputEn: 'We decided to deploy the update early.',
          translationAr: 'قررنا نشر التحديث باكراً.',
          explanationEn: 'Because "decide" ends in /d/, "-ed" adds a syllable /ɪd/ ("decid-ed").',
          explanationAr: 'لأن decide تنتهي بصوت /d/ نُظهر المقطع الأخير (-إد).',
        },
        {
          combinationKey: 'decide+neg',
          outputEn: 'We didn’t decide yet.',
          translationAr: 'لم نقرر بعد.',
          explanationEn: '"didn’t" + base "decide" (drop the -d).',
          explanationAr: 'بعد didn’t يعود الفعل إلى decide بدون d.',
        },
        {
          combinationKey: 'decide+q',
          outputEn: 'Did they decide on the meeting time?',
          translationAr: 'هل قرروا موعد الاجتماع؟',
          explanationEn: '"Did" + base "decide".',
          explanationAr: 'Did + المصدر decide.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which Past Simple sentence is 100% error-free?',
        options: [
          {
            labelEn: 'Yesterday I didn’t went to the gym because I was worked late.',
            isCorrect: false,
            distractorHintEn: 'Two errors: use base "go" after "didn’t" and remove "was" before "worked".',
            distractorHintAr: 'خطآن: استخدم go بعد didn’t واحذف was قبل worked.',
          },
          {
            labelEn: 'Yesterday I didn’t go to the gym because I worked late.',
            isCorrect: true,
            distractorHintEn: 'Spot on: "didn’t go" (V1) and "worked" (V2).',
            distractorHintAr: 'سليمة ١٠٠٪: didn’t go للمصدر و worked للماضي المثبت.',
          },
          {
            labelEn: 'Yesterday I did not went to the gym.',
            isCorrect: false,
            distractorHintEn: 'Never combine "did not" with V2 "went" — use "did not go".',
            distractorHintAr: 'لا يجتمع did not مع التصريف الثاني went.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l8-1',
        titleEn: 'Story Opener & Irregular Action',
        tokens: [
          { textEn: 'Yesterday,', role: 'filler', literalAr: 'أمس' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'found', role: 'verb', literalAr: 'وجدتُ' },
          { textEn: 'a bug', role: 'object', literalAr: 'خطأً برمجياً' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'fixed it quickly.', role: 'object', literalAr: 'أصلحته بسرعة' },
        ],
        naturalAr: 'أمس وجدتُ خطأً برمجياً وأصلحته بسرعة.',
        usageContextEn: 'Classic standup update on yesterday’s work.',
      },
      {
        id: 'sc-l8-2',
        titleEn: 'Cause + Negative Past',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'didn’t deploy', role: 'verb', literalAr: 'لم أنشر' },
          { textEn: 'the container', role: 'object', literalAr: 'الحاوية' },
          { textEn: 'because', role: 'connector', literalAr: 'لأن' },
          { textEn: 'a test failed.', role: 'object', literalAr: 'اختباراً فشل' },
        ],
        naturalAr: 'لم أنشر الحاوية لأن أحد الاختبارات فشل.',
        usageContextEn: 'Explaining why an action did not happen.',
      },
      {
        id: 'sc-l8-3',
        titleEn: 'Story Result Closer',
        tokens: [
          { textEn: 'As a result,', role: 'connector', literalAr: 'ونتيجةً لذلك' },
          { textEn: 'the API', role: 'subject', literalAr: 'الواجهة البرمجية' },
          { textEn: 'ran', role: 'verb', literalAr: 'عملت' },
          { textEn: 'smoothly all night.', role: 'object', literalAr: 'بسلاسة طوال الليل' },
        ],
        naturalAr: 'ونتيجةً لذلك، عملت الواجهة البرمجية بسلاسة طوال الليل.',
        usageContextEn: 'Closing a short past story with an outcome.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Morning Troubleshooting Story After Fixing a Docker Alert',
      sceneTitleAr: 'حكاية صباحية عن حل مشكلة سريعة في السيرفر أمس',
      participants: ['Tariq', 'Hossam'],
      lines: [
        {
          id: 'dl-l8-1',
          speaker: 'Tariq',
          textEn: 'Hey Hossam! Did you finish the VPS backup yesterday?',
          naturalAr: 'أهلاً حسام! هل أنهيت النسخ الاحتياطي للخادم أمس؟',
          focusNoteEn: '"Did you finish..." uses base verb "finish".',
        },
        {
          id: 'dl-l8-2',
          speaker: 'Hossam',
          textEn: 'Yes! First I checked the Docker logs, and I saw a small Nginx timeout.',
          naturalAr: 'نعم! أولاً فحصت سجلات Docker ورأيت مهلة زمنية قصيرة في Nginx.',
          focusNoteEn: 'Notice /t/ sound at the end of "checked".',
        },
        {
          id: 'dl-l8-3',
          speaker: 'Tariq',
          textEn: 'Oh, really? Did you restart the whole server?',
          naturalAr: 'حقاً؟ هل أعدت تشغيل السيرفر بالكامل؟',
        },
        {
          id: 'dl-l8-4',
          speaker: 'Hossam',
          textEn: 'No, I didn’t restart the server — I updated one config line and reloaded Nginx. As a result, everything passed!',
          naturalAr: 'لا، لم أُعد تشغيل السيرفر — حدّثت سطر إعدادات واحداً وأعدت تحميل Nginx، ونتيجةً لذلك نجح كل شيء!',
          focusNoteEn: '"didn’t restart" (base verb) + "updated" (/ɪd/) + "passed" (/t/).',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l8-1',
        word: 'worked / practiced',
        ipa: '/wɜːrkt/ /ˈpræktɪst/',
        meaningAr: 'عملَ / تدربَ (-ed تُنطق T)',
        exampleEn: 'Yesterday I worked for two hours and practiced speaking.',
        exampleAr: 'أمس عملت ساعتين وتدربت على التحدث.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '-ed as /t/ vs /ɪd/',
          tipAr: 'لا تنطق -ed كـ "ووركِد" أبداً! بعد k و s و p تُنطق تاء خفيفة سريعة (/wɜːrkt/).',
          tipEn: 'After voiceless /k, s, p, f/, pronounce -ed as a crisp /t/ with no extra syllable.',
        },
      },
      {
        id: 'wb-l8-2',
        word: 'decided',
        ipa: '/dɪˈsaɪdɪd/',
        meaningAr: 'قررَ (-ed تُنطق إِد)',
        exampleEn: 'We decided to restart the service.',
        exampleAr: 'قررنا إعادة تشغيل الخدمة.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '-ed after /t/ or /d/',
          tipAr: 'ننطق المقطع الأخير /ɪd/ فقط عندما ينتهي الفعل بـ T أو D مثل decided و wanted.',
          tipEn: 'Only verbs ending in /t/ or /d/ add the extra /ɪd/ syllable.',
        },
      },
      {
        id: 'wb-l8-3',
        word: 'went / saw / had',
        ipa: '/went/ /sɔː/ /hæd/',
        meaningAr: 'ذهب / رأى / امتلك',
        exampleEn: 'I went out, saw my friend, and had coffee.',
        exampleAr: 'خرجت ورأيت صديقي وشربنا القهوة.',
        partOfSpeech: 'verb',
      },
      {
        id: 'wb-l8-4',
        word: 'verify / fixed',
        ipa: '/ˈverɪfaɪ/ /fɪkst/',
        meaningAr: 'يتحقق / أصلحَ',
        exampleEn: 'I fixed the route and verified the response.',
        exampleAr: 'أصلحت المسار وتحققت من الاستجابة.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'ابدأ verify بـ /v/ مهتزة (ولا تخلطها مع /f/ في fixed).',
          tipEn: 'Voice /v/ in "verify" and keep /f/ voiceless in "fixed".',
        },
      },
      {
        id: 'wb-l8-5',
        word: 'yesterday',
        ipa: '/ˈjestərdeɪ/',
        meaningAr: 'أمس',
        exampleEn: 'Yesterday was super productive.',
        exampleAr: 'أمس كان يوماً مثمراً جداً.',
        partOfSpeech: 'adverb',
      },
      {
        id: 'wb-l8-6',
        word: 'as a result',
        ipa: '/æz ə rɪˈzʌlt/',
        meaningAr: 'ونتيجةً لذلك',
        exampleEn: 'I reviewed the error log; as a result, I solved it fast.',
        exampleAr: 'راجعت سجل الأخطاء؛ ونتيجةً لذلك حللته بسرعة.',
        partOfSpeech: 'connector',
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l8-1',
        spokenSentenceEn: 'Yesterday I did not go out because it rained.',
        maskedSentenceEn: 'Yesterday I did not ___ out because it rained.',
        missingWord: 'go',
        distractors: ['went', 'going', 'goes'],
        meaningAr: 'أمس لم أخرج لأنها أمطرت.',
        hintEn: '"did not" forces the verb back to base form.',
      },
      {
        id: 'ac-l8-2',
        spokenSentenceEn: 'I met my cousin and we drank coffee together.',
        maskedSentenceEn: 'I ___ my cousin and we drank coffee together.',
        missingWord: 'met',
        distractors: ['meet', 'meeted', 'meeting'],
        meaningAr: 'التقيتُ بابن عمي وشربنا القهوة معاً.',
        hintEn: 'Irregular Past Simple V2 of "meet".',
      },
      {
        id: 'ac-l8-3',
        spokenSentenceEn: 'She practiced English; as a result, her confidence grew.',
        maskedSentenceEn: 'She practiced English; as a ___, her confidence grew.',
        missingWord: 'result',
        distractors: ['reason', 'question', 'minute'],
        meaningAr: 'تدربت على الإنجليزية؛ ونتيجةً لذلك نمت ثقتها.',
        hintEn: 'Connector showing outcome: "as a ___".',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l8-1',
        instructionEn: 'Form a clean negative Past Simple sentence:',
        targetSentenceEn: 'Yesterday I did not go out',
        shuffledTokens: ['out', 'did', 'go', 'Yesterday', 'not', 'I'],
        translationAr: 'أمس لم أخرج.',
        hintEn: 'Place "did not" before base verb "go".',
      },
      {
        id: 'sb-l8-2',
        instructionEn: 'Tell a two-step past action with irregular verbs:',
        targetSentenceEn: 'I went home and had dinner',
        shuffledTokens: ['dinner', 'and', 'home', 'had', 'I', 'went'],
        translationAr: 'ذهبت إلى البيت وتناولت العشاء.',
        hintEn: 'Use V2 "went" and V2 "had".',
      },
      {
        id: 'sb-l8-3',
        instructionEn: 'Ask a Past Simple question cleanly:',
        targetSentenceEn: 'Did you check the server logs',
        shuffledTokens: ['logs', 'check', 'the', 'Did', 'server', 'you'],
        translationAr: 'هل راجعت سجلات السيرفر؟',
        hintEn: 'Begin with "Did you" + base verb "check".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l8',
      partnerName: 'Tariq',
      partnerRoleEn: 'DevOps Teammate',
      openingMessageEn: 'Morning Hossam! What happened with the Nginx alert last night?',
      turns: [
        {
          id: 'bd-l8-t1',
          partnerPromptEn: 'What happened with the Nginx alert last night?',
          choices: [
            {
              id: 'bd-l8-t1-a',
              textEn: 'First I checked the Docker container, and I found a small config typo.',
              quality: 'optimal',
              reactionEn: 'Oh, nice catch! What did you do next?',
              gentleCoachNoteAr: 'بداية قصة ممتازة بـ First وأفعال ماضٍ صحيحة (checked, found).',
              gentleCoachNoteEn: 'Great sequence word + accurate regular & irregular V2 verbs.',
              nextTurnId: 'bd-l8-t2',
            },
            {
              id: 'bd-l8-t1-b',
              textEn: 'I saw an alert and checked the logs.',
              quality: 'acceptable',
              reactionEn: 'Good move checking logs first. Did you fix it?',
              gentleCoachNoteAr: 'أفعال ماضٍ سليمة وواضحة.',
              gentleCoachNoteEn: 'Clear Past Simple verbs.',
              nextTurnId: 'bd-l8-t2',
            },
            {
              id: 'bd-l8-t1-c',
              textEn: 'I was check the container and finded an error.',
              quality: 'suboptimal',
              reactionEn: 'Good detective work! Tiny tweak: "I checked" (no "was") and "found" (not "finded").',
              gentleCoachNoteAr: 'احذف was قبل الفعل، وتصريف find الماضي شاذ هو found.',
              gentleCoachNoteEn: 'Remove "was" before "checked", and use irregular V2 "found".',
              nextTurnId: 'bd-l8-t2',
            },
          ],
        },
        {
          id: 'bd-l8-t2',
          partnerPromptEn: 'Did you take the whole site offline to fix it?',
          choices: [
            {
              id: 'bd-l8-t2-a',
              textEn: 'No, I didn’t take it offline — I reloaded Nginx safely, and uptime stayed 100%.',
              quality: 'optimal',
              reactionEn: 'Smooth! Zero downtime is always the goal.',
              gentleCoachNoteAr: 'إتقان كامل: didn’t take (مصدر) + reloaded + stayed.',
              gentleCoachNoteEn: 'Clean negative base verb ("didn’t take") + V2 outcome.',
              nextTurnId: 'bd-l8-t3',
            },
            {
              id: 'bd-l8-t2-b',
              textEn: 'No, I didn’t turn it off.',
              quality: 'acceptable',
              reactionEn: 'Great, zero interruption for users!',
              gentleCoachNoteAr: 'نفي ماضٍ صحيح تماماً.',
              gentleCoachNoteEn: 'Accurate "didn’t + V1".',
              nextTurnId: 'bd-l8-t3',
            },
            {
              id: 'bd-l8-t2-c',
              textEn: 'No, I didn’t took it offline.',
              quality: 'suboptimal',
              reactionEn: 'Nice zero-downtime fix! Just reset "took" to "take" after "didn’t".',
              gentleCoachNoteAr: 'بعد didn’t يرجع الفعل للأصل take لا took.',
              gentleCoachNoteEn: 'Always return V2 ("took") to base V1 ("take") after "didn’t".',
              nextTurnId: 'bd-l8-t3',
            },
          ],
        },
        {
          id: 'bd-l8-t3',
          partnerPromptEn: 'Awesome! Did you get enough sleep after that?',
          choices: [
            {
              id: 'bd-l8-t3-a',
              textEn: 'Yes, I finished by ten; as a result, I slept well and woke up energized!',
              quality: 'optimal',
              reactionEn: 'Glad to hear it — ready for today!',
              gentleCoachNoteAr: 'ختام متماسك مع as a result وأفعال ماضٍ دقيقة (slept, woke up).',
              gentleCoachNoteEn: 'Strong story closer with "as a result" and irregular V2s.',
            },
            {
              id: 'bd-l8-t3-b',
              textEn: 'Yes, I slept early.',
              quality: 'acceptable',
              reactionEn: 'Good to hear!',
              gentleCoachNoteAr: 'ماضٍ شاذ سليم (slept).',
              gentleCoachNoteEn: 'Correct irregular past ("slept").',
            },
            {
              id: 'bd-l8-t3-c',
              textEn: 'Yes, I sleeped at ten.',
              quality: 'suboptimal',
              reactionEn: 'Nice! Irregular reminder: past of "sleep" is "slept".',
              gentleCoachNoteAr: 'الفعل sleep شاذ في الماضي: slept لا sleeped.',
              gentleCoachNoteEn: 'Remember irregular V2: "slept", not "sleeped".',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l8',
      scenarioEn: 'Give a 3-sentence summary of a problem you fixed yesterday without downtime.',
      startCheckpointEn: 'Say out loud: "Yesterday I checked the server. I didn’t restart it; I fixed the file."',
      delayedRecallPromptEn:
        'Without looking back, tell what you checked yesterday, what you did NOT do (with didn’t + V1), and the result.',
      targetResponseEn:
        'Yesterday I checked the Docker logs and found an error. I didn’t reboot the server; as a result, it stayed online.',
      keyPhrasesToInclude: ['Yesterday', 'didn’t', 'as a result'],
      coachReminderAr: 'تأكد من نطق checked و fixed بنهاية /t/ خفيفة ومن استخدام المصدر بعد didn’t.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Active Listening Reactions',
      titleEn: 'Story Sequencing + Supportive Listener Reactions',
      titleAr: 'سرد القصة بالترتيب (First / Then / As a result) والتفاعل الحي',
      stepsEn: [
        'Anchor the story time at the start ("Yesterday..." or "Last night...").',
        'Guide the listener with transitions ("First...", "Then...", "As a result...").',
        'React actively when a partner shares a win ("Nice catch!", "Glad it worked!").',
      ],
      stepsAr: [
        'حدد وقت القصة في البداية (Yesterday / Last night).',
        'رتّب الأحداث بكلمات الربط (First / Then / As a result).',
        'تفاعل مع حكاية زميلك بعبارات مثل Oh, nice catch!.',
      ],
      starterPhrases: [
        { en: 'First I checked..., and then I noticed...', ar: 'أولاً فحصتُ... ثم لاحظتُ...', whenToUseEn: 'Walkthrough of a past task' },
        { en: 'As a result, everything worked smoothly.', ar: 'ونتيجةً لذلك، عمل كل شيء بسلاسة.', whenToUseEn: 'Wrapping up a story' },
      ],
      activeListeningReactions: ['Oh, nice catch!', 'Wait, really?', 'Glad that worked!'],
      stallingFillers: ['Let me recall...', 'Actually, wait...', 'So basically...'],
    },
    roleplayMission: {
      domainTag: 'Linux/Docker Ops',
      titleEn: 'Mission 8: Post-Incident Linux & Docker Debrief in Past Simple',
      titleAr: 'مهمة ٨: شرح سريع لحل عطل Linux/Docker بالماضي البسيط',
      missionGoalEn: 'Explain how you diagnosed a 502 error yesterday, state one thing you didn’t need to do, and report the outcome.',
      missionGoalAr: 'اشرح كيف عالجت خطأ 502 أمس وما لم تضطر لفعله (didn’t + مصدر) والنتيجة النهائية.',
      openingLineEn: 'Hey Hossam, I saw a brief 502 alert last night — how did you resolve it?',
      successCriteriaEn: [
        'Use at least 2 accurate Past Simple verbs (regular or irregular)',
        'Use "didn’t + base verb" cleanly once',
        'Close with "As a result..."',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'I saw a 502 alert last night — how did you resolve it?' },
        { speaker: 'Hossam', lineEn: 'First I inspected the Docker logs and saw an upstream port mismatch. I didn’t rebuild the container; I fixed the Nginx proxy rule. As a result, the API came right back online.' },
        { speaker: 'Partner', lineEn: 'Nice catch! Clean and fast fix.' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('didn’t go', 'Listen for how "didn’t" links with base verbs in real speech.', 'اسمع دمج didn’t مع الفعل المجرد في النطق الطبيعي.'),
      makeYouGlishPhrase('as a result', 'Hear the stress on "result" when concluding a story.', 'اسمع إيقاع as a result عند ذكر النتيجة.'),
      makeYouGlishPhrase('worked on', 'Notice crisp /t/ on "worked" linking into "on".', 'اسمع ربط نهاية T في worked مع on.'),
    ],
  },

  // =========================================================================
  // LESSON 9 (A2) — Daily Errands: Café, Shopping & Polite Questions
  // =========================================================================
  {
    lessonId: 'lesson-9-daily-errands',
    orderIndex: 9,
    cefrLevel: 'A2',
    titleEn: 'Workbook 9: Café Orders, Shopping & Indirect Polite Questions',
    titleAr: 'كراسة الدرس ٩: المشاوير اليومية، المقهى والتسوق، والأسئلة المهذبة غير المباشرة',
    estimatedMinutes: 20,
    coreGoalEn:
      'Replace blunt commands with natural polite frames ("Could I have...", "I’d like..."), ask prices with "How much", and master statement word order inside indirect questions.',
    coreGoalAr:
      'استبدال الأوامر المباشرة بصيغ الطلب اللطيفة والسؤال عن السعر بـ How much وضبط ترتيب السؤال غير المباشر.',
    grammarSummary: {
      ruleTitleEn: 'Polite Modal Frames & Indirect Question Word Order',
      ruleTitleAr: 'قوالب الطلب المهذب + قاعدة ترتيب السؤال غير المباشر (Could you tell me where ... is?)',
      explanationEn:
        'Direct imperatives ("Give me coffee") sound harsh in English. Use "Could I have..., please?" or "I would like...". For prices, always use "How much is it?" (never "How many"). Inside an indirect polite question ("Could you tell me where...", "Do you know what time..."), keep statement order (subject BEFORE verb): "Could you tell me where the exit is?".',
      explanationAr:
        'استبدل Give me بـ Could I have..., please? أو I would like.... للسؤال عن السعر نستخدم How much دائماً. وعند إدخال سؤال داخل جملة مهذبة (Could you tell me...) تأتي is في نهاية الجملة لا بعد أداة الاستفهام!',
      formulaPattern: 'Could I have [Item], please? | Could you tell me + [Wh-Word] + [Subject] + [Verb]?',
      examples: [
        {
          en: 'Could I have an iced coffee to go, please?',
          ar: 'هل يمكنني الحصول على قهوة مثلجة سفري من فضلك؟',
          highlightEn: 'Could I have ... to go, please?',
        },
        {
          en: 'Excuse me, how much does this jacket cost?',
          ar: 'عفواً، كم سعر هذه السترة؟',
          highlightEn: 'how much',
        },
        {
          en: 'Could you tell me what the Wi-Fi password is?',
          ar: 'هل يمكنك إخباري ما هي كلمة سر الواي فاي؟',
          highlightEn: 'what the Wi-Fi password is',
        },
      ],
      commonMistake: {
        wrongEn: 'Give me one coffee, how many is it, and tell me where is the exit.',
        correctEn: 'Could I have a coffee, please? How much is it? And could you tell me where the exit is?',
        whyEn: 'Use "Could I have" instead of "Give me", "How much" for money, and put "is" at the end of indirect questions.',
        whyAr: 'استخدم Could I have للطلب، و How much للسعر، وضع is في نهاية السؤال غير المباشر.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Direct vs Indirect Question Word-Order Transformer',
      conceptTitleAr: 'محوّل السؤال المباشر إلى سؤال مهذب غير مباشر',
      promptEn: 'Switch between direct questions and polite indirect frames to watch the verb shift smoothly.',
      controls: [
        {
          id: 'frame',
          labelEn: 'Politeness Level',
          labelAr: 'درجة التهذيب',
          options: [
            { value: 'direct', labelEn: 'Direct Question', labelAr: 'سؤال مباشر' },
            { value: 'indirect', labelEn: 'Indirect Polite Frame', labelAr: 'سؤال مهذب غير مباشر' },
          ],
        },
        {
          id: 'topic',
          labelEn: 'Everyday Question',
          labelAr: 'الموضوع',
          options: [
            { value: 'exit', labelEn: 'Location of exit', labelAr: 'مكان المخرج' },
            { value: 'wifi', labelEn: 'Wi-Fi password', labelAr: 'كلمة سر الواي فاي' },
            { value: 'price', labelEn: 'Item price', labelAr: 'سعر القطعة' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'direct+exit',
          outputEn: 'Where is the exit?',
          translationAr: 'أين المخرج؟',
          explanationEn: 'In short direct questions, "is" comes right after "Where".',
          explanationAr: 'في السؤال القصير المباشر تأتي is بعد أداة الاستفهام مباشرة.',
        },
        {
          combinationKey: 'indirect+exit',
          outputEn: 'Could you tell me where the exit is?',
          translationAr: 'هل يمكنك إخباري أين يقع المخرج؟',
          explanationEn: 'Inside "Could you tell me...", move "is" AFTER "the exit"!',
          explanationAr: 'بعد Could you tell me نُرجع is إلى ما بعد الفاعل (في آخر الجملة).',
        },
        {
          combinationKey: 'direct+wifi',
          outputEn: 'What is the Wi-Fi password?',
          translationAr: 'ما هي كلمة سر الواي فاي؟',
          explanationEn: 'Direct question: "What is..."',
          explanationAr: 'سؤال مباشر: What is...',
        },
        {
          combinationKey: 'indirect+wifi',
          outputEn: 'Could you share what the Wi-Fi password is?',
          translationAr: 'هل يمكنك مشاركة كلمة سر الواي فاي؟',
          explanationEn: 'Statement order inside the clause: "...what the Wi-Fi password is."',
          explanationAr: 'ترتيب خبري هادئ داخل السؤال المهذب: ...password is.',
        },
        {
          combinationKey: 'direct+price',
          outputEn: 'How much is this shirt?',
          translationAr: 'كم سعر هذا القميص؟',
          explanationEn: 'Always ask prices with "How much" (never "How many").',
          explanationAr: 'السعر يُسأل عنه بـ How much لا How many.',
        },
        {
          combinationKey: 'indirect+price',
          outputEn: 'Do you know how much this shirt is?',
          translationAr: 'هل تعرف كم سعر هذا القميص؟',
          explanationEn: 'Keep "is" at the very end after "this shirt".',
          explanationAr: 'نضع is في نهاية الجملة بعد this shirt.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which polite indirect question has the right English word order?',
        options: [
          {
            labelEn: 'Could you tell me where is the metro station?',
            isCorrect: false,
            distractorHintEn: 'Do not invert "is" before "the metro station" inside an indirect question.',
            distractorHintAr: 'لا تقدم is على الاسم داخل السؤال غير المباشر.',
          },
          {
            labelEn: 'Could you tell me where the metro station is?',
            isCorrect: true,
            distractorHintEn: 'Exact match: polite opener + "where" + subject + "is" at the end.',
            distractorHintAr: 'صحيح تماماً: الفاعل ثم is في النهاية.',
          },
          {
            labelEn: 'Tell me how many is the metro ticket.',
            isCorrect: false,
            distractorHintEn: 'Use "Could you tell me" + "how much" (not "how many") + statement order.',
            distractorHintAr: 'للسعر نستخدم how much وللطف Could you tell me.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l9-1',
        titleEn: 'Polite Café Order',
        tokens: [
          { textEn: 'Excuse me,', role: 'filler', literalAr: 'لو سمحت' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'would like', role: 'verb', literalAr: 'أود أن أطلب' },
          { textEn: 'a medium iced coffee', role: 'object', literalAr: 'قهوة مثلجة وسط' },
          { textEn: 'to go, please.', role: 'object', literalAr: 'سفري من فضلك' },
        ],
        naturalAr: 'لو سمحت، أود قهوة مثلجة متوسطة الحجم سفري من فضلك.',
        usageContextEn: 'Friendly natural coffee shop phrasing.',
      },
      {
        id: 'sc-l9-2',
        titleEn: 'Asking About Payment Methods',
        tokens: [
          { textEn: 'By the way,', role: 'connector', literalAr: 'وبالمناسبة' },
          { textEn: 'do you', role: 'verb', literalAr: 'هل' },
          { textEn: 'accept', role: 'verb', literalAr: 'تقبلون' },
          { textEn: 'credit cards', role: 'object', literalAr: 'بطاقات الائتمان' },
          { textEn: 'or cash only?', role: 'object', literalAr: 'أم نقداً فقط' },
        ],
        naturalAr: 'وبالمناسبة، هل تقبلون بطاقات الائتمان أم الدفع نقداً فقط؟',
        usageContextEn: 'Essential shopping/checkout phrase.',
      },
      {
        id: 'sc-l9-3',
        titleEn: 'Indirect Wi-Fi Question',
        tokens: [
          { textEn: 'Could', role: 'verb', literalAr: 'هل يمكنك' },
          { textEn: 'you', role: 'subject', literalAr: 'أنت' },
          { textEn: 'tell me', role: 'verb', literalAr: 'أن تخبرني' },
          { textEn: 'what the Wi-Fi password is?', role: 'object', literalAr: 'ما هي كلمة سر الواي فاي' },
        ],
        naturalAr: 'هل يمكنك إخباري ما هي كلمة سر الواي فاي؟',
        usageContextEn: 'Notice "is" calmly sitting at the end.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Ordering at a Café & Asking for the Wi-Fi',
      sceneTitleAr: 'الطلب في مقهى هادئ والاستفسار بلباقة',
      participants: ['Barista', 'Hossam'],
      lines: [
        {
          id: 'dl-l9-1',
          speaker: 'Barista',
          textEn: 'Good afternoon! What can I get started for you today?',
          naturalAr: 'مساء الخير! ماذا تحب أن أجهز لك اليوم؟',
        },
        {
          id: 'dl-l9-2',
          speaker: 'Hossam',
          textEn: 'Hi! Could I have a medium black coffee for here, please?',
          naturalAr: 'أهلاً! هل يمكنني الحصول على قهوة سوداء متوسطة الحجم هنا في المقهى، من فضلك؟',
          focusNoteEn: '"for here" = drink inside | "to go" = takeaway.',
        },
        {
          id: 'dl-l9-3',
          speaker: 'Barista',
          textEn: 'Sure! Anything else? Fresh croissants are three dollars.',
          naturalAr: 'بكل سرور! أي شيء آخر؟ الكرواسون الطازج بثلاثة دولارات.',
          focusNoteEn: 'Notice /f/ in "fresh" vs voiced /v/ later.',
        },
        {
          id: 'dl-l9-4',
          speaker: 'Hossam',
          textEn: 'I will take one, please! Do you accept cards, and could you tell me what the Wi-Fi password is?',
          naturalAr: 'سآخذ واحدة من فضلك! هل تقبلون البطاقات، وهل يمكنك إخباري ما كلمة سر الواي فاي؟',
          focusNoteEn: 'Natural instant decision "I will take" + indirect question.',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l9-1',
        word: 'Could I have...?',
        ipa: '/kʊd aɪ hæv/',
        meaningAr: 'هل يمكنني الحصول على...؟',
        exampleEn: 'Could I have the receipt, please?',
        exampleAr: 'هل يمكنني أخذ الإيصال من فضلك؟',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/v/ in have + /p/ in please',
          tipAr: 'ثبت حرف V في have وبداية الهواء في please عند ختم الطلب.',
          tipEn: 'Voice /v/ cleanly in "have" and aspirate /p/ in "please".',
        },
      },
      {
        id: 'wb-l9-2',
        word: 'How much is it?',
        ipa: '/haʊ mʌtʃ ɪz ɪt/',
        meaningAr: 'كم سعره؟',
        exampleEn: 'Excuse me, how much is this backpack?',
        exampleAr: 'لو سمحت، كم سعر هذه الحقيبة؟',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l9-3',
        word: 'accept',
        ipa: '/əkˈsept/',
        meaningAr: 'يقبل',
        exampleEn: 'Do you accept Visa or Apple Pay?',
        exampleAr: 'هل تقبلون فيزا أو أبل باي؟',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'انطق حرف P قبل T في accept بوضوح بدون تحويلها لباء.',
          tipEn: 'Keep /p/ crisp before /t/ in "accept".',
        },
      },
      {
        id: 'wb-l9-4',
        word: 'for here / to go',
        ipa: '/fɔːr hɪr/ /tuː ɡoʊ/',
        meaningAr: 'للجلوس هنا / سفري للخارج',
        exampleEn: 'One green tea to go, please.',
        exampleAr: 'شاي أخضر واحد سفري، من فضلك.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l9-5',
        word: 'just looking',
        ipa: '/dʒʌst ˈlʊkɪŋ/',
        meaningAr: 'أتفرج فقط (شكراً)',
        exampleEn: 'Thank you, I am just looking around right now.',
        exampleAr: 'شكراً لك، أنا أتفرج فقط الآن.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l9-6',
        word: 'prefer',
        ipa: '/prɪˈfɜːr/',
        meaningAr: 'يفضّل',
        exampleEn: 'I prefer paying by card.',
        exampleAr: 'أفضّل الدفع بالبطاقة.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/p/ vs /f/',
          tipAr: 'الكلمة تبدأ بـ P بهواء (/p/) وتحتوي F خفيفة (/f/) — لا تقل "بريفير".',
          tipEn: 'Aspirate opening /p/ followed by voiceless /f/ in "prefer".',
        },
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l9-1',
        spokenSentenceEn: 'Excuse me, how much is this blue shirt?',
        maskedSentenceEn: 'Excuse me, how ___ is this blue shirt?',
        missingWord: 'much',
        distractors: ['many', 'long', 'far'],
        meaningAr: 'لو سمحت، كم سعر هذا القميص الأزرق؟',
        hintEn: 'Uncountable money prices always take this word.',
      },
      {
        id: 'ac-l9-2',
        spokenSentenceEn: 'Could I have an iced coffee to go, please?',
        maskedSentenceEn: '___ I have an iced coffee to go, please?',
        missingWord: 'Could',
        distractors: ['Give', 'Am', 'Does'],
        meaningAr: 'هل يمكنني الحصول على قهوة مثلجة سفري من فضلك؟',
        hintEn: 'Polite modal request opener.',
      },
      {
        id: 'ac-l9-3',
        spokenSentenceEn: 'Could you tell me where the exit is?',
        maskedSentenceEn: 'Could you tell me where the exit ___?',
        missingWord: 'is',
        distractors: ['are', 'does', 'was'],
        meaningAr: 'هل يمكنك إخباري أين المخرج؟',
        hintEn: 'Indirect singular question places this linking verb at the end.',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l9-1',
        instructionEn: 'Order a drink politely at a café:',
        targetSentenceEn: 'Could I have a coffee please',
        shuffledTokens: ['coffee', 'please', 'have', 'Could', 'a', 'I'],
        translationAr: 'هل يمكنني الحصول على قهوة من فضلك؟',
        hintEn: 'Begin with "Could I have" and end with "please".',
      },
      {
        id: 'sb-l9-2',
        instructionEn: 'Build an indirect question with statement word order:',
        targetSentenceEn: 'Could you tell me where the exit is',
        shuffledTokens: ['is', 'exit', 'me', 'where', 'Could', 'the', 'tell', 'you'],
        translationAr: 'هل يمكنك إخباري أين المخرج؟',
        hintEn: 'Place "is" at the very end after "the exit".',
      },
      {
        id: 'sb-l9-3',
        instructionEn: 'Ask politely about size availability:',
        targetSentenceEn: 'Do you have this in medium',
        shuffledTokens: ['medium', 'this', 'have', 'Do', 'in', 'you'],
        translationAr: 'هل يتوفر هذا بمقاس وسط؟',
        hintEn: 'Action question starting with "Do you have...".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l9',
      partnerName: 'Chloe',
      partnerRoleEn: 'Retail & Café Specialist',
      openingMessageEn: 'Hi there! Welcome in — let me know if you need any help today.',
      turns: [
        {
          id: 'bd-l9-t1',
          partnerPromptEn: 'Hi there! Welcome in — are you looking for anything specific?',
          choices: [
            {
              id: 'bd-l9-t1-a',
              textEn: 'Hi! Excuse me, how much is this jacket, and do you have it in medium?',
              quality: 'optimal',
              reactionEn: 'It is forty dollars, and yes, we have a medium right here!',
              gentleCoachNoteAr: 'سؤال مهذب ومباشر يجمع How much و المقاس بدقة.',
              gentleCoachNoteEn: 'Polite opener + accurate "how much" + size inquiry.',
              nextTurnId: 'bd-l9-t2',
            },
            {
              id: 'bd-l9-t1-b',
              textEn: 'Thank you, I am just looking around right now.',
              quality: 'acceptable',
              reactionEn: 'Take your time! Let me know if you need a size.',
              gentleCoachNoteAr: 'عبارة واقعية ممتازة في المتاجر.',
              gentleCoachNoteEn: 'Natural polite store phrase.',
              nextTurnId: 'bd-l9-t2',
            },
            {
              id: 'bd-l9-t1-c',
              textEn: 'How many money is this jacket? Give me medium.',
              quality: 'suboptimal',
              reactionEn: 'Sure, let me grab a medium! Quick tip: say "How much is this?" and "Could I try a medium?".',
              gentleCoachNoteAr: 'للسعر نقول How much (لا How many)، وللطف نستخدم Could I...?',
              gentleCoachNoteEn: 'Use "How much" for money and "Could I..." instead of "Give me".',
              nextTurnId: 'bd-l9-t2',
            },
          ],
        },
        {
          id: 'bd-l9-t2',
          partnerPromptEn: 'Would you like to pay by card or cash? Also, any questions before checkout?',
          choices: [
            {
              id: 'bd-l9-t2-a',
              textEn: 'By card, please! And could you tell me where the fitting room is?',
              quality: 'optimal',
              reactionEn: 'Card is great! The fitting room is right around the corner on the left.',
              gentleCoachNoteAr: 'ترتيب رائع للسؤال غير المباشر: where the fitting room is.',
              gentleCoachNoteEn: 'Perfect indirect question order with "is" at the end.',
              nextTurnId: 'bd-l9-t3',
            },
            {
              id: 'bd-l9-t2-b',
              textEn: 'By card, please.',
              quality: 'acceptable',
              reactionEn: 'Sounds good — tap whenever you are ready.',
              gentleCoachNoteAr: 'إجابة مهذبة وسليمة.',
              gentleCoachNoteEn: 'Polite and concise.',
              nextTurnId: 'bd-l9-t3',
            },
            {
              id: 'bd-l9-t2-c',
              textEn: 'Card. Tell me where is the fitting room.',
              quality: 'suboptimal',
              reactionEn: 'Card works! It is on the left — and try: "Could you tell me where the fitting room is?".',
              gentleCoachNoteAr: 'في السؤال المهذب الطويل نضع is في نهاية الجملة.',
              gentleCoachNoteEn: 'Use "Could you tell me..." + "...where the fitting room is?".',
              nextTurnId: 'bd-l9-t3',
            },
          ],
        },
        {
          id: 'bd-l9-t3',
          partnerPromptEn: 'All set! Here is your bag and receipt.',
          choices: [
            {
              id: 'bd-l9-t3-a',
              textEn: 'Thank you so much for your help! Have a wonderful afternoon.',
              quality: 'optimal',
              reactionEn: 'My pleasure! Enjoy the rest of your day.',
              gentleCoachNoteAr: 'ختام دافئ وطبيعي يترك انطباعاً ممتازاً.',
              gentleCoachNoteEn: 'Warm polite closing.',
            },
            {
              id: 'bd-l9-t3-b',
              textEn: 'Thank you very much!',
              quality: 'acceptable',
              reactionEn: 'You are welcome!',
              gentleCoachNoteAr: 'شكر واضح وسليم.',
              gentleCoachNoteEn: 'Polite and natural.',
            },
            {
              id: 'bd-l9-t3-c',
              textEn: 'Ok bye.',
              quality: 'suboptimal',
              reactionEn: 'You are welcome! Adding "Thank you!" makes any errand friendlier.',
              gentleCoachNoteAr: 'إضافة Thank you تجعل الوداع ألطف بكثير.',
              gentleCoachNoteEn: 'Always close service interactions with "Thank you!".',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l9',
      scenarioEn: 'Order at a café, ask the price, and ask politely for the Wi-Fi password.',
      startCheckpointEn: 'Say out loud: "Could I have a coffee, please? Could you tell me what the Wi-Fi password is?"',
      delayedRecallPromptEn:
        'Without reading back, ask for a drink politely, ask "how much", and form one indirect question ending in "is".',
      targetResponseEn:
        'Excuse me, could I have an iced coffee to go, please? How much is it, and could you tell me where the pickup counter is?',
      keyPhrasesToInclude: ['Could I have', 'How much', 'where ... is'],
      coachReminderAr: 'تذكر وضع is في نهاية السؤال غير المباشر بعد الفاعل دائماً.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Natural Stalling Fillers',
      titleEn: 'Polite Errands with Softening Openers & Stalling Fillers',
      titleAr: 'إدارة المواقف اليومية بلباقة وعبارات التمهّل الطبيعية',
      stepsEn: [
        'Soften requests using "Excuse me, could I..." or "I’d like...".',
        'Pause gracefully while checking menu/sizes ("Let me see...").',
        'Keep statement order inside indirect questions ("where the gate is").',
      ],
      stepsAr: [
        'استبدل صيغ الأمر بـ Excuse me, could I... أو I’d like....',
        'توقف بهدوء أثناء التفكير أو الاختيار بعبارة Let me see....',
        'اجعل الفعل المساعد في نهاية السؤال غير المباشر.',
      ],
      starterPhrases: [
        { en: 'Let me see... I’d like a black coffee, please.', ar: 'دعني أرى... أود قهوة سوداء من فضلك.', whenToUseEn: 'Deciding at a counter' },
        { en: 'Could you tell me where gate twelve is?', ar: 'هل يمكنك إخباري أين البوابة ١٢؟', whenToUseEn: 'Asking directions at an airport' },
      ],
      activeListeningReactions: ['That works!', 'Sounds great, thank you!', 'Oh, perfect!'],
      stallingFillers: ['Let me see...', 'One second, let me check...', 'Hmm, actually...'],
    },
    roleplayMission: {
      domainTag: 'Airport/Cafe',
      titleEn: 'Mission 9: Airport Gate Snack & Boarding Gate Check',
      titleAr: 'مهمة ٩: طلب وجبة في المطار والسؤال عن البوابة بأدب',
      missionGoalEn: 'Order a snack/coffee to go, confirm the price with "How much", and ask politely where your boarding gate is.',
      missionGoalAr: 'اطلب مشروباً سفري، واسأل عن السعر بـ How much، واسأل عن البوابة بسؤال مهذب غير مباشر.',
      openingLineEn: 'Next in line! Welcome to Sky Café — what can I get for you before your flight?',
      successCriteriaEn: [
        'Use "Could I have..." or "I’d like..." with "to go, please"',
        'Ask price with "How much"',
        'Use statement word order in an indirect question ("where gate 14 is")',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Welcome to Sky Café — what can I get for you?' },
        { speaker: 'Hossam', lineEn: 'Hi! Let me see... could I have a green tea to go, please? How much is that, and could you tell me where gate 14 is?' },
        { speaker: 'Partner', lineEn: 'Four dollars! Gate 14 is straight ahead on your right.' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('could i have', 'Listen to the relaxed linking of "Could I" in cafés.', 'اسمع دمج Could I السلس عند الطلب في المقاهي.'),
      makeYouGlishPhrase('could you tell me', 'Hear polite tone before indirect questions.', 'اسمع نغمة اللطف في بداية السؤال غير المباشر.'),
      makeYouGlishPhrase('how much is it', 'Practice natural stress on "much" for price checks.', 'تدرب على نبر كلمة much في السؤال عن السعر.'),
    ],
  },

  // =========================================================================
  // LESSON 10 (A2) — Future Plans: Will vs Going to
  // =========================================================================
  {
    lessonId: 'lesson-10-future-plans',
    orderIndex: 10,
    cefrLevel: 'A2',
    titleEn: 'Workbook 10: Future Plans — "Be Going To" vs "Will"',
    titleAr: 'كراسة الدرس ١٠: الخطط المستقبلية (Will مقابل Going to)',
    estimatedMinutes: 22,
    coreGoalEn:
      'Separate pre-planned intentions ("going to") from instant decisions or promises ("will"), avoid combining them, and follow "look forward to" with -ing.',
    coreGoalAr:
      'التفريق العملي بين الخطة المسبقة (going to) والقرار اللحظي والوعد (will) واستخدام V-ing بعد look forward to.',
    grammarSummary: {
      ruleTitleEn: 'Prior Plan ("am/is/are going to") vs Instant Decision/Promise ("will")',
      ruleTitleAr: 'الخطة المرتب لها (am/is/are going to) مقابل القرار اللحظي والوعد (will)',
      explanationEn:
        'Use "am/is/are + going to + V1" for plans decided BEFORE speaking ("Next week I am going to backtest XAUUSD"). Use "will / ’ll + V1" for spontaneous decisions right now, offers, and promises ("Wait — I will send the script right now!"). NEVER mix "will" and "going to" together! Also remember: "look forward to" ends in preposition "to", so it takes V-ing ("looking forward to testing").',
      explanationAr:
        'نستخدم am/is/are going to للخطط والقرارات المعدة مسبقاً قبل لحظة الكلام، ونستخدم will للقرار اللحظي الآن أو الوعد أو العرض السريع. يُمنع منعاً باتاً الجمع بين will و going to معاً! وبعد look forward to يأتي الفعل + ing.',
      formulaPattern: 'Plan: S + am/is/are + going to + V1 | Instant/Promise: S + will + V1 | look forward to + V-ing',
      examples: [
        {
          en: 'Next week I am going to test a new XAUUSD risk rule.',
          ar: 'الأسبوع القادم سأختبر قاعدة مخاطرة جديدة لـ XAUUSD.',
          highlightEn: 'am going to test',
        },
        {
          en: 'Oh, you need the CSV? I will export and send it right now!',
          ar: 'أوه، تحتاج ملف CSV؟ سأصدّره وأرسله فوراً!',
          highlightEn: 'will export',
        },
        {
          en: 'I am looking forward to reviewing the results tomorrow.',
          ar: 'أتطلع بشوق لمراجعة النتائج غداً.',
          highlightEn: 'looking forward to reviewing',
        },
      ],
      commonMistake: {
        wrongEn: 'I will going to practice tomorrow, and I look forward to speak with you.',
        correctEn: 'I am going to practice tomorrow, and I look forward to speaking with you.',
        whyEn: 'Never pair "will" with "going to", and always put an -ing gerund after "look forward to".',
        whyAr: 'لا نجمع will و going to أبداً، وبعد look forward to نستخدم الفعل + ing.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Decision-Timing Future Selector (Before vs Right Now)',
      conceptTitleAr: 'مكتشف توقيت القرار المستقبلي (خطة مسبقة أم قرار لحظي؟)',
      promptEn: 'Choose when the decision happened and polarity to preview the exact future grammar.',
      controls: [
        {
          id: 'timing',
          labelEn: 'When Decision Was Made',
          labelAr: 'توقيت القرار',
          options: [
            { value: 'planned', labelEn: 'Planned earlier (Agenda)', labelAr: 'خطة مسبقة' },
            { value: 'instant', labelEn: 'Decided right now / Promise', labelAr: 'قرار لحظي / وعد' },
          ],
        },
        {
          id: 'polarity',
          labelEn: 'Polarity',
          labelAr: 'الصيغة',
          options: [
            { value: 'pos', labelEn: 'Positive', labelAr: 'إثبات' },
            { value: 'neg', labelEn: 'Negative', labelAr: 'نفي' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'planned+pos',
          outputEn: 'I am going to risk only 1% per trade next week.',
          translationAr: 'سأخاطر بنسبة ١٪ فقط لكل صفقة الأسبوع القادم.',
          explanationEn: 'Pre-decided trading rule -> "am going to + V1".',
          explanationAr: 'خطة محددة مسبقاً تأخذ am going to + المصدر.',
        },
        {
          combinationKey: 'planned+neg',
          outputEn: 'I am not going to trade during high-impact news.',
          translationAr: 'لن أتداول وقت الأخبار القوية حسب خطتي.',
          explanationEn: 'Planned rule in negative -> "am not going to + V1".',
          explanationAr: 'خطة مسبقة في النفي: am not going to.',
        },
        {
          combinationKey: 'instant+pos',
          outputEn: 'Good catch — I will update the chart levels right now!',
          translationAr: 'ملاحظة ممتازة — سأحدّث مستويات الشارت فوراً!',
          explanationEn: 'Spontaneous reaction at the moment of speaking -> "will + V1".',
          explanationAr: 'قرار لحظي وقت الكلام يأخذ will + المصدر.',
        },
        {
          combinationKey: 'instant+neg',
          outputEn: 'I promise I won’t rush any entry today.',
          translationAr: 'أعدك أنني لن أستعجل أي صفقة دخول اليوم.',
          explanationEn: 'Promise / instant refusal -> "won’t (will not) + V1".',
          explanationAr: 'للوعد بالامتناع نستخدم won’t + المصدر.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Someone notices a broken link during a call. Which instant reply is correct?',
        options: [
          {
            labelEn: 'Thanks! I will going to fix it right now.',
            isCorrect: false,
            distractorHintEn: 'NEVER combine "will" and "going to" together.',
            distractorHintAr: 'يُمنع جمع will و going to في جملة واحدة.',
          },
          {
            labelEn: 'Thanks! I will fix it right now.',
            isCorrect: true,
            distractorHintEn: 'Exact match: instant decision right now uses "will + base verb".',
            distractorHintAr: 'صحيح تماماً: قرار لحظي يستخدم will + الفعل المجرد.',
          },
          {
            labelEn: 'Thanks! I am fixing yesterday.',
            isCorrect: false,
            distractorHintEn: '"yesterday" is past, not a future instant fix.',
            distractorHintAr: 'كلمة yesterday للماضي لا لقرار مستقبلي الآن.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l10-1',
        titleEn: 'Pre-Planned Risk Strategy',
        tokens: [
          { textEn: 'Next week,', role: 'filler', literalAr: 'الأسبوع القادم' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'am going to run', role: 'verb', literalAr: 'سأُجري (حسب الخطة)' },
          { textEn: 'a clean XAUUSD backtest', role: 'object', literalAr: 'اختباراً تاريخياً للذهب' },
          { textEn: 'before', role: 'connector', literalAr: 'قبل' },
          { textEn: 'London open.', role: 'object', literalAr: 'افتتاح لندن' },
        ],
        naturalAr: 'الأسبوع القادم سأُجري اختباراً تاريخياً نظيفاً للذهب قبل افتتاح لندن.',
        usageContextEn: 'Stating a concrete upcoming trading or study plan.',
      },
      {
        id: 'sc-l10-2',
        titleEn: 'Spontaneous Promise',
        tokens: [
          { textEn: 'Right now,', role: 'filler', literalAr: 'في هذه اللحظة' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'will check', role: 'verb', literalAr: 'سأفحص' },
          { textEn: 'the spread', role: 'object', literalAr: 'السبريد (الفارق السعري)' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'reply to you.', role: 'object', literalAr: 'أرد عليك' },
        ],
        naturalAr: 'في هذه اللحظة سأفحص السبريد وأرد عليك.',
        usageContextEn: 'Instant offer or promise on a call.',
      },
      {
        id: 'sc-l10-3',
        titleEn: 'Forward-Looking Closer',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'am looking forward to', role: 'verb', literalAr: 'أتطلع بشوق إلى' },
          { textEn: 'speaking fluently', role: 'object', literalAr: 'التحدث بطلاقة' },
          { textEn: 'every day.', role: 'object', literalAr: 'كل يوم' },
        ],
        naturalAr: 'أتطلع بشوق للتحدث بطلاقة كل يوم.',
        usageContextEn: 'Remembering V-ing after "look forward to".',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Planning Next Week’s XAUUSD Trading Review',
      sceneTitleAr: 'التخطيط لمراجعة صفقات الذهب XAUUSD الأسبوع القادم',
      participants: ['Nabil', 'Hossam'],
      lines: [
        {
          id: 'dl-l10-1',
          speaker: 'Nabil',
          textEn: 'Hey Hossam, what are you going to test on XAUUSD before Monday’s London session?',
          naturalAr: 'أهلاً حسام، ما الذي تخطط لاختباره على الذهب قبل جلسة لندن يوم الاثنين؟',
          focusNoteEn: 'Planned schedule asks "what are you going to...?".',
        },
        {
          id: 'dl-l1-2',
          speaker: 'Hossam',
          textEn: 'I am going to review liquidity sweeps on the 15-minute chart and verify a 1:3 risk-to-reward rule.',
          naturalAr: 'سأراجع سحب السيولة على فريم ١٥ دقيقة وأتحقق من قاعدة مخاطرة لعائد ١:٣.',
          focusNoteEn: 'Notice /v/ in "verify" and /f/ in "fifteen".',
        },
        {
          id: 'dl-l10-3',
          speaker: 'Nabil',
          textEn: 'Smart plan! Do you have the Python backtest sheet ready?',
          naturalAr: 'خطة ذكية! هل ملف البايثون للاختبار التاريخي جاهز؟',
        },
        {
          id: 'dl-l10-4',
          speaker: 'Hossam',
          textEn: 'Wait — let me check! It isn’t uploaded yet, so I will push it right now. Looking forward to comparing notes!',
          naturalAr: 'لحظة — دعني أتحقق! لم يُرفع بعد، لذا سأرفعه فوراً. أتطلع لمقارنة ملاحظاتنا!',
          focusNoteEn: 'Instant decision "I will push" + gerund "comparing".',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l10-1',
        word: 'going to',
        ipa: '/ˈɡoʊɪŋ tuː/',
        meaningAr: 'سوف (لخطة مسبقة)',
        exampleEn: 'I am going to study for thirty minutes tonight.',
        exampleAr: 'سأدرس لمدة ثلاثين دقيقة الليلة حسب خطتي.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l10-2',
        word: 'looking forward to',
        ipa: '/ˈlʊkɪŋ ˈfɔːrwərd tuː/',
        meaningAr: 'يتطلع بشوق إلى (يليها V-ing)',
        exampleEn: 'I am looking forward to meeting the team.',
        exampleAr: 'أتطلع بشوق للقاء الفريق.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l10-3',
        word: 'verify',
        ipa: '/ˈverɪfaɪ/',
        meaningAr: 'يتحقق من صحة شيء',
        exampleEn: 'We will verify the entry filter before live trading.',
        exampleAr: 'سنتحقق من فلتر الدخول قبل التداول الحي.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'تبدأ verify بـ /v/ مهتزة وتنتهي وسطها بـ /f/ مهموسة — فرّق بين الصوتين بوضوح.',
          tipEn: 'Open "verify" with voiced /v/ and keep the middle consonant voiceless /f/.',
        },
      },
      {
        id: 'wb-l10-4',
        word: 'promise',
        ipa: '/ˈprɑːmɪs/',
        meaningAr: 'يعد / وعد',
        exampleEn: 'I promise I will stay disciplined with my stop loss.',
        exampleAr: 'أعدك أنني سألتزم بوقف الخسارة.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'ابدأ promise بدفعة هواء /p/ بدون نطقها مثل "برومس".',
          tipEn: 'Keep the opening /p/ aspirated in "promise".',
        },
      },
      {
        id: 'wb-l10-5',
        word: 'next week',
        ipa: '/nekst wiːk/',
        meaningAr: 'الأسبوع القادم',
        exampleEn: 'Next week I am going to start B1 speaking drills.',
        exampleAr: 'الأسبوع القادم سأبدأ تدريبات التحدث B1.',
        partOfSpeech: 'phrase',
      },
      {
        id: 'wb-l10-6',
        word: 'right now',
        ipa: '/raɪt naʊ/',
        meaningAr: 'الآن فوراً',
        exampleEn: 'I will check the gold chart right now.',
        exampleAr: 'سأفحص شارت الذهب الآن فوراً.',
        partOfSpeech: 'adverb',
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l10-1',
        spokenSentenceEn: 'I am going to review my lesson before dinner.',
        maskedSentenceEn: 'I am ___ to review my lesson before dinner.',
        missingWord: 'going',
        distractors: ['will', 'went', 'go'],
        meaningAr: 'سأراجع درسي قبل العشاء (خطة مسبقة).',
        hintEn: 'Follows "I am" for a planned future action.',
      },
      {
        id: 'ac-l10-2',
        spokenSentenceEn: 'Look, the server is slow — I will restart it right now.',
        maskedSentenceEn: 'Look, the server is slow — I ___ restart it right now.',
        missingWord: 'will',
        distractors: ['going', 'am', 'did'],
        meaningAr: 'انظر، السيرفر بطيء — سأعيد تشغيله فوراً.',
        hintEn: 'Instant decision right at the moment of speaking.',
      },
      {
        id: 'ac-l10-3',
        spokenSentenceEn: 'I look forward to speaking with you next week.',
        maskedSentenceEn: 'I look forward to ___ with you next week.',
        missingWord: 'speaking',
        distractors: ['speak', 'spoke', 'speaks'],
        meaningAr: 'أتطلع للتحدث معك الأسبوع القادم.',
        hintEn: '"to" in "look forward to" is a preposition requiring -ing.',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l10-1',
        instructionEn: 'Express an arranged travel or study plan:',
        targetSentenceEn: 'I am going to travel next month',
        shuffledTokens: ['month', 'going', 'travel', 'I', 'next', 'am', 'to'],
        translationAr: 'سأسافر الشهر القادم.',
        hintEn: 'Use "I am going to" + base verb.',
      },
      {
        id: 'sb-l10-2',
        instructionEn: 'Make a fast helpful offer right now:',
        targetSentenceEn: 'I will send the link right now',
        shuffledTokens: ['now', 'link', 'will', 'send', 'I', 'right', 'the'],
        translationAr: 'سأرسل الرابط الآن فوراً.',
        hintEn: '"I will" + base verb "send".',
      },
      {
        id: 'sb-l10-3',
        instructionEn: 'Use "looking forward to" with a gerund (-ing):',
        targetSentenceEn: 'We are looking forward to meeting you',
        shuffledTokens: ['you', 'to', 'looking', 'are', 'meeting', 'We', 'forward'],
        translationAr: 'نحن نتطلع للقاء بك.',
        hintEn: '"looking forward to" + "-ing".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l10',
      partnerName: 'Nabil',
      partnerRoleEn: 'Trading Systems Partner',
      openingMessageEn: 'Hey Hossam! What is our plan for next week’s XAUUSD backtest?',
      turns: [
        {
          id: 'bd-l10-t1',
          partnerPromptEn: 'What is our plan for next week’s XAUUSD backtest?',
          choices: [
            {
              id: 'bd-l10-t1-a',
              textEn: 'We are going to test a 1% risk limit across 200 trades next week.',
              quality: 'optimal',
              reactionEn: 'Clean plan! Disciplined risk sizing keeps drawdown low.',
              gentleCoachNoteAr: 'استخدام دقيق لـ are going to للخطة المحددة مسبقاً.',
              gentleCoachNoteEn: 'Accurate "are going to" for a scheduled plan.',
              nextTurnId: 'bd-l10-t2',
            },
            {
              id: 'bd-l10-t1-b',
              textEn: 'I am going to run the backtest tomorrow morning.',
              quality: 'acceptable',
              reactionEn: 'Sounds great — ping me when the report finishes!',
              gentleCoachNoteAr: 'خطة واضحة وصحيحة بـ am going to.',
              gentleCoachNoteEn: 'Clean future plan.',
              nextTurnId: 'bd-l10-t2',
            },
            {
              id: 'bd-l10-t1-c',
              textEn: 'We will going to test 200 trades next week.',
              quality: 'suboptimal',
              reactionEn: 'Love the 200-trade sample! Just drop "will" -> "We ARE going to test".',
              gentleCoachNoteAr: 'لا نجمع will و going to معاً أبداً؛ نقول We are going to test.',
              gentleCoachNoteEn: 'Never combine "will" and "going to" — use "We are going to test".',
              nextTurnId: 'bd-l10-t2',
            },
          ],
        },
        {
          id: 'bd-l10-t2',
          partnerPromptEn: 'Oh, wait — I forgot to share the latest gold spread table with you!',
          choices: [
            {
              id: 'bd-l10-t2-a',
              textEn: 'No worries! If you send it now, I will add it to the script right away.',
              quality: 'optimal',
              reactionEn: 'Awesome, just sent it to your inbox!',
              gentleCoachNoteAr: 'استعمال ذكي لـ I will للقرار السريع وقت الحوار.',
              gentleCoachNoteEn: 'Natural spontaneous decision with "I will".',
              nextTurnId: 'bd-l10-t3',
            },
            {
              id: 'bd-l10-t2-b',
              textEn: 'Thank you, I will check it right now.',
              quality: 'acceptable',
              reactionEn: 'Great! Let me know if the numbers look good.',
              gentleCoachNoteAr: 'قرار لحظي مضبوط بـ will.',
              gentleCoachNoteEn: 'Accurate instant decision.',
              nextTurnId: 'bd-l10-t3',
            },
            {
              id: 'bd-l10-t2-c',
              textEn: 'I am going to check it yesterday.',
              quality: 'suboptimal',
              reactionEn: 'Oops — "yesterday" is past! For right now say: "I will check it right now."',
              gentleCoachNoteAr: 'للمستقبل الآن نستخدم I will check it right now.',
              gentleCoachNoteEn: 'Match instant future intent with "I will check it right now".',
              nextTurnId: 'bd-l10-t3',
            },
          ],
        },
        {
          id: 'bd-l10-t3',
          partnerPromptEn: 'Let us review the numbers together on Friday morning!',
          choices: [
            {
              id: 'bd-l10-t3-a',
              textEn: 'Sounds like a plan! I am looking forward to reviewing the data with you.',
              quality: 'optimal',
              reactionEn: 'Same here, Hossam! Talk on Friday.',
              gentleCoachNoteAr: 'أتقنت قاعدة look forward to + V-ing (reviewing)!',
              gentleCoachNoteEn: 'Perfect gerund after "looking forward to"!',
            },
            {
              id: 'bd-l10-t3-b',
              textEn: 'Great! See you on Friday at nine.',
              quality: 'acceptable',
              reactionEn: 'See you Friday at nine!',
              gentleCoachNoteAr: 'رد ودي وسليم في حروف الجر.',
              gentleCoachNoteEn: 'Friendly and accurate prepositions.',
            },
            {
              id: 'bd-l10-t3-c',
              textEn: 'I look forward to review the data.',
              quality: 'suboptimal',
              reactionEn: 'Great! Quick polish: "look forward to REVIEWING" (add -ing after "to").',
              gentleCoachNoteAr: 'تذكر: بعد look forward to نضع ing دائماً -> reviewing.',
              gentleCoachNoteEn: 'Follow "look forward to" with "-ing": "reviewing".',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l10',
      scenarioEn: 'Tell a partner your planned XAUUSD review for next week and make an instant promise right now.',
      startCheckpointEn: 'Say out loud: "Next week I am going to run a backtest, and I will send the notes right now."',
      delayedRecallPromptEn:
        'Without peeking, combine one "going to" plan, one "will" instant promise, and one "looking forward to + V-ing" closing.',
      targetResponseEn:
        'Next week I am going to test our XAUUSD rules. Right now I will share the summary, and I look forward to reviewing it with you.',
      keyPhrasesToInclude: ['going to', 'will', 'looking forward to'],
      coachReminderAr: 'تأكد من أن الفعل بعد will مجرد وبعد look forward to ينتهي بـ ing.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Answer -> Add -> Ask',
      titleEn: 'Planning Ahead & Making Reliable Commitments',
      titleAr: 'عرض الخطط المستقبلية وتأكيد الالتزامات بقاعدة (أجب ← أضف ← اسأل)',
      stepsEn: [
        'Answer with your arranged plan ("Next week I am going to...").',
        'Add an immediate helpful action using "will" ("I will send the link right now.").',
        'Ask to confirm timing or expectations ("Are you going to join on Friday?").',
      ],
      stepsAr: [
        'أجب بخطتك المسبقة بـ going to.',
        'أضف خطوة فورية بـ will لإبداء التعاون السريع.',
        'اسأل للتنسيق بخصوص الخطوة القادمة.',
      ],
      starterPhrases: [
        { en: 'What are you going to focus on next week?', ar: 'على ماذا ستركز الأسبوع القادم؟', whenToUseEn: 'Syncing weekly plans' },
        { en: 'I will handle that right away.', ar: 'سأتولى ذلك فوراً.', whenToUseEn: 'Instant helpful commitment' },
      ],
      activeListeningReactions: ['Sounds like a smart plan!', 'Awesome, thank you!', 'Count me in!'],
      stallingFillers: ['Let me see my plan...', 'Actually, next week...', 'Just a sec...'],
    },
    roleplayMission: {
      domainTag: 'XAUUSD Analysis',
      titleEn: 'Mission 10: Weekly XAUUSD Backtest Plan & Instant Action Sync',
      titleAr: 'مهمة ١٠: تنسيق خطة اختبار الذهب XAUUSD الأسبوع القادم',
      missionGoalEn: 'Present one arranged plan with "going to", make one instant promise with "will", and close with "looking forward to + -ing".',
      missionGoalAr: 'قدّم خطة أسبوعية بـ going to ووعداً فورياً بـ will واختم بـ looking forward to + V-ing.',
      openingLineEn: 'Hey Hossam! What is our next move for XAUUSD validation before Monday?',
      successCriteriaEn: [
        'Use "am/are going to" for the planned validation task',
        'Use "will" for an instant action without mixing "going to"',
        'Use "-ing" after "look forward to"',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'What is our next move for XAUUSD validation before Monday?' },
        { speaker: 'Hossam', lineEn: 'Next week I am going to validate liquidity sweep entries with a 1% max risk cap. Right now I will upload the updated config. I am looking forward to checking the drawdown report together!' },
        { speaker: 'Partner', lineEn: 'Perfect — thank you for sending it right away!' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('i’m going to', 'Hear when speakers say full "going to" vs casual "gonna".', 'اسمع متى تُنطق going to كاملة ومتى تختصر إلى gonna.'),
      makeYouGlishPhrase('looking forward to', 'Notice how natives follow this phrase with -ing nouns/gerunds.', 'لاحظ تتابع V-ing بعد looking forward to في كلام الأصليين.'),
      makeYouGlishPhrase('i’ll send you', 'Hear natural quick contraction "I’ll" for instant promises.', 'اسمع اختصار I’ll السريع للوعود والقرارات اللحظية.'),
    ],
  },

  // =========================================================================
  // LESSON 11 (B1) — Expressing Opinions, Connectors & Listening
  // =========================================================================
  {
    lessonId: 'lesson-11-opinions-connectors',
    orderIndex: 11,
    cefrLevel: 'B1',
    titleEn: 'Workbook 11: B1 Opinions & Logical Connectors (Although / However / Because)',
    titleAr: 'كراسة الدرس ١١: إبداء الرأي وأدوات الربط المنطقية (B1)',
    estimatedMinutes: 24,
    coreGoalEn:
      'Replace repetitive "and" chains with cause ("because"), result ("therefore/so"), and clean contrast ("Although" OR "however/but" — never both), while opening opinions smoothly.',
    coreGoalAr:
      'الانتقال إلى مستوى B1 عبر ربط الأسباب والنتائج والتناقض دون جمع although و but في جملة واحدة.',
    grammarSummary: {
      ruleTitleEn: 'One Contrast Bridge Rule + Clean Opinion Openers',
      ruleTitleAr: 'قاعدة الجسر الواحد للتناقض (لا تجمع although مع but) + صيغ الرأي السليمة',
      explanationEn:
        'Connect ideas logically: "because" gives reason, "so / therefore" gives result, and "although / even though" or "however / but" shows contrast. NEVER put both "Although" and "but" in the same sentence! Also open opinions cleanly with EITHER "In my opinion," OR "I think..." — never stack "In my opinion, I think...". Use two words "every day" for frequency.',
      explanationAr:
        'اربط أفكارك بالمنطق: because للسبب، و so/therefore للنتيجة، و although أو however/but للتناقض. ممنوع تماماً وضع although و but في جملة واحدة! ولا تجمع In my opinion مع I think معاً، واكتب every day منفصلة للروتين.',
      formulaPattern: 'Although [Clause A], [Clause B].  OR  [Clause A]; however, [Clause B].',
      examples: [
        {
          en: 'In my opinion, daily listening is essential because it trains your ear.',
          ar: 'في رأيي، الاستماع اليومي أساسي لأنه يدرب أذنك.',
          highlightEn: 'In my opinion / because',
        },
        {
          en: 'Although the prompt looked complex, the model returned clean JSON.',
          ar: 'رغم أن الأمر بدا معقداً، أرجع النموذج JSON نظيفاً.',
          highlightEn: 'Although ... , ...',
        },
        {
          en: 'Latency was high at first; however, caching reduced it by 40%.',
          ar: 'كان زمن الاستجابة عالياً بالبداية؛ ومع ذلك خفّضه التخزين المؤقت بنسبة ٤٠٪.',
          highlightEn: '; however,',
        },
      ],
      commonMistake: {
        wrongEn: 'In my opinion, I think although it is hard, but it is much useful everyday.',
        correctEn: 'In my opinion, although it is hard, it is very useful every day.',
        whyEn: 'Drop redundant "I think", remove "but" after "Although", say "very useful" (not "much useful"), and space "every day".',
        whyAr: 'احذف I think بعد In my opinion، واحذف but بعد although، واستخدم very useful و every day منفصلتين.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Cause, Result & Contrast Bridge Validator',
      conceptTitleAr: 'مختبر جسور الربط المنطقية (سبب / نتيجة / تناقض)',
      promptEn: 'Switch between relationship types and connectors to inspect punctuation and single-bridge rules.',
      controls: [
        {
          id: 'relation',
          labelEn: 'Idea Relationship',
          labelAr: 'العلاقة المنطقية',
          options: [
            { value: 'contrast_front', labelEn: 'Contrast (Although at start)', labelAr: 'تناقض في البداية' },
            { value: 'contrast_mid', labelEn: 'Contrast (However in middle)', labelAr: 'تناقض في المنتصف' },
            { value: 'cause_result', labelEn: 'Cause -> Result (Because / So)', labelAr: 'سبب ونتيجة' },
          ],
        },
        {
          id: 'tone',
          labelEn: 'Context',
          labelAr: 'السياق',
          options: [
            { value: 'study', labelEn: 'English Fluency', labelAr: 'تعلم الإنجليزية' },
            { value: 'tech', labelEn: 'AI & Backend Systems', labelAr: 'الذكاء الاصطناعي والبرمجة' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'contrast_front+study',
          outputEn: 'Although native speakers talk fast, daily practice makes listening clear.',
          translationAr: 'رغم أن المتحدثين الأصليين يتكلمون بسرعة، الممارسة اليومية تجعل الاستماع واضحاً.',
          explanationEn: 'One connector ("Although") joins both clauses — zero "but" in the middle!',
          explanationAr: 'أداة ربط واحدة فقط (Although) تكفي بين الجملتين بدون but.',
        },
        {
          combinationKey: 'contrast_front+tech',
          outputEn: 'Although LLM latency spiked, our fallback router kept uptime at 99.9%.',
          translationAr: 'رغم ارتفاع تأخر النموذج، حافظ الموجه البديل على وقت تشغيل ٩٩٫٩٪.',
          explanationEn: 'Notice clean comma after the "Although" clause, no "but".',
          explanationAr: 'فاصلة فقط بعد جملة Although ولا نضيف but.',
        },
        {
          combinationKey: 'contrast_mid+study',
          outputEn: 'Grammar takes patience; however, speaking aloud builds fast confidence.',
          translationAr: 'تحتاج القواعد صبراً؛ ومع ذلك يبني التحدث بصوت عالٍ ثقة سريعة.',
          explanationEn: 'Use a semicolon (or period) before "however," and a comma right after it.',
          explanationAr: 'نضع فاصلة منقوطة أو نقطة قبل however متبوعة بفاصلة بعدها.',
        },
        {
          combinationKey: 'contrast_mid+tech',
          outputEn: 'Free keys can hit rate limits; however, smart rotation prevents downtime.',
          translationAr: 'قد تصطدم المفاتيح المجانية بحدود الطلبات؛ ومع ذلك يمنع التدوير الذكي التوقف.',
          explanationEn: 'Balanced B1 technical explanation using "; however,".',
          explanationAr: 'أسلوب تقني متماسك بمستوى B1.',
        },
        {
          combinationKey: 'cause_result+study',
          outputEn: 'I practice every morning because short sessions stick better.',
          translationAr: 'أتدرب كل صباح لأن الجلسات القصيرة تثبت أفضل.',
          explanationEn: '"because" introduces the reason clearly.',
          explanationAr: 'because توضح السبب بوضوح.',
        },
        {
          combinationKey: 'cause_result+tech',
          outputEn: 'We enabled Row-Level Security; therefore, each user only sees their own data.',
          translationAr: 'فعّلنا أمان الصفوف RLS؛ ولذلك لا يرى كل مستخدم إلا بياناته فقط.',
          explanationEn: '"therefore" links cause to technical result cleanly.',
          explanationAr: 'therefore تربط السبب بالنتيجة التقنية.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which B1 opinion sentence is completely accurate?',
        options: [
          {
            labelEn: 'In my opinion, I think although Python is simple, but it is powerful.',
            isCorrect: false,
            distractorHintEn: 'Fixes: do not stack "In my opinion, I think", and remove "but" after "although".',
            distractorHintAr: 'تجنب جمع In my opinion مع I think وحذف but مع although.',
          },
          {
            labelEn: 'In my opinion, although Python looks simple, it is remarkably powerful.',
            isCorrect: true,
            distractorHintEn: 'Clean opinion opener + single "Although" contrast bridge.',
            distractorHintAr: 'صياغة رأي مثالية وربط سليم بـ although فقط.',
          },
          {
            labelEn: 'Because it is raining, so I stayed home.',
            isCorrect: false,
            distractorHintEn: 'Just like "although/but", never pair "because" with "so" in the same sentence.',
            distractorHintAr: 'لا نجمع because و so في نفس الجملة أيضاً.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l11-1',
        titleEn: 'Balanced Opinion Opener',
        tokens: [
          { textEn: 'In my opinion,', role: 'filler', literalAr: 'في رأيي' },
          { textEn: 'daily listening', role: 'subject', literalAr: 'الاستماع اليومي' },
          { textEn: 'helps', role: 'verb', literalAr: 'يساعد' },
          { textEn: 'fluency', role: 'object', literalAr: 'الطلاقة' },
          { textEn: 'because', role: 'connector', literalAr: 'لأن' },
          { textEn: 'you hear real rhythm.', role: 'object', literalAr: 'تسمع الإيقاع الحقيقي' },
        ],
        naturalAr: 'في رأيي، الاستماع اليومي يدعم الطلاقة لأنك تسمع الإيقاع الحقيقي.',
        usageContextEn: 'Stating and backing up an opinion smoothly.',
      },
      {
        id: 'sc-l11-2',
        titleEn: 'Clean Contrast Without Double Connector',
        tokens: [
          { textEn: 'Although', role: 'connector', literalAr: 'رغم أن' },
          { textEn: 'some questions', role: 'subject', literalAr: 'بعض الأسئلة' },
          { textEn: 'feel tricky,', role: 'verb', literalAr: 'تبدو محيّرة' },
          { textEn: 'clear structure keeps you calm.', role: 'object', literalAr: 'البنية الواضحة تحفظ هدوءك' },
        ],
        naturalAr: 'رغم أن بعض الأسئلة تبدو محيّرة، البنية الواضحة تحفظ هدوءك.',
        usageContextEn: 'Modeling one-connector contrast cleanly.',
      },
      {
        id: 'sc-l11-3',
        titleEn: 'Polite Disagreement Chunk',
        tokens: [
          { textEn: 'Actually,', role: 'filler', literalAr: 'في الحقيقة' },
          { textEn: 'that is a fair point;', role: 'object', literalAr: 'هذه نقطة وجيهة' },
          { textEn: 'however,', role: 'connector', literalAr: 'ومع ذلك' },
          { textEn: 'I see it slightly differently.', role: 'object', literalAr: 'أراها بشكل مختلف قليلاً' },
        ],
        naturalAr: 'في الحقيقة، هذه نقطة وجيهة؛ ومع ذلك أراها بشكل مختلف قليلاً.',
        usageContextEn: 'Respectful B1 disagreement in meetings or interviews.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Debating AI Code Assistants & Learning Habits in a Tech Interview',
      sceneTitleAr: 'نقاش احترافي حول أدوات الذكاء الاصطناعي وتعلّم اللغات',
      participants: ['Interviewer', 'Hossam'],
      lines: [
        {
          id: 'dl-l11-1',
          speaker: 'Interviewer',
          textEn: 'Hossam, do you think developers rely too much on AI tools today?',
          naturalAr: 'حسام، هل تعتقد أن المطورين يعتمدون أكثر من اللازم على أدوات الذكاء الاصطناعي اليوم؟',
        },
        {
          id: 'dl-l11-2',
          speaker: 'Hossam',
          textEn: 'That is a really interesting question! In my opinion, AI boosts speed; however, you still need strong fundamentals.',
          naturalAr: 'سؤال مثير للاهتمام حقاً! في رأيي، الذكاء الاصطناعي يسرّع العمل؛ ومع ذلك لا غنى عن الأساسيات القوية.',
          focusNoteEn: 'Stalling appreciation + "In my opinion" + "; however,".',
        },
        {
          id: 'dl-l11-3',
          speaker: 'Interviewer',
          textEn: 'Why do fundamentals still matter if models write code fast?',
          naturalAr: 'لماذا ما زالت الأساسيات مهمة ما دامت النماذج تكتب الكود بسرعة؟',
        },
        {
          id: 'dl-l11-4',
          speaker: 'Hossam',
          textEn: 'Because models can hallucinate! Although AI suggests drafts quickly, an engineer has to verify security and edge cases.',
          naturalAr: 'لأن النماذج قد تهلوس! ورغم أن الذكاء الاصطناعي يقترح مسودات بسرعة، يجب على المهندس التحقق من الأمان والحالات الحدية.',
          focusNoteEn: 'Clean "Because..." + "Although X, Y" without "but".',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l11-1',
        word: 'however',
        ipa: '/haʊˈevər/',
        meaningAr: 'ومع ذلك / غير أن',
        exampleEn: 'The model is fast; however, we still validate outputs.',
        exampleAr: 'النموذج سريع؛ ومع ذلك ما زلنا نتحقق من المخرجات.',
        partOfSpeech: 'connector',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'حرف V في منتصف however يُنطق مهتزاً (/haʊˈevər/) مع وقفة صوتية قصيرة بعدها.',
          tipEn: 'Voice /v/ cleanly inside "however" and pause briefly after the comma.',
        },
      },
      {
        id: 'wb-l11-2',
        word: 'although',
        ipa: '/ɔːlˈðoʊ/',
        meaningAr: 'على الرغم من أن',
        exampleEn: 'Although it rained, we finished the sprint.',
        exampleAr: 'رغم أنها أمطرت، أنهينا مرحلة العمل.',
        partOfSpeech: 'connector',
        arabicContrastTip: {
          pairLabel: '/ð/ in although',
          tipAr: 'تحتوي although صوت الذال المجهور /ð/ وحرفي gh صامتان تماماً (أولذو).',
          tipEn: 'Pronounce "th" as voiced /ð/ and keep "gh" silent (/ɔːlˈðoʊ/).',
        },
      },
      {
        id: 'wb-l11-3',
        word: 'In my opinion',
        ipa: '/ɪn maɪ əˈpɪnjən/',
        meaningAr: 'في رأيي',
        exampleEn: 'In my opinion, consistent practice wins.',
        exampleAr: 'في رأيي، التدريب المستمر هو الفائز.',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/',
          tipAr: 'شدّد صوت /p/ بهواء واضح في opinion — ليس "أوبينيون" بالباء.',
          tipEn: 'Aspirate /p/ in "opinion" so it never sounds like /b/.',
        },
      },
      {
        id: 'wb-l11-4',
        word: 'therefore',
        ipa: '/ˈðerfɔːr/',
        meaningAr: 'لذلك / بناءً عليه',
        exampleEn: 'Tests failed; therefore, we rolled back the release.',
        exampleAr: 'فشلت الاختبارات؛ لذلك أعدنا الإصدار السابق.',
        partOfSpeech: 'connector',
        arabicContrastTip: {
          pairLabel: '/ð/ vs /z/',
          tipAr: 'تبدأ therefore بصوت الذال /ð/ مع صوت فاء في fore.',
          tipEn: 'Open with voiced /ð/ and keep /f/ voiceless in "fore".',
        },
      },
      {
        id: 'wb-l11-5',
        word: 'actually',
        ipa: '/ˈæktʃuəli/',
        meaningAr: 'في الواقع / بصراحة',
        exampleEn: 'Actually, slowing down improves my clarity.',
        exampleAr: 'في الحقيقة، التمهل يحسن وضوح كلامي.',
        partOfSpeech: 'adverb',
      },
      {
        id: 'wb-l11-6',
        word: 'hallucinate',
        ipa: '/həˈluːsɪneɪt/',
        meaningAr: 'يهلوس / يختلق معلومة غير دقيقة (في الـ AI)',
        exampleEn: 'Always verify facts so LLM hallucinations never reach users.',
        exampleAr: 'تحقق دائماً من الحقائق حتى لا تصل هلوسات النماذج للمستخدمين.',
        partOfSpeech: 'verb',
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l11-1',
        spokenSentenceEn: 'I am still learning; however, I speak clearly every day.',
        maskedSentenceEn: 'I am still learning; ___, I speak clearly every day.',
        missingWord: 'however',
        distractors: ['because', 'although', 'therefore'],
        meaningAr: 'ما زلت أتعلم؛ ومع ذلك أتحدث بوضوح كل يوم.',
        hintEn: 'Contrast connector placed between two clauses with semicolon + comma.',
      },
      {
        id: 'ac-l11-2',
        spokenSentenceEn: 'In my opinion, active recall beats passive reading.',
        maskedSentenceEn: 'In my ___, active recall beats passive reading.',
        missingWord: 'opinion',
        distractors: ['reason', 'question', 'result'],
        meaningAr: 'في رأيي، الاسترجاع النشط يتفوق على القراءة السلبية.',
        hintEn: 'Standard phrase for introducing your personal view.',
      },
      {
        id: 'ac-l11-3',
        spokenSentenceEn: 'Although the bug was subtle, we caught it in tests.',
        maskedSentenceEn: '___ the bug was subtle, we caught it in tests.',
        missingWord: 'Although',
        distractors: ['However', 'Therefore', 'Because'],
        meaningAr: 'رغم أن الخطأ كان دقيقاً، التقطناه في الاختبارات.',
        hintEn: 'Opening contrast subordinator (with NO "but" in the second half).',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l11-1',
        instructionEn: 'Build a clean "Although" sentence (no "but"!):',
        targetSentenceEn: 'Although it was hard I succeeded',
        shuffledTokens: ['succeeded', 'was', 'Although', 'I', 'it', 'hard'],
        translationAr: 'رغم أنها كانت صعبة، نجحتُ.',
        hintEn: 'Place "Although" first and join with zero "but".',
      },
      {
        id: 'sb-l11-2',
        instructionEn: 'Express an opinion cleanly without stacking "I think":',
        targetSentenceEn: 'In my opinion daily practice works',
        shuffledTokens: ['works', 'my', 'practice', 'In', 'daily', 'opinion'],
        translationAr: 'في رأيي، الممارسة اليومية تنجح.',
        hintEn: '"In my opinion" + noun phrase + verb.',
      },
      {
        id: 'sb-l11-3',
        instructionEn: 'Link cause and reason clearly:',
        targetSentenceEn: 'We added tests because reliability matters',
        shuffledTokens: ['matters', 'because', 'tests', 'reliability', 'We', 'added'],
        translationAr: 'أضفنا اختبارات لأن الاعتمادية مهمة.',
        hintEn: 'Action clause + "because" + reason clause.',
      },
    ],
    branchingDialogue: {
      id: 'bd-l11',
      partnerName: 'Rachel',
      partnerRoleEn: 'Senior Engineering Interviewer',
      openingMessageEn: 'In your view, what makes a software project truly reliable?',
      turns: [
        {
          id: 'bd-l11-t1',
          partnerPromptEn: 'In your view, what makes a software project truly reliable?',
          choices: [
            {
              id: 'bd-l11-t1-a',
              textEn: 'In my opinion, automated tests are vital because they catch regressions before release.',
              quality: 'optimal',
              reactionEn: 'Completely agree! Automated testing saves so much stress.',
              gentleCoachNoteAr: 'رأي متماسك: In my opinion + because + سبب عملي.',
              gentleCoachNoteEn: 'Clean opinion frame backed by a concrete "because" reason.',
              nextTurnId: 'bd-l11-t2',
            },
            {
              id: 'bd-l11-t1-b',
              textEn: 'I think automated tests help because bugs happen easily.',
              quality: 'acceptable',
              reactionEn: 'True — catching bugs early is huge.',
              gentleCoachNoteAr: 'واضحة وسليمة بدون تكرار غير لازم.',
              gentleCoachNoteEn: 'Clear opinion + cause.',
              nextTurnId: 'bd-l11-t2',
            },
            {
              id: 'bd-l11-t1-c',
              textEn: 'In my opinion, I think tests are much useful everyday.',
              quality: 'suboptimal',
              reactionEn: 'Great point! Quick polish: pick "In my opinion" OR "I think", and say "very useful every day".',
              gentleCoachNoteAr: 'اختر إما In my opinion أو I think، وقل very useful و every day.',
              gentleCoachNoteEn: 'Avoid stacking "In my opinion, I think", use "very useful", and write "every day".',
              nextTurnId: 'bd-l11-t2',
            },
          ],
        },
        {
          id: 'bd-l11-t2',
          partnerPromptEn: 'Wait — some people feel writing tests slows down fast startups. How would you respond?',
          choices: [
            {
              id: 'bd-l11-t2-a',
              textEn: 'That is a fair point; however, skipping tests causes slower emergencies later.',
              quality: 'optimal',
              reactionEn: 'Well said! Respectful disagreement backed by logic.',
              gentleCoachNoteAr: 'رد B1 رائع: احترام الرأي الآخر ثم الاستدراك بـ however.',
              gentleCoachNoteEn: 'Polite acknowledgment + "; however," contrast.',
              nextTurnId: 'bd-l11-t3',
            },
            {
              id: 'bd-l11-t2-b',
              textEn: 'Although tests take extra time at first, they save hours later.',
              quality: 'acceptable',
              reactionEn: 'That is very true over the long run.',
              gentleCoachNoteAr: 'استخدام دقيق لـ Although بدون وضع but.',
              gentleCoachNoteEn: 'Clean "Although" clause without "but".',
              nextTurnId: 'bd-l11-t3',
            },
            {
              id: 'bd-l11-t2-c',
              textEn: 'Although tests take time, but they are good.',
              quality: 'suboptimal',
              reactionEn: 'Smart idea! Remember: drop "but" when you start with "Although".',
              gentleCoachNoteAr: 'تذكر قاعدة الجسر الواحد: احذف but عند البدء بـ Although.',
              gentleCoachNoteEn: 'Remove "but" whenever the sentence begins with "Although".',
              nextTurnId: 'bd-l11-t3',
            },
          ],
        },
        {
          id: 'bd-l11-t3',
          partnerPromptEn: 'Last question: how do you stay calm when a deadline feels tight?',
          choices: [
            {
              id: 'bd-l11-t3-a',
              textEn: 'Actually, I break the task into small steps; therefore, I keep shipping smoothly without panic.',
              quality: 'optimal',
              reactionEn: 'Great mindset, Hossam! Thank you for sharing your perspective.',
              gentleCoachNoteAr: 'استعمال ممتاز لـ Actually و therefore لعرض المنهجية والنتيجة.',
              gentleCoachNoteEn: 'Confident B1 flow using "Actually" + "; therefore,".',
            },
            {
              id: 'bd-l11-t3-b',
              textEn: 'I prioritize the core tasks first so I meet the deadline.',
              quality: 'acceptable',
              reactionEn: 'Smart prioritization!',
              gentleCoachNoteAr: 'نتيجة واضحة بـ so.',
              gentleCoachNoteEn: 'Clean cause-effect flow.',
            },
            {
              id: 'bd-l11-t3-c',
              textEn: 'Because it is tight, so I rush.',
              quality: 'suboptimal',
              reactionEn: 'Good honesty — just pick one connector: "Because it is tight, I prioritize fast."',
              gentleCoachNoteAr: 'لا نجمع because و so معاً في جملة واحدة.',
              gentleCoachNoteEn: 'Never pair "because" with "so" in the same sentence.',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l11',
      scenarioEn: 'Give a balanced 3-sentence opinion in a technical interview.',
      startCheckpointEn: 'Say out loud: "In my opinion, daily testing matters. Although it takes time, it prevents bugs."',
      delayedRecallPromptEn:
        'State an opinion using "In my opinion", give a reason with "because", and contrast an opposing view using "Although" or "however" (no double connectors!).',
      targetResponseEn:
        'In my opinion, automated tests save engineering time because they catch silent bugs early. Although writing tests takes discipline, it keeps releases safe.',
      keyPhrasesToInclude: ['In my opinion', 'because', 'Although'],
      coachReminderAr: 'تأكد من مخرج الذال في although / therefore والـ V في however.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Natural Stalling Fillers',
      titleEn: 'Buying Thinking Time & Disagreeing Respectfully (B1)',
      titleAr: 'كسب ثوانٍ للتفكير وإبداء الرأي المخالف بلباقة B1',
      stepsEn: [
        'Acknowledge the interviewer’s question first ("That is an interesting question...").',
        'Use a brief filler ("Actually...", "Let me think for a second...") instead of "uhhh".',
        'Present a balanced view with ONE clean connector ("Although...", or "; however,").',
      ],
      stepsAr: [
        'قدّر السؤال أولاً بعبارة ذكية (That is a really interesting question...).',
        'استخدم عبارة تمهّل طبيعية (Actually / Let me think for a second) بدل التردد الصامت.',
        'اعرض رأيك بوضوح مع أداة ربط واحدة سليمة.',
      ],
      starterPhrases: [
        { en: 'That is a very interesting question — let me think for a second.', ar: 'سؤال مثير للاهتمام جداً — دعني أفكر لثانية.', whenToUseEn: 'Buying thinking time in an interview' },
        { en: 'That is a fair point; however, I see it a bit differently.', ar: 'نقطة وجيهة؛ ومع ذلك أراها بشكل مختلف قليلاً.', whenToUseEn: 'Polite disagreement' },
      ],
      activeListeningReactions: ['That’s a great point!', 'I completely see why!', 'Good perspective!'],
      stallingFillers: ['That’s an interesting point...', 'Let me think for a second...', 'To be honest...'],
    },
    roleplayMission: {
      domainTag: 'Tech Interview',
      titleEn: 'Mission 11: Senior Tech Interview Opinion Round (AI vs Engineering Basics)',
      titleAr: 'مهمة ١١: جولة نقاش الرأي في المقابلة التقنية (مستوى B1)',
      missionGoalEn: 'Answer an open engineering opinion question using "In my opinion", "because", and one clean contrast connector ("Although" or "however").',
      missionGoalAr: 'أجب عن سؤال رأي هندسي مستخدماً In my opinion و because وأداة تناقض واحدة دون تكرار.',
      openingLineEn: 'In a fast-moving team, should we prioritize shipping features fast or writing automated tests first?',
      successCriteriaEn: [
        'Start with a polite stalling filler or single opinion opener',
        'Use "because" or "therefore" accurately',
        'Use "Although" or "however" without stacking "Although... but"',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'Should a small team ship features fast or write tests first?' },
        { speaker: 'Hossam', lineEn: 'That is an interesting point — let me share my view. In my opinion, core tests should come first because silent bugs slow teams down later. Although writing tests takes a little extra time upfront; however — oops — let me say that cleanly: although tests take time upfront, they protect velocity.' },
        { speaker: 'Partner', lineEn: 'Great self-correction and super clear reasoning!' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('in my opinion', 'Notice the brief pause after "In my opinion,". ', 'لاحظ الوقفة القصيرة الواثقة بعد In my opinion.'),
      makeYouGlishPhrase('however', 'Listen to the voice fall-rise stress on "however".', 'اسمع نبرة however في النقاشات الواقعية.'),
      makeYouGlishPhrase('although it', 'Hear smooth /ð/ linking from "although" into "it".', 'اسمع ربط صوت الذال في although مع الكلمة التالية.'),
    ],
  },

  // =========================================================================
  // LESSON 12 (B1) — Present Perfect Life Experiences & Fluent Graduation
  // =========================================================================
  {
    lessonId: 'lesson-12-present-perfect-fluency',
    orderIndex: 12,
    cefrLevel: 'B1',
    titleEn: 'Workbook 12: Present Perfect Achievements & B1 Fluency Graduation',
    titleAr: 'كراسة الدرس ١٢: المضارع التام للإنجازات والتخرج بمحادثة B1 الطلقة',
    estimatedMinutes: 25,
    coreGoalEn:
      'Use Present Perfect ("have/has + V3") for open-timeline achievements and life experiences, switch cleanly to Past Simple on finished timestamps, and deliver a confident graduation pitch.',
    coreGoalAr:
      'التمييز التام بين المضارع التام (have/has + V3) للإنجازات والخبرات المفتوحة والماضي البسيط مع التوقيت المحدد.',
    grammarSummary: {
      ruleTitleEn: 'Present Perfect (Open Timeline up to Now) vs Past Simple (Finished Timestamp)',
      ruleTitleAr: 'المضارع التام (أثر مستمر للآن) مقابل الماضي البسيط (وقت منتهٍ محدد)',
      explanationEn:
        'Use Present Perfect ("have / has + V3") for life experiences ("Have you ever...?") or actions connected to NOW ("I have already completed twelve lessons", "I have practiced for three weeks"). Whenever you mention a FINISHED past timestamp ("yesterday, last week, in 2024"), switch strictly to Past Simple V2 ("I watched that video yesterday"). Also always say "make progress" (never "take progress").',
      explanationAr:
        'نستخدم المضارع التام (have/has + التصريف الثالث) للتجارب والإنجازات دون تحديد وقت ماضٍ منتهٍ، أو مع already/yet/recently/since/for. وبمجرد ذكر وقت ماضٍ محدد مثل yesterday أو last week نتحول فوراً للماضي البسيط. وتذكر: يحرز تقدماً = make progress لا take progress.',
      formulaPattern: 'Open Experience/Result: S + have/has + V3 | Finished Time (yesterday/last week): S + V2',
      examples: [
        {
          en: 'I have made real progress in English this month.',
          ar: 'لقد أحرزتُ تقدماً حقيقياً في الإنجليزية هذا الشهر.',
          highlightEn: 'have made progress',
        },
        {
          en: 'Have you ever built an automated trading bot? Yes, I built one last year.',
          ar: 'هل سبق لك بناء روبوت تداول آلي؟ نعم، بنيتُ واحداً العام الماضي.',
          highlightEn: 'Have you ever built / built ... last year',
        },
        {
          en: 'I have been practicing speaking with my AI coach for three weeks.',
          ar: 'أتدرب على التحدث مع معلمي الذكي منذ ثلاثة أسابيع وحتى الآن.',
          highlightEn: 'have been practicing ... for three weeks',
        },
      ],
      commonMistake: {
        wrongEn: 'I have finished lesson 11 yesterday and I took great progress.',
        correctEn: 'I finished lesson 11 yesterday, and I have made great progress!',
        whyEn: '"yesterday" locks the first verb to Past Simple ("finished"), and English pairs "progress" with "make" (not "take").',
        whyAr: 'وجود yesterday يفرض الماضي البسيط finished، والفعل الصحيح مع progress هو make لا take.',
      },
    },
    brilliantDiscovery: {
      conceptTitleEn: 'Timeline Switcher: Open Now (Present Perfect) vs Closed Past',
      conceptTitleAr: 'مبدّل الخط الزمني: خبرة مفتوحة للآن مقابل وقت ماضٍ منتهٍ',
      promptEn: 'Pick a time cue to see whether English requires Present Perfect (have/has + V3) or Past Simple (V2).',
      controls: [
        {
          id: 'cue',
          labelEn: 'Time Clue',
          labelAr: 'دليل الزمن',
          options: [
            { value: 'open', labelEn: 'recently / already / ever (Open)', labelAr: 'مؤخراً / بالفعل / من قبل' },
            { value: 'closed', labelEn: 'yesterday / last week (Finished)', labelAr: 'أمس / الأسبوع الماضي' },
          ],
        },
        {
          id: 'focus',
          labelEn: 'Context',
          labelAr: 'السياق',
          options: [
            { value: 'academy', labelEn: 'English Fluency', labelAr: 'التقدم في اللغة' },
            { value: 'work', labelEn: 'XAUUSD & Engineering', labelAr: 'العمل والتداول' },
          ],
        },
      ],
      previewRules: [
        {
          combinationKey: 'open+academy',
          outputEn: 'I have already finished all twelve lessons and made steady progress!',
          translationAr: 'لقد أنهيتُ بالفعل جميع الدروس الاثني عشر وأحرزتُ تقدماً ثابتاً!',
          explanationEn: '"already" + ongoing achievement up to now -> Present Perfect ("have finished / made").',
          explanationAr: 'كلمة already وإنجاز متصل باللحظة الحالية يستخدمان المضارع التام.',
        },
        {
          combinationKey: 'closed+academy',
          outputEn: 'Yesterday I practiced pronunciation for thirty minutes.',
          translationAr: 'أمس تدربتُ على النطق لمدة ثلاثين دقيقة.',
          explanationEn: '"Yesterday" closes the timeline -> switch to Past Simple ("practiced").',
          explanationAr: 'كلمة Yesterday تغلق الحدث في الماضي فتأخذ الماضي البسيط فقط.',
        },
        {
          combinationKey: 'open+work',
          outputEn: 'Recently, we have reduced API latency by 35% and improved XAUUSD backtest precision.',
          translationAr: 'مؤخراً خفضنا تأخر الـ API بنسبة ٣٥٪ وحسّنا دقة اختبار XAUUSD.',
          explanationEn: '"Recently" connects recent work results directly to present status.',
          explanationAr: 'Recently تربط نتائج العمل الأخيرة بالوضع الحالي.',
        },
        {
          combinationKey: 'closed+work',
          outputEn: 'Last week we deployed the Docker patch and tested the fallback key pool.',
          translationAr: 'الأسبوع الماضي نشرنا تحديث Docker واختبرنا مجمع المفاتيح الاحتياطي.',
          explanationEn: '"Last week" is a finished time period -> Past Simple ("deployed", "tested").',
          explanationAr: 'الأسبوع الماضي فترة منتهية فتأخذ الماضي البسيط.',
        },
      ],
      diagnosticQuestion: {
        promptEn: 'Which graduation sentence handles tenses and collocations accurately?',
        options: [
          {
            labelEn: 'I have watched the final video yesterday and took great progress.',
            isCorrect: false,
            distractorHintEn: 'Use Past Simple "watched" with "yesterday", and say "made great progress".',
            distractorHintAr: 'استخدم الماضي watched مع yesterday، وقل made progress.',
          },
          {
            labelEn: 'I watched the final video yesterday, and I have made great progress this month!',
            isCorrect: true,
            distractorHintEn: 'Exact contrast: closed "yesterday" (V2) + open "this month" (have made).',
            distractorHintAr: 'تطبيق دقيق: ماضٍ بسيط مع yesterday ومضارع تام مع this month و make progress.',
          },
          {
            labelEn: 'I am finish all lessons already.',
            isCorrect: false,
            distractorHintEn: 'Present Perfect needs "have + V3" ("I have finished"), never "am finish".',
            distractorHintAr: 'المضارع التام يُبنى بـ have + التصريف الثالث: I have finished.',
          },
        ],
      },
    },
    semanticChunks: [
      {
        id: 'sc-l12-1',
        titleEn: 'Progress Milestone',
        tokens: [
          { textEn: 'Recently,', role: 'filler', literalAr: 'مؤخراً' },
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'have made', role: 'verb', literalAr: 'أحرزتُ' },
          { textEn: 'real progress', role: 'object', literalAr: 'تقدماً حقيقياً' },
          { textEn: 'because', role: 'connector', literalAr: 'لأن' },
          { textEn: 'I practiced daily.', role: 'object', literalAr: 'تدربتُ يومياً' },
        ],
        naturalAr: 'مؤخراً أحرزتُ تقدماً حقيقياً لأنني تدربتُ يومياً.',
        usageContextEn: 'Celebrating consistent improvement.',
      },
      {
        id: 'sc-l12-2',
        titleEn: 'Switching Open Experience to Finished Detail',
        tokens: [
          { textEn: 'I', role: 'subject', literalAr: 'أنا' },
          { textEn: 'have tested', role: 'verb', literalAr: 'اختبرتُ' },
          { textEn: 'several gold setups,', role: 'object', literalAr: 'عدة إعدادات للذهب' },
          { textEn: 'and', role: 'connector', literalAr: 'و' },
          { textEn: 'last week I refined the risk rule.', role: 'object', literalAr: 'الأسبوع الماضي حسّنتُ قاعدة المخاطرة' },
        ],
        naturalAr: 'اختبرتُ عدة إعدادات للذهب، والأسبوع الماضي حسّنتُ قاعدة المخاطرة.',
        usageContextEn: 'Combining Present Perfect overview with a specific Past Simple detail.',
      },
      {
        id: 'sc-l12-3',
        titleEn: 'Life Experience Question',
        tokens: [
          { textEn: 'Have', role: 'verb', literalAr: 'هل سبق' },
          { textEn: 'you', role: 'subject', literalAr: 'لك أن' },
          { textEn: 'ever tried', role: 'verb', literalAr: 'جرّبتَ' },
          { textEn: 'shadowing a podcast?', role: 'object', literalAr: 'التظليل الصوتي لبودكاست' },
        ],
        naturalAr: 'هل سبق لك تجربة التظليل الصوتي لبودكاست؟',
        usageContextEn: 'Natural conversation starter about experiences.',
      },
    ],
    dialogueScript: {
      sceneTitleEn: 'Graduation Reflection & Next-Quarter Career Sync',
      sceneTitleAr: 'حوار التخرج: استعراض الإنجازات والخطوة القادمة بطلاقة B1',
      participants: ['Coach Maya', 'Hossam'],
      lines: [
        {
          id: 'dl-l12-1',
          speaker: 'Coach Maya',
          textEn: 'Congratulations, Hossam! You have reached Lesson 12. How do you feel about your progress so far?',
          naturalAr: 'مبارك يا حسام! لقد وصلتَ للدرس ١٢. كيف تشعر حيال تقدمك حتى الآن؟',
          focusNoteEn: 'Notice "You have reached..." (open achievement up to now).',
        },
        {
          id: 'dl-l12-2',
          speaker: 'Hossam',
          textEn: 'Thank you! Honestly, I have made huge progress. I have practiced speaking every week, and last week I held a full technical discussion in English.',
          naturalAr: 'شكراً لك! بصراحة أحرزت تقدماً ضخماً. تدربت على التحدث كل أسبوع، والأسبوع الماضي أجريت نقاشاً تقنياً كاملاً بالإنجليزية.',
          focusNoteEn: 'Great switch: "have made / have practiced" -> "last week I held".',
        },
        {
          id: 'dl-l12-3',
          speaker: 'Coach Maya',
          textEn: 'Have you ever tried explaining your XAUUSD strategy or FastAPI work out loud without notes?',
          naturalAr: 'هل سبق لك تجربة شرح استراتيجية XAUUSD أو عملك في FastAPI بصوت عالٍ بدون ملاحظات؟',
        },
        {
          id: 'dl-l12-4',
          speaker: 'Hossam',
          textEn: 'Yes, I have! Yesterday I explained a backtest report in two minutes cleanly, and now I am going to push toward B2 fluency.',
          naturalAr: 'نعم، فعلتُ ذلك! أمس شرحتُ تقرير اختبار تاريخي في دقيقتين بوضوح، والآن سأتقدم نحو طلاقة B2.',
        },
      ],
    },
    clickableWordBank: [
      {
        id: 'wb-l12-1',
        word: 'make progress',
        ipa: '/meɪk ˈprɑːɡres/',
        meaningAr: 'يحرز تقدماً (لا نقول take progress)',
        exampleEn: 'You have made impressive progress this month!',
        exampleAr: 'لقد أحرزتَ تقدماً مبهراً هذا الشهر!',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/p/ vs /b/ + collocation',
          tipAr: 'أخرج دفعة هواء على /p/ في progress، وتذكّر استخدام الفعل make لا take.',
          tipEn: 'Aspirate /p/ in "progress" and always pair it with "make", never "take".',
        },
      },
      {
        id: 'wb-l12-2',
        word: 'Have you ever...?',
        ipa: '/hæv juː ˈevər/',
        meaningAr: 'هل سبق لك أن...؟',
        exampleEn: 'Have you ever automated a server backup?',
        exampleAr: 'هل سبق لك أتمتة نسخ احتياطي لسيرفر؟',
        partOfSpeech: 'phrase',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'ننطق V مهتزة مرتين في Have و ever — لا تخففها إلى فاء.',
          tipEn: 'Voice both /v/ sounds cleanly in "Have" and "ever".',
        },
      },
      {
        id: 'wb-l12-3',
        word: 'already / yet',
        ipa: '/ɔːlˈredi/ /jet/',
        meaningAr: 'بالفعل / حتى الآن (للنفي والسؤال)',
        exampleEn: 'I have already reviewed my cards, haven’t finished the quiz yet.',
        exampleAr: 'راجعتُ بطاقاتي بالفعل، ولم أنهِ الاختبار بعد.',
        partOfSpeech: 'adverb',
      },
      {
        id: 'wb-l12-4',
        word: 'recently',
        ipa: '/ˈriːsntli/',
        meaningAr: 'مؤخراً / حديثاً',
        exampleEn: 'Recently, I have noticed faster listening speed.',
        exampleAr: 'مؤخراً لاحظتُ سرعة أكبر في فهم الاستماع.',
        partOfSpeech: 'adverb',
      },
      {
        id: 'wb-l12-5',
        word: 'have been + V-ing',
        ipa: '/hæv bɪn/',
        meaningAr: 'مستمر من الماضي حتى الآن',
        exampleEn: 'I have been building Python APIs for three years.',
        exampleAr: 'أبني واجهات بايثون منذ ثلاث سنوات وحتى الآن.',
        partOfSpeech: 'verb',
      },
      {
        id: 'wb-l12-6',
        word: 'achieve',
        ipa: '/əˈtʃiːv/',
        meaningAr: 'يحقق / ينجز',
        exampleEn: 'We have achieved 99.9% uptime this quarter.',
        exampleAr: 'حققنا وقت تشغيل ٩٩٫٩٪ هذا الربع.',
        partOfSpeech: 'verb',
        arabicContrastTip: {
          pairLabel: '/v/ vs /f/',
          tipAr: 'أنهِ achieve بصوت /v/ المهتز مع مد الياء الطويلة /iː/.',
          tipEn: 'Stretch /iː/ and finish "achieve" with voiced /v/.',
        },
      },
    ],
    audioClozeItems: [
      {
        id: 'ac-l12-1',
        spokenSentenceEn: 'I have made real progress because I practiced every day.',
        maskedSentenceEn: 'I have ___ real progress because I practiced every day.',
        missingWord: 'made',
        distractors: ['took', 'did', 'done'],
        meaningAr: 'لقد أحرزتُ تقدماً حقيقياً لأنني تدربتُ كل يوم.',
        hintEn: 'V3 of the verb that always collocates with "progress".',
      },
      {
        id: 'ac-l12-2',
        spokenSentenceEn: 'I watched that lesson last week and took careful notes.',
        maskedSentenceEn: 'I ___ that lesson last week and took careful notes.',
        missingWord: 'watched',
        distractors: ['have watched', 'watch', 'watching'],
        meaningAr: 'شاهدتُ ذلك الدرس الأسبوع الماضي ودونتُ ملاحظات دقيقة.',
        hintEn: '"Last week" is a finished timestamp requiring Past Simple.',
      },
      {
        id: 'ac-l12-3',
        spokenSentenceEn: 'I have been practicing with my AI tutor for three weeks.',
        maskedSentenceEn: 'I have ___ practicing with my AI tutor for three weeks.',
        missingWord: 'been',
        distractors: ['being', 'was', 'am'],
        meaningAr: 'أتدرب مع معلمي الذكي منذ ثلاثة أسابيع وحتى الآن.',
        hintEn: 'Completes Present Perfect Continuous "have ___ + V-ing".',
      },
    ],
    sentenceBuilderItems: [
      {
        id: 'sb-l12-1',
        instructionEn: 'State an ongoing accomplishment with Present Perfect:',
        targetSentenceEn: 'I have made great progress recently',
        shuffledTokens: ['recently', 'made', 'great', 'I', 'progress', 'have'],
        translationAr: 'لقد أحرزتُ تقدماً رائعاً مؤخراً.',
        hintEn: '"I have" + V3 "made" + "great progress recently".',
      },
      {
        id: 'sb-l12-2',
        instructionEn: 'Ask about a life experience using "ever":',
        targetSentenceEn: 'Have you ever worked on Linux',
        shuffledTokens: ['Linux', 'ever', 'you', 'Have', 'on', 'worked'],
        translationAr: 'هل سبق لك العمل على لينكس؟',
        hintEn: '"Have you ever" + V3 + prepositional phrase.',
      },
      {
        id: 'sb-l12-3',
        instructionEn: 'Pair Present Perfect with a finished-time Past Simple detail:',
        targetSentenceEn: 'I have learned fast since Monday',
        shuffledTokens: ['Monday', 'learned', 'since', 'I', 'fast', 'have'],
        translationAr: 'تعلّمتُ بسرعة منذ يوم الاثنين.',
        hintEn: 'Use "I have learned" + "since Monday".',
      },
    ],
    branchingDialogue: {
      id: 'bd-l12',
      partnerName: 'Coach Maya',
      partnerRoleEn: 'B1 Graduation Examiner',
      openingMessageEn: 'Welcome to your graduation conversation, Hossam! What have you achieved in English and work recently?',
      turns: [
        {
          id: 'bd-l12-t1',
          partnerPromptEn: 'What have you achieved in English and in your projects recently?',
          choices: [
            {
              id: 'bd-l12-t1-a',
              textEn: 'I have made strong progress in speaking, and I have built several FastAPI tools this month.',
              quality: 'optimal',
              reactionEn: 'Impressive! Can you share one specific moment from last week?',
              gentleCoachNoteAr: 'توظيف دقيق لـ have made progress و have built للإنجازات المفتوحة.',
              gentleCoachNoteEn: 'Spot-on Present Perfect achievements + right collocation "made progress".',
              nextTurnId: 'bd-l12-t2',
            },
            {
              id: 'bd-l12-t1-b',
              textEn: 'I have finished twelve lessons so far.',
              quality: 'acceptable',
              reactionEn: 'Twelve lessons is awesome! What stood out last week?',
              gentleCoachNoteAr: 'جملة مضارع تام سليمة مع so far.',
              gentleCoachNoteEn: 'Clean Present Perfect with "so far".',
              nextTurnId: 'bd-l12-t2',
            },
            {
              id: 'bd-l12-t1-c',
              textEn: 'I have took great progress and finish twelve lessons yesterday.',
              quality: 'suboptimal',
              reactionEn: 'Great work finishing them! Polish: "I have MADE great progress" and "I FINISHED them yesterday."',
              gentleCoachNoteAr: 'نقول make progress (V3: made)، ومع yesterday نستخدم الماضي البسيط finished.',
              gentleCoachNoteEn: 'Say "have made progress" and switch to Past Simple "finished" with "yesterday".',
              nextTurnId: 'bd-l12-t2',
            },
          ],
        },
        {
          id: 'bd-l12-t2',
          partnerPromptEn: 'Tell me one concrete detail from last week using Past Simple!',
          choices: [
            {
              id: 'bd-l12-t2-a',
              textEn: 'Last week, I backtested a XAUUSD strategy and kept max drawdown below 4.5%.',
              quality: 'optimal',
              reactionEn: 'Love the specific numbers and crisp Past Simple switch!',
              gentleCoachNoteAr: 'تحول سلس ومضبوط للماضي البسيط عند ذكر last week مع نسبة دقيقة.',
              gentleCoachNoteEn: 'Accurate Past Simple ("backtested", "kept") triggered by "last week".',
              nextTurnId: 'bd-l12-t3',
            },
            {
              id: 'bd-l12-t2-b',
              textEn: 'Last week I had a five-minute English chat with an AI tutor.',
              quality: 'acceptable',
              reactionEn: 'A five-minute chat is a big milestone!',
              gentleCoachNoteAr: 'ماضٍ بسيط سليم مع last week.',
              gentleCoachNoteEn: 'Clean Past Simple switch.',
              nextTurnId: 'bd-l12-t3',
            },
            {
              id: 'bd-l12-t2-c',
              textEn: 'Last week I have backtested XAUUSD.',
              quality: 'suboptimal',
              reactionEn: 'Cool! Because you said "Last week", drop "have" -> "Last week I backtested XAUUSD."',
              gentleCoachNoteAr: 'وجود last week يغلق الزمن، فلا نستخدم have بل الماضي البسيط مباشرة.',
              gentleCoachNoteEn: 'Remove "have" when specifying a finished time like "last week".',
              nextTurnId: 'bd-l12-t3',
            },
          ],
        },
        {
          id: 'bd-l12-t3',
          partnerPromptEn: 'You are ready for B1! What is your next goal from here?',
          choices: [
            {
              id: 'bd-l12-t3-a',
              textEn: 'Thank you! I am going to keep practicing daily so I reach B2 fluency — how do you recommend keeping momentum?',
              quality: 'optimal',
              reactionEn: 'Keep speaking 15 minutes a day and reviewing your FSRS cards — congrats on graduating!',
              gentleCoachNoteAr: 'تخرج متكامل: امتنان + خطة going to + رابط so + سؤال متبادل!',
              gentleCoachNoteEn: 'Confident B1 graduation closing using Answer-Add-Ask!',
            },
            {
              id: 'bd-l12-t3-b',
              textEn: 'I am going to continue reading technical articles and speaking daily.',
              quality: 'acceptable',
              reactionEn: 'Consistent daily input and output will get you to B2 fast!',
              gentleCoachNoteAr: 'خطة واضحة وسليمة بـ going to.',
              gentleCoachNoteEn: 'Clean future plan.',
            },
            {
              id: 'bd-l12-t3-c',
              textEn: 'I will going to stop studying now.',
              quality: 'suboptimal',
              reactionEn: 'Haha, don’t stop now — and remember: "I am going to keep practicing" (no "will going to")!',
              gentleCoachNoteAr: 'تجنب will going to، وواصل الممارسة اليومية لتثبيت مستواك.',
              gentleCoachNoteEn: 'Avoid "will going to" and keep daily practice rolling!',
            },
          ],
        },
      ],
    },
    pimsleurRecallPrompt: {
      id: 'pr-l12',
      scenarioEn: 'Deliver a 25-second graduation summary connecting Present Perfect achievements, a Past Simple detail, and a future goal.',
      startCheckpointEn: 'Say out loud: "I have made great progress. Yesterday I practiced speaking, and next month I am going to reach B2."',
      delayedRecallPromptEn:
        'Speak your graduation pitch from memory: 1) one Present Perfect achievement ("I have..."), 2) one finished past detail ("Last week I..."), and 3) your next goal ("I am going to...").',
      targetResponseEn:
        'I have made great progress and completed twelve English workbooks. Last week I practiced a full XAUUSD briefing, and next month I am going to push toward B2 fluency.',
      keyPhrasesToInclude: ['have made', 'Last week', 'going to'],
      coachReminderAr: 'تأكد من الجمع الصحيح: make progress لا take progress، وافصل الماضي المحدد عن المضارع التام.',
    },
    conversationStrategy: {
      primaryStrategyName: 'Answer -> Add -> Ask',
      titleEn: 'B1 Fluency Integration: Present Perfect + Specific Story + Return Question',
      titleAr: 'دمج الطلاقة الكامل: الإنجاز حتى الآن ← مثال محدد بالماضي ← سؤال ذكي',
      stepsEn: [
        'Answer with an open-timeline summary ("I have improved my accuracy by 25%...").',
        'Add one concrete Past Simple example ("Last week, I debugged...").',
        'Ask a forward-looking question to keep the dialogue engaging.',
      ],
      stepsAr: [
        'أجب بملخص إنجاز حتى الآن باستخدام المضارع التام.',
        'أضف مثالاً عملياً بوقت محدد في الماضي البسيط.',
        'اختم بسؤال استراتيجي يفتح النقاش التالي.',
      ],
      starterPhrases: [
        { en: 'Have you ever tracked drawdown across volatile news sessions?', ar: 'هل سبق لك تتبع التراجع أثناء جلسات الأخبار المتقلبة؟', whenToUseEn: 'Opening a peer trading discussion' },
        { en: 'Recently, I have focused on keeping risk under 1%.', ar: 'مؤخراً ركزتُ على إبقاء المخاطرة دون ١٪.', whenToUseEn: 'Sharing recent progress' },
      ],
      activeListeningReactions: ['That is impressive progress!', 'Makes complete sense!', 'Congrats on that milestone!'],
      stallingFillers: ['Honestly, looking back...', 'To be honest...', 'Actually, what helped most was...'],
    },
    roleplayMission: {
      domainTag: 'XAUUSD Analysis',
      titleEn: 'Mission 12: Executive B1 Briefing on XAUUSD Performance & Systems Progress',
      titleAr: 'مهمة ١٢: عرض موجز بمستوى B1 لتقدم التداول والأنظمة البرمجية',
      missionGoalEn: 'Summarize recent results using Present Perfect, give one timestamped Past Simple improvement, and state your next plan.',
      missionGoalAr: 'لخّص نتائجك الأخيرة بالمضارع التام، واذكر تحسيناً بتوقيت ماضٍ بالماضي البسيط، ثم خطتك القادمة.',
      openingLineEn: 'Welcome to our monthly review, Hossam! How have your XAUUSD systems and English fluency progressed?',
      successCriteriaEn: [
        'Use Present Perfect ("have made progress", "have reduced") for open achievements',
        'Switch cleanly to Past Simple on a finished timestamp ("Last week...")',
        'Include an accurate percentage expression without pluralizing "percent"',
      ],
      modelExchangeEn: [
        { speaker: 'Partner', lineEn: 'How have your XAUUSD systems and English progressed this month?' },
        { speaker: 'Hossam', lineEn: 'I have made real progress on both! Recently, I have reduced max drawdown to 3.8 percent and built a reliable FastAPI alert hook. Last week I tested a strict liquidity-sweep filter, and next month I am going to expand our validation dataset. Have you reviewed the updated metrics yet?' },
        { speaker: 'Partner', lineEn: 'Yes, I just opened them — clean numbers and super clear English!' },
      ],
    },
    youglishPhrases: [
      makeYouGlishPhrase('make progress', 'Verify how native speakers pair "make" with "progress".', 'تأكد سمعياً من ربط make مع progress.'),
      makeYouGlishPhrase('have you ever', 'Hear the fast rhythmic flow of "Have you ever..." questions.', 'اسمع الإيقاع السريع لأسئلة Have you ever.'),
      makeYouGlishPhrase('i have been', 'Notice contractions like "I’ve been" in natural speech.', 'لاحظ اختصار I’ve been في الحديث التلقائي.'),
    ],
  },
];

const LEGACY_WORKBOOK_LESSON_ID_MAP: Record<string, string> = {
  'lesson-1-sounds-intro': 'lesson-1-alphabet-greetings',
  'lesson-2-present-questions': 'lesson-5-present-questions',
  'lesson-3-prepositions-rescue': 'lesson-6-prepositions-rescue',
  'lesson-10-daily-errands': 'lesson-9-daily-errands',
  'lesson-15-future-continuous': 'lesson-10-future-plans',
  'lesson-18-opinions-connectors': 'lesson-11-opinions-connectors',
  'lesson-23-present-perfect-fluency': 'lesson-12-present-perfect-fluency',
};

export function getWorkbookByLessonId(lessonId: string): InteractiveWorkbook | undefined {
  const exact = INTERACTIVE_WORKBOOKS.find((w) => w.lessonId === lessonId);
  if (exact) return exact;
  const mapped = LEGACY_WORKBOOK_LESSON_ID_MAP[lessonId];
  return mapped
    ? INTERACTIVE_WORKBOOKS.find((w) => w.lessonId === mapped)
    : undefined;
}

export function getWorkbooksByCefrLevel(level: CefrLevel): InteractiveWorkbook[] {
  return INTERACTIVE_WORKBOOKS.filter((w) => w.cefrLevel === level);
}

