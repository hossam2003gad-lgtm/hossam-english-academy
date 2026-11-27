import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { HelpCircle, Square, Volume2, ChevronDown, ChevronUp } from 'lucide-react';
import {
  getSpeechPlaybackState,
  stopSpeaking,
  subscribeSpeechPlayback,
  type SpeechPlaybackState,
} from '@/utils/audio';

export function CountUpNumber({
  value,
  durationMs = 420,
}: {
  value: number;
  durationMs?: number;
}) {
  const [displayed, setDisplayed] = useState(value);
  const displayedRef = useRef(value);
  displayedRef.current = displayed;

  useEffect(() => {
    if (typeof window === 'undefined') {
      setDisplayed(value);
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const startVal = displayedRef.current;
    if (reduced || startVal === value) {
      setDisplayed(value);
      return;
    }

    const diff = value - startVal;
    const startTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Expo ease-out curve
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(Math.round(startVal + diff * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, durationMs]);

  return <span className="tabular-nums">{displayed}</span>;
}

export function AnimatedProgressBar({
  valuePct,
  label,
  heightClass = 'h-2',
  fillClass = 'bg-primary',
  trackClass = 'bg-surface-subtle',
}: {
  valuePct: number;
  label: string;
  heightClass?: string;
  fillClass?: string;
  trackClass?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(valuePct)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`${heightClass} w-full rounded-full ${trackClass} overflow-hidden`}
    >
      <div
        className={`h-full rounded-full ${fillClass} progress-bar-fill`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function VoiceWaveBars({ count = 4 }: { count?: number }) {
  return (
    <span className="inline-flex items-end gap-0.5 h-3.5 text-primary" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          className="voice-wave-bar"
          style={{ '--bar-idx': idx } as CSSProperties}
        />
      ))}
    </span>
  );
}

export function SpeakingVoiceBar() {
  const [speech, setSpeech] = useState<SpeechPlaybackState>(() =>
    getSpeechPlaybackState(),
  );

  useEffect(() => {
    return subscribeSpeechPlayback(setSpeech);
  }, []);

  if (!speech.isSpeaking && !speech.isLoading) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 start-4 end-4 sm:start-auto sm:end-5 sm:max-w-md z-50 animate-modal-pop"
    >
      <div className="rounded-2xl border border-primary-border bg-surface/95 backdrop-blur-md shadow-[var(--shadow-modal)] px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-tint border border-primary-border text-primary">
            {speech.isSpeaking ? (
              <VoiceWaveBars count={4} />
            ) : (
              <Volume2 className="h-4 w-4 animate-pulse" aria-hidden="true" />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold text-primary truncate">
              {speech.isLoading && !speech.isSpeaking
                ? `جاري تحضير صوت ${speech.voiceLabel}...`
                : `المعلمة تتحدث (${speech.voiceLabel})`}
            </p>
            <p dir="ltr" className="text-xs font-latin text-ink truncate">
              {speech.textPreview}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => stopSpeaking()}
          aria-label="إيقاف الصوت"
          className="studio-btn studio-btn-danger py-1 px-2.5 text-[11px] shrink-0"
        >
          <Square className="h-3 w-3 fill-current" aria-hidden="true" />
          <span>إيقاف</span>
        </button>
      </div>
    </div>
  );
}

export function BeginnerGuideBox({
  titleAr,
  subtitleAr,
  stepsAr,
  defaultOpen = false,
  actionSlot,
}: {
  titleAr: string;
  subtitleAr: string;
  stepsAr: Array<{ titleAr: string; descAr: string }>;
  defaultOpen?: boolean;
  actionSlot?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-2xl border border-primary-border/70 bg-primary-tint/20 px-4 py-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary border border-primary-border">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-ink truncate">
              {titleAr}
            </p>
            <p className="text-[11px] text-ink-muted truncate">{subtitleAr}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {actionSlot}
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="studio-btn py-1 px-3 text-xs"
          >
            <span>{open ? 'إخفاء الشرح' : 'شرح سريع؟'}</span>
            {open ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-1 animate-accordion-down">
          {stepsAr.map((st, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border-hairline bg-surface p-3 space-y-1"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] tabular-nums">
                  {idx + 1}
                </span>
                <span>{st.titleAr}</span>
              </span>
              <p className="text-xs text-ink-muted leading-relaxed">
                {st.descAr}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
