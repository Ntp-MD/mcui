# MCUI — Gap-Closure Rules, Areas 1–9 (Normative Rules + Atomic Checklist)

Load this file alongside `mcui-surface-modules.md` (A–F) whenever the target UI contains any Area 1–9 surface: form controls beyond basic labels, composite widgets, focus-affecting mutations, specialized editors/media/maps, charts/advanced tables, multilingual or bidirectional content, progress/timeout/motion systems, or whenever a Full Compliance sign-off is requested.

**Authority discipline (mandatory).** Separate legally normative accessibility requirements from platform ergonomics:

- **Requirement** — hard threshold. Anchored by WCAG 2.2 (W3C Recommendation, 5 October 2023; updated 12 December 2024) and WAI-ARIA 1.2 (W3C Recommendation, 6 June 2023). A FAIL here is a standards violation.
- **Recommendation** — design-system or expert guidance (Apple HIG, Material Design 3, GOV.UK Design System v5, USWDS v3, Nielsen Norman Group). FAIL is a craft defect, not a WCAG violation; severity follows the area block.
- **Common convention** — widespread practice with no single owning standard. Enforce only if the target project adopts it; say so in the report.
- **UNVERIFIED (explicit silence)** — authoritative specs publish no numeric constant. Never cite WCAG/APG/HIG/M3/GOV.UK/USWDS as mandating a number for these items; label them Project Convention or UNVERIFIED (see §4).

Viewport scoping: `Desktop` = 1024–2560px, fine pointer; `Mobile+Tablet` = 320–1366px, coarse pointer; `Full` applies each profile's rules in its own range (Mobile+Tablet rules below 1024px or on `pointer: coarse`, Desktop rules at >=1024px fine pointer).

---

## 1. Authoritative evidence, by gap area

### Area 1 — Form control geometry

- **Textarea rows.** Height must match expected response length. GOV.UK default is `rows="5"` (8 rows in long-question examples); USWDS textarea is 160px/10rem. A rigid 3-tier row bucket mapping is **Common convention**. Single-line answers must not use `<textarea>`. (GOV.UK v5 2024–2026; ONS 2025; USWDS v3 2024 — Recommendation.)
- **Auto-grow and resize.** Multi-line fields either auto-grow or keep fixed height; the unmodified browser `<textarea>` resize handle is user-agent exempt, but any **custom** drag splitter requires keyboard operation (WCAG 2.1.1) and a single-pointer non-drag alternative (WCAG 2.5.7). Maximum auto-grow cap in rows/vh before internal scroll: **UNVERIFIED** — silent across WCAG, APG, M3, HIG. (Requirement for custom resizers; UNVERIFIED for the cap.)
- **Input and button height.** WCAG 2.5.8 (AA): minimum target 24x24 CSS px, with a 24px-diameter spacing-circle exception (undersized targets pass if the circle centered on the target intersects no other target and none of their circles; inline targets in sentences are excepted). AAA floor is 44x44px (2.5.5). Apple HIG: 44x44pt touch (iOS/iPadOS), 28x28pt default macOS controls. Material Design 3: 48x48dp target, 40dp buttons, 56dp text fields, -4dp density steps. GOV.UK/USWDS web inputs: 40px. (Requirement: 24px AA floor + exception; Recommendation: 40–56px platform scales.)
- **Input icon clearance.** Clear buttons appear only when text is present. Interactive adornments must meet the active target floor and never sit under text. M3 icon glyphs are 20–24dp. An exact universal text-to-icon pixel gap is **UNVERIFIED**; the enforceable rule is zero overlap (1.4.12) plus padding-inline-start/end >= adornment width + internal gap. (Requirement: floor + non-overlap; Common convention: inner gap.)
- **Checkbox and radio groups.** The visual indicator may be smaller than the hit target if the `<input>` + `<label for>` union meets the floor. Related options require `<fieldset>` + `<legend>` (WCAG 1.3.1). M3: 18x18dp box inside a 48x48dp target. GOV.UK: 40x40px standard, 24x24px small. Wrapped item hints stay short and contain no links. (Requirement: semantics + floor; Recommendation: visual sizes.)

### Area 2 — Form semantics, input purpose, error recovery

- **Required vs optional.** All sources forbid relying on color alone (1.4.1) or a note at the top of the form alone; programmatic state is required (`required` on the input, WCAG 3.3.2/1.3.1). Marker text contrast >= 4.5:1, symbol >= 3:1. NN/g 2019 recommends marking every required field; GOV.UK marks only optional fields — see conflict resolution in §4. (Requirement: programmatic + non-color; Recommendation: marker convention.)
- **Error and hint wiring.** Show errors after interaction/submit, keep user input intact (3.3.1/3.3.3), set `aria-invalid="true"` (4.1.2), and append the error ID to `aria-describedby` alongside the hint ID so both are announced. GOV.UK Error Message v5; USWDS Text Input v3. M3 reserves >= 20dp between fields to prevent error-message layout shift. (Requirement: wiring; Recommendation: timing and spacing.)
- **Autocomplete and inputmode.** Fields collecting data about the **current user** must use valid HTML autofill tokens (WCAG 1.3.5; 53 tokens in the HTML/WCAG appendix, scoped strictly to the current user). Non-quantity digit strings (OTP, PIN, ID, card) use `type="text" inputmode="numeric"`, never `type="number"`, and never split numbers across boxes without paste support. (Requirement: autocomplete for the user's own data, via 1.3.5; Recommendation: inputmode pattern.)
- **Character count.** Prefer soft over-limit validation with a remaining/overage counter over hard `maxlength` truncation, so users can paste and edit. Wire the counter below the field via `aria-describedby`; announce via `aria-live="polite"` only when typing pauses, not per keystroke (4.1.3). A reveal threshold such as `data-threshold="75"` (show counter at >= 75%) is a GOV.UK-style **Recommendation**. (GOV.UK Character Count v5.)
- **File upload.** The dropzone progressively enhances `<input type="file">`: keyboard-focusable trigger, single-pointer non-drag activation (2.1.1/2.5.7), upfront type/size hints, selected-file listing with a Remove button. Cancel during multi-second async upload is a **Common convention** (no WCAG timer rule).

### Area 3 — Composite widget keyboard and pointer patterns

- **Combobox and listbox.** One Tab stop per composite; popup/chevron are excluded from Tab. Arrows navigate, Enter selects, Esc closes the popup while keeping focus on the combobox, Home/End jump within the listbox (APG), active option carries `aria-selected="true"`. Maximum visible popup rows/px height: **UNVERIFIED** in WCAG/APG — require viewport containment and internal scroll instead. (WAI-ARIA 1.2 roles/states: Requirement; APG key map: Recommendation.)
- **Date and time pickers.** Prefer typed inputs for known dates (GOV.UK Date Input v5). Calendar dialogs use `role="dialog"` + `role="grid"` with roving tabindex, `aria-live="polite"` month/year header, arrows = day/week, Home/End = week bounds, PageUp/PageDown = month, Shift+PageUp/PageDown = year (APG Date Picker, Aug 2025). (Recommendation: APG grid keys; Requirement: 2.1.1 keyboard operability.)
- **Composite widgets generally.** Tabs, Toolbar, Menu, Tree, Grid use roving tabindex or `aria-activedescendant` (exactly 1 Tab stop). Sliders support Arrows, Home/End, optional PageUp/PageDown, and `aria-valuetext` when the value needs formatting. Accordion headers are `<button aria-expanded>`. (APG patterns: Recommendation; WCAG 2.1.1/4.1.2: Requirement.)
- **Segmented and switch.** M3 segmented buttons hold 2–5 segments at 40dp height (48dp target); above 5, or on narrow overflow, switch to chips/select. M3 switch: 52x32dp track (16/24/28dp handle), external label, zero text inside the track, instant effect. (Material Design 3, May 2025 et seq. — Recommendation. Note M3 Expressive, May 2025, superseded segmented buttons with Connected Button Groups; the profile rule below is what matters, not the component name.)
- **Tooltips.** Hover/focus tooltips must be **Dismissible** (Esc closes without moving focus), **Hoverable** (pointer can cross from trigger into tooltip without it vanishing), and **Persistent** (no auto-hide timer while hovered/focused) — WCAG 1.4.13, fails F95/F114. M3 touch long-press tooltips hide ~1500ms after release and must never carry essential mobile information. (Requirement: 1.4.13 on hover/focus; Recommendation: touch behavior.)

### Area 4 — Focus transitions, obscuration, spacing, voice labels

- **Focus after deletion/mutation.** Deleting an item moves focus to the next/previous item or the empty-state CTA — never to `<body>`. Non-modal async/bulk bars must not steal focus. Failed submit moves focus to the Error Summary (`tabindex="-1"`) or the first invalid field (GOV.UK). SPA route changes update `<title>` and move focus to `<h1>`/`<main tabindex="-1">`. Anchored by 2.4.2, 2.4.3, 3.2.1, 4.1.3. (Requirement: no context change on input, status messages, logical order; Recommendation: exact delete/SPA target.)
- **Focus not obscured.** SC 2.4.11 (AA): a focused component must not be 100% hidden behind sticky bars/banners; SC 2.4.12 (AAA) requires 100% visible. Verify with `scroll-padding-top/bottom` >= sticky bar heights and a live Tab walk using `elementFromPoint`. In Mobile+Tablet/Full, focusing an input must also clear the virtual keyboard (`window.visualViewport`).
- **Text spacing.** SC 1.4.12 (AA): layout must survive line-height 1.5x, paragraph spacing 2x, letter-spacing 0.12x, word-spacing 0.16x with zero clipped or overlapping text.
- **Label in name.** SC 2.5.3 (A): the computed accessible name must contain the visible label text (substring, normalized for whitespace/case, preferably at the start of the aria-label) so voice-control users can speak what they see.

### Area 5 — Complex and missing surfaces

- **Code/rich editors.** An editor capturing Tab for indentation must document a keyboard escape (Esc then Tab, or Ctrl+M) so page Tab navigation is never trapped (2.1.2 — No Keyboard Trap).
- **Schedulers, kanban, maps.** Every drag gesture needs a single-pointer non-drag equivalent covering 100% of drag actions (2.5.7) plus full keyboard operation (2.1.1): edit-time dialog, "Move to..." menu with `aria-live` announcement, keyboard +/- zoom and pan buttons or a searchable pin list.
- **Media.** Prerecorded video with audio: captions (1.2.2), audio description where visual-only meaning exists (1.2.5). Live video: captions (1.2.4). Audio autoplaying > 3s must be mutable/pausable via a top-level control (1.4.2). All player controls keyboard-operable and sized to profile floors.
- **Print.** `@media print` numeric geometry (margins, sizes) is **UNVERIFIED** in WCAG 2.2. Qualitative hygiene only: hide nav/sidebar/sticky/toast chrome, expand viewport-locked scroll containers, dark text on white, `break-inside: avoid` on key cards/rows. (Common convention.)

### Area 6 — Charts and advanced tables

- **Chart equivalents.** Every chart needs a short accessible summary (`role="img"` + label naming title/metric/trend) **and** a complete data table or structured text equivalent with the exact series values (1.1.1; W3C WAI Complex Images). Non-color series differentiation (dashes/markers/patterns/direct labels). Live charts need a Pause control (2.2.2, 0s threshold) and must not spam `aria-live` per tick.
- **Chart axes at 320px.** Exact tick-count cap and minimum SVG font size at 320px: **UNVERIFIED**. WCAG requires 4.5:1 contrast and reflow at 320 CSS px without clipping or document-level horizontal scroll. Judge collision/clipping directly; dynamic tick thinning and horizontal labels are the usual fix.
- **Advanced tables.** Column hide/reorder/resize must work by keyboard + single pointer (Columns menu, Move Left/Right buttons, splitter keys — 2.5.7 + APG Window Splitter/Grid), updating `aria-colcount`/`aria-colindex` when virtualized. Expandable rows use `<button aria-expanded>` in a cell (or `treegrid`). Inline edit follows APG Grid (Enter/F2 edit, Esc cancel and restore cell focus, `aria-readonly` on locked cells). Sticky first column maximum width % at 320px: **UNVERIFIED** (Common convention: <= 40–45% so the scrollable region stays readable). (Requirement: data equivalent, pause, non-drag; UNVERIFIED: tick/pin numerics.)

### Area 7 — Media, locale, and bidi

- **Alt decision tree.** 100% of `<img>` carry an `alt` attribute: `alt=""` (or `aria-hidden="true"` on `<svg>`) when purely decorative or redundant to adjacent link text; action/destination alt on standalone functional images; concise meaning alt on informative photos; verbatim words on permitted logo/text images; short alt + long description/table for complex diagrams (1.1.1; W3C WAI Images Tutorial). Missing `alt` reads the filename — FAIL.
- **Responsive media.** Raster content images declare intrinsic `width`/`height` (or CSS `aspect-ratio`) and `srcset`/`sizes` (naturalWidth <= 2x renderedWidth x devicePixelRatio). Declaration failures are P2 craft defects.
- **Language of parts and locale formatting.** Foreign passages/quotes/options carry a valid BCP 47 `lang` (3.1.2). Numbers/currencies/dates format via locale-consistent rules (`Intl`), with explicit currency codes in multi-currency views.
- **Bidi isolation.** Dynamic/user strings (names, filenames, comments, search queries) render inside `<bdi>` or `dir="auto"`; structured LTR tokens (emails, URLs, phone numbers, IDs, signed amounts) carry `dir="ltr"` with `unicode-bidi: isolate`; free-text inputs support `dir="auto"` in multi-script apps. (Requirement: alt, lang of parts; Recommendation: `<bdi>`/`dir="auto"` hygiene, W3C I18N.)

### Area 8 — Progress, timeouts, motion

- **Progressbar semantics.** Every `<progress>`/`[role="progressbar"]` has a non-empty accessible name; determinate bars expose numeric `aria-valuenow` within `[aria-valuemin, aria-valuemax]` (plus `aria-valuetext` for stage/unit context); indeterminate bars omit `aria-valuenow`. (WAI-ARIA 1.2; 4.1.2.)
- **Timeouts.** SC 2.2.1 (AA): sessions under 20 hours (non-real-time, non-essential) must warn >= 20 seconds before expiry and allow extension >= 10x, via an accessible `role="alertdialog"` prompt operable by keyboard. SC 3.3.7: do not require re-entering already-submitted data after re-authentication. Draft persistence across re-auth is a Recommendation at AA (AAA under 2.2.5).
- **Motion and auto-moving content.** Content moving > 5s requires a persistent Pause/Stop/Hide control (2.2.2); auto-updating content has a 0s threshold — pause is required from the start. Hover/focus-only pause does **not** satisfy 2.2.2. Flashes <= 3 per second (2.3.1). `@media (prefers-reduced-motion: reduce)` halts auto-rotation (2.3.3 is AAA; treat as Recommendation at AA where projects adopt it).

### Area 9 — Automated DOM probing and false-positive guards

~37.5% of WCAG 2.2 A/AA criteria are fully automatable; the rest require assisted or manual keyboard/pointer/AT verification (W3C WCAG-EM/Test Rules; USWDS accessibility tests). Static scanners pass keyboard-dead `<div>` widgets with 0 errors. The probe therefore has six mandatory guards:

1. **Hidden native inputs under styled labels.** USWDS/GOV.UK position native inputs off-screen or `opacity: 0` under custom 40x40px labels. Never judge `input.getBoundingClientRect()` alone: compute the bounding **union** of the input, all `input.labels`, and any `label[for=id]`/wrapping label. If the union meets the floor, PASS.
2. **`innerText` traps.** `innerText` is `""` on `<input>`/`<textarea>` (use `.value || .placeholder`), includes ligature text from unhidden icon fonts, and ignores `aria-label`, `aria-labelledby`, and `alt`. Strip `[aria-hidden="true"]` subtrees before reading visible text, and compute the accessible name via the chain aria-labelledby -> aria-label -> `<label>`/alt -> visible subtree.
3. **24px spacing-circle exception (Desktop only).** Before FAILing an 18–23px desktop target, test whether a 24px-diameter circle centered on it intersects any adjacent target box or another undersized target's circle, or whether the target is `display: inline` inside a sentence. Do not apply this exception to the 44px Mobile+Tablet floor.
4. **Scroll containers are not clipped text.** Only flag vertical clipping when `overflowY` is `hidden`/`clip`; skip `<textarea>`, `<select>`, `[contenteditable]`, and scrollable regions (`overflow: auto/scroll`). Tall-diacritic clipping inside single-line buttons/badges remains flaggable.
5. **Autocomplete context.** Never auto-FAIL a missing autocomplete token on third-party-data forms (e.g., CRM "Create Contact"). Emit `ASSISTED_CHECK` unless the form context is auth, profile, settings, or checkout.
6. **Static zero-defect illusion.** For composite keyboard maps, 1.4.13 hover-bridge/Esc behavior, post-delete focus, caption accuracy, and timeout warnings, the probe emits them under `manualRequired` as `UNVERIFIED_NEEDS_INTERACTION` until a live keyboard/pointer/timer exercise runs. They block Full Compliance sign-off when P0-capable.

---

## 2. PASS/FAIL thresholds by area (skill-ready)

**Area 1 — Form control geometry.** Desktop: hit box >= 24x24px or passes the 2.5.8 circle exception; FAIL below without exception. Mobile+Tablet: hit target >= 44x44px (48px primary actions), >= 8px gaps, input font-size >= 16px. Textarea: explicit initial rows (5 baseline; short/medium/long tiers are convention), native resize or auto-grow without clipping under 1.4.12; FAIL on `resize: none` + fixed height clipping multi-line input, or mouse-only drag resizer. Adornments: padding-inline >= adornment width + gap, clear button hidden when value empty, adornments meet profile floors. Checkbox/radio: indicator inside label, input+label union meets floor, sets of >= 2 in `fieldset`+`legend` (or radiogroup/group + `aria-labelledby`), hints link-free and wired via `aria-describedby`. Severity: P0 unlabeled group / drag-only resizer trap; P1 hit union below floor, text under icon, touch font < 16px; P2 inconsistent sibling heights.

**Area 2 — Form semantics.** Required/optional: one consistent site convention, markers >= 4.5:1 text / >= 3:1 symbol, `required`/`aria-required` in 1:1 sync with visuals, never color-only. Validation: pristine fields have no `aria-invalid="true"`; after blur/submit, failed fields set it, preserve `.value`, and show `aria-describedby="hint-id error-id"` with visible error text. Autocomplete: current-user fields carry valid 1.3.5 tokens in auth/profile/settings/checkout contexts; third-party records use `autocomplete="off"` or omit identity tokens; digit codes use text+`inputmode="numeric"`. Character count: counter below field via `aria-describedby`, soft over-limit allowed, debounced `aria-live`. File upload: keyboard + single-pointer trigger, upfront type/size in hint, filename list with Remove, Cancel on long uploads. Severity: P0 drag-only upload, wiped input, unlabeled error; P1 missing autocomplete in user contexts, `type="number"` on IDs/phones, overwritten `aria-describedby`, per-keystroke live spam; P2 hard `maxlength` on prose.

**Area 3 — Composite widgets.** Combobox/listbox: 1 Tab stop, popup excluded from Tab, Arrows/Home/End/Enter/Esc per APG, `aria-selected` on the active option, Esc keeps focus on the combobox. Date pickers: typed entry always available; calendar dialog+grid with the APG key map, polite live header, format hint, timezone label when timestamps cross zones. Tabs/toolbar/menu/tree/grid/slider: exactly 1 Tab stop (roving tabindex or `aria-activedescendant`), Arrow/Home/End support, `aria-valuetext` on sliders, accordion headers as buttons. Segmented: 2–5 items, no clipping/overflow at 320px, else chips/select; switch: `role="switch"` + `aria-checked`, external label, no text inside track, instant apply (never inside a batched Save form). Tooltips: Dismissible + Hoverable + Persistent; essential mobile hints never locked in hover/long-press. Severity: P0 inoperable picker/menu/grid, essential info hover-only on touch; P1 broken roving tabindex, 1.4.13 failure, 320px segmented overflow; P2 missing Home/End or PageUp/PageDown shortcuts.

**Area 4 — Focus, obscuration, spacing, voice.** Post-delete focus lands on next/previous item or empty CTA (`document.activeElement !== document.body`) with a polite confirmation; async/bulk bars never steal focus; SPA changes update `<title>` and focus `<h1>`/`<main>`; failed submit focuses Error Summary or first invalid. Focus-not-obscured: full Tab/Shift+Tab walk leaves 0 controls 100% covered (elementFromPoint on corners + center); `scroll-padding` >= sticky heights; virtual-keyboard clearance on touch profiles. Text spacing: injected 1.4.12 overrides cause 0 clipped/overlapping boxes. Label-in-name: visible text is a substring of the computed accessible name on every labeled control. Severity: P0 100% obscured focus, focus dropped to body, voice-control mismatch; P1 spacing clipping, SPA title/focus failures; P2 partial ring overlap with control still visible.

**Area 5 — Specialized surfaces.** Editors: toolbar role + 1 Tab stop, documented Tab escape, no trap. Scheduler/kanban/map/tree: every drag/pinch/right-click action has a keyboard + single-pointer equivalent at profile target sizes; status never color-only. Media: captions, audio description where needed, autoplay-audio control, keyboard-operable players. Print: chrome suppressed, containers expanded, legible contrast (P2). Severity: P0 editor trap, uncaptioned required video, >3s uncontrollable autoplay, drag-only kanban/scheduler/map; P1 right-click/hover-only actions on touch; P2 missing print hygiene.

**Area 6 — Charts and advanced tables.** Charts: `role="img"` summary plus an accessible HTML table or structured data text with exact values; non-color differentiation; live charts have Pause and no per-tick live spam. Axes at 320px: text unclipped, non-overlapping, >= 4.5:1 (font-size floor is convention, tick cap UNVERIFIED — judge collision directly). Tables: column hide/reorder/resize by keyboard + single pointer with `aria-colindex` sync when virtualized; expanders are real buttons; inline edit follows APG Grid; sticky column leaves the majority of 320px scrollable (ratio is convention). Severity: P0 chart with no text/table equivalent, unstoppable live chart, sticky column swallowing the viewport; P1 drag-only column ops, colliding axis ticks; P2 missing `aria-colindex` sync on non-virtualized tables.

**Area 7 — Media, locale, bidi.** Alt: 100% of `<img>` follow the decision tree; missing `alt` attribute is FAIL. Responsive raster: dimensions/aspect-ratio + `srcset`/`sizes` (P2). Locale: `Intl`-consistent formats, unambiguous dates, explicit currency codes; foreign passages carry BCP 47 `lang`. Bidi: `<bdi>`/`dir="auto"` on dynamic strings, `dir="ltr"` + isolate on structured tokens, `dir="auto"` on free-text fields in RTL-capable apps. Severity: P0 unlabeled functional image/button, bidi corruption of emails/amounts; P1 missing `lang`, missing isolation in RTL-capable apps; P2 unsized/oversized raster media.

**Area 8 — Progress, timeouts, motion.** Progressbar: accessible name always; determinate numeric valuenow in range; indeterminate omits valuenow. Timeout (sessions < 20h): warning >= 20s ahead, keyboard-operable extension >= 10x, no re-entry of submitted data, drafts preserved where adopted. Motion: persistent Pause/Stop/Hide for auto-moving > 5s and any auto-updating feed; flashes <= 3Hz; reduced-motion honored. Severity: P0 silent logout < 20h or < 20s warning, unstoppable auto-moving/auto-updating content, >3Hz flash; P1 unnamed progressbar, indeterminate announcing "0%", lost draft; P2 missing `aria-valuetext` on multi-stage bars.

**Area 9 — Probe architecture.** The probe must implement guards 1–6 above and return `manualRequired` items as `UNVERIFIED_NEEDS_INTERACTION`. A probe PASS never upgrades a manual-only criterion. False positives from guards 1–4 are probe bugs: fix the probe, not the UI.

---

## 3. Atomic checklist (deterministic score denominator)

Each Rule ID contributes at most 1 to its domain denominator: PASS (+1) if every instance of the pattern on the route/profile passes; FAIL (+1) if >= 1 instance fails (list all failing selectors). Zero instances, or profile exclusion, records `N/A` (0 to denominator). Static-only evidence for an interaction rule records `UNVERIFIED` (0 to PASS+FAIL, tracked separately, blocks Full Compliance sign-off if P0-capable).

| Rule ID | Domain | Atomic check | Scope | Evidence for PASS |
|---|---|---|---|---|
| MCUI-FM-01 | D5 Ergonomics | Control + `<label>` hit union meets floor (24px + circle exception Desktop; 44px + 8px gap Mobile+Tablet) | All | Probe target/gap violations == 0 (union-aware) |
| MCUI-FM-02 | D4 Forms | Textarea rows match expected content, no resize-none clipping, custom resizers keyboard + single-pointer | All | DOM textarea scan + resize test |
| MCUI-FM-03 | D1 Visual | Prefix/suffix/clear/chevron reserve padding-inline clearance, 0 text overlap, clear hidden when empty | All | Long-value injection, rect overlap == 0 |
| MCUI-FM-04 | D4 Forms | Checkbox/radio sets >= 2 in `fieldset`+`legend` (or ARIA group), hints link-free via `aria-describedby` | All | DOM group selector check |
| MCUI-SEM-01 | D4 Forms | Consistent required OR (optional) markers (>= 4.5:1 / >= 3:1) synced with `required`/`aria-required`, never color-only | All | Label text + attribute parity |
| MCUI-SEM-02 | D4 Forms | Validation post-blur/submit, input preserved, `aria-invalid="true"`, hint+error IDs both in `aria-describedby` | All | Pristine + invalid-submit DOM diff |
| MCUI-SEM-03 | D4 Forms | Current-user inputs carry valid 1.3.5 autocomplete tokens; digit codes use text + `inputmode="numeric"` | All | Attribute map on auth/profile/checkout inputs |
| MCUI-SEM-04 | D4 Forms | Character counter below field via `aria-describedby`, paste-and-edit allowed, debounced `aria-live` | All | Over-limit paste + live-region log |
| MCUI-SEM-05 | D4 Forms | Dropzones expose keyboard + single-pointer file trigger, upfront type/size hints, Remove/Cancel controls | All | Tab+Enter trigger proof + DOM hint check |
| MCUI-KB-01 | D3 Components | Combobox/tablist/menu/toolbar/tree/grid: 1 Tab stop, APG Arrow/Home/End/Esc | All | Probe tabStopCount == 1 + live key walk |
| MCUI-KB-02 | D3 Components | Typed date entry always available; calendar dialog+grid APG keys, format hint, polite live header | All | Live Arrow/PageUp/Esc walk |
| MCUI-KB-03 | D3 Components | Sliders expose value/min/max (+ valuetext) and Arrows/Home/End/PageUp/PageDown | All | ARIA scan + key-step test |
| MCUI-KB-04 | D5 Ergonomics | Segmented 2–5 items, no 320px overflow; switch role/external label/0 inner text/instant apply | All (320px N/A Desktop) | Probe count/overflow + DOM role check |
| MCUI-KB-05 | D2 Overlays | Tooltips Dismissible + Hoverable + Persistent; no essential mobile info in hover/long-press | All | Pointer bridge + Esc + coarse-pointer check |
| MCUI-FOC-01 | D6 A11y | Delete places focus on next/prev/empty CTA; async bars never steal focus; SPA updates title + focus | All | Mutation/route `activeElement` trace |
| MCUI-FOC-02 | D4 Forms | Failed submit focuses Error Summary (`tabindex="-1"`) or first invalid control | All | Submit `activeElement` assertion |
| MCUI-FOC-03 | D2 Overlays | Full Tab walk: 0 controls 100% obscured by sticky bars or virtual keyboard | All (VK N/A Desktop) | Live Tab + `elementFromPoint` hit check |
| MCUI-FOC-04 | D6 A11y | Injected 1.4.12 text-spacing overrides cause 0 clipping/overlap | All | Injected-CSS probe clipping == 0 |
| MCUI-FOC-05 | D6 A11y | Visible label text is a substring of the computed accessible name (2.5.3) | All | Visible-vs-name substring check (aria-hidden stripped) |
| MCUI-SRF-01 | D3 Components | Editors capturing Tab provide a working documented escape + toolbar role | All | Live Tab traversal past editor |
| MCUI-SRF-02 | D3 Components | Scheduler/kanban/map/tree actions have keyboard + single-pointer equivalents for every drag | All | Menu/button execution without drag |
| MCUI-SRF-03 | D6 A11y | Video/audio captions, audio description, pause/stop/volume for audio > 3s | All | `<track>` + autoplay check + manual caption review |
| MCUI-SRF-04 | D5 Ergonomics | Print suppresses chrome and expands clipped containers, legible contrast | All | Emulated print render check |
| MCUI-DAT-01 | D4 Data | Charts: `role="img"` summary + table/structured equivalent with exact values; live charts have Pause | All | A11y tree + table/pause check |
| MCUI-DAT-02 | D5 Ergonomics | Chart axis/legend text unclipped, non-overlapping, >= 4.5:1 down to profile minimum width | Scoped | SVG `<text>` rect intersections == 0 |
| MCUI-DAT-03 | D4 Data | Column hide/reorder/resize, expandable rows, inline edit (Enter/Esc), sticky column leaves usable width | Scoped | Keyboard table ops + sticky ratio measure |
| MCUI-LOC-01 | D6 A11y | 100% of `<img>` follow the alt decision tree; raster photos sized + `srcset` | All | Probe img audit + assisted context review |
| MCUI-LOC-02 | D4 Content | Foreign passages carry BCP 47 `lang`; dynamic strings `<bdi>`/`dir="auto"`; tokens `dir="ltr"` + isolate | All | DOM bdi/dir check + RTL punctuation probe |
| MCUI-SYS-01 | D6 A11y | Progressbar named; determinate valuenow in range; indeterminate omits valuenow | All | DOM progressbar scan |
| MCUI-SYS-02 | D7 Trust | Timeout < 20h warns >= 20s ahead, >= 10x keyboard extension, no redundant re-entry, drafts preserved | All | Timer simulation + draft check |
| MCUI-SYS-03 | D6 A11y | Auto-moving > 5s / auto-updating UI has persistent Pause; flashes <= 3Hz; reduced-motion honored | All | 6s mutation watch + reduced-motion emulation |

---

## 4. Source conflicts and explicit silences

### Conflicts and required resolution

- **Required (*) vs optional marking (NN/g vs GOV.UK).** NN/g (2019) warns that marking only optional fields is missed and recommends marking every required field. GOV.UK bans asterisks and marks only `(optional)`, because government one-thing-per-page flows are ~95% mandatory fields while NN/g studied mixed commercial forms where users scan and skip top banners. **Resolution:** never hardcode one dogma as FAIL. PASS if forms with >= 80% required fields mark `(optional)` consistently (or mark both), mixed/long forms mark required fields explicitly, and programmatic state matches visuals 1:1. Zero ambiguity is the rule.
- **Target floors across standards.** WCAG AA requires 24x24 CSS px with the spacing exception; Apple HIG requires 44x44pt on touch (28x28pt acceptable for macOS visuals when padded); M3 defaults to 48dp with 8dp gaps but density steps shrink to 32/28dp. **Resolution by profile:** enforce 24px (+ exception) on Desktop; enforce >= 44px hit boxes (48px primary, >= 8px gaps) on Mobile+Tablet, allowing smaller visuals inside larger padded hit boxes; forbid negative-density presets (< 44px) on coarse-pointer profiles.
- **Error Summary vs first-invalid focus.** GOV.UK mandates an Error Summary; compact/SPAs often focus the first invalid field. **Resolution:** accept Error Summary focus on long/multi-section forms (>= 5 fields or page reload) and first-invalid focus on compact/modal forms (<= 4 fields). FAIL only when focus stays on Submit or resets to `<body>` unannounced.
- **Tooltip persistence vs touch long-press.** WCAG 1.4.13 governs hover/focus, not touch long-press (M3 ~1500ms). **Resolution:** keep 1.4.13 strict for pointer/keyboard; ban non-redundant task-critical information inside tooltips on Mobile+Tablet/Full.
- **Autocomplete vs multi-person CRM forms.** WCAG 1.3.5 is scoped to data about the current user; applying identity tokens to "Create Contact" fields makes the browser overwrite a customer record with the employee's own data. **Resolution:** tokens required in auth/profile/settings/checkout contexts; `autocomplete="off"` or omission for third-party records (probe guard 5).

### Explicit UNVERIFIED numerics (do not present as standards)

Textarea 3-tier row counts and auto-grow max-height cap; combobox/menu maximum visible item count or pixel height; exact input text-to-icon pixel gap; chart tick-count cap and minimum SVG font size at 320px; pinned/sticky column maximum width percentage at 320px; `@media print` numeric geometry. If a project adopts numbers for these, record them as Project Convention in the report with the chosen value and rationale — never as WCAG/APG/HIG/M3/GOV.UK/USWDS requirements, and never P0.

### Probe measurement recipes (Area 9 in practice)

- **Union rect:** `rectOf(el) union rectOf(each el.labels[i]) union rectOf(label[for=el.id])`. Use the union for FM-01 and for checkbox/radio/file inputs.
- **Visible text:** for form controls use `el.value || el.placeholder`; for buttons/links collect text nodes excluding `[aria-hidden="true"]` subtrees; accessible name via aria-labelledby -> aria-label -> `<label>`/alt -> visible subtree (FOC-05, LOC-01).
- **Spacing circle:** for a Desktop target under 24px, PASS if the 24px circle centered on it intersects no other target rect and no other undersized target's circle (closest-point distance >= 12px), or the target is inline in a sentence.
- **Clipping:** flag only `overflowY: hidden|clip` (not `auto/scroll`), skip textarea/select/contenteditable and scroll containers; tall-diacritic single-line controls still flag.
- **Widgets:** count Tab stops inside `[role=tablist|menu|toolbar|tree|grid]` (`[tabindex="0"]`, buttons/links not `tabindex="-1"`); flag > 1 per composite. Segmented: count segments (<= 5) and `scrollWidth <= clientWidth` at 320px. Switch: inner text length == 0.
- **Charts/tables:** scan `svg`/`canvas` wrappers for accessible name + nearby table/`aria-describedby`; pairwise-intersect SVG `<text>` rects at profile minimum width; sticky column ratio = sticky rect width / container width at 320px.
- **Manual-required set:** composite key maps, hover-bridge/Esc/persistence, post-delete focus, caption accuracy, timeout dialogs. Emit under `manualRequired` as `UNVERIFIED_NEEDS_INTERACTION`.
