/**
 * organ cloud 2.0 — Anatomy 3D Auto Glass Vault, Cryo Mist & Power Guard (v1.2.0)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 *
 * Complete, self-contained, zero-dependency drop-in module designed to pair with:
 *   - website/index.html
 *   - anatomy-3d-engine.js (v6.1+ with pause() / resume())
 *   - hero-peach-engine.js
 *
 * Key Capabilities (v1.2.0 Mobile & Desktop Retina + True 0% GPU Audit Upgrade):
 *  1. Semi-Translucent Frosted Glass Sliding Doors (Left & Right) — Auto Open/Close Only:
 *     - Sees through softly to an ultra-lightweight Static SVG anatomical silhouette (0% GPU)
 *     - Cleanly hides underlying 3D UI overlays & HUD pills while doors are closed
 *     - Mobile-safe `touch-action: pan-y` & rounded-corner clipping fix for iOS Safari
 *     - Fast-Scroll & Dwell Guard: waits for the learner's scroll to settle before waking 3D
 *     - Ultra-smooth pneumatic glide: 1.95s cubic-bezier(0.32, 0.72, 0.12, 1) opening,
 *       1.15s calm closing, dynamic compositor-only `will-change` (released at idle)
 *  2. Zero-Blur-Filter 5-Layer Freezer Cryogenic Mist + Frameless Retina Typography:
 *     - Uses multi-stop Gaussian radial gradients (zero CSS `filter: blur()` GPU overhead)
 *     - Auto-clears after 3.65s (`display: none` -> 0% residual GPU memory)
 *     - Bilingual (TH / EN) frameless transparent status typography (Light & Dark)
 *  3. True 0% Idle Power Guard (Desktop, iPad, iOS Safari & Android):
 *     - Automatically wraps RJCLOUD_ANATOMY_3D.mount to start paused while doors are closed
 *     - Calls anatomyController.pause() / resume() on scroll exit/entry & tab switch
 *     - Suspends Vitals Monitor Canvas & dome pulse animations when doors are closed
 *     - Strips backdrop-filter once settled open & releases GPU layers at rest
 *     - Hero Viewport Power Guard: hides/pauses Hero Peach Canvas once scrolled out of view
 *
 * Public API:
 *   window.RJCLOUD_GLASS_VAULT = {
 *     version, open, close, isOpen, triggerCryoMist,
 *     attachAnatomyController, attachHeroController, destroy
 *   }
 */
(function (global) {
  'use strict';

  // Prevent duplicate initialization on the same page
  if (!global || typeof document === 'undefined' || global.RJCLOUD_GLASS_VAULT) {
    return;
  }

  var STYLE_ID = 'rjcloud-anatomy-glass-vault-style-v1';
  var OVERLAY_ID = 'rjcloudAnatomyGlassVault';

  // Ultra-smooth pneumatic timing & fast-scroll dwell constants
  var DOOR_OPEN_MS = 1950;
  var DOOR_CLOSE_MS = 1150;
  var DOOR_SETTLE_MS = 2060;
  var MIST_DURATION_MS = 3650;
  var DWELL_OPEN_MS = 480;         // Minimum dwell time in viewport before opening
  var FAST_SCROLL_HOLD_MS = 460;   // Extra hold when learner is scrolling rapidly
  var FAST_SCROLL_PX_MS = 0.75;    // Threshold (px/ms) considered fast scrolling
  var FIRST_SCAN_MIN_MS = 620;     // Gentle Retina hardware check window on first entry
  var REOPEN_UNSEAL_MS = 240;      // Soft magnetic unseal pause on subsequent entries
  var CLOSE_DEBOUNCE_MS = 160;

  var state = {
    initialized: false,
    destroyed: false,
    isOpen: false,
    isScanning: false,
    isInView: false,
    hasScannedOnce: false,
    isHeroOffscreen: false,
    wasFastScrolling: false,
    deviceProfile: null,
    anatomyController: null,
    heroController: null,
    viewportEl: null,
    sectionEl: null,
    vitalsCardEl: null,
    vitalsCanvasEl: null,
    domeDotEl: null,
    heroSectionEl: null,
    heroHostEl: null,
    overlayEl: null,
    statusTitleEl: null,
    statusSubEl: null,
    mistLayerEl: null,
    vaultObserver: null,
    heroObserver: null,
    lastScrollY: 0,
    lastScrollTs: 0,
    scrollSpeedPxMs: 0,
    scrollDebounceTimer: null,
    scrollDecayTimer: null,
    unsealTimer: null,
    animTimer: null,
    mistTimer: null,
    settleTimer: null,
    openSequenceToken: 0,
    onWindowScroll: null
  };

  // Expose live flags for external runtime checks (e.g. Vitals Canvas & Fallback loops)
  global.__RJCLOUD_VAULT_OPEN = false;
  global.__RJCLOUD_HERO_OFFSCREEN = false;

  function getActiveLang() {
    try {
      if (state.anatomyController && typeof state.anatomyController.getLanguage === 'function') {
        return state.anatomyController.getLanguage() === 'en' ? 'en' : 'th';
      }
      var htmlLang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
      if (htmlLang.indexOf('en') === 0) return 'en';
    } catch (_) {}
    return 'th';
  }
 */
(function (global) {
  'use strict';

  // Prevent duplicate initialization on the same page
  if (!global || typeof document === 'undefined' || global.RJCLOUD_GLASS_VAULT) {
    return;
  }

  var STYLE_ID = 'rjcloud-anatomy-glass-vault-style-v1';
  var OVERLAY_ID = 'rjcloudAnatomyGlassVault';

  // Ultra-smooth pneumatic timing & fast-scroll dwell constants
  var DOOR_OPEN_MS = 1950;
  var DOOR_SETTLE_MS = 2060;
  var MIST_DURATION_MS = 3650;
  var DWELL_OPEN_MS = 520;         // Minimum dwell time in viewport before opening
  var FAST_SCROLL_HOLD_MS = 460;   // Extra hold when learner is scrolling rapidly
  var FAST_SCROLL_PX_MS = 0.75;    // Threshold (px/ms) considered fast scrolling
  var FIRST_SCAN_MIN_MS = 640;     // Gentle Retina hardware check window on first entry
  var REOPEN_UNSEAL_MS = 260;      // Soft magnetic unseal pause on subsequent entries
  var CLOSE_DEBOUNCE_MS = 160;

  var state = {
    initialized: false,
    destroyed: false,
    isOpen: false,
    isScanning: false,
    isInView: false,
    hasScannedOnce: false,
    isHeroOffscreen: false,
    deviceProfile: null,
    anatomyController: null,
    heroController: null,
    viewportEl: null,
    sectionEl: null,
    vitalsCardEl: null,
    vitalsCanvasEl: null,
    domeDotEl: null,
    heroSectionEl: null,
    heroHostEl: null,
    overlayEl: null,
    statusTitleEl: null,
    statusSubEl: null,
    mistLayerEl: null,
    vaultObserver: null,
    heroObserver: null,
    lastScrollY: 0,
    lastScrollTs: 0,
    scrollSpeedPxMs: 0,
    scrollDebounceTimer: null,
    scrollDecayTimer: null,
    mistTimer: null,
    settleTimer: null,
    openSequenceToken: 0,
    onWindowScroll: null
  };

  // Expose live open flag for external runtime checks (e.g. Vitals Canvas in index.html)
  global.__RJCLOUD_VAULT_OPEN = false;

  // ==========================================================================
  // 1. AUTOMATIC ENGINE HOOKS (START PAUSED AT 0% GPU WHILE DOORS ARE CLOSED)
  // ==========================================================================
  function attachAnatomyController(ctrl) {
    if (!ctrl || typeof ctrl !== 'object') return;
    state.anatomyController = ctrl;
    try {
      if (state.isOpen) {
        if (typeof ctrl.resume === 'function') ctrl.resume();
      } else {
        if (typeof ctrl.pause === 'function') ctrl.pause();
      }
    } catch (_) {}
  }

  function attachHeroController(ctrl) {
    if (!ctrl || typeof ctrl !== 'object') return;
    state.heroController = ctrl;
    syncHeroPowerState();
  }

  function wrapMountMethod(nsObj, kind) {
    if (!nsObj || typeof nsObj.mount !== 'function' || nsObj.__rjgWrapped) {
      return nsObj;
    }
    var origMount = nsObj.mount;
    nsObj.__rjgWrapped = true;
    nsObj.mount = function (opts) {
      var nextOpts = opts || {};
      if (kind === 'anatomy' && !state.isOpen) {
        nextOpts = Object.assign({}, nextOpts, { startPaused: true });
      }
      var ctrl = origMount.call(this, nextOpts);
      if (kind === 'anatomy') {
        attachAnatomyController(ctrl);
      } else if (kind === 'hero') {
        attachHeroController(ctrl);
      }
      return ctrl;
    };
    return nsObj;
  }

  function hookNamespace(propName, kind) {
    try {
      if (global[propName]) {
        wrapMountMethod(global[propName], kind);
        return;
      }
      var currentVal = undefined;
      Object.defineProperty(global, propName, {
        configurable: true,
        enumerable: true,
        get: function () {
          return currentVal;
        },
        set: function (val) {
          currentVal = wrapMountMethod(val, kind);
        }
      });
    } catch (_) {}
  }

  function installNamespaceHooks() {
    hookNamespace('RJCLOUD_ANATOMY_3D', 'anatomy');
    hookNamespace('RJCLOUD_HERO_PEACH', 'hero');
  }

  // ==========================================================================
  // 2. RETINA DEVICE GRAPHICS PROBE (WEBGPU -> WEBGL2 -> RETINA 2D SAFE)
  // ==========================================================================
  function probeDeviceGraphicsProfile() {
    if (state.deviceProfile) {
      return Promise.resolve(state.deviceProfile);
    }

    return new Promise(function (resolve) {
      var cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 4;
      var isCoarse = Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
      var smallScreen = (global.innerWidth || 1280) < 768;
      var preferSmooth = isCoarse && smallScreen && cores <= 6;

      function finish(profile) {
        state.deviceProfile = profile;
        resolve(profile);
      }

      function checkWebGL2Fallback() {
        try {
          var testCanvas = document.createElement('canvas');
          var gl2 = testCanvas.getContext('webgl2');
          if (gl2) {
            finish({
              backend: 'webgl2',
              tierLabelTH: 'โหมด Smooth • WebGL2',
              tierLabelEN: 'Smooth Mode • WebGL2'
            });
            return;
          }
        } catch (_) {}

        finish({
          backend: 'canvas2d',
          tierLabelTH: 'โหมดปลอดภัย • Retina 2D',
          tierLabelEN: 'Safe Mode • Retina 2D'
        });
      }

      if (typeof navigator !== 'undefined' && navigator.gpu && typeof navigator.gpu.requestAdapter === 'function') {
        var settled = false;
        var guardTimer = setTimeout(function () {
          if (!settled) {
            settled = true;
            checkWebGL2Fallback();
          }
        }, 420);

        navigator.gpu.requestAdapter({ powerPreference: 'high-performance' })
          .then(function (adapter) {
            if (settled) return;
            settled = true;
            clearTimeout(guardTimer);
            if (adapter) {
              finish({
                backend: 'webgpu',
                tierLabelTH: preferSmooth ? 'โหมด Smooth • WebGPU' : 'โหมด Ultra • WebGPU',
                tierLabelEN: preferSmooth ? 'Smooth Mode • WebGPU' : 'Ultra Mode • WebGPU'
              });
            } else {
              checkWebGL2Fallback();
            }
          })
          .catch(function () {
            if (settled) return;
            settled = true;
            clearTimeout(guardTimer);
            checkWebGL2Fallback();
          });
      } else {
        checkWebGL2Fallback();
      }
    });
  }

  // ==========================================================================
  // 3. STATIC SVG ANATOMICAL INTERIOR SILHOUETTE (0% GPU — SEEN THROUGH FROST)
  // ==========================================================================
  function buildInteriorSilhouetteSvg() {
    return [
      '<svg class="rjg-interior-svg" viewBox="0 0 360 490" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
        '<defs>',
          '<radialGradient id="rjgDomeHalo" cx="50%" cy="38%" r="54%">',
            '<stop offset="0%" stop-color="#5eead4" stop-opacity="0.34"/>',
            '<stop offset="56%" stop-color="#38bdf8" stop-opacity="0.12"/>',
            '<stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>',
          '</radialGradient>',
          '<linearGradient id="rjgBodyStroke" x1="180" y1="36" x2="180" y2="412" gradientUnits="userSpaceOnUse">',
            '<stop offset="0%" stop-color="#17665f" stop-opacity="0.62"/>',
            '<stop offset="50%" stop-color="#0ea5e9" stop-opacity="0.46"/>',
            '<stop offset="100%" stop-color="#17665f" stop-opacity="0.16"/>',
          '</linearGradient>',
          '<linearGradient id="rjgHeartGrad" x1="182" y1="158" x2="210" y2="206" gradientUnits="userSpaceOnUse">',
            '<stop offset="0%" stop-color="#fb7185" stop-opacity="0.86"/>',
            '<stop offset="100%" stop-color="#be123c" stop-opacity="0.72"/>',
          '</linearGradient>',
          '<linearGradient id="rjgLungGrad" x1="180" y1="138" x2="180" y2="220" gradientUnits="userSpaceOnUse">',
            '<stop offset="0%" stop-color="#f9a8d4" stop-opacity="0.56"/>',
            '<stop offset="100%" stop-color="#ec4899" stop-opacity="0.28"/>',
          '</linearGradient>',
          '<linearGradient id="rjgLiverGrad" x1="134" y1="218" x2="202" y2="256" gradientUnits="userSpaceOnUse">',
            '<stop offset="0%" stop-color="#f59e0b" stop-opacity="0.62"/>',
            '<stop offset="100%" stop-color="#b45309" stop-opacity="0.44"/>',
          '</linearGradient>',
        '</defs>',

        /* Subtle Dome Ambient Glow & Floor Pedestal Ring */
        '<ellipse cx="180" cy="215" rx="142" ry="168" fill="url(#rjgDomeHalo)"/>',
        '<ellipse cx="180" cy="430" rx="122" ry="22" stroke="#17665f" stroke-opacity="0.32" stroke-width="2"/>',
        '<ellipse cx="180" cy="430" rx="88" ry="13" stroke="#5eead4" stroke-opacity="0.42" stroke-width="1.4" stroke-dasharray="6 6"/>',

        /* Translucent Anatomical Human Silhouette */
        '<ellipse cx="180" cy="76" rx="29" ry="36" stroke="url(#rjgBodyStroke)" stroke-width="1.8" fill="#5eead4" fill-opacity="0.06"/>',
        /* Corneas highlight */
        '<circle cx="169" cy="74" r="3.4" fill="#38bdf8" fill-opacity="0.76"/>',
        '<circle cx="191" cy="74" r="3.4" fill="#38bdf8" fill-opacity="0.76"/>',
        /* Neck, Shoulders, Torso & Pelvis Contour */
        '<path d="M166 110 L164 126 C132 132 108 148 102 184 L92 272 C90 288 108 294 114 274 L124 198 L128 286 C126 322 120 356 126 402 M194 110 L196 126 C228 132 252 148 258 184 L268 272 C270 288 252 294 246 274 L236 198 L232 286 C234 322 240 356 234 402" stroke="url(#rjgBodyStroke)" stroke-width="1.8" stroke-linecap="round" fill="none"/>',
        '<path d="M128 164 C146 154 214 154 232 164 M130 192 C148 184 212 184 230 192 M134 220 C152 214 208 214 226 220" stroke="#17665f" stroke-opacity="0.22" stroke-width="1.2" stroke-linecap="round"/>',

        /* Trachea & Lungs (Bilateral) */
        '<path d="M180 120 L180 156 M180 156 L154 172 M180 156 L206 172" stroke="#38bdf8" stroke-opacity="0.56" stroke-width="3" stroke-linecap="round"/>',
        '<path d="M168 144 C144 146 130 170 132 204 C134 218 152 222 168 214 C172 192 172 162 168 144 Z" fill="url(#rjgLungGrad)" stroke="#f472b6" stroke-opacity="0.45" stroke-width="1.2"/>',
        '<path d="M192 144 C216 146 230 170 228 204 C226 218 208 222 192 214 C188 192 188 162 192 144 Z" fill="url(#rjgLungGrad)" stroke="#f472b6" stroke-opacity="0.45" stroke-width="1.2"/>',

        /* Heart (Center-Left) */
        '<path d="M186 164 C174 154 162 166 168 182 C174 196 188 206 194 210 C200 202 212 192 212 176 C212 162 196 156 186 164 Z" fill="url(#rjgHeartGrad)" stroke="#fda4af" stroke-opacity="0.65" stroke-width="1.2"/>',

        /* Liver & Emerald Gallbladder */
        '<path d="M136 226 C140 212 178 212 204 224 C196 240 166 250 142 252 C134 246 134 234 136 226 Z" fill="url(#rjgLiverGrad)" stroke="#fbbf24" stroke-opacity="0.50" stroke-width="1.2"/>',
        '<ellipse cx="154" cy="252" rx="6" ry="9" fill="#10b981" fill-opacity="0.68"/>',

        /* Pancreas */
        '<path d="M166 260 C182 254 202 248 216 244" stroke="#facc15" stroke-opacity="0.68" stroke-width="8" stroke-linecap="round"/>',

        /* Bilateral Kidneys */
        '<ellipse cx="148" cy="276" rx="11" ry="17" fill="#8b5cf6" fill-opacity="0.55" stroke="#c4b5fd" stroke-opacity="0.65" stroke-width="1.2"/>',
        '<ellipse cx="212" cy="272" rx="11" ry="17" fill="#8b5cf6" fill-opacity="0.55" stroke="#c4b5fd" stroke-opacity="0.65" stroke-width="1.2"/>',

        /* Small Intestine Coils */
        '<path d="M150 296 C172 288 190 288 210 296 C218 304 206 312 180 312 C154 312 146 322 160 330 C178 336 202 332 208 342 C202 354 166 356 154 348" stroke="#fb923c" stroke-opacity="0.62" stroke-width="8.5" stroke-linecap="round" fill="none"/>',

        /* Subtle Horizontal MRI Scan Guide Line */
        '<ellipse cx="180" cy="208" rx="92" ry="14" stroke="#5eead4" stroke-opacity="0.34" stroke-width="1.2"/>',
      '</svg>'
    ].join('');
  }

  // ==========================================================================
  // 4. INJECT ULTRA-SMOOTH GLASS VAULT, CRYO MIST & POWER GUARD CSS
  // ==========================================================================
  function injectVaultStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      /* Power Guard: Hide underlying 3D UI & Vitals cleanly while Vault Doors are Closed (0% GPU) */
      '.rjg-vault-mounted{position:relative !important;contain:layout style paint;}',
      '.rjg-vault-mounted.rjg-vault-closed #anatomy3DHost,.rjg-vault-mounted.rjg-vault-closed .dome-top-hud{opacity:0 !important;visibility:hidden !important;pointer-events:none !important;transition:opacity 0.42s ease,visibility 0s linear 0.42s;}',
      '.rjg-vault-mounted.rjg-vault-open #anatomy3DHost,.rjg-vault-mounted.rjg-vault-open .dome-top-hud{opacity:1;visibility:visible;transition:opacity 0.55s ease 0.10s,visibility 0s linear 0s;}',
      '.rjg-vault-mounted.rjg-vault-closed .vitals-frameless-card{opacity:0 !important;visibility:hidden !important;pointer-events:none !important;backdrop-filter:none !important;-webkit-backdrop-filter:none !important;}',
      '.rjg-vault-mounted.rjg-vault-open .vitals-frameless-card{opacity:1;visibility:visible;transition:opacity 0.65s ease 0.45s;}',
      '.rjg-vault-mounted.rjg-vault-closed .dome-dot{animation:none !important;}',

      /* Hero Viewport Power Guard: Pause/Hide Hero Canvas when Scrolled Off-Screen */
      '.hero-peach-stage.rjg-hero-offscreen #heroPeachHost{visibility:hidden !important;pointer-events:none !important;}',

      /* Glass Vault Overlay Shell (iOS Safari rounded-corner clip & native vertical pan-y scroll) */
      '.rjg-vault-overlay{position:absolute;inset:0;z-index:24;overflow:hidden;overflow:clip;border-radius:inherit;pointer-events:none;isolation:isolate;transform:translate3d(0,0,0);touch-action:pan-y;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Prompt","Anuphan","Inter",sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;}',
      '.rjg-vault-overlay.rjg-is-closed{pointer-events:auto;touch-action:pan-y;}',

      /* Static SVG Anatomical Interior Preview (True 0% GPU — zero CSS drop-shadow filter) */
      '.rjg-interior-preview{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;padding:12px;pointer-events:none;opacity:1;transition:opacity 1.15s cubic-bezier(0.32,0.72,0.12,1) 0.16s;}',
      '.rjg-vault-overlay.rjg-is-open .rjg-interior-preview{opacity:0;}',
      '.rjg-interior-svg{width:min(82%,360px);height:min(88%,490px);display:block;opacity:0.88;}',
      'html[data-theme="dark"] .rjg-interior-svg{opacity:0.92;}',

      /* Left & Right Semi-Translucent Frosted Glass Sliding Doors (Zero idle will-change) */
      '.rjg-door{position:absolute;top:0;bottom:0;width:50.35%;z-index:3;backface-visibility:hidden;transform:translate3d(0,0,0);transition:transform 1.15s cubic-bezier(0.25,0.85,0.35,1),opacity 0.55s ease;backdrop-filter:blur(5.5px) saturate(135%);-webkit-backdrop-filter:blur(5.5px) saturate(135%);}',
      '.rjg-vault-overlay.rjg-is-animating .rjg-door{will-change:transform;}',
      '@media (max-width:767px),(pointer:coarse){.rjg-door{backdrop-filter:blur(3.5px) saturate(120%);-webkit-backdrop-filter:blur(3.5px) saturate(120%);}}',

      /* Light Mode Frosted Glass Finish (Semi-Translucent so Interior SVG is clearly visible) */
      '.rjg-door-left{left:0;background:linear-gradient(128deg,rgba(255,255,255,0.56) 0%,rgba(232,241,248,0.44) 52%,rgba(218,233,242,0.52) 100%);border-right:1px solid rgba(255,255,255,0.82);box-shadow:inset -10px 0 24px rgba(255,255,255,0.38),4px 0 16px rgba(15,23,42,0.06);}',
      '.rjg-door-right{right:0;background:linear-gradient(232deg,rgba(255,255,255,0.56) 0%,rgba(232,241,248,0.44) 52%,rgba(218,233,242,0.52) 100%);border-left:1px solid rgba(255,255,255,0.82);box-shadow:inset 10px 0 24px rgba(255,255,255,0.38),-4px 0 16px rgba(15,23,42,0.06);}',

      /* Dark Mode Cryo-Tinted Frosted Glass Finish */
      'html[data-theme="dark"] .rjg-door-left{background:linear-gradient(128deg,rgba(32,46,64,0.58) 0%,rgba(22,33,48,0.46) 54%,rgba(16,26,40,0.56) 100%);border-right:1px solid rgba(148,218,236,0.28);box-shadow:inset -10px 0 26px rgba(94,234,212,0.08),6px 0 18px rgba(0,0,0,0.28);}',
      'html[data-theme="dark"] .rjg-door-right{background:linear-gradient(232deg,rgba(32,46,64,0.58) 0%,rgba(22,33,48,0.46) 54%,rgba(16,26,40,0.56) 100%);border-left:1px solid rgba(148,218,236,0.28);box-shadow:inset 10px 0 26px rgba(94,234,212,0.08),-6px 0 18px rgba(0,0,0,0.28);}',

      /* Subtle Diagonal Specular Sheen & Slim Architectural Handles */
      '.rjg-door::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(135deg,rgba(255,255,255,0.32) 0%,rgba(255,255,255,0.04) 36%,transparent 52%,rgba(255,255,255,0.16) 100%);}',
      'html[data-theme="dark"] .rjg-door::before{background:linear-gradient(135deg,rgba(186,230,253,0.14) 0%,rgba(255,255,255,0.02) 38%,transparent 55%,rgba(94,234,212,0.09) 100%);}',
      '.rjg-door-handle{position:absolute;top:50%;transform:translateY(-50%);width:3.5px;height:68px;border-radius:9999px;background:linear-gradient(180deg,rgba(23,102,95,0.15) 0%,rgba(23,102,95,0.68) 50%,rgba(23,102,95,0.15) 100%);box-shadow:0 0 10px rgba(255,255,255,0.75);pointer-events:none;}',
      'html[data-theme="dark"] .rjg-door-handle{background:linear-gradient(180deg,rgba(94,234,212,0.16) 0%,rgba(94,234,212,0.82) 50%,rgba(94,234,212,0.16) 100%);box-shadow:0 0 12px rgba(94,234,212,0.42);}',
      '.rjg-door-left .rjg-door-handle{right:11px;}',
      '.rjg-door-right .rjg-door-handle{left:11px;}',

      /* Ultra-Smooth 1.95s Slow-Start Pneumatic Opening (100% Compositor Transform) */
      '.rjg-vault-overlay.rjg-is-open .rjg-door{transition:transform 1.95s cubic-bezier(0.32,0.72,0.12,1),opacity 0.65s ease;}',
      '.rjg-vault-overlay.rjg-is-open .rjg-door-left{transform:translate3d(-102%,0,0);}',
      '.rjg-vault-overlay.rjg-is-open .rjg-door-right{transform:translate3d(102%,0,0);}',

      /* Strip backdrop-filter once doors are off-screen to guarantee 0% compositor cost during 3D interaction */
      '.rjg-vault-overlay.rjg-is-settled .rjg-door{backdrop-filter:none !important;-webkit-backdrop-filter:none !important;visibility:hidden;}',

      /* Center Seam Frost Seal Line (softly illuminates during magnetic unseal) */
      '.rjg-seam-glow{position:absolute;top:8%;bottom:8%;left:50%;width:2px;margin-left:-1px;z-index:4;pointer-events:none;background:linear-gradient(180deg,transparent 0%,rgba(255,255,255,0.85) 22%,rgba(125,211,252,0.78) 50%,rgba(255,255,255,0.85) 78%,transparent 100%);opacity:0.85;transition:opacity 0.65s ease,transform 0.65s ease;}',
      '.rjg-vault-overlay.rjg-is-scanning .rjg-seam-glow{opacity:1;transform:scaleX(1.8);}',
      '.rjg-vault-overlay.rjg-is-open .rjg-seam-glow{opacity:0;}',

      /* Frameless Transparent Retina Display Status Typography (NO BOX, NO BORDER, NO CARD) */
      '.rjg-retina-status{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 28px;pointer-events:none;opacity:1;transform:translate3d(0,0,0) scale(1);transition:opacity 0.78s cubic-bezier(0.28,0.78,0.18,1),transform 0.86s cubic-bezier(0.28,0.78,0.18,1);}',
      '.rjg-vault-overlay.rjg-is-open .rjg-retina-status{opacity:0;transform:translate3d(0,-12px,0) scale(0.965);}',

      '.rjg-retina-eyebrow{font-family:"JetBrains Mono","SF Mono",ui-monospace,monospace;font-size:10.5px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#17665f;margin:0 0 6px;text-shadow:0 1px 10px rgba(255,255,255,0.98),0 0 2px rgba(255,255,255,0.95);}',
      'html[data-theme="dark"] .rjg-retina-eyebrow{color:#5eead4;text-shadow:0 1px 12px rgba(4,10,20,0.98),0 0 3px rgba(0,0,0,0.92);}',

      '.rjg-retina-title{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Prompt","Anuphan",sans-serif;font-size:clamp(22px,3.2vw,32px);font-weight:800;letter-spacing:-0.02em;line-height:1.18;color:#0f172a;margin:0;text-shadow:0 2px 16px rgba(255,255,255,0.98),0 1px 3px rgba(255,255,255,0.96);}',
      'html[data-theme="dark"] .rjg-retina-title{color:#f8fafc;text-shadow:0 2px 18px rgba(4,10,20,0.98),0 1px 3px rgba(0,0,0,0.94);}',

      '.rjg-retina-sub{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Anuphan","Inter",sans-serif;font-size:12.5px;font-weight:600;line-height:1.45;color:#1e293b;margin:8px 0 0;max-width:340px;text-shadow:0 1px 12px rgba(255,255,255,0.98),0 0 2px rgba(255,255,255,0.95);}',
      'html[data-theme="dark"] .rjg-retina-sub{color:#e2e8f0;text-shadow:0 1px 12px rgba(4,10,20,0.98),0 0 3px rgba(0,0,0,0.94);}',

      '.rjg-retina-scanline{width:116px;height:2px;margin-top:12px;border-radius:9999px;background:linear-gradient(90deg,transparent 0%,#17665f 50%,transparent 100%);opacity:0.45;transform:scaleX(0.65);transition:opacity 0.25s ease,transform 0.35s ease;}',
      'html[data-theme="dark"] .rjg-retina-scanline{background:linear-gradient(90deg,transparent 0%,#5eead4 50%,transparent 100%);}',
      '.rjg-vault-overlay.rjg-is-scanning .rjg-retina-scanline{opacity:1;transform:scaleX(1.15);animation:rjgScanPulse 0.72s ease-in-out infinite alternate;}',
      '@keyframes rjgScanPulse{from{opacity:0.45;transform:scaleX(0.65);}to{opacity:1;transform:scaleX(1.25);}}',

      /* Mobile Proportion Refinement */
      '@media (max-width:640px){',
      '  .rjg-door-handle{width:3px;height:52px;}',
      '  .rjg-door-left .rjg-door-handle{right:8px;}',
      '  .rjg-door-right .rjg-door-handle{left:8px;}',
      '  .rjg-retina-status{padding:18px 20px;}',
      '  .rjg-retina-eyebrow{font-size:9.5px;letter-spacing:0.18em;}',
      '  .rjg-retina-sub{font-size:11.5px;max-width:270px;}',
      '}',

      /* ======================================================================
       * ZERO-BLUR-FILTER 5-LAYER FREEZER CRYOGENIC MIST (60-120FPS MOBILE SAFE)
       * Multi-stop Gaussian radial gradients -> zero GPU blur pass overhead!
       * Active only for 3.65s upon door opening -> auto-disabled (0% GPU idle)
       * ====================================================================== */
      '.rjg-cryo-mist{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden;display:none;}',
      '.rjg-cryo-mist.rjg-mist-active{display:block;}',

      '.rjg-mist-plume{position:absolute;border-radius:50%;pointer-events:none;opacity:0;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-plume{will-change:transform,opacity;}',

      /* Layer 1: Center Cold Seam Burst sinking downward */
      '.rjg-mist-1{left:22%;top:12%;width:56%;height:66%;background:radial-gradient(ellipse 52% 50% at 50% 44%,rgba(240,250,255,0.82) 0%,rgba(208,238,255,0.52) 26%,rgba(176,226,254,0.22) 54%,rgba(147,215,248,0.06) 76%,rgba(147,215,248,0) 100%);}',
      /* Layer 2: Left Door Edge Spill sinking left-down */
      '.rjg-mist-2{left:4%;top:22%;width:60%;height:62%;background:radial-gradient(ellipse 54% 48% at 50% 46%,rgba(242,251,255,0.72) 0%,rgba(196,234,254,0.44) 28%,rgba(165,224,252,0.18) 56%,rgba(147,215,248,0.04) 78%,rgba(147,215,248,0) 100%);}',
      /* Layer 3: Right Door Edge Spill sinking right-down */
      '.rjg-mist-3{right:4%;top:20%;width:60%;height:62%;background:radial-gradient(ellipse 54% 48% at 50% 46%,rgba(242,251,255,0.72) 0%,rgba(196,234,254,0.44) 28%,rgba(165,224,252,0.18) 56%,rgba(147,215,248,0.04) 78%,rgba(147,215,248,0) 100%);}',
      /* Layer 4: Dense Heavy Freezer Vapor Cascade flowing to floor */
      '.rjg-mist-4{left:2%;bottom:-16%;width:96%;height:58%;background:radial-gradient(ellipse 58% 50% at 50% 62%,rgba(238,250,255,0.80) 0%,rgba(190,232,254,0.48) 28%,rgba(154,220,252,0.20) 56%,rgba(125,211,252,0.05) 78%,rgba(125,211,252,0) 100%);}',
      /* Layer 5: Wide Floor-Spreading Chilled Fog Veil */
      '.rjg-mist-5{left:-14%;bottom:-20%;width:128%;height:48%;background:radial-gradient(ellipse 64% 52% at 50% 70%,rgba(228,246,255,0.68) 0%,rgba(176,228,254,0.36) 30%,rgba(140,214,252,0.14) 58%,rgba(125,211,252,0.03) 80%,rgba(125,211,252,0) 100%);}',

      'html[data-theme="dark"] .rjg-mist-1{background:radial-gradient(ellipse 52% 50% at 50% 44%,rgba(216,244,255,0.60) 0%,rgba(148,220,254,0.34) 28%,rgba(94,202,248,0.14) 56%,rgba(56,189,248,0) 100%);}',
      'html[data-theme="dark"] .rjg-mist-2,html[data-theme="dark"] .rjg-mist-3{background:radial-gradient(ellipse 54% 48% at 50% 46%,rgba(205,240,255,0.52) 0%,rgba(130,212,252,0.28) 30%,rgba(84,196,248,0.11) 58%,rgba(56,189,248,0) 100%);}',
      'html[data-theme="dark"] .rjg-mist-4,html[data-theme="dark"] .rjg-mist-5{background:radial-gradient(ellipse 60% 52% at 50% 66%,rgba(196,238,255,0.58) 0%,rgba(116,214,248,0.30) 30%,rgba(74,194,244,0.12) 58%,rgba(56,189,248,0) 100%);}',

      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-1{animation:rjgMistCenterSink 3.15s cubic-bezier(0.22,0.78,0.28,1) forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-2{animation:rjgMistLeftSink 3.30s cubic-bezier(0.22,0.78,0.28,1) 0.14s forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-3{animation:rjgMistRightSink 3.30s cubic-bezier(0.22,0.78,0.28,1) 0.18s forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-4{animation:rjgMistFloorPool 3.45s cubic-bezier(0.18,0.78,0.26,1) 0.24s forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-5{animation:rjgMistFloorSpread 3.55s cubic-bezier(0.18,0.78,0.26,1) 0.34s forwards;}',

      '@keyframes rjgMistCenterSink{0%{opacity:0;transform:translate3d(0,-14%,0) scale(0.58,0.72);}22%{opacity:0.94;}60%{opacity:0.60;transform:translate3d(0,30%,0) scale(1.24,1.12);}100%{opacity:0;transform:translate3d(0,72%,0) scale(1.62,1.25);}}',
      '@keyframes rjgMistLeftSink{0%{opacity:0;transform:translate3d(18%,-10%,0) scale(0.62,0.76);}26%{opacity:0.84;}64%{opacity:0.50;transform:translate3d(-24%,34%,0) scale(1.28,1.10);}100%{opacity:0;transform:translate3d(-44%,74%,0) scale(1.58,1.22);}}',
      '@keyframes rjgMistRightSink{0%{opacity:0;transform:translate3d(-18%,-10%,0) scale(0.62,0.76);}26%{opacity:0.84;}64%{opacity:0.50;transform:translate3d(24%,34%,0) scale(1.28,1.10);}100%{opacity:0;transform:translate3d(44%,74%,0) scale(1.58,1.22);}}',
      '@keyframes rjgMistFloorPool{0%{opacity:0;transform:translate3d(0,-34%,0) scale(0.74,0.80);}28%{opacity:0.86;}68%{opacity:0.48;transform:translate3d(0,8%,0) scale(1.16,1.06);}100%{opacity:0;transform:translate3d(0,28%,0) scale(1.42,1.12);}}',
      '@keyframes rjgMistFloorSpread{0%{opacity:0;transform:translate3d(0,-20%,0) scale(0.76,0.78);}34%{opacity:0.74;}74%{opacity:0.40;transform:translate3d(0,6%,0) scale(1.18,1.04);}100%{opacity:0;transform:translate3d(0,22%,0) scale(1.44,1.08);}}',

      /* Respect Reduced Motion Accessibility */
      '@media (prefers-reduced-motion:reduce){',
      '  .rjg-door,.rjg-interior-preview,.rjg-retina-status,.rjg-seam-glow{transition-duration:0.18s !important;}',
      '  .rjg-cryo-mist.rjg-mist-active .rjg-mist-plume{animation:none !important;opacity:0 !important;}',
      '}'
    ].join('');

    (document.head || document.documentElement).appendChild(style);
  }

  // ==========================================================================
  // 5. POWER MANAGEMENT, CRYO MIST & OPEN / CLOSE DOOR SEQUENCES
  // ==========================================================================
  function markDoorsAnimating(durationMs) {
    if (!state.overlayEl) return;
    clearTimeout(state.animTimer);
    state.overlayEl.classList.add('rjg-is-animating');
    state.animTimer = setTimeout(function () {
      if (state.overlayEl) state.overlayEl.classList.remove('rjg-is-animating');
    }, durationMs);
  }

  // ==========================================================================
  // 5. POWER MANAGEMENT, CRYO MIST & OPEN / CLOSE DOOR SEQUENCES
  // ==========================================================================
  function syncVitalsAndEnginePower(isOpen) {
    global.__RJCLOUD_VAULT_OPEN = Boolean(isOpen);

    if (state.viewportEl) {
      state.viewportEl.classList.toggle('rjg-vault-open', Boolean(isOpen));
      state.viewportEl.classList.toggle('rjg-vault-closed', !isOpen);
    }

    if (state.vitalsCanvasEl) {
      state.vitalsCanvasEl.style.display = isOpen ? '' : 'none';
    }

    if (state.anatomyController) {
      try {
        if (isOpen && typeof state.anatomyController.resume === 'function') {
          state.anatomyController.resume();
        } else if (!isOpen && typeof state.anatomyController.pause === 'function') {
          state.anatomyController.pause();
        }
      } catch (_) {}
    }

    try {
      global.dispatchEvent(
        new CustomEvent('rjcloud:vault-state', {
          detail: { isOpen: Boolean(isOpen) }
        })
      );
    } catch (_) {}
  }

  function triggerCryoMist() {
    if (state.destroyed || !state.mistLayerEl) return;
    clearTimeout(state.mistTimer);
    state.mistLayerEl.classList.remove('rjg-mist-active');
    void state.mistLayerEl.offsetWidth; // Force clean keyframe restart
    state.mistLayerEl.classList.add('rjg-mist-active');
    state.mistTimer = setTimeout(function () {
      if (state.mistLayerEl) {
        state.mistLayerEl.classList.remove('rjg-mist-active');
      }
    }, MIST_DURATION_MS);
  }

  function openVault(immediate) {
    if (state.destroyed || !state.overlayEl || state.isOpen) return;
    var token = ++state.openSequenceToken;
    var isEn = getActiveLang() === 'en';

    function completeDoorOpen(profile) {
      // Abort cleanly if the learner already scrolled past during the unseal/scan pause
      if (state.destroyed || state.openSequenceToken !== token) return;
      if (!immediate && !state.isInView) {
        state.isScanning = false;
        state.overlayEl.classList.remove('rjg-is-scanning');
        return;
      }

      state.isScanning = false;
      state.isOpen = true;
      clearTimeout(state.settleTimer);
      clearTimeout(state.unsealTimer);

      if (state.statusSubEl && profile) {
        state.statusSubEl.textContent = isEn
          ? (profile.tierLabelEN + ' • Gliding glass vault open...')
          : (profile.tierLabelTH + ' • กำลังเปิดประตูกระจกอย่างนุ่มนวล...');
      }

      markDoorsAnimating(DOOR_SETTLE_MS);
      state.overlayEl.classList.remove('rjg-is-scanning', 'rjg-is-closed', 'rjg-is-settled');
      state.overlayEl.classList.add('rjg-is-open');

      // Wake up Anatomy 3D & Vitals monitor + pour out 5-layer freezer cryo mist
      syncVitalsAndEnginePower(true);
      triggerCryoMist();

      // Strip backdrop-filter after the 1.95s ultra-smooth glide settles off-screen
      state.settleTimer = setTimeout(function () {
        if (state.isOpen && state.overlayEl) {
          state.overlayEl.classList.add('rjg-is-settled');
        }
      }, DOOR_SETTLE_MS);
    }

    // Subsequent entries: brief soft magnetic unseal pause (240ms) so fast scrollers still don't trigger GPU
    if (state.hasScannedOnce && state.deviceProfile) {
      if (immediate) {
        completeDoorOpen(state.deviceProfile);
        return;
      }
      state.isScanning = true;
      state.overlayEl.classList.add('rjg-is-scanning');
      if (state.statusSubEl) {
        state.statusSubEl.textContent = isEn
          ? (state.deviceProfile.tierLabelEN + ' • Unsealing glass vault...')
          : (state.deviceProfile.tierLabelTH + ' • กำลังปลดล็อกตู้กระจก...');
      }
      clearTimeout(state.unsealTimer);
      state.unsealTimer = setTimeout(function () {
        completeDoorOpen(state.deviceProfile);
      }, REOPEN_UNSEAL_MS);
      return;
    }

    // First entry: calm Retina frameless device hardware check (~620ms) then ultra-smooth glide open
    state.isScanning = true;
    state.overlayEl.classList.add('rjg-is-scanning');
    if (state.statusTitleEl) state.statusTitleEl.textContent = 'Anatomy 3D';
    if (state.statusSubEl) {
      state.statusSubEl.textContent = isEn
        ? 'Auto-detecting graphics hardware...'
        : 'กำลังตรวจสอบฮาร์ดแวร์กราฟิกอัตโนมัติ...';
    }

    var minScanDelay = new Promise(function (r) { setTimeout(r, immediate ? 120 : FIRST_SCAN_MIN_MS); });
    Promise.all([probeDeviceGraphicsProfile(), minScanDelay]).then(function (results) {
      if (state.destroyed || state.openSequenceToken !== token) return;
      state.hasScannedOnce = true;
      completeDoorOpen(results[0]);
    });
  }

  function closeVault() {
    if (state.destroyed || !state.overlayEl) return;
    state.openSequenceToken += 1;
    state.isScanning = false;
    clearTimeout(state.scrollDebounceTimer);
    clearTimeout(state.unsealTimer);
    clearTimeout(state.settleTimer);
    clearTimeout(state.mistTimer);

    if (state.mistLayerEl) {
      state.mistLayerEl.classList.remove('rjg-mist-active');
    }

    var wasOpen = state.isOpen;
    state.isOpen = false;
    var isEn = getActiveLang() === 'en';

    // Immediately pause 3D engine & Vitals canvas (0% GPU load)
    syncVitalsAndEnginePower(false);

    if (state.statusTitleEl) state.statusTitleEl.textContent = 'Anatomy 3D';
    if (state.statusSubEl) {
      state.statusSubEl.textContent = state.deviceProfile
        ? (isEn
          ? ('0% Idle GPU Standby • ' + state.deviceProfile.tierLabelEN)
          : ('โหมดพักประหยัดพลังงาน • ' + state.deviceProfile.tierLabelTH))
        : (isEn
          ? 'Pause here to open glass vault • 1 Donor = 8 Lives'
          : 'เลื่อนเข้ามาเพื่อเปิดตู้กระจกอัตโนมัติ • 1 ผู้บริจาค = 8 ชีวิต');
    }

    // Re-enable frosted backdrop before gliding doors shut
    state.overlayEl.classList.remove('rjg-is-settled', 'rjg-is-scanning');
    if (wasOpen) {
      markDoorsAnimating(DOOR_CLOSE_MS + 120);
      void state.overlayEl.offsetWidth;
    }
    state.overlayEl.classList.remove('rjg-is-open');
    state.overlayEl.classList.add('rjg-is-closed');
  }

  // ==========================================================================
  // 6. FAST-SCROLL VELOCITY TRACKER & HERO VIEWPORT POWER GUARD
  // ==========================================================================
  function scheduleDwellOpen() {
    clearTimeout(state.scrollDebounceTimer);
    if (state.destroyed || !state.isInView || state.isOpen || state.isScanning) return;

    // If learner is actively scrolling quickly, extend dwell delay so fast pass-through stays 0% GPU
    var isFastScroll = state.scrollSpeedPxMs >= FAST_SCROLL_PX_MS;
    var waitMs = isFastScroll ? (DWELL_OPEN_MS + FAST_SCROLL_HOLD_MS) : DWELL_OPEN_MS;

    state.scrollDebounceTimer = setTimeout(function () {
      state.scrollDebounceTimer = null;
      if (state.destroyed || !state.isInView || state.isOpen || state.isScanning) return;
      // Still scrolling rapidly right when timer fires? Defer once more until learner settles
      var sinceLastScroll = performance.now() - state.lastScrollTs;
      if (state.scrollSpeedPxMs >= FAST_SCROLL_PX_MS && sinceLastScroll < 220) {
        scheduleDwellOpen();
        return;
      }
      openVault(false);
    }, waitMs);
  }

  function setupScrollVelocityGuard() {
    state.lastScrollY = global.scrollY || global.pageYOffset || 0;
    state.lastScrollTs = performance.now();

    state.onWindowScroll = function () {
      var now = performance.now();
      var curY = global.scrollY || global.pageYOffset || 0;
      var dt = Math.max(8, now - state.lastScrollTs);
      var instantSpeed = Math.abs(curY - state.lastScrollY) / dt;

      // Smoothed scroll velocity (px/ms)
      state.scrollSpeedPxMs = state.scrollSpeedPxMs * 0.45 + instantSpeed * 0.55;
      state.lastScrollY = curY;
      state.lastScrollTs = now;

      // If learner keeps scrolling fast while viewport is merely passing through, reset dwell timer
      if (state.scrollSpeedPxMs >= FAST_SCROLL_PX_MS) {
        state.wasFastScrolling = true;
        if (state.isInView && !state.isOpen && !state.isScanning) {
          scheduleDwellOpen();
        }
      }

      clearTimeout(state.scrollDecayTimer);
      state.scrollDecayTimer = setTimeout(function () {
        var needsRecheck = state.wasFastScrolling || !state.scrollDebounceTimer;
        state.scrollSpeedPxMs = 0;
        state.wasFastScrolling = false;
        if (needsRecheck && state.isInView && !state.isOpen && !state.isScanning) {
          scheduleDwellOpen();
        }
      }, 200);
    };

    global.addEventListener('scroll', state.onWindowScroll, { passive: true });
  }

  function syncHeroPowerState() {
    global.__RJCLOUD_HERO_OFFSCREEN = Boolean(state.isHeroOffscreen);
    if (state.heroSectionEl) {
      state.heroSectionEl.classList.toggle('rjg-hero-offscreen', state.isHeroOffscreen);
    }
    if (state.heroController) {
      try {
        if (state.isHeroOffscreen && typeof state.heroController.pause === 'function') {
          state.heroController.pause();
        } else if (!state.isHeroOffscreen && typeof state.heroController.resume === 'function') {
          state.heroController.resume();
        }
      } catch (_) {}
    }
  }

  function setupHeroPowerGuard() {
    state.heroSectionEl = document.querySelector('.hero-peach-stage');
    state.heroHostEl = document.getElementById('heroPeachHost');
    if (!state.heroSectionEl || typeof IntersectionObserver === 'undefined') return;

    try {
      state.heroObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var ent = entries[i];
          var off = !ent.isIntersecting || ent.intersectionRatio < 0.02;
          if (off !== state.isHeroOffscreen) {
            state.isHeroOffscreen = off;
            syncHeroPowerState();
          }
        }
      }, { threshold: [0, 0.02, 0.1] });
      state.heroObserver.observe(state.heroSectionEl);
    } catch (_) {}
  }

  // ==========================================================================
  // 7. AUTO OPEN/CLOSE INTERSECTION OBSERVER (SCROLL UP & SCROLL DOWN)
  // ==========================================================================
  function setupAutoVaultObserver() {
    var target = state.viewportEl || state.sectionEl;
    if (!target) return;

    if (typeof IntersectionObserver === 'undefined') {
      // Graceful fallback for very old browsers without IntersectionObserver
      state.isInView = true;
      openVault(true);
      return;
    }

    try {
      state.vaultObserver = new IntersectionObserver(function (entries) {
        if (state.destroyed) return;
        var vpH = global.innerHeight || 720;
        var openMinPx = Math.min(220, Math.round(vpH * 0.42));
        var closeMaxPx = Math.min(100, Math.round(vpH * 0.20));

        for (var i = 0; i < entries.length; i++) {
          var ent = entries[i];
          var visH = ent.intersectionRect ? ent.intersectionRect.height : 0;
          var shouldOpen = ent.isIntersecting && (ent.intersectionRatio >= 0.28 || visH >= openMinPx);
          var shouldClose = !ent.isIntersecting || (ent.intersectionRatio < 0.12 && visH < closeMaxPx);

          if (shouldOpen) {
            state.isInView = true;
            if (!state.isOpen && !state.isScanning) {
              scheduleDwellOpen();
            }
          } else if (shouldClose) {
            state.isInView = false;
            clearTimeout(state.scrollDebounceTimer);
            state.scrollDebounceTimer = null;
            if (state.isOpen || state.isScanning) {
              state.scrollDebounceTimer = setTimeout(function () {
                state.scrollDebounceTimer = null;
                if (!state.isInView) closeVault();
              }, CLOSE_DEBOUNCE_MS);
            }
          }
        }
      }, {
        threshold: [0, 0.10, 0.16, 0.28, 0.45, 0.65]
      });

      state.vaultObserver.observe(target);
    } catch (_) {
      state.isInView = true;
      openVault(true);
    }
  }

  // ==========================================================================
  // 8. DOM MOUNTING & BOOTSTRAP
  // ==========================================================================
  function mountGlassVaultDom() {
    if (state.initialized || state.destroyed) return;

    state.sectionEl = document.getElementById('sec-organs');
    state.viewportEl = document.querySelector('#sec-organs .vita-3d-viewport') || document.querySelector('.vita-3d-viewport');
    if (!state.viewportEl) return;

    state.initialized = true;
    injectVaultStyles();

    state.vitalsCardEl = state.viewportEl.querySelector('.vitals-frameless-card');
    state.vitalsCanvasEl = document.getElementById('vitalsCanvas');
    state.domeDotEl = document.getElementById('domePulseDot');

    state.viewportEl.classList.add('rjg-vault-mounted', 'rjg-vault-closed');

    // Remove any previous instance cleanly
    var existing = document.getElementById(OVERLAY_ID);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.className = 'rjg-vault-overlay rjg-is-closed';
    overlay.setAttribute('aria-label', 'ประตูกระจกขุ่น Anatomy 3D เปิด-ปิดอัตโนมัติตามการเลื่อนหน้าจอ');

    overlay.innerHTML =
      '<div class="rjg-interior-preview">' + buildInteriorSilhouetteSvg() + '</div>' +
      '<div class="rjg-door rjg-door-left"><span class="rjg-door-handle" aria-hidden="true"></span></div>' +
      '<div class="rjg-door rjg-door-right"><span class="rjg-door-handle" aria-hidden="true"></span></div>' +
      '<div class="rjg-seam-glow" aria-hidden="true"></div>' +
      '<div class="rjg-retina-status">' +
        '<p class="rjg-retina-eyebrow">RAJAVITHI COE • 0% IDLE GPU</p>' +
        '<h3 class="rjg-retina-title">Anatomy 3D</h3>' +
        '<p class="rjg-retina-sub">เลื่อนหยุดที่ตู้กระจกเพื่อเปิดอัตโนมัติ • 1 ผู้บริจาค = 8 ชีวิต</p>' +
        '<span class="rjg-retina-scanline" aria-hidden="true"></span>' +
      '</div>' +
      '<div class="rjg-cryo-mist" aria-hidden="true">' +
        '<span class="rjg-mist-plume rjg-mist-1"></span>' +
        '<span class="rjg-mist-plume rjg-mist-2"></span>' +
        '<span class="rjg-mist-plume rjg-mist-3"></span>' +
        '<span class="rjg-mist-plume rjg-mist-4"></span>' +
        '<span class="rjg-mist-plume rjg-mist-5"></span>' +
      '</div>';

    state.viewportEl.appendChild(overlay);
    state.overlayEl = overlay;
    state.statusTitleEl = overlay.querySelector('.rjg-retina-title');
    state.statusSubEl = overlay.querySelector('.rjg-retina-sub');
    state.mistLayerEl = overlay.querySelector('.rjg-cryo-mist');

    // Enforce initial 0% GPU closed state
    syncVitalsAndEnginePower(false);

    // Activate scroll-velocity guard & viewport observers
    setupScrollVelocityGuard();
    setupHeroPowerGuard();
    setupAutoVaultObserver();

    // Pause automatically if user switches browser tabs
    document.addEventListener('visibilitychange', function () {
      if (state.destroyed) return;
      if (document.hidden && state.anatomyController && typeof state.anatomyController.pause === 'function') {
        try { state.anatomyController.pause(); } catch (_) {}
      } else if (!document.hidden && state.isOpen && state.anatomyController && typeof state.anatomyController.resume === 'function') {
        try { state.anatomyController.resume(); } catch (_) {}
      }
    });
  }

  function destroy() {
    state.destroyed = true;
    clearTimeout(state.scrollDebounceTimer);
    clearTimeout(state.scrollDecayTimer);
    clearTimeout(state.unsealTimer);
    clearTimeout(state.animTimer);
    clearTimeout(state.mistTimer);
    clearTimeout(state.settleTimer);
    if (state.onWindowScroll) {
      try { global.removeEventListener('scroll', state.onWindowScroll); } catch (_) {}
      state.onWindowScroll = null;
    }
    if (state.vaultObserver) { try { state.vaultObserver.disconnect(); } catch (_) {} state.vaultObserver = null; }
    if (state.heroObserver) { try { state.heroObserver.disconnect(); } catch (_) {} state.heroObserver = null; }
    if (state.overlayEl && state.overlayEl.parentNode) {
      state.overlayEl.parentNode.removeChild(state.overlayEl);
    }
    if (state.viewportEl) {
      state.viewportEl.classList.remove('rjg-vault-mounted', 'rjg-vault-closed', 'rjg-vault-open');
    }
    if (state.vitalsCanvasEl) state.vitalsCanvasEl.style.display = '';
    if (state.heroSectionEl) state.heroSectionEl.classList.remove('rjg-hero-offscreen');
    if (state.anatomyController && typeof state.anatomyController.resume === 'function') {
      try { state.anatomyController.resume(); } catch (_) {}
    }
  }

  // Install namespace wrappers immediately (even when loaded inside <head>)
  installNamespaceHooks();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountGlassVaultDom, { once: true });
  } else {
    mountGlassVaultDom();
  }

  // ==========================================================================
  // 9. PUBLIC GLOBAL API (`window.RJCLOUD_GLASS_VAULT`)
  // ==========================================================================
  global.RJCLOUD_GLASS_VAULT = {
    version: '1.2.0-mobile-retina-zero-gpu',
    open: function () { state.isInView = true; openVault(true); },
    close: closeVault,
    isOpen: function () { return Boolean(state.isOpen); },
    triggerCryoMist: triggerCryoMist,
    attachAnatomyController: attachAnatomyController,
    attachHeroController: attachHeroController,
    destroy: destroy
  };
})(typeof window !== 'undefined' ? window : globalThis);
