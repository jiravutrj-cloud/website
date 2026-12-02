/**
 * organ cloud 2.0 — Global Cross-Page Transition Engine (v1.0.0)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 *
 * Drop-in, zero-dependency, single-file page transition system for the entire
 * organ cloud 2.0 ecosystem (coerj.com, website/index.html, learn.coerj.com, info.coerj.com).
 *
 * Key Capabilities:
 *  1. Dual-Layer Smoothness: Native CSS `@view-transition { navigation: auto; }` +
 *     Branded Dawn-Glass Curtain for seamless cross-page & cross-subdomain handoffs.
 *  2. Zero White Flash: Immediately syncs Light/Dark theme from `data-theme`, `?theme=`,
 *     or `localStorage` (`rjcloud_theme_v3` / `rjcloud_theme_v2`) before first paint.
 *  3. Automatic Link Interception: Smoothly intercepts same-tab `<a href>` navigations
 *     while safely ignoring `#hash`, `target="_blank"`, downloads, `mailto:`, `tel:`,
 *     modifier-key clicks, and links marked with `data-no-transition`.
 *  4. Bulletproof Mobile Safari & Chrome bfcache Recovery (`pageshow` / `visibilitychange`).
 *  5. Retina-Crisp Typography, 120fps Compositor-Only Transforms & Reduced-Motion Support.
 *
 * Usage:
 *   Include inside <head> (or end of <body>) of any page:
 *     <script src="./page-transition.js"></script>
 *
 *   Optional link attributes:
 *     <a href="./website.html" data-transition-title="กำลังเข้าสู่ website organ cloud 2.0...">
 *     <a href="https://example.com" data-no-transition="true">
 *
 *   Optional programmatic API:
 *     window.RJCLOUD_TRANSITION.navigate('./website.html', {
 *       title: 'กำลังเข้าสู่ website organ cloud 2.0...',
 *       subtitle: 'CENTER OF EXCELLENCE • RAJAVITHI HOSPITAL'
 *     });
 */
(function (global) {
  'use strict';

  // Guard against duplicate script execution on the same page
  if (!global || typeof document === 'undefined' || global.RJCLOUD_TRANSITION) {
    return;
  }

  var STYLE_ID = 'rjcloud-page-transition-style-v1';
  var VEIL_ID = 'rjcloudPageTransitionVeil';
  var HANDOFF_KEY = 'rjcloud_page_transition_handoff_v1';
  var HANDOFF_TTL_MS = 12000;

  var DEFAULT_CONFIG = {
    exitDurationMs: 360,
    enterDelayMs: 60,
    defaultTitle: 'organ cloud 2.0',
    defaultSubtitle: 'RAJAVITHI HOSPITAL • ORGAN TRANSPLANTATION',
    autoInterceptLinks: true,
    interceptExternalSameTab: true,
    syncThemeParam: true
  };

  var config = Object.assign({}, DEFAULT_CONFIG);
  var isNavigating = false;
  var navFailSafeTimer = null;
  var revealTimer = null;
  var veilEl = null;
  var titleEl = null;
  var subEl = null;
  var progressBarEl = null;

  // ==========================================================================
  // 1. THEME DETECTION, REDUCED MOTION & HANDOFF STORAGE HELPERS
  // ==========================================================================
  function prefersReducedMotion() {
    try {
      return Boolean(
        global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  function detectActiveTheme() {
    try {
      var attr = document.documentElement.getAttribute('data-theme');
      if (attr === 'dark' || attr === 'light') return attr;
      var params = new URLSearchParams(global.location.search || '');
      var pt = params.get('theme');
      if (pt === 'dark' || pt === 'light') return pt;
      var saved =
        localStorage.getItem('rjcloud_theme_v3') ||
        localStorage.getItem('rjcloud_theme_v2') ||
        localStorage.getItem('rjcloud_portal_theme_v2');
      if (saved === 'dark') return 'dark';
    } catch (_) {}
    return 'light';
  }

  function readPendingHandoff() {
    try {
      var raw = sessionStorage.getItem(HANDOFF_KEY);
      if (!raw) return null;
      sessionStorage.removeItem(HANDOFF_KEY);
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (Date.now() - (Number(parsed.ts) || 0) > HANDOFF_TTL_MS) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function writePendingHandoff(meta) {
    try {
      sessionStorage.setItem(
        HANDOFF_KEY,
        JSON.stringify({
          ts: Date.now(),
          title: meta && meta.title ? String(meta.title) : '',
          subtitle: meta && meta.subtitle ? String(meta.subtitle) : '',
          theme: detectActiveTheme(),
          from: String(global.location.href || '')
        })
      );
    } catch (_) {}
  }

  // ==========================================================================
  // 2. INJECT NATIVE VIEW-TRANSITION + DAWN-GLASS CURTAIN CSS (RETINA CRISP)
  // ==========================================================================
  function injectTransitionStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      /* Layer 1: Native Cross-Document View Transitions API (120fps GPU on Chromium/Safari) */
      '@view-transition{navigation:auto;}',
      '::view-transition-old(root){animation:rjPtRootOut 0.32s cubic-bezier(0.22,1,0.36,1) both;}',
      '::view-transition-new(root){animation:rjPtRootIn 0.36s cubic-bezier(0.22,1,0.36,1) both;}',
      '@keyframes rjPtRootOut{from{opacity:1;transform:scale(1);}to{opacity:0;transform:scale(0.985);}}',
      '@keyframes rjPtRootIn{from{opacity:0;transform:scale(1.012);}to{opacity:1;transform:scale(1);}}',

      /* Layer 2: Branded Dawn-Glass Curtain Overlay (Cross-Subdomain & Universal Fallback) */
      '.rjpt-veil{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;pointer-events:none;opacity:0;visibility:hidden;transform:scale(1.016);will-change:opacity,transform;backface-visibility:hidden;isolation:isolate;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Prompt","Anuphan","Inter",sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;transition:opacity 0.38s cubic-bezier(0.22,1,0.36,1),transform 0.42s cubic-bezier(0.22,1,0.36,1),visibility 0s linear 0.42s;}',
      '.rjpt-veil[data-pt-theme="light"]{background:radial-gradient(ellipse 84% 72% at 50% 42%,rgba(255,255,255,0.96) 0%,rgba(235,241,247,0.97) 58%,rgba(222,230,240,0.99) 100%);color:#0f172a;}',
      '.rjpt-veil[data-pt-theme="dark"]{background:radial-gradient(ellipse 84% 72% at 50% 42%,rgba(30,42,64,0.96) 0%,rgba(20,27,39,0.98) 60%,rgba(12,16,25,0.99) 100%);color:#f8fafc;}',

      /* Soft Dawn Peach + Teal Ambient Aura inside Curtain */
      '.rjpt-aura{position:absolute;inset:0;pointer-events:none;z-index:0;opacity:0.88;}',
      '.rjpt-veil[data-pt-theme="light"] .rjpt-aura{background:radial-gradient(circle 340px at 26% 32%,rgba(251,182,206,0.28) 0%,transparent 70%),radial-gradient(circle 380px at 74% 68%,rgba(94,234,212,0.24) 0%,transparent 72%);}',
      '.rjpt-veil[data-pt-theme="dark"] .rjpt-aura{background:radial-gradient(circle 340px at 26% 32%,rgba(244,114,182,0.20) 0%,transparent 70%),radial-gradient(circle 380px at 74% 68%,rgba(94,234,212,0.18) 0%,transparent 72%);}',

      /* Top Hairline Luminous Progress Strip */
      '.rjpt-bar{position:absolute;top:0;left:0;right:0;height:3px;overflow:hidden;pointer-events:none;z-index:3;}',
      '.rjpt-bar-fill{width:100%;height:100%;transform-origin:left center;transform:scaleX(0);background:linear-gradient(90deg,#17665f 0%,#5eead4 46%,#f472b6 82%,#fde68a 100%);transition:transform 0.55s cubic-bezier(0.22,1,0.36,1);}',
      '.rjpt-veil.rjpt-active .rjpt-bar-fill{transform:scaleX(0.86);}',
      '.rjpt-veil.rjpt-done .rjpt-bar-fill{transform:scaleX(1);transition-duration:0.18s;}',

      /* Active & Instant-Entry States */
      '.rjpt-veil.rjpt-instant{transition:none !important;}',
      '.rjpt-veil.rjpt-active{opacity:1;visibility:visible;transform:scale(1);pointer-events:auto;transition:opacity 0.34s cubic-bezier(0.22,1,0.36,1),transform 0.38s cubic-bezier(0.22,1,0.36,1),visibility 0s linear 0s;}',

      /* Central Glass Badge + Peach Blossom Emblem */
      '.rjpt-core{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;max-width:440px;padding:22px 28px;border-radius:28px;backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);}',
      '.rjpt-veil[data-pt-theme="light"] .rjpt-core{background:rgba(255,255,255,0.62);border:1px solid rgba(255,255,255,0.88);box-shadow:10px 10px 26px rgba(176,188,204,0.38),-8px -8px 22px rgba(255,255,255,0.86);}',
      '.rjpt-veil[data-pt-theme="dark"] .rjpt-core{background:rgba(22,30,44,0.68);border:1px solid rgba(255,255,255,0.12);box-shadow:0 20px 48px rgba(2,6,18,0.64),inset 0 1px 0 rgba(255,255,255,0.10);}',

      '.rjpt-emblem{width:46px;height:46px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;position:relative;}',
      '.rjpt-emblem svg{width:34px;height:34px;display:block;animation:rjPtBloom 1.9s ease-in-out infinite;}',
      '@keyframes rjPtBloom{0%,100%{transform:scale(0.95) rotate(0deg);}50%{transform:scale(1.06) rotate(10deg);}}',

      '.rjpt-title{font-size:15px;font-weight:700;letter-spacing:-0.01em;line-height:1.35;margin:0;}',
      '.rjpt-sub{font-family:"JetBrains Mono","SF Mono",ui-monospace,monospace;font-size:10px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;opacity:0.78;margin:0;}',
      '.rjpt-veil[data-pt-theme="light"] .rjpt-sub{color:#17665f;}',
      '.rjpt-veil[data-pt-theme="dark"] .rjpt-sub{color:#5eead4;}',

      /* Subtle Page Exit Polish on <body class="rjpt-leaving"> */
      'html.rjpt-entering body{animation:rjPtPageReveal 0.42s cubic-bezier(0.22,1,0.36,1) both;}',
      '@keyframes rjPtPageReveal{from{opacity:0.86;transform:translate3d(0,6px,0);}to{opacity:1;transform:translate3d(0,0,0);}}',

      /* Reduced Motion Accessibility */
      '@media (prefers-reduced-motion:reduce){',
      '  ::view-transition-old(root),::view-transition-new(root),html.rjpt-entering body,.rjpt-emblem svg{animation:none !important;}',
      '  .rjpt-veil{transform:none !important;transition:opacity 0.14s ease,visibility 0s linear 0.14s !important;}',
      '  .rjpt-veil.rjpt-active{transition:opacity 0.14s ease,visibility 0s linear 0s !important;}',
      '}'
    ].join('');

    (document.head || document.documentElement).appendChild(style);
  }

  // ==========================================================================
  // 3. BUILD & MOUNT THE SINGLE SHARED DAWN-GLASS CURTAIN ELEMENT
  // ==========================================================================
  function ensureVeilElement() {
    if (veilEl && document.contains(veilEl)) return veilEl;
    var existing = document.getElementById(VEIL_ID);
    if (existing) {
      veilEl = existing;
      titleEl = veilEl.querySelector('.rjpt-title');
      subEl = veilEl.querySelector('.rjpt-sub');
      progressBarEl = veilEl.querySelector('.rjpt-bar-fill');
      return veilEl;
    }

    var el = document.createElement('div');
    el.id = VEIL_ID;
    el.className = 'rjpt-veil';
    el.setAttribute('data-pt-theme', detectActiveTheme());
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<div class="rjpt-aura" aria-hidden="true"></div>' +
      '<div class="rjpt-bar" aria-hidden="true"><div class="rjpt-bar-fill"></div></div>' +
      '<div class="rjpt-core">' +
        '<div class="rjpt-emblem" aria-hidden="true">' +
          '<svg viewBox="0 0 80 80" fill="none">' +
            '<defs>' +
              '<radialGradient id="rjPtPetalGrad" cx="50%" cy="30%" r="72%">' +
                '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>' +
                '<stop offset="48%" stop-color="#fbcfe8" stop-opacity="0.94"/>' +
                '<stop offset="100%" stop-color="#ec4899" stop-opacity="0.78"/>' +
              '</radialGradient>' +
              '<radialGradient id="rjPtCoreGrad" cx="50%" cy="50%" r="50%">' +
                '<stop offset="0%" stop-color="#fffbeb"/>' +
                '<stop offset="65%" stop-color="#fde047"/>' +
                '<stop offset="100%" stop-color="#f59e0b"/>' +
              '</radialGradient>' +
            '</defs>' +
            '<g transform="translate(40,40)">' +
              '<path d="M0,-4 C-9,-14 -10,-28 0,-31 C10,-28 9,-14 0,-4 Z" fill="url(#rjPtPetalGrad)" transform="rotate(0)"/>' +
              '<path d="M0,-4 C-9,-14 -10,-28 0,-31 C10,-28 9,-14 0,-4 Z" fill="url(#rjPtPetalGrad)" transform="rotate(72)"/>' +
              '<path d="M0,-4 C-9,-14 -10,-28 0,-31 C10,-28 9,-14 0,-4 Z" fill="url(#rjPtPetalGrad)" transform="rotate(144)"/>' +
              '<path d="M0,-4 C-9,-14 -10,-28 0,-31 C10,-28 9,-14 0,-4 Z" fill="url(#rjPtPetalGrad)" transform="rotate(216)"/>' +
              '<path d="M0,-4 C-9,-14 -10,-28 0,-31 C10,-28 9,-14 0,-4 Z" fill="url(#rjPtPetalGrad)" transform="rotate(288)"/>' +
              '<circle cx="0" cy="0" r="6.2" fill="url(#rjPtCoreGrad)"/>' +
              '<circle cx="0" cy="0" r="2.5" fill="#ffffff"/>' +
            '</g>' +
          '</svg>' +
        '</div>' +
        '<p class="rjpt-title"></p>' +
        '<p class="rjpt-sub"></p>' +
      '</div>';

    var targetParent = document.body || document.documentElement;
    targetParent.appendChild(el);
    veilEl = el;
    titleEl = el.querySelector('.rjpt-title');
    subEl = el.querySelector('.rjpt-sub');
    progressBarEl = el.querySelector('.rjpt-bar-fill');
    return veilEl;
  }

  function setVeilContent(opts) {
    opts = opts || {};
    var el = ensureVeilElement();
    el.setAttribute('data-pt-theme', opts.theme === 'dark' || opts.theme === 'light' ? opts.theme : detectActiveTheme());
    if (titleEl) titleEl.textContent = opts.title || config.defaultTitle;
    if (subEl) subEl.textContent = opts.subtitle || config.defaultSubtitle;
    return el;
  }

  // ==========================================================================
  // 4. REVEAL (ENTRY) & NAVIGATE (EXIT) TRANSITION ORCHESTRATION
  // ==========================================================================
  function reveal(immediate) {
    clearTimeout(navFailSafeTimer);
    clearTimeout(revealTimer);
    isNavigating = false;
    if (!veilEl) return;

    veilEl.classList.add('rjpt-done');
    if (immediate) {
      veilEl.classList.add('rjpt-instant');
      veilEl.classList.remove('rjpt-active', 'rjpt-done');
      veilEl.setAttribute('aria-hidden', 'true');
      requestAnimationFrame(function () {
        if (veilEl) veilEl.classList.remove('rjpt-instant');
      });
      return;
    }

    revealTimer = setTimeout(function () {
      if (!veilEl) return;
      veilEl.classList.remove('rjpt-instant');
      veilEl.classList.remove('rjpt-active');
      veilEl.setAttribute('aria-hidden', 'true');
      setTimeout(function () {
        if (veilEl) veilEl.classList.remove('rjpt-done');
        document.documentElement.classList.remove('rjpt-entering');
      }, 420);
    }, prefersReducedMotion() ? 20 : config.enterDelayMs);
  }

  function appendThemeParamIfNeeded(rawUrl) {
    if (!config.syncThemeParam || !rawUrl) return rawUrl;
    try {
      var parsed = new URL(rawUrl, global.location.href);
      // Only propagate ?theme= across the coerj.com ecosystem or same-origin pages
      var sameOrigin = parsed.origin === global.location.origin;
      var isCoerjEcosystem = /(^|\.)coerj\.com$/i.test(parsed.hostname);
      if ((sameOrigin || isCoerjEcosystem) && !parsed.searchParams.has('theme')) {
        parsed.searchParams.set('theme', detectActiveTheme());
        return parsed.href;
      }
      return parsed.href;
    } catch (_) {
      return rawUrl;
    }
  }

  function deriveFriendlyTitle(url, linkEl) {
    if (linkEl) {
      var customTitle = linkEl.getAttribute('data-transition-title');
      if (customTitle) return customTitle;
    }
    try {
      var parsed = new URL(url, global.location.href);
      var host = parsed.hostname.toLowerCase();
      var path = parsed.pathname.toLowerCase();
      if (host.indexOf('learn.coerj.com') !== -1) return 'กำลังเข้าสู่ระบบ e-Learning organ cloud 2.0...';
      if (host.indexOf('organttls.coerj.com') !== -1) return 'กำลังเข้าสู่ระบบลงทะเบียน MDT Conference 2027...';
      if (host.indexOf('info.coerj.com') !== -1) {
        if (path.indexOf('hall-of-fame') !== -1) return 'กำลังเปิด Hall of fame...';
        if (path.indexOf('share-gallery') !== -1) return 'กำลังเปิดคลังศูนย์การเรียนย้อนหลัง...';
        return 'กำลังเปิดข้อมูลศูนย์ปลูกถ่ายอวัยวะ รพ.ราชวิถี...';
      }
      if (path.indexOf('website') !== -1) return 'กำลังเข้าสู่ website organ cloud 2.0...';
      if (host.indexOf('coerj.com') !== -1 && (path === '/' || path === '/index.html')) {
        return 'กำลังกลับสู่หน้าหลัก organ cloud 2.0...';
      }
    } catch (_) {}
    return 'กำลังเปลี่ยนหน้าอย่างนุ่มนวล...';
  }

  function navigate(url, opts) {
    if (!url || isNavigating) return;
    opts = opts || {};

    var targetUrl = appendThemeParamIfNeeded(url);
    var title = opts.title || deriveFriendlyTitle(targetUrl, opts.linkEl);
    var subtitle = opts.subtitle || config.defaultSubtitle;

    isNavigating = true;
    writePendingHandoff({ title: title, subtitle: subtitle });

    // Notify any listening page modules (e.g., to gently fade out active AI voice/music)
    try {
      global.dispatchEvent(
        new CustomEvent('rjcloud:before-transition', {
          detail: { url: targetUrl, title: title }
        })
      );
    } catch (_) {}

    var el = setVeilContent({
      title: title,
      subtitle: subtitle,
      theme: opts.theme || detectActiveTheme()
    });
    el.classList.remove('rjpt-instant', 'rjpt-done');
    el.setAttribute('aria-hidden', 'false');

    // Force style flush so opacity/transform animation starts cleanly from frame 0
    void el.offsetWidth;
    el.classList.add('rjpt-active');

    var waitMs = prefersReducedMotion()
      ? 140
      : (typeof opts.durationMs === 'number' ? Math.max(120, opts.durationMs) : config.exitDurationMs);

    clearTimeout(navFailSafeTimer);
    setTimeout(function () {
      try {
        if (opts.replace) global.location.replace(targetUrl);
        else global.location.assign(targetUrl);
      } catch (_) {
        global.location.href = targetUrl;
      }
    }, waitMs);

    // Failsafe: if navigation is cancelled or blocked by a browser prompt, release curtain after 5s
    navFailSafeTimer = setTimeout(function () {
      if (isNavigating) reveal(false);
    }, 5000);
  }

  // ==========================================================================
  // 5. AUTOMATIC SAME-TAB LINK INTERCEPTOR (SMART & NON-INTRUSIVE)
  // ==========================================================================
  function shouldInterceptLink(anchor, event) {
    if (!config.autoInterceptLinks || !anchor || !event) return false;
    if (event.defaultPrevented) return false;
    if (event.button !== 0) return false; // Left click only
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (anchor.hasAttribute('download')) return false;
    if (anchor.getAttribute('data-no-transition') === 'true' || anchor.hasAttribute('data-no-transition')) return false;

    var target = (anchor.getAttribute('target') || '').trim().toLowerCase();
    if (target && target !== '_self') return false;

    var rawHref = (anchor.getAttribute('href') || '').trim();
    if (!rawHref || rawHref.charAt(0) === '#') return false;
    if (/^(mailto:|tel:|sms:|javascript:|blob:|data:)/i.test(rawHref)) return false;

    try {
      var nextUrl = new URL(rawHref, global.location.href);
      if (nextUrl.protocol !== 'http:' && nextUrl.protocol !== 'https:') return false;

      // Skip same-page hash scrolling
      if (
        nextUrl.origin === global.location.origin &&
        nextUrl.pathname === global.location.pathname &&
        nextUrl.search === global.location.search
      ) {
        return false;
      }

      if (!config.interceptExternalSameTab && nextUrl.origin !== global.location.origin) {
        return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function handleDocumentClick(event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var anchor = target.closest('a[href]');
    if (!anchor || !shouldInterceptLink(anchor, event)) return;

    event.preventDefault();
    navigate(anchor.href, {
      linkEl: anchor,
      title: anchor.getAttribute('data-transition-title') || undefined,
      subtitle: anchor.getAttribute('data-transition-subtitle') || undefined
    });
  }

  // ==========================================================================
  // 6. INITIAL ENTRY HANDOFF & BROWSER BACK/FORWARD (BFCACHE) PROTECTION
  // ==========================================================================
  function bootPageTransition() {
    injectTransitionStyles();

    var handoff = readPendingHandoff();
    var hasPortalQuery = false;
    try {
      var params = new URLSearchParams(global.location.search || '');
      hasPortalQuery = params.get('from') === 'portal';
    } catch (_) {}

    if (handoff || hasPortalQuery) {
      document.documentElement.classList.add('rjpt-entering');
      var el = setVeilContent({
        title: (handoff && handoff.title) || config.defaultTitle,
        subtitle: (handoff && handoff.subtitle) || config.defaultSubtitle,
        theme: (handoff && handoff.theme) || detectActiveTheme()
      });
      el.classList.add('rjpt-instant', 'rjpt-active');
      el.setAttribute('aria-hidden', 'false');

      var triggerReveal = function () {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            reveal(false);
          });
        });
      };

      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        triggerReveal();
      } else {
        document.addEventListener('DOMContentLoaded', triggerReveal, { once: true });
      }
    }

    // Listen in bubble phase so page-specific custom click handlers run first if they call preventDefault()
    document.addEventListener('click', handleDocumentClick, false);

    // Always restore clean visible page when returning via Back/Forward (iOS Safari & Chrome bfcache)
    global.addEventListener('pageshow', function (ev) {
      if (ev && ev.persisted) {
        reveal(true);
      } else if (isNavigating) {
        reveal(true);
      }
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && isNavigating) {
        reveal(true);
      }
    });

    // Keep curtain theme synced if the host page toggles light/dark dynamically
    if (typeof MutationObserver !== 'undefined') {
      try {
        new MutationObserver(function () {
          if (veilEl) veilEl.setAttribute('data-pt-theme', detectActiveTheme());
        }).observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme']
        });
      } catch (_) {}
    }
  }

  // Run style injection immediately (even if loaded in <head>) to eliminate flash
  injectTransitionStyles();
  if (document.body) {
    bootPageTransition();
  } else {
    document.addEventListener('DOMContentLoaded', bootPageTransition, { once: true });
  }

  // ==========================================================================
  // 7. PUBLIC GLOBAL API (`window.RJCLOUD_TRANSITION`)
  // ==========================================================================
  global.RJCLOUD_TRANSITION = {
    version: '1.0.0',
    navigate: navigate,
    reveal: reveal,
    hide: function () { reveal(false); },
    setTheme: function (mode) {
      if (veilEl && (mode === 'dark' || mode === 'light')) {
        veilEl.setAttribute('data-pt-theme', mode);
      }
    },
    configure: function (overrides) {
      if (overrides && typeof overrides === 'object') {
        Object.assign(config, overrides);
      }
      return Object.assign({}, config);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
