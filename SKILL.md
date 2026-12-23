---
name: mcui
description: >-
  Unified UX/UI Skill Pack & Audit Standard (MCUI Modular + Probe Edition).
  Routes upstream child playbooks (Product/Trust Discovery, Visual Taste &
  Anti-Slop, Figma/MCP-to-Code, Motion & Interaction Craft) and enforces the
  4-layer hidden UI hunter, automated DOM geometry probe, and evidence-based
  audits across configurable viewport profiles (320-2560px): dashboards,
  tables, charts, forms, settings, overlays, AI chat, WCAG 2.2 AA, and
  multi-script/IME/RTL.
---

# Mod Craft UI — UX/UI Skill Pack (Modular + Probe Edition)

Unified UX/UI parent hub combining four optional child playbooks for thinking and building with MCUI's mandatory hidden-surface hunting, automated geometry probing, and evidence-based audit gate.

## UX/UI Pack Router (Load Only What the Task Needs)

MCUI remains the **single mandatory audit and release gate** for all UI work. Load child playbooks under `references/pack/` only when the task includes that phase:

- **`references/pack/mcui-01-product-trust-discovery.md`** — Load *before* scoping a new feature or AI capability (AI value filter, Trust vs dark patterns, Continuous Discovery, support mining, adaptive UX, POUR legal framing).
- **`references/pack/mcui-02-taste-visual-direction.md`** — Load *before* styling a new screen, redesign, or fixing an AI-generated look (pre-build taste lock, `60/30/10` + blur test, tinted neutrals, OKLCH gradients, space-over-borders, type ratio).
- **`references/pack/mcui-03-figma-mcp-workflow.md`** — Load when working across Figma, Design Systems, MCP, Figma Make / Stitch, or design-to-code handoff (auto-layout prep, `@` component refs, 3-variant exploration, drift checks).
- **`references/pack/mcui-04-motion-interaction-craft.md`** — Load when designing or coding transitions, micro-interactions, Figma Motion translation, or restrained SVG/3D/shaders (earning motion, choreography, easing consistency, static fallbacks).
- **`references/mcui-surface-modules.md`** — Load *only* the conditional Surface Modules (`A`–`F`) present in the target UI.
- **`references/mcui-gap-closure-rules.md`** — Load when the UI contains any Area 1–9 surface (form geometry/semantics beyond Module D, composite widgets, focus-affecting mutations, specialized editors/media/maps, charts/advanced tables, multilingual/bidi content, progress/timeouts/motion) and always for Full Compliance scoring. Holds the normative Requirement/Recommendation/Convention/UNVERIFIED separation, PASS/FAIL thresholds per Viewport Profile, probe false-positive guards, and the atomic Rule IDs (`MCUI-FM/VIS/NAV/KB/FOC/SRF/DAT/LOC/SYS/GOV/SEM`) that make the score denominator deterministic.

Keep tasks lightweight: for small bug fixes, table tweaks, or compliance audits on existing UI, skip `references/pack/*` and run MCUI directly.

## Prime Directives

1. **Project style wins on aesthetics; safety floors always win on usability.** Respect the target's design tokens, component library, CSS architecture, and brand voice. Never override accessibility, contrast, keyboard, or pointer/touch-ergonomics floors for layout preference.
2. **Decision-first, zero slop.** Name the screen's primary user decision and primary metric/action before styling or auditing. Cut decorative chrome that adds no meaning.
3. **Strict verdict honesty (measured evidence only).** Record every checked item as `PASS` (with measured DOM/code evidence), `FAIL` (with measured evidence + concrete fix), `UNVERIFIED` (blocked or static-only + exact blocking reason), or `N/A` (feature absent or outside active Viewport Profile + reason). Never count `N/A` or `UNVERIFIED` as `PASS`. Never mark keyboard, focus, touch, async, or click-to-reveal states `PASS` from static screenshots alone. Interaction-only criteria the probe cannot exercise (composite key maps, tooltip hover-bridge/Esc/persistence, post-delete focus, caption accuracy, timeout warnings) must be reported as `UNVERIFIED` / `UNVERIFIED_NEEDS_INTERACTION` from the probe's `manualRequired` list, never upgraded to `PASS` by a clean static scan.

---

## Workflow, Audit Depth & Viewport Profiles

### 1. Audit Depth
- **Standard (Default — Build / Review / PR):** Apply **Universal Craft Floor** + **4-Layer Hidden UI Hunter** + relevant modules from `references/mcui-surface-modules.md` + matching Areas 1–9 thresholds from `references/mcui-gap-closure-rules.md` (when those surfaces are present) + **5-Group Trigger Matrix** within the active **Viewport Profile**. Report concrete defects and the **Hidden Surface Manifest**.
- **Full Compliance / Release Sign-Off:** Evaluate all 7 audit domains within the active **Viewport Profile**, freeze a **Coverage Ledger** across routes × states × profile widths × themes × locales, complete the **4-Layer Hidden UI Hunter** (`inspected == inventoried`), run the viewport sweep from step 5 below (**Anchor + Inflection-Bound Sampling** when its fast-path gates pass, otherwise the fixed fallback lists), and compute `Score = PASS / (PASS + FAIL)` (reporting `N/A` and `UNVERIFIED` separately). Score with the atomic Rule IDs in `references/mcui-gap-closure-rules.md` §3: each Rule ID contributes at most 1 to its domain denominator (PASS if all instances pass, FAIL if >= 1 instance fails with all failing selectors listed); zero instances or profile exclusion is `N/A`; static-only evidence for an interaction rule is `UNVERIFIED`. Any `P0` `FAIL` or `UNVERIFIED` blocks sign-off regardless of score.

### 2. Viewport Profiles (Orthogonal to Audit Depth)
- **`Full` (Default — `320–2560px`):** Responsive web/apps across mobile, tablet, and desktop. Enforce both fine-pointer and coarse-pointer floors across their respective ranges.
- **`Desktop` (`1024–2560px` — Desktop-Only):** Fine pointer (`hover: hover`, `pointer: fine`) + full keyboard operability. Enforce `>= 24×24px` minimum pointer targets (WCAG 2.5.8 AA), `200%` browser zoom reflow from `1280px`/`1440px` without horizontal clipping, `40px` dense table support, `768px` short-laptop vertical clearance, and `1900–2560px` ultrawide containment. Mark sub-`1024px` breakpoints, `44–48px` touch targets, `16px` iOS auto-zoom input floors, mobile stacked tables (`< 700px`), bottom sheets, and `env(safe-area-inset-*)` as `N/A (Desktop profile)`.
- **`Mobile+Tablet` (`320–1024px`, plus `1366px` iPad Pro landscape):** Coarse pointer (`hover: none`, `pointer: coarse`) + orientation & iPad multitasking resilience. Enforce `48px` primary / `44×44px` minimum hit targets with `>= 8px` gaps across **all** widths up to `1366px`, zero hover-only actions, iPad Split View / Slide Over widths (`320px`, `507px`, `676px`), `100dvh`/`100svh` + virtual-keyboard clearance, `env(safe-area-inset-*)`, and `>= 16px` inputs. Keyboard rules still apply for external tablet keyboards. Mark `1440–2560px` ultrawide desktop rules and `40px` mouse-only dense presets as `N/A (Mobile+Tablet profile)`.

### 3. Mandatory Execution Sequence
1. **Declare scope & profile:** State **Audit Depth** (`Standard` | `Full Compliance`), **Viewport Profile** (`Full` | `Desktop` | `Mobile+Tablet`), input type (live DOM, source code, screenshots, or spec), and verification limits.
2. **Run Automated DOM Probe (when live DOM / browser tool is available):** Read `scripts/mcui-audit-probe.js` and execute `window.__runModCraftProbe({ profile })` at each anchor width to capture objective overflow, target-size (label-union aware, with the Desktop 24px spacing-circle exception), sticky-budget, diacritic-clipping, form-label, progressbar/img-alt/grouping semantics, and hidden-node metrics. Apply the probe's false-positive guards (gap-closure Area 9) and copy its `manualRequired` list into the report as `UNVERIFIED_NEEDS_INTERACTION`. From the first run, also read `details.responsivePlan` (MCUI-RESP-02: detected `@media` breakpoints, `@container` breakpoints, inaccessible-stylesheet count, `rigidSuspects`, `suggestedWidths` = anchors + breakpoint edges) and derive the width set per step 5 below; the plan is advisory and never suppresses a measured violation.
3. **Execute the 4-Layer Hidden & Conditional UI Hunter:** Enumerate and trigger all hidden, conditional, role-gated, and nested surfaces across anchor widths.
4. **Load Surface Modules & Edge-Case Payloads:** Read `references/mcui-surface-modules.md` and apply **only** the modules (`A`–`F`) present in the target UI, together with `references/mcui-gap-closure-rules.md` Areas 1–9 for the matching surfaces (its thresholds are normative where the two overlap; its UNVERIFIED numerics must be labeled Project Convention, never standards requirements). Read `assets/mcui-edge-case-payloads.json` when probing text/diacritic clipping, paste hygiene, or boundary counts.
5. **Format the final output strictly with the Report Template:** Read `assets/mcui-audit-report-template.md` and structure every audit verdict, score table, and Hidden Surface Manifest using that exact schema. Resolve design tradeoffs in order: Clarity → Consistency → Subtraction of chrome → Ergonomics → Progressive disclosure.

---

## Active 4-Layer Hidden & Conditional UI Hunter (Mandatory Before Scoring)

Never audit only the default rendered screen. Hunt, trigger, and log every conditional surface in the **Hidden Surface Manifest**:

1. **Layer 1 — Code & DOM Branch Discovery:**
   - *Source scan:* Locate conditional renders (`&&`, `? :`, `switch`, early `return null`), portals (`createPortal`, `<dialog>`, `[popover]`, overlay primitives), URL state (`?tab=`, `?modal=`, `?step=`), storage gates (`localStorage`/`sessionStorage` banners, tips, onboarding), and feature flags.
   - *Live DOM scan:* Inspect collapsed/hidden nodes (`[hidden]`, `[aria-hidden="true"]`, `[aria-expanded="false"]`, `[data-state="closed"]`, `display: none`, `visibility: hidden`, `opacity: 0`, off-canvas transforms) and non-ARIA click/state handlers across anchor widths (`Full`: `1440, 768–1024, 390` | `Desktop`: `1440, 1024, 2560` | `Mobile+Tablet`: `390, 768–820, 1024–1366`).
2. **Layer 2 — Data-Shape & Form-Branch Provocation:**
   - Trigger conditional fields ("Other" inputs, toggle/select sub-panels, wizard steps, cross-field & async uniqueness errors, file size/type rejection + retry, dirty-form unsaved guards).
   - Force boundary counts: `0` (first-run empty), `0` (filtered empty), `1` (singular copy + last-item/last-owner lock), `> pageSize` (pagination), overflow thresholds (`+N` chips, truncation tooltips, scroll fade masks, `Jump to latest`), and selection tiers (`1`, `N`, cross-page `Select all matching`).
3. **Layer 3 — Role, Permission, Quota & Lifecycle Gates:**
   - Probe roles (`Owner`, `Admin`, `Editor`, `Viewer/Read-only`, `Expired session`) and account states (pending/expired invite, trial/billing banner, quota reached, `429` rate limit, `409` edit conflict, partial widget failure, offline). Blocked controls must explain *why*—never silent dead clicks.
4. **Layer 4 — Depth 2–3+ Overlay & Sticky Compounding:**
   - Open nested layers inside overlays (Modal/Drawer → Select / Combobox / Datepicker / Tooltip / Confirm = Depth `2–3`). Verify zero parent `overflow` clipping, proper Top Layer / `z-index` order, focus-trap handoff + exact trigger restoration, `Esc` closing **only** topmost layer, and zero scroll-lock leak or scrollbar jump on close.

---

## Universal Craft Floor (Always Applies)

### 1. Visual System, Hierarchy & Anti-Slop
- **Focal hierarchy:** One dominant primary action or hero metric per region; lighter secondary roles (outline/ghost); consistent full-width button policy per breakpoint.
- **Tokens & dark mode:** Zero hardcoded hex values or magic `z-index`—use semantic tokens across light, dark, and `forced-colors`. Saturated accent `<= ~10%` of viewport. Dark mode uses near-black elevation layers (lighter = higher), avoids pure `#000`/`#FFF` glare, desaturates vibrating accents, and re-verifies nested contrast.
- **Spacing & optical geometry:** `4/8px` scale (`4` micro, `8` intra-group, `16` compact pad, `24+` section gap) owned by parent flex/grid `gap`; shared leading rails. Prefer whitespace/surface shifts over borders; subtle hairlines (`6–12%` opacity); borders `>= 3:1` on inputs/focus; shadows reserved for floating elevation. Concentric radii (`inner = max(0, outer - pad)`), pill `padding-inline` `1.5–2×` vertical, optically centered icon buttons, single icon family/stroke, explicit media `aspect-ratio` + `object-fit` + fallback.
- **Anti-slop:** No blue-purple glow blobs, no decorative chrome emoji, no redundant eyebrow repeating H1, no fake pulsing dots on static text, no endless idle animations, zero fabricated metrics/deltas/feeds.

### 2. Typography, Multi-Script, IME & Copy Integrity
- **Type & numeric discipline:** `<= 2` font families, `4–5` sizes/screen, weights `400/500/600/700`, heading steps `>= 1.25×`, body `14–16px` (`1.4–1.6` line-height), meta `>= 12px`, touch inputs `>= 16px`, measure `55–75ch`, no all-caps paragraphs. Right-align numeric columns with `tabular-nums`, consistent precision, explicit unit/period/timezone.
- **Overflow, multi-script & IME safety:** `min-width: 0` on flex/grid children, `overflow-wrap: anywhere` on user strings, middle-truncation for IDs/filenames/emails (copying raw value), tooltips only when truncated. Keep line-height `>= 1.35–1.5` and vertical padding sufficient so tall-diacritic scripts (Thai stacked marks `ที่`, `ผู้`, `ญี่`, Arabic, Vietnamese, CJK) never clip inside buttons, pills, badges, inputs, or dense rows. Allow `30–40%` i18n expansion, use CSS logical properties (`padding-inline`, `inset-inline-start`) + RTL mirroring, and guard `Enter`-to-submit/send with `!event.isComposing` (`keyCode !== 229`).
- **Plain language:** Single language per view (including placeholders, errors, ARIA); accurate plurals; zero mojibake/`U+FFFD`; zero raw enums/keys/model IDs; helper copy `<= 2` lines; consistent glossary (`Delete` vs `Remove`).

### 3. Accessibility & Ergonomics Floor (WCAG 2.2 AA)
- **Contrast & color independence:** `>= 4.5:1` normal text (including placeholders, muted meta, tinted badges); `>= 3:1` large text, icons, input borders, and focus rings. Never rely on color alone—pair with icons, text, underlines, or patterns (verify in grayscale).
- **Keyboard & semantics:** Full `Tab`/`Shift+Tab`/`Enter`/`Space`/`Esc`/Arrow operability in visual order; unclipped `:focus-visible` ring; skip link first; valid `html lang`; `header/nav/main/footer` landmarks; unbroken `h1→h2→h3`; explicit `<button type>`; descriptive links; `aria-hidden="true"` on decorative icons; `aria-live` for dynamic updates.
- **Profile pointer/touch & sticky floors:**
  - *Desktop (`1024–2560px`):* `>= 24×24px` targets, separated destructive actions, clean `200%` zoom reflow, zero horizontal overflow.
  - *Touch (`Mobile+Tablet` up to `1366px`, or `< 1024px` in `Full`):* `48px` primary / `44×44px` minimum hit targets + `>= 8px` gaps, `@media (hover: hover)` gating + visible touch actions, single-pointer drag alternatives, `100dvh`/`100svh`, `env(safe-area-inset-*)`, intact pinch-to-zoom, zero horizontal overflow down to `320px`.
  - *Sticky collision budget (all profiles):* Apply `scroll-margin-top`; when all sticky/fixed bars, bulk bars, banners, and virtual keyboard (`Mobile+Tablet`) or `768px` height (`Desktop`) are active simultaneously, `>= 50%` of viewport height must remain usable scrollable content.

### 4. Motion, Stability & Performance
- **Timing & motion:** Feedback `< 100ms`, perceived response `<= 400ms`, loaders gated `> ~300ms`. Animate `transform`/`opacity` only (`150–250ms` ease-out in, `120–150ms` out), `overscroll-behavior: contain` on overlays, scroll fade masks, `prefers-reduced-motion` support, zero `> 3Hz` flashing.
- **Layout, async & CWV stability:** Skeleton geometry matched (`CLS < 0.1`), `scrollbar-gutter: stable` (zero modal/tab width jump), stale async responses aborted/ignored on rapid switching, cold deep-link reloads + `Back`/`Forward` restoring exact state & scroll. Budgets: LCP `< 2.5s`, INP `< 200ms`, CLS `< 0.1`, zero console/404/hydration errors, `fetchpriority="high"` on hero, lazy below-fold media, `font-display: swap`.

---

## Verification, Domains & Reporting

### 5-Group Trigger Matrix (Scoped to Active Profile)
1. **Direct:** Click/tap, hover, real `Tab`/`Shift+Tab`/Arrows/`Esc` walk, right-click/long-press, IME composition + `Enter`, autofill (light+dark), paste with whitespace, shortcuts (`Cmd/Ctrl+K`, `?`).
2. **Sequence & state:** Selection (`1`, `N`, `Select all matching`), dirty exit guard, multi-step `Back`/refresh, cold deep-link reload, destructive confirm/Undo, role/quota switches.
3. **Data & overflow:** `0` (first-run vs filtered), `1` (singular + last-owner lock), `50+` (`+N`), `10k` rows, `120`-char unbroken token, tall-diacritic strings, extreme/negative/missing values.
4. **Network & transient:** `> 500ms` skeleton, rapid filter/tab race test, Slow 3G double-submit, `4xx`/`409`/`429`/`5xx`/partial failure/`30s` timeout/offline, toast hover-pause.
5. **Viewport & scroll sweep — Anchor + Inflection-Bound Sampling (MCUI-RESP-01/03):**
   - *Fast Path (live DOM, `responsivePlan.extractionComplete` with no `@container` breakpoints, `rigidSuspectCount === 0`, and no JS `matchMedia`/`ResizeObserver` width branches found in the Layer 1 source scan):* probe only `responsivePlan.suggestedWidths` — profile anchors (`Desktop` `1024, 1920` | `Mobile+Tablet` `320, 768` | `Full` `320, 768, 1440`) plus **both** edges of every detected `@media` breakpoint in range (`b-1` and `b`). Crowding/clipping peaks at a range floor and just before a breakpoint, reflow risk peaks just after one, so intermediate marketing widths inside a breakpoint-free range (`375, 390, 412, 820, 1280, 1366`) interpolate between tested edges and need no re-scrape. Record each skipped range in the Coverage Ledger as `N/A — fluid interpolation between tested widths X–Y; detected breakpoints [...]` — never silently omit it, and never claim the skip itself is a `PASS`.
   - *Targeted Escalation (`rigidSuspectCount > 0` or JS width branches found):* anchors + breakpoint edges as above, plus a measured probe of each flagged `rigidSuspects` selector (and each JS branch edge) at the profile floor and at every detected breakpoint edge. A rigid suspect clears only with measured evidence at those widths, never by interpolation.
   - *Full Compliance additions (the fast path never skips these):* `Mobile+Tablet` Split View `507, 676`; `Desktop`/`Full` ultrawide `2560` when main content has no `max-width` cap (otherwise the `1920` anchor is the cap check); `200%` zoom reflow; `768px`-height clearance on Desktop; portrait/landscape + virtual keyboard on `Mobile+Tablet`.
   - *Fallback (no live DOM, source/screenshot-only input, `inaccessibleStylesheetCount > 0`, or any `@container` breakpoints):* the fixed sweeps stay mandatory, because extraction cannot prove no untested width changes layout (`@container` also sizes to its component, not the viewport, so it can never justify skipping a viewport width; JS width branches are likewise invisible to CSS extraction): `Full` Standard `320, 390, 768, 1024, 1440` | Full `320, 360, 390, 676, 768, 820, 1024, 1280, 1440, 1900, 2048, 2560` (+ `200%` zoom); `Desktop` Standard `1024, 1280, 1440, 1920` | Full `1024, 1280, 1440, 1900, 2048, 2560` (+ `200%` zoom & `768px` height); `Mobile+Tablet` Standard `320, 390, 768, 820, 1024` | Full `320, 360, 390, 507, 676, 768, 820, 1024, 1366`. Any width in these lists that was not tested is `UNVERIFIED` with the blocking reason, never `PASS`.

### 7 Audit Domains & Severity
- **Domains:** `1` Visual System & Optical Geometry | `2` Navigation, Layout & Overlays | `3` Interactive Components & Hidden UI | `4` Forms, Data & Content Edge Cases | `5` Responsive, Viewport & Pointer Ergonomics | `6` Accessibility, Motion & Performance | `7` Governance, Privacy & Trust.
- **Severity:** **P0** (Overflow, `< 50%` sticky budget, broken/silent control, keyboard trap, clipped nested overlay, contrast/a11y blocker, IME/autofill data loss, destructive leak) | **P1** (Target `< 44px` touch / `< 24px` desktop, clipped text/diacritics, stale-async overwrite, mixed language, missing empty/error state) | **P2** (Cross-page drift, suboptimal `2560px` / Split View density, minor copy drift) | **Low** (Polish).

### Mandatory Audit Report Structure
1. **Audit Summary:** Scope, **Audit Depth**, **Viewport Profile**, input/probe limits, readiness verdict, domain health.
2. **Hidden & Conditional Surface Manifest:** `Surface / Branch | Hunter Layer (1–4) | Trigger | Max Depth | Profile Widths | Verdict & Measured Evidence` (`inspected == inventoried` in `Full Compliance`).
3. **Coverage & Score Table** _(Full Compliance)_: `Score = PASS / (PASS + FAIL)` per domain + overall, reporting `N/A` and `UNVERIFIED` separately.
4. **Prioritized Issues (`P0`–`Low`):** Domain, selector/file, viewport/profile/theme/locale, measured evidence, concrete fix.
5. **5-Group Trigger Coverage & Automated Probe Summary.**
6. **Top 3 Quick Wins.**
