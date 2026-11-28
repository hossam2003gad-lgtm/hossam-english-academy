import { jsPDF } from 'jspdf';
import type { InteractiveWorkbook, SemanticRole } from '@/data/interactiveWorkbooks';
import { LEARNING_GOAL_METADATA } from '@/data/curriculum';
import { INTERACTIVE_LESSONS } from '@/data/lessons';
import type { AppState, FsrsCardKind, FsrsCardRecord } from '@/types/coach';
import {
  getCurrentStreakDays,
  getDueFsrsCards,
  getLearnerProgressReport,
  getScheduleMetrics,
} from '@/utils/scheduler';

export type AnkiExportableCard = Pick<
  FsrsCardRecord,
  'id' | 'frontEn' | 'backAr' | 'lessonId' | 'kind'
> & {
  ipa?: string;
  exampleEn?: string;
  arabicContrastTip?: string;
  tags?: string[];
};

const IPA_ASCII_MAP: Record<string, string> = {
  'ˈ': "'",
  'ˌ': ',',
  'ː': ':',
  'ɪ': 'i',
  'i': 'i',
  'ʊ': 'u',
  'u': 'u',
  'ə': 'e',
  'ɜ': 'er',
  'æ': 'ae',
  'ɑ': 'a',
  'ɒ': 'o',
  'ɔ': 'aw',
  'ʌ': 'u',
  'ɛ': 'e',
  'θ': 'th',
  'ð': 'dh',
  'ʃ': 'sh',
  'ʒ': 'zh',
  'ŋ': 'ng',
  'ɡ': 'g',
  'ɹ': 'r',
  'ɾ': 'r',
  'ʔ': "'",
};

/**
 * Normalizes punctuation and IPA symbols into clean ASCII-safe Latin text so
 * jsPDF's built-in Helvetica font never emits garbled Latin-1 glyphs in Node or browser.
 */
export function sanitizePdfAsciiText(input: string): string {
  if (!input) return '';
  let out = input
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[—–]/g, '-')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/…/g, '...')
    .replace(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]+/g, '')
    .replace(/[\u200E\u200F\u202A-\u202E]/g, '');

  let normalized = '';
  for (const ch of out) {
    if (ch in IPA_ASCII_MAP) {
      normalized += IPA_ASCII_MAP[ch];
    } else if (ch.charCodeAt(0) >= 32 && ch.charCodeAt(0) <= 126) {
      normalized += ch;
    } else if (ch === '\n' || ch === '\t') {
      normalized += ' ';
    }
  }
  out = normalized.replace(/\s+/g, ' ').trim();
  return out;
}

/**
 * In real browser environments with HTML5 2D canvas support, renders crisp RTL Arabic
 * headers as PNG images so jsPDF embeds Arabic smoothly without font corruption.
 * Returns null cleanly in headless Node/Vitest or environments without canvas 2D.
 */
export function renderArabicBannerDataUrl(
  lines: string[],
  widthPx = 960,
): { dataUrl: string; widthPt: number; heightPt: number } | null {
  if (typeof document === 'undefined') return null;
  const cleanLines = lines.map((l) => l.trim()).filter(Boolean);
  if (cleanLines.length === 0) return null;

  try {
    const canvas = document.createElement('canvas');
    const lineHeight = 36;
    const padding = 18;
    canvas.width = widthPx;
    canvas.height = padding * 2 + cleanLines.length * lineHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

    ctx.fillStyle = '#0f172a';
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';

    cleanLines.forEach((line, idx) => {
      ctx.font =
        idx === 0
          ? 'bold 21px Cairo, Tahoma, Arial, sans-serif'
          : '17px Cairo, Tahoma, Arial, sans-serif';
      ctx.fillText(line, widthPx - padding, padding + idx * lineHeight, widthPx - padding * 2);
    });

    const dataUrl = canvas.toDataURL('image/png');
    if (!dataUrl.startsWith('data:image/png')) return null;

    const widthPt = 515;
    const heightPt = Math.round((canvas.height / canvas.width) * widthPt);
    return { dataUrl, widthPt, heightPt };
  } catch {
    return null;
  }
}

const ROLE_BADGE_MAP: Record<SemanticRole, string> = {
  subject: 'SUBJ',
  verb: 'VERB',
  connector: 'CONN',
  object: 'OBJ',
  filler: 'FILL',
};

class WorkbookPdfWriter {
  public readonly doc: jsPDF;
  private readonly margin = 40;
  private readonly pageWidth: number;
  private readonly pageHeight: number;
  private readonly maxWidth: number;
  private y = 44;

  constructor() {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
      compress: false,
    });
    this.pageWidth = this.doc.internal.pageSize.getWidth();
    this.pageHeight = this.doc.internal.pageSize.getHeight();
    this.maxWidth = this.pageWidth - this.margin * 2;
  }

  private ensureSpace(neededPt: number): void {
    if (this.y + neededPt > this.pageHeight - this.margin) {
      this.doc.addPage();
      this.y = this.margin + 6;
    }
  }

  public addCustomTitleHeader(titleEn: string, metaLineEn: string): void {
    this.doc.setFillColor(15, 118, 110);
    this.doc.setFont('helvetica', 'bold');
    const title = sanitizePdfAsciiText(titleEn);
    let titleFontSize = 14;
    this.doc.setFontSize(titleFontSize);
    let titleLines = this.doc.splitTextToSize(title, this.maxWidth - 24) as string[];
    if (titleLines.length > 1) {
      titleFontSize = 11.5;
      this.doc.setFontSize(titleFontSize);
      titleLines = this.doc.splitTextToSize(title, this.maxWidth - 24) as string[];
    }
    const headerHeight = titleLines.length > 1 ? 68 : 56;
    this.doc.rect(this.margin, this.y, this.maxWidth, headerHeight, 'F');

    this.doc.setTextColor(255, 255, 255);
    titleLines.slice(0, 2).forEach((line, idx) => {
      this.doc.text(line, this.margin + 12, this.y + 20 + idx * 14);
    });

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(9.5);
    this.doc.text(sanitizePdfAsciiText(metaLineEn), this.margin + 12, this.y + headerHeight - 14);

    this.y += headerHeight + 14;
    this.doc.setTextColor(15, 23, 42);
  }

  public addTitleHeader(workbook: InteractiveWorkbook): void {
    this.addCustomTitleHeader(
      workbook.titleEn,
      `Lesson ${workbook.orderIndex} | CEFR ${workbook.cefrLevel} | Est. ${workbook.estimatedMinutes} min | Hossam English Academy`,
    );
  }

  public addArabicCanvasCard(lines: string[]): void {
    const rendered = renderArabicBannerDataUrl(lines);
    if (!rendered) return;
    this.ensureSpace(rendered.heightPt + 10);
    this.doc.addImage(
      rendered.dataUrl,
      'PNG',
      this.margin,
      this.y,
      rendered.widthPt,
      rendered.heightPt,
    );
    this.y += rendered.heightPt + 10;
  }

  public addSectionHeading(headingEn: string): void {
    this.ensureSpace(34);
    this.y += 6;
    this.doc.setFillColor(241, 245, 249);
    this.doc.rect(this.margin, this.y, this.maxWidth, 22, 'F');
    this.doc.setDrawColor(148, 163, 184);
    this.doc.line(this.margin, this.y + 22, this.margin + this.maxWidth, this.y + 22);

    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(11);
    this.doc.setTextColor(15, 118, 110);
    this.doc.text(sanitizePdfAsciiText(headingEn), this.margin + 8, this.y + 15);
    this.y += 32;
    this.doc.setTextColor(15, 23, 42);
  }

  public addParagraph(
    text: string,
    options?: { boldPrefix?: string; fontSize?: number; indent?: number },
  ): void {
    const fontSize = options?.fontSize ?? 9.8;
    const indent = options?.indent ?? 0;
    const clean = sanitizePdfAsciiText(
      options?.boldPrefix ? `${options.boldPrefix} ${text}` : text,
    );
    if (!clean) return;

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(fontSize);
    const wrapped = this.doc.splitTextToSize(clean, this.maxWidth - indent) as string[];
    const lineH = fontSize + 4;
    this.ensureSpace(wrapped.length * lineH + 4);

    for (const line of wrapped) {
      this.doc.text(line, this.margin + indent, this.y);
      this.y += lineH;
    }
    this.y += 3;
  }

  public addVocabTable(workbook: InteractiveWorkbook): void {
    this.addSectionHeading('4. Clickable Word Bank & Pronunciation Contrasts');
    const colWord = this.margin + 4;
    const colIpa = this.margin + 125;
    const colPos = this.margin + 215;
    const colExample = this.margin + 278;

    this.ensureSpace(24);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(9);
    this.doc.text('Word / Phrase', colWord, this.y);
    this.doc.text('IPA', colIpa, this.y);
    this.doc.text('Type', colPos, this.y);
    this.doc.text('Example & Phonetic Note', colExample, this.y);
    this.y += 6;
    this.doc.setDrawColor(203, 213, 225);
    this.doc.line(this.margin, this.y, this.margin + this.maxWidth, this.y);
    this.y += 12;

    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(8.8);

    for (const item of workbook.clickableWordBank) {
      const note = item.arabicContrastTip
        ? `${item.exampleEn} [${item.arabicContrastTip.pairLabel}: ${item.arabicContrastTip.tipEn}]`
        : item.exampleEn;
      const wrappedNote = this.doc.splitTextToSize(
        sanitizePdfAsciiText(note),
        this.margin + this.maxWidth - colExample,
      ) as string[];
      const rowHeight = Math.max(1, wrappedNote.length) * 12 + 6;
      this.ensureSpace(rowHeight);

      this.doc.setFont('helvetica', 'bold');
      this.doc.text(sanitizePdfAsciiText(item.word).slice(0, 24), colWord, this.y);
      this.doc.setFont('helvetica', 'normal');
      this.doc.text(sanitizePdfAsciiText(item.ipa).slice(0, 18), colIpa, this.y);
      this.doc.text(sanitizePdfAsciiText(item.partOfSpeech), colPos, this.y);

      let noteY = this.y;
      for (const nLine of wrappedNote) {
        this.doc.text(nLine, colExample, noteY);
        noteY += 12;
      }
      this.y += rowHeight;
    }
  }
}

/**
 * Generates a real, downloadable PDF Blob (`%PDF-`) containing the complete interactive
 * study sheet for any of the 12 lessons (title, grammar patterns, semantic chunks,
 * dialogue script, vocabulary table, conversation strategies, roleplay mission, and exercises).
 */
export function generateWorkbookPdfBlob(workbook: InteractiveWorkbook): Blob {
  const writer = new WorkbookPdfWriter();

  // Header + Optional Browser RTL Arabic Title Card
  writer.addTitleHeader(workbook);
  writer.addArabicCanvasCard([workbook.titleAr, workbook.coreGoalAr]);
  writer.addParagraph(workbook.coreGoalEn, { boldPrefix: 'Core Goal:' });

  // 1. Grammar Patterns & Active Discovery
  writer.addSectionHeading('1. Grammar Patterns & Brilliant Discovery');
  writer.addParagraph(workbook.grammarSummary.ruleTitleEn, { boldPrefix: 'Rule:' });
  writer.addParagraph(workbook.grammarSummary.formulaPattern, { boldPrefix: 'Pattern:' });
  writer.addParagraph(workbook.grammarSummary.explanationEn);
  for (const ex of workbook.grammarSummary.examples) {
    writer.addParagraph(`- ${ex.en} (Focus: ${ex.highlightEn})`, { indent: 8 });
  }
  writer.addParagraph(
    `Avoid: "${workbook.grammarSummary.commonMistake.wrongEn}" -> Use: "${workbook.grammarSummary.commonMistake.correctEn}" (${workbook.grammarSummary.commonMistake.whyEn})`,
    { boldPrefix: 'Common Trap:' },
  );
  writer.addParagraph(
    `${workbook.brilliantDiscovery.conceptTitleEn}: ${workbook.brilliantDiscovery.promptEn}`,
    { boldPrefix: 'Discovery Drill:' },
  );
  for (const rule of workbook.brilliantDiscovery.previewRules.slice(0, 4)) {
    writer.addParagraph(
      `[${rule.combinationKey}] ${rule.outputEn} -- ${rule.explanationEn}`,
      { indent: 8, fontSize: 9 },
    );
  }

  // 2. Color-Coded Semantic Chunks (Mango / Babbel style)
  writer.addSectionHeading('2. Semantic Chunks (Color-Coded Grammar Roles)');
  for (const chunk of workbook.semanticChunks) {
    const tagged = chunk.tokens
      .map((t) => `[${ROLE_BADGE_MAP[t.role]}: ${t.textEn}]`)
      .join(' ');
    writer.addParagraph(`${chunk.titleEn}: ${tagged}`, { indent: 4 });
  }

  // 3. Real-Life Dialogue Script
  writer.addSectionHeading(`3. Dialogue Script: ${workbook.dialogueScript.sceneTitleEn}`);
  for (const line of workbook.dialogueScript.lines) {
    const note = line.focusNoteEn ? ` (${line.focusNoteEn})` : '';
    writer.addParagraph(`${line.speaker}: "${line.textEn}"${note}`, { indent: 6 });
  }

  // 4. Vocabulary Table
  writer.addVocabTable(workbook);

  // 5. Conversation Strategy & Roleplay Mission
  writer.addSectionHeading('5. Conversation Strategy, Mission & YouGlish Targets');
  writer.addParagraph(
    `${workbook.conversationStrategy.titleEn} [${workbook.conversationStrategy.primaryStrategyName}]`,
    { boldPrefix: 'Strategy:' },
  );
  workbook.conversationStrategy.stepsEn.forEach((step, idx) => {
    writer.addParagraph(`${idx + 1}. ${step}`, { indent: 8 });
  });
  writer.addParagraph(
    workbook.conversationStrategy.activeListeningReactions.join(' | '),
    { boldPrefix: 'Active Listening Reactions:', indent: 4 },
  );
  writer.addParagraph(
    workbook.conversationStrategy.stallingFillers.join(' | '),
    { boldPrefix: 'Natural Stalling Fillers:', indent: 4 },
  );
  writer.addParagraph(
    `[${workbook.roleplayMission.domainTag}] ${workbook.roleplayMission.titleEn} -- ${workbook.roleplayMission.missionGoalEn}`,
    { boldPrefix: 'Roleplay Mission:' },
  );
  writer.addParagraph(
    `Opening Prompt: "${workbook.roleplayMission.openingLineEn}"`,
    { indent: 8 },
  );
  writer.addParagraph(
    workbook.youglishPhrases.map((p) => `"${p.phrase}" (${p.url})`).join(' | '),
    { boldPrefix: 'YouGlish Practice:' },
  );

  // 6. Interactive Workbook Exercises
  writer.addSectionHeading('6. Practice Exercises & Pimsleur Delayed Recall');
  writer.addParagraph('Audio Cloze Drills:', { boldPrefix: 'A.' });
  workbook.audioClozeItems.forEach((item, idx) => {
    const opts = [item.missingWord, ...item.distractors].join(', ');
    writer.addParagraph(
      `${idx + 1}. ${item.maskedSentenceEn}  [Options: ${opts}]  (Answer: ${item.missingWord})`,
      { indent: 10 },
    );
  });

  writer.addParagraph('Sentence Word-Order Builder:', { boldPrefix: 'B.' });
  workbook.sentenceBuilderItems.forEach((item, idx) => {
    writer.addParagraph(
      `${idx + 1}. Arrange: [${item.shuffledTokens.join(' / ')}] -> "${item.targetSentenceEn}"`,
      { indent: 10 },
    );
  });

  writer.addParagraph(
    `Branching Dialogue (${workbook.branchingDialogue.partnerName} - ${workbook.branchingDialogue.partnerRoleEn}):`,
    { boldPrefix: 'C.' },
  );
  workbook.branchingDialogue.turns.forEach((turn, idx) => {
    const best = turn.choices.find((c) => c.quality === 'optimal') ?? turn.choices[0];
    writer.addParagraph(
      `Turn ${idx + 1} Partner: "${turn.partnerPromptEn}" | Ideal Reply: "${best?.textEn ?? ''}"`,
      { indent: 10 },
    );
  });

  writer.addParagraph(
    `Start Check: ${workbook.pimsleurRecallPrompt.startCheckpointEn} | Delayed Recall: ${workbook.pimsleurRecallPrompt.delayedRecallPromptEn} | Target: "${workbook.pimsleurRecallPrompt.targetResponseEn}"`,
    { boldPrefix: 'D. Pimsleur Recall:' },
  );

  const arrayBuffer = writer.doc.output('arraybuffer');
  return new Blob([arrayBuffer], { type: 'application/pdf' });
}

/**
 * Browser convenience helper to trigger downloading a workbook PDF file.
 */
export function downloadWorkbookPdf(workbook: InteractiveWorkbook): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = generateWorkbookPdfBlob(workbook);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${workbook.lessonId}-workbook.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Generates a complete, clean bilingual PDF guide (`%PDF-`) explaining how to use
 * Hossam English Academy v2: the 3 tabs, 4-stage lesson flow, typing dojo, FSRS,
 * Live Voice Call controls, and the upgraded curated free learning websites.
 */
export function generateSiteGuidePdfBlob(options?: { userName?: string }): Blob {
  const writer = new WorkbookPdfWriter();
  const learnerName = sanitizePdfAsciiText(options?.userName || 'Hossam') || 'Hossam';

  writer.addCustomTitleHeader(
    'Hossam English Academy v2 - Complete Site User Guide',
    `Prepared for ${learnerName} | Step-by-Step Platform Manual & Free Resources`,
  );

  writer.addArabicCanvasCard([
    `دليل استخدام أكاديمية حسام لتعلم الإنجليزية (النسخة المبسطة)`,
    `١. حصتي الآن: ٤ خطوات متسلسلة لكل درس (فيديو -> كراسة تفاعلية -> مكالمة صوتية -> اختبار).`,
    `٢. الكيبورد السريع: تدريب ١٠ أصابع مع نموذج اليدين المتحرك لربط كل حرف بإصبعه الصحيح.`,
    `٣. تقدمي والامتحانات: السجل الكامل، التكرار المتباعد FSRS، الاختبارات التراكمية، والكتب المجانية.`,
  ]);

  writer.addSectionHeading('1. Three Clean Tabs - Everything You Need Without Clutter');
  writer.addParagraph(
    'Focuses directly on your active lesson through 4 locked-order steps: Watch Video + Reading Check, Study Interactive Workbook + PDF, Practice Speaking via Live Voice Call, and Pass the 100% English Quiz (>= 75%).',
    { boldPrefix: 'Tab 1 - My Lesson Now:' },
  );
  writer.addParagraph(
    'Interactive QWERTY typing trainer with animated 10-finger color-coded guide directly below the keyboard, home-row anchors (F and J), live WPM speed, Accuracy percentage, and 12 progressive lessons.',
    { boldPrefix: 'Tab 2 - Touch Typing Dojo:' },
  );
  writer.addParagraph(
    'Shows real time tracked per skill, unit quizzes, 4 Periodic Checkpoints (after Lessons 3, 6, 9, 12), 3 Capstone Level Exams (A0, A1, A2/B1), FSRS card reviews + Anki CSV export, 12 Lesson PDF Workbooks, and the curated Free Resources Library.',
    { boldPrefix: 'Tab 3 - Progress & Exams:' },
  );

  writer.addSectionHeading('2. How Every Lesson Works (The 4 Sequential Stages)');
  writer.addArabicCanvasCard([
    'نظام الخطوات الأربع inside "حصتي الآن":',
    'الخطوة ١: شاهد الفيديو الموصى به ثم أجب عن أسئلة الفهم القصيرة.',
    'الخطوة ٢: افهم القاعدة بألوان التراكيب واحفظ الكلمات في نظام المراجعة الذكي FSRS.',
    'الخطوة ٣: تدرّب بصوتك في المكالمة الصوتية الحية أو عبر القراءة والكتابة.',
    'الخطوة ٤: اجتز اختبار الدرس بالإنجليزية (>= ٧٥٪) ليُفتح لك الدرس التالي تلقائياً.',
  ]);
  writer.addParagraph(
    'Watch curated lessons from ZAmericanEnglish, Rachel\'s English, BBC Learning English, or VOA, then pass the quick post-video comprehension check.',
    { boldPrefix: 'Step 1 (Video & Reading):' },
  );
  writer.addParagraph(
    'Explore active discovery rules, Mango-style color-coded chunks ([SUBJ] + [VERB] + [OBJ]), clickable word bank with Arabic phonetic contrast alerts (/p/ vs /b/, /v/ vs /f/), YouGlish real-video links, and 4 interactive drills.',
    { boldPrefix: 'Step 2 (Workbook & FSRS):' },
  );
  writer.addParagraph(
    'Open a hands-free Live Voice Call powered by LiveKit WebRTC / Hybrid VAD + EOU turn detection. Speak naturally using the Answer -> Add -> Ask structure; AI never resends old turns twice. You can mute, type silently, or tap Barge-In anytime.',
    { boldPrefix: 'Step 3 (Live Voice Coach):' },
  );
  writer.addParagraph(
    'Questions and hints appear in clear English to stop translation dependency, while explanations after submission appear in Arabic for full clarity.',
    { boldPrefix: 'Step 4 (English-Only Mastery Quiz):' },
  );

  writer.addSectionHeading('3. Assessment Pyramid, FSRS Memory & Touch Typing');
  writer.addParagraph(
    'All saved words enter your FSRS spaced-repetition deck (Again / Hard / Good / Easy ratings). Export any time as UTF-8 CSV for Anki Desktop or AnkiDroid.',
    { boldPrefix: 'FSRS + Anki Export:' },
  );
  writer.addParagraph(
    'Every 3 lessons unlocks a Cumulative Checkpoint quiz (Lessons 3, 6, 9, 12). Finishing each CEFR tier unlocks the full 4-section Capstone Exam (Listening, Reading, Oral Rubric, Written).',
    { boldPrefix: 'Checkpoints & Capstone Exams:' },
  );
  writer.addParagraph(
    'Place your left index on F and right index on J (with raised tactile bars). Watch the glowing finger cue in the 10-finger SVG hands underneath the keyboard before pressing each key.',
    { boldPrefix: '10-Finger Typing Method:' },
  );

  writer.addSectionHeading('4. Upgraded Free English Learning Websites & Recommended Routine');
  writer.addArabicCanvasCard([
    'أفضل المصادر العالمية المجانية المضافة حديثاً للمنصة:',
    'Cambridge Write & Improve (تصحيح كتابة مجاني بالذكاء الاصطناعي) · Breaking News English (٧ مستويات مع PDF)',
    'BBC 6 Minute English · Randall ESL Lab · TED-Ed · Forvo · Speechling · Oxford Dictionary · ReadTheory',
  ]);

  const curatedSites = [
    ['Cambridge Write & Improve', 'https://writeandimprove.com/', 'Instant AI grammar & CEFR feedback on short paragraphs/work emails.'],
    ['Breaking News English', 'https://breakingnewsenglish.com/', '7 difficulty levels with free printable PDFs and multi-speed UK/US audio.'],
    ['BBC 6 Minute English', 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english', 'Real-world audio discussions with transcripts, vocab lists & PDFs.'],
    ["Randall's ESL Lab", 'https://www.esl-lab.com/', 'Graded everyday & work listening quizzes (Easy to Difficult).'],
    ['TED-Ed Lessons', 'https://ed.ted.com/lessons', 'Animated talks with subtitles, Think quizzes, and Dig Deeper reading.'],
    ['Forvo & YouGlish', 'https://forvo.com/languages/en/ | https://youglish.com/english', 'Verify native pronunciation across US/UK voices in real context.'],
    ['Speechling & ReadTheory', 'https://speechling.com/ | https://readtheory.org/', 'Shadowing speaking feedback and adaptive reading comprehension.'],
    ["Oxford Learner's Dictionary", 'https://www.oxfordlearnersdictionaries.com/', 'Standard IPA phonetic transcriptions, audio, and Oxford 3000 core words.'],
  ];

  for (const [name, url, note] of curatedSites) {
    writer.addParagraph(`${note} (${url})`, { boldPrefix: `${name}:`, indent: 4, fontSize: 9.2 });
  }

  writer.addParagraph(
    '10 min active lesson video + workbook -> 10 min FSRS card review + 1 live voice round -> 5 min 10-finger typing practice -> 10 min reading/writing on Breaking News English or Cambridge Write & Improve.',
    { boldPrefix: 'Recommended Daily 35-Min Habit:' },
  );

  const arrayBuffer = writer.doc.output('arraybuffer');
  return new Blob([arrayBuffer], { type: 'application/pdf' });
}

/**
 * Browser helper that triggers downloading the comprehensive site user guide PDF.
 */
export function downloadSiteGuidePdf(options?: { userName?: string }): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = generateSiteGuidePdfBlob(options);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'hossam-english-academy-guide.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, ' ').trim();
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function formatAnkiFront(card: AnkiExportableCard): string {
  const parts = [card.frontEn.trim()];
  if (card.ipa?.trim()) {
    parts.push(`[${card.ipa.trim()}]`);
  }
  if (card.exampleEn?.trim()) {
    parts.push(`Example: ${card.exampleEn.trim()}`);
  }
  return parts.join(' | ');
}

function formatAnkiBack(card: AnkiExportableCard): string {
  const parts = [card.backAr.trim()];
  if (card.arabicContrastTip?.trim()) {
    parts.push(`Tip: ${card.arabicContrastTip.trim()}`);
  }
  return parts.join(' | ');
}

function buildAnkiTags(card: AnkiExportableCard): string {
  const kindTag: FsrsCardKind = card.kind;
  const baseTags = ['hossam-academy', card.lessonId || 'general', kindTag];
  const extraTags = Array.isArray(card.tags) ? card.tags : [];
  return Array.from(new Set([...baseTags, ...extraTags]))
    .map((t) => t.replace(/\s+/g, '-'))
    .join(' ');
}

/**
 * Exports saved FSRS vocabulary/error/chunk flashcards as a UTF-8 BOM CSV string
 * ready for direct Anki Desktop / AnkiMobile import without Arabic encoding corruption.
 */
export function exportFsrsCardsToAnkiCsv(
  cards: ReadonlyArray<AnkiExportableCard>,
): string {
  const UTF8_BOM = '\uFEFF';
  const header = 'Front,Back,Lesson,Kind,Tags';
  const rows = cards.map((card) =>
    [
      escapeCsvCell(formatAnkiFront(card)),
      escapeCsvCell(formatAnkiBack(card)),
      escapeCsvCell(card.lessonId || 'general'),
      escapeCsvCell(card.kind),
      escapeCsvCell(buildAnkiTags(card)),
    ].join(','),
  );
  return `${UTF8_BOM}${[header, ...rows].join('\n')}\n`;
}

/**
 * Browser convenience helper to download the FSRS Anki CSV deck.
 */
export function downloadAnkiCsv(
  cards: ReadonlyArray<AnkiExportableCard>,
  filename = 'hossam-english-fsrs-anki.csv',
): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const csv = exportFsrsCardsToAnkiCsv(cards);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function mapArabicLabelToAscii(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  const knownTabs: Record<string, string> = {
    'حصتي الآن': 'My Lesson Now',
    'الكيبورد السريع': 'Touch Typing Lab',
    'تقدمي والامتحانات': 'Progress & Exams',
    'الاستوديو': 'Video Studio',
    'المعلم الذكي': 'AI Tutor',
    'إنجليزية العمل': 'Work English Hub',
    'مختبر النطق': 'Pronunciation Lab',
    'خريطة المنهج': 'Lessons Map',
    'الجدول الزمني': 'Smart Timeline',
  };
  if (knownTabs[trimmed]) return knownTabs[trimmed];
  const ascii = sanitizePdfAsciiText(trimmed);
  return ascii || fallback;
}

function isStudentPresenceLive(state: AppState): boolean {
  const presence = state.studentPresence;
  if (!presence?.isOnline || !presence.lastSeenAt) return false;
  const parsedMs = Date.parse(presence.lastSeenAt);
  if (!Number.isFinite(parsedMs)) return false;
  return Date.now() - parsedMs < 95_000;
}

const TEACHER_RESOURCE_KIND_AR: Record<string, string> = {
  youtube: 'فيديو يوتيوب',
  pdf_file: 'ملف مرفق',
  article_link: 'رابط ومقال',
  audio_note: 'ملاحظة صوتية',
};

/**
 * Formats a concise, WhatsApp-ready Arabic supervision summary report for the teacher.
 * Strictly contains zero colored Unicode emojis.
 */
export function buildTeacherSummaryTextAr(state: AppState): string {
  const report = getLearnerProgressReport(state);
  const metrics = getScheduleMetrics(state);
  const streakDays = getCurrentStreakDays(state);
  const studentName = state.settings.userName || 'حسام';
  const goalLabel =
    LEARNING_GOAL_METADATA[state.settings.learningGoal]?.labelAr ??
    state.settings.learningGoal;
  const activeMinutes = Math.round(
    (state.studyTelemetry?.totalActiveSeconds ?? 0) / 60,
  );
  const watchLogs = Object.values(
    state.studyTelemetry?.videoWatchLogs ?? {},
  ).sort((a, b) => b.lastWatchedAt.localeCompare(a.lastWatchedAt));
  const completedVideosCount = new Set([
    ...(state.studyTelemetry?.completedVideoIds ?? []),
    ...watchLogs.filter((l) => l.watchPct >= 80).map((l) => l.resourceId),
  ]).size;
  const completedChallenges =
    state.studyTelemetry?.completedChallengeIds ?? [];
  const typingEntries = Object.values(state.typingProgress ?? {});
  const bestWpm = typingEntries.reduce(
    (max, item) => Math.max(max, item.bestWpm),
    0,
  );
  const dueFsrsCount = getDueFsrsCards(state.fsrsCards ?? []).length;
  const totalFsrsCount = state.fsrsCards?.length ?? 0;
  const passedCheckpoints = Object.values(
    state.checkpointProgress ?? {},
  ).filter((c) => c.passed).length;
  const passedCapstones = Object.values(state.capstoneExams ?? {}).filter(
    (c) => c.passed,
  ).length;
  const recurringErrors = [...(state.learnerMemory?.recurringErrors ?? [])]
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  const activeDirectives = (state.teacherDirectives ?? []).slice(0, 3);
  const teacherResources = (state.teacherResources ?? []).slice(0, 6);
  const recentChatMessages = (state.teacherChatMessages ?? []).slice(-5);
  const recentEvents = (state.studyTelemetry?.recentEvents ?? []).slice(0, 5);
  const presence = state.studentPresence;
  const isLiveNow = isStudentPresenceLive(state);
  const lessonTitleById = new Map(
    INTERACTIVE_LESSONS.map((l) => [l.id, l.titleAr]),
  );

  const lines: string[] = [
    `تقرير متابعة المعلم — أكاديمية حسام لتعلم الإنجليزية`,
    `الطالب: ${studentName} | المستوى الفعلي: ${report.currentCefrLabelAr} | حزمة الخطة: ${state.settings.currentLevel}`,
    `المسار: ${goalLabel} | تاريخ التقرير: ${state.settings.currentDate}`,
  ];

  if (state.teacherMonitor?.roomCode) {
    lines.push(`كود غرفة المتابعة: ${state.teacherMonitor.roomCode}`);
  }

  if (isLiveNow && presence) {
    lines.push(
      `الحالة المباشرة: نشط الآن في الموقع · يتصفح: ${presence.currentTabAr || 'الصفحة الرئيسية'}${presence.currentLessonTitleAr ? ` · الدرس: ${presence.currentLessonTitleAr}` : ''}`,
    );
  } else if (presence?.lastSeenAt) {
    lines.push(
      `الحالة المباشرة: غير متصل حالياً · آخر ظهور: ${presence.lastSeenAt.slice(0, 16).replace('T', ' ')}${presence.currentTabAr ? ` · آخر قسم: ${presence.currentTabAr}` : ''}`,
    );
  } else {
    lines.push(`الحالة المباشرة: غير متصل حالياً`);
  }

  lines.push(
    '',
    `[ملخص الإنجاز]`,
    `- الدروس المتقنة: ${report.completedStepsCount}/${report.totalStepsCount} (نسبة النجاح: ${report.overallSuccessRatePct}%)`,
    `- مهام الجدول المنجزة: ${metrics.completedTasks}/${metrics.totalTasks} (${metrics.completionPct}%)`,
    `- ساعات/دقائق التعلم الفعلية: ${activeMinutes} دقيقة | سلسلة الالتزام: ${streakDays} يوم | النقاط: ${metrics.xpPoints} XP`,
    '',
    `[الفيديوهات والاختبارات والمهارات]`,
    `- الفيديوهات المكتملة (>=80%): ${completedVideosCount} | سجل المشاهدة النشط: ${watchLogs.length} فيديو`,
    `- الاختبارات: ${metrics.completedQuizzesCount}/${metrics.totalQuizzesCount} (المتوسط: ${report.averageQuizScorePct}%)`,
    `- نقاط التفتيش المنجزة: ${passedCheckpoints} | امتحانات المستوى (Capstone): ${passedCapstones}`,
    `- التحديات اليومية: ${completedChallenges.length} | متوسط النطق: ${report.averagePronunciationScorePct}% | أفضل سرعة كيبورد: ${bestWpm} WPM`,
    `- بطاقات FSRS المحفوظة: ${totalFsrsCount} (${dueFsrsCount} مستحقة للمراجعة)`,
  );

  if (watchLogs.length > 0) {
    lines.push('', `[أحدث الفيديوهات المشاهَدة]`);
    for (const log of watchLogs.slice(0, 4)) {
      const mins = Math.max(1, Math.round(log.watchedSeconds / 60));
      lines.push(
        `- ${log.titleAr}: ${log.watchPct}% (${mins} د | سرعة ${log.playbackRate ?? 1}x)`,
      );
    }
  }

  if (recurringErrors.length > 0) {
    lines.push('', `[أبرز الأخطاء المتكررة للمعالجة]`);
    for (const err of recurringErrors) {
      lines.push(
        `- ${err.tag} (${err.count}x): الصواب "${err.correctionEn || err.exampleEn}"`,
      );
    }
  }

  if (activeDirectives.length > 0) {
    lines.push('', `[أحدث توجيهات المعلم]`);
    for (const dir of activeDirectives) {
      const statusLabel =
        dir.status === 'completed'
          ? 'مكتمل'
          : dir.status === 'acknowledged'
            ? 'تم الاطلاع'
            : 'نشط';
      lines.push(`- [${statusLabel}] ${dir.teacherName}: ${dir.messageAr}`);
    }
  }

  if (teacherResources.length > 0) {
    lines.push('', `[مصادر وملفات المعلم الموزعة بالـ AI]`);
    for (const res of teacherResources) {
      const kindAr = TEACHER_RESOURCE_KIND_AR[res.kind] ?? res.kind;
      const targetLesson =
        lessonTitleById.get(res.aiTargetLessonId) ?? res.aiTargetLessonId;
      lines.push(
        `- ${res.titleAr} (${kindAr}) -> اليوم ${res.aiPlacedDayNumber} · ${targetLesson} (${res.aiTargetCefr}) | ${res.aiPlacementReasonAr}`,
      );
    }
  }

  if (recentChatMessages.length > 0) {
    lines.push('', `[أحدث رسائل شات المعلم والطالب]`);
    for (const msg of recentChatMessages) {
      const senderRoleAr = msg.senderRole === 'teacher' ? 'المعلم' : 'الطالب';
      const attachText = msg.attachmentTitle
        ? ` [مرفق: ${msg.attachmentTitle}]`
        : '';
      lines.push(`- [${senderRoleAr}: ${msg.senderName}] ${msg.text}${attachText}`);
    }
  }

  if (recentEvents.length > 0) {
    lines.push('', `[آخر الأنشطة المسجلة]`);
    for (const ev of recentEvents) {
      lines.push(
        `- ${ev.titleAr}${ev.detailAr ? ` (${ev.detailAr})` : ''}`,
      );
    }
  }

  return lines.join('\n');
}

/**
 * Generates a print-ready Teacher Supervision Progress PDF Blob (`%PDF-`).
 * Strictly zero colored Unicode emojis; embeds crisp RTL Arabic summary card in browsers
 * alongside clean ASCII English analytics tables compatible with jsPDF Helvetica.
 */
export function generateTeacherProgressPdfBlob(state: AppState): Blob {
  const writer = new WorkbookPdfWriter();
  const report = getLearnerProgressReport(state);
  const metrics = getScheduleMetrics(state);
  const streakDays = getCurrentStreakDays(state);
  const activeMinutes = Math.round(
    (state.studyTelemetry?.totalActiveSeconds ?? 0) / 60,
  );
  const watchLogs = Object.values(
    state.studyTelemetry?.videoWatchLogs ?? {},
  ).sort((a, b) => b.lastWatchedAt.localeCompare(a.lastWatchedAt));
  const postVideoChecks = Object.values(
    state.studyTelemetry?.postVideoChecks ?? {},
  );
  const quizEntries = Object.values(state.quizProgress ?? {});
  const typingEntries = Object.values(state.typingProgress ?? {});
  const bestWpm = typingEntries.reduce(
    (max, item) => Math.max(max, item.bestWpm),
    0,
  );
  const dueFsrsCount = getDueFsrsCards(state.fsrsCards ?? []).length;
  const totalFsrsCount = state.fsrsCards?.length ?? 0;
  const presence = state.studentPresence;
  const isLiveNow = isStudentPresenceLive(state);
  const teacherResources = state.teacherResources ?? [];
  const teacherChatMessages = state.teacherChatMessages ?? [];
  const lessonTitleEnMap = new Map(
    INTERACTIVE_LESSONS.map((l) => [l.id, l.titleEn]),
  );

  const studentLabelAscii =
    sanitizePdfAsciiText(state.settings.userName || 'Hossam') || 'Hossam';
  const roomAscii = state.teacherMonitor?.roomCode || 'LOCAL-MODE';

  writer.addCustomTitleHeader(
    'Teacher Supervision Progress Report - Hossam English Academy',
    `Student: ${studentLabelAscii} | Room: ${roomAscii} | Track: ${state.settings.currentLevel} | Date: ${state.settings.currentDate}`,
  );

  writer.addArabicCanvasCard([
    `تقرير إشراف المعلم — الطالب: ${state.settings.userName || 'حسام'} (${roomAscii})`,
    `المستوى: ${report.currentCefrLabelAr} · الدروس المتقنة: ${report.completedStepsCount}/${report.totalStepsCount} · الدقائق الفعلية: ${activeMinutes} د`,
    `متوسط الاختبارات: ${report.averageQuizScorePct}% · متوسط النطق: ${report.averagePronunciationScorePct}% · السلسلة: ${streakDays} يوم`,
    isLiveNow && presence
      ? `الحالة المباشرة: نشط الآن في الموقع (${presence.currentTabAr || 'حصتي الآن'})`
      : `الحالة المباشرة: غير متصل حالياً${presence?.lastSeenAt ? ` · آخر ظهور: ${presence.lastSeenAt.slice(0, 16).replace('T', ' ')}` : ''}`,
    `مصادر المعلم بالـ AI: ${teacherResources.length} · رسائل الشات المباشر: ${teacherChatMessages.length}`,
  ]);

  // 1. Overview & Placement
  writer.addSectionHeading('1. Learner Overview, Live Presence & Telemetry');
  writer.addParagraph(
    `Active CEFR: ${report.currentCefrLevel} | Plan Band: ${state.settings.currentLevel} | Goal: ${state.settings.learningGoal} | Daily Target: ${state.settings.dailyHours}h`,
    { boldPrefix: 'Profile:' },
  );
  writer.addParagraph(
    `Status: ${isLiveNow ? 'ONLINE NOW' : 'OFFLINE'}${presence?.lastSeenAt ? ` | Last Seen: ${presence.lastSeenAt.slice(0, 16).replace('T', ' ')}` : ''} | Section: ${mapArabicLabelToAscii(presence?.currentTabAr, 'Main Workspace')}${presence?.currentLessonTitleAr ? ` | Lesson: ${mapArabicLabelToAscii(presence.currentLessonTitleAr, 'Active Lesson')}` : ''}${typeof presence?.sessionMinutesToday === 'number' ? ` | Session Today: ${presence.sessionMinutesToday} min` : ''}`,
    { boldPrefix: 'Live Presence:' },
  );
  if (state.placementResult) {
    writer.addParagraph(
      `Detected CEFR: ${state.placementResult.detectedCefr} (${state.placementResult.detectedBand}) | Starting Lesson: #${state.placementResult.startingLessonOrder} | Score: ${state.placementResult.correctCount}/${state.placementResult.totalQuestions}`,
      { boldPrefix: 'Placement Test:' },
    );
  }
  writer.addParagraph(
    `Steps Completed: ${report.completedStepsCount}/${report.totalStepsCount} (${report.overallSuccessRatePct}%) | Schedule Tasks: ${metrics.completedTasks}/${metrics.totalTasks} (${metrics.completionPct}%) | Active Study Time: ${activeMinutes} min | Streak: ${streakDays} days | XP: ${metrics.xpPoints}`,
    { boldPrefix: 'KPIs:' },
  );

  // 2. Lessons & Gates Breakdown
  writer.addSectionHeading('2. Core 12-Lesson Progression & Stage Gates');
  for (const lesson of INTERACTIVE_LESSONS) {
    const isDone = (state.completedLessonIds ?? []).includes(lesson.id);
    const aiVer = state.aiVerifiedLessons?.[lesson.id];
    const gate = state.lessonGates?.[lesson.id];
    const statusText = isDone ? 'DONE' : gate ? 'IN-PROGRESS' : 'LOCKED/PENDING';
    const aiPct = aiVer ? `AI ${aiVer.scorePct}%` : 'AI -';
    const quizPct = gate?.quizScorePct ? `Quiz ${gate.quizScorePct}%` : 'Quiz -';
    const vidPct = gate ? `Vid ${gate.videoWatchedPct}%` : 'Vid 0%';
    writer.addParagraph(
      `Step ${lesson.orderIndex} [${lesson.cefrLevel}] ${lesson.titleEn}: ${statusText} | ${vidPct} | ${aiPct} | ${quizPct}`,
      { indent: 4, fontSize: 8.8 },
    );
  }

  // 3. Video Watch Logs & Comprehension
  writer.addSectionHeading('3. Video Watch Logs & Post-Video Checks');
  if (watchLogs.length === 0) {
    writer.addParagraph('No recorded video watch sessions yet.');
  } else {
    for (const log of watchLogs.slice(0, 12)) {
      const mins = Math.max(1, Math.round(log.watchedSeconds / 60));
      const vidTitle =
        sanitizePdfAsciiText(log.titleAr) || log.resourceId;
      writer.addParagraph(
        `${vidTitle} (${log.resourceId}): ${log.watchPct}% watched | ${mins} min | speed ${log.playbackRate ?? 1}x`,
        { indent: 4, fontSize: 8.8 },
      );
    }
  }
  if (postVideoChecks.length > 0) {
    writer.addParagraph(
      postVideoChecks
        .slice(0, 8)
        .map((c) => `${c.resourceId}: ${c.scorePct}% (${c.passed ? 'PASS' : 'RETRY'})`)
        .join(' | '),
      { boldPrefix: 'Post-Video Checks:', fontSize: 8.8 },
    );
  }

  // 4. Quizzes, Speaking, Typing & FSRS
  writer.addSectionHeading('4. Quizzes, Speaking, Typing & FSRS Memory');
  writer.addParagraph(
    `Quizzes Passed: ${metrics.completedQuizzesCount}/${metrics.totalQuizzesCount} (Avg ${report.averageQuizScorePct}%) | Avg AI Verification: ${report.averageAiVerificationScorePct}% | Avg Pronunciation: ${report.averagePronunciationScorePct}%`,
    { boldPrefix: 'Assessments:' },
  );
  writer.addParagraph(
    `Challenges Completed: ${(state.studyTelemetry?.completedChallengeIds ?? []).length} | Typing Best WPM: ${bestWpm} | FSRS Cards: ${totalFsrsCount} total (${dueFsrsCount} due)`,
    { boldPrefix: 'Practice & Memory:' },
  );
  if (quizEntries.length > 0) {
    writer.addParagraph(
      quizEntries
        .slice(0, 8)
        .map((q) => `${q.quizId}: ${q.bestScorePct}% (${q.attemptsCount}x)`)
        .join(' | '),
      { boldPrefix: 'Quiz Scores:', fontSize: 8.6 },
    );
  }
  const recurringErrors = state.learnerMemory?.recurringErrors ?? [];
  if (recurringErrors.length > 0) {
    for (const err of recurringErrors.slice(0, 5)) {
      writer.addParagraph(
        `${err.tag} (${err.count}x) -> Correct: "${err.correctionEn || err.exampleEn}"`,
        { boldPrefix: 'Recurring Error:', indent: 6, fontSize: 8.6 },
      );
    }
  }

  // 5. Teacher Directives & AI-Placed Resources
  writer.addSectionHeading('5. Teacher Directives & AI-Placed Resources');
  const directives = state.teacherDirectives ?? [];
  if (directives.length === 0) {
    writer.addParagraph('No teacher directives recorded yet.');
  } else {
    for (const dir of directives.slice(0, 8)) {
      const msgAscii =
        sanitizePdfAsciiText(dir.messageAr) || 'Arabic directive note';
      writer.addParagraph(
        `[${dir.status.toUpperCase()}] Lesson: ${dir.priorityLessonId ?? 'general'} | Level: ${dir.recommendedLevel ?? '-'} | ${msgAscii} (${dir.createdAt.slice(0, 10)})`,
        { indent: 4, fontSize: 8.8 },
      );
    }
  }

  if (teacherResources.length === 0) {
    writer.addParagraph('No teacher-added resources placed yet.');
  } else {
    for (const res of teacherResources.slice(0, 10)) {
      const titleAscii = sanitizePdfAsciiText(res.titleAr) || 'Teacher Resource';
      const lessonAscii =
        lessonTitleEnMap.get(res.aiTargetLessonId) ?? res.aiTargetLessonId;
      const reasonAscii =
        sanitizePdfAsciiText(res.aiPlacementReasonAr) ||
        'Placed in plan by AI analyzer';
      writer.addParagraph(
        `[${res.kind.toUpperCase()}] ${titleAscii} -> Day ${res.aiPlacedDayNumber} (${res.aiTargetCefr} · ${lessonAscii}) | ${reasonAscii}`,
        { indent: 4, fontSize: 8.7 },
      );
    }
  }

  // 6. Teacher-Student Chat Notes & Activity Feed
  writer.addSectionHeading('6. Teacher-Student Chat Notes & Activity Feed');
  if (teacherChatMessages.length === 0) {
    writer.addParagraph('No direct teacher-student chat messages yet.');
  } else {
    for (const msg of teacherChatMessages.slice(-8)) {
      const roleAscii = msg.senderRole === 'teacher' ? 'TEACHER' : 'STUDENT';
      const senderAscii = sanitizePdfAsciiText(msg.senderName) || roleAscii;
      const textAscii = sanitizePdfAsciiText(msg.text) || 'Arabic chat message';
      const attachAscii = msg.attachmentTitle
        ? ` [Attachment: ${sanitizePdfAsciiText(msg.attachmentTitle) || 'Resource'}]`
        : '';
      writer.addParagraph(
        `[${roleAscii} - ${senderAscii}] ${textAscii}${attachAscii} (${msg.createdAt.slice(0, 16).replace('T', ' ')})`,
        { indent: 4, fontSize: 8.6 },
      );
    }
  }

  const recentEvents = state.studyTelemetry?.recentEvents ?? [];
  for (const ev of recentEvents.slice(0, 8)) {
    const label = sanitizePdfAsciiText(ev.titleAr) || ev.kind;
    writer.addParagraph(
      `[${ev.kind}] ${label} (${ev.timestamp.slice(0, 16)})`,
      { indent: 4, fontSize: 8.5 },
    );
  }

  const arrayBuffer = writer.doc.output('arraybuffer');
  return new Blob([arrayBuffer], { type: 'application/pdf' });
}

/**
 * Browser helper that triggers downloading the Teacher Supervision Progress PDF report.
 */
export function downloadTeacherProgressPdf(state: AppState): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const blob = generateTeacherProgressPdfBlob(state);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'hossam-teacher-progress-report.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
