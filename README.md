# MCUI — Mod Craft UI

A modular UX/UI skill pack and evidence-based audit standard for AI coding agents and human reviewers. MCUI combines a mandatory hidden-surface audit gate with optional child playbooks for product/trust discovery, visual direction, Figma-to-code workflows, and motion/interaction craft.

## What is in this repository

| Path | Purpose |
|---|---|
| `SKILL.md` | Main entry point: prime directives, router, audit sequence, and gates |
| `references/pack/mcui-01-product-trust-discovery.md` | Product discovery, AI value filter, trust vs. dark patterns |
| `references/pack/mcui-02-taste-visual-direction.md` | Visual taste lock, color/type direction, anti-slop checks |
| `references/pack/mcui-03-figma-mcp-workflow.md` | Figma / MCP-to-code handoff workflow |
| `references/pack/mcui-04-motion-interaction-craft.md` | Motion and interaction craft |
| `references/mcui-surface-modules.md` | Conditional surface modules A–F (dashboards, tables, charts, forms, settings, overlays, AI chat) |
| `references/mcui-gap-closure-rules.md` | Gap-closure rules Areas 1–9: normative WCAG 2.2 / WAI-ARIA thresholds separated from platform recommendations and explicitly unverified numerics, PASS/FAIL thresholds per viewport profile, probe false-positive guards, and the atomic Rule-ID checklist (MCUI-FM/KB/FOC/SRF/DAT/LOC/SYS/SEM) |
| `scripts/mcui-audit-probe.js` | Browser DOM geometry probe: `window.__runModCraftProbe({ profile })` |
| `assets/mcui-audit-report-template.md` | Mandatory audit report template |
| `assets/mcui-edge-case-payloads.json` | Synthetic edge-case test payloads (local/staging only; clean up after testing) |

## How to use

1. Start with `SKILL.md` and declare the audit depth and viewport profile.
2. Load only the child playbooks and surface modules the task needs; add `references/mcui-gap-closure-rules.md` whenever Area 1–9 surfaces are present or a Full Compliance score is required.
3. When a live DOM is available, run `window.__runModCraftProbe({ profile })` from `scripts/mcui-audit-probe.js` at each anchor width. The probe is label-union aware, applies the WCAG 2.5.8 spacing-circle exception on Desktop, and returns interaction-only checks under `manualRequired` as `UNVERIFIED_NEEDS_INTERACTION`.
4. Report results using `assets/mcui-audit-report-template.md`, scoring with the atomic Rule IDs so each check contributes at most one point to its domain denominator, and separating verified findings from unverified ones.

## Scope

MCUI covers viewport profiles from 320px to 2560px, WCAG 2.2 AA checks, and multi-script / IME / RTL considerations. It is a prompt-and-probe skill pack: the Markdown files define the standard, and the probe script collects objective DOM measurements.

## Version

Gap-closure release: adds `references/mcui-gap-closure-rules.md` (Areas 1–9 with atomic Rule IDs), probe false-positive guards with `manualRequired` output, and matching SKILL.md/template wiring. Packaged from the OpenBot team shared skill `mcui` (Modular + Probe Edition).

## License

MIT. See `LICENSE`.
