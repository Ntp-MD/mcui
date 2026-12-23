# Child Pack 03 — Figma, Design System, MCP & Design-to-Code

Load this playbook **when creating, syncing, or translating designs between Figma (or AI prototyping tools), a live Design System, and production code**.

## 1. Prepare the Source Before Calling an Agent

Garbage structure produces brittle code. Before invoking Figma Agent, Figma MCP, or a design-to-code pass:

- **Use real Auto Layout and components:** Structure frames with Auto Layout, explicit padding/gap tokens, and named semantic layers. Avoid detached flat rectangles simulating buttons or cards.
- **Connect the Design System library first:** Bind fills, strokes, typography, spacing, and radii to variables/tokens. In agent tools that support library referencing, invoke existing components directly (for example via `@` component references) instead of letting the model invent parallel lookalikes.
- **Keep one source of truth:** Map Figma variables directly to the codebase's semantic tokens. Never maintain parallel hand-edited color/spacing lists in both places.

## 2. Intent-Driven Prompting & Variant Exploration

Move past fragile pixel-by-pixel prompting:

- **State intent, constraints, and states:** Specify the user goal, target platform/profile, linked design-system components, real content bounds (long strings, tall diacritics, empty/error states), and interactive logic—not just "make it pretty."
- **Request `3` variants upfront:** When exploring layout direction or motion presets with a design agent, ask for `3` distinct options in one pass to compare tradeoffs quickly instead of iterating blindly one tweak at a time.
- **Ask for adjacent states:** For any single screen, explicitly ask for the step *before* and the step *after* (empty, loading, confirmation, validation error, detail view) so flow consistency survives handoff.
- **Edit direct text/color changes manually:** For trivial copy tweaks or exact hex/token swaps inside design-generation tools (such as Figma Make), edit directly instead of spending prompt turns and risking unintended layout drift.

## 3. MCP & Design-to-Code Translation Discipline

When reading frames via **Figma MCP** or exporting code layers from design tools:

- **Inspect structure, not just screenshots:** Read layout constraints, exact token references, spacing, component variants, and state rules from the MCP payload or frame metadata rather than eyeballing pixels.
- **Reuse existing repo primitives:** Map incoming frames to the project's existing UI components and shared stylesheets (for TrendRail, `apps/web/components/ui` and `variables.css`). Never paste generated standalone CSS, hardcoded hex codes, `!important`, or foreign UI-kit dependencies into production.
- **Convert prototypes to real logic carefully:** Tools like Figma Make, Google Stitch, Claude Design, or interactive generators accelerate idea-to-prototype validation, but always verify state transitions, edge cases, async errors, keyboard navigation, and accessibility before treating generated output as production-ready.
- **Separate spec from implementation:** Capture layout rules, token mappings, responsive breakpoints, and interactive edge cases in a compact handoff spec before delegating coding work.

## 4. Two-Way Drift Check

When translating designs back from a live web app into Figma (or vice versa):

- Use auto-layout import/extension tools only as a starting scaffold, then re-bind variables and components to the canonical library.
- Compare both directions for missing states: disabled explanations, error copy, focus rings, keyboard focus order, mobile reflow, and dark-mode contrast.
- Audit every generated file diff carefully to ensure no duplicate utility systems or orphaned design tokens crept in.

## 5. Hygiene Against Hype & Unverified Tools

- **Verify current capabilities locally:** Third-party design plugins, community skills, and AI prototyping tools change rapidly. Never rely on unverified claims, sponsor demos, or comment-gated templates as architectural standards.
- **Favor repeatable rules over one-off tricks:** Save verified team conventions in shared design-system docs and tokens rather than scattering fragile ad-hoc prompts.

## Handoff to MCUI

Never mark a design-to-code task complete after MCP export or visual match alone. Run MCUI's 4-Layer Hidden UI Hunter, automated DOM probe, keyboard walk, and responsive profile sweep on the actual running app.
