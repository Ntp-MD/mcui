# Child Pack 01 — Product Discovery, AI Value & Trust

Load this playbook **before designing or scoping a new feature, flow, or AI capability**. It covers product decisions upstream of MCUI's UI/DOM audit floor.

## 1. AI Feature Value Filter

Do not ship AI features to look modern. Before adding any AI control, prompt box, or automation, confirm all four checks:

- **Real user friction:** Name the repeated, slow, or error-prone task the AI actually removes. If users did not ask for it and it does not save measurable time, cut it.
- **Better than manual UI:** Confirm a single button, preset, or structured filter would not solve the job faster and more predictably than a prompt.
- **Failure tolerance:** Define what happens when the model is wrong, slow, or uncertain (preview, edit, undo, or manual fallback). Never auto-commit irreversible changes silently.
- **No clutter tax:** Keep AI affordances proportional to value. One clear entry point beats sprinkling sparkle buttons across every toolbar.

## 2. Trust Over Addiction

Design for durable confidence, not short-term engagement spikes:

- **Drop manipulative patterns:** Reject fake scarcity, guilt-tripping opt-out copy, hidden cancellation flows, ambiguous toggles that widen sharing, and noisy streak/badge spam.
- **Make high-impact defaults visible:** Security, billing, privacy, and public-access toggles are trust decisions. Pair state changes with plain-language impact ("Anyone with this link can view") before and after activation.
- **Show evidence provenance:** Label estimates, sampled numbers, and AI-generated drafts distinctly from verified system records. Distinguish "unavailable" from confirmed `0`.

## 3. Continuous Discovery & Research Hygiene

Treat research as a weekly feedback loop, never a once-a-year project:

- **Mine support first:** Review support tickets, recurring user complaints, drop-off logs, and failed searches before running fresh interviews. Real friction beats hypothetical questions.
- **Avoid biased testers:** Do not repeatedly test the same friendly users or rely solely on professional panel testers who learn to "game" flows. Rotate in fresh target users who actually experience the problem.
- **Treat AI research output as untrusted hypotheses:** AI can accelerate interview planning, synthesis drafts, and pre-tests, but it cannot validate real human behavior. Verify every finding against real user actions, support records, or product metrics before shipping.
- **Build an evidence pipeline for reviews:** Link every design decision to one observable input (support theme, funnel drop-off, usability observation, or metric delta) so product discussions stay grounded in facts rather than opinions.

## 4. Beyond Static Screens: Adaptive & Agent-Era UX

When a product spans multiple viewports, devices, or AI-assisted workflows:

- **Design around intent, not just fixed paths:** Identify the user's goal ("compare options", "approve risk", "find overdue items") and keep core paths resilient whether driven by direct clicks, keyboard shortcuts, or an agent action.
- **Adaptive surface rules:** Plan how density, controls, and disclosure shift across context (quick status check on mobile, deep comparison on desktop, keyboard-first power actions) without duplicating parallel navigation systems.
- **Keep human control intact:** For agentic or multi-step automated flows, surface what the system plans to do, current step progress, pause/stop control, and an explicit approval gate for risky or irreversible actions.

## 5. Legal Accessibility Framing (POUR)

Treat accessibility as a legal and baseline product requirement, not a polish task deferred "when there is time." Before sign-off, pass all four POUR principles and hand concrete verification back to MCUI:

- **Perceivable:** Text, status, charts, and media remain distinguishable (contrast, alt text, non-color cues).
- **Operable:** Every flow works via keyboard alone (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc`, arrows) and comfortable pointer/touch targets.
- **Understandable:** Plain copy, predictable navigation, clear labels, and actionable inline errors.
- **Robust:** Valid semantic HTML and ARIA states that survive assistive tech, zoom, and multi-script input.

## Handoff to MCUI

Once scope and trust criteria are locked, continue through `mcui-02-taste-visual-direction.md` for visual decisions and close implementation with MCUI's mandatory 4-Layer Hunter, DOM probe, and release audit.
