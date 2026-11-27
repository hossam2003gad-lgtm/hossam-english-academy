import { useMemo, useState } from 'react';
import {
  Bot,
  Briefcase,
  CheckCircle2,
  Cpu,
  Code2,
  Film,
  GraduationCap,
  Mic,
  MicOff,
  Percent,
  Search,
  Server,
  Sparkles,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import type {
  AppState,
  AudioSettings,
  StudyTask,
  VideoResource,
  WorkDomainId,
} from '@/types/coach';
import {
  PERCENTAGE_PATTERNS,
  WORK_DOMAINS_META,
  WORK_PHRASE_TEMPLATES,
  WORK_TERM_ITEMS,
  formatPercentageInEnglish,
  getWorkTermsByDomain,
} from '@/data/workEnglish';
import { getResourceById } from '@/data/curriculum';
import {
  evaluateSpokenTranscript,
  getSelectedVoiceLabelAr,
  getSpeechRecognitionCtor,
  playFeedbackTone,
  speakEnglish,
  type PronunciationEvaluation,
} from '@/utils/audio';

export interface WorkEnglishHubProps {
  state: AppState;
  onToggleVocabMastered: (vocabId: string) => void;
  onRecordPronunciationScore: (drillId: string, scorePct: number) => void;
  onOpenQuiz: (quizId: string) => void;
  onOpenResourceInStudio: (resourceId: string) => void;
  onOpenAiWithContext: (context: StudyTask | VideoResource | null) => void;
}

const DOMAIN_ICONS: Record<WorkDomainId, typeof Percent> = {
  percentages: Percent,
  trading: TrendingUp,
  ai: Cpu,
  programming: Code2,
  networking: Server,
};

const QUICK_PERCENT_PRESETS = [
  '0.25',
  '1',
  '2.5',
  '12.5',
  '68',
  '99.9',
  '-4.2',
] as const;

export function WorkEnglishHub({
  state,
  onToggleVocabMastered,
  onRecordPronunciationScore,
  onOpenQuiz,
  onOpenResourceInStudio,
  onOpenAiWithContext,
}: WorkEnglishHubProps) {
  const [rawPctInput, setRawPctInput] = useState<string>('12.5');
  const [selectedDomain, setSelectedDomain] = useState<WorkDomainId | 'all'>(
    'all',
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [listeningId, setListeningId] = useState<string | null>(null);
  const [micNoticeAr, setMicNoticeAr] = useState<string | null>(null);
  const [micResults, setMicResults] = useState<
    Record<string, PronunciationEvaluation>
  >({});

  const audio: AudioSettings = state.settings.audio ?? {
    accent: 'en-US',
    rate: 0.95,
    soundEffects: true,
    voicePreference: 'female',
  };
  const voicePreference = audio.voicePreference ?? 'female';
  const voiceLabelAr = getSelectedVoiceLabelAr(
    audio.accent,
    audio.preferredVoiceName,
  );

  const pctBreakdown = useMemo(
    () => formatPercentageInEnglish(rawPctInput),
    [rawPctInput],
  );

  const masteredSet = useMemo(
    () => new Set(state.masteredVocabIds ?? []),
    [state.masteredVocabIds],
  );

  const domainCounts = useMemo(() => {
    const counts: Record<WorkDomainId, number> = {
      percentages: 0,
      trading: 0,
      ai: 0,
      programming: 0,
      networking: 0,
    };
    for (const item of WORK_TERM_ITEMS) {
      counts[item.domain] += 1;
    }
    return counts;
  }, []);

  const workMasteredCount = useMemo(
    () =>
      WORK_TERM_ITEMS.filter((item) => masteredSet.has(`vocab-${item.id}`)).length,
    [masteredSet],
  );

  const filteredTerms = useMemo(() => {
    const base = getWorkTermsByDomain(selectedDomain);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.termEn.toLowerCase().includes(q) ||
        item.meaningAr.toLowerCase().includes(q) ||
        item.usageNoteAr.toLowerCase().includes(q) ||
        item.exampleEn.toLowerCase().includes(q),
    );
  }, [selectedDomain, searchQuery]);

  const filteredTemplates = useMemo(() => {
    if (selectedDomain === 'all') return WORK_PHRASE_TEMPLATES;
    return WORK_PHRASE_TEMPLATES.filter((p) => p.domain === selectedDomain);
  }, [selectedDomain]);

  const speakText = (text: string, customRate?: number) => {
    speakEnglish(text, {
      accent: audio.accent,
      rate: customRate ?? audio.rate,
      voicePreference,
      preferredVoiceName: audio.preferredVoiceName,
    });
  };

  const handleMicPractice = (targetId: string, targetEn: string) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNoticeAr(
        'ميزة فحص النطق بالمايك متاحة في متصفحي Chrome و Edge، مع بقاء الاستماع بصوت المعلمة متاحاً في كل المتصفحات.',
      );
      return;
    }
    setMicNoticeAr(null);
    setListeningId(targetId);

    const rec = new Ctor();
    rec.lang = audio.accent;
    rec.interimResults = false;
    rec.maxAlternatives = 3;

    rec.onresult = (event) => {
      const alternatives: string[] = [];
      const firstResult = event.results?.[0];
      if (firstResult) {
        for (let i = 0; i < firstResult.length; i += 1) {
          const t = firstResult[i]?.transcript;
          if (t) alternatives.push(t);
        }
      }
      const bestTranscript = alternatives[0] ?? '';
      let bestEval = evaluateSpokenTranscript(targetEn, bestTranscript);
      for (const alt of alternatives.slice(1)) {
        const candidate = evaluateSpokenTranscript(targetEn, alt);
        if (candidate.accuracyPct > bestEval.accuracyPct) {
          bestEval = candidate;
        }
      }
      setMicResults((prev) => ({ ...prev, [targetId]: bestEval }));
      onRecordPronunciationScore(targetId, bestEval.accuracyPct);
      playFeedbackTone(
        bestEval.accuracyPct >= 70 ? 'success' : 'step',
        audio.soundEffects,
      );
      setListeningId(null);
    };

    rec.onerror = () => {
      setMicNoticeAr('تعذر التقاط الصوت من المايك. تأكد من صلاحية المايكروفون وحاول مجدداً.');
      setListeningId(null);
    };

    rec.onend = () => {
      setListeningId((prev) => (prev === targetId ? null : prev));
    };

    try {
      rec.start();
    } catch {
      setListeningId(null);
      setMicNoticeAr('يرجى السماح بالمايكروفون أو إيقاف التسجيل السابق أولاً.');
    }
  };

  const handleAskAiOnTopic = (titleAr: string, titleEn: string, descriptionAr: string) => {
    onOpenAiWithContext({
      id: `work-ctx-${Date.now()}`,
      dayIndex: 1,
      scheduledDate: state.settings.currentDate,
      slot: 'evening1',
      titleAr,
      titleEn,
      descriptionAr,
      priority: 'high',
      estMinutes: 15,
      kind: 'practice',
      status: 'pending',
      completedEpisodes: [],
      completedMinutes: 0,
    });
  };

  const workResources = useMemo(
    () =>
      [
        'res-work-percentages-english',
        'res-work-numbers-lucy',
        'res-work-trading-english',
        'res-work-ai-tech-english',
        'res-work-dev-networking-english',
        'res-work-networking-terms',
      ]
        .map((id) => getResourceById(id, state.customResources))
        .filter((res): res is VideoResource => Boolean(res)),
    [state.customResources],
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section
        aria-label="مركز لغة الشغل والنسب المئوية"
        className="studio-card p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                <span>مخصص لمجالات عمل حسام</span>
              </span>
              <span className="studio-badge bg-surface-muted text-ink-muted border-border-hairline tabular-nums">
                متقن في العمل:{' '}
                <bdi dir="ltr">
                  {workMasteredCount} / {WORK_TERM_ITEMS.length}
                </bdi>
              </span>
              <span className="studio-badge bg-success-tint text-success border-success-border">
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{voiceLabelAr}</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-ink">
              إنجليزية النسب المئوية (%) ومصطلحات شغلك اليومي
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              تعلّم قراءة النسب والأرقام والتعامل بالإنجليزية العملية في مجالاتك مباشرة —{' '}
              <strong className="text-ink">
                التداول والذهب XAUUSD · الذكاء الاصطناعي والـ AI · البرمجة والـ APIs · الشبكات والسيرفرات
              </strong>{' '}
              — بالتوازي مع خطتك الأساسية من الصفر بدون إقفال أو تأخير.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuiz('quiz-work-percentages-numbers')}
              className="studio-btn studio-btn-primary py-2 px-4 text-xs sm:text-sm"
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>اختبار النسب المئوية %</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuiz('quiz-work-domains-terminology')}
              className="studio-btn py-2 px-4 text-xs sm:text-sm"
            >
              <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>اختبار التداول والـ AI والبرمجة</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleAskAiOnTopic(
                  'ممارسة إنجليزية النسب المئوية ومصطلحات شغلي',
                  'Work Percentages, XAUUSD Trading, AI Prompts, Programming & Networking English',
                  'Help Hossam practice percentage phrases and work terminology across trading, AI, Python/FastAPI/React, and VPS/Docker/Cloudflare.',
                )
              }
              className="studio-btn py-2 px-4 text-xs sm:text-sm"
            >
              <Bot className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>درّبني بالـ AI على شغلي</span>
            </button>
          </div>
        </div>
      </section>

      {/* Section 1: Interactive Percentage & Metric Reader */}
      <section
        aria-label="قارئ النسب المئوية والأرقام بالإنجليزية"
        className="studio-card p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
              <Percent className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>١) قارئ النسب المئوية الفوري — كيف تقرأ أي نسبة % بالإنجليزية؟</span>
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              اكتب أي نسبة (مثل <bdi dir="ltr">0.25</bdi> أو <bdi dir="ltr">68</bdi> أو{' '}
              <bdi dir="ltr">99.9</bdi> أو <bdi dir="ltr">-4.2</bdi>) أو اختر من الأمثلة السريعة لتسمعها وتنطقها بدقة.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor="work-pct-input"
              className="block text-xs font-bold text-ink"
            >
              أدخل النسبة المئوية أو الرقم العشري:
            </label>
            <div className="flex items-center gap-2">
              <input
                id="work-pct-input"
                type="text"
                dir="ltr"
                value={rawPctInput}
                onChange={(e) => setRawPctInput(e.target.value)}
                placeholder="مثال: 12.5 أو 0.25 أو 99.9"
                className="studio-input font-latin font-bold text-base tabular-nums"
              />
              <span className="studio-badge bg-primary-tint text-primary border-primary-border px-3 py-2 text-sm font-extrabold">
                %
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_PERCENT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setRawPctInput(preset)}
                  className={`studio-btn py-1 px-2.5 text-xs font-latin tabular-nums ${
                    rawPctInput === preset ? 'is-selected' : ''
                  }`}
                >
                  <bdi dir="ltr">{preset}%</bdi>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-primary-border bg-primary-tint/25 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="studio-badge bg-surface text-primary border-primary-border font-extrabold tabular-nums">
                <bdi dir="ltr">{pctBreakdown.displayPct}</bdi>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakText(pctBreakdown.spokenEn, 0.7)}
                  className="studio-btn py-1.5 px-3 text-xs"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>اسمع ببطء 0.7x</span>
                </button>
                <button
                  type="button"
                  onClick={() => speakText(pctBreakdown.spokenEn)}
                  className="studio-btn studio-btn-primary py-1.5 px-3 text-xs"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>اسمع النطق الطبيعي</span>
                </button>
              </div>
            </div>

            <p
              dir="ltr"
              data-testid="percentage-spoken-output"
              className="text-lg sm:text-xl font-extrabold text-ink font-latin"
            >
              {pctBreakdown.spokenEn}
            </p>
            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
              💡 {pctBreakdown.tipAr}
            </p>
          </div>
        </div>

        {/* Common Percentage Patterns in Hossam's Work */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {PERCENTAGE_PATTERNS.map((pattern) => (
            <article
              key={pattern.id}
              className="rounded-xl border border-border-hairline bg-surface-muted/40 p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="studio-badge bg-surface text-primary border-border-hairline text-[10px]">
                  {pattern.domainTagAr}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(`${pattern.spokenEn}. ${pattern.exampleEn}`)}
                  aria-label={`استمع إلى ${pattern.expressionEn}`}
                  className="studio-btn py-1 px-2 text-xs"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <h4 dir="ltr" className="text-sm font-extrabold text-ink font-latin">
                {pattern.expressionEn}
              </h4>
              <p dir="ltr" className="text-xs font-semibold text-primary font-latin">
                “{pattern.spokenEn}”
              </p>
              <p className="text-xs font-bold text-ink">{pattern.meaningAr}</p>
              <p dir="ltr" className="text-[11px] text-ink-muted font-latin">
                {pattern.exampleEn}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: Domain Vocabulary Studio */}
      <section
        aria-label="قاموس مصطلحات العمل التخصصية"
        className="studio-card p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-ink">
              ٢) مصطلحات مجالات شغلك ({filteredTerms.length} مصطلحاً جاهزاً للنطق والفحص)
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              اختر مجالك أو ابحث عن أي مصطلح مثل <bdi dir="ltr">XAUUSD</bdi> أو{' '}
              <bdi dir="ltr">Prompt</bdi> أو <bdi dir="ltr">FastAPI</bdi> أو{' '}
              <bdi dir="ltr">Cloudflare</bdi>.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="h-4 w-4 text-ink-subtle absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مصطلح أو معنى..."
              className="studio-input pr-9 text-xs sm:text-sm"
            />
          </div>
        </div>

        {/* Domain Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={selectedDomain === 'all'}
            onClick={() => setSelectedDomain('all')}
            className={`studio-btn py-1.5 px-3 text-xs ${
              selectedDomain === 'all' ? 'is-selected' : ''
            }`}
          >
            <span>كل المجالات ({WORK_TERM_ITEMS.length})</span>
          </button>

          {WORK_DOMAINS_META.map((meta) => {
            const Icon = DOMAIN_ICONS[meta.id];
            const isSelected = selectedDomain === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedDomain(meta.id)}
                className={`studio-btn py-1.5 px-3 text-xs ${
                  isSelected ? 'is-selected' : ''
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {meta.shortAr} ({domainCounts[meta.id]})
                </span>
              </button>
            );
          })}
        </div>

        {micNoticeAr ? (
          <div
            role="status"
            className="rounded-xl border border-warning-border bg-warning-tint/40 p-3 text-xs text-ink"
          >
            {micNoticeAr}
          </div>
        ) : null}

        {filteredTerms.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border-hairline p-6 text-center space-y-2">
            <p className="text-sm font-bold text-ink">
              لا توجد نتائج مطابقة لبحثك "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedDomain('all');
              }}
              className="studio-btn py-1.5 px-4 text-xs"
            >
              عرض كل المصطلحات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredTerms.map((item) => {
              const vocabId = `vocab-${item.id}`;
              const isMastered = masteredSet.has(vocabId);
              const isListening = listeningId === item.id;
              const evalResult = micResults[item.id];
              const domainMeta = WORK_DOMAINS_META.find((d) => d.id === item.domain);

              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                    isMastered
                      ? 'border-success-border bg-success-tint/25'
                      : 'border-border-hairline bg-surface-muted/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="studio-badge bg-surface text-primary border-border-hairline text-[10px]">
                          {domainMeta?.shortAr ?? item.domain}
                        </span>
                        <span className="studio-badge bg-primary-tint text-primary border-primary-border text-[10px]">
                          <bdi dir="ltr">{item.cefrHint}</bdi>
                        </span>
                      </div>
                      <h4
                        dir="ltr"
                        className="text-sm sm:text-base font-extrabold text-ink font-latin break-words"
                      >
                        {item.termEn}
                      </h4>
                      <p className="text-[11px] font-semibold text-primary">
                        {item.phoneticAr}
                        {item.ipa ? (
                          <span dir="ltr" className="text-ink-subtle font-latin mr-2">
                            {item.ipa}
                          </span>
                        ) : null}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isMastered) {
                          playFeedbackTone('success', audio.soundEffects);
                        }
                        onToggleVocabMastered(vocabId);
                      }}
                      aria-pressed={isMastered}
                      className={`studio-btn py-1 px-2.5 text-[11px] shrink-0 ${
                        isMastered ? 'is-selected' : ''
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isMastered ? 'متقنة ✓' : 'حفظ'}</span>
                    </button>
                  </div>

                  <p className="text-sm font-bold text-ink">{item.meaningAr}</p>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    {item.usageNoteAr}
                  </p>

                  <div className="rounded-xl border border-border-hairline bg-surface p-2.5 space-y-1">
                    <p dir="ltr" className="text-xs font-semibold text-ink font-latin">
                      {item.exampleEn}
                    </p>
                    <p className="text-[11px] text-ink-muted">{item.exampleAr}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => speakText(`${item.termEn}. ${item.exampleEn}`, 0.7)}
                      className="studio-btn py-1 px-2.5 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>0.7x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => speakText(`${item.termEn}. ${item.exampleEn}`)}
                      className="studio-btn py-1 px-2.5 text-xs"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      <span>استمع</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMicPractice(item.id, item.exampleEn)}
                      className={`studio-btn py-1 px-2.5 text-xs ${
                        isListening ? 'bg-danger text-white border-danger' : ''
                      }`}
                    >
                      {isListening ? (
                        <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Mic className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      )}
                      <span>{isListening ? 'تحدث الآن...' : 'انطق المثال'}</span>
                    </button>
                  </div>

                  {evalResult ? (
                    <p className="text-xs font-bold text-primary">
                      <bdi dir="ltr">{evalResult.accuracyPct}%</bdi> —{' '}
                      {evalResult.feedbackAr}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Ready-to-Speak Work Templates */}
      <section
        aria-label="قوالب جمل جاهزة لشغلك"
        className="studio-card p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-ink">
              ٣) جمل جاهزة تستخدمها فوراً في التداول والبرمجة والسيرفرات
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              استمع بصوت المعلمة ثم اختبر نفسك نطقاً أو مع المعلم الذكي AI.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredTemplates.map((tpl) => (
            <article
              key={tpl.id}
              className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-primary">
                  {tpl.scenarioAr}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(tpl.templateEn)}
                  className="studio-btn py-1 px-2.5 text-xs"
                >
                  <Volume2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>اسمع الجملة</span>
                </button>
              </div>
              <p dir="ltr" className="text-sm font-bold text-ink font-latin">
                {tpl.templateEn}
              </p>
              <p className="text-xs text-ink-muted">{tpl.meaningAr}</p>
              <p className="text-[11px] text-primary font-semibold">{tpl.phoneticAr}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 4: Verified Work & Percentages YouTube Videos */}
      <section
        aria-label="فيديوهات يوتيوب مختارة للنسب ومجالات الشغل"
        className="studio-card p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-ink flex items-center gap-2">
              <Film className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>٤) فيديوهات يوتيوب موثّقة للنسب المئوية والتداول والبرمجة والـ AI</span>
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted">
              موارد اختيارية عالية الجودة تفتح مباشرة داخل استوديو الفيديو دون التأثير على مسارك من الصفر.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {workResources.map((res) => (
            <article
              key={res.id}
              className="rounded-2xl border border-border-hairline bg-surface-muted/40 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="studio-badge bg-primary-tint text-primary border-primary-border">
                    {res.channel}
                  </span>
                  <span className="text-ink-subtle tabular-nums">
                    <bdi dir="ltr">{res.estMinutes}m</bdi>
                  </span>
                </div>
                <h4 className="text-sm font-extrabold text-ink">{res.titleAr}</h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {res.descriptionAr}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenResourceInStudio(res.id)}
                  className="studio-btn studio-btn-primary py-1.5 px-3 text-xs flex-1"
                >
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>فتح في الاستوديو</span>
                </button>
                {res.linkedQuizId ? (
                  <button
                    type="button"
                    onClick={() => onOpenQuiz(res.linkedQuizId!)}
                    className="studio-btn py-1.5 px-3 text-xs"
                  >
                    <GraduationCap className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    <span>الاختبار</span>
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
