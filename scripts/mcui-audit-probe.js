/**
 * Mod Craft UI — Automated DOM & Geometry Audit Probe
 * Usage in Playwright / DevTools Console:
 *   window.__runModCraftProbe({ profile: 'Full' | 'Desktop' | 'Mobile+Tablet' })
 *
 * Implements the Area 9 false-positive guards from
 * references/mcui-gap-closure-rules.md:
 *  1. Target size uses the input + <label> bounding union, so visually
 *     hidden native inputs under styled labels are not false FAILs.
 *  2. Visible text never trusts innerText on form controls (reads .value),
 *     and aria-hidden="true" subtrees are stripped before label checks.
 *  3. Desktop targets under 24px get the WCAG 2.5.8 spacing-circle test
 *     before being flagged.
 *  4. Clipping flags only overflow hidden/clip non-scrollable elements;
 *     textarea/select/contenteditable and scroll containers are skipped.
 *  5. Missing autocomplete is an ASSISTED_CHECK only in user-data form
 *     contexts (auth/profile/settings/checkout), never a hard FAIL.
 *  6. Interaction-only criteria are returned under manualRequired as
 *     UNVERIFIED_NEEDS_INTERACTION instead of silently passing.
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
  const effectiveRect = (el) => {
    const rects = [el.getBoundingClientRect()];
    if (el.labels) el.labels.forEach((lab) => rects.push(lab.getBoundingClientRect()));
    if (el.id) {
      const lab = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (lab) rects.push(lab.getBoundingClientRect());
    }
    const wrapping = el.closest && el.closest('label');
    if (wrapping) rects.push(wrapping.getBoundingClientRect());
    return unionRect(rects) || el.getBoundingClientRect();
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
        return t ? t.textContent.trim() : '';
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
  const passesSpacingCircle = (cand) => {
    if (cand.style.display === 'inline') return true;
    const cx = cand.rect.left + cand.rect.width / 2;
    const cy = cand.rect.top + cand.rect.height / 2;
    const r = 12; // 24px diameter circle
    return visibleRects.every((other) => {
      if (other.el === cand.el || other.el.contains(cand.el) || cand.el.contains(other.el)) return true;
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
    const nowRaw = el.getAttribute('aria-valuenow') !== null
      ? el.getAttribute('aria-valuenow')
      : (typeof el.value === 'number' && el.tagName === 'PROGRESS' && el.max !== -1 ? String(el.value) : null);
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

  // 4. Sticky & Fixed Vertical Collision Budget (>= 50% Usable Height)
  let occupiedStickyHeight = 0;
  const stickyBars = [];
  document.querySelectorAll('body *').forEach((el) => {
    const style = getComputedStyle(el);
    if (style.position !== 'sticky' && style.position !== 'fixed') return;
    const rect = el.getBoundingClientRect();
    const vis = style.display !== 'none' && style.visibility !== 'hidden' &&
      parseFloat(style.opacity || '1') > 0 && isVisibleRect(rect);
    if (vis && rect.width >= vw * 0.5 && rect.height < vh * 0.8) {
      occupiedStickyHeight += rect.height;
      stickyBars.push({ selector: describeSelector(el), height: Math.round(rect.height) });
    }
  });
  const usableHeightRatio = Math.max(0, Math.round(((vh - occupiedStickyHeight) / vh) * 100));

  // Guard 6: interaction-only criteria are manual, never silent PASS
  const manualRequired = [
    { check: 'Composite keyboard maps (combobox/listbox/tabs/menu/tree/grid/calendar arrows, Home/End, Esc)', rule: 'MCUI-KB-01/KB-02/KB-03', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Tooltip hoverable bridge, Esc dismiss, persistence (WCAG 1.4.13)', rule: 'MCUI-KB-05', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Focus after delete/route change; async bars never steal focus', rule: 'MCUI-FOC-01', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Focus-not-obscured full Tab walk incl. virtual keyboard (WCAG 2.4.11)', rule: 'MCUI-FOC-03', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Label-in-name computed accessible name vs visible text (WCAG 2.5.3)', rule: 'MCUI-FOC-05', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Caption/audio-description accuracy and autoplay controls', rule: 'MCUI-SRF-03', status: 'UNVERIFIED_NEEDS_INTERACTION' },
    { check: 'Session timeout warning >= 20s and >= 10x extension (WCAG 2.2.1)', rule: 'MCUI-SYS-02', status: 'UNVERIFIED_NEEDS_INTERACTION' }
  ];
  if (document.querySelector('video, audio')) {
    manualRequired.push({ check: 'Media tracks present: verify <track kind="captions"> accuracy by playback', rule: 'MCUI-SRF-03', status: 'UNVERIFIED_NEEDS_INTERACTION' });
  }

  return {
    meta: { profile, viewport: `${vw}x${vh}`, isTouchFloor, minTargetPx: minTarget },
    summary: {
      horizontalOverflowPass: !hasDocHorizontalOverflow,
      stickyBudgetPass: usableHeightRatio >= 50,
      usableViewportHeightPct: usableHeightRatio,
      targetSizeViolationCount: targetViolations.length,
      spacingExceptionPassCount: spacingExceptionPasses,
      touchGapViolationCount: gapViolations.length,
      semanticAndFormViolationCount: semanticViolations.length,
      assistedCheckCount: assistedChecks.length,
      manualRequiredCount: manualRequired.length,
      verticalClippingCount: clippingViolations.length,
      inventoriedHiddenDomNodes: hiddenSurfaceNodes.length
    },
    details: {
      overflowCulprits: overflowCulprits.slice(0, 15),
      stickyBars,
      targetViolations: targetViolations.slice(0, 25),
      gapViolations: gapViolations.slice(0, 15),
      semanticViolations: semanticViolations.slice(0, 25),
      assistedChecks: assistedChecks.slice(0, 15),
      manualRequired,
      clippingViolations: clippingViolations.slice(0, 15),
      hiddenSurfaceSample: hiddenSurfaceNodes.slice(0, 40)
    }
  };
};
