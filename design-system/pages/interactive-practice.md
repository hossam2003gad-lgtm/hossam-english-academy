# Page Override: Interactive Learning Studios & Question Flows

> **SCOPE:** `src/components/EnglishQuestionHeader.tsx`, `src/components/QuizEngine.tsx`, `src/components/LessonPlayerModal.tsx`, `src/components/TypingSpeedLab.tsx`, `src/components/YouTubeStudio.tsx`
> **Inherits:** [design-system/MASTER.md](../MASTER.md)

---

## 1. `EnglishQuestionHeader.tsx` — English-First Prompt Hierarchy

### Required Override Spec
1. **Question Frame & Number Pill:**
   - Render `questionNumberLabel` (e.g. `Q1.`) as a crisp inline badge (`rounded-md bg-primary-tint text-primary border border-primary-border px-2 py-0.5 text-xs font-extrabold tabular-nums`) rather than bare text.
   - Set primary question reading scale to `text-base sm:text-lg` (or `text-sm sm:text-base` when `compact={true}`) in `font-latin` (`dir="ltr"`, `leading-relaxed`).
2. **Helper Action Bar Ergonomics:**
   - Give `قراءة السؤال`, `شرح بالإنجليزية`, and `شرح بالعربي` **`min-h-[40px]`** (`sm:min-h-[40px]`, `min-h-[44px]` on primary read/helper triggers where layout permits) with logical `gap-2` (`8px`) spacing, explicit `aria-expanded` cues, and distinct visual contrast between neutral (`studio-btn-ghost` or bordered surface) and expanded (`is-selected`) states.
   - **Keep exact button/label strings untouched:** `قراءة السؤال`, `شرح بالإنجليزية`, `شرح بالعربي`, `English Explanation:`.

---

## 2. `QuizEngine.tsx` — Selector Strip, High-Contrast Locks & Touch Targets

### Required Override Spec
1. **Quiz Selector Strip (`data-tour="quiz-selector-strip"`):**
   - Apply `.studio-scroll-strip` + `snap-x snap-mandatory` (`snap-start` on each quiz card) with `px-1 py-1.5` breathing room so focus rings & active borders never get clipped at scroll edges.
   - Give cards consistent height (`min-h-[104px]`), crisp active border + check indicator badge (`CheckCircle2`), and `min-w-[15rem] sm:w-64`.
2. **Locked Sequential Question Pills (`2🔒..N🔒`):**
   - Remove `opacity-60` and `text-ink-subtle` on locked pills (`isLockedPill`).
   - Use sharp high-contrast lock pill styling: `bg-surface-muted text-ink-muted border-dashed border-border-strong cursor-not-allowed` (≥ 6.3:1 contrast) with crisp `<Lock>` icon and `min-h-[40px] min-w-[44px]` hit target.
3. **MCQ Options & Feedback Banners:**
   - Enforce **`min-h-[48px]`** on all MCQ option buttons with styled A/B/C/D letter badges (`h-9 w-9 rounded-lg border`).
   - When `answered`, replace `opacity-70` on unselected options with clean `bg-surface-muted/60 border-border-hairline text-ink-muted` so options remain readable while checking explanations.
   - Enforce `min-h-[44px]` on `السؤال السابق`, `السؤال التالي`, and `إنهاء وحفظ النتيجة`. Preserve ALL existing strings (`Q1.`, `السؤال التالي`, `السؤال 2 مقفول`, `إنهاء وحفظ النتيجة`).

---

## 3. `LessonPlayerModal.tsx` — 4-Step Stepper Clarity & Symmetrical Layout

### Required Override Spec
1. **4-Step Stepper Header (`data-tour="lesson-stepper-tabs"`):**
   - Remove washed-out disabled opacity on locked Steps 2/3/4 (`data-locked="true"`): rely on upgraded `.studio-btn:disabled` (or `.studio-card-locked` styling: `bg-surface-muted text-ink-muted border-dashed border-border-strong`, `opacity: 1`) so locked step names remain 100% legible (≥ 6.3:1).
   - Add visual connector/number rhythm across the 4 tabs (`min-h-[44px]`, responsive `grid grid-cols-2 lg:flex` or clean `flex-wrap gap-2` so mobile 375px doesn't create awkward orphan tabs).
2. **Step 1 Rule, Mistake vs Correct Comparison & Vocab Cards:**
   - Ensure the Mistake (`❌`) vs Correct (`✅`) comparison grid (`grid-cols-1 sm:grid-cols-2 gap-3`) uses equal-height cards (`flex flex-col justify-between`) and `min-h-[40px]` listen button.
   - Give Vocab audio buttons, TapBuilder word tiles, AudioMatch option cards, Speaking Mic buttons, and Dictation controls **`min-h-[44px]`** (or `min-h-[40px]` for dense inline word tiles with `gap-2`).
   - Keep A–Z Explorer buttons (`grid-cols-4 sm:grid-cols-6 md:grid-cols-9`) at `min-h-[48px]` with ≥ `11px` phonetic text (`text-[11px]`).
3. **Footer Affordance (`data-tour="lesson-step-footer"`):**
   - Make footer sticky at bottom (`sticky bottom-0 z-10 backdrop-blur-sm bg-surface/95`) in modal and clean framed bar in page mode, with `min-h-[44px]` Prev/Next buttons and clear `nextHintAr` requirement indicator (`text-xs font-bold text-warning-hover`).
   - **Preserve ALL `data-tour` attributes and exact Arabic labels:** `صفحة الدرس`, `1 / 12`, `الشرح المبسط`, `مستكشف الحروف التفاعلي`, `العودة للدروس`, `الخطوة التالية`, and NEVER reintroduce `'تأكيد سريع بدون اختبار'`.

---

## 4. `TypingSpeedLab.tsx` & `YouTubeStudio.tsx` — Mobile Ergonomics & Readability

### Required Override Spec (`TypingSpeedLab.tsx`)
- Raise KPI metric sublabels (`WPM`, `صحيح`, `حروف`) and virtual keyboard shift hints from `8px–10px` to readable `11px–12px` (`text-xs` / `text-[11px]` with `text-ink-muted` instead of faint `opacity-70`).
- Wrap QWERTY keyboard (`data-tour="typing-keyboard"`) in `.studio-scroll-strip` so `375px` mobile viewports scroll smoothly inside the card without breaking document width (`scrollWidth <= clientWidth`).
- Ensure `جولة تعليم الكيبورد`, category filters, `إخفاء الكيبورد (اختبار الحفظ)` / `إظهار الكيبورد الملوّن`, and lesson selector cards meet `min-h-[44px]` touch comfort. Preserve ALL `data-tour` and `aria-label` attributes.

### Required Override Spec (`YouTubeStudio.tsx`)
- Replace `opacity-65` on out-of-slice playlist items (line 1621) with neutral high-contrast `bg-surface-muted/70 border-dashed border-border-strong text-ink-muted` + `خارج الحد الحالي` badge.
- Apply `.studio-scroll-strip` + `snap-x` to the horizontal video resource selector cards strip; keep consistent card height.
- Raise video comprehension option buttons, `الكتب والملفات المجانية` / `تمت القراءة` buttons, and library switches (`data-tour="studio-library-tabs"`) to `min-h-[44px]` on mobile with `text-xs` minimum readability.
- Preserve ALL `data-tour` attributes, ARIA labels, `إخفاء الكيبورد` / `إظهار الكيبورد الملوّن`, `الكتب والملفات المجانية`, `تمت القراءة`, and post-video comprehension checks.
