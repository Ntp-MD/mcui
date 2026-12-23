/**
 * Mod Craft UI — Automated DOM & Geometry Audit Probe
 * Usage in Playwright / DevTools Console:
 *   window.__runModCraftProbe({ profile: 'Full' | 'Desktop' | 'Mobile+Tablet' })
 *
 * Implements the Area 9 false-positive guards from
 * references/rules/mcui-gap-closure-rules.md (Part 2 — Rules):
 *  1. Target size uses the input + <label> bounding union, so visually
 *     hidden native inputs under styled labels are not false FAILs.
 *     Visually hidden inputs (off-screen, opacity 0, sr-only clipped,
 *     <= 2x2px) union only the visible <label> rects (MCUI-BUG-01).
 *  2. Visible text never trusts innerText on form controls (reads .value),
 *     and aria-hidden="true" subtrees are stripped before label checks,
 *     including inside aria-labelledby references (MCUI-BUG-03).
 *  3. Desktop targets under 24px get the WCAG 2.5.8 spacing-circle test
 *     before being flagged: center-to-center >= 24px against another
 *     undersized target, center-to-rect >= 12px otherwise; the inline
 *     exemption applies only to links inside surrounding prose
 *     (MCUI-BUG-02).
 *  4. Clipping flags only overflow hidden/clip non-scrollable elements;
 *     textarea/select/contenteditable and scroll containers are skipped.
 *  5. Missing autocomplete is an ASSISTED_CHECK only in user-data form
 *     contexts (auth/profile/settings/checkout), never a hard FAIL.
 *  6. Interaction-only criteria are returned under manualRequired as
 *     UNVERIFIED_NEEDS_INTERACTION instead of silently passing.
 *
 * Automated rule checks (MCUI-BUG-04): composite Tab-stop count
 * (MCUI-KB-01), segmented count/overflow (MCUI-KB-04), label-in-name
 * (MCUI-FOC-05), chart name/table scan + SVG text overlap
 * (MCUI-DAT-01/02), sticky column ratio (MCUI-DAT-03). The destructive
 * WCAG 1.4.12 text-spacing injection (MCUI-FOC-04) runs only when
 * options.runDestructiveStyleProbes === true.
 *
 * Responsive triage (MCUI-RESP-02): details.responsivePlan reports the
 * profile anchor widths, real @media breakpoints extracted from
 * same-origin stylesheets (recursively, px and em/rem at 16px), any
 * @container breakpoints (not mappable to viewport widths), the count
 * of inaccessible stylesheets, and rigid suspects (hardcoded
 * min-width, unclipped nowrap, flex-nowrap rows whose non-shrinking
 * children sum past the profile floor). suggestedWidths = anchors +
 * breakpoint edges (b-1 and b) + the profile top width (1366
 * Mobile+Tablet, 2560 otherwise), so the top layout range is tested
 * at its wide end (MCUI-RESP-01 both-ends rule). The plan is advisory only: it never
 * suppresses a violation, and fast-path sampling is eligible only
 * when extraction is complete and no container breakpoints exist.
 */
window.__runModCraftProbe = function runModCraftProbe(options = {}) {
  const profile = options.profile || 'Full';
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const docEl = document.documentElement;

  const isTouchFloor =
    profile === 'Mobile+Tablet' ||
    (profile === 'Full' && (vw < 1024 || window.matchMedia('(pointer: coarse)').matches));
  const minTarget = isTouchFloor ? 44 : 24;
  const minGap = isTouchFloor ? 8 : 0;

  const describeSelector = (el) => {
    if (!el || el.nodeType !== 1) return 'unknown';
    const id = el.id ? `#${el.id}` : '';
    const cls =
      typeof el.className === 'string' && el.className.trim()
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : '';
    return `${el.tagName.toLowerCase()}${id}${cls}`;
  };

  const isVisibleRect = (rect) => rect && rect.width > 0 && rect.height > 0;

  // --- Guard 1: effective rect = union of element + associated labels ---
  const unionRect = (rects) => {
    const valid = rects.filter(isVisibleRect);
    if (!valid.length) return null;
    const left = Math.min(...valid.map((r) => r.left));
    const top = Math.min(...valid.map((r) => r.top));
    const right = Math.max(...valid.map((r) => r.right));
    const bottom = Math.max(...valid.map((r) => r.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };
  // MCUI-BUG-01: an off-screen / sr-only input (USWDS left:-999em, Tailwind
  // sr-only 1x1 clipped box) must not inflate the union with its own box.
  const isVisuallyHiddenInput = (el, rect, style) => {
    const clip = (style.clip || '').replace(/\s+/g, '');
    return parseFloat(style.opacity || '1') === 0 ||
      clip === 'rect(0px,0px,0px,0px)' ||
      (style.clipPath || '').replace(/\s+/g, '') === 'inset(50%)' ||
      rect.right <= 0 || rect.bottom <= 0 ||
      (rect.width <= 2 && rect.height <= 2);
  };
  const effectiveRect = (el) => {
    const own = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const labelRects = [];
    if (el.labels) el.labels.forEach((lab) => labelRects.push(lab.getBoundingClientRect()));
    if (el.id) {
      const lab = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (lab) labelRects.push(lab.getBoundingClientRect());
    }
    const wrapping = el.closest && el.closest('label');
    if (wrapping) labelRects.push(wrapping.getBoundingClientRect());
    const validLabels = labelRects.filter(isVisibleRect);
    if (validLabels.length && isVisuallyHiddenInput(el, own, style)) {
      return unionRect(validLabels);
    }
    return unionRect([own, ...validLabels]) || own;
  };

  // --- Guard 2: visible text without innerText traps ---
  const visibleText = (el) => {
    if (!el || el.nodeType !== 1) return '';
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      return (el.value || el.placeholder || '').trim();
    }
    if (el.tagName === 'SELECT') {
      const opt = el.options && el.options[el.selectedIndex];
      return opt ? opt.textContent.trim() : '';
    }
    let out = '';
    const walk = (node) => {
      if (node.nodeType === 3) { out += node.textContent; return; }
      if (node.nodeType !== 1) return;
      if (node.getAttribute && node.getAttribute('aria-hidden') === 'true') return;
      node.childNodes.forEach(walk);
    };
    el.childNodes.forEach(walk);
    return out.trim().replace(/\s+/g, ' ');
  };
  const accessibleName = (el) => {
    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
      const parts = labelledBy.split(/\s+/).map((id) => {
        const t = document.getElementById(id);
        // MCUI-BUG-03: never leak aria-hidden icon ligatures via textContent.
        if (!t || t.getAttribute('aria-hidden') === 'true') return '';
        return visibleText(t);
      }).filter(Boolean);
      if (parts.length) return parts.join(' ');
    }
    if (el.getAttribute('aria-label')) return el.getAttribute('aria-label').trim();
    if (el.labels && el.labels.length) return visibleText(el.labels[0]);
    if (el.alt) return el.alt.trim();
    return visibleText(el);
  };

  // 1. Horizontal Overflow Check
  const hasDocHorizontalOverflow = docEl.scrollWidth > vw + 1;
  const overflowCulprits = [];
  if (hasDocHorizontalOverflow) {
    document.querySelectorAll('body *').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const vis = style.display !== 'none' && style.visibility !== 'hidden' &&
        parseFloat(style.opacity || '1') > 0 && isVisibleRect(rect);
      if (vis && (rect.right > vw + 2 || rect.left < -2)) {
        overflowCulprits.push({
          selector: describeSelector(el),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          viewportWidth: vw
        });
      }
    });
  }

  // 2. Hidden & Conditional UI Inventory (Layer 1 DOM Scan)
  const hiddenSurfaceNodes = [];
  const hiddenQuery = [
    '[hidden]', '[aria-hidden="true"]', '[aria-expanded="false"]',
    '[data-state="closed"]', 'dialog:not([open])', '[popover]',
    '[role="dialog"]', '[role="menu"]', '[role="listbox"]', '[role="tooltip"]'
  ].join(',');
  document.querySelectorAll(hiddenQuery).forEach((el) => {
    hiddenSurfaceNodes.push({
      selector: describeSelector(el),
      role: el.getAttribute('role') || el.tagName.toLowerCase(),
      state: el.getAttribute('data-state') || (el.hasAttribute('hidden')
        ? 'hidden'
        : el.getAttribute('aria-expanded') === 'false' ? 'collapsed' : 'present')
    });
  });

  // 3. Interactive targets, semantics, clipping (union-aware)
  const interactiveSelector =
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="switch"], [role="tab"], [role="checkbox"], [role="menuitem"], [role="radio"]';
  const candidates = [];
  const semanticViolations = [];
  const assistedChecks = [];
  const clippingViolations = [];
  const visibleRects = [];
  const thaiOrTallScriptRegex = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u064B-\u065F]/;
  const userContextRe = /auth|login|log-in|sign-?up|register|profile|setting|checkout|account/i;
  const personalFieldRe = /(email|user|pass|name|phone|tel|address|postal|zip|country|birth|dob)/i;
  const nonQuantityRe = /(otp|pin|phone|tel|card|code|ssn|_id$|id$)/i;

  document.querySelectorAll(interactiveSelector).forEach((el) => {
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    const rect = effectiveRect(el);
    if (!isVisibleRect(rect)) return;
    const ownRect = el.getBoundingClientRect();
    visibleRects.push({ el, rect });
    candidates.push({ el, rect, ownRect, style });

    if (el.tagName === 'BUTTON' && !el.hasAttribute('type')) {
      semanticViolations.push({ selector: describeSelector(el), issue: 'Missing explicit <button type>' });
    }

    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) {
      const fontSize = parseFloat(style.fontSize);
      if (isTouchFloor && fontSize < 16) {
        semanticViolations.push({
          selector: describeSelector(el),
          issue: `Touch input font-size ${fontSize}px < 16px (triggers iOS auto-zoom)`
        });
      }
      const hasLabel = (el.labels && el.labels.length > 0) ||
        el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
      if (!hasLabel) {
        semanticViolations.push({ selector: describeSelector(el), issue: 'Input missing <label> or ARIA label' });
      }
      // aria-describedby must reference existing, non-empty nodes
      const describedBy = el.getAttribute('aria-describedby');
      if (describedBy) {
        describedBy.split(/\s+/).filter(Boolean).forEach((id) => {
          const target = document.getElementById(id);
          if (!target || !target.textContent.trim()) {
            semanticViolations.push({
              selector: describeSelector(el),
              issue: `aria-describedby references missing/empty #${id}`
            });
          }
        });
      }
      if (el.tagName === 'INPUT') {
        const sig = `${el.name || ''} ${el.id || ''}`;
        if (el.type === 'number' && nonQuantityRe.test(sig)) {
          semanticViolations.push({
            selector: describeSelector(el),
            issue: 'type="number" on a non-quantity field; use type="text" inputmode="numeric"'
          });
        }
        // Guard 5: autocomplete only in user-data contexts, and only assisted
        const form = el.closest('form');
        const formCtx = form ? `${form.id} ${form.className} ${form.getAttribute('action') || ''}` : '';
        const inUserCtx = userContextRe.test(formCtx) || userContextRe.test(sig);
        if (inUserCtx && personalFieldRe.test(sig) && !el.hasAttribute('autocomplete')) {
          assistedChecks.push({
            selector: describeSelector(el),
            issue: 'ASSISTED_CHECK: no autocomplete token in a user-data context (WCAG 1.3.5); verify manually'
          });
        }
      }
    }

    // Guard 4: clipping only for hidden/clip overflow, skips scrollable regions
    const text = visibleText(el);
    const isScrollableRegion = ['auto', 'scroll'].includes(style.overflowY);
    const skipClipping = ['TEXTAREA', 'SELECT'].includes(el.tagName) ||
      el.isContentEditable || isScrollableRegion;
    if (!skipClipping && text &&
        (style.overflowY === 'hidden' || style.overflowY === 'clip') &&
        el.scrollHeight > el.clientHeight + 2) {
      clippingViolations.push({
        selector: describeSelector(el),
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        hasTallDiacritics: thaiOrTallScriptRegex.test(text),
        sample: text.slice(0, 32)
      });
    }
  });

  // Guard 3: WCAG 2.5.8 spacing-circle exception (Desktop floor only)
  // MCUI-BUG-02: also enforce circle-to-circle >= 24px center distance
  // against another undersized target, and only exempt inline targets
  // that sit inside surrounding prose (standalone nav/footer links are
  // display:inline by default but are not in a sentence).
  const isUndersized24 = (r) => r.width < 24 || r.height < 24;
  const isInlineInProse = (el, style) => {
    if (style.display !== 'inline') return false;
    const parent = el.parentElement;
    return Boolean(parent && visibleText(parent).length > visibleText(el).length + 5);
  };
  const passesSpacingCircle = (cand) => {
    if (isInlineInProse(cand.el, cand.style)) return true;
    const cx = cand.rect.left + cand.rect.width / 2;
    const cy = cand.rect.top + cand.rect.height / 2;
    const r = 12; // 24px diameter circle
    return visibleRects.every((other) => {
      if (other.el === cand.el || other.el.contains(cand.el) || cand.el.contains(other.el)) return true;
      if (isUndersized24(other.rect)) {
        const ocx = other.rect.left + other.rect.width / 2;
        const ocy = other.rect.top + other.rect.height / 2;
        if (Math.hypot(cx - ocx, cy - ocy) < 24) return false;
      }
      const nx = Math.max(other.rect.left, Math.min(cx, other.rect.right));
      const ny = Math.max(other.rect.top, Math.min(cy, other.rect.bottom));
      return Math.hypot(cx - nx, cy - ny) >= r;
    });
  };

  const targetViolations = [];
  let spacingExceptionPasses = 0;
  candidates.forEach((cand) => {
    const { el, rect } = cand;
    if (rect.width < minTarget || rect.height < minTarget) {
      if (!isTouchFloor && passesSpacingCircle(cand)) {
        spacingExceptionPasses += 1;
        return;
      }
      targetViolations.push({
        selector: describeSelector(el),
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
        requiredMin: minTarget,
        text: visibleText(el).slice(0, 32) || el.getAttribute('aria-label') || ''
      });
    }
  });

  // Gap violations (touch floor only), union-aware rects
  const gapViolations = [];
  if (minGap > 0) {
    for (let i = 0; i < visibleRects.length; i++) {
      for (let j = i + 1; j < visibleRects.length; j++) {
        const a = visibleRects[i]; const b = visibleRects[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const dx = Math.max(0, b.rect.left - a.rect.right, a.rect.left - b.rect.right);
        const dy = Math.max(0, b.rect.top - a.rect.bottom, a.rect.top - b.rect.bottom);
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < minGap) {
          gapViolations.push({
            first: describeSelector(a.el), second: describeSelector(b.el),
            gapPx: Math.round(dist * 10) / 10, requiredGapPx: minGap
          });
        }
      }
    }
  }

  // Checkbox/radio grouping: sets of >= 2 need fieldset+legend or ARIA group
  const groupMap = new Map();
  document.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach((el) => {
    if (!el.name) return;
    const key = `${el.type}:${el.name}`;
    if (!groupMap.has(key)) groupMap.set(key, []);
    groupMap.get(key).push(el);
  });
  groupMap.forEach((members, key) => {
    if (members.length < 2) return;
    const grouped = members.some((el) => {
      const fs = el.closest('fieldset');
      return (fs && fs.querySelector('legend')) ||
        el.closest('[role="radiogroup"], [role="group"]');
    });
    if (!grouped) {
      semanticViolations.push({
        selector: describeSelector(members[0]),
        issue: `Form group "${key}" has ${members.length} options without fieldset+legend or ARIA group`
      });
    }
  });

  // Progressbar semantics (Area 8 / MCUI-SYS-01)
  document.querySelectorAll('[role="progressbar"], progress').forEach((el) => {
    if (!accessibleName(el)) {
      semanticViolations.push({ selector: describeSelector(el), issue: 'Progressbar has no accessible name' });
    }
    const min = parseFloat(el.getAttribute('aria-valuemin') || el.min || 0);
    const max = parseFloat(el.getAttribute('aria-valuemax') || el.max || 100);
    // MCUI-BUG-03: indeterminate <progress> (no value attr) reports
    // position === -1 while max defaults to 1 and value reads 0.
    const nowRaw = el.getAttribute('aria-valuenow') !== null
      ? el.getAttribute('aria-valuenow')
      : (typeof el.value === 'number' && el.tagName === 'PROGRESS' && el.position !== -1 ? String(el.value) : null);
    if (nowRaw !== null && nowRaw !== '') {
      const now = parseFloat(nowRaw);
      if (Number.isNaN(now) || now < min || now > max) {
        semanticViolations.push({
          selector: describeSelector(el),
          issue: `Determinate progressbar aria-valuenow ${nowRaw} outside [${min}, ${max}]`
        });
      }
    }
  });

  // Images must carry an alt attribute (Area 7 / MCUI-LOC-01); quality is assisted
  document.querySelectorAll('img').forEach((el) => {
    if (!el.hasAttribute('alt')) {
      semanticViolations.push({
        selector: describeSelector(el),
        issue: 'img without alt attribute (reads the filename); use alt text or alt="" for decorative'
      });
    }
  });

  // Switch tracks carry no text (Area 3 / MCUI-KB-04)
  document.querySelectorAll('[role="switch"]').forEach((el) => {
    if (visibleText(el).length > 0) {
      semanticViolations.push({
        selector: describeSelector(el),
        issue: 'role="switch" contains text inside the track; label must be external'
      });
    }
  });

  // --- MCUI-BUG-04: promised automated checks (gap-closure §3-4) ---
  // KB-01: exactly 1 Tab stop per composite (roving tabindex or
  // aria-activedescendant). Static count only; key maps stay manual.
  const compositeTabStops = [];
  const COMPOSITE_SEL = '[role="tablist"], [role="menu"], [role="toolbar"], [role="tree"], [role="grid"], [role="listbox"], [role="radiogroup"]';
  document.querySelectorAll(COMPOSITE_SEL).forEach((container) => {
    const targets = [];
    const consider = (el) => {
      if (el.disabled) return;
      if (typeof el.tabIndex === 'number' && el.tabIndex < 0) return;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      if (!isVisibleRect(el.getBoundingClientRect())) return;
      targets.push(el);
    };
    if (typeof container.tabIndex === 'number' && container.tabIndex >= 0) consider(container);
    container.querySelectorAll('button, a[href], input, select, textarea, summary, [tabindex]').forEach((el) => {
      const owner = el.closest ? el.closest(COMPOSITE_SEL) : null;
      if (owner && owner !== container) return; // nested composite owns it
      consider(el);
    });
    compositeTabStops.push({
      selector: describeSelector(container),
      role: container.getAttribute('role'),
      tabStopCount: targets.length
    });
    if (targets.length > 1) {
      semanticViolations.push({
        selector: describeSelector(container),
        issue: `MCUI-KB-01 composite has ${targets.length} Tab stops (expected 1; use roving tabindex or aria-activedescendant)`
      });
    }
  });

  // KB-04: segmented controls hold 2-5 segments without internal
  // overflow. Detected via an explicit marker/class or a parent whose
  // button/radio children all carry aria-pressed (segmented/toggle group).
  const segmentedViolations = [];
  const segmentedContainers = new Set(
    Array.from(document.querySelectorAll('[data-mcui-segmented], [class*="segmented"]'))
  );
  document.querySelectorAll('body *').forEach((parent) => {
    const kids = Array.from(parent.children || []).filter((el) =>
      (el.tagName === 'BUTTON' || (el.getAttribute && el.getAttribute('role') === 'radio')) &&
      el.hasAttribute && el.hasAttribute('aria-pressed'));
    if (kids.length >= 2 && parent.children.length === kids.length) {
      segmentedContainers.add(parent);
    }
  });
  segmentedContainers.forEach((container) => {
    const segments = Array.from(container.querySelectorAll('button, [role="radio"], [role="tab"]'));
    const overflowPx = container.scrollWidth - container.clientWidth;
    const entry = {
      selector: describeSelector(container),
      segmentCount: segments.length,
      overflowPx: Math.round(overflowPx)
    };
    segmentedViolations.push(entry);
    if (segments.length > 5) {
      semanticViolations.push({
        selector: entry.selector,
        issue: `MCUI-KB-04 segmented control has ${segments.length} segments (max 5; use chips/select above 5)`
      });
    }
    if (overflowPx > 1) {
      semanticViolations.push({
        selector: entry.selector,
        issue: `MCUI-KB-04 segmented control overflows its container by ${Math.round(overflowPx)}px at ${vw}px (no clipping allowed at 320px audit width)`
      });
    }
  });

  // FOC-05: WCAG 2.5.3 label-in-name for rendered-label controls.
  const LABEL_IN_NAME_ROLES = new Set(['button', 'link', 'tab', 'switch', 'checkbox', 'radio', 'menuitem']);
  candidates.forEach((cand) => {
    const { el } = cand;
    const role = (el.getAttribute('role') || '').toLowerCase();
    const isRenderedLabel = ['BUTTON', 'A', 'SUMMARY'].includes(el.tagName) || LABEL_IN_NAME_ROLES.has(role);
    if (!isRenderedLabel) return;
    const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const visible = norm(visibleText(el));
    if (!visible) return;
    const name = norm(accessibleName(el));
    if (!name.includes(visible)) {
      semanticViolations.push({
        selector: describeSelector(el),
        issue: `MCUI-FOC-05 label-in-name mismatch (WCAG 2.5.3): visible "${visible.slice(0, 32)}" is not in accessible name "${name.slice(0, 48)}"`
      });
    }
  });

  // DAT-01/02: chart equivalents (static scan; exact-value accuracy manual).
  const chartChecks = [];
  document.querySelectorAll('svg, canvas').forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (!isVisibleRect(rect) || rect.width < 80 || rect.height < 60) return; // skip icons
    if (el.getAttribute('aria-hidden') === 'true') return;
    const named = Boolean(
      el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('role') === 'img'
    );
    const scope = el.closest('figure') || el.parentElement;
    const nearbyTable = Boolean(scope && scope.querySelector('table'));
    const describedId = el.getAttribute('aria-describedby');
    const hasDescription = Boolean(describedId && describedId.split(/\s+/).filter(Boolean)
      .some((id) => document.getElementById(id)));
    chartChecks.push({
      selector: describeSelector(el),
      named,
      hasTableEquivalent: nearbyTable || hasDescription
    });
    if (!named || !(nearbyTable || hasDescription)) {
      assistedChecks.push({
        selector: describeSelector(el),
        issue: 'MCUI-DAT-01 chart lacks an accessible name and/or table/structured equivalent (WCAG 1.1.1); verify manually'
      });
    }
    if (el.tagName.toLowerCase() === 'svg') {
      const texts = Array.from(el.querySelectorAll('text'));
      for (let i = 0; i < texts.length; i++) {
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i].getBoundingClientRect();
          const b = texts[j].getBoundingClientRect();
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapX > 1 && overlapY > 1) {
            semanticViolations.push({
              selector: describeSelector(el),
              issue: `MCUI-DAT-02 overlapping SVG <text> labels ("${visibleText(texts[i]).slice(0, 16)}" / "${visibleText(texts[j]).slice(0, 16)}") at ${vw}px`
            });
          }
        }
      }
    }
  });

  // DAT-03: sticky first column leaves usable width (<= 45% is a Common
  // convention at 320px, UNVERIFIED numeric — never a WCAG threshold).
  if (vw <= 600 || profile === 'Mobile+Tablet') {
    document.querySelectorAll('table').forEach((table) => {
      const firstRow = table.querySelector('tr');
      const cell = firstRow && firstRow.querySelector('th, td');
      if (!cell || !['sticky', 'fixed'].includes(getComputedStyle(cell).position)) return;
      const cellRect = cell.getBoundingClientRect();
      const tableRect = table.getBoundingClientRect();
      if (!isVisibleRect(cellRect) || !isVisibleRect(tableRect)) return;
      const ratio = cellRect.width / tableRect.width;
      if (ratio > 0.45) {
        semanticViolations.push({
          selector: describeSelector(table),
          issue: `MCUI-DAT-03 sticky first column is ${Math.round(ratio * 100)}% of table width at ${vw}px (Common convention <= 45% at 320px; UNVERIFIED numeric, not a WCAG threshold)`
        });
      }
    });
  }

  // FOC-04: destructive WCAG 1.4.12 text-spacing injection, opt-in only.
  const textSpacingViolations = [];
  let textSpacingRan = false;
  if (options.runDestructiveStyleProbes === true) {
    textSpacingRan = true;
    const styleEl = document.createElement('style');
    styleEl.id = 'mcui-text-spacing-probe';
    styleEl.textContent = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }';
    (document.head || docEl).appendChild(styleEl);
    void docEl.offsetHeight; // force reflow before measuring
    document.querySelectorAll(interactiveSelector).forEach((el) => {
      const st = getComputedStyle(el);
      const scrollable = ['auto', 'scroll'].includes(st.overflowY);
      if (!scrollable && (st.overflowY === 'hidden' || st.overflowY === 'clip') &&
          el.scrollHeight > el.clientHeight + 2) {
        textSpacingViolations.push({
          selector: describeSelector(el),
          scrollHeight: el.scrollHeight,
          clientHeight: el.clientHeight
        });
      }
    });
    styleEl.remove();
    textSpacingViolations.forEach((v) => {
      semanticViolations.push({
        selector: v.selector,
        issue: `MCUI-FOC-04 text clipped under injected WCAG 1.4.12 spacing overrides (scrollHeight ${v.scrollHeight}px > clientHeight ${v.clientHeight}px)`
      });
    });
  }

  // 4. Sticky & Fixed Vertical Collision Budget (>= 50% Usable Height)
  // MCUI-BUG-03: merge overlapping Y-intervals first so a sticky header
  // and its sticky/fixed child (or side-by-side bars sharing the same
  // vertical band) are not double-counted.
  let occupiedStickyHeight = 0;
  const stickyBars = [];
  const stickyIntervals = [];
  document.querySelectorAll('body *').forEach((el) => {
    const style = getComputedStyle(el);
    if (style.position !== 'sticky' && style.position !== 'fixed') return;
    const rect = el.getBoundingClientRect();
    const vis = style.display !== 'none' && style.visibility !== 'hidden' &&
      parseFloat(style.opacity || '1') > 0 && isVisibleRect(rect);
    if (vis && rect.width >= vw * 0.5 && rect.height < vh * 0.8) {
      stickyIntervals.push([Math.max(0, rect.top), Math.min(vh, rect.bottom)]);
      stickyBars.push({ selector: describeSelector(el), height: Math.round(rect.height) });
    }
  });
  stickyIntervals.sort((a, b) => a[0] - b[0]);
  const mergedIntervals = [];
  stickyIntervals.forEach(([top, bottom]) => {
    const last = mergedIntervals[mergedIntervals.length - 1];
    if (last && top <= last[1]) last[1] = Math.max(last[1], bottom);
    else mergedIntervals.push([top, bottom]);
  });
  mergedIntervals.forEach(([top, bottom]) => { occupiedStickyHeight += bottom - top; });
  const usableHeightRatio = Math.max(0, Math.round(((vh - occupiedStickyHeight) / vh) * 100));

  // 8. Smart Responsive Triage (MCUI-RESP-02): breakpoint extraction,
  // anchor widths, and rigid suspects in a single pass. Advisory only:
  // nothing here suppresses or downgrades an existing violation.
  const anchorWidthsByProfile = {
    Desktop: [1024, 1920],
    'Mobile+Tablet': [320, 768],
    Full: [320, 768, 1440]
  };
  const responsiveMinWidth = profile === 'Desktop' ? 1024 : 320;
  const responsiveMaxWidth = profile === 'Mobile+Tablet' ? 1366 : 2560;
  const detectedBreakpointSet = new Set();
  const containerBreakpointSet = new Set();
  let inaccessibleStylesheetCount = 0;

  const collectWidths = (cond, target) => {
    if (!cond) return;
    const patterns = [
      /(?:min-|max-)?width\s*(?::|>=|<=|>|<)\s*(\d+(?:\.\d+)?)(px|em|rem)/gi,
      /(\d+(?:\.\d+)?)(px|em|rem)\s*(?:<=|>=|<|>)\s*(?:min-|max-)?width/gi
    ];
    patterns.forEach((re) => {
      for (const m of String(cond).matchAll(re)) {
        const px = Math.round(Number(m[1]) * (m[2].toLowerCase() === 'px' ? 1 : 16));
        if (px >= responsiveMinWidth && px <= responsiveMaxWidth) target.add(px);
      }
    });
  };

  const walkCssRules = (rules) => {
    Array.from(rules || []).forEach((rule) => {
      const ctorName = (rule.constructor && rule.constructor.name) || '';
      const isContainer = ctorName.indexOf('Container') !== -1 || rule.containerName !== undefined;
      const cond = rule.conditionText || (rule.media && rule.media.mediaText) || '';
      if (cond) collectWidths(cond, isContainer ? containerBreakpointSet : detectedBreakpointSet);
      if (rule.cssRules) walkCssRules(rule.cssRules);
    });
  };

  Array.from(document.styleSheets || []).forEach((sheet) => {
    try {
      walkCssRules(sheet.cssRules);
    } catch (_) {
      inaccessibleStylesheetCount += 1; // Cross-origin or blocked sheet: extraction incomplete.
    }
  });

  const rigidSuspects = [];
  document.querySelectorAll('body *').forEach((el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') return;
    const r = el.getBoundingClientRect();
    if (!isVisibleRect(r)) return;
    const reasons = [];
    const minW = parseFloat(s.minWidth) || 0;
    if (minW > responsiveMinWidth - 32) {
      reasons.push(`min-width ${Math.round(minW)}px exceeds profile floor slack (${responsiveMinWidth - 32}px)`);
    }
    const unclippedNowrap =
      s.whiteSpace === 'nowrap' &&
      (s.overflowX === 'visible' || s.overflowX === 'clip') &&
      s.textOverflow !== 'ellipsis' &&
      r.width > responsiveMinWidth - 32;
    if (unclippedNowrap) {
      reasons.push(`unclipped nowrap content ${Math.round(r.width)}px wide at ${vw}px viewport`);
    }
    let nowrapRowMinSum = 0;
    if (s.display.indexOf('flex') !== -1 && s.flexWrap === 'nowrap' && el.children.length > 1) {
      const gap = parseFloat(s.columnGap || s.gap) || 0;
      Array.from(el.children).forEach((ch) => {
        const cs = getComputedStyle(ch);
        if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') return;
        if (parseFloat(cs.flexShrink) === 0 || cs.whiteSpace === 'nowrap') {
          nowrapRowMinSum += ch.getBoundingClientRect().width;
        }
      });
      nowrapRowMinSum += gap * Math.max(0, el.children.length - 1);
      if (nowrapRowMinSum > responsiveMinWidth - 32) {
        reasons.push(`flex-nowrap non-shrinking children sum to ${Math.round(nowrapRowMinSum)}px, past profile floor slack (${responsiveMinWidth - 32}px)`);
      }
    }
    if (reasons.length) {
      rigidSuspects.push({ selector: describeSelector(el), reasons, rectWidthPx: Math.round(r.width) });
    }
  });

  const anchorWidths = anchorWidthsByProfile[profile] || anchorWidthsByProfile.Full;
  const detectedBreakpoints = Array.from(detectedBreakpointSet).sort((a, b) => a - b);
  const inflectionWidths = new Set();
  detectedBreakpoints.forEach((b) => {
    if (b - 1 >= responsiveMinWidth) inflectionWidths.add(b - 1);
    inflectionWidths.add(b);
  });
  const suggestedWidths = Array.from(new Set([...anchorWidths, responsiveMaxWidth, ...inflectionWidths]))
    .filter((w) => w >= responsiveMinWidth && w <= responsiveMaxWidth)
    .sort((a, b) => a - b);
  const responsivePlan = {
    profileMinWidth: responsiveMinWidth,
    profileMaxWidth: responsiveMaxWidth,
    anchorWidths,
    detectedBreakpoints,
    containerBreakpoints: Array.from(containerBreakpointSet).sort((a, b) => a - b),
    inaccessibleStylesheetCount,
    extractionComplete: inaccessibleStylesheetCount === 0,
    fastPathEligible: inaccessibleStylesheetCount === 0 && containerBreakpointSet.size === 0,
    rigidSuspectCount: rigidSuspects.length,
    rigidSuspects: rigidSuspects.slice(0, 25),
    suggestedWidths,
    note: 'em/rem breakpoints converted at 16px per unit; verify against the root font-size. @container breakpoints size to their component, not the viewport, so they block the fast path instead of becoming suggestedWidths. suggestedWidths includes the profile top width so the top layout range is tested at its wide end. Fast path also requires rigidSuspectCount === 0 (see SKILL.md §RESP-01); when extraction is incomplete, fall back to the fixed sweep lists.'
  };

  // Guard 6: interaction-only criteria are manual, never silent PASS
  const manualRequired = [
    { check: 'Composite key maps (combobox/listbox/tabs/menu/tree/grid/calendar arrows, Home/End, Esc); static Tab-stop count is automated under MCUI-KB-01', rule: 'MCUI-KB-01/KB-02/KB-03', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Tooltip hoverable bridge, Esc dismiss, persistence (WCAG 1.4.13)', rule: 'MCUI-KB-05', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Focus after delete/route change; async bars never steal focus', rule: 'MCUI-FOC-01', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Focus-not-obscured full Tab walk incl. virtual keyboard (WCAG 2.4.11)', rule: 'MCUI-FOC-03', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Chart data-table equivalence accuracy (exact values) and live-chart Pause behavior', rule: 'MCUI-DAT-01', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Caption/audio-description accuracy and autoplay controls', rule: 'MCUI-SRF-03', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Session timeout warning >= 20s and >= 10x extension (WCAG 2.2.1)', rule: 'MCUI-SYS-02', status: 'UNVERIFIED_NEEDS_INTERACTION' }
  ];
  if (document.querySelector('video, audio')) {
    manualRequired.push({ check: 'Media tracks present: verify <track kind="captions"> accuracy by playback', rule: 'MCUI-SRF-03', status: 'UNVERIFIED_NEEDS_INTERACTION' });
  }
  if (!textSpacingRan) {
    manualRequired.push({ check: 'Injected WCAG 1.4.12 text-spacing overrides cause 0 clipping (re-run probe with { runDestructiveStyleProbes: true })', rule: 'MCUI-FOC-04', status: 'UNVERIFIED_NEEDS_INTERACTION' });
  }

  const countIssues = (prefix) => semanticViolations.filter((v) => v.issue.indexOf(prefix) === 0).length;
  return {
    meta: { profile, viewport: `${vw}x${vh}`, isTouchFloor, minTargetPx: minTarget, runDestructiveStyleProbesRan: textSpacingRan },
    summary: {
      horizontalOverflowPass: !hasDocHorizontalOverflow,
      stickyBudgetPass: usableHeightRatio >= 50,
      usableViewportHeightPct: usableHeightRatio,
      targetSizeViolationCount: targetViolations.length,
      spacingExceptionPassCount: spacingExceptionPasses,
      touchGapViolationCount: gapViolations.length,
      compositeTabStopViolationCount: countIssues('MCUI-KB-01'),
      segmentedViolationCount: countIssues('MCUI-KB-04'),
      labelInNameViolationCount: countIssues('MCUI-FOC-05'),
      textSpacingViolationCount: textSpacingViolations.length,
      chartCheckCount: chartChecks.length,
      semanticAndFormViolationCount: semanticViolations.length,
      assistedCheckCount: assistedChecks.length,
      manualRequiredCount: manualRequired.length,
      verticalClippingCount: clippingViolations.length,
      inventoriedHiddenDomNodes: hiddenSurfaceNodes.length,
      responsiveBreakpointCount: detectedBreakpoints.length,
      rigidSuspectCount: rigidSuspects.length,
      responsiveFastPathEligible: responsivePlan.fastPathEligible && rigidSuspects.length === 0
    },
    details: {
      overflowCulprits: overflowCulprits.slice(0, 15),
      stickyBars,
      targetViolations: targetViolations.slice(0, 25),
      gapViolations: gapViolations.slice(0, 15),
      semanticViolations: semanticViolations.slice(0, 25),
      assistedChecks: assistedChecks.slice(0, 15),
      compositeTabStops: compositeTabStops.slice(0, 25),
      segmentedControls: segmentedViolations.slice(0, 15),
      chartChecks: chartChecks.slice(0, 15),
      textSpacingViolations: textSpacingViolations.slice(0, 15),
      manualRequired,
      clippingViolations: clippingViolations.slice(0, 15),
      hiddenSurfaceSample: hiddenSurfaceNodes.slice(0, 40),
      responsivePlan
    }
  };
};
