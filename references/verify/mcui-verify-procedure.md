# MCUI Part 5 — Verify: Recheck, Evidence & Sign-Off

> How a fix earns a verdict change and how sign-off is granted. Owns no thresholds:
> numbers come from Part 2 — Rules; hunting/scoring mechanics from Part 3 — Audit;
> fix patterns from Part 4 — Solution. Tooling: `scripts/mcui-audit-probe.js` (rerun),
> `assets/mcui-audit-report-template.md`, `assets/mcui-edge-case-payloads.json`, `tests/probe.spec.js`.

## Verdict honesty (evidence rules)

**Strict verdict honesty (measured evidence only).** Record every checked item as `PASS` (with measured DOM/code evidence), `FAIL` (with measured evidence + concrete fix), `UNVERIFIED` (blocked or static-only + exact blocking reason), or `N/A` (feature absent or outside active Viewport Profile + reason). Ledger-only statuses: `INTERPOLATED` (width inside the profile that the fast path skipped; never counts as PASS), `WAIVED` (a FAIL accepted with owner, reason, and expiry date; counts as FAIL, and P0 `FAIL`s can never be waived), and `ADVISORY` (`[TASTE]` observation; never counts in the score and never blocks sign-off). Never count `N/A` or `UNVERIFIED` as `PASS`. Never mark keyboard, focus, touch, async, or click-to-reveal states `PASS` from static screenshots alone. Interaction-only criteria the probe cannot exercise (composite key maps, tooltip hover-bridge/Esc/persistence, post-delete focus, caption accuracy, timeout warnings) must be reported as `UNVERIFIED` / `UNVERIFIED_NEEDS_INTERACTION` from the probe's `manualRequired` list, never upgraded to `PASS` by a clean static scan. Such an item may be upgraded only with recorded interaction evidence (steps taken, observed outcome, width, browser/device); record that evidence verbatim and keep the original `manualRequired` entry visible in the report. Write the report in the user's language; keep Rule IDs, selectors, and code exactly as they are.

## Recheck after fixes (Step 8)

**Recheck fixes (Audit step 8):** After fixes are applied, re-run the probe and the specific trigger steps for every changed surface and update its verdict with new measured evidence (never edit a verdict by assertion). Repeat steps 3–7 on the changed surfaces until each `FAIL` is remeasured or remains openly reported; list everything still `UNVERIFIED` in the handoff.

## Sign-off gates

- Full Compliance sign-off requires the coverage minimums and the P0 gate stated in
  `audit/mcui-audit-procedure.md` (Audit Depth) — a high score with low coverage never reads as ready.
  Any `P0` `FAIL` or `UNVERIFIED` blocks sign-off regardless of score or coverage.
- `[TASTE]` items are `ADVISORY`: reported, never counted, never blocking
  (tag ceilings in `rules/mcui-craft-floor.md`).
- Interaction-only checks copied from the probe `manualRequired` list stay
  `UNVERIFIED_NEEDS_INTERACTION` until recorded interaction evidence upgrades them
  (steps taken, observed outcome, width, browser/device) — a clean static scan never upgrades them.

## Verifying this skill pack itself

```powershell
npm run check   # probe syntax + payloads JSON
npm test        # JSDOM regression fixtures (also run in CI on every push/PR)
```

After changing any Part 2 threshold or probe behavior, re-run both and re-run the
probe on a known fixture surface before publishing a new revision.
