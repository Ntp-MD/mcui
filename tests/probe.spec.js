'use strict';
/**
 * MCUI probe regression fixtures (MCUI-BUG-08).
 * Run: npm install --no-save jsdom@26 && npm test
 *
 * JSDOM has no layout, so fixtures patch getBoundingClientRect from a
 * data-rect="left,top,width,height" attribute on each element.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

let JSDOM;
try {
  ({ JSDOM } = require('jsdom'));
} catch (err) {
  throw new Error('jsdom is required for probe tests: run "npm install --no-save jsdom@26" first');
}

const root = path.join(__dirname, '..');
const probeSource = fs.readFileSync(path.join(root, 'scripts', 'mcui-audit-probe.js'), 'utf8');

function runProbe(html, options = {}) {
  const dom = new JSDOM(
    `<!doctype html><html><head><title>fixture</title></head><body>${html}</body></html>`,
    { url: 'https://example.test/', runScripts: 'outside-only', pretendToBeVisual: true }
  );
  const { window } = dom;
  window.CSS = window.CSS || { escape: (s) => String(s) };
  if (!window.matchMedia) {
    window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
  }
  const rectFromData = function () {
    const d = this.getAttribute && this.getAttribute('data-rect');
    if (d) {
      const [x, y, w, h] = d.split(',').map(Number);
      return { x, y, left: x, top: y, right: x + w, bottom: y + h, width: w, height: h };
    }
    return { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
  };
  window.HTMLElement.prototype.getBoundingClientRect = rectFromData;
  if (window.SVGElement) window.SVGElement.prototype.getBoundingClientRect = rectFromData;
  window.eval(probeSource);
  return window.__runModCraftProbe({ profile: 'Desktop', ...options });
}

const issues = (result) => result.details.semanticViolations.map((v) => v.issue);

test('BUG-01: sr-only/off-screen input unions only visible label rects', () => {
  const result = runProbe(`
    <label data-rect="100,100,16,16">
      <input type="checkbox" name="agree" data-rect="-15984,0,1,1" style="position:absolute;opacity:0">
      Agree
    </label>
    <button type="button" aria-label="Next step" data-rect="120,100,16,16">›</button>
  `);
  // 16x16 label + 16x16 button 20px center-to-center: both must fail the
  // spacing circle. With the phantom union the checkbox rect spanned
  // ~16,000px and falsely passed.
  assert.ok(result.details.targetViolations.length >= 1, 'expected a spacing-circle target violation');
  assert.ok(
    result.details.targetViolations.some((v) => v.selector.includes('input') || v.selector.includes('button')),
    `unexpected violations: ${JSON.stringify(result.details.targetViolations)}`
  );
});

test('BUG-02: inline link in prose is exempt, standalone nav link is not', () => {
  const result = runProbe(`
    <p>Some surrounding prose text <a id="prose-link" href="#" data-rect="0,100,16,16">link</a> and more prose follows here</p>
    <nav><a id="nav-link" href="#" data-rect="0,140,16,16">Home</a></nav>
    <button type="button" data-rect="20,140,16,16">…</button>
  `);
  const selectors = result.details.targetViolations.map((v) => v.selector);
  assert.ok(selectors.some((s) => s.includes('#nav-link')), `nav link should fail, got ${selectors}`);
  assert.ok(!selectors.some((s) => s.includes('#prose-link')), `prose link should be exempt, got ${selectors}`);
});

test('BUG-03: nested sticky bars sharing a Y-band are not double-counted', () => {
  const result = runProbe(`
    <header data-rect="0,0,1000,60" style="position:sticky;top:0">
      <div data-rect="0,0,1000,60" style="position:fixed;top:0">Bar</div>
      Title
    </header>
  `);
  // Default JSDOM viewport is 1024x768: merged band is 60px -> 92% usable.
  assert.equal(result.summary.usableViewportHeightPct, 92);
  assert.equal(result.details.stickyBars.length, 2);
});

test('BUG-03: indeterminate <progress> is not a determinate range violation', () => {
  const result = runProbe(`
    <progress aria-label="Loading"></progress>
    <div role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="150" data-rect="0,40,100,16"></div>
  `);
  const found = issues(result);
  assert.ok(found.some((i) => i.includes('outside')), 'out-of-range role=progressbar should be flagged');
  assert.ok(
    !result.details.semanticViolations.some((v) => v.selector.startsWith('progress') && v.issue.includes('outside')),
    `indeterminate progress falsely flagged: ${JSON.stringify(result.details.semanticViolations)}`
  );
});

test('BUG-03/04: aria-labelledby strips aria-hidden text; FOC-05 label-in-name', () => {
  const result = runProbe(`
    <span id="save-label"><span aria-hidden="true">icon_ligature</span>Save</span>
    <button type="button" aria-labelledby="save-label" data-rect="0,0,80,32">Save</button>
    <button type="button" aria-label="Cancel" data-rect="0,48,80,32">Save</button>
  `);
  const foc = issues(result).filter((i) => i.startsWith('MCUI-FOC-05'));
  assert.equal(foc.length, 1, `expected exactly the aria-label mismatch, got ${JSON.stringify(foc)}`);
});

test('BUG-04: KB-01 composite Tab-stop count flags >1, accepts roving tabindex', () => {
  const broken = runProbe(`
    <div role="toolbar" aria-label="Edit" data-rect="0,0,200,40">
      <button type="button" data-rect="0,0,40,32">A</button>
      <button type="button" data-rect="48,0,40,32">B</button>
      <button type="button" data-rect="96,0,40,32">C</button>
    </div>
  `);
  assert.ok(issues(broken).some((i) => i.startsWith('MCUI-KB-01')));

  const roving = runProbe(`
    <div role="toolbar" aria-label="Edit" data-rect="0,0,200,40">
      <button type="button" data-rect="0,0,40,32">A</button>
      <button type="button" tabindex="-1" data-rect="48,0,40,32">B</button>
      <button type="button" tabindex="-1" data-rect="96,0,40,32">C</button>
    </div>
  `);
  assert.ok(!issues(roving).some((i) => i.startsWith('MCUI-KB-01')));
});

test('BUG-04: KB-04 segmented control with >5 segments is flagged', () => {
  const btns = [1, 2, 3, 4, 5, 6].map((n) =>
    `<button type="button" aria-pressed="${n === 1}" data-rect="${(n - 1) * 48},0,44,40">${n}</button>`).join('');
  const result = runProbe(`<div data-mcui-segmented data-rect="0,0,300,44">${btns}</div>`);
  assert.ok(issues(result).some((i) => i.startsWith('MCUI-KB-04')));
  assert.ok(result.summary.segmentedViolationCount >= 1);
});

test('BUG-04: DAT-03 sticky first column over 45% convention is flagged', () => {
  const result = runProbe(`
    <table data-rect="0,0,320,200">
      <tr><th data-rect="0,0,200,40" style="position:sticky;left:0">Sticky</th><th data-rect="200,0,120,40">B</th></tr>
      <tr><td data-rect="0,40,200,40" style="position:sticky;left:0">x</td><td data-rect="200,40,120,40">y</td></tr>
    </table>
  `, { profile: 'Mobile+Tablet' });
  assert.ok(issues(result).some((i) => i.startsWith('MCUI-DAT-03')), JSON.stringify(issues(result)));
});

test('BUG-05: every domain D1-D7 has at least 4 atomic Rule IDs', () => {
  const md = fs.readFileSync(path.join(root, 'references', 'rules', 'mcui-gap-closure-rules.md'), 'utf8');
  const counts = {};
  md.split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\| (MCUI-[A-Z]+-\d+) \| (D[1-7]) /);
    if (m) counts[m[2]] = (counts[m[2]] || 0) + 1;
  });
  for (let d = 1; d <= 7; d++) {
    assert.ok((counts[`D${d}`] || 0) >= 4, `D${d} has only ${counts[`D${d}`] || 0} Rule IDs`);
  }
});

test('RESP-02: responsivePlan extracts px/em/range breakpoints and suggests anchor+edge widths', () => {
  const result = runProbe(`
    <style>
      @media (min-width: 600px) { .a { color: red; } }
      @media (max-width: 48em) { .b { color: red; } }
      @media screen and (width >= 700px) { .c { color: red; } }
    </style>
    <div class="a" data-rect="0,0,100,40">Fluid</div>
  `, { profile: 'Mobile+Tablet' });
  const plan = result.details.responsivePlan;
  assert.ok(plan, 'responsivePlan missing from details');
  assert.deepEqual(Array.from(plan.anchorWidths), [320, 768]);
  assert.deepEqual(Array.from(plan.detectedBreakpoints), [600, 700, 768]);
  assert.ok(plan.suggestedWidths.includes(599), `b-1 edge missing: ${plan.suggestedWidths}`);
  assert.ok(plan.suggestedWidths.includes(600), `b edge missing: ${plan.suggestedWidths}`);
  assert.ok(plan.suggestedWidths.includes(1366), `profile top end missing: ${plan.suggestedWidths}`);
  assert.equal(plan.inaccessibleStylesheetCount, 0);
  assert.equal(plan.extractionComplete, true);
  assert.equal(plan.fastPathEligible, true);
  assert.equal(result.summary.responsiveBreakpointCount, 3);
});

test('RESP-02: rigid suspects flag min-width and flex-nowrap sums past the profile floor', () => {
  const result = runProbe(`
    <div data-rect="0,0,300,40" style="min-width:300px">Rigid</div>
    <div data-rect="0,48,400,40" style="display:flex;flex-wrap:nowrap">
      <span data-rect="0,48,200,40" style="flex-shrink:0">One</span>
      <span data-rect="200,48,200,40" style="flex-shrink:0">Two</span>
    </div>
  `, { profile: 'Mobile+Tablet' });
  const plan = result.details.responsivePlan;
  assert.ok(plan.rigidSuspectCount >= 2, `expected >=2 rigid suspects, got ${JSON.stringify(plan.rigidSuspects)}`);
  assert.ok(plan.rigidSuspects.some((s) => s.reasons.some((r) => r.includes('min-width'))), 'min-width suspect missing');
  assert.ok(plan.rigidSuspects.some((s) => s.reasons.some((r) => r.includes('flex-nowrap'))), 'flex-nowrap suspect missing');
  assert.equal(result.summary.responsiveFastPathEligible, false);
});

test('RESP-02: Desktop anchors are 1024/1920 and out-of-profile breakpoints are excluded', () => {
  const result = runProbe(`
    <style>@media (min-width: 600px) { .a { color: red; } }</style>
    <div class="a" data-rect="0,0,100,40">Fluid</div>
  `, { profile: 'Desktop' });
  const plan = result.details.responsivePlan;
  assert.deepEqual(Array.from(plan.anchorWidths), [1024, 1920]);
  assert.deepEqual(Array.from(plan.detectedBreakpoints), []);
  assert.deepEqual(Array.from(plan.suggestedWidths), [1024, 1920, 2560]);
});

test('BUG-06/07: no internal project names in pack playbooks; SC 2.2.1 is level A', () => {
  const packDir = path.join(root, 'references', 'guidance');
  fs.readdirSync(packDir).forEach((file) => {
    const text = fs.readFileSync(path.join(packDir, file), 'utf8');
    assert.ok(!/TrendRail|Bento Cobalt/.test(text), `${file} leaks an internal project name`);
  });
  const rules = fs.readFileSync(path.join(root, 'references', 'rules', 'mcui-gap-closure-rules.md'), 'utf8');
  assert.ok(rules.includes('SC 2.2.1 (A)'));
  assert.ok(!rules.includes('SC 2.2.1 (AA)'));
});

test('RESP-01/Phase1 docs: safety gate, Desktop reflow, one width table, INTERPOLATED, coverage', () => {
  const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  assert.ok(skill.includes('Use when designing, building, reviewing, or auditing web UI'), 'description must state when to use the skill');
  const audit = fs.readFileSync(path.join(root, 'references', 'audit', 'mcui-audit-procedure.md'), 'utf8');
  assert.ok(audit.includes('Environment safety gate'), 'step 0 safety gate missing from Part 3 — Audit');
  assert.ok(skill.includes('Step 0'), 'SKILL.md router must point at the Step 0 safety gate');
  assert.ok(skill.includes('[REQ 1.4.10]') && skill.includes('400% zoom'), 'Desktop 1.4.10 reflow rule missing');
  assert.ok(skill.includes('`PROBE_ANCHORS`') && skill.includes('`HUNT_WIDTHS`'), 'named width sets missing');
  assert.ok(skill.includes('`INTERPOLATED'), 'INTERPOLATED ledger status missing');
  assert.ok(!skill.includes('N/A — fluid interpolation'), 'skipped in-profile widths must not be logged as N/A');
  assert.ok(skill.includes('Coverage = (PASS + FAIL) / (PASS + FAIL + UNVERIFIED)'), 'coverage formula missing');
  assert.ok(skill.includes('[CONV-TOUCH-44/48]'), 'touch target house-rule tag missing');
  const template = fs.readFileSync(path.join(root, 'assets', 'mcui-audit-report-template.md'), 'utf8');
  assert.ok(template.includes('Environment Safety Gate (Step 0)'), 'template safety gate field missing');
  assert.ok(template.includes('Coverage (%)'), 'template coverage column missing');
  assert.ok(!template.includes('fluid-interpolation `N/A`'), 'template still logs skipped widths as N/A');
});

test('ARCH v1.3.0: five-part structure is wired from SKILL.md and old paths are stubs', () => {
  const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  const parts = [
    'references/rules/mcui-craft-floor.md',
    'references/rules/mcui-gap-closure-rules.md',
    'references/rules/mcui-surface-modules.md',
    'references/audit/mcui-audit-procedure.md',
    'references/solution/mcui-solution-recipes.md',
    'references/verify/mcui-verify-procedure.md',
  ];
  for (const p of parts) {
    assert.ok(fs.existsSync(path.join(root, p)), `missing part file: ${p}`);
    assert.ok(skill.includes(p), `SKILL.md router does not reference ${p}`);
  }
  for (const p of ['mcui-01-product-trust-discovery.md', 'mcui-02-taste-visual-direction.md',
    'mcui-03-figma-mcp-workflow.md', 'mcui-04-motion-interaction-craft.md']) {
    assert.ok(fs.existsSync(path.join(root, 'references', 'guidance', p)), `missing guidance playbook: ${p}`);
  }
  // Thresholds extracted verbatim into Part 2 / Part 3 (not lost in the split).
  const craft = fs.readFileSync(path.join(root, 'references', 'rules', 'mcui-craft-floor.md'), 'utf8');
  assert.ok(craft.includes('[REQ 1.4.3/1.4.11/1.4.1]'), 'craft floor contrast rule missing from Part 2');
  const audit = fs.readFileSync(path.join(root, 'references', 'audit', 'mcui-audit-procedure.md'), 'utf8');
  assert.ok(audit.includes('4-Layer Hidden') || audit.includes('4-Layer'), 'hunter missing from Part 3');
  assert.ok(audit.includes('FALLBACK_FULL'), 'fallback sweep missing from Part 3');
  const verify = fs.readFileSync(path.join(root, 'references', 'verify', 'mcui-verify-procedure.md'), 'utf8');
  assert.ok(verify.includes('UNVERIFIED_NEEDS_INTERACTION'), 'verify evidence rules missing from Part 5');
  const solution = fs.readFileSync(path.join(root, 'references', 'solution', 'mcui-solution-recipes.md'), 'utf8');
  assert.ok(solution.includes('MCUI-KB') && solution.includes('MCUI-FM'), 'solution recipes missing rule families');
  // Pre-restructure paths remain as short redirect stubs, not duplicate content.
  for (const stub of ['references/mcui-gap-closure-rules.md', 'references/mcui-surface-modules.md']) {
    const text = fs.readFileSync(path.join(root, stub), 'utf8');
    assert.ok(text.length < 500 && text.includes('Moved'), `${stub} is not a short redirect stub`);
  }
});
