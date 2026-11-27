import { jsPDF } from 'jspdf';
import type { InteractiveWorkbook, SemanticRole } from '@/data/interactiveWorkbooks';
import type { FsrsCardKind, FsrsCardRecord } from '@/types/coach';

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

  public addTitleHeader(workbook: InteractiveWorkbook): void {
    this.doc.setFillColor(15, 118, 110);
    this.doc.setFont('helvetica', 'bold');
    const title = sanitizePdfAsciiText(workbook.titleEn);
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
    const meta = sanitizePdfAsciiText(
      `Lesson ${workbook.orderIndex} | CEFR ${workbook.cefrLevel} | Est. ${workbook.estimatedMinutes} min | Hossam English Academy`,
    );
    this.doc.text(meta, this.margin + 12, this.y + headerHeight - 14);

    this.y += headerHeight + 14;
    this.doc.setTextColor(15, 23, 42);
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
