---
name: mcui
description: >-
  Use when designing, building, reviewing, or auditing web UI for hidden
  states, responsive/viewport defects, or WCAG 2.2 AA failures. Unified
  UX/UI Skill Pack & Audit Standard (MCUI Modular + Probe Edition): routes
  upstream child playbooks (Product/Trust Discovery, Visual Taste &
  Anti-Slop, Figma/MCP-to-Code, Motion & Interaction Craft) and enforces the
  4-layer hidden UI hunter, automated DOM geometry probe, and evidence-based
  audits across configurable viewport profiles (320-2560px): dashboards,
  tables, charts, forms, settings, overlays, AI chat, and multi-script/IME/RTL.
---

# Mod Craft UI — UX/UI Skill Pack (Modular + Probe Edition)

MCUI is **one skill pack in five parts**. This file is Part 1 — Guidance: the passive
router that stays loaded. Load the other parts only when the task reaches them;
never preload the whole pack for a small fix.

## The five parts

| Part | File | Load when | Owns |
|---|---|---|---|
| **1. Guidance (passive)** | this `SKILL.md` | always (router only) | prime directives, routing, when-to-use |
| **2. Rules** | `references/rules/mcui-craft-floor.md`, `references/rules/mcui-gap-closure-rules.md`, `references/rules/mcui-surface-modules.md` | judging any UI surface against a threshold | every PASS/FAIL number, `[REQ]/[REC]/[CONV]/[TASTE]` tags, atomic Rule IDs (`MCUI-FM/VIS/NAV/KB/FOC/SRF/DAT/LOC/SYS/GOV/SEM`) |
| **3. Audit** | `references/audit/mcui-audit-procedure.md` + `scripts/mcui-audit-probe.js` | reviewing, hunting, scoring, or signing off | safety gate (Step 0), audit depth & viewport profiles, 4-Layer Hunter, trigger matrix, width sweep (`PROBE_ANCHORS` / `HUNT_WIDTHS`, `INTERPOLATED` ledger status), Score + Coverage |
| **4. Solution** | `references/solution/mcui-solution-recipes.md` | fixing a finding or building new UI | build mode and per-family fix recipes that reference Part 2 Rule IDs |
| **5. Verify** | `references/verify/mcui-verify-procedure.md` + `assets/mcui-audit-report-template.md` | rechecking fixes, upgrading verdicts, sign-off | evidence rules (`PASS/FAIL/UNVERIFIED/N/A/INTERPOLATED/WAIVED/ADVISORY`), probe rerun, `manualRequired` handling, sign-off gates |

**One-source rule:** thresholds live in Part 2 only. Parts 3–5 reference Rule IDs and
tags and never restate a number — a restated number is drift (see G03/G07 in the
review history). If a recipe and Part 2 disagree, Part 2 wins and the recipe is a bug.

## Prime Directives

1. **Project style wins on aesthetics; safety floors always win on usability.** Respect the target's design tokens, component library, CSS architecture, and brand voice. Never override accessibility, contrast, keyboard, or pointer/touch-ergonomics floors for layout preference.
2. **Decision-first, zero slop.** Name the screen's primary user decision and primary metric/action before styling or auditing. Cut decorative chrome that adds no meaning.
3. **Measured evidence only.** Verdicts and their upgrade rules live in Part 5 — Verify; never count `N/A`, `INTERPOLATED`, or `UNVERIFIED` as `PASS`, and never mark interaction-only states `PASS` from a static scan.

## Guidance playbooks (thinking/building inputs, load on demand)

Child playbooks under `references/guidance/` are inputs to Part 1 thinking, not the audit gate:

- **`references/guidance/mcui-01-product-trust-discovery.md`** — Load *before* scoping a new feature or AI capability (AI value filter, Trust vs dark patterns, Continuous Discovery, support mining, adaptive UX, POUR legal framing).
- **`references/guidance/mcui-02-taste-visual-direction.md`** — Load *before* styling a new screen, redesign, or fixing an AI-generated look (pre-build taste lock, `60/30/10` + blur test, tinted neutrals, OKLCH gradients, space-over-borders, type ratio).
- **`references/guidance/mcui-03-figma-mcp-workflow.md`** — Load when working across Figma, Design Systems, MCP, Figma Make / Stitch, or design-to-code handoff (auto-layout prep, `@` component refs, 3-variant exploration, drift checks).
- **`references/guidance/mcui-04-motion-interaction-craft.md`** — Load when designing or coding transitions, micro-interactions, Figma Motion translation, or restrained SVG/3D/shaders (earning motion, choreography, easing consistency, static fallbacks).

Keep tasks lightweight: for small bug fixes, table tweaks, or compliance audits on existing UI, skip `references/guidance/*` and run Parts 2–3 directly. MCUI remains the **single mandatory audit and release gate** for all UI work.

## Route by task

- **Build new UI:** Part 1 directives → relevant Guidance playbook → Part 4 build mode → Quick audit (Part 3) → Part 5 recheck.
- **Review / audit existing UI:** Part 3 procedure (Step 0 safety gate first) with Part 2 rules for the surfaces present → report on the Part 5 template.
- **Fix a finding:** Part 2 rule for the threshold → Part 4 recipe for the family → Part 5 recheck before any verdict changes.
- **Full Compliance sign-off:** Part 3 full procedure + Part 5 sign-off gates. Score and Coverage are computed in Part 3 (`Coverage = (PASS + FAIL) / (PASS + FAIL + UNVERIFIED)`); sign-off additionally requires Part 5 gates to pass.
- **Desktop profile note:** WCAG `[REQ 1.4.10]` Reflow (320 CSS px effective, e.g. 1280px at 400% zoom) and `[REQ 1.4.4]` text resize apply in the Desktop profile too — they are `FAIL`-able, never `N/A (Desktop profile)`. Touch floors are tagged `[CONV-TOUCH-44/48]` (house rule), while 24px is `[REQ 2.5.8]` in every profile. Full profile text: Part 3.

Old pre-restructure paths (`references/mcui-gap-closure-rules.md`, `references/mcui-surface-modules.md`, `references/pack/*`) are redirect stubs; canonical copies live in Parts 1–2 above.
