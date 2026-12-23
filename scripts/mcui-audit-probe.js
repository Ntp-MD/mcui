/**
 * Mod Craft UI — Automated DOM & Geometry Audit Probe
 * Usage in Playwright / DevTools Console:
 *   window.__runModCraftProbe({ profile: 'Full' | 'Desktop' | 'Mobile+Tablet' })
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

  const isVisible = (el, style, rect) =>
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    parseFloat(style.opacity || '1') > 0 &&
    rect.width > 0 &&
    rect.height > 0;

  // 1. Horizontal Overflow Check
  const hasDocHorizontalOverflow = docEl.scrollWidth > vw + 1;
  const overflowCulprits = [];
  if (hasDocHorizontalOverflow) {
    document.querySelectorAll('body *').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (isVisible(el, style, rect) && (rect.right > vw + 2 || rect.left < -2)) {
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
    '[hidden]',
    '[aria-hidden="true"]',
    '[aria-expanded="false"]',
    '[data-state="closed"]',
    'dialog:not([open])',
    '[popover]',
    '[role="dialog"]',
    '[role="menu"]',
    '[role="listbox"]',
    '[role="tooltip"]'
  ].join(',');

  document.querySelectorAll(hiddenQuery).forEach((el) => {
    hiddenSurfaceNodes.push({
      selector: describeSelector(el),
      role: el.getAttribute('role') || el.tagName.toLowerCase(),
      state:
        el.getAttribute('data-state') ||
        (el.hasAttribute('hidden') ? 'hidden' : el.getAttribute('aria-expanded') === 'false' ? 'collapsed' : 'present')
    });
  });

  // 3. Interactive Target Size, Gap, Button Type, Form Label & Diacritic Clipping
  const interactiveSelector =
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="switch"], [role="tab"], [role="checkbox"], [role="menuitem"]';
  const targetViolations = [];
  const gapViolations = [];
  const semanticViolations = [];
  const clippingViolations = [];
  const visibleRects = [];
  const thaiOrTallScriptRegex = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u064B-\u065F]/;

  document.querySelectorAll(interactiveSelector).forEach((el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    if (!isVisible(el, style, rect)) return;

    visibleRects.push({ el, rect });

    if (rect.width < minTarget || rect.height < minTarget) {
      targetViolations.push({
        selector: describeSelector(el),
        width: Math.round(rect.width * 10) / 10,
        height: Math.round(rect.height * 10) / 10,
        requiredMin: minTarget,
        text: (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 32)
      });
    }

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
      const hasLabel =
        (el.labels && el.labels.length > 0) ||
        el.getAttribute('aria-label') ||
        el.getAttribute('aria-labelledby');
      if (!hasLabel) {
        semanticViolations.push({ selector: describeSelector(el), issue: 'Input missing <label> or ARIA label' });
      }
    }

    const text = (el.innerText || '').trim();
    if (
      text &&
      (style.overflowY === 'hidden' || style.overflow === 'hidden') &&
      el.scrollHeight > el.clientHeight + 2
    ) {
      clippingViolations.push({
        selector: describeSelector(el),
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        hasTallDiacritics: thaiOrTallScriptRegex.test(text),
        sample: text.slice(0, 32)
      });
    }
  });

  if (minGap > 0) {
    for (let i = 0; i < visibleRects.length; i++) {
      for (let j = i + 1; j < visibleRects.length; j++) {
        const a = visibleRects[i];
        const b = visibleRects[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const dx = Math.max(0, b.rect.left - a.rect.right, a.rect.left - b.rect.right);
        const dy = Math.max(0, b.rect.top - a.rect.bottom, a.rect.top - b.rect.bottom);
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < minGap) {
          gapViolations.push({
            first: describeSelector(a.el),
            second: describeSelector(b.el),
            gapPx: Math.round(dist * 10) / 10,
            requiredGapPx: minGap
          });
        }
      }
    }
  }

  // 4. Sticky & Fixed Vertical Collision Budget (>= 50% Usable Height)
  let occupiedStickyHeight = 0;
  const stickyBars = [];
  document.querySelectorAll('body *').forEach((el) => {
    const style = getComputedStyle(el);
    if (style.position !== 'sticky' && style.position !== 'fixed') return;
    const rect = el.getBoundingClientRect();
    if (!isVisible(el, style, rect)) return;
    if (rect.width >= vw * 0.5 && rect.height < vh * 0.8) {
      occupiedStickyHeight += rect.height;
      stickyBars.push({ selector: describeSelector(el), height: Math.round(rect.height) });
    }
  });
  const usableHeightRatio = Math.max(0, Math.round(((vh - occupiedStickyHeight) / vh) * 100));

  return {
    meta: { profile, viewport: `${vw}x${vh}`, isTouchFloor, minTargetPx: minTarget },
    summary: {
      horizontalOverflowPass: !hasDocHorizontalOverflow,
      stickyBudgetPass: usableHeightRatio >= 50,
      usableViewportHeightPct: usableHeightRatio,
      targetSizeViolationCount: targetViolations.length,
      touchGapViolationCount: gapViolations.length,
      semanticAndFormViolationCount: semanticViolations.length,
      verticalClippingCount: clippingViolations.length,
      inventoriedHiddenDomNodes: hiddenSurfaceNodes.length
    },
    details: {
      overflowCulprits: overflowCulprits.slice(0, 15),
      stickyBars,
      targetViolations: targetViolations.slice(0, 25),
      gapViolations: gapViolations.slice(0, 15),
      semanticViolations: semanticViolations.slice(0, 25),
      clippingViolations: clippingViolations.slice(0, 15),
      hiddenSurfaceSample: hiddenSurfaceNodes.slice(0, 40)
    }
  };
};
