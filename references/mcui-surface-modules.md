# Mod Craft UI — Conditional Surface Modules (A–F)

Load and evaluate **only** the modules present in the target interface. Mark absent modules or profile-excluded rules as `N/A` with reason.

For normative detail behind these modules (form geometry/semantics, composite-widget keyboard maps, focus obscuration and text spacing, specialized surfaces, chart/table equivalents, media/locale/bidi, progress/timeouts/motion, probe false-positive guards, and the atomic Rule IDs for scoring), also load **`mcui-gap-closure-rules.md`** in this folder and apply its Area 1–9 thresholds. Where this file and the gap-closure rules overlap, the gap-closure rule is the normative source.

---

## Module A: Components, Navigation & Overlays

- **7-state control matrix:** Verify `Default`, `Hover`, `Focus-visible`, `Active`, `Disabled` (legible + explains why when blocking), `Selected`, and `Loading` (width-preserving spinner + `aria-busy="true"`).
- **Overlay escalation ladder:**
  - Non-interactive micro-hint → **Tooltip** (hover + focus, `~200–300ms` delay, viewport collision flip, dismissible via `Esc`).
  - Anchored menu/filter/picker → **Popover** (portal/fixed or native `[popover]` to escape `overflow: hidden`).
  - Mobile thumb actions → **Bottom sheet** (`N/A` in `Desktop` profile).
  - Persistent secondary nav/inspector → **Drawer** (preserves context or traps focus cleanly when modal).
  - Blocking irreversible decision → **Modal dialog** (`role="dialog"`, `aria-modal="true"`, focus trap, `Esc` closes topmost layer only, restores exact trigger focus). Never stack full modals or trap a React/DOM portal behind a native Top Layer (`<dialog>`/`[popover]`).
- **Choice controls:** Instant setting → **Toggle switch** (`role="switch"`, never inside batched Save forms); `2–5` peer views → **Segmented control**; multi-filter/tags → **Chips** (visually distinct from static badges, cap dense cells with `+N`); numeric range → **Range slider** (filled track, keyboard arrows, paired numeric input when exact value matters); sequential flow → **Stepper** (persists across `Back`/refresh).
- **Navigation shell:** `<= 3` levels deep, `<= 5–6` visible topbar items, zero duplicate canonical destinations, logo links home, active route signaled beyond color alone, persistent sidebar collapse (`aria-expanded`), URL synced with view state, breadcrumbs only at depth `> 2`, zero-count notification badges hidden.
- **Status badges:** `<= 4` semantic meanings (success, warning, danger, neutral; info = neutral + icon), `~12%` surface tint tuned for `>= 4.5:1` text contrast, paired with icon (check, clock, cross — shape carries meaning for color-blind users), state-not-verb copy ("Paid", never "Pay" or "Retry" which looks clickable), non-interactive (`20–22px` tall, `12px` text, with diacritic clearance).

---

## Module B: Dashboards, KPIs & Data Visualization

- **KPI hierarchy:** One primary hero metric visually dominant over supporting KPIs; pair every value with period, unit, and signed delta (`+` / `-` vs baseline/target); compact large figures (`1.2K`, `3.4M`) with exact raw value on hover/focus/detail.
- **Honest charts:** Title states the takeaway or question. Match chart to intent (bar = comparison, line = trend, donut/pie = part-to-whole). **Bar baselines always start at `0`.** Aim line slopes near `~45°`. Cap pie/donut at `<= 5` slices and any chart at `<= 5` series (switch to sortable table beyond `5`). Label axes and units explicitly, place direct labels or proximate legends, provide keyboard- and touch-reachable exact tooltips, strip chartjunk (3D, heavy grids, decorative shadows), pair color series with strokes/markers/patterns, and maintain smooth rendering across 365 daily points.

---

## Module C: Tables, Search, Filters & Bulk Actions

- **Desktop & wide tables:** Place decision-critical columns first. Sticky header on vertical scroll; sticky first column on horizontal scroll with scroll-edge shadow. Subtle horizontal hairlines only (no vertical gridlines), `—` for empty cells, right-aligned `tabular-nums` numbers (never truncated), truncated long strings with conditional tooltips. Tri-state sort (`asc → desc → default`) using native `<button>` + `aria-sort`. Expose row actions without hover-only traps (visible kebab trigger on touch/keyboard). Provide density presets (`56px` comfortable / `48px` default / `40px` mouse-only dense; mark `40px` `N/A` in `Mobile+Tablet`) persisted per view, never applied to forms. Support CSV export and date-range pickers where relevant.
- **Mobile & narrow-pane tables (`~< 700px` container query; `N/A` in `Desktop` unless inside narrow split panes):** Restructure into stacked two-line record cards (identifier + right-aligned key metric on line 1; status badge + labeled metadata on line 2; tap opens detail sheet) OR bounded horizontal scroll container (`min-width: 0`, sticky first column, edge fade mask) for multi-column numeric comparison.
- **Search & filter bar:** Descriptive placeholder naming searchable fields, recent/suggested queries on focus, `200–350ms` debounce with `AbortController` / stale-response cancellation, explicit Clear (`×`) button, and no-results state quoting the query + one-click reset. Filter chips show 3 states (idle/active/disabled), update counts live, expose `Clear all (n)`, and scroll horizontally with edge masks on narrow widths.
- **Pagination & bulk actions:** Prefer cursor pagination on mutating feeds; keep first/last reachable; sync page/sort/filter to URL and restore scroll on `Back`; paginate or virtualize `10,000+` rows without breaking keyboard focus or Find-in-Page expectations. Bulk header checkbox supports 3 states (`unchecked` / `indeterminate` / `checked`), offers cross-page `Select all N matching`, supports `Shift+Click` range selection, survives paging, and renders a non-obscuring bulk action bar respecting the `>= 50%` viewport height budget.

---

## Module D: Forms, Settings, Admin & Destructive Safety

- **Form structure & inputs:** Persistent `<label for>` on every control (never placeholder-as-label; placeholders show format examples only), matched heights across inline siblings, field widths proportional to expected data length, structured selectors (select/combobox/radio/chips) instead of comma-separated text for known sets, `min`/`max`/`inputmode` on numeric fields, single-field `Enter` submit (with `!event.isComposing` guard), paste-safe OTP/ID inputs.
- **Autofill, paste & clipboard hygiene:** Style `:autofill` / `:-webkit-autofill` explicitly in light and dark themes so browser autofill never causes white/yellow contrast failure. Trim accidental leading/trailing spaces and formatting characters on paste for OTPs, IDs, emails, and numbers. Ensure Copy actions and text selection copy raw unmasked/untruncated target values cleanly.
- **Validation & focus recovery:** Validate on `blur` and submit (never punish mid-keystroke on initial entry), clear error state immediately once fixed, move focus to the first invalid control with an error summary if long, and preserve all user input across validation errors, refresh, or re-auth. Group composite inputs (e.g., input + visibility toggle) under one unclipped focus ring; state password/format rules upfront; show file type/size limits upfront with upload progress and per-file retry/remove.
- **Save model coherence:** Never mix immediate autosave toggles with batched `Save changes` buttons in the same section. Track dirty state accurately, guard accidental route/tab/backdrop exit when dirty, block double-submit (`aria-busy`), default permissions to least privilege, catch plan/seat quotas before form completion, and explain disabled states in visible helper text rather than tooltips on disabled buttons.
- **Destructive ladder:** Isolate high-blast-radius actions in a dedicated Danger Zone separated from primary Save controls.
  - *Low / reversible:* Immediate execution + `5–10s` accessible Undo toast (`role="status"`) or Trash recovery.
  - *Medium / irreversible:* Modal naming exact verb + resource + blast count (`Delete 14 webhooks`, never generic `OK`/`Yes`).
  - *High / workspace-level:* Require typing exact target identifier + explicit consequence checklist before enabling destructive button.
- **Admin, privacy & trust:** Separate Pending Invites (dashed avatar + Pending label + recent action, never fake active member rows) from Active Members, show seat consumption + plain-language role permissions (viewer/commenter/editor), keep the Owner row locked so the last Owner cannot be removed/demoted, put "Copy link" as the primary share action, support invite expiry/revocation, highlight public-share links in amber stating exactly who can open them, mask API keys/tokens/PII after creation, keep Sign Out `<= 2` clicks away, provide filterable audit logs where applicable, and give cookie/consent banners equal visual weight for Accept and Reject without blocking core navigation.

---

## Module E: System States, Resilience & Notifications

- **4 mandatory data states per widget/view:**
  1. *First-Run Empty:* Plain explanation of value + `<= 1` primary creation CTA.
  2. *Filtered / Search Empty:* Echo active query/filters + instant `Reset filters` button.
  3. *Loading:* Layout-matched skeleton after `~300ms` (`CLS < 0.1`); determinate progress bar (`>= 6px` thick) + `%`/stage/ETA for multi-second jobs.
  4. *Error:* Plain human explanation of what failed + why + `1` concrete recovery CTA (`Retry`, `Reconnect`, `Edit input`)—never raw stack traces, `undefined`, `NaN`, or bare HTTP `500`.
- **Fault isolation & notifications:** Contain partial widget errors locally with inline retry (never crash the whole shell). Handle `30s` request timeouts, `429` rate-limit backoff countdowns, `409` concurrent-edit diffs, and offline/reconnecting banners gracefully. Provide branded `403`/`404`/`500` views. Restrict optimistic UI to low-risk reversible mutations with deterministic rollback + error toast on failure. Render toasts in one consistent corner (bottom-right on desktop, bottom-center on mobile — never covering primary actions), `role="status"` / `aria-live="polite"`, `>= 4s` duration (`+1s` per 10 words), pause timer on hover/focus **and while the browser tab is hidden**, deduplicate repeated identical messages with a count instead of stacking copies, stack max `3` (newest on top), put reversible delete Undo (`5–8s`) inside the toast, keep blocking/validation errors inline (never toast-only), and never auto-dismiss errors requiring user action.

---

## Module F: AI, Streaming & Chat Surfaces

- **Agent state & verification:** Carry structured intent/context across turns without forcing users to repeat constraints; ask concise clarifying questions only when ambiguity blocks safe execution; verify tool outputs and arithmetic before presenting conclusions.
- **Streaming & scroll ergonomics:** Render user message echo `< 400ms`; visually distinguish reasoning/status steps, plain-language tool activity, and final streamed answer; expose immediate **Stop generating** during stream and **Retry / Edit** afterward; live-update surrounding app lists/badges when agent tools mutate state. Auto-scroll **only** while user is anchored near bottom—disengage immediately on manual upward scroll and surface a floating `Jump to latest` button.
- **Markdown, code & composer craft:** Render Markdown tables, lists, math, and scrollable syntax-highlighted code blocks (with one-click Copy) identically during live stream and historical reload. Enforce `min-width: 0` + `overflow-wrap: anywhere` on long URLs/tokens inside bubbles. Bind `Enter` to send (`!event.isComposing` on desktop) and `Shift+Enter` for newline, auto-grow textarea up to a capped max-height, preserve unsent drafts across navigation/errors, disable/hide write composer for read-only viewers with clear notice, and ensure attachment/model popovers coordinate cleanly with Top Layer modals.
