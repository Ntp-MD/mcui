# Child Pack 04 — Motion, Micro-Interactions & Restrained 3D/SVG

Load this playbook **when deciding where to add animation, translating motion specs from Figma Motion or references into code, or refining interactive polish**. MCUI's motion safety floor always wins over decorative ambition.

## 1. Decide Where Motion Earns Its Keep

Animate only to explain spatial change, confirm action, or guide focus—never to decorate idle UI:

- **High-value opportunities:** State feedback (button press, copy confirmation, toggle slide), spatial continuity (drawer/sheet/modal enter-exit, tab indicator glide, expandable disclosure), list changes (insert/remove/reorder), and loading-to-content handoff.
- **Zero-motion zones:** Dense operational tables during fast scanning, static reading text, high-frequency error banners, and endless looping ambient effects next to active controls.
- **Find opportunities systematically:** Walk the user flow step by step and mark moments where something abruptly *pops* or *disappears* without explanation. Fix those seams first before adding showpiece transitions.

## 2. Choreography & Parameter Discipline

Keep motion crisp, calm, and physically consistent across the product:

- **Durations:** Immediate feedback `< 100ms`; UI transitions `150–250ms` ease-out on enter, `120–150ms` on exit (faster out than in so interfaces never feel sluggish). Reserve slightly longer durations only for large page/view transitions with clear spatial purpose.
- **Compositor-only properties:** Animate `transform` and `opacity` (and GPU-friendly clip/mask only when measured smooth). Avoid animating `width`, `height`, `top`, `left`, or layout-thrashing blur/shadows on scroll or lists.
- **Consistent easing vocabulary:** Choose one primary deceleration curve for entrances, one quick curve for exits, and one subtle spring preset only if the design system calls for tactile physics. Never mix random easings across sibling components.
- **Coordinate enter/exit cleanly:** Prevent overlap glitches during rapid clicks or tab switching (interruptible transitions that reverse cleanly from their current position rather than snapping).

## 3. Translating Reference Motion & Figma Motion to Code

- **Extract exact timing and curves:** When working from a Figma Motion frame or a real-world app motion reference (such as patterns studied from real app catalogs), capture **property, start/end value, duration, delay/stagger, and exact easing/spring parameters** before coding.
- **Start from presets, refine minimally:** Reuse established motion presets or shared transition tokens instead of hand-tuning ad-hoc keyframes for every element.
- **Code cleanly against real triggers:** Tie animations to actual state changes (`data-state`, CSS transitions, native view transitions, or the project's existing animation helper) and avoid heavy runtime libraries for simple hover/disclosure states.

## 4. Restrained 3D, Isometric SVG & Shaders

Interactive 3D transforms, isometric SVG diagrams, and shader accents belong mainly on marketing heroes, onboarding explainers, or empty-state storytelling—not dense daily workflows:

- **Performance budget:** Gate heavy shaders/3D behind progressive enhancement, explicit dimensions (prevent `CLS`), lazy initialization below the fold, and a clean static fallback.
- **Touch & keyboard parity:** Ensure interactive SVGs/diagrams degrade cleanly on touch devices (no hover-only reveals) and expose accessible text/ARIA summaries for key meaning.
- **Readability first:** Never put moving shaders, parallax backgrounds, or high-contrast animated gradients behind reading copy or primary form inputs.

## 5. Mandatory Safety Floor (Verify in MCUI)

Before closing any motion change, verify all safety checks back inside MCUI:

- Honor `@media (prefers-reduced-motion: reduce)` by disabling or cross-fading non-essential movement while preserving state clarity.
- Maintain zero flashing above `3Hz`.
- Verify zero `CLS`, zero scroll-lock leaks, zero clipped focus rings, and smooth INP `< 200ms` under live interaction.
