# MCUI — Mod Craft UI

A modular UX/UI skill pack and evidence-based audit standard for AI coding agents and human reviewers. MCUI combines a mandatory hidden-surface audit gate with optional child playbooks for product/trust discovery, visual direction, Figma-to-code workflows, and motion/interaction craft.

## Architecture — five parts, one skill

MCUI is a single installable skill pack organized as five parts. `SKILL.md` is the
passive Part 1 router; each later part loads only when the task reaches it.
Thresholds live in Part 2 only — Parts 3–5 reference Rule IDs/tags and never restate
a number, so guidance, audit, fixes and sign-off cannot drift apart.

| Part | Path | Purpose |
|---|---|---|
| **1. Guidance (passive)** | `SKILL.md` | Router: prime directives, task routing, when-to-use. Always loaded, deliberately thin. |
| 1 (inputs) | `references/guidance/mcui-01-product-trust-discovery.md` | Product discovery, AI value filter, trust vs. dark patterns |
| 1 (inputs) | `references/guidance/mcui-02-taste-visual-direction.md` | Visual taste lock, color/type direction, anti-slop checks |
| 1 (inputs) | `references/guidance/mcui-03-figma-mcp-workflow.md` | Figma / MCP-to-code handoff workflow |
| 1 (inputs) | `references/guidance/mcui-04-motion-interaction-craft.md` | Motion and interaction craft |
| **2. Rules** | `references/rules/mcui-craft-floor.md` | Universal Craft Floor: sensory/visual/typography/motion floors with `[REQ]/[REC]/[CONV]/[TASTE]` tags |
| **2. Rules** | `references/rules/mcui-gap-closure-rules.md` | Gap-closure rules Areas 1–9: normative WCAG 2.2 / WAI-ARIA thresholds separated from platform recommendations and explicitly unverified numerics, PASS/FAIL thresholds per viewport profile, probe false-positive guards, and the atomic Rule-ID checklist (MCUI-FM/VIS/NAV/KB/FOC/SRF/DAT/LOC/SYS/GOV/SEM; every domain D1–D7 carries at least 4 Rule IDs) |
| **2. Rules** | `references/rules/mcui-surface-modules.md` | Conditional surface modules A–F (dashboards, tables, charts, forms, settings, overlays, AI chat) |
| **3. Audit** | `references/audit/mcui-audit-procedure.md` | Safety gate (Step 0), audit depth & viewport profiles, execution sequence, 4-Layer Hunter, trigger matrix, width sweep, scoring |
| **4. Solution** | `references/solution/mcui-solution-recipes.md` | Build mode + per-family fix recipes keyed to Part 2 Rule IDs |
| **5. Verify** | `references/verify/mcui-verify-procedure.md` | Evidence/verdict rules, fix recheck (Step 8), sign-off gates, pack self-checks |
| 3+5 tooling | `scripts/mcui-audit-probe.js` | Browser DOM geometry probe: `window.__runModCraftProbe({ profile })`, including the `responsivePlan` triage output (detected `@media`/`@container` breakpoints, rigid suspects, anchor + breakpoint-edge `suggestedWidths`) |
| 5 artifact | `assets/mcui-audit-report-template.md` | Mandatory audit report template |
| 3+5 artifact | `assets/mcui-edge-case-payloads.json` | Synthetic edge-case test payloads (local/staging only; clean up after testing) |
| 5 tests | `tests/probe.spec.js` | JSDOM regression fixtures for the probe (hidden-input unions, spacing circle, sticky merging, label-in-name, composite Tab stops, segmented, sticky column, domain balance, responsive triage) |
| — | `.github/workflows/ci.yml` | CI: syntax/JSON checks + probe regression tests on every push and PR |

Pre-restructure paths (`references/mcui-gap-closure-rules.md`, `references/mcui-surface-modules.md`, `references/pack/*`) remain as short redirect stubs so old links keep working.

## How to use

1. Start with `SKILL.md` and declare the audit depth and viewport profile.
2. Follow the five-part router in `SKILL.md`: load only the guidance playbooks, Part 2 rules and surface modules the task needs; add `references/rules/mcui-gap-closure-rules.md` whenever Area 1–9 surfaces are present or a Full Compliance score is required. Fixes come from Part 4 (`references/solution/mcui-solution-recipes.md`); verdict changes and sign-off follow Part 5 (`references/verify/mcui-verify-procedure.md`).
3. When a live DOM is available, run `window.__runModCraftProbe({ profile })` from `scripts/mcui-audit-probe.js` at each anchor width. The probe is label-union aware (visually hidden inputs union only their visible labels), applies the WCAG 2.5.8 spacing-circle exception on Desktop (circle-to-circle for undersized neighbors, prose-only inline exemption), merges overlapping sticky Y-bands, and additionally automates composite Tab-stop counts (KB-01), segmented count/overflow (KB-04), label-in-name (FOC-05), chart scans (DAT-01/02), and sticky-column ratio (DAT-03). The destructive WCAG 1.4.12 text-spacing injection (FOC-04) runs only with `{ runDestructiveStyleProbes: true }`. Interaction-only checks return under `manualRequired` as `UNVERIFIED_NEEDS_INTERACTION`. The first run also returns `details.responsivePlan` (MCUI-RESP-02): real `@media` breakpoints extracted from same-origin stylesheets, `@container` breakpoints, inaccessible-sheet count, rigid suspects, and `suggestedWidths` (profile anchors `Desktop 1024/1920`, `Mobile+Tablet 320/768`, `Full 320/768/1440`, plus both edges of each detected breakpoint and the profile top end `Mobile+Tablet 1366` / `2560`). With a live DOM, probe `suggestedWidths`; without one, or when extraction is incomplete, use the fixed fallback sweep lists in Part 3 and log untested widths as `UNVERIFIED`.
4. Report results using `assets/mcui-audit-report-template.md`, scoring with the atomic Rule IDs so each check contributes at most one point to its domain denominator, and separating verified findings from unverified ones.

## Scope

MCUI covers viewport profiles from 320px to 2560px, WCAG 2.2 AA checks, and multi-script / IME / RTL considerations. It is a prompt-and-probe skill pack: the Markdown files define the standard, and the probe script collects objective DOM measurements.

## Development

```powershell
npm install --no-save jsdom@26   # test-only dependency, nothing ships with the skill pack
npm run check                    # probe syntax + edge-case payloads JSON
npm test                         # JSDOM regression fixtures (also run in CI)
```

## Version

**v1.4.0** — lean release: removed the responsive fast path and the `INTERPOLATED` ledger status (widths not probed are `UNVERIFIED`, never inferred), dropped the `fastPathEligible` probe outputs, and removed doc-phrase regression tests. No threshold, Rule ID, or width set changed. Regression coverage: 13 JSDOM tests.

**v1.3.0** — five-part architecture restructure (Guidance / Rules / Audit / Solution / Verify): `SKILL.md` slimmed to the passive Part 1 router (prime directives + task routing) with the Universal Craft Floor extracted verbatim to Part 2 (`references/rules/mcui-craft-floor.md`), the hunt/score procedure to Part 3 (`references/audit/mcui-audit-procedure.md`), verdict/recheck/sign-off rules to Part 5 (`references/verify/mcui-verify-procedure.md`), and a new Part 4 (`references/solution/mcui-solution-recipes.md`) with build mode plus per-family fix recipes keyed to the existing Rule IDs. No threshold, Rule ID, width set or probe behavior changed; pre-restructure paths remain as redirect stubs. Part 2 is now the single source for every number (Parts 3–5 reference, never restate). Regression coverage: 15 JSDOM tests.

**v1.2.0** — external-review Phase 1 text revision (from the MCUI Repository Code Review, gaps G01–G03, G06–G08, G15–G17): a mandatory Step 0 environment safety gate with evidence redaction (no destructive probing on production or unconfirmed environments); Desktop profile corrected so WCAG 1.4.10 Reflow (effective 320 CSS px, e.g. 1280px at 400% zoom) and 1.4.4 text resize are `FAIL`-able requirements, never `N/A (Desktop profile)`; target-size thresholds relabeled (`[REQ 2.5.8]` 24px in every profile vs `[CONV-TOUCH-44/48]` house floors); `[REQ]/[REC]/[CONV]/[TASTE]` tagging across the Universal Craft Floor with matching severity ceilings; one named width table (`PROBE_ANCHORS` / `HUNT_WIDTHS` / profile top end, exact values only) with a both-ends rule and `INTERPOLATED` ledger status replacing the misused `N/A — fluid interpolation`; a when-to-use skill description; Quick mode, build mode, and a fix-and-recheck step in the execution sequence; and Coverage reported beside Score with sign-off minimums. The probe's `suggestedWidths` now include the profile top width. Regression coverage: 14 JSDOM tests.

**v1.1.0** — responsive-sweep triage (MCUI-RESP-01..04): the probe now emits `details.responsivePlan` (recursive `@media` breakpoint extraction in px/em/rem/range syntax, `@container` separation, inaccessible-sheet accounting, rigid-suspect detection for hardcoded `min-width`, unclipped `nowrap`, and `flex-nowrap` child sums), and `SKILL.md` step 5 replaces mandatory intermediate device widths with Anchor + Inflection-Bound Sampling under strict fast-path gates (complete extraction, zero rigid suspects, no JS width branches), with the previous fixed sweeps kept as the mandatory fallback for source-only audits and incomplete extraction. The report template's Row 5 acceptance rule was updated to match. Regression coverage: 13 JSDOM tests.

**v1.0.0** — external-review fixes (MCUI-BUG-01..08): hidden-input label-union explosion, complete WCAG 2.5.8 spacing-circle test, merged sticky Y-bands, correct indeterminate `<progress>` detection, aria-hidden-safe accessible names, automated KB-01/KB-04/FOC-05/DAT-03 probe checks, balanced domain Rule IDs (VIS/NAV/GOV families; every domain D1–D7 has at least 4), neutralized project-specific references, corrected SC 2.2.1 level, and a JSDOM regression suite with CI.

Earlier: gap-closure release added `references/mcui-gap-closure-rules.md` (Areas 1–9 with atomic Rule IDs), probe false-positive guards with `manualRequired` output, and matching SKILL.md/template wiring. Packaged from the OpenBot team shared skill `mcui` (Modular + Probe Edition).

## License

MIT. See `LICENSE`.
