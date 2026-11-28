import { useEffect, useState } from 'react';
import { GitBranch, History, Layers, Sparkles, Tag, X } from 'lucide-react';
import {
  CHANGELOG_ENTRIES,
  SITE_VERSION,
  getChangelogStats,
  type ChangelogKind,
} from '@/data/changelog';

export interface AppVersionFooterProps {
  compact?: boolean;
  noteAr?: string;
}

export function AppVersionFooter({
  compact = false,
  noteAr,
}: AppVersionFooterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filterKind, setFilterKind] = useState<'all' | ChangelogKind>('all');
  const stats = getChangelogStats();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const visibleEntries = CHANGELOG_ENTRIES.filter((entry) =>
    filterKind === 'all' ? true : entry.kind === filterKind,
  );

  return (
    <>
      <footer
        dir="rtl"
        data-testid="app-version-footer"
        className={`w-full border-t border-border-hairline bg-surface/85 backdrop-blur-sm ${
          compact ? 'mt-6 py-3 px-4 rounded-2xl border' : 'mt-10 py-4 px-4 sm:px-6'
        }`}
      >
        <div className="mx-auto max-w-[82rem] flex flex-wrap items-center justify-between gap-3 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              data-testid="site-version-badge"
              className="studio-badge bg-primary-tint text-primary border-primary-border font-extrabold tabular-nums"
            >
              <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                الإصدار الحالي: <bdi dir="ltr">v{SITE_VERSION}</bdi>
              </span>
            </span>
            <span className="text-[11px] sm:text-xs font-medium text-ink-muted">
              أكاديمية حسام الذكية ({stats.majorCount} تطويرات رئيسية · {stats.minorCount} تطويرات فرعية)
            </span>
            {noteAr ? (
              <span className="hidden md:inline text-[11px] text-ink-subtle">
                — {noteAr}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            data-testid="version-changelog-trigger"
            onClick={() => setIsOpen(true)}
            className="studio-btn min-h-[36px] py-1.5 px-3 text-xs font-bold bg-surface border-primary-border/60 text-primary hover:bg-primary-tint"
          >
            <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>سجل التطويرات (رئيسي وفرعي)</span>
          </button>
        </div>
      </footer>

      {isOpen ? (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="سجل إصدارات وتطويرات أكاديمية حسام"
          data-testid="changelog-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsOpen(false);
            }
          }}
        >
          <div className="studio-card w-full max-w-3xl max-h-[86vh] flex flex-col overflow-hidden bg-surface shadow-2xl animate-modal-pop">
            <header className="px-4 sm:px-6 py-4 border-b border-border-hairline bg-surface-muted/60 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-tint border border-primary-border text-primary">
                  <Layers className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-extrabold text-ink truncate">
                    سجل الإصدارات والتطويرات · <bdi dir="ltr">v{SITE_VERSION}</bdi>
                  </h2>
                  <p className="text-xs text-ink-muted truncate">
                    توثيق كل التطويرات الرئيسية والفرعية من <bdi dir="ltr">v1.0.0</bdi> حتى الآن ({stats.totalReleases} إصداراً)
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="إغلاق سجل التطويرات"
                onClick={() => setIsOpen(false)}
                className="studio-btn studio-btn-ghost p-2 rounded-xl min-h-[38px]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="px-4 sm:px-6 py-3 border-b border-border-hairline bg-surface flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="تصفية التطويرات">
                {(
                  [
                    { id: 'all', label: `الكل (${stats.totalReleases})` },
                    { id: 'major', label: `التطويرات الرئيسية (${stats.majorCount})` },
                    { id: 'minor', label: `التطويرات الفرعية (${stats.minorCount})` },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={filterKind === item.id}
                    onClick={() => setFilterKind(item.id)}
                    className={`studio-btn min-h-[34px] py-1 px-3 text-xs font-bold ${
                      filterKind === item.id ? 'studio-btn-primary' : 'bg-surface-muted/60'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-ink-muted font-semibold">
                كل المعلم الذكي «نحول» والاختبارات داخل الموقع بالكامل
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5 bg-surface-muted/20">
              {visibleEntries.map((entry) => {
                const isMajor = entry.kind === 'major';
                const isCurrent = entry.version === SITE_VERSION;
                return (
                  <article
                    key={entry.version}
                    className={`rounded-2xl border p-4 space-y-2.5 ${
                      isCurrent
                        ? 'border-primary-border bg-primary-tint/25'
                        : isMajor
                          ? 'border-border-strong bg-surface'
                          : 'border-border-hairline bg-surface/90'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          dir="ltr"
                          className={`studio-badge text-xs font-extrabold tabular-nums ${
                            isCurrent
                              ? 'bg-primary text-primary-foreground border-primary'
                              : isMajor
                                ? 'bg-primary-tint text-primary border-primary-border'
                                : 'bg-surface-muted text-ink border-border-hairline'
                          }`}
                        >
                          v{entry.version}
                        </span>
                        <span
                          className={`studio-badge text-[11px] font-bold ${
                            isMajor
                              ? 'bg-warning-tint text-warning-hover border-warning-border'
                              : 'bg-success-tint text-success border-success-border'
                          }`}
                        >
                          {isMajor ? (
                            <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                          ) : (
                            <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
                          )}
                          <span>{isMajor ? 'تطوير رئيسي (Major)' : 'تطوير فرعي (Minor)'}</span>
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-ink-muted">
                        {entry.dateLabelAr}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-extrabold text-ink leading-snug">
                      {entry.titleAr}
                    </h3>
                    <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                      {entry.summaryAr}
                    </p>

                    <ul className="space-y-1 pt-1">
                      {entry.highlightsAr.map((hl, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-ink flex items-start gap-2 leading-relaxed"
                        >
                          <span
                            className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${
                              isMajor ? 'bg-primary' : 'bg-success'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
