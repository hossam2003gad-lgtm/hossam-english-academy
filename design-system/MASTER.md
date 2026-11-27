# Hossam English Academy — Design System Master File (`design-system/MASTER.md`)

> **HIERARCHICAL RETRIEVAL RULE:** When updating a specific component or page, first check `design-system/pages/<area>.md`.
> - Shell & Navigation (`HeaderStats`, `TodayWorkspace`, `LessonsDirectoryPage`, `ProfilePage`): see [design-system/pages/header-and-shell.md](./pages/header-and-shell.md)
> - Practice Studios (`EnglishQuestionHeader`, `QuizEngine`, `LessonPlayerModal`, `TypingSpeedLab`, `YouTubeStudio`): see [design-system/pages/interactive-practice.md](./pages/interactive-practice.md)
> - CLI raw reference generated via `ui-ux-pro-max`: [design-system/hossam-english-academy/MASTER.md](./hossam-english-academy/MASTER.md)

---

**Project:** Hossam English Academy (`english-interview-coach`)
**Stack:** React 19 + Vite + TypeScript + Tailwind CSS v4 + Lucide React + Driver.js (Arabic RTL `dir="rtl"` + English LTR `<bdi dir="ltr">` islands)
**Design Dials (`ui-ux-pro-max`):** Variance `5/10` (Balanced / Modern) | Motion `4/10` (Standard, Reduced-Motion Safe) | Density `6/10` (Standard)
**Resolved Aesthetic:** **Editorial Studio × Soft UI Evolution** — Calm scholarly warmth, crisp surface separation, accessible high contrast (WCAG 2.1 AA+), zero generic "AI purple/indigo" defaults.

---

## 1. Current UI/UX Audit Scorecard (`advanced-ui-ux-analysis`)

| Pillar | Weight | Score (0–100) | Rubric (/20) | Primary Bottlenecks Observed in Code |
| --- | :---: | :---: | :---: | --- |
| **1. Visual Hierarchy & Typography** | 20% | **68** | 13.6 | Header Row 1 competes with brand (`8` pills/buttons); single-line `truncate` chops Arabic titles in `TodayWorkspace`; tiny `8–11px` helper text (`TypingSpeedLab`, `ProfilePage`); `--space-*` scale unformalized in `src/index.css`. |
| **2. Navigation & Wayfinding** | 20% | **62** | 12.4 | Severe Row-1 cognitive overload (`8` items); Row-2 has `10` tabs in hidden-scrollbar track (`scrollbar-width: none`) with ~34px height; horizontal strips in `QuizEngine` & `YouTubeStudio` clip edge cards without snap/scroll affordances. |
| **3. Forms & Interaction States** | 20% | **71** | 14.2 | `.studio-input:focus` sets `outline: none` (fails Windows forced-colors/keyboard high-contrast); `.studio-card-interactive:focus-visible` lacks `outline`; compact pills/buttons (`py-1 px-2.5`, `py-1.5 px-3`) fall below `44px` mobile touch target. |
| **4. Data Density & Visualization** | 20% | **70** | 14.0 | Global chrome surfaces secondary engine telemetry (`Ava Natural`, `provider·model`, `محاكي الأيام`, `الإعدادات`); `ProfilePage` KPI cards vary in text wrap and its bucket bars lack `role="progressbar"`; `TypingSpeedLab` ergonomics panel pushes arena down on `375px`. |
| **5. Accessibility & Error Resilience** | 20% | **66** | 13.2 | Opacity masks on locked/disabled UI (`.studio-btn:disabled` `opacity: 0.52` on `--ink-subtle`, `TodayWorkspace` `opacity-60/65`, `LessonsDirectoryPage` `opacity-70`, `QuizEngine` `opacity-60/70`, `YouTubeStudio` `opacity-65`) crush text contrast to ~2.3:1–3.1:1 (< 4.5:1 AA). |
| **Overall Composite** | **100%** | **67** | **13.5** | **Target after fixes: ≥ 90 / 100 across all 5 pillars** |

---

## 2. Color Palette & Surface Tokens (Canonical Editorial Studio)

> **CRITICAL BRAND RULE (`frontend-ui-engineering`):** Do **NOT** replace the project's Warm Ivory & Deep Emerald palette (`#FAF8F4` / `#0E5A47`) with generic `ui-ux-pro-max` indigo (`#4F46E5`). Retain the existing semantic tokens in `src/index.css` and fix contrast & locked states strictly within this palette.

| Role | Token (`src/index.css`) | Hex | Contrast vs `--surface` (`#FFFFFF`) / `--surface-muted` (`#F3EFE6`) | Usage Rules |
| --- | --- | --- | --- | --- |
| Canvas | `--canvas` | `#faf8f4` | — | Root page background |
| Surface | `--surface` | `#ffffff` | — | Primary cards, inputs, popovers, modals |
| Surface Muted | `--surface-muted` | `#f3efe6` | — | Secondary containers, locked cards (solid, never opacity-faded), tab bar track |
| Surface Subtle | `--surface-subtle` | `#ebe5d8` | — | Progress bar tracks, recessed dividers |
| Ink (Primary Text) | `--ink` | `#16201d` | `16.3:1` / `14.1:1` | Headings, primary body copy, active titles, locked card titles |
| Ink Muted | `--ink-muted` | `#4a5853` | `7.2:1` / `6.3:1` | **Minimum safe color for disabled/locked text & secondary descriptions** |
| Ink Subtle | `--ink-subtle` | `#697671` | `4.6:1` / `4.0:1` | Use **only** on `--surface` (`#FFFFFF`) for large/12px+ metadata; **never** combine with `opacity-*` or place on `--surface-muted` for small text! |
| Primary | `--primary` | `#0e5a47` | `8.0:1` | Primary CTAs, active rings, focus rings, key accents |
| Primary Hover / Active | `--primary-hover` / `--primary-active` | `#0a4637` / `#08372b` | `10.5:1` / `12.6:1` | Hover and pressed fills |
| On Primary | `--primary-foreground` | `#faf8f4` | `7.7:1` on `--primary` | Text/icons inside primary buttons and active badges |
| Primary Tint / Border | `--primary-tint` / `--primary-border` | `#e7f3ef` / `#9fd0c2` | — | Selected states, active nav pill, rule cards |
| Warning / Hover | `--warning` / `--warning-hover` | `#b45309` / `#92400e` | `5.0:1` / `7.1:1` | Overdue strips, Arabic help panels; prefer `--warning-hover` for text on `--warning-tint` (`#fef3c7`) |
| Danger | `--danger` | `#b91c1c` | `6.4:1` | Errors, mistake boxes, destructive actions |
| Success | `--success` | `#15803d` | `5.1:1` | Completed states, verified lessons, mastered chips |
| Hairline / Strong Border | `--border-hairline` / `--border-strong` | `#e4ddd0` / `#cfc5b4` | — | Card outlines, dividers, dashed locked borders |
| Focus Ring | `--focus-ring` | `#0e5a47` | `8.0:1` | Universal `:focus-visible` `2px solid` outline |

### Locked & Disabled State Contract (Fixes WCAG AA Contrast Failures)
- **NEVER** dim text-bearing locked cards or buttons with `opacity-50`, `opacity-60`, `opacity-65`, `opacity-70`, or `.studio-btn:disabled { opacity: 0.52 }`!
- **Locked Cards (`.studio-card-locked`):**
  - Background: `var(--surface-muted)` (`#f3efe6`) or `#f7f4ec`
  - Border: `1px dashed var(--border-strong)` (`#cfc5b4`)
  - Title text: `var(--ink)` (`#16201d`) or `var(--ink-muted)` (`#4a5853`) — **≥ 6.3:1 contrast**
  - Lock indicator: explicit `<Lock>` icon + badge (`bg-surface text-ink-muted border-border-strong`) — never rely on faint color alone.
- **Disabled Buttons (`.studio-btn:disabled` / `[aria-disabled="true"]`):**
  - `opacity: 1;` (remove opacity dimming!)
  - `background-color: var(--surface-muted);`
  - `color: var(--ink-muted);` (`#4a5853` on `#f3efe6` = **6.3:1 AA+**)
  - `border: 1px dashed var(--border-strong);`
  - `cursor: not-allowed; box-shadow: none; transform: none;`

---

## 3. Typography & Bilingual RTL/LTR System

- **Arabic Primary (`--font-sans`):** `"Cairo", "Inter", system-ui, -apple-system, BlinkMacSystemFont, sans-serif` (already loaded in `index.html` weights 400–800).
  - `letter-spacing: 0` strictly on all Arabic headings, body, spans, labels, and buttons (`html`, `body`, `h1..h6`, `p`, `span`, `label`, `button`, `li`).
  - Line height: `1.45` for headings (`h1..h4`), `1.65–1.7` for Arabic body copy.
- **Latin/English Islands (`--font-latin` / `bdi` / `[dir="ltr"]` / `.ltr-isolate`):** `"Inter", "Cairo", system-ui, sans-serif`
  - `direction: ltr; unicode-bidi: isolate; letter-spacing: -0.01em;`
  - All numbers, scores, dates, CEFR levels (`A0 → B1`), and WPM counters MUST use `.tabular-nums` (`font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1;`) and `<bdi dir="ltr">` when embedded in Arabic sentences.
- **Type Scale & Minimum Readability Floor:**
  - `h1` (Header brand): `1rem` (`16px`) mobile → `1.125rem` (`18px`) sm+, `font-extrabold`
  - `h2` (Page section / Lesson hero title): `1.25rem` (`20px`) → `1.5rem` (`24px`), `font-extrabold`
  - `h3` (Card section heading): `1rem` (`16px`) → `1.125rem` (`18px`), `font-bold` / `font-extrabold`
  - Body / Prompt text: `0.875rem–1rem` (`14–16px`); English questions: `0.9375rem–1.125rem` (`15–18px`)
  - Helper / Badge floor: **Never go below `11px` (`0.6875rem`)**, and prefer `12px` (`text-xs`) for secondary metadata. Eliminate `8px–10px` micro-text (e.g., virtual keyboard shift labels, KPI sub-captions).
- **Arabic Title Wrapping:** Avoid single-line `truncate` on multi-word Arabic card/task titles where critical nouns get clipped; use `line-clamp-2 leading-snug` instead.

---

## 4. Spacing Rhythm, Radius Tiers & Elevation

Formalize `4px / 8px` spacing rhythm (`--space-*`, Density 6/10) and distinct corner-radius hierarchy in `src/index.css`:

### Spacing Tokens
| Token | Value | Usage |
| --- | --- | --- |
| `--space-1` (`--space-xs`) | `0.25rem` (`4px`) | Tight badge internal gaps, micro offsets |
| `--space-2` (`--space-sm`) | `0.5rem` (`8px`) | Minimum gap between adjacent touch targets (`gap-2`), icon-to-label gap |
| `--space-3` | `0.75rem` (`12px`) | Compact card padding / inner grid gaps |
| `--space-4` (`--space-md`) | `1rem` (`16px`) | Standard card padding on mobile (`375px`), form vertical rhythm |
| `--space-5` | `1.25rem` (`20px`) | Standard desktop card padding (`p-5`), grid column gap |
| `--space-6` (`--space-lg`) | `1.5rem` (`24px`) | Section-to-section stack gap (`space-y-6`), generous hero padding (`sm:p-6`) |
| `--space-8` (`--space-xl`) | `2rem` (`32px`) | Major page region separation |

### Border Radius Tiers (Avoid "Rounded-2xl Everything")
| Token | Value | Target Elements |
| --- | --- | --- |
| `--radius-sm` | `0.5rem` (`8px`) | Small inline chips, keyboard keys, close buttons |
| `--radius-md` | `0.75rem` (`12px`) | `.studio-btn`, `.studio-input`, nested callouts, tab pills |
| `--radius-lg` | `1rem` (`16px`) | `.studio-card`, `.hossam-driver-popover`, standard containers |
| `--radius-xl` | `1.25rem` (`20px`) | Hero cards, modals, primary workspace frames |
| `--radius-pill` | `9999px` | Strictly `.studio-badge` status pills and progress bars only |

### Shadows & Non-Shifting Hover
- `--shadow-card`: `0 1px 2px rgba(22, 32, 29, 0.05), 0 4px 14px rgba(22, 32, 29, 0.03)`
- `--shadow-card-hover`: `0 4px 12px rgba(22, 32, 29, 0.08), 0 10px 24px rgba(14, 90, 71, 0.06)`
- `--shadow-modal`: `0 20px 50px rgba(22, 32, 29, 0.18)`
- **Hover discipline:** Transition `border-color`, `background-color`, `color`, `box-shadow` (`150–220ms` ease). Keep `transform` subtle (`translate3d(0, -1px, 0)` or `translateY(1px)` on `:active`) and **never** resize borders/margins/scale on sibling-pushing elements (`scale(1.1)` only on isolated `z-10` virtual key targets).

---

## 5. Interaction, Focus Rings, Touch Targets & Scroll Strips

### WCAG 2.1 AA Keyboard Focus (`:focus-visible`)
- **NEVER use `outline: none` without a visible focus ring replacement.**
- Apply consistently to `.studio-btn`, `.studio-card-interactive`, `.studio-input`, and native `button`/`a`/`input`/`select`/`textarea`:
  ```css
  :focus-visible {
    outline: 2px solid var(--focus-ring);
    outline-offset: 2px;
    box-shadow: 0 0 0 4px rgba(14, 90, 71, 0.14);
  }
  ```
- Note: `.studio-input:focus` should use `:focus-visible` (or preserve `outline: 2px solid var(--focus-ring); outline-offset: 2px;` alongside `border-color: var(--primary)` and the soft glow) so keyboard Tab navigation and forced-colors mode always show a sharp border/outline.

### Touch Target & Gap Minimums (`375px` Mobile & Touch Parity)
- All primary actions, nav tabs, MCQ choices, step pills, and modal footer buttons must target **`min-h-[44px]`** (`2.75rem`) on interactive surfaces (or minimum `40px` for dense inline secondary toggles inside compact cards, with `min-h-[44px]` on mobile `< 640px` where possible).
- Maintain at least **`8px` (`gap-2`)** between adjacent interactive buttons/chips so mobile taps don't misfire.
- Every clickable element must carry `cursor: pointer` (and disabled controls `cursor: not-allowed`).

### Horizontal Scroll Strips (`.studio-scroll-strip`)
- Replace hidden-scrollbar or raw overflow containers in `HeaderStats` nav tabs, `QuizEngine` quiz selector, and `YouTubeStudio` resource switcher with `.studio-scroll-strip`:
  - `overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x proximity;`
  - Clean subtle thin scrollbar (`scrollbar-width: thin; scrollbar-color: var(--border-strong) transparent;` + 6px `::-webkit-scrollbar` track/thumb styling)
  - `padding-block: 0.25rem; padding-inline: 0.25rem;` so focus rings and card shadows never get clipped at scroll boundaries!

### Reduced Motion & Iconography
- Respect `@media (prefers-reduced-motion: reduce)` globally (`animation-duration: 0.01ms !important; transition-duration: 0.01ms !important;`).
- Prefer **Lucide SVG icons** (`lucide-react`) for all navigation, settings, lock, audio, and status controls. Avoid adding new structural emojis (`⚙️`, `🎨`) for UI controls.

---

## 6. CSS Logical Properties Enforcement (Zero RTL Bugs)

- Strictly use CSS logical properties in `src/index.css` and Tailwind logical classes in TSX:
  - `margin-inline`, `margin-inline-start` (`ms-*`), `margin-inline-end` (`me-*`) — **NEVER** `ml-*`, `mr-*`, `margin-left`, `margin-right`
  - `padding-inline`, `padding-inline-start` (`ps-*`), `padding-inline-end` (`pe-*`) — **NEVER** `pl-*`, `pr-*`, `padding-left`, `padding-right`
  - `inset-inline-start` (`start-*`), `inset-inline-end` (`end-*`) — **NEVER** `left-*`, `right-*`
  - `border-inline-start`, `text-start` / `text-end` — **NEVER** `text-left` / `text-right`

---

## 7. Pre-Delivery Verification Checklist

- [ ] No opacity-washed locked/disabled text (`opacity-50/60/65/70` removed from text containers); all readable text ≥ `4.5:1` contrast.
- [ ] Keyboard `Tab` shows crisp `2px solid var(--focus-ring)` outlines across buttons, interactive cards, inputs, tabs, and Driver.js popover controls.
- [ ] Header Row 1 calm & uncluttered (`3-zone` layout: Brand | Essential Status + Tour + Settings/Tools Drawer) with zero 8-pill collisions at `1440px`, `768px`, `390px`, and `375px`.
- [ ] All 10 navigation tabs, Lesson 1–4 stepper controls, MCQ options, and modal CTAs are comfortably tappable (`min-h-[44px]` where interactive) with `>= 8px` gap.
- [ ] Zero horizontal overflow (`scrollWidth <= clientWidth + 2`) across `1440x900`, `768x1024`, `390x844`, and `375x812`.
- [ ] Zero directional CSS violations (`RTL_VIOLATIONS: 0`).
- [ ] All existing `data-tour`, `aria-label`, Arabic copy labels, and automated Playwright/Vitest selectors preserved intact.
