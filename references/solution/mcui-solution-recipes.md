# MCUI Part 4 — Solution: Fix Recipes

> How to fix what Part 3 — Audit finds. Recipes reference Part 2 Rule IDs and tags; they introduce **no new thresholds** — if a recipe and Part 2 disagree, Part 2 wins and the recipe is a bug.

## Build mode (writing UI, not auditing it)

**Build mode (writing UI, not auditing it):** Use native HTML first (`<button type="button">`, `<dialog>` with `showModal()`, `popover`, `<label for>`, `<fieldset>`/`<legend>`), ship every data area with all five states (loading in the content's own shape, first-run empty, filtered empty, error with retry, partial), use tokens checked in light, dark, and `forced-colors`, give every animation a `prefers-reduced-motion` fallback, and run a Quick audit (Part 3 step 3) before calling the work done.

## How to use these recipes

1. Take the Rule ID / tag from the audit finding (Part 3 report → Part 2 rule).
2. Apply the matching recipe below; keep the project's tokens, component library and CSS architecture (Part 1, Prime Directive 1).
3. Re-measure with Part 5 — Verify. Never edit a verdict by assertion.

## Recipes by rule family

### Forms (MCUI-FM, Module D)
- Native first: real `<label for>`, `<fieldset>`/`<legend>` for groups, correct `inputmode`/`autocomplete` tokens, `required` paired with visible text (never color-only).
- Errors: validate on blur/submit, move focus to the first invalid field, keep typed values, join hint + error text in `aria-describedby`, set `aria-invalid` while invalid. Character counters announce politely, never per-keystroke.
- Geometry: union the clickable area of input + visible label; keep the label/icon inside the field clear of text; textarea starts at the Part 2 row count; `resize: vertical` only, or auto-grow capped so the page layout survives.
- Verify: FM rules in `rules/mcui-gap-closure-rules.md`; keyboard walk in Part 5.

### Targets, spacing & sticky (MCUI-VIS, FOC sticky budget)
- Meet the floor for the active profile from Part 2 (`[REQ 2.5.8]` 24px everywhere; `[CONV-TOUCH-44/48]` on touch) by enlarging the hit area (padding/min-height), not the icon glyph. Keep destructive actions separated from their neighbors.
- Sticky collision: add `scroll-margin-top` to anchored targets, merge/shrink competing bars, and protect the usable-height budget in Part 2 instead of hiding content under a bar.
- Verify: probe rerun (label-union aware, spacing-circle exception) + a real Tab walk so no focused element is fully obscured (`[REQ 2.4.11]`).

### Navigation & overlays (MCUI-NAV)
- One topmost layer owns `Esc`; closing restores focus to the exact trigger; zero scroll-lock leak (restore `overflow`, gutter and scroll position on close). Nested depth 2–3 surfaces get their own probe run — a clean default-state run never clears them.
- Skip link first; landmarks and heading order per Part 2. Sticky headers must not swallow anchor targets (see sticky recipe above).
- Verify: keyboard-only open/close walk at every `HUNT_WIDTHS` entry (Part 3).

### Composite widgets & keyboard (MCUI-KB)
- Roving tabindex for toolbar/tablist/menu/composite grids: one Tab stop per composite, arrows move, `Home`/`End` jump, `PageUp`/`PageDown` where Part 2 requires it.
- Segmented controls: keep ≤ the Part 2 segment count or collapse overflow into a menu; expose pressed state with `aria-pressed`.
- Date pickers: dialog + grid pattern preferred over text-only entry; every cell reachable and operable by keyboard, visible focus ring unclipped.
- Verify: KB-01/KB-04 probe checks plus a recorded key walk (Part 5 evidence rules).

### Focus, text & reflow (MCUI-FOC)
- Label-in-name: visible text must be contained in the accessible name (`aria-label` starts with the visible label).
- Text spacing `[REQ 1.4.12]` and reflow `[REQ 1.4.10]`: allow wrap/growth instead of fixed heights; never `overflow: hidden` on text containers that must expand; test at 200% text resize and 320 CSS px effective width (400% zoom on Desktop).
- After item removal or route change (SPA), move focus deliberately (next sibling, or the region heading with `tabindex="-1"`) and announce via `aria-live` where Part 2 requires it.
- Verify: FOC-04 opt-in probe (`runDestructiveStyleProbes: true`, non-production only) + manual zoom/reflow walk.

### Editors, media & special surfaces (MCUI-SRF, Module F)
- Rich editors: never trap `Tab` from the page — provide an explicit escape (shortcut or menu) and document it in the UI.
- Kanban/maps: every drag-only action needs a non-drag equivalent (menu actions, list view, keyboard move).
- Video/audio: captions and transcript for prerecorded media; audio that autoplays beyond the Part 2 limit ships with a pause/mute control reachable without a pointer.
- Print: `@media print` rules that drop chrome and expand clipped content.
- Verify: these are mostly `manualRequired` — record interaction evidence (Part 5).

### Data: charts & tables (MCUI-DAT, Modules A/B/C)
- Charts: ship a visually-hidden or toggleable data-table equivalent with the same values; axis labels must survive the profile floor width (320px) without overlap; live-updating charts get a pause control and `aria-live` off/high-level summaries only.
- Tables: sticky first column within the Part 2 ratio; column reordering operable by keyboard (not drag-only); row actions reachable without horizontal-scroll-only paths on touch profiles.
- Verify: DAT-01/02/03 probe checks + screen-reader pass recorded as interaction evidence.

### Locale, media text & bidi (MCUI-LOC)
- Images: alt-text decision — decorative (`alt=""`), informative (concise equivalent), or functional (labels the control); responsive images via `srcset`/`sizes`, explicit `width`/`height` or `aspect-ratio` to stop layout shift.
- Mixed-direction strings: `<bdi>`/per-span `dir`, `lang` on language switches, CSS logical properties for layout mirroring.
- Tall-diacritic scripts: line-height/padding per Part 2 so no mark clips inside buttons, pills, badges or dense rows; test with `assets/mcui-edge-case-payloads.json`.
- Verify: LOC rules + probe clipping checks at profile-floor widths.

### Progress, timeouts, motion & performance (MCUI-SYS)
- Progress: native `<progress>` or correct `progressbar` ARIA (`valuemin/max/now`); indeterminate has no `valuenow`. Pair the bar with text percentage/status for screen readers.
- Timeouts `[REQ 2.2.1] (A)`: warn before expiry with time to act, offer extension where Part 2 requires it, never silently discard entered data.
- Motion: animate `transform`/`opacity` only, honor `prefers-reduced-motion` with a static equivalent, no flashing beyond the Part 2 limit; carousels/feeds get pause/stop.
- Performance budgets are Part 2 `[REC]` context only — label any single lab run as an estimate, never a field PASS (Part 5).
- Verify: probe progressbar/img checks, SYS rules, reduced-motion + timeout manual walks.

### Governance & trust (MCUI-GOV, Module E)
- AI/chat surfaces: label generated content, expose limits/errors honestly, never fabricate metrics, feeds or confirmations; destructive actions confirm and offer undo where Part 2 requires it.
- Privacy: redact personal data from evidence before it leaves the machine (Part 3 Step 0); synthetic payloads instead of real records.
- Verify: GOV rules + safety-gate record in the report template.
