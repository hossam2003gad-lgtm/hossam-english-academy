import { useEffect, useState } from 'react';
import { HelpCircle, Languages, Lightbulb, Volume2 } from 'lucide-react';
import type { AudioSettings } from '@/types/coach';
import { speakEnglish } from '@/utils/audio';

export interface EnglishQuestionHeaderProps {
  questionEn: string;
  questionNumberLabel?: string;
  promptAr?: string;
  hintEn?: string;
  hintAr?: string;
  extraArabicNotes?: string[];
  speechText?: string;
  audio?: AudioSettings;
  resetKey?: string | number;
  compact?: boolean;
  skillTag?: string;
  onToggleArabicHelp?: (open: boolean) => void;
}

/**
 * Displays every question strictly in English first (`dir="ltr"`), with three optional
 * on-demand helper controls:
 * 1) Read Question aloud (`قراءة السؤال`)
 * 2) English Explanation (`شرح بالإنجليزية`)
 * 3) Arabic Explanation & Translation (`شرح بالعربي` — hidden by default)
 */
export function EnglishQuestionHeader({
  questionEn,
  questionNumberLabel,
  promptAr,
  hintEn,
  hintAr,
  extraArabicNotes,
  speechText,
  audio,
  resetKey,
  compact = false,
  skillTag,
  onToggleArabicHelp,
}: EnglishQuestionHeaderProps) {
  const [showEnglishHint, setShowEnglishHint] = useState(false);
  const [showArabicHelp, setShowArabicHelp] = useState(false);

  useEffect(() => {
    setShowEnglishHint(false);
    setShowArabicHelp(false);
    onToggleArabicHelp?.(false);
    // Reset helper panels whenever the question item changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey, questionEn]);

  const effectiveHintEn =
    hintEn?.trim() ||
    'Read carefully, look at the verb and time clue, and apply today’s grammar pattern cleanly.';

  const speakText = (text: string) => {
    speakEnglish(text, {
      accent: audio?.accent ?? 'en-US',
      rate: audio?.rate ?? 1,
      voicePreference: audio?.voicePreference ?? 'female',
      preferredVoiceName: audio?.preferredVoiceName,
      preferredNeuralVoiceId: audio?.preferredNeuralVoiceId,
    });
  };

  const hasArabicContent = Boolean(
    promptAr?.trim() || hintAr?.trim() || (extraArabicNotes && extraArabicNotes.length > 0),
  );

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {/* English-Only Primary Question Frame */}
      <div
        dir="ltr"
        className={`rounded-2xl border border-border-strong/75 bg-surface-muted/60 text-start ${
          compact ? 'px-3.5 py-2.5' : 'px-4 py-3.5 sm:px-5 sm:py-4'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p
            className={`font-latin font-bold text-ink leading-relaxed flex-1 min-w-0 ${
              compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
            }`}
          >
            {questionNumberLabel ? (
              <span className="inline-flex items-center rounded-lg border border-primary-border bg-primary-tint px-2 py-0.5 text-xs font-extrabold text-primary tabular-nums align-middle me-2">
                {questionNumberLabel}
              </span>
            ) : null}
            <bdi dir="ltr">{questionEn}</bdi>
          </p>
          {skillTag ? (
            <span className="studio-badge bg-surface text-ink-muted border-border-hairline text-[11px] font-latin shrink-0">
              <bdi dir="ltr">{skillTag}</bdi>
            </span>
          ) : null}
        </div>
      </div>

      {/* Aligned Helper Bar: Read Question + English Explanation + Arabic Help (Hidden by Default) */}
      <div className="flex flex-wrap items-center gap-2 min-h-[40px]">
        <button
          type="button"
          onClick={() => speakText(speechText ?? questionEn)}
          aria-label="Read question aloud"
          className="studio-btn min-h-[40px] py-1.5 px-3 text-xs bg-surface border-primary-border text-primary hover:bg-primary-tint/50"
        >
          <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>قراءة السؤال</span>
        </button>

        <button
          type="button"
          onClick={() => setShowEnglishHint((prev) => !prev)}
          aria-expanded={showEnglishHint}
          className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs ${
            showEnglishHint ? 'is-selected' : 'bg-surface'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
          <span>{showEnglishHint ? 'إخفاء الشرح بالإنجليزية' : 'شرح بالإنجليزية'}</span>
        </button>

        {hasArabicContent ? (
          <button
            type="button"
            onClick={() =>
              setShowArabicHelp((prev) => {
                const next = !prev;
                onToggleArabicHelp?.(next);
                return next;
              })
            }
            aria-expanded={showArabicHelp}
            className={`studio-btn min-h-[40px] py-1.5 px-3 text-xs ${
              showArabicHelp ? 'is-selected' : 'bg-surface'
            }`}
          >
            <Languages className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>{showArabicHelp ? 'إخفاء الشرح بالعربي' : 'شرح بالعربي'}</span>
          </button>
        ) : null}
      </div>

      {/* Collapsible English Explanation */}
      {showEnglishHint ? (
        <div
          dir="ltr"
          className="rounded-xl border border-primary-border bg-primary-tint/35 p-3.5 flex items-start justify-between gap-3 text-xs sm:text-sm text-ink font-latin text-start leading-relaxed animate-accordion-down"
        >
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
              <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>English Explanation:</span>
            </span>
            <p className="text-ink">{effectiveHintEn}</p>
          </div>
          <button
            type="button"
            onClick={() => speakText(effectiveHintEn)}
            aria-label="Read English explanation"
            className="studio-btn min-h-[40px] min-w-[40px] p-2 text-xs shrink-0 bg-surface"
          >
            <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Collapsible Arabic Explanation (Only Visible on Explicit Request) */}
      {showArabicHelp && hasArabicContent ? (
        <div className="rounded-xl border border-warning-border bg-warning-tint/45 p-3.5 space-y-1.5 text-xs sm:text-sm text-ink leading-relaxed animate-accordion-down">
          {promptAr ? (
            <p className="font-bold">
              <span className="text-warning-hover">ترجمة وشرح السؤال: </span>
              {promptAr}
            </p>
          ) : null}
          {hintAr ? (
            <p className="text-ink-muted">
              <strong className="text-ink">تلميح سريع: </strong>
              {hintAr}
            </p>
          ) : null}
          {extraArabicNotes && extraArabicNotes.length > 0 ? (
            <ul className="list-disc ps-5 space-y-1 text-xs text-ink-muted">
              {extraArabicNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default EnglishQuestionHeader;
