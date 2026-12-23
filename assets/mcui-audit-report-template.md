# UI Craft & Compliance Audit Report — [Target Screen / App Name]

## 1. Audit Summary
- **Audit Depth:** `Standard` | `Full Compliance`
- **Viewport Profile:** `Full (320–2560px)` | `Desktop (1024–2560px)` | `Mobile+Tablet (320–1366px)`
- **Input Type & Verification Scope:** `Live DOM + Source` | `Live DOM Only` | `Source Only` | `Static Screenshots`
- **Environment Safety Gate (Step 0):** `CONFIRMED local/staging` | `CONFIRMED owner-approved production (scoped reversible test data)` | `NOT CONFIRMED — read-only audit, destructive/interaction checks UNVERIFIED` · Evidence redaction applied: `[Y/N, what was masked]`
- **Active Surface Modules:** `[A: Overlays] [B: KPIs/Charts] [C: Tables] [D: Forms/Admin] [E: System States] [F: AI/Chat]` (Mark absent modules `N/A`)
- **Unverified / Blocked Constraints:** [List anything blocked by auth, missing live runtime, or mocked APIs]
- **Release Readiness Verdict:** `READY` | `CONDITIONAL (No P0, P1 fixes required)` | `BLOCKED (P0 FAIL or critical UNVERIFIED present)`

---

## 2. Hidden & Conditional Surface Manifest (4-Layer Hunter)
> Rule: Every conditional branch found in code or DOM MUST be listed. Unexercised branches MUST be marked `UNVERIFIED` with exact reason—never omitted or counted as `PASS`. In `Full Compliance`, `inspected == inventoried` is mandatory.

| Surface / Conditional Branch | Hunter Layer (1–4) | Trigger Condition | Max Overlay Depth | Tested Widths | Verdict (`PASS` / `FAIL` / `UNVERIFIED` / `N/A` / `INTERPOLATED` / `WAIVED` / `ADVISORY`) & Measured Evidence |
|---|---|---|---|---|---|
| [e.g., User Role Dropdown -> Custom Permissions Modal] | Layer 1 & 4 | Click `#role-select` -> Choose `Custom` | Depth 2 | `1440, 1024` | `PASS` — Portal escapes overflow, `Esc` closes modal only, focus returns to trigger |
| [e.g., Table Bulk Action Bar] | Layer 2 | Select `>= 1` row + `Select all 247` | Depth 1 (Sticky) | `1440, 768, 390` | `FAIL (P1)` — Covers pagination controls at `390px`; usable height drops to `44%` |
| [e.g., Billing Quota Reached Banner] | Layer 3 | `seatUsage >= seatLimit` | Depth 1 | `N/A` | `UNVERIFIED` — Staging account locked to Enterprise unlimited tier |

- **Hunter Totals:** Inventoried: `[X]` | Inspected: `[Y]` | Passed: `[P]` | Failed: `[F]` | Unverified: `[U]`

---

## 3. Domain Coverage & Score Ledger (`Full Compliance` Mode)
> Formulas: `Score = PASS / (PASS + FAIL) * 100%` and `Coverage = (PASS + FAIL) / (PASS + FAIL + UNVERIFIED) * 100%`. Report `N/A` (including Viewport Profile exclusions), `INTERPOLATED`, and `UNVERIFIED` separately. Sign-off requires at least 90% overall coverage and 100% coverage on `[REQ]` rules that can be P0, in addition to the P0 gate in the Blocking column; a high score with low coverage never reads as ready. `WAIVED` counts as FAIL (P0 can never be waived); `ADVISORY` never counts. In Full Compliance, score with the atomic Rule IDs in `references/rules/mcui-gap-closure-rules.md` §3 (MCUI-FM/VIS/NAV/KB/FOC/SRF/DAT/LOC/SYS/GOV/SEM): each Rule ID contributes at most 1 to its domain denominator, FAIL lists every failing selector plus the failing-instance count, zero instances is `N/A`, and static-only evidence for an interaction rule is `UNVERIFIED` (blocks sign-off when P0-capable). Every domain (D1–D7) carries at least 4 atomic Rule IDs, so no domain score rests on a single pattern.

| Audit Domain | PASS | FAIL | UNVERIFIED | N/A (Profile / Absent) | INTERPOLATED | Coverage (%) | Score (%) | Blocking Gate Status |
|---|---|---|---|---|---|---|---|---|
| 1. Visual System & Optical Geometry | 0 | 0 | 0 | 0 | 0 | —% | —% | `CLEAR` / `BLOCKED` |
| 2. Navigation, Layout & Overlays | 0 | 0 | 0 | 0 | 0 | —% | —% | `CLEAR` / `BLOCKED` |
| 3. Interactive Components & Hidden UI | 0 | 0 | 0 | 0 | 0 | —% | —% | `CLEAR` / `BLOCKED` |
| 4. Forms, Data & Content Edge Cases | 0 | 0 | 0 | 0 | 0 | —% | —% | `CLEAR` / `BLOCKED` |
| 5. Responsive, Viewport & Pointer Ergonomics | 0 | 0 | 0 | 0 | 0 | —% | —% | `CLEAR` / `BLOCKED` |
| 6. Accessibility, Motion & Performance | 0 | 0 | 0 | 0 | 0 | —% | —% | `CLEAR` / `BLOCKED` |
| 7. Governance, Privacy & Trust | 0 | 0 | 0 | 0 | 0 | —% | —% | `CLEAR` / `BLOCKED` |
| **OVERALL TOTAL** | **0** | **0** | **0** | **0** | **0** | **—%** | **—%** | **`READY` / `BLOCKED`** |

---

## 4. Prioritized Defects (`P0` → `Low`)

### [P0 | P1 | P2 | Low] — [Short Defect Title]
- **Domain & Module:** Domain `[1–7]` / Module `[A–F or Craft Floor]`
- **Location / Selector:** `[exact CSS selector or file:line]`
- **Context:** Profile `[Full/Desktop/Mobile+Tablet]` | Viewport `[width × height]` | Theme `[Light/Dark]` | Locale `[th/en/...]`
- **Measured Evidence:** [Exact pixel size, contrast ratio, overflow px, or DOM behavior observed]
- **Concrete Fix:** [Exact CSS/HTML/JS token or structural fix required]

---

## 5. 5-Group Trigger Matrix & Automated Probe Summary

| Verification Group | Verdict | Measured Evidence / Probe Output |
|---|---|---|
| 1. Direct (Click, Tab walk, Esc, IME `Enter`, Autofill, Paste) | `PASS` / `FAIL` / `UNVERIFIED` | [e.g., Live Tab walk verified 28 stops; Thai IME `isComposing` safe] |
| 2. Sequence & State (Bulk bar, Dirty guard, Deep-link reload, Undo) | `PASS` / `FAIL` / `UNVERIFIED` | [e.g., Cold reload on `?status=pending&page=2` preserves state] |
| 3. Data & Overflow (`0`, `1`, `50+`, `10k`, `120-char`, Tall diacritics) | `PASS` / `FAIL` / `UNVERIFIED` | [e.g., Thai stacked marks clipped by `2px` inside `.status-pill`] |
| 4. Network & Async (`>500ms` skeleton, Race switch, `4xx/429/500`) | `PASS` / `FAIL` / `UNVERIFIED` | [e.g., Rapid tab switch aborts stale fetch cleanly; `CLS = 0.02`] |
| 5. Viewport & Scroll Sweep (`__runModCraftProbe` summary + `responsivePlan`) | `PASS` / `FAIL` / `UNVERIFIED` | [e.g., `PROBE_ANCHORS 320, 768, 1440` + breakpoint edges `599, 600, 767, 768` + top end `2560` tested; `HUNT_WIDTHS 390, 768, 1024, 1440`; `rigidSuspects 0`; extraction complete; `375–412` logged `INTERPOLATED`; `0` overflow, usable sticky height `68%`] |
| 6. Probe Manual-Required Set (`manualRequired` / `UNVERIFIED_NEEDS_INTERACTION`) | `UNVERIFIED` until exercised | [List every probe `manualRequired` item verbatim (composite key maps, 1.4.13 hover-bridge, post-delete focus, 2.4.11 Tab walk, chart data-table accuracy, 1.4.12 text spacing without the opt-in destructive run, captions, 2.2.1 timeout) with the live exercise still owed; `ASSISTED_CHECK` items go here too. Automated static checks (KB-01 Tab-stop count, KB-04 segmented, FOC-05 label-in-name, DAT-02 SVG text overlap, DAT-03 sticky ratio) are reported in the probe summary, not here] |

> Row 5 under Anchor + Inflection-Bound Sampling (MCUI-RESP-01..04) may log skipped intermediate widths as `INTERPOLATED` (ledger only, never `N/A`, never another width's PASS) only when the probe reported complete extraction (no inaccessible stylesheets, no `@container` breakpoints), `rigidSuspectCount === 0`, and the Layer 1 source scan found no JS width branches; profile-mandated widths (Split View, ultrawide/profile top end, `200%` zoom) are never skipped. Otherwise use the fixed fallback sweep and mark untested widths `UNVERIFIED`.

---

## 6. Top 3 Quick Wins
1. **[Quick Win 1 — High impact / low effort]:** [Selector + 1-line fix]
2. **[Quick Win 2 — High impact / low effort]:** [Selector + 1-line fix]
3. **[Quick Win 3 — High impact / low effort]:** [Selector + 1-line fix]
