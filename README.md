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
| `scripts/mcui-audit-probe.js` | Browser DOM geometry probe: `window.__runModCraftProbe({ profile })` |
| `assets/mcui-audit-report-template.md` | Mandatory audit report template |
| `assets/mcui-edge-case-payloads.json` | Synthetic edge-case test payloads (local/staging only; clean up after testing) |

## How to use

1. Start with `SKILL.md` and declare the audit depth and viewport profile.
2. Load only the child playbooks and surface modules the task needs.
3. When a live DOM is available, run `window.__runModCraftProbe({ profile })` from `scripts/mcui-audit-probe.js` at each anchor width.
4. Report results using `assets/mcui-audit-report-template.md`, separating verified findings from unverified ones.

## Scope

MCUI covers viewport profiles from 320px to 2560px, WCAG 2.2 AA checks, and multi-script / IME / RTL considerations. It is a prompt-and-probe skill pack: the Markdown files define the standard, and the probe script collects objective DOM measurements.

## Version

Initial public release, packaged from the OpenBot team shared skill `mcui` (Modular + Probe Edition).

## License

MIT. See `LICENSE`.
