/**
 * organ cloud 2.0 — Anatomy 3D Auto Glass Vault, Cryo Mist & Power Guard (v1.0.0)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 *
 * Drop-in, zero-dependency, self-contained module designed to pair with:
 *   - website/index.html
 *   - anatomy-3d-engine.js (v6.1+ with pause() / resume())
 *   - hero-peach-engine.js
 *
 * Key Capabilities:
 *  1. Semi-Translucent Frosted Glass Sliding Doors (Left & Right) — No Manual Buttons:
 *     - Sees through softly to an ultra-lightweight Static SVG anatomical silhouette (0% GPU)
 *     - Automatically glides open & closed via IntersectionObserver when scrolling up or down
 *     - Ultra-smooth 120fps compositor-only motion: 1.05s cubic-bezier(0.16, 1, 0.3, 1)
 *  2. Freezer Cryogenic Mist (5-Layer Vapor) + Frameless Retina Typography:
 *     - Releases 5 layers of cool bluish-white vapor sinking downward like opening a freezer
 *     - Auto-clears after 2.85s (0% residual GPU cost)
 *     - Zero boxed alerts — purely transparent, crisp Retina Display status text (Light & Dark)
 *  3. True 0% Idle Power Guard (Eliminates Lag When Doors Are Closed):
 *     - Automatically wraps RJCLOUD_ANATOMY_3D.mount to start paused while doors are closed
 *     - Calls anatomyController.pause() / resume() on scroll exit/entry
 *     - Suspends Vitals Monitor Canvas & dome pulse animations when doors are closed
 *     - Strips backdrop-filter from off-screen doors once fully open (settled)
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
  var MIST_DURATION_MS = 2850;
  var DOOR_TRANSITION_MS = 1080;

  var state = {
    initialized: false,
    destroyed: false,
    isOpen: false,
    isScanning: false,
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
    scrollDebounceTimer: null,
    mistTimer: null,
    settleTimer: null,
    openSequenceToken: 0
  };

  // Expose live open flag for any external script checks
  global.__RJCLOUD_VAULT_OPEN = false;

  // ==========================================================================
  // 1. SELF-CONTAINED CSS (FROSTED GLASS DOORS, 5-LAYER CRYO MIST & RETINA TEXT)
  // ==========================================================================
  function injectVaultStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      /* Safe layout/paint containment on 3D viewport (never contain:strict so height never collapses) */
      '.vita-3d-viewport.rjg-vault-mounted{position:relative;overflow:hidden;contain:layout style;}',

      /* Pause internal HUD animations & hide Vitals Canvas when doors are closed (0% idle GPU) */
      '.vita-3d-viewport.rjg-vault-closed .vitals-frameless-card{opacity:0 !important;visibility:hidden !important;pointer-events:none !important;transition:opacity 0.28s ease,visibility 0s linear 0.28s;}',
      '.vita-3d-viewport.rjg-vault-open .vitals-frameless-card{opacity:1;visibility:visible;transition:opacity 0.45s ease 0.28s,visibility 0s linear 0s;}',
      '.vita-3d-viewport.rjg-vault-closed .dome-dot{animation-play-state:paused !important;}',
      '.vita-3d-viewport.rjg-vault-closed .dome-top-hud{opacity:0.42;transition:opacity 0.35s ease;}',
      '.vita-3d-viewport.rjg-vault-open .dome-top-hud{opacity:1;transition:opacity 0.45s ease 0.25s;}',

      /* Hero Viewport Power Guard when scrolled past top */
      '.hero-peach-stage.rjg-hero-offscreen #heroPeachHost{display:none !important;}',
      '.hero-peach-stage.rjg-hero-offscreen *{animation-play-state:paused !important;}',

      /* Main Glass Vault Overlay Container */
      '.rjg-vault-overlay{position:absolute;inset:0;z-index:24;overflow:hidden;border-radius:inherit;pointer-events:none;isolation:isolate;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Prompt","Anuphan","Inter",sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;}',
      '.rjg-vault-overlay.rjg-is-closed{pointer-events:auto;}',

      /* Static SVG Anatomical Interior Preview (0% GPU — softly visible behind frosted glass) */
      '.rjg-interior-preview{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:1;transition:opacity 0.55s cubic-bezier(0.16,1,0.3,1);}',
      '.rjg-vault-overlay.rjg-is-open .rjg-interior-preview{opacity:0;}',
      '.rjg-interior-svg{width:min(82%,360px);height:min(88%,490px);display:block;opacity:0.86;filter:drop-shadow(0 8px 24px rgba(23,102,95,0.14));}',
      'html[data-theme="dark"] .rjg-interior-svg{opacity:0.90;filter:drop-shadow(0 8px 28px rgba(94,234,212,0.18));}',

      /* Left & Right Semi-Translucent Frosted Glass Sliding Doors */
      '.rjg-door{position:absolute;top:0;bottom:0;width:50.25%;z-index:3;will-change:transform;backface-visibility:hidden;transform:translate3d(0,0,0);transition:transform 1.05s cubic-bezier(0.16,1,0.3,1),opacity 0.45s ease;backdrop-filter:blur(5.5px) saturate(135%);-webkit-backdrop-filter:blur(5.5px) saturate(135%);}',
      '@media (max-width:767px),(pointer:coarse){.rjg-door{backdrop-filter:blur(4px) saturate(125%);-webkit-backdrop-filter:blur(4px) saturate(125%);}}',

      /* Light Mode Frosted Glass Finish (Semi-Translucent so Interior SVG is clearly visible) */
      '.rjg-door-left{left:0;background:linear-gradient(128deg,rgba(255,255,255,0.56) 0%,rgba(232,241,248,0.44) 52%,rgba(218,233,242,0.52) 100%);border-right:1px solid rgba(255,255,255,0.82);box-shadow:inset -10px 0 26px rgba(255,255,255,0.38),4px 0 18px rgba(15,23,42,0.06);}',
      '.rjg-door-right{right:0;background:linear-gradient(232deg,rgba(255,255,255,0.56) 0%,rgba(232,241,248,0.44) 52%,rgba(218,233,242,0.52) 100%);border-left:1px solid rgba(255,255,255,0.82);box-shadow:inset 10px 0 26px rgba(255,255,255,0.38),-4px 0 18px rgba(15,23,42,0.06);}',

      /* Dark Mode Cryo-Tinted Frosted Glass Finish */
      'html[data-theme="dark"] .rjg-door-left{background:linear-gradient(128deg,rgba(32,46,64,0.58) 0%,rgba(22,33,48,0.46) 54%,rgba(16,26,40,0.56) 100%);border-right:1px solid rgba(148,218,236,0.28);box-shadow:inset -10px 0 28px rgba(94,234,212,0.08),6px 0 20px rgba(0,0,0,0.28);}',
      'html[data-theme="dark"] .rjg-door-right{background:linear-gradient(232deg,rgba(32,46,64,0.58) 0%,rgba(22,33,48,0.46) 54%,rgba(16,26,40,0.56) 100%);border-left:1px solid rgba(148,218,236,0.28);box-shadow:inset 10px 0 28px rgba(94,234,212,0.08),-6px 0 20px rgba(0,0,0,0.28);}',

      /* Subtle Diagonal Specular Sheen & Slim Architectural Handles */
      '.rjg-door::before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(135deg,rgba(255,255,255,0.32) 0%,rgba(255,255,255,0.04) 36%,transparent 52%,rgba(255,255,255,0.16) 100%);}',
      'html[data-theme="dark"] .rjg-door::before{background:linear-gradient(135deg,rgba(186,230,253,0.14) 0%,rgba(255,255,255,0.02) 38%,transparent 55%,rgba(94,234,212,0.09) 100%);}',
      '.rjg-door-handle{position:absolute;top:50%;transform:translateY(-50%);width:3.5px;height:68px;border-radius:9999px;background:linear-gradient(180deg,rgba(23,102,95,0.15) 0%,rgba(23,102,95,0.68) 50%,rgba(23,102,95,0.15) 100%);box-shadow:0 0 10px rgba(255,255,255,0.75);pointer-events:none;}',
      'html[data-theme="dark"] .rjg-door-handle{background:linear-gradient(180deg,rgba(94,234,212,0.16) 0%,rgba(94,234,212,0.82) 50%,rgba(94,234,212,0.16) 100%);box-shadow:0 0 12px rgba(94,234,212,0.42);}',
      '.rjg-door-left .rjg-door-handle{right:11px;}',
      '.rjg-door-right .rjg-door-handle{left:11px;}',

      /* Ultra-Smooth Slide-Open State (100% Compositor Transform) */
      '.rjg-vault-overlay.rjg-is-open .rjg-door-left{transform:translate3d(-102%,0,0);}',
      '.rjg-vault-overlay.rjg-is-open .rjg-door-right{transform:translate3d(102%,0,0);}',

      /* Strip backdrop-filter once doors are off-screen to guarantee 0% compositor cost during 3D interaction */
      '.rjg-vault-overlay.rjg-is-settled .rjg-door{backdrop-filter:none !important;-webkit-backdrop-filter:none !important;visibility:hidden;}',

      /* Center Seam Frost Seal Line */
      '.rjg-seam-glow{position:absolute;top:8%;bottom:8%;left:50%;width:2px;margin-left:-1px;z-index:4;pointer-events:none;background:linear-gradient(180deg,transparent 0%,rgba(255,255,255,0.85) 22%,rgba(125,211,252,0.78) 50%,rgba(255,255,255,0.85) 78%,transparent 100%);opacity:0.85;transition:opacity 0.35s ease;}',
      '.rjg-vault-overlay.rjg-is-open .rjg-seam-glow{opacity:0;}',

      /* Frameless Transparent Retina Display Status Typography (NO BOX, NO BORDER, NO CARD) */
      '.rjg-retina-status{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 28px;pointer-events:none;opacity:1;transform:translate3d(0,0,0) scale(1);transition:opacity 0.48s cubic-bezier(0.16,1,0.3,1),transform 0.52s cubic-bezier(0.16,1,0.3,1);}',
      '.rjg-vault-overlay.rjg-is-open .rjg-retina-status{opacity:0;transform:translate3d(0,-10px,0) scale(0.97);}',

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

      /* ======================================================================
       * 5-LAYER FREEZER CRYOGENIC MIST (POURS OUT & SINKS DOWNWARD LIKE A FREEZER)
       * Active only for 2.85s upon door opening -> auto-disabled (0% GPU idle)
       * ====================================================================== */
      '.rjg-cryo-mist{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden;display:none;}',
      '.rjg-cryo-mist.rjg-mist-active{display:block;}',

      '.rjg-mist-plume{position:absolute;border-radius:50%;pointer-events:none;will-change:transform,opacity;opacity:0;}',

      /* Layer 1: Center Cold Seam Burst sinking downward */
      '.rjg-mist-1{left:30%;top:18%;width:40%;height:56%;background:radial-gradient(ellipse 62% 58% at 50% 42%,rgba(235,248,255,0.88) 0%,rgba(186,230,253,0.48) 44%,rgba(147,215,248,0) 76%);filter:blur(16px);}',
      /* Layer 2: Left Door Edge Spill sinking left-down */
      '.rjg-mist-2{left:14%;top:28%;width:44%;height:52%;background:radial-gradient(ellipse 66% 52% at 50% 46%,rgba(240,250,255,0.78) 0%,rgba(165,224,252,0.40) 48%,rgba(147,215,248,0) 78%);filter:blur(20px);}',
      /* Layer 3: Right Door Edge Spill sinking right-down */
      '.rjg-mist-3{right:14%;top:26%;width:44%;height:52%;background:radial-gradient(ellipse 66% 52% at 50% 46%,rgba(240,250,255,0.78) 0%,rgba(165,224,252,0.40) 48%,rgba(147,215,248,0) 78%);filter:blur(20px);}',
      /* Layer 4: Dense Heavy Freezer Vapor Cascade flowing to floor */
      '.rjg-mist-4{left:10%;bottom:-12%;width:80%;height:48%;background:radial-gradient(ellipse 72% 54% at 50% 62%,rgba(236,249,255,0.86) 0%,rgba(176,228,254,0.48) 46%,rgba(125,211,252,0) 78%);filter:blur(22px);}',
      /* Layer 5: Wide Floor-Spreading Chilled Fog Veil */
      '.rjg-mist-5{left:-8%;bottom:-16%;width:116%;height:38%;background:radial-gradient(ellipse 84% 58% at 50% 72%,rgba(224,244,255,0.72) 0%,rgba(154,220,252,0.34) 50%,rgba(125,211,252,0) 80%);filter:blur(24px);}',

      'html[data-theme="dark"] .rjg-mist-1{background:radial-gradient(ellipse 62% 58% at 50% 42%,rgba(216,244,255,0.68) 0%,rgba(125,211,252,0.36) 46%,rgba(56,189,248,0) 76%);}',
      'html[data-theme="dark"] .rjg-mist-2,html[data-theme="dark"] .rjg-mist-3{background:radial-gradient(ellipse 66% 52% at 50% 46%,rgba(205,240,255,0.60) 0%,rgba(110,204,250,0.30) 48%,rgba(56,189,248,0) 78%);}',
      'html[data-theme="dark"] .rjg-mist-4,html[data-theme="dark"] .rjg-mist-5{background:radial-gradient(ellipse 76% 56% at 50% 66%,rgba(196,238,255,0.66) 0%,rgba(94,218,244,0.32) 48%,rgba(56,189,248,0) 80%);}',

      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-1{animation:rjgMistCenterSink 2.55s cubic-bezier(0.22,0.82,0.32,1) forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-2{animation:rjgMistLeftSink 2.68s cubic-bezier(0.22,0.82,0.32,1) 0.08s forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-3{animation:rjgMistRightSink 2.68s cubic-bezier(0.22,0.82,0.32,1) 0.10s forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-4{animation:rjgMistFloorPool 2.78s cubic-bezier(0.18,0.82,0.30,1) 0.14s forwards;}',
      '.rjg-cryo-mist.rjg-mist-active .rjg-mist-5{animation:rjgMistFloorSpread 2.82s cubic-bezier(0.18,0.82,0.30,1) 0.22s forwards;}',

      '@keyframes rjgMistCenterSink{0%{opacity:0;transform:translate3d(0,-14%,0) scale(0.58,0.72);}18%{opacity:0.96;}58%{opacity:0.62;transform:translate3d(0,32%,0) scale(1.24,1.12);}100%{opacity:0;transform:translate3d(0,72%,0) scale(1.62,1.25);}}',
      '@keyframes rjgMistLeftSink{0%{opacity:0;transform:translate3d(18%,-10%,0) scale(0.62,0.76);}22%{opacity:0.86;}62%{opacity:0.52;transform:translate3d(-24%,36%,0) scale(1.28,1.10);}100%{opacity:0;transform:translate3d(-44%,74%,0) scale(1.58,1.22);}}',
      '@keyframes rjgMistRightSink{0%{opacity:0;transform:translate3d(-18%,-10%,0) scale(0.62,0.76);}22%{opacity:0.86;}62%{opacity:0.52;transform:translate3d(24%,36%,0) scale(1.28,1.10);}100%{opacity:0;transform:translate3d(44%,74%,0) scale(1.58,1.22);}}',
      '@keyframes rjgMistFloorPool{0%{opacity:0;transform:translate3d(0,-34%,0) scale(0.74,0.80);}26%{opacity:0.88;}68%{opacity:0.50;transform:translate3d(0,8%,0) scale(1.16,1.06);}100%{opacity:0;transform:translate3d(0,28%,0) scale(1.42,1.12);}}',
      '@keyframes rjgMistFloorSpread{0%{opacity:0;transform:translate3d(0,-20%,0) scale(0.76,0.78);}32%{opacity:0.76;}72%{opacity:0.42;transform:translate3d(0,6%,0) scale(1.18,1.04);}100%{opacity:0;transform:translate3d(0,22%,0) scale(1.44,1.08);}}',

      /* Respect Reduced Motion */
      '@media (prefers-reduced-motion:reduce){.rjg-door{transition-duration:0.25s !important;}.rjg-cryo-mist{display:none !important;}.rjg-retina-scanline{animation:none !important;}}'
    ].join('');

    (document.head || document.documentElement).appendChild(style);
  }

  // ==========================================================================
  // 2. STATIC SVG ANATOMICAL INTERIOR SILHOUETTE (0% GPU — VISIBLE BEHIND FROST)
  // ==========================================================================
  function buildInteriorSilhouetteSvg() {
    return (
      '<svg class="rjg-interior-svg" viewBox="0 0 320 440" fill="none" aria-hidden="true">' +
        '<defs>' +
          '<radialGradient id="rjgDomeAura" cx="50%" cy="42%" r="52%">' +
            '<stop offset="0%" stop-color="#5eead4" stop-opacity="0.28"/>' +
            '<stop offset="52%" stop-color="#38bdf8" stop-opacity="0.10"/>' +
            '<stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<radialGradient id="rjgHeartGlow" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#f43f5e" stop-opacity="0.88"/>' +
            '<stop offset="55%" stop-color="#e11d48" stop-opacity="0.42"/>' +
            '<stop offset="100%" stop-color="#e11d48" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<linearGradient id="rjgBodyStroke" x1="0%" y1="0%" x2="0%" y2="100%">' +
            '<stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.65"/>' +
            '<stop offset="50%" stop-color="#14b8a6" stop-opacity="0.72"/>' +
            '<stop offset="100%" stop-color="#0f766e" stop-opacity="0.24"/>' +
          '</linearGradient>' +
        '</defs>' +
        /* Soft museum dome radial ambient glow */
        '<ellipse cx="160" cy="196" rx="134" ry="164" fill="url(#rjgDomeAura)"/>' +
        /* Museum calibrated pedestal floor ellipses */
        '<ellipse cx="160" cy="392" rx="112" ry="18" stroke="#14b8a6" stroke-opacity="0.46" stroke-width="1.8"/>' +
        '<ellipse cx="160" cy="392" rx="76" ry="11" stroke="#38bdf8" stroke-opacity="0.34" stroke-width="1.2" stroke-dasharray="4 5"/>' +
        /* Holographic human silhouette (head, neck, shoulders, torso) */
        '<ellipse cx="160" cy="64" rx="26" ry="33" stroke="url(#rjgBodyStroke)" stroke-width="1.6"/>' +
        '<path d="M146 95 L146 112 C122 117 98 130 92 154 L84 238 C83 256 96 266 106 254 L112 184 L116 322 C116 352 130 374 142 384 M174 95 L174 112 C198 117 222 130 228 154 L236 238 C237 256 224 266 214 254 L208 184 L204 322 C204 352 190 374 178 384" stroke="url(#rjgBodyStroke)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>' +
        /* Corneas / Eyes */
        '<circle cx="150" cy="62" r="4" fill="#38bdf8" fill-opacity="0.82"/>' +
        '<circle cx="170" cy="62" r="4" fill="#38bdf8" fill-opacity="0.82"/>' +
        /* Trachea & Lungs (Bilateral) */
        '<path d="M160 112 L160 144 M160 144 L142 156 M160 144 L178 156" stroke="#38bdf8" stroke-opacity="0.65" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M150 144 C126 146 116 172 118 202 C120 220 134 224 148 216 Z" fill="#f472b6" fill-opacity="0.30" stroke="#ec4899" stroke-opacity="0.58" stroke-width="1.3"/>' +
        '<path d="M170 144 C194 146 204 172 202 202 C200 220 186 224 172 216 Z" fill="#f472b6" fill-opacity="0.30" stroke="#ec4899" stroke-opacity="0.58" stroke-width="1.3"/>' +
        /* Heart & Aortic Arch */
        '<circle cx="166" cy="186" r="24" fill="url(#rjgHeartGlow)"/>' +
        '<path d="M166 171 C156 171 151 182 157 192 C161 199 167 204 171 206 C176 202 182 194 182 184 C182 175 174 171 166 171 Z" fill="#e11d48" fill-opacity="0.72" stroke="#fda4af" stroke-width="1.2"/>' +
        /* Liver */
        '<path d="M124 226 C142 220 174 222 182 232 C170 246 142 252 124 246 Z" fill="#d97706" fill-opacity="0.38" stroke="#f59e0b" stroke-opacity="0.65" stroke-width="1.2"/>' +
        /* Pancreas */
        '<rect x="148" y="250" width="44" height="11" rx="5.5" fill="#fbbf24" fill-opacity="0.44" stroke="#f59e0b" stroke-opacity="0.64" stroke-width="1.1"/>' +
        /* Bilateral Kidneys */
        '<ellipse cx="134" cy="272" rx="10" ry="16" fill="#8b5cf6" fill-opacity="0.46" stroke="#a78bfa" stroke-width="1.2"/>' +
        '<ellipse cx="186" cy="268" rx="10" ry="16" fill="#8b5cf6" fill-opacity="0.46" stroke="#a78bfa" stroke-width="1.2"/>' +
        /* Small Intestine Coils */
        '<path d="M134 294 C150 288 172 288 186 296 C194 302 184 312 162 312 C138 312 130 322 142 328 C158 334 178 332 184 326" stroke="#fb923c" stroke-opacity="0.62" stroke-width="6.5" stroke-linecap="round" fill="none"/>' +
        /* Subtle MRI Horizon Calibration Ring */
        '<ellipse cx="160" cy="214" rx="88" ry="12" stroke="#14b8a6" stroke-opacity="0.36" stroke-width="1.2" stroke-dasharray="6 6"/>' +
      '</svg>'
    );
  }

  // ==========================================================================
  // 3. HARDWARE GRAPHICS PROBE (NON-BLOCKING, CACHED AFTER FIRST SCAN)
  // ==========================================================================
  function probeDeviceGraphicsProfile() {
    if (state.deviceProfile) {
      return Promise.resolve(state.deviceProfile);
    }

    return new Promise(function (resolve) {
      var settled = false;
      var finish = function (profile) {
        if (settled) return;
        settled = true;
        state.deviceProfile = profile;
        resolve(profile);
      };

      var cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 4;
      var isCoarse = Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
      var smallScreen = (global.innerWidth || 1280) < 768;

      function fallbackWebGLCheck() {
        try {
          var tmp = document.createElement('canvas');
          var gl2 = tmp.getContext('webgl2');
          if (gl2) {
            try {
              var loseExt = gl2.getExtension('WEBGL_lose_context');
              if (loseExt) loseExt.loseContext();
            } catch (_) {}
            finish({
              backend: 'webgl2',
              tierLabelTH: '✨ Smooth 640 • WebGL2',
              tierLabelEN: '✨ Smooth 640 • WebGL2'
            });
            return;
          }
        } catch (_) {}
        finish({
          backend: 'canvas2d',
          tierLabelTH: '🛡️ Retina 2D Safe',
          tierLabelEN: '🛡️ Retina 2D Safe'
        });
      }

      if (typeof navigator !== 'undefined' && navigator.gpu && typeof navigator.gpu.requestAdapter === 'function') {
        var guardTimer = setTimeout(fallbackWebGLCheck, 450);
        try {
          navigator.gpu.requestAdapter({ powerPreference: 'high-performance' })
            .then(function (adapter) {
              clearTimeout(guardTimer);
              if (adapter) {
                var isUltra = !(isCoarse && smallScreen && cores <= 6);
                finish({
                  backend: 'webgpu',
                  tierLabelTH: isUltra ? '⚡ Ultra 65.5K + Curl • WebGPU' : '✨ Smooth 4K • WebGPU',
                  tierLabelEN: isUltra ? '⚡ Ultra 65.5K + Curl • WebGPU' : '✨ Smooth 4K • WebGPU'
                });
              } else {
                fallbackWebGLCheck();
              }
            })
            .catch(function () {
              clearTimeout(guardTimer);
              fallbackWebGLCheck();
            });
        } catch (_) {
          clearTimeout(guardTimer);
          fallbackWebGLCheck();
        }
      } else {
        fallbackWebGLCheck();
      }
    });
  }

  // ==========================================================================
  // 4. NON-INVASIVE ENGINE MOUNT WRAPPERS (CAPTURES CONTROLLERS AUTOMATICALLY)
  // ==========================================================================
  function wrapAnatomyNamespace(ns) {
    if (!ns || typeof ns.mount !== 'function' || ns.__rjgVaultWrapped) return;
    var origMount = ns.mount;
    ns.mount = function (opts) {
      var merged = Object.assign({}, opts || {});
      // Start paused automatically while the glass vault doors are closed -> 0% GPU on page load
      if (merged.startPaused === undefined) {
        merged.startPaused = !state.isOpen;
      }
      var ctrl = origMount.call(ns, merged);
      if (ctrl) {
        attachAnatomyController(ctrl);
      }
      return ctrl;
    };
    ns.__rjgVaultWrapped = true;
  }

  function wrapHeroNamespace(ns) {
    if (!ns || typeof ns.mount !== 'function' || ns.__rjgVaultWrapped) return;
    var origMount = ns.mount;
    ns.mount = function (opts) {
      var ctrl = origMount.call(ns, opts);
      if (ctrl) {
        attachHeroController(ctrl);
      }
      return ctrl;
    };
    ns.__rjgVaultWrapped = true;
  }

  function installNamespaceHooks() {
    // 1. Wrap immediately if engines are already loaded
    if (global.RJCLOUD_ANATOMY_3D) wrapAnatomyNamespace(global.RJCLOUD_ANATOMY_3D);
    if (global.RJCLOUD_HERO_PEACH) wrapHeroNamespace(global.RJCLOUD_HERO_PEACH);

    // 2. Also intercept future assignments when async=false scripts load after this file
    try {
      if (!global.RJCLOUD_ANATOMY_3D) {
        var _anatomyNs = undefined;
        Object.defineProperty(global, 'RJCLOUD_ANATOMY_3D', {
          configurable: true,
          enumerable: true,
          get: function () { return _anatomyNs; },
          set: function (val) {
            _anatomyNs = val;
            wrapAnatomyNamespace(val);
          }
        });
      }
    } catch (_) {}

    try {
      if (!global.RJCLOUD_HERO_PEACH) {
        var _heroNs = undefined;
        Object.defineProperty(global, 'RJCLOUD_HERO_PEACH', {
          configurable: true,
          enumerable: true,
          get: function () { return _heroNs; },
          set: function (val) {
            _heroNs = val;
            wrapHeroNamespace(val);
          }
        });
      }
    } catch (_) {}

    // 3. Re-check on custom ready events fired by website/index.html
    global.addEventListener('coerj:anatomy-ready', function () {
      if (global.RJCLOUD_ANATOMY_3D) wrapAnatomyNamespace(global.RJCLOUD_ANATOMY_3D);
    });
    global.addEventListener('coerj:peach-ready', function () {
      if (global.RJCLOUD_HERO_PEACH) wrapHeroNamespace(global.RJCLOUD_HERO_PEACH);
    });
  }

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

  // ==========================================================================
  // 5. CRYO MIST EFFECT & OPEN / CLOSE VAULT ORCHESTRATION
  // ==========================================================================
  function triggerCryoMist() {
    if (!state.mistLayerEl) return;
    clearTimeout(state.mistTimer);
    state.mistLayerEl.classList.remove('rjg-mist-active');
    // Force reflow so keyframe animation restarts cleanly on every scroll-entry
    void state.mistLayerEl.offsetWidth;
    state.mistLayerEl.classList.add('rjg-mist-active');

    state.mistTimer = setTimeout(function () {
      if (state.mistLayerEl) {
        state.mistLayerEl.classList.remove('rjg-mist-active');
      }
    }, MIST_DURATION_MS);
  }

  function syncVitalsAndEnginePower(isOpen) {
    global.__RJCLOUD_VAULT_OPEN = Boolean(isOpen);

    if (state.viewportEl) {
      state.viewportEl.classList.toggle('rjg-vault-open', Boolean(isOpen));
      state.viewportEl.classList.toggle('rjg-vault-closed', !isOpen);
    }

    // Suspend Vitals Canvas rasterization completely when closed
    if (state.vitalsCanvasEl) {
      state.vitalsCanvasEl.style.display = isOpen ? '' : 'none';
    }

    // Pause / Resume Anatomy 3D GPU Loop (0% CPU/GPU when closed)
    if (state.anatomyController) {
      try {
        if (isOpen) {
          if (typeof state.anatomyController.resume === 'function') state.anatomyController.resume();
        } else {
          if (typeof state.anatomyController.pause === 'function') state.anatomyController.pause();
        }
      } catch (_) {}
    }

    // Notify host page listeners if needed
    try {
      global.dispatchEvent(new CustomEvent('rjcloud:vault-change', {
        detail: { isOpen: Boolean(isOpen), profile: state.deviceProfile }
      }));
    } catch (_) {}
  }

  function openVault() {
    if (state.destroyed || !state.overlayEl || state.isOpen) return;
    var token = ++state.openSequenceToken;

    function completeDoorOpen(profile) {
      if (state.destroyed || state.openSequenceToken !== token) return;
      state.isScanning = false;
      state.isOpen = true;
      clearTimeout(state.settleTimer);

      if (state.statusSubEl && profile) {
        state.statusSubEl.textContent = profile.tierLabelTH + ' • พร้อมแสดงผล';
      }

      state.overlayEl.classList.remove('rjg-is-scanning', 'rjg-is-closed', 'rjg-is-settled');
      state.overlayEl.classList.add('rjg-is-open');

      // Wake up Anatomy 3D & Vitals monitor + pour out 5-layer freezer cryo mist
      syncVitalsAndEnginePower(true);
      triggerCryoMist();

      // Strip backdrop-filter after the 1.05s glide settles so GPU stays silky smooth
      state.settleTimer = setTimeout(function () {
        if (state.isOpen && state.overlayEl) {
          state.overlayEl.classList.add('rjg-is-settled');
        }
      }, DOOR_TRANSITION_MS);
    }

    if (state.hasScannedOnce && state.deviceProfile) {
      // Subsequent scroll-entries open immediately with cryo mist
      completeDoorOpen(state.deviceProfile);
      return;
    }

    // First entry: brief Retina frameless device hardware check (~340ms) then glide open
    state.isScanning = true;
    state.overlayEl.classList.add('rjg-is-scanning');
    if (state.statusTitleEl) state.statusTitleEl.textContent = 'Anatomy 3D';
    if (state.statusSubEl) state.statusSubEl.textContent = 'กำลังตรวจสอบฮาร์ดแวร์กราฟิกอัตโนมัติ...';

    var minScanDelay = new Promise(function (r) { setTimeout(r, 340); });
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
    clearTimeout(state.settleTimer);
    clearTimeout(state.mistTimer);

    if (state.mistLayerEl) {
      state.mistLayerEl.classList.remove('rjg-mist-active');
    }

    var wasOpen = state.isOpen;
    state.isOpen = false;

    // Immediately pause 3D engine & Vitals canvas (0% GPU load)
    syncVitalsAndEnginePower(false);

    if (state.statusTitleEl) state.statusTitleEl.textContent = 'Anatomy 3D';
    if (state.statusSubEl) {
      state.statusSubEl.textContent = state.deviceProfile
        ? ('โหมดพักประหยัดพลังงาน • ' + state.deviceProfile.tierLabelTH)
        : 'เลื่อนเข้ามาเพื่อเปิดตู้กระจกอัตโนมัติ • 1 ผู้บริจาค = 8 ชีวิต';
    }

    // Re-enable frosted backdrop before gliding doors shut
    state.overlayEl.classList.remove('rjg-is-settled', 'rjg-is-scanning');
    if (wasOpen) {
      void state.overlayEl.offsetWidth;
    }
    state.overlayEl.classList.remove('rjg-is-open');
    state.overlayEl.classList.add('rjg-is-closed');
  }

  // ==========================================================================
  // 6. HERO VIEWPORT POWER GUARD (PAUSES HERO CANVAS WHEN SCROLLED PAST)
  // ==========================================================================
  function syncHeroPowerState() {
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
      openVault();
      return;
    }

    try {
      state.vaultObserver = new IntersectionObserver(function (entries) {
        if (state.destroyed) return;
        for (var i = 0; i < entries.length; i++) {
          var ent = entries[i];
          var visH = ent.intersectionRect ? ent.intersectionRect.height : 0;
          var shouldOpen = ent.isIntersecting && (ent.intersectionRatio >= 0.24 || visH >= 220);
          var shouldClose = !ent.isIntersecting || (ent.intersectionRatio < 0.10 && visH < 95);

          clearTimeout(state.scrollDebounceTimer);
          if (shouldOpen && !state.isOpen && !state.isScanning) {
            state.scrollDebounceTimer = setTimeout(function () {
              openVault();
            }, 90);
          } else if (shouldClose && (state.isOpen || state.isScanning)) {
            state.scrollDebounceTimer = setTimeout(function () {
              closeVault();
            }, 170);
          }
        }
      }, {
        threshold: [0, 0.08, 0.14, 0.24, 0.36, 0.55]
      });

      state.vaultObserver.observe(target);
    } catch (_) {
      openVault();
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
        '<p class="rjg-retina-sub">เลื่อนเข้ามาเพื่อเปิดประตูกระจกอัตโนมัติ • 1 ผู้บริจาค = 8 ชีวิต</p>' +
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

    // Activate observers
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
    clearTimeout(state.mistTimer);
    clearTimeout(state.settleTimer);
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
    version: '1.0.0-auto-cryo-vault',
    open: openVault,
    close: closeVault,
    isOpen: function () { return Boolean(state.isOpen); },
    triggerCryoMist: triggerCryoMist,
    attachAnatomyController: attachAnatomyController,
    attachHeroController: attachHeroController,
    destroy: destroy
  };
})(typeof window !== 'undefined' ? window : globalThis);
