import { useEffect, useState } from 'react';
import { HelpCircle, Languages, Lightbulb, Volume2 } from 'lucide-react';
import { AudioSettings } from '@/types/coach';
import { speakEnglish } from '@/utils/audio';

interface EnglishQuestionHeaderProps {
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
  onToggleArabicHelp?: (open: boolean) => void;
}

/**
 * Displays every question strictly in English first (`dir="ltr"`), with three optional
 * on-demand helper controls:
 * 1) Read Question aloud (`🔊 قراءة السؤال`)
 * 2) English Explanation (`💡 شرح بالإنجليزية`)
 * 3) Arabic Explanation & Translation (`🌐 شرح بالعربي` — hidden by default)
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
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      {/* English-Only Primary Question Text */}
      <div
        dir="ltr"
        className="flex items-start justify-between gap-2.5 rounded-xl border border-border-hairline bg-surface-muted/45 px-3.5 py-2.5 text-start"
      >
        <p
          className={`font-latin font-bold text-ink leading-relaxed ${
            compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
          }`}
        >
          {questionNumberLabel ? (
            <span className="text-primary me-1.5 tabular-nums">{questionNumberLabel}</span>
          ) : null}
          <bdi dir="ltr">{questionEn}</bdi>
        </p>

        <button
          type="button"
          onClick={() => speakText(speechText ?? questionEn)}
          aria-label="Read question aloud"
          className="studio-btn py-1 px-2.5 text-xs shrink-0 bg-surface"
        >
          <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>قراءة السؤال</span>
        </button>
      </div>

      {/* On-Demand Helper Buttons: English Explanation + Arabic Help (Hidden by Default) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowEnglishHint((prev) => !prev)}
          aria-expanded={showEnglishHint}
          className={`studio-btn py-1 px-2.5 text-xs ${
            showEnglishHint ? 'is-selected' : 'studio-btn-ghost'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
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
            className={`studio-btn py-1 px-2.5 text-xs ${
              showArabicHelp ? 'is-selected' : 'studio-btn-ghost'
            }`}
          >
            <Languages className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{showArabicHelp ? 'إخفاء الشرح بالعربي' : 'شرح بالعربي'}</span>
          </button>
        ) : null}
      </div>

      {/* Collapsible English Explanation */}
      {showEnglishHint ? (
        <div
          dir="ltr"
          className="rounded-xl border border-primary-border bg-primary-tint/30 p-3 flex items-start justify-between gap-2 text-xs text-ink font-latin text-start leading-relaxed"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>English Explanation:</span>
            </span>
            <p>{effectiveHintEn}</p>
          </div>
          <button
            type="button"
            onClick={() => speakText(effectiveHintEn)}
            aria-label="Read English explanation"
            className="studio-btn py-1 px-2 text-[11px] shrink-0 bg-surface"
          >
            <Volume2 className="h-3 w-3 text-primary" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Collapsible Arabic Explanation (Only Visible on Explicit Request) */}
      {showArabicHelp && hasArabicContent ? (
        <div className="rounded-xl border border-warning-border bg-warning-tint/45 p-3 space-y-1.5 text-xs sm:text-sm text-ink leading-relaxed">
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
            <ul className="list-disc ps-5 space-y-0.5 text-xs text-ink-muted">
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
