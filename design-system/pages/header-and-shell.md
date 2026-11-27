# Page Override: App Shell, Header & Core Workspace Views

> **SCOPE:** `src/components/HeaderStats.tsx`, `src/components/TodayWorkspace.tsx`, `src/components/LessonsDirectoryPage.tsx`, `src/components/ProfilePage.tsx`
> **Inherits:** [design-system/MASTER.md](../MASTER.md)

---

## 1. `HeaderStats.tsx` — Calm 3-Zone Top Bar & Wayfinding Strip

### Problem
Row 1 currently packs **8 competing pills/controls** beside the brand (`CEFR + step`, `XP %`, `Ava voice`, `AI provider·model`, `cloud status`, `جولة إرشادية`, `محاكي الأيام`, `الإعدادات والمصادر`). Row 2 puts 10 tabs in an invisible-scrollbar strip (`scrollbar-width: none`) with short `py-1.5` hit targets.

### Required Override Spec
1. **Row 1 — 3-Zone Calm Top Bar:**
   - **Start Zone (Brand):** Sparkle icon + `<h1>` (`أكاديمية {displayName} لتعلم الإنجليزية`) + concise subtitle (`hidden sm:block`).
   - **End Zone (Essential Progress & Controls):**
     - `data-tour="header-status-pills"`: Keep compact essential telemetry **only**:
       1. Step + CEFR pill (`A0 · خطوة 1/12` with `<Lock>` icon when `strictStepLock`)
       2. Success & XP pill (`0% · 0 XP`)
       3. Subtle Cloud Sync status icon pill (`cloudStatusLabel`, compact on `375px`)
     - `data-tour="header-tour-launcher"`: Crisp `جولة إرشادية` button (`min-h-[40px]` desktop / `min-h-[44px]` mobile, `Compass` icon).
     - **Tools & Settings Popover Trigger (`"الإعدادات والأدوات ▾"`):** Toggle button (`aria-expanded`, `aria-haspopup="menu"`, `min-h-[40px] sm:min-h-[44px]`, showing warning dot/count badge if `hasOverdue`) opening a clean anchored dropdown/drawer panel housing:
       - Active Voice Studio indicator (`صوت المعلمة: Ava Natural` → opens `phonetics` tab)
       - Active AI Router indicator (`الموجّه: ...` → opens `onOpenAiInfo` or `ai` tab)
       - `محاكي الأيام` toggle (opens the existing collapsible Simulator + Delay drawer cleanly without cluttering Row 1!)
       - `الإعدادات والمصادر` trigger (`onOpenSetup`)
   - *Mobile (`375px`):* Wrap cleanly at most into 2 clean aligned rows with `gap-2` (`8px`), zero overflow (`scrollWidth <= clientWidth`).
2. **Row 2 — Tab Navigation (`data-tour="header-nav-tabs"`):**
   - Add `.studio-scroll-strip` for subtle scroll affordance and `scroll-snap-type`.
   - Give every `[role="tab"]` button **`min-h-[44px]`** (`py-2 px-3.5`) and `whitespace-nowrap`.
   - Preserve exact sliding active pill (`useLayoutEffect` RTL `offsetFromRight`) and **preserve ALL 10 exact tab labels unchanged**:
     `اليوم مع معلمك` · `الدروس` · `الكتب والفيديو` · `الاختبارات` · `مختبر الأصوات` · `الكتابة السريعة` · `شغلي والنسب %` · `المعلم الذكي AI` · `ملفي وساعاتي` · `الخطة الكاملة`.

---

## 2. `TodayWorkspace.tsx` — Clear Locked Contrast & 2-Line Arabic Titles

### Required Override Spec
1. **Eliminate Low-Contrast Opacity Masks:**
   - Prescription Trio cards 2 & 3 (when `step2Locked`): remove `opacity-60`; apply `.studio-card-locked` (`bg-surface-muted border border-dashed border-border-strong cursor-not-allowed`), keep title text `text-ink` / `text-ink-muted` (≥ 6.3:1), and show a crisp `مقفول` pill badge with `<Lock>`.
   - 4-Stage Teacher Roadmap (`up_next` stages): remove `opacity-65` and `text-ink-subtle`; apply `.studio-card-locked`, `text-ink` for `stage.titleAr`, and `text-ink-muted` for `"أكمل المرحلة السابقة أولاً"`.
2. **Replace Single-Line `truncate` on Arabic Titles:**
   - Hero Trio (`activeUnlockedLesson.ruleTitleAr`, `prescribedVideo?.titleAr`, `prescribedBook?.titleAr`) and Today's Tasks (`task.titleAr`): replace `truncate` with `line-clamp-2 leading-snug` so Arabic phrases stay meaningful.
3. **Touch Target & Spacing Polish:**
   - Secondary hero buttons (`كل الدروس (12)`, `ملفي وساعاتي`, `؟ شرح الشاشة`), task action buttons, and AI Brain presets: use `min-h-[40px]`–`min-h-[44px]` and `gap-2` (`8px`).
   - Preserve exact `aria-label` (`خطة معلمك الشخصي لحصة اليوم`, `العقل المفكر لتعديل الخطة بالذكاء الاصطناعي`), all `data-tour` attributes, and button text.

---

## 3. `LessonsDirectoryPage.tsx` — Step Hierarchy & High-Contrast Lock Cards

### Required Override Spec
1. **Replace `opacity-70` Wash:**
   - Locked lesson `<article>` cards (`!unlocked`): replace `opacity-70 bg-surface-muted/40` with `.studio-card-locked` (`bg-surface-muted/75 border-dashed border-border-strong`), `text-ink` for `lesson.titleAr`, and `text-ink-muted` on `bg-surface` for the `مقفول` badge.
2. **Card Scannability:**
   - Display a distinct step number circle (`1`..`12` in `h-8 w-8 rounded-full tabular-nums`) alongside the CEFR pill (`A0`, `A1`, `A2`, `B1`) and 1 clear status pill (`درسك الآن` / `متقن` / `مقفول`).
   - Enforce **`min-h-[44px]`** on the single primary CTA button (`افتح صفحة الدرس` / `مراجعة صفحة الدرس` / `يُفتح بعد الخطوة ...`) and `min-h-[40px]` on CEFR filter pills.
3. **Preserve Required Selectors & Copy:**
   - Keep `data-tour="lessons-directory-grid"`, `'الترتيب التسلسلي: إلزامي خطوة بخطوة'`, `'مقفول'`, `'افتح صفحة الدرس'`, and `'مراجعة صفحة الدرس'`.

---

## 4. `ProfilePage.tsx` — Balanced KPI Cards & Accessible Progress Bars

### Required Override Spec
1. **KPI Metric Card Alignment (4-card grid):**
   - Standardize card padding (`p-4 sm:p-5`), `flex flex-col justify-between gap-2`, align metric values (`text-lg sm:text-xl font-extrabold tabular-nums`) cleanly, and raise caption labels from `text-[11px] text-ink-subtle` to `text-xs text-ink-muted` (≥ 6.3:1 on `--surface`).
2. **Accessible Bucket Distribution Bars:**
   - Convert the 6 `BUCKET_META` bars to include `role="progressbar"`, `aria-valuemin={0}`, `aria-valuemax={100}`, `aria-valuenow={pct}`, `aria-label={bucket.labelAr}` (with clean `h-2.5` height and unified `space-y-3.5` rhythm).
3. **Scrollable Lists & Action Targets:**
   - Apply `.studio-scroll-strip` to the 12-lessons and 6-books scrollable lists; raise `فتح الدرس` / `علّم كمقروء` buttons to `min-h-[38px] sm:min-h-[40px]` with `text-xs`.
   - Keep exact strings intact: `'وقت المذاكرة الفعلي'`, `'توزيع ساعات ودقائق استخدامك للموقع'`, `'1 كتب'`, `'إعدادات الخطة والمزامنة'`.
