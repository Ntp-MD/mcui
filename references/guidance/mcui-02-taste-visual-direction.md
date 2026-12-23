# Child Pack 02 — Visual Direction, Taste & Anti-Slop

Load this playbook **before styling a new screen, redesigning an existing surface, or correcting an "AI-generated" generic look**. Project tokens and brand direction always take precedence over defaults here.

## 1. Pre-Build Taste Lock

Prevent generic, template-feeling UI by locking five explicit choices before writing CSS:

- **Primary job and focal point:** Name the single decision or action this screen exists to support. Everything else plays a secondary visual role.
- **Surface mood and polarity:** Define background polarity, elevation layers, and contrast temperature (cool slate, warm paper, neutral zinc) in tokens.
- **Type scale ratio:** Pick one ratio (for example `1.25`: `16 / 20 / 25 / 31 / 39px`) and stay within `4–5` sizes and `2` main weights (regular for reading, semibold/bold for anchors) per screen. Avoid sizes separated by `1px` that look like accidents.
- **Icon library consistency:** Do not accept a default starter icon set blindly if brand differentiation matters. Use one cohesive icon family and stroke weight across the app (for example pairing regular in app UI with a heavier/duotone style only if the system intentionally supports it). Never mix rounded, sharp, filled, and thin strokes arbitrarily.
- **Reference anchor:** Pull `1–3` concrete real-world reference screens (from proven product patterns or the project's own best screens) to codify reusable spacing, contrast, and density rules rather than vague adjectives like "modern" or "clean."

## 2. Color Balance & Anti-Glare Discipline

- **60 / 30 / 10 visual budget:** Aim for roughly `60%` neutral canvas, `30%` secondary surfaces/navigation/cards, and `<= 10%` saturated accent. If the primary accent appears on more than `3` competing focal elements in a single viewport, nothing stands out.
- **Blur check:** Mentally (or visually) blur the layout. You should read three calm flat zones (`60 / 30 / 10`), not confetti dots of competing hues.
- **Tint your neutrals:** Blend a subtle hint (~`4%`) of the brand accent hue into neutral grays when creating a new palette so surfaces feel intentionally warm or cool rather than flat factory gray.
- **Avoid pure `#000000` in dark UI:** Use layered near-black tones matched to the brand hue (such as deep navy, slate, obsidian, or charcoal) where lighter layers represent higher elevation. Always re-verify `>= 4.5:1` text contrast inside nested cards and tinted badges.
- **Interpolate gradients in OKLCH:** CSS gradients interpolated in sRGB pass straight through gray between complementary hues (for example blue to yellow turns muddy mid-way). Prefer `linear-gradient(in oklch, ...)` when smooth perceptual vibrancy matters and brand tokens permit it.

## 3. Space, Borders & Optical Hierarchy

- **Snap every gap to one scale:** Pick values from one spacing ladder (`4 / 8 / 16 / 24 / 32 / 48px`). Eliminate arbitrary gaps (`13px`, `15px`, `19px`). Use roughly `3` dominant gap values per screen (tight inside groups, default between siblings, generous between sections).
- **Space before borders:** Separate groups with gap (`24px+` between sections) or a subtle surface shift before drawing a line.
- **One divider per level:** Never put a border around a card *and* a divider under every row that duplicates the bottom edge. Keep leftover dividers subtle (`6–8%` opacity) and **inset row dividers to start at the text column**, keeping the leading icon column clean.
- **Save strong borders for meaning:** Reserve visible high-contrast borders for interactive inputs (`>= 3:1` contrast so fields never read as plain text), active focus rings, and selected states.

## 4. Typography & Readability Ratios

- **Body floor:** Use `16px` body text for reading-heavy web surfaces (`14px` minimum for dense app chrome only where justified by the design system). Smaller sizes (`>= 12px`) belong only to labels and metadata, never paragraphs.
- **Dynamic line-height:** Shrink line-height as font size grows (`~1.5` for body copy, `~1.2` for large headings in Latin; keep `>= 1.35–1.5` for Thai and tall-diacritic scripts inside pills, buttons, and inputs).
- **Alignment and leading rails:** Keep shared left edges across stacked blocks. Random offsets make structured interfaces look broken even when colors match.

## 5. Codifying Brand Taste for AI Reuse

When working with AI coding or design agents, extract concrete rules from the project's strongest screens rather than repeating ad-hoc style tweaks:

- Record exact token names, spacing ladder, radius nesting rule, elevation layers, button hierarchy, empty-state tone, and forbidden patterns in one concise project spec (e.g., respect the project's named token set and shared CSS layers).
- Never copy third-party hex codes directly into a project that already has a semantic token system. Map inspiration into existing tokens or propose token additions explicitly.

## Handoff to MCUI

Once visual choices are locked, build or translate them through `mcui-03-figma-mcp-workflow.md` (when using Figma/MCP) and `mcui-04-motion-interaction-craft.md` (when adding motion), then verify contrast, optical geometry, multi-script clipping, and responsive parity in MCUI.
