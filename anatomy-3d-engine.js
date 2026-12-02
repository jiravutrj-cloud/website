/**
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy Engine (v5.3 Phase 3 — Module 3/3: Core Runtime)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 * Dual-Backend GPU Renderer: Native WebGPU (Compute + WBOIT + WGSL) + Automatic WebGL2 Fallback
 *
 * Requires Module 1 & Module 2 loaded beforehand (async = false):
 *   1. ./anatomy-3d-geometry.js  -> window.__RJA3D_GEO
 *   2. ./anatomy-3d-shaders.js   -> window.__RJA3D_SHADERS
 *   3. ./anatomy-3d-engine.js    -> window.RJCLOUD_ANATOMY_3D
 *
 * Phase 3 Capabilities Integrated:
 *  - Native WebGPU Compute Shader simulating 4,096 Pulsatile Bio-Photons 100% on GPU (0 CPU uploads)
 *  - Weighted Blended Order-Independent Transparency (WBOIT) resolving multi-layer glass/organ sorting
 *  - Real-Time 3D-to-2D Projected Clinical Callouts (SVG Leader Lines + Frosted Glass Badges, TH / EN)
 *  - Complete Phase 1 & 2 Clinical Suite: Wet Tissue PBR + Micro-Normal + SSS, Wheel & Pinch Zoom,
 *    3D Ray-Sphere Picking, Spring Exploded View, Axial/Coronal MRI Slicer, Cold Chain 4°C -> 37°C,
 *    Split-Liver Couinaud Plane & Heterotopic Right Iliac Fossa Transplant Kidney Graft
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v5-phase3';

  function getGeo() { return global.__RJA3D_GEO || null; }
  function getShaders() { return global.__RJA3D_SHADERS || null; }

  // ==========================================================================
  // 1. SELF-CONTAINED FROSTED GLASS, CLINICAL DOCK & 3D CALLOUT STYLES
  // ==========================================================================
  function injectEngineStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '.rja3d-wrap{position:relative;width:100%;height:100%;min-height:360px;background:transparent;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Prompt","Anuphan",sans-serif;}',
      '.rja3d-canvas-host{position:absolute;inset:0;z-index:2;width:100%;height:100%;cursor:grab;background:transparent;touch-action:pan-y;}',
      '.rja3d-canvas-host.rja3d-dragging{cursor:grabbing;}',
      '.rja3d-canvas-host canvas{display:block;width:100%;height:100%;background:transparent !important;}',
      '.rja3d-hud-bottom{position:absolute;left:0;right:0;bottom:6px;z-index:8;display:flex;align-items:center;justify-content:center;pointer-events:none;}',
      '.rja3d-orbit-hint{display:inline-flex;align-items:center;gap:5px;color:#247870;opacity:0.82;font-size:10.5px;font-weight:700;text-shadow:0 1px 8px rgba(255,255,255,0.92);transition:opacity 0.25s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-orbit-hint{color:#5eead4;text-shadow:0 1px 10px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-interacted .rja3d-orbit-hint{opacity:0.56;}',
      '.rja3d-reset-btn{position:absolute;right:8px;bottom:4px;z-index:12;width:30px;height:30px;border-radius:9999px;border:none;background:rgba(255,255,255,0.42);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#247870;opacity:0.88;display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(255,255,255,0.95);transition:opacity 0.18s ease,transform 0.18s ease,color 0.18s ease,background-color 0.18s ease;}',
      '.rja3d-reset-btn:hover{opacity:1;color:#d9486b;background:rgba(255,255,255,0.78);transform:scale(1.08);}',
      '.rja3d-reset-btn:active{transform:scale(0.94);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn{background:rgba(20,28,40,0.52);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn:hover{color:#fda4af;background:rgba(30,42,58,0.78);}',
      /* Phase 1-3 Clinical Dock (Bottom Left) */
      '.rja3d-phase2-dock{position:absolute;left:8px;bottom:4px;z-index:12;display:flex;flex-wrap:wrap;align-items:center;gap:4px;max-width:calc(100% - 92px);pointer-events:none;}',
      '.rja3d-p2-btn{height:28px;padding:0 9px;border-radius:9999px;border:1px solid rgba(255,255,255,0.52);background:rgba(255,255,255,0.44);backdrop-filter:blur(10px) saturate(140%);-webkit-backdrop-filter:blur(10px) saturate(140%);color:#1e4e4a;opacity:0.94;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-family:inherit;font-size:10px;font-weight:700;line-height:1;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(255,255,255,0.92);box-shadow:0 3px 10px rgba(15,30,50,0.08);transition:opacity 0.18s ease,transform 0.16s ease,color 0.18s ease,background-color 0.18s ease,border-color 0.18s ease;}',
      '.rja3d-p2-btn:hover{opacity:1;color:#d9486b;background:rgba(255,255,255,0.82);transform:translateY(-1px);}',
      '.rja3d-p2-btn:active{transform:scale(0.95);}',
      '.rja3d-p2-btn.rja3d-is-exploded,.rja3d-p2-btn.rja3d-p2-rose{background:rgba(217,72,107,0.20);border-color:rgba(217,72,107,0.58);color:#c2254d;}',
      '.rja3d-p2-btn.rja3d-p2-teal{background:rgba(36,120,112,0.22);border-color:rgba(36,120,112,0.62);color:#145952;}',
      '.rja3d-p2-btn.rja3d-p2-ice{background:rgba(14,165,233,0.22);border-color:rgba(14,165,233,0.65);color:#0369a1;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn{background:rgba(18,26,38,0.56);border-color:rgba(255,255,255,0.16);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn:hover,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-is-exploded,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-rose{color:#fda4af;border-color:rgba(253,164,175,0.55);background:rgba(52,24,38,0.78);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-teal{color:#5eead4;border-color:rgba(94,234,212,0.62);background:rgba(16,52,50,0.76);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-ice{color:#7dd3fc;border-color:rgba(125,211,252,0.65);background:rgba(12,44,68,0.78);}',
      /* Interactive MRI Slicer Slider */
      '.rja3d-slice-panel{position:absolute;left:8px;bottom:38px;z-index:13;display:none;align-items:center;gap:7px;padding:5px 10px;border-radius:9999px;background:rgba(255,255,255,0.52);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(36,120,112,0.44);box-shadow:0 6px 16px rgba(15,30,50,0.10);color:#162230;font-family:inherit;font-size:10px;font-weight:700;pointer-events:auto;max-width:calc(100% - 16px);}',
      '.rja3d-slice-panel.rja3d-slice-open{display:inline-flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-panel{background:rgba(16,24,36,0.64);border-color:rgba(94,234,212,0.45);color:#f4f7fb;}',
      '.rja3d-slice-range{width:108px;accent-color:#247870;cursor:pointer;height:16px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-range{accent-color:#5eead4;}',
      '.rja3d-slice-axis-btn{border:none;border-radius:9999px;padding:3px 7px;background:rgba(36,120,112,0.16);color:#1b615a;font-family:inherit;font-size:9.5px;font-weight:700;cursor:pointer;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-axis-btn{background:rgba(94,234,212,0.18);color:#5eead4;}',
      /* Bilingual TH / EN Glass Switcher */
      '.rja3d-lang-bar{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:13;display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9999px;background:rgba(255,255,255,0.34);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(255,255,255,0.58);box-shadow:0 4px 12px rgba(15,30,50,0.08),inset 0 1px 0 rgba(255,255,255,0.68);pointer-events:auto;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-bar{background:rgba(18,26,38,0.46);border-color:rgba(255,255,255,0.14);box-shadow:0 4px 14px rgba(0,0,0,0.28);}',
      '.rja3d-lang-btn{border:none;border-radius:9999px;padding:3px 9px;background:transparent;color:#334155;font-family:inherit;font-size:10px;font-weight:700;letter-spacing:0.03em;cursor:pointer;transition:background-color 0.18s ease,color 0.18s ease,box-shadow 0.18s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn{color:#cbd5e1;}',
      '.rja3d-lang-btn.rja3d-lang-active{background:rgba(36,120,112,0.88);color:#ffffff;box-shadow:0 2px 6px rgba(36,120,112,0.35);}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn.rja3d-lang-active{background:rgba(94,234,212,0.26);color:#5eead4;box-shadow:inset 0 0 0 1px rgba(94,234,212,0.45);}',
      /* Flanking 2-Column Frosted Glass Organ Selector Overlay */
      '.rja3d-organ-col{position:absolute;top:52px;z-index:11;display:flex;flex-direction:column;gap:7px;width:clamp(124px,23%,168px);pointer-events:none;}',
      '.rja3d-organ-col-left{left:10px;}',
      '.rja3d-organ-col-right{right:10px;}',
      '.rja3d-glass-organ-btn{display:flex;align-items:center;gap:7px;width:100%;padding:6px 9px;border-radius:15px;border:1px solid rgba(255,255,255,0.52);background:rgba(255,255,255,0.26);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);box-shadow:0 4px 12px rgba(15,30,50,0.06),inset 0 1px 0 rgba(255,255,255,0.62);color:#162230;text-align:left;cursor:pointer;pointer-events:auto;transition:transform 0.18s cubic-bezier(0.22,1,0.36,1),background-color 0.2s ease,border-color 0.2s ease,box-shadow 0.2s ease;}',
      '.rja3d-glass-organ-btn:hover{transform:translateY(-1.5px);background:rgba(255,255,255,0.50);border-color:rgba(36,120,112,0.46);}',
      '.rja3d-glass-organ-btn:active{transform:scale(0.96);}',
      '.rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(36,120,112,0.20);border-color:rgba(36,120,112,0.72);box-shadow:0 6px 16px rgba(36,120,112,0.20),inset 0 1px 0 rgba(255,255,255,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn{background:rgba(16,24,36,0.34);border-color:rgba(255,255,255,0.14);box-shadow:0 4px 14px rgba(0,0,0,0.26),inset 0 1px 0 rgba(255,255,255,0.09);color:#f4f7fb;}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn:hover{background:rgba(26,38,56,0.58);border-color:rgba(94,234,212,0.45);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(24,78,76,0.46);border-color:rgba(94,234,212,0.78);box-shadow:0 0 16px rgba(94,234,212,0.22);}',
      '.rja3d-glass-icon{width:26px;height:26px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;background:rgba(255,255,255,0.46);box-shadow:inset 0 1px 2px rgba(15,30,50,0.10);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-icon{background:rgba(255,255,255,0.08);box-shadow:inset 0 1px 2px rgba(0,0,0,0.35);}',
      '.rja3d-glass-text{min-width:0;line-height:1.18;display:flex;flex-direction:column;}',
      '.rja3d-glass-name{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 6px rgba(255,255,255,0.88);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-name{text-shadow:0 1px 8px rgba(8,12,20,0.92);}',
      '.rja3d-glass-sub{font-size:9px;font-weight:600;color:#247870;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;text-shadow:0 1px 6px rgba(255,255,255,0.88);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-sub{color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.92);}',
      /* Phase 3: 3D-to-2D Projected Clinical Callouts */
      '.rja3d-callout-layer{position:absolute;inset:0;z-index:9;pointer-events:none;overflow:hidden;}',
      '.rja3d-callout-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}',
      '.rja3d-callout-card{position:absolute;left:0;top:0;max-width:176px;padding:5px 9px;border-radius:12px;border:1px solid rgba(255,255,255,0.62);background:rgba(255,255,255,0.52);backdrop-filter:blur(10px) saturate(145%);-webkit-backdrop-filter:blur(10px) saturate(145%);box-shadow:0 6px 18px rgba(15,30,50,0.10);color:#162230;line-height:1.22;opacity:0;transform:translate3d(-999px,-999px,0);transition:opacity 0.2s ease;will-change:transform,opacity;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card{background:rgba(14,22,34,0.62);border-color:rgba(94,234,212,0.34);color:#f4f7fb;box-shadow:0 6px 18px rgba(0,0,0,0.36);}',
      '.rja3d-callout-title{font-size:10px;font-weight:700;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rja3d-callout-sub{font-size:8.5px;font-weight:600;color:#247870;display:block;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-sub{color:#5eead4;}',
      '.rja3d-callout-card.rja3d-acc-rose{border-color:rgba(217,72,107,0.55);}.rja3d-callout-card.rja3d-acc-rose .rja3d-callout-sub{color:#c2254d;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-rose .rja3d-callout-sub{color:#fda4af;}',
      '.rja3d-callout-card.rja3d-acc-amber{border-color:rgba(180,83,9,0.48);}.rja3d-callout-card.rja3d-acc-amber .rja3d-callout-sub{color:#b45309;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-amber .rja3d-callout-sub{color:#fde68a;}',
      '.rja3d-callout-card.rja3d-acc-sky{border-color:rgba(3,105,161,0.48);}.rja3d-callout-card.rja3d-acc-sky .rja3d-callout-sub{color:#0369a1;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-sky .rja3d-callout-sub{color:#7dd3fc;}',
      '.rja3d-callout-card.rja3d-acc-violet{border-color:rgba(124,58,237,0.48);}.rja3d-callout-card.rja3d-acc-violet .rja3d-callout-sub{color:#7c3aed;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-violet .rja3d-callout-sub{color:#c4b5fd;}',
      /* Responsive Compact & Micro Breakpoints */
      '.rja3d-wrap.rja3d-compact .rja3d-lang-bar{top:38px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-organ-col{top:68px;gap:5px;width:clamp(88px,26%,118px);}',
      '.rja3d-wrap.rja3d-compact .rja3d-organ-col-left{left:6px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-organ-col-right{right:6px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-organ-btn{padding:4px 6px;border-radius:11px;gap:4px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-icon{width:20px;height:20px;font-size:11px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-name{font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-sub{display:none;}',
      '.rja3d-wrap.rja3d-compact .rja3d-p2-btn{height:26px;padding:0 7px;font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-panel{bottom:70px;padding:4px 8px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-range{width:84px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-callout-card{max-width:128px;padding:3px 6px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-callout-sub{display:none;}',
      '.rja3d-wrap.rja3d-micro .rja3d-organ-col{top:64px;gap:4px;}',
      '.rja3d-wrap.rja3d-micro .rja3d-organ-col{width:auto;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-organ-btn{width:34px;height:34px;padding:0;justify-content:center;border-radius:9999px;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-text{display:none;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-icon{width:26px;height:26px;font-size:14px;background:transparent;box-shadow:none;}',
      '.rja3d-wrap.rja3d-micro .rja3d-callout-layer{display:none;}',
      '.rja3d-fallback{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;text-align:center;font-size:12px;color:#47586b;}',
      '.rja3d-wrap.rja3d-dark .rja3d-fallback{color:#cbd5e1;}'
    ].join('');
    document.head.appendChild(st);
  }

  // ==========================================================================
  // 2. ENGINE MOUNT CONTROLLER (PHASE 1 + 2 + 3 FULL RUNTIME)
  // ==========================================================================
  function mount(options) {
    options = options || {};
    var hostEl = options.hostEl || options.container;
    var GEO = getGeo();
    var SHADERS = getShaders();

    if (!hostEl) {
      throw new Error('RJCLOUD_ANATOMY_3D.mount requires options.hostEl');
    }

    injectEngineStyles();

    // Guard if Module 1 or Module 2 is missing on deployment
    if (!GEO || !SHADERS) {
      console.warn('[RJCLOUD_ANATOMY_3D] Missing required module(s): ensure anatomy-3d-geometry.js and anatomy-3d-shaders.js load before anatomy-3d-engine.js.');
      hostEl.innerHTML = '<div class="rja3d-wrap"><div class="rja3d-fallback">กรุณาโหลดไฟล์ anatomy-3d-geometry.js และ anatomy-3d-shaders.js ให้ครบทั้ง 3 โมดูลค่ะ</div></div>';
      return { destroy: function () { hostEl.innerHTML = ''; } };
    }

    var EIGHT_ORGANS = GEO.EIGHT_ORGANS;
    var CALLOUT_ANCHORS = GEO.CALLOUT_ANCHORS;
    var FOV_RAD = GEO.FOV_RAD;
    var TAN_HALF_Y = GEO.TAN_HALF_Y;
    var QUAD_CORNERS = GEO.QUAD_CORNERS;
    var COMPUTE_PHOTON_COUNT = GEO.COMPUTE_PHOTON_COUNT;
    var GL_PHOTON_COUNT = GEO.GL_PHOTON_COUNT;

    // ------------------------------------------------------------------------
    // A. DOM SHELL, FLANKING 2-COLUMN GLASS BUTTONS, CLINICAL DOCK & CALLOUTS
    // ------------------------------------------------------------------------
    hostEl.innerHTML = '';
    var wrapEl = document.createElement('div');
    wrapEl.className = 'rja3d-wrap' + (options.isDark ? ' rja3d-dark' : '');

    var canvasHost = document.createElement('div');
    canvasHost.className = 'rja3d-canvas-host';
    canvasHost.setAttribute('role', 'img');
    canvasHost.setAttribute('aria-label', 'โมเดลกายวิภาค 3 มิติ 8 อวัยวะในห้องโดมพิพิธภัณฑ์ ลากหมุน 360 องศา ซูมเข้าออก หรือแตะเลือกอวัยวะ');

    var hudBottom = document.createElement('div');
    hudBottom.className = 'rja3d-hud-bottom';
    hudBottom.innerHTML =
      '<div class="rja3d-orbit-hint" aria-hidden="true">' +
        '<svg width="16" height="16" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M5.5 11.2 C2.8 12.6 2.8 16.2 6.8 17.8 C10.8 19.4 17.2 19.4 21.2 17.8 C25.2 16.2 25.2 12.6 22.5 11.2" />' +
          '<path d="M18.2 15.8 L21.8 17.7 L19.4 21.0" />' +
          '<circle cx="14" cy="10.2" r="2.4" fill="currentColor" opacity="0.88" />' +
        '</svg>' +
        '<span>360°</span>' +
      '</div>';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'rja3d-reset-btn';
    resetBtn.title = 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ';
    resetBtn.setAttribute('aria-label', 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ');
    resetBtn.textContent = '↺';

    // Phase 1-3 Clinical Controls Dock
    var phase2Dock = document.createElement('div');
    phase2Dock.className = 'rja3d-phase2-dock';
    phase2Dock.setAttribute('aria-label', 'เครื่องมือคลินิก 3 มิติ / Clinical Controls');

    var explodeBtn = document.createElement('button');
    explodeBtn.type = 'button';
    explodeBtn.className = 'rja3d-p2-btn';
    explodeBtn.setAttribute('aria-pressed', 'false');

    var sliceBtn = document.createElement('button');
    sliceBtn.type = 'button';
    sliceBtn.className = 'rja3d-p2-btn';
    sliceBtn.setAttribute('aria-pressed', 'false');

    var thermalBtn = document.createElement('button');
    thermalBtn.type = 'button';
    thermalBtn.className = 'rja3d-p2-btn';
    thermalBtn.setAttribute('aria-pressed', 'false');

    var txBtn = document.createElement('button');
    txBtn.type = 'button';
    txBtn.className = 'rja3d-p2-btn';
    txBtn.setAttribute('aria-pressed', 'false');

    var calloutBtn = document.createElement('button');
    calloutBtn.type = 'button';
    calloutBtn.className = 'rja3d-p2-btn';
    calloutBtn.setAttribute('aria-pressed', 'true');

    phase2Dock.appendChild(explodeBtn);
    phase2Dock.appendChild(sliceBtn);
    phase2Dock.appendChild(thermalBtn);
    phase2Dock.appendChild(txBtn);
    phase2Dock.appendChild(calloutBtn);

    // Interactive MRI Slicer Slider Pill
    var slicePanel = document.createElement('div');
    slicePanel.className = 'rja3d-slice-panel';
    var sliceAxisBtn = document.createElement('button');
    sliceAxisBtn.type = 'button';
    sliceAxisBtn.className = 'rja3d-slice-axis-btn';
    var sliceRange = document.createElement('input');
    sliceRange.type = 'range';
    sliceRange.className = 'rja3d-slice-range';
    sliceRange.min = '-110'; sliceRange.max = '165'; sliceRange.value = '38';
    var sliceValLabel = document.createElement('span');
    sliceValLabel.textContent = '+0.38';
    slicePanel.appendChild(sliceAxisBtn);
    slicePanel.appendChild(sliceRange);
    slicePanel.appendChild(sliceValLabel);

    // Bilingual TH / EN Glass Switcher
    var showOverlay = options.showOrganOverlay !== undefined ? Boolean(options.showOrganOverlay) : true;
    var initialLang = options.initialLang === 'en' ? 'en' : 'th';

    var langBar = document.createElement('div');
    langBar.className = 'rja3d-lang-bar';
    langBar.setAttribute('role', 'group');
    langBar.setAttribute('aria-label', 'เลือกภาษา / Language');

    var btnLangTh = document.createElement('button');
    btnLangTh.type = 'button';
    btnLangTh.className = 'rja3d-lang-btn';
    btnLangTh.textContent = 'ไทย';

    var btnLangEn = document.createElement('button');
    btnLangEn.type = 'button';
    btnLangEn.className = 'rja3d-lang-btn';
    btnLangEn.textContent = 'EN';

    langBar.appendChild(btnLangTh);
    langBar.appendChild(btnLangEn);

    // Flanking 2-Column Glass Organ Selectors (Left 4 + Right 4)
    var leftColEl = document.createElement('div');
    leftColEl.className = 'rja3d-organ-col rja3d-organ-col-left';
    var rightColEl = document.createElement('div');
    rightColEl.className = 'rja3d-organ-col rja3d-organ-col-right';

    var glassOrganBtns = {};
    EIGHT_ORGANS.forEach(function (o, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rja3d-glass-organ-btn';
      btn.setAttribute('data-rja3d-organ', o.id);

      var iconSpan = document.createElement('span');
      iconSpan.className = 'rja3d-glass-icon';
      iconSpan.textContent = o.icon;

      var textWrap = document.createElement('span');
      textWrap.className = 'rja3d-glass-text';
      var nameSpan = document.createElement('span');
      nameSpan.className = 'rja3d-glass-name';
      var subSpan = document.createElement('span');
      subSpan.className = 'rja3d-glass-sub';

      textWrap.appendChild(nameSpan);
      textWrap.appendChild(subSpan);
      btn.appendChild(iconSpan);
      btn.appendChild(textWrap);

      if (idx % 2 === 0) leftColEl.appendChild(btn);
      else rightColEl.appendChild(btn);

      glassOrganBtns[o.id] = { btn: btn, nameEl: nameSpan, subEl: subSpan, organ: o };
    });

    if (!showOverlay) {
      langBar.style.display = 'none';
      leftColEl.style.display = 'none';
      rightColEl.style.display = 'none';
    }

    // Phase 3: Pooled 3D-to-2D Projected Callout Layer (Zero per-frame DOM allocation)
    var calloutLayer = document.createElement('div');
    calloutLayer.className = 'rja3d-callout-layer';
    calloutLayer.setAttribute('aria-hidden', 'true');

    var svgNS = 'http://www.w3.org/2000/svg';
    var calloutSvg = document.createElementNS(svgNS, 'svg');
    calloutSvg.setAttribute('class', 'rja3d-callout-svg');
    calloutLayer.appendChild(calloutSvg);

    var calloutPool = CALLOUT_ANCHORS.map(function (anc) {
      var line = document.createElementNS(svgNS, 'line');
      line.setAttribute('stroke-width', '1.35');
      line.setAttribute('stroke-linecap', 'round');
      line.style.display = 'none';

      var dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('r', '3.5');
      dot.style.display = 'none';

      var ring = document.createElementNS(svgNS, 'circle');
      ring.setAttribute('r', '7.0');
      ring.setAttribute('fill', 'none');
      ring.setAttribute('stroke-width', '1.1');
      ring.setAttribute('opacity', '0.55');
      ring.style.display = 'none';

      calloutSvg.appendChild(line);
      calloutSvg.appendChild(ring);
      calloutSvg.appendChild(dot);

      var card = document.createElement('div');
      card.className = 'rja3d-callout-card rja3d-acc-' + (anc.accent || 'teal');
      var titleEl = document.createElement('span');
      titleEl.className = 'rja3d-callout-title';
      var subEl = document.createElement('span');
      subEl.className = 'rja3d-callout-sub';
      card.appendChild(titleEl);
      card.appendChild(subEl);
      calloutLayer.appendChild(card);

      return { anchor: anc, line: line, dot: dot, ring: ring, card: card, titleEl: titleEl, subEl: subEl };
    });

    wrapEl.appendChild(canvasHost);
    wrapEl.appendChild(calloutLayer);
    wrapEl.appendChild(langBar);
    wrapEl.appendChild(leftColEl);
    wrapEl.appendChild(rightColEl);
    wrapEl.appendChild(hudBottom);
    wrapEl.appendChild(slicePanel);
    wrapEl.appendChild(phase2Dock);
    wrapEl.appendChild(resetBtn);
    hostEl.appendChild(wrapEl);

    // ------------------------------------------------------------------------
    // B. RUNTIME STATE & CONFIGURATION
    // ------------------------------------------------------------------------
    var initialOrgan = GEO.resolveOrgan(options.initialOrganId);
    var initExplode = GEO.clamp(Number(options.initialExplode) || 0.0, 0.0, 1.0);
    var initZoom = GEO.clamp(Number(options.initialZoom) || 1.0, 0.42, 1.45);
    var initSliceMode = (options.initialSliceMode === 'axial' || options.initialSliceMode === 'coronal') ? options.initialSliceMode : 'off';
    var initThermalMode = options.initialThermalMode === 'cold' ? 'cold' : 'living';
    var initTxView = Boolean(options.initialTransplantView);
    var initCallouts = options.showCallouts !== undefined ? Boolean(options.showCallouts) : true;

    var state = {
      lang: initialLang,
      selectedOrganId: initialOrgan ? initialOrgan.id : null,
      isSoloMode: false,
      targetExplode: initExplode,
      explodeBlend: initExplode,
      explodeVel: 0.0,
      sliceMode: initSliceMode,
      slicePosY: 0.38,
      slicePosZ: 0.06,
      thermalMode: initThermalMode,
      coldBlend: initThermalMode === 'cold' ? 1.0 : 0.0,
      reperfActive: 0.0,
      reperfProgress: 1.0,
      reperfY: 2.0,
      physioTime: 0.0,
      transplantView: initTxView,
      transplantBlend: initTxView ? 1.0 : 0.0,
      calloutsEnabled: initCallouts,
      zoomFactor: initZoom,
      scanEnabled: options.scanEnabled !== undefined ? Boolean(options.scanEnabled) : true,
      scanBlend: options.scanEnabled !== undefined ? (options.scanEnabled ? 1.0 : 0.0) : 1.0,
      scanY: 0.2,
      photonsEnabled: options.photonsEnabled !== undefined ? Boolean(options.photonsEnabled) : true,
      isDark: Boolean(options.isDark),
      domeMood: options.domeMood === 'peach' ? 'peach' : 'gallery',
      showMuseumEnv: options.showMuseumEnv !== undefined ? Boolean(options.showMuseumEnv) : true,
      yaw: initialOrgan ? initialOrgan.idealYaw : 0.0,
      pitch: 0.05,
      targetYaw: initialOrgan ? initialOrgan.idealYaw : 0.0,
      targetPitch: 0.05,
      camDist: 5.0,
      targetCamDist: 5.0,
      lookAt: [0.0, 0.08, 0.0],
      targetLookAt: [0.0, 0.08, 0.0],
      aspect: 0.85,
      organAlpha: {},
      organScale: {},
      organAnimBlend: {},
      destroyed: false,
      backend: 'pending',
      usesCompute: false,
      usesWboit: false
    };

    EIGHT_ORGANS.forEach(function (o) {
      state.organAlpha[o.id] = o.id === 'tissues' ? 0.34 : 0.94;
      state.organScale[o.id] = 1.0;
      state.organAnimBlend[o.id] = 0.0;
    });

    var glPhotonInstanceData = new Float32Array(GL_PHOTON_COUNT * 8);
    var domSize = { w: 480, h: 580, dirty: true };
    var lastAnchorPositions = [];

    // ------------------------------------------------------------------------
    // C. UI SYNCHRONIZATION (TH / EN + ALL PHASE 1-3 CONTROLS)
    // ------------------------------------------------------------------------
    function syncControlsUi() {
      var isEn = state.lang === 'en';
      btnLangTh.classList.toggle('rja3d-lang-active', !isEn);
      btnLangEn.classList.toggle('rja3d-lang-active', isEn);

      EIGHT_ORGANS.forEach(function (o) {
        var entry = glassOrganBtns[o.id];
        if (!entry) return;
        var active = state.selectedOrganId === o.id;
        entry.btn.classList.toggle('rja3d-organ-active', active);
        entry.btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        entry.nameEl.textContent = isEn ? o.shortEN : o.shortTH;
        entry.subEl.textContent = isEn ? o.livesEN : o.lives;
        entry.btn.title = isEn ? (o.nameEN + ' — ' + o.livesEN) : (o.nameTH + ' — ' + o.lives);
      });

      var expOn = state.targetExplode > 0.1;
      explodeBtn.classList.toggle('rja3d-is-exploded', expOn);
      explodeBtn.setAttribute('aria-pressed', expOn ? 'true' : 'false');
      explodeBtn.textContent = isEn ? (expOn ? '💥 Assemble' : '💥 Explode 8') : (expOn ? '💥 รวมกลับ' : '💥 แยก 8');

      var isSlicing = state.sliceMode !== 'off';
      sliceBtn.classList.toggle('rja3d-p2-teal', isSlicing);
      sliceBtn.setAttribute('aria-pressed', isSlicing ? 'true' : 'false');
      sliceBtn.textContent = isSlicing
        ? (state.sliceMode === 'coronal' ? (isEn ? '🔪 Coronal' : '🔪 ผ่าตั้ง') : (isEn ? '🔪 Axial' : '🔪 ผ่าขวาง'))
        : (isEn ? '🔪 MRI Slice' : '🔪 ผ่า MRI');

      slicePanel.classList.toggle('rja3d-slice-open', isSlicing);
      if (state.sliceMode === 'coronal') {
        sliceAxisBtn.textContent = isEn ? 'Coronal Z' : 'แนวตั้ง Z';
        sliceRange.min = '-28'; sliceRange.max = '30';
        sliceRange.value = String(Math.round(state.slicePosZ * 100));
        sliceValLabel.textContent = (state.slicePosZ >= 0 ? '+' : '') + state.slicePosZ.toFixed(2);
      } else {
        sliceAxisBtn.textContent = isEn ? 'Axial Y' : 'แนวขวาง Y';
        sliceRange.min = '-110'; sliceRange.max = '165';
        sliceRange.value = String(Math.round(state.slicePosY * 100));
        sliceValLabel.textContent = (state.slicePosY >= 0 ? '+' : '') + state.slicePosY.toFixed(2);
      }

      var isCold = state.thermalMode === 'cold';
      thermalBtn.classList.toggle('rja3d-p2-ice', isCold);
      thermalBtn.classList.toggle('rja3d-p2-rose', !isCold && state.reperfActive > 0.05);
      thermalBtn.setAttribute('aria-pressed', isCold ? 'true' : 'false');
      thermalBtn.textContent = isCold
        ? (isEn ? '🔥 Reperfuse 37°C' : '🔥 คืนชีพ 37°C')
        : (isEn ? '❄️ Cold 4°C' : '❄️ แช่ 4°C');

      txBtn.classList.toggle('rja3d-p2-teal', state.transplantView);
      txBtn.setAttribute('aria-pressed', state.transplantView ? 'true' : 'false');
      txBtn.textContent = isEn
        ? (state.transplantView ? '🏥 Tx: ON' : '🏥 Tx View')
        : (state.transplantView ? '🏥 ปลูกถ่าย: เปิด' : '🏥 ปลูกถ่าย');

      calloutBtn.classList.toggle('rja3d-p2-teal', state.calloutsEnabled);
      calloutBtn.setAttribute('aria-pressed', state.calloutsEnabled ? 'true' : 'false');
      calloutBtn.textContent = isEn
        ? (state.calloutsEnabled ? '🏷️ Labels' : '🏷️ Labels: Off')
        : (state.calloutsEnabled ? '🏷️ ป้ายชี้' : '🏷️ ป้ายชี้: ปิด');

      resetBtn.title = isEn ? 'Reset camera & zoom' : 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ';

      // Refresh pooled callout text for active language
      for (var i = 0; i < calloutPool.length; i++) {
        var cp = calloutPool[i];
        cp.titleEl.textContent = isEn ? cp.anchor.labelEN : cp.anchor.labelTH;
        cp.subEl.textContent = isEn ? cp.anchor.subEN : cp.anchor.subTH;
      }
    }
    syncControlsUi();

    // ------------------------------------------------------------------------
    // D. CAMERA MATH, EXPLODE OFFSETS, RAY PICKING & 3D-TO-2D CALLOUT PROJECTION
    // ------------------------------------------------------------------------
    function getOrganExplodeOffset(organ) {
      if (!organ || !organ.explodeDir || state.explodeBlend < 0.001) return [0, 0, 0];
      var e = state.explodeBlend;
      return [organ.explodeDir[0] * e, organ.explodeDir[1] * e, organ.explodeDir[2] * e];
    }

    function computeFullBodyDist(aspect) {
      var safeAsp = Math.max(0.28, aspect || 0.85);
      var tanHalfX = TAN_HALF_Y * safeAsp;
      return Math.max(1.94 / TAN_HALF_Y, 1.02 / tanHalfX) + 0.26;
    }

    function updateCameraGoal(alignYaw) {
      var organ = GEO.resolveOrgan(state.selectedOrganId);
      var fullDist = computeFullBodyDist(state.aspect) * (1.0 + state.targetExplode * 0.14);
      var baseDist = fullDist;
      if (organ && state.isSoloMode) {
        var off = getOrganExplodeOffset(organ);
        state.targetLookAt = GEO.v3Add(organ.focusPos, off);
        var tanHalfX = TAN_HALF_Y * Math.max(0.28, state.aspect || 0.85);
        baseDist = Math.min(fullDist, Math.max(organ.camDist * 0.95, (organ.focusRadius * 1.9) / tanHalfX + 0.45));
        if (alignYaw) { state.targetYaw = organ.idealYaw; state.targetPitch = 0.05; }
      } else {
        state.targetLookAt = [0.0, 0.08, 0.0];
        if (alignYaw) { state.targetYaw = organ ? organ.idealYaw : 0.0; state.targetPitch = 0.05; }
      }
      state.targetCamDist = GEO.clamp(baseDist * state.zoomFactor, 1.15, 7.60);
    }

    function getCameraBasis() {
      var cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      var sy = Math.sin(state.yaw), cy = Math.cos(state.yaw);
      var target = state.lookAt;
      var eye = [
        target[0] + state.camDist * cp * sy,
        target[1] + state.camDist * sp,
        target[2] + state.camDist * cp * cy
      ];
      var fwd = GEO.v3Norm(GEO.v3Sub(target, eye));
      var right = GEO.v3Norm(GEO.v3Cross(fwd, [0, 1, 0]));
      var up = GEO.v3Cross(right, fwd);
      return { eye: eye, target: target, fwd: fwd, right: right, up: up };
    }

    function refreshMetrics(force) {
      if (force || domSize.dirty) {
        var r = canvasHost.getBoundingClientRect();
        domSize.w = Math.max(120, r.width || 480);
        domSize.h = Math.max(240, r.height || 560);
        domSize.dirty = false;
        state.aspect = domSize.w / domSize.h;
        wrapEl.classList.toggle('rja3d-compact', domSize.w < 540);
        wrapEl.classList.toggle('rja3d-micro', domSize.w < 340);
        updateCameraGoal(false);
      }
      return domSize;
    }

    // True 3D Ray-Sphere Picking sorted by closest hit distance (tNear)
    function pickOrganAtScreenPos(clientX, clientY) {
      var rect = canvasHost.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      var ndcX = ((clientX - rect.left) / rect.width) * 2.0 - 1.0;
      var ndcY = 1.0 - ((clientY - rect.top) / rect.height) * 2.0;
      var aspect = rect.width / Math.max(1, rect.height);
      var cam = getCameraBasis();
      var rd = GEO.v3Norm([
        cam.fwd[0] + cam.right[0] * (ndcX * TAN_HALF_Y * aspect) + cam.up[0] * (ndcY * TAN_HALF_Y),
        cam.fwd[1] + cam.right[1] * (ndcX * TAN_HALF_Y * aspect) + cam.up[1] * (ndcY * TAN_HALF_Y),
        cam.fwd[2] + cam.right[2] * (ndcX * TAN_HALF_Y * aspect) + cam.up[2] * (ndcY * TAN_HALF_Y)
      ]);

      var bestId = null, bestT = Infinity;
      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        if (o.id === 'tissues' || state.organAlpha[o.id] < 0.08) continue;
        var center = GEO.v3Add(o.focusPos, getOrganExplodeOffset(o));
        var tHit = GEO.raySphereIntersect(cam.eye, rd, center, o.focusRadius * 1.12);
        if (tHit > 0 && tHit < bestT) { bestT = tHit; bestId = o.id; }
      }
      if (!bestId && state.transplantBlend > 0.35) {
        var tTx = GEO.raySphereIntersect(cam.eye, rd, [-0.178, -0.68, 0.080], 0.14);
        if (tTx > 0) bestId = 'kidneys';
      }
      return bestId;
    }

    // Phase 3: Real-Time 3D-to-2D Projected Clinical Callouts Updater
    var ACCENT_HEX_L = { teal: '#247870', rose: '#d9486b', amber: '#b45309', sky: '#0369a1', violet: '#7c3aed' };
    var ACCENT_HEX_D = { teal: '#5eead4', rose: '#fda4af', amber: '#fde68a', sky: '#7dd3fc', violet: '#c4b5fd' };

    function updateProjectedCallouts(vp, w, h) {
      lastAnchorPositions.length = 0;
      var showAny = state.calloutsEnabled && w >= 340;
      var selId = state.selectedOrganId;
      var isSlicing = state.sliceMode !== 'off';
      var isCoronal = state.sliceMode === 'coronal';
      var sliceLimit = isCoronal ? state.slicePosZ : state.slicePosY;
      var palette = state.isDark ? ACCENT_HEX_D : ACCENT_HEX_L;
      var isCompact = w < 540;
      var safePadX = isCompact ? 104 : 182;

      for (var i = 0; i < calloutPool.length; i++) {
        var item = calloutPool[i];
        var anc = item.anchor;
        var shouldShow = false;

        if (showAny) {
          if (selId) {
            if (anc.organId === selId) {
              shouldShow = anc.onlyTransplant ? (state.transplantBlend > 0.25) : true;
            }
          } else if (state.transplantBlend > 0.35) {
            shouldShow = Boolean(anc.onlyTransplant || anc.txHighlight);
          }
        }

        if (!shouldShow) {
          item.line.style.display = 'none';
          item.dot.style.display = 'none';
          item.ring.style.display = 'none';
          item.card.style.opacity = '0';
          continue;
        }

        var organ = GEO.resolveOrgan(anc.organId);
        var worldPos = anc.pos.slice();
        if (!anc.onlyTransplant && organ) {
          var off = getOrganExplodeOffset(organ);
          var sc = state.organScale[organ.id] || 1.0;
          worldPos[0] = organ.focusPos[0] + (worldPos[0] - organ.focusPos[0]) * sc + off[0];
          worldPos[1] = organ.focusPos[1] + (worldPos[1] - organ.focusPos[1]) * sc + off[1];
          worldPos[2] = organ.focusPos[2] + (worldPos[2] - organ.focusPos[2]) * sc + off[2];
        }

        var clipped = isSlicing && ((isCoronal ? worldPos[2] : worldPos[1]) > sliceLimit + 0.02);
        var proj = GEO.projectToScreen(worldPos, vp, w, h);

        if (!proj.visible || clipped) {
          item.line.style.display = 'none';
          item.dot.style.display = 'none';
          item.ring.style.display = 'none';
          item.card.style.opacity = '0';
          continue;
        }

        var colHex = palette[anc.accent] || palette.teal;
        var goRight = anc.side === 'right';
        var armLen = isCompact ? 26 : 52;
        var targetX = goRight ? (proj.x + armLen) : (proj.x - armLen);
        var targetY = GEO.clamp(proj.y - 12, 54, h - 84);
        var cardW = isCompact ? 118 : 164;

        var boxX = goRight ? targetX : (targetX - cardW);
        boxX = GEO.clamp(boxX, safePadX, Math.max(safePadX, w - safePadX - cardW));
        var lineEndX = goRight ? boxX : (boxX + cardW);

        item.line.setAttribute('x1', proj.x.toFixed(1));
        item.line.setAttribute('y1', proj.y.toFixed(1));
        item.line.setAttribute('x2', lineEndX.toFixed(1));
        item.line.setAttribute('y2', (targetY + 14).toFixed(1));
        item.line.setAttribute('stroke', colHex);
        item.line.style.display = '';

        item.dot.setAttribute('cx', proj.x.toFixed(1));
        item.dot.setAttribute('cy', proj.y.toFixed(1));
        item.dot.setAttribute('fill', colHex);
        item.dot.style.display = '';

        item.ring.setAttribute('cx', proj.x.toFixed(1));
        item.ring.setAttribute('cy', proj.y.toFixed(1));
        item.ring.setAttribute('stroke', colHex);
        item.ring.style.display = '';

        item.card.style.transform = 'translate3d(' + boxX.toFixed(1) + 'px,' + targetY.toFixed(1) + 'px,0)';
        item.card.style.opacity = '1';

        lastAnchorPositions.push({
          id: anc.id,
          organId: anc.organId,
          labelTH: anc.labelTH,
          labelEN: anc.labelEN,
          x: proj.x,
          y: proj.y,
          depth: proj.depth,
          visible: true
        });
      }
    }

    // ------------------------------------------------------------------------
    // E. SIMULATION TICK & RENDER ITEM BUILDER
    // ------------------------------------------------------------------------
    function stepSim(dt, timeSec) {
      var ease = 1 - Math.exp(-dt * 7.5);
      state.yaw += (state.targetYaw - state.yaw) * ease;
      state.pitch += (state.targetPitch - state.pitch) * ease;
      state.camDist += (state.targetCamDist - state.camDist) * ease;
      for (var k = 0; k < 3; k++) {
        state.lookAt[k] += (state.targetLookAt[k] - state.lookAt[k]) * ease;
      }

      // Critically-damped spring physics for 3D Exploded View
      var springK = 56.0, damping = 13.5;
      var acc = (state.targetExplode - state.explodeBlend) * springK - state.explodeVel * damping;
      state.explodeVel += acc * dt;
      state.explodeBlend = GEO.clamp(state.explodeBlend + state.explodeVel * dt, 0.0, 1.06);
      if (Math.abs(state.targetExplode - state.explodeBlend) < 0.001 && Math.abs(state.explodeVel) < 0.001) {
        state.explodeBlend = state.targetExplode;
        state.explodeVel = 0.0;
      }

      state.scanBlend += ((state.scanEnabled ? 1.0 : 0.0) - state.scanBlend) * (1 - Math.exp(-dt * 6.0));
      state.scanY = 0.16 + Math.sin(timeSec * 0.78) * 1.54;

      // Cold Chain (4°C) <-> Reperfusion (37°C) Thermal Physics
      if (state.thermalMode === 'cold') {
        state.coldBlend += (1.0 - state.coldBlend) * (1 - Math.exp(-dt * 3.8));
        state.reperfActive = Math.max(0.0, state.reperfActive - dt * 2.5);
      } else if (state.reperfProgress < 1.0) {
        state.reperfProgress = Math.min(1.0, state.reperfProgress + dt * 0.30);
        state.reperfY = -1.25 + state.reperfProgress * 3.15;
        state.reperfActive = Math.sin(state.reperfProgress * Math.PI);
        state.coldBlend = Math.max(0.0, 1.0 - state.reperfProgress * 1.05);
        if (state.reperfProgress >= 1.0) {
          state.coldBlend = 0.0;
          state.reperfActive = 0.0;
          syncControlsUi();
        }
      } else {
        state.coldBlend += (0.0 - state.coldBlend) * (1 - Math.exp(-dt * 4.5));
        state.reperfActive = 0.0;
      }

      var physioSpeed = GEO.lerp(1.0, 0.07, state.coldBlend);
      state.physioTime += dt * physioSpeed;
      state.transplantBlend += ((state.transplantView ? 1.0 : 0.0) - state.transplantBlend) * (1 - Math.exp(-dt * 6.5));

      var hasSel = Boolean(state.selectedOrganId);
      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        var isSel = o.id === state.selectedOrganId;
        var targetA = !hasSel ? (o.id === 'tissues' ? 0.34 : 0.94) : (isSel ? 1.0 : (state.isSoloMode ? 0.0 : 0.16));
        state.organAlpha[o.id] += (targetA - state.organAlpha[o.id]) * (1 - Math.exp(-dt * 8.5));

        var idleLiving = (!hasSel && (o.id === 'heart' || o.id === 'lungs')) ? 0.38 : 0.0;
        var targetAnim = isSel ? 1.0 : idleLiving;
        state.organAnimBlend[o.id] += (targetAnim - state.organAnimBlend[o.id]) * (1 - Math.exp(-dt * 6.5));

        var targetS = isSel ? 1.06 : 1.0;
        state.organScale[o.id] += (targetS - state.organScale[o.id]) * (1 - Math.exp(-dt * 9.0));
      }

      // Only compute CPU particles when running WebGL2 fallback (WebGPU runs 4,096 on Compute Shader!)
      if (!state.usesCompute) {
        var selObj = GEO.resolveOrgan(state.selectedOrganId);
        var photonOff = selObj ? getOrganExplodeOffset(selObj) : null;
        GEO.fillBioPhotonsCpu(
          glPhotonInstanceData, timeSec, state.selectedOrganId, state.isDark, state.photonsEnabled, photonOff,
          { coldBlend: state.coldBlend, reperfActive: state.reperfActive, transplantBlend: state.transplantBlend }
        );
      }
    }

    function buildRenderItems(timeSec, cam) {
      var opaque = [];
      var transparent = [];
      var dark = state.isDark;
      var physT = state.physioTime;

      if (state.showMuseumEnv) {
        opaque.push({
          key: 'plinth',
          model: GEO.mat4Identity(),
          baseColor: dark ? [0.14, 0.19, 0.26, 1.0] : [0.91, 0.94, 0.97, 1.0],
          rimColor: dark ? [0.36, 0.94, 0.86, 2.2] : [0.22, 0.66, 0.62, 2.4],
          params: [0.0, 0.08, 0.42, 0.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 0.0, 1.0, 0.0],
          distSq: 1000
        });
      }

      transparent.push({
        key: 'ring',
        model: GEO.mat4Identity(),
        baseColor: dark ? [0.36, 0.92, 0.84, 0.36] : [0.14, 0.52, 0.48, 0.32],
        rimColor: [0.46, 0.96, 0.88, 1.4],
        params: [0.0, 0.20, 0.28, 0.0],
        animMeta: [0.0, 0.0, 0.0, 0.0],
        fxMeta: [0.0, 0.0, 1.0, 0.0],
        distSq: 999
      });

      var vascFade = Math.max(0.06, 1.0 - state.explodeBlend * 0.72);
      var vascAlpha = ((state.selectedOrganId && state.isSoloMode) ? 0.08 : 0.42) * vascFade;
      transparent.push({
        key: 'vascular',
        model: GEO.mat4Identity(),
        baseColor: [0.78, 0.16, 0.28, vascAlpha],
        rimColor: [1.0, 0.54, 0.62, 2.2],
        params: [0.0, 0.0, 0.46, 0.0],
        animMeta: [0.0, 0.0, 0.0, 0.0],
        fxMeta: [0.0, 1.0, 0.0, 0.35],
        distSq: 8.0
      });

      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        var alpha = state.organAlpha[o.id];
        if (alpha < 0.012) continue;
        var isSel = o.id === state.selectedOrganId;
        var sc = state.organScale[o.id];
        var expOff = getOrganExplodeOffset(o);
        var model = (sc === 1.0 && state.explodeBlend < 0.001)
          ? GEO.mat4Identity()
          : GEO.mat4ScaleAbout(o.focusPos, sc, sc, sc, expOff);
        var animBlend = state.organAnimBlend[o.id] || 0.0;
        var ph = GEO.computeOrganPhysioPhases(o.id, physT);
        var pulse = isSel ? (0.35 + 0.45 * ph[0]) : 0.0;
        var worldCenter = GEO.v3Add(o.focusPos, expOff);
        var d = GEO.v3Sub(worldCenter, cam.eye);
        var cellAmt = (o.id === 'tissues' || o.id === 'corneas') ? 0.28 : 0.96;
        var wetness = o.id === 'tissues' ? 0.48 : (isSel ? 1.18 : 0.92);
        var sssAmt = o.id === 'tissues' ? 0.24 : (o.id === 'lungs' || o.id === 'heart' || o.id === 'intestine' ? 1.0 : 0.78);

        var item = {
          key: o.id,
          model: model,
          baseColor: [o.baseColor[0], o.baseColor[1], o.baseColor[2], alpha],
          rimColor: [o.rimColor[0], o.rimColor[1], o.rimColor[2], isSel ? 1.9 : 2.4],
          params: [alpha < 0.65 ? 0.55 : 0.0, pulse, wetness, isSel ? 1.0 : 0.0],
          animMeta: [o.animType, animBlend, ph[0], ph[1]],
          fxMeta: [cellAmt, 0.0, 0.0, sssAmt],
          distSq: GEO.v3Dot(d, d)
        };
        if (alpha >= 0.92 && o.id !== 'pancreas') opaque.push(item);
        else transparent.push(item);
      }

      // Heterotopic Transplant Kidney Graft in Right Iliac Fossa
      if (state.transplantBlend > 0.015) {
        var txFocus = (!state.selectedOrganId || state.selectedOrganId === 'kidneys');
        var txAlpha = state.transplantBlend * (txFocus ? 0.98 : (state.isSoloMode ? 0.0 : 0.28));
        if (txAlpha > 0.015) {
          var txPh = GEO.computeOrganPhysioPhases('kidneys', physT);
          var dTx = GEO.v3Sub([-0.178, -0.68, 0.080], cam.eye);
          var txItem = {
            key: 'transplantKidney',
            model: GEO.mat4Identity(),
            baseColor: [0.16, 0.68, 0.62, txAlpha],
            rimColor: [0.46, 0.98, 0.88, 1.9],
            params: [txAlpha < 0.65 ? 0.55 : 0.0, 0.42 + 0.35 * txPh[0], 1.18, txFocus ? 1.0 : 0.35],
            animMeta: [4.0, 0.95, txPh[0], txPh[1]],
            fxMeta: [0.95, 0.0, 0.0, 0.92],
            distSq: GEO.v3Dot(dTx, dTx)
          };
          if (txAlpha >= 0.92) opaque.push(txItem);
          else transparent.push(txItem);
        }
      }

      // Translucent Holographic Glass Human Shell
      var baseBodyOp = (state.selectedOrganId && state.isSoloMode)
        ? (dark ? 0.08 : 0.09)
        : (dark ? 0.24 : 0.26);
      var bodyOp = baseBodyOp * Math.max(0.18, 1.0 - state.explodeBlend * 0.72);
      transparent.push({
        key: 'body',
        model: GEO.mat4Identity(),
        baseColor: dark ? [0.56, 0.78, 0.94, bodyOp] : [0.36, 0.54, 0.70, bodyOp],
        rimColor: dark ? [0.46, 0.94, 0.88, 2.2] : [0.16, 0.52, 0.52, 2.1],
        params: [1.0, 0.0, 0.46, 0.0],
        animMeta: [0.0, 0.0, 0.0, 0.0],
        fxMeta: [0.0, 1.0, 0.0, 0.0],
        distSq: -1
      });

      // Volumetric MRI Scanner / Active Cross-Section Slicer Halo Ring
      if (state.sliceMode !== 'off') {
        var sliceModel = state.sliceMode === 'coronal'
          ? GEO.mat4CoronalRing(0.12, state.slicePosZ)
          : GEO.mat4Translate(0, state.slicePosY, 0);
        transparent.push({
          key: 'scanRing',
          model: sliceModel,
          baseColor: dark ? [0.36, 0.98, 0.90, 0.72] : [0.10, 0.66, 0.60, 0.64],
          rimColor: [0.76, 1.0, 0.96, 1.1],
          params: [0.0, 0.85, 0.6, 1.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 0.0, 1.0, 0.0],
          distSq: -2
        });
      } else if (state.scanBlend > 0.01) {
        transparent.push({
          key: 'scanRing',
          model: GEO.mat4Translate(0, state.scanY, 0),
          baseColor: dark ? [0.36, 0.96, 0.88, 0.55 * state.scanBlend] : [0.14, 0.62, 0.58, 0.48 * state.scanBlend],
          rimColor: [0.68, 1.0, 0.96, 1.2],
          params: [0.0, 0.65, 0.5, 1.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 0.0, 1.0, 0.0],
          distSq: -2
        });
      }

      transparent.sort(function (a, b) { return b.distSq - a.distSq; });
      return { opaque: opaque, transparent: transparent };
    }

    // ------------------------------------------------------------------------
    // F. POINTER ORBIT, WHEEL ZOOM, 2-FINGER PINCH-TO-ZOOM & UI EVENTS
    // ------------------------------------------------------------------------
    var ptr = { active: false, id: null, type: 'mouse', sx: 0, sy: 0, lx: 0, ly: 0, moved: 0, captured: false, dragging: false };
    var activeTouches = {};
    var pinchDistStart = 0;
    var pinchZoomStart = 1.0;

    function getTouchIds() { return Object.keys(activeTouches); }
    function computePinchDist(ids) {
      var a = activeTouches[ids[0]], b = activeTouches[ids[1]];
      return (a && b) ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    }

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.pointerType === 'touch') {
        activeTouches[e.pointerId] = { x: e.clientX, y: e.clientY };
        var tids = getTouchIds();
        if (tids.length === 2) {
          pinchDistStart = Math.max(12, computePinchDist(tids));
          pinchZoomStart = state.zoomFactor;
          ptr.active = false; ptr.dragging = false;
          canvasHost.classList.remove('rja3d-dragging');
          wrapEl.classList.add('rja3d-interacted');
          return;
        }
      }
      ptr.active = true; ptr.id = e.pointerId; ptr.type = e.pointerType || 'mouse';
      ptr.sx = ptr.lx = e.clientX; ptr.sy = ptr.ly = e.clientY;
      ptr.moved = 0; ptr.captured = false; ptr.dragging = false;
      if (ptr.type !== 'touch' && canvasHost.setPointerCapture) {
        try { canvasHost.setPointerCapture(e.pointerId); ptr.captured = true; } catch (_) {}
      }
    }

    function onPointerMove(e) {
      if (e.pointerType === 'touch' && activeTouches[e.pointerId]) {
        activeTouches[e.pointerId].x = e.clientX;
        activeTouches[e.pointerId].y = e.clientY;
        var tids = getTouchIds();
        if (tids.length >= 2 && pinchDistStart > 0) {
          var curDist = computePinchDist(tids);
          if (curDist > 10) {
            state.zoomFactor = GEO.clamp(pinchZoomStart * (pinchDistStart / curDist), 0.42, 1.45);
            updateCameraGoal(false);
          }
          return;
        }
      }
      if (!ptr.active || e.pointerId !== ptr.id) return;
      var dx = e.clientX - ptr.lx, dy = e.clientY - ptr.ly;
      ptr.moved += Math.hypot(dx, dy);

      if (ptr.type === 'touch' && !ptr.captured) {
        if (Math.abs(e.clientX - ptr.sx) > 7 && Math.abs(e.clientX - ptr.sx) > Math.abs(e.clientY - ptr.sy) * 1.1) {
          ptr.captured = true; ptr.dragging = true;
          canvasHost.classList.add('rja3d-dragging');
          if (canvasHost.setPointerCapture) { try { canvasHost.setPointerCapture(e.pointerId); } catch (_) {} }
        } else if (Math.abs(e.clientY - ptr.sy) > 10 && Math.abs(e.clientY - ptr.sy) > Math.abs(e.clientX - ptr.sx) * 1.2) {
          ptr.active = false; ptr.dragging = false;
          return;
        }
      }

      if (ptr.moved > 5) {
        ptr.dragging = true;
        canvasHost.classList.add('rja3d-dragging');
        wrapEl.classList.add('rja3d-interacted');
      }
      if (ptr.dragging) {
        state.targetYaw -= dx * 0.0092;
        if (ptr.type !== 'touch') {
          state.targetPitch = GEO.clamp(state.targetPitch + dy * 0.0066, -0.58, 0.65);
        }
      }
      ptr.lx = e.clientX; ptr.ly = e.clientY;
    }

    function onPointerEnd(e) {
      if (e.pointerType === 'touch' && activeTouches[e.pointerId]) {
        delete activeTouches[e.pointerId];
        if (getTouchIds().length < 2) pinchDistStart = 0;
      }
      if (!ptr.active || e.pointerId !== ptr.id) return;
      var wasTap = !ptr.dragging && ptr.moved < 8 && e.type === 'pointerup';
      ptr.active = false; ptr.dragging = false;
      canvasHost.classList.remove('rja3d-dragging');
      if (ptr.captured && canvasHost.releasePointerCapture) {
        try { canvasHost.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      ptr.captured = false;
      if (wasTap && e && typeof e.clientX === 'number') {
        var hit = pickOrganAtScreenPos(e.clientX, e.clientY);
        if (hit) {
          var nextId = state.selectedOrganId === hit ? null : hit;
          controller.selectOrgan(nextId, true);
          if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(nextId);
        }
      }
    }

    function onWheelZoom(e) {
      if (!e) return;
      e.preventDefault();
      var step = e.deltaY > 0 ? 1.07 : 0.93;
      state.zoomFactor = GEO.clamp(state.zoomFactor * step, 0.42, 1.45);
      wrapEl.classList.add('rja3d-interacted');
      updateCameraGoal(false);
    }

    function onStopProp(e) { e.stopPropagation(); }
    function onResetClick(e) { e.stopPropagation(); controller.resetCamera(); }
    function onExplodeClick(e) { e.stopPropagation(); controller.toggleExplode(); }
    function onSliceBtnClick(e) {
      e.stopPropagation();
      var next = state.sliceMode === 'off' ? 'axial' : (state.sliceMode === 'axial' ? 'coronal' : 'off');
      controller.setSliceMode(next);
    }
    function onSliceAxisClick(e) {
      e.stopPropagation();
      controller.setSliceMode(state.sliceMode === 'coronal' ? 'axial' : 'coronal');
    }
    function onSliceRangeInput(e) {
      e.stopPropagation();
      controller.setSlicePos((parseFloat(sliceRange.value) || 0) / 100.0);
    }
    function onThermalBtnClick(e) {
      e.stopPropagation();
      if (state.thermalMode === 'cold') controller.triggerReperfusion();
      else controller.setThermalMode('cold');
    }
    function onTxBtnClick(e) { e.stopPropagation(); controller.toggleTransplantView(); }
    function onCalloutBtnClick(e) { e.stopPropagation(); controller.toggleCallouts(); }
    function onLangThClick(e) { e.stopPropagation(); controller.setLanguage('th'); }
    function onLangEnClick(e) { e.stopPropagation(); controller.setLanguage('en'); }
    function onGlassOrganClick(e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-rja3d-organ]') : null;
      if (!btn) return;
      e.stopPropagation();
      var id = btn.getAttribute('data-rja3d-organ');
      var nextId = state.selectedOrganId === id ? null : id;
      controller.selectOrgan(nextId, true);
      if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(nextId);
    }

    canvasHost.addEventListener('pointerdown', onPointerDown);
    canvasHost.addEventListener('pointermove', onPointerMove);
    canvasHost.addEventListener('pointerup', onPointerEnd);
    canvasHost.addEventListener('pointercancel', onPointerEnd);
    canvasHost.addEventListener('wheel', onWheelZoom, { passive: false });
    resetBtn.addEventListener('click', onResetClick);
    explodeBtn.addEventListener('click', onExplodeClick);
    sliceBtn.addEventListener('click', onSliceBtnClick);
    sliceAxisBtn.addEventListener('click', onSliceAxisClick);
    sliceRange.addEventListener('input', onSliceRangeInput);
    thermalBtn.addEventListener('click', onThermalBtnClick);
    txBtn.addEventListener('click', onTxBtnClick);
    calloutBtn.addEventListener('click', onCalloutBtnClick);
    phase2Dock.addEventListener('pointerdown', onStopProp);
    slicePanel.addEventListener('pointerdown', onStopProp);
    langBar.addEventListener('pointerdown', onStopProp);
    btnLangTh.addEventListener('click', onLangThClick);
    btnLangEn.addEventListener('click', onLangEnClick);
    leftColEl.addEventListener('pointerdown', onStopProp);
    rightColEl.addEventListener('pointerdown', onStopProp);
    leftColEl.addEventListener('click', onGlassOrganClick);
    rightColEl.addEventListener('click', onGlassOrganClick);

    // ------------------------------------------------------------------------
    // G. GPU BACKENDS: WEBGPU (COMPUTE 4,096 + WBOIT) & WEBGL2 FALLBACK
    // ------------------------------------------------------------------------
    var rafId = null;
    var backendDestroy = null;
    var resizeObserver = null;
    var onWindowResize = function () { domSize.dirty = true; refreshMetrics(true); };
    global.addEventListener('resize', onWindowResize, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onWindowResize);
      resizeObserver.observe(wrapEl);
    }

    function createFreshCanvas() {
      canvasHost.innerHTML = '';
      var cv = document.createElement('canvas');
      cv.style.cssText = 'display:block;width:100%;height:100%;background:transparent;';
      canvasHost.appendChild(cv);
      return cv;
    }

    async function bootWebGPU(meshes) {
      if (!navigator.gpu) return false;
      var adapter = null;
      try { adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); } catch (_) {}
      if (!adapter) { try { adapter = await navigator.gpu.requestAdapter(); } catch (_) {} }
      if (!adapter) return false;
      var device = null;
      try { device = await adapter.requestDevice(); } catch (_) { return false; }
      if (!device || state.destroyed) return false;

      var format = navigator.gpu.getPreferredCanvasFormat();
      var cv = createFreshCanvas();
      var ctx = cv.getContext('webgpu');
      if (!ctx) return false;
      ctx.configure({ device: device, format: format, alphaMode: 'premultiplied' });

      device.pushErrorScope('validation');
      var envMod = device.createShaderModule({ code: SHADERS.WGSL_MUSEUM_ENV });
      var aMod = device.createShaderModule({ code: SHADERS.WGSL_ANATOMY });
      var compMod = device.createShaderModule({ code: SHADERS.WGSL_WBOIT_COMPOSITE });
      var csMod = device.createShaderModule({ code: SHADERS.WGSL_COMPUTE_PHOTONS });
      var pMod = device.createShaderModule({ code: SHADERS.WGSL_PARTICLES });

      var mods = [envMod, aMod, compMod, csMod, pMod];
      for (var mi = 0; mi < mods.length; mi++) {
        if (typeof mods[mi].getCompilationInfo === 'function') {
          var ci = await mods[mi].getCompilationInfo();
          if (ci && ci.messages && ci.messages.some(function (m) { return m.type === 'error'; })) {
            await device.popErrorScope();
            return false;
          }
        }
      }

      var sceneBgl = device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
      });
      var objBgl = device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
      });
      var pipeLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, objBgl] });
      var pLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl] });

      var vLayout = [{
        arrayStride: 32,
        attributes: [
          { shaderLocation: 0, offset: 0, format: 'float32x3' },
          { shaderLocation: 1, offset: 12, format: 'float32x3' },
          { shaderLocation: 2, offset: 24, format: 'float32x2' }
        ]
      }];
      var premulBlend = {
        color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
        alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
      };

      // Pass 0: Museum Environment
      var envPipe = await device.createRenderPipelineAsync({
        layout: pLayout,
        vertex: { module: envMod, entryPoint: 'vs_env', buffers: [] },
        fragment: { module: envMod, entryPoint: 'fs_env', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' }
      });

      // Pass 1: Opaque Multi-Part Organs & Plinth
      var opPipe = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: aMod, entryPoint: 'vs_main', buffers: vLayout },
        fragment: { module: aMod, entryPoint: 'fs_main', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' }
      });

      // Fallback Alpha-Blended Transparency Pipeline
      var trPipe = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: aMod, entryPoint: 'vs_main', buffers: vLayout },
        fragment: { module: aMod, entryPoint: 'fs_main', targets: [{ format: format, blend: premulBlend }] },
        primitive: { topology: 'triangle-list', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }
      });

      // Phase 3: Compute Pipeline for 4,096 Bio-Photons on GPU
      var computeBgl = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
          { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
          { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
          { binding: 3, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }
        ]
      });
      var computePipe = await device.createComputePipelineAsync({
        layout: device.createPipelineLayout({ bindGroupLayouts: [computeBgl] }),
        compute: { module: csMod, entryPoint: 'cs_photons' }
      });

      // Phase 3: Instanced Bokeh Particle Pipeline (reads Compute Output directly as Vertex Buffer!)
      var pPipe = await device.createRenderPipelineAsync({
        layout: pLayout,
        vertex: {
          module: pMod,
          entryPoint: 'vs_p',
          buffers: [
            { arrayStride: 8, stepMode: 'vertex', attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }] },
            {
              arrayStride: 32,
              stepMode: 'instance',
              attributes: [
                { shaderLocation: 1, offset: 0, format: 'float32x4' },
                { shaderLocation: 2, offset: 16, format: 'float32x4' }
              ]
            }
          ]
        },
        fragment: { module: pMod, entryPoint: 'fs_p', targets: [{ format: format, blend: premulBlend }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' }
      });

      var baseErr = await device.popErrorScope();
      if (baseErr || state.destroyed) return false;

      // Phase 3: Weighted Blended Order-Independent Transparency (WBOIT) Pipelines (Validated separately)
      var wboitEnabled = false;
      var wboitPipe = null;
      var wboitCompBgl = null;
      var wboitCompPipe = null;
      try {
        device.pushErrorScope('validation');
        wboitPipe = await device.createRenderPipelineAsync({
          layout: pipeLayout,
          vertex: { module: aMod, entryPoint: 'vs_main', buffers: vLayout },
          fragment: {
            module: aMod,
            entryPoint: 'fs_wboit',
            targets: [
              {
                format: 'rgba16float',
                blend: {
                  color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
                  alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' }
                }
              },
              {
                format: 'rgba8unorm',
                blend: {
                  color: { srcFactor: 'zero', dstFactor: 'one-minus-src', operation: 'add' },
                  alpha: { srcFactor: 'zero', dstFactor: 'one-minus-src', operation: 'add' }
                }
              }
            ]
          },
          primitive: { topology: 'triangle-list', cullMode: 'none' },
          depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }
        });

        wboitCompBgl = device.createBindGroupLayout({
          entries: [
            { binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'unfilterable-float' } },
            { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'unfilterable-float' } }
          ]
        });

        wboitCompPipe = await device.createRenderPipelineAsync({
          layout: device.createPipelineLayout({ bindGroupLayouts: [wboitCompBgl] }),
          vertex: { module: compMod, entryPoint: 'vs_comp', buffers: [] },
          fragment: { module: compMod, entryPoint: 'fs_comp', targets: [{ format: format, blend: premulBlend }] },
          primitive: { topology: 'triangle-list', cullMode: 'none' },
          depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' }
        });

        var wboitErr = await device.popErrorScope();
        if (!wboitErr) wboitEnabled = true;
      } catch (_) {
        wboitEnabled = false;
      }

      // Create Uniform & Compute Storage Buffers
      var sceneBuf = device.createBuffer({ size: 192, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var sceneBg = device.createBindGroup({ layout: sceneBgl, entries: [{ binding: 0, resource: { buffer: sceneBuf } }] });

      var quadBuf = device.createBuffer({ size: QUAD_CORNERS.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(quadBuf, 0, QUAD_CORNERS);

      var splineData = GEO.buildSplineLutData();
      var seedData = GEO.buildComputeSeedData(COMPUTE_PHOTON_COUNT);
      var computeUniformBuf = device.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var splineLutBuf = device.createBuffer({ size: splineData.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      var seedBuf = device.createBuffer({ size: seedData.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      var particleOutBuf = device.createBuffer({
        size: COMPUTE_PHOTON_COUNT * 32,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX
      });
      device.queue.writeBuffer(splineLutBuf, 0, splineData);
      device.queue.writeBuffer(seedBuf, 0, seedData);

      var computeBg = device.createBindGroup({
        layout: computeBgl,
        entries: [
          { binding: 0, resource: { buffer: computeUniformBuf } },
          { binding: 1, resource: { buffer: splineLutBuf } },
          { binding: 2, resource: { buffer: seedBuf } },
          { binding: 3, resource: { buffer: particleOutBuf } }
        ]
      });

      // Upload all 14 multi-part meshes
      var gpuMeshes = {};
      Object.keys(meshes).forEach(function (k) {
        var m = meshes[k];
        var vB = device.createBuffer({ size: m.vertices.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(vB, 0, m.vertices);
        var iB = device.createBuffer({ size: m.indices.byteLength, usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(iB, 0, m.indices);
        var uB = device.createBuffer({ size: 160, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        gpuMeshes[k] = {
          vB: vB, iB: iB, count: m.indexCount, uB: uB,
          bg: device.createBindGroup({ layout: objBgl, entries: [{ binding: 0, resource: { buffer: uB } }] }),
          uArr: new Float32Array(40)
        };
      });

      var depthTex = null, wboitAccumTex = null, wboitRevealTex = null, wboitCompBg = null;
      var rtW = 0, rtH = 0;

      function ensureRenderTargets(w, h) {
        var tw = Math.max(1, w), th = Math.max(1, h);
        if (depthTex && rtW === tw && rtH === th) return;
        if (depthTex) { try { depthTex.destroy(); } catch (_) {} }
        if (wboitAccumTex) { try { wboitAccumTex.destroy(); } catch (_) {} }
        if (wboitRevealTex) { try { wboitRevealTex.destroy(); } catch (_) {} }
        rtW = tw; rtH = th;
        depthTex = device.createTexture({
          size: [rtW, rtH, 1],
          format: 'depth24plus',
          usage: GPUTextureUsage.RENDER_ATTACHMENT
        });
        if (wboitEnabled && wboitCompBgl) {
          wboitAccumTex = device.createTexture({
            size: [rtW, rtH, 1],
            format: 'rgba16float',
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
          });
          wboitRevealTex = device.createTexture({
            size: [rtW, rtH, 1],
            format: 'rgba8unorm',
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
          });
          wboitCompBg = device.createBindGroup({
            layout: wboitCompBgl,
            entries: [
              { binding: 0, resource: wboitAccumTex.createView() },
              { binding: 1, resource: wboitRevealTex.createView() }
            ]
          });
        }
      }

      function syncSize() {
        var dim = refreshMetrics(false);
        var dpr = Math.min(global.devicePixelRatio || 1, 2);
        var nw = Math.max(120, Math.round(dim.w * dpr));
        var nh = Math.max(240, Math.round(dim.h * dpr));
        if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; }
        ensureRenderTargets(cv.width, cv.height);
      }
      syncSize();

      state.backend = 'webgpu';
      state.usesCompute = true;
      state.usesWboit = wboitEnabled;

      var sceneArr = new Float32Array(48);
      var computeArr = new Float32Array(16);
      var workgroupCount = Math.ceil(COMPUTE_PHOTON_COUNT / 64);
      var lastTs = performance.now();

      backendDestroy = function () {
        if (depthTex) { try { depthTex.destroy(); } catch (_) {} depthTex = null; }
        if (wboitAccumTex) { try { wboitAccumTex.destroy(); } catch (_) {} wboitAccumTex = null; }
        if (wboitRevealTex) { try { wboitRevealTex.destroy(); } catch (_) {} wboitRevealTex = null; }
        [sceneBuf, quadBuf, computeUniformBuf, splineLutBuf, seedBuf, particleOutBuf].forEach(function (b) {
          try { b.destroy(); } catch (_) {}
        });
        Object.keys(gpuMeshes).forEach(function (k) {
          try { gpuMeshes[k].vB.destroy(); gpuMeshes[k].iB.destroy(); gpuMeshes[k].uB.destroy(); } catch (_) {}
        });
      };

      function writeObj(it) {
        var gm = gpuMeshes[it.key];
        gm.uArr.set(it.model, 0);
        gm.uArr.set(it.baseColor, 16);
        gm.uArr.set(it.rimColor, 20);
        gm.uArr.set(it.params, 24);
        gm.uArr.set(it.animMeta, 28);
        gm.uArr.set(it.fxMeta, 32);
        device.queue.writeBuffer(gm.uB, 0, gm.uArr);
      }

      function frame(now) {
        if (state.destroyed) return;
        rafId = requestAnimationFrame(frame);
        if (document.hidden) return;
        syncSize();

        var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
        lastTs = now;
        var t = now * 0.001;

        stepSim(dt, t);
        var cam = getCameraBasis();
        var asp = cv.width / Math.max(1, cv.height);
        var vp = GEO.mat4Multiply(GEO.mat4Perspective(FOV_RAD, asp, 0.1, 24.0, true), GEO.mat4LookAt(cam.eye, cam.target, [0, 1, 0]));

        // Update 3D-to-2D Projected Callout Labels
        updateProjectedCallouts(vp, domSize.w, domSize.h);

        // Pack SceneUniforms (192 bytes)
        sceneArr.set(vp, 0);
        sceneArr[16] = cam.eye[0]; sceneArr[17] = cam.eye[1]; sceneArr[18] = cam.eye[2]; sceneArr[19] = t;
        sceneArr[20] = 0.55; sceneArr[21] = 0.88; sceneArr[22] = 0.65; sceneArr[23] = state.isDark ? 1.0 : 0.0;
        sceneArr[24] = state.scanY; sceneArr[25] = state.scanBlend; sceneArr[26] = state.domeMood === 'peach' ? 1.0 : 0.0; sceneArr[27] = asp;
        sceneArr[28] = cam.right[0]; sceneArr[29] = cam.right[1]; sceneArr[30] = cam.right[2]; sceneArr[31] = TAN_HALF_Y;
        sceneArr[32] = cam.up[0]; sceneArr[33] = cam.up[1]; sceneArr[34] = cam.up[2]; sceneArr[35] = 0.0;
        sceneArr[36] = cam.fwd[0]; sceneArr[37] = cam.fwd[1]; sceneArr[38] = cam.fwd[2]; sceneArr[39] = 0.0;
        var isSlicing = state.sliceMode !== 'off';
        var isCoronal = state.sliceMode === 'coronal';
        sceneArr[40] = isSlicing ? 1.0 : 0.0;
        sceneArr[41] = isCoronal ? 1.0 : 0.0;
        sceneArr[42] = isCoronal ? state.slicePosZ : state.slicePosY;
        sceneArr[43] = state.transplantBlend;
        sceneArr[44] = state.coldBlend;
        sceneArr[45] = state.reperfY;
        sceneArr[46] = state.reperfActive;
        sceneArr[47] = state.physioTime;
        device.queue.writeBuffer(sceneBuf, 0, sceneArr);

        // Pack ComputeParams (64 bytes) for 4,096 GPU Bio-Photons
        var selObj = GEO.resolveOrgan(state.selectedOrganId);
        var expOff = selObj ? getOrganExplodeOffset(selObj) : [0, 0, 0];
        var beatCyc = (state.physioTime * 1.20) % 1.0;
        var systoleBoost = 1.0 + 0.68 * Math.exp(-Math.pow((beatCyc - 0.16) / 0.075, 2)) * (1.0 - state.coldBlend * 0.85);
        var flowRate = GEO.lerp(1.0, 0.16, state.coldBlend);
        var breathPhase = 0.5 - 0.5 * Math.cos(state.physioTime * 1.63);

        computeArr[0] = t; computeArr[1] = state.physioTime; computeArr[2] = selObj ? selObj.animType : 0.0; computeArr[3] = state.isDark ? 1.0 : 0.0;
        computeArr[4] = state.photonsEnabled ? 1.0 : 0.0; computeArr[5] = state.coldBlend; computeArr[6] = state.reperfActive; computeArr[7] = state.transplantBlend;
        computeArr[8] = expOff[0]; computeArr[9] = expOff[1]; computeArr[10] = expOff[2]; computeArr[11] = COMPUTE_PHOTON_COUNT;
        computeArr[12] = systoleBoost; computeArr[13] = flowRate; computeArr[14] = breathPhase; computeArr[15] = 0.0;
        device.queue.writeBuffer(computeUniformBuf, 0, computeArr);

        var list = buildRenderItems(t, cam);
        list.opaque.forEach(writeObj);
        list.transparent.forEach(writeObj);

        try {
          var cTex = ctx.getCurrentTexture();
          ensureRenderTargets(cTex.width, cTex.height);
          var cView = cTex.createView();
          var dView = depthTex.createView();
          var enc = device.createCommandEncoder();

          // Compute Pass: Update all 4,096 Bio-Photons on GPU
          var cPass = enc.beginComputePass();
          cPass.setPipeline(computePipe);
          cPass.setBindGroup(0, computeBg);
          cPass.dispatchWorkgroups(workgroupCount);
          cPass.end();

          // Render Pass A: Museum Environment + Opaque Multi-Part Organs
          var passA = enc.beginRenderPass({
            colorAttachments: [{
              view: cView,
              loadOp: 'clear',
              storeOp: 'store',
              clearValue: { r: 0, g: 0, b: 0, a: state.showMuseumEnv ? 1 : 0 }
            }],
            depthStencilAttachment: {
              view: dView,
              depthClearValue: 1.0,
              depthLoadOp: 'clear',
              depthStoreOp: 'store'
            }
          });
          passA.setBindGroup(0, sceneBg);
          if (state.showMuseumEnv) {
            passA.setPipeline(envPipe);
            passA.draw(3, 1, 0, 0);
          }
          passA.setPipeline(opPipe);
          list.opaque.forEach(function (it) {
            var gm = gpuMeshes[it.key];
            passA.setBindGroup(1, gm.bg);
            passA.setVertexBuffer(0, gm.vB);
            passA.setIndexBuffer(gm.iB, 'uint32');
            passA.drawIndexed(gm.count);
          });

          if (wboitEnabled && wboitCompBg) {
            passA.end();

            // Render Pass B: WBOIT Accumulation & Revealage (Order-Independent Transparency)
            var passB = enc.beginRenderPass({
              colorAttachments: [
                { view: wboitAccumTex.createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 0, g: 0, b: 0, a: 0 } },
                { view: wboitRevealTex.createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 1, g: 1, b: 1, a: 1 } }
              ],
              depthStencilAttachment: {
                view: dView,
                depthLoadOp: 'load',
                depthStoreOp: 'store'
              }
            });
            passB.setBindGroup(0, sceneBg);
            passB.setPipeline(wboitPipe);
            list.transparent.forEach(function (it) {
              var gm = gpuMeshes[it.key];
              passB.setBindGroup(1, gm.bg);
              passB.setVertexBuffer(0, gm.vB);
              passB.setIndexBuffer(gm.iB, 'uint32');
              passB.drawIndexed(gm.count);
            });
            passB.end();

            // Render Pass C: Resolve WBOIT Composite + Draw 4,096 Compute Bokeh Bio-Photons
            var passC = enc.beginRenderPass({
              colorAttachments: [{ view: cView, loadOp: 'load', storeOp: 'store' }],
              depthStencilAttachment: { view: dView, depthLoadOp: 'load', depthStoreOp: 'store' }
            });
            passC.setPipeline(wboitCompPipe);
            passC.setBindGroup(0, wboitCompBg);
            passC.draw(3, 1, 0, 0);

            if (state.photonsEnabled) {
              passC.setBindGroup(0, sceneBg);
              passC.setPipeline(pPipe);
              passC.setVertexBuffer(0, quadBuf);
              passC.setVertexBuffer(1, particleOutBuf);
              passC.draw(6, COMPUTE_PHOTON_COUNT, 0, 0);
            }
            passC.end();
          } else {
            // Single-Pass Alpha Blend Fallback (if WBOIT unsupported)
            passA.setPipeline(trPipe);
            list.transparent.forEach(function (it) {
              var gm = gpuMeshes[it.key];
              passA.setBindGroup(1, gm.bg);
              passA.setVertexBuffer(0, gm.vB);
              passA.setIndexBuffer(gm.iB, 'uint32');
              passA.drawIndexed(gm.count);
            });
            if (state.photonsEnabled) {
              passA.setPipeline(pPipe);
              passA.setVertexBuffer(0, quadBuf);
              passA.setVertexBuffer(1, particleOutBuf);
              passA.draw(6, COMPUTE_PHOTON_COUNT, 0, 0);
            }
            passA.end();
          }

          device.queue.submit([enc.finish()]);
        } catch (_) {}
      }

      rafId = requestAnimationFrame(frame);
      if (typeof options.onEngineReady === 'function') {
        options.onEngineReady({
          backend: 'webgpu',
          compute: true,
          wboit: wboitEnabled,
          particleCount: COMPUTE_PHOTON_COUNT
        });
      }
      return true;
    }

    function bootWebGL2(meshes) {
      var cv = createFreshCanvas();
      var gl = cv.getContext('webgl2', {
        antialias: true, alpha: true, depth: true,
        premultipliedAlpha: true, powerPreference: 'high-performance'
      });
      if (!gl) return false;

      function comp(type, src) {
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'GLSL error');
        return s;
      }
      function link(vsS, fsS) {
        var vs = comp(gl.VERTEX_SHADER, vsS), fs = comp(gl.FRAGMENT_SHADER, fsS);
        var p = gl.createProgram();
        gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
        gl.deleteShader(vs); gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'GLSL link error');
        return p;
      }

      var envProg = link(SHADERS.GLSL_ENV_VS, SHADERS.GLSL_ENV_FS);
      var prog = link(SHADERS.GLSL_VS, SHADERS.GLSL_FS);
      var pProg = link(SHADERS.GLSL_P_VS, SHADERS.GLSL_P_FS);

      var envLocs = {
        uCamPosTime: gl.getUniformLocation(envProg, 'uCamPosTime'),
        uLightDirMode: gl.getUniformLocation(envProg, 'uLightDirMode'),
        uScanParams: gl.getUniformLocation(envProg, 'uScanParams'),
        uCamRight: gl.getUniformLocation(envProg, 'uCamRight'),
        uCamUp: gl.getUniformLocation(envProg, 'uCamUp'),
        uCamFwd: gl.getUniformLocation(envProg, 'uCamFwd'),
        uThermalParams: gl.getUniformLocation(envProg, 'uThermalParams')
      };
      var envVao = gl.createVertexArray();

      var locs = {
        uViewProj: gl.getUniformLocation(prog, 'uViewProj'),
        uModel: gl.getUniformLocation(prog, 'uModel'),
        uCamPosTime: gl.getUniformLocation(prog, 'uCamPosTime'),
        uLightDirMode: gl.getUniformLocation(prog, 'uLightDirMode'),
        uScanParams: gl.getUniformLocation(prog, 'uScanParams'),
        uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
        uRimColor: gl.getUniformLocation(prog, 'uRimColor'),
        uParams: gl.getUniformLocation(prog, 'uParams'),
        uAnimMeta: gl.getUniformLocation(prog, 'uAnimMeta'),
        uFxMeta: gl.getUniformLocation(prog, 'uFxMeta'),
        uClipParams: gl.getUniformLocation(prog, 'uClipParams'),
        uThermalParams: gl.getUniformLocation(prog, 'uThermalParams')
      };
      var pLocs = {
        uViewProj: gl.getUniformLocation(pProg, 'uViewProj'),
        uCamRight: gl.getUniformLocation(pProg, 'uCamRight'),
        uCamUp: gl.getUniformLocation(pProg, 'uCamUp')
      };

      var glMeshes = {};
      Object.keys(meshes).forEach(function (k) {
        var m = meshes[k], vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        var vb = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
        gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
        var ib = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        glMeshes[k] = { vao: vao, vb: vb, ib: ib, count: m.indexCount };
      });

      var pVao = gl.createVertexArray();
      gl.bindVertexArray(pVao);
      var qVb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qVb);
      gl.bufferData(gl.ARRAY_BUFFER, QUAD_CORNERS, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); gl.vertexAttribDivisor(0, 0);
      var iVb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, iVb);
      gl.bufferData(gl.ARRAY_BUFFER, glPhotonInstanceData.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);

      function syncSize() {
        var dim = refreshMetrics(false);
        var dpr = Math.min(global.devicePixelRatio || 1, 2);
        var nw = Math.max(120, Math.round(dim.w * dpr));
        var nh = Math.max(240, Math.round(dim.h * dpr));
        if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; gl.viewport(0, 0, nw, nh); }
      }
      syncSize();

      state.backend = 'webgl2';
      state.usesCompute = false;
      state.usesWboit = false;

      backendDestroy = function () {
        try {
          gl.deleteProgram(envProg); gl.deleteProgram(prog); gl.deleteProgram(pProg);
          gl.deleteVertexArray(envVao); gl.deleteVertexArray(pVao);
          gl.deleteBuffer(qVb); gl.deleteBuffer(iVb);
          Object.keys(glMeshes).forEach(function (k) {
            gl.deleteVertexArray(glMeshes[k].vao);
            gl.deleteBuffer(glMeshes[k].vb);
            gl.deleteBuffer(glMeshes[k].ib);
          });
        } catch (_) {}
      };

      var lastTs = performance.now();
      function frame(now) {
        if (state.destroyed) return;
        rafId = requestAnimationFrame(frame);
        if (document.hidden) return;
        syncSize();

        var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
        lastTs = now;
        var t = now * 0.001;

        stepSim(dt, t);
        var cam = getCameraBasis();
        var asp = cv.width / Math.max(1, cv.height);
        var vp = GEO.mat4Multiply(GEO.mat4Perspective(FOV_RAD, asp, 0.1, 24.0, false), GEO.mat4LookAt(cam.eye, cam.target, [0, 1, 0]));

        updateProjectedCallouts(vp, domSize.w, domSize.h);

        gl.clearColor(0, 0, 0, state.showMuseumEnv ? 1 : 0);
        gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        if (state.showMuseumEnv) {
          gl.useProgram(envProg);
          gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.depthFunc(gl.ALWAYS);
          gl.uniform4f(envLocs.uCamPosTime, cam.eye[0], cam.eye[1], cam.eye[2], t);
          gl.uniform4f(envLocs.uLightDirMode, 0.55, 0.88, 0.65, state.isDark ? 1.0 : 0.0);
          gl.uniform4f(envLocs.uScanParams, state.scanY, state.scanBlend, state.domeMood === 'peach' ? 1.0 : 0.0, asp);
          gl.uniform4f(envLocs.uCamRight, cam.right[0], cam.right[1], cam.right[2], TAN_HALF_Y);
          gl.uniform4f(envLocs.uCamUp, cam.up[0], cam.up[1], cam.up[2], 0.0);
          gl.uniform4f(envLocs.uCamFwd, cam.fwd[0], cam.fwd[1], cam.fwd[2], 0.0);
          gl.uniform4f(envLocs.uThermalParams, state.coldBlend, state.reperfY, state.reperfActive, state.physioTime);
          gl.bindVertexArray(envVao);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        var isSlicingGL = state.sliceMode !== 'off';
        var isCoronalGL = state.sliceMode === 'coronal';
        gl.depthFunc(gl.LESS);
        if (isSlicingGL) gl.disable(gl.CULL_FACE);
        else { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); }
        gl.frontFace(gl.CCW);
        gl.depthMask(true);

        gl.useProgram(prog);
        gl.uniformMatrix4fv(locs.uViewProj, false, vp);
        gl.uniform4f(locs.uCamPosTime, cam.eye[0], cam.eye[1], cam.eye[2], t);
        gl.uniform4f(locs.uLightDirMode, 0.55, 0.88, 0.65, state.isDark ? 1.0 : 0.0);
        gl.uniform4f(locs.uScanParams, state.scanY, state.scanBlend, 0, 0);
        gl.uniform4f(locs.uClipParams, isSlicingGL ? 1.0 : 0.0, isCoronalGL ? 1.0 : 0.0, isCoronalGL ? state.slicePosZ : state.slicePosY, state.transplantBlend);
        gl.uniform4f(locs.uThermalParams, state.coldBlend, state.reperfY, state.reperfActive, state.physioTime);

        var list = buildRenderItems(t, cam);
        gl.disable(gl.BLEND); gl.depthMask(true);
        list.opaque.forEach(function (it) {
          var gm = glMeshes[it.key];
          gl.uniformMatrix4fv(locs.uModel, false, it.model); gl.uniform4fv(locs.uBaseColor, it.baseColor);
          gl.uniform4fv(locs.uRimColor, it.rimColor); gl.uniform4fv(locs.uParams, it.params);
          gl.uniform4fv(locs.uAnimMeta, it.animMeta); gl.uniform4fv(locs.uFxMeta, it.fxMeta);
          gl.bindVertexArray(gm.vao); gl.drawElements(gl.TRIANGLES, gm.count, gl.UNSIGNED_INT, 0);
        });

        gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        list.transparent.forEach(function (it) {
          var gm = glMeshes[it.key];
          gl.uniformMatrix4fv(locs.uModel, false, it.model); gl.uniform4fv(locs.uBaseColor, it.baseColor);
          gl.uniform4fv(locs.uRimColor, it.rimColor); gl.uniform4fv(locs.uParams, it.params);
          gl.uniform4fv(locs.uAnimMeta, it.animMeta); gl.uniform4fv(locs.uFxMeta, it.fxMeta);
          gl.bindVertexArray(gm.vao); gl.drawElements(gl.TRIANGLES, gm.count, gl.UNSIGNED_INT, 0);
        });

        if (state.photonsEnabled) {
          gl.useProgram(pProg);
          gl.disable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL); gl.depthMask(false);
          gl.uniformMatrix4fv(pLocs.uViewProj, false, vp);
          gl.uniform3f(pLocs.uCamRight, cam.right[0], cam.right[1], cam.right[2]);
          gl.uniform3f(pLocs.uCamUp, cam.up[0], cam.up[1], cam.up[2]);
          gl.bindBuffer(gl.ARRAY_BUFFER, iVb);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, glPhotonInstanceData);
          gl.bindVertexArray(pVao);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, GL_PHOTON_COUNT);
          gl.enable(gl.CULL_FACE);
        }
        gl.depthMask(true);
        gl.bindVertexArray(null);
      }

      rafId = requestAnimationFrame(frame);
      if (typeof options.onEngineReady === 'function') {
        options.onEngineReady({
          backend: 'webgl2',
          compute: false,
          wboit: false,
          particleCount: GL_PHOTON_COUNT
        });
      }
      return true;
    }

    // ------------------------------------------------------------------------
    // H. PUBLIC CONTROLLER API (100% BACKWARD COMPATIBLE + PHASE 3 EXTENSIONS)
    // ------------------------------------------------------------------------
    var controller = {
      selectOrgan: function (id, alignCamera) {
        var found = GEO.resolveOrgan(id);
        state.selectedOrganId = found ? found.id : null;
        updateCameraGoal(alignCamera !== false);
        syncControlsUi();
      },
      setLanguage: function (lang) {
        state.lang = lang === 'en' ? 'en' : 'th';
        syncControlsUi();
        if (typeof options.onLanguageChange === 'function') options.onLanguageChange(state.lang);
      },
      getLanguage: function () { return state.lang; },
      setSoloMode: function (bool) {
        state.isSoloMode = Boolean(bool);
        if (state.isSoloMode && !state.selectedOrganId) state.selectedOrganId = 'heart';
        updateCameraGoal(false);
        syncControlsUi();
      },
      setExplode: function (ratio) {
        state.targetExplode = GEO.clamp(Number(ratio) || 0.0, 0.0, 1.0);
        updateCameraGoal(false);
        syncControlsUi();
        return state.targetExplode;
      },
      toggleExplode: function () { return controller.setExplode(state.targetExplode > 0.1 ? 0.0 : 1.0); },
      getExplode: function () { return state.targetExplode; },
      setSliceMode: function (mode) {
        state.sliceMode = (mode === 'axial' || mode === 'coronal') ? mode : 'off';
        syncControlsUi();
        return state.sliceMode;
      },
      setSlicePos: function (val) {
        var n = Number(val);
        if (!isFinite(n)) return;
        if (state.sliceMode === 'coronal') state.slicePosZ = GEO.clamp(n, -0.28, 0.30);
        else state.slicePosY = GEO.clamp(n, -1.10, 1.65);
        syncControlsUi();
      },
      getSliceState: function () { return { mode: state.sliceMode, posY: state.slicePosY, posZ: state.slicePosZ }; },
      setThermalMode: function (mode) {
        if (mode === 'cold') {
          state.thermalMode = 'cold';
          state.reperfProgress = 1.0;
          state.reperfActive = 0.0;
        } else {
          if (state.thermalMode === 'cold' || state.coldBlend > 0.25) {
            state.thermalMode = 'living';
            state.reperfProgress = 0.0;
            state.reperfY = -1.25;
            state.reperfActive = 0.1;
          } else {
            state.thermalMode = 'living';
          }
        }
        syncControlsUi();
        return state.thermalMode;
      },
      triggerReperfusion: function () {
        state.thermalMode = 'living';
        state.coldBlend = Math.max(state.coldBlend, 0.92);
        state.reperfProgress = 0.0;
        state.reperfY = -1.25;
        state.reperfActive = 0.15;
        syncControlsUi();
        return true;
      },
      getThermalMode: function () { return state.thermalMode; },
      setTransplantView: function (bool) {
        state.transplantView = Boolean(bool);
        syncControlsUi();
        return state.transplantView;
      },
      toggleTransplantView: function () { return controller.setTransplantView(!state.transplantView); },
      getTransplantView: function () { return state.transplantView; },
      setCallouts: function (bool) {
        state.calloutsEnabled = Boolean(bool);
        syncControlsUi();
        return state.calloutsEnabled;
      },
      toggleCallouts: function () { return controller.setCallouts(!state.calloutsEnabled); },
      getCallouts: function () { return state.calloutsEnabled; },
      getAnchorScreenPositions: function () { return lastAnchorPositions.slice(); },
      setZoom: function (factor) {
        state.zoomFactor = GEO.clamp(Number(factor) || 1.0, 0.42, 1.45);
        updateCameraGoal(false);
        return state.zoomFactor;
      },
      zoomBy: function (deltaFactor) { return controller.setZoom(state.zoomFactor * (Number(deltaFactor) || 1.0)); },
      setScanRing: function (bool) { state.scanEnabled = Boolean(bool); },
      setPhotons: function (bool) { state.photonsEnabled = Boolean(bool); },
      setDomeMood: function (mood) { state.domeMood = mood === 'peach' ? 'peach' : 'gallery'; },
      setMuseumEnv: function (bool) { state.showMuseumEnv = Boolean(bool); },
      rotateToBack: function () { state.targetYaw = Math.PI; state.targetPitch = 0.04; },
      resetCamera: function () {
        state.targetYaw = 0.0;
        state.targetPitch = 0.05;
        state.zoomFactor = 1.0;
        updateCameraGoal(false);
      },
      setTheme: function (isDark) {
        state.isDark = Boolean(isDark);
        wrapEl.classList.toggle('rja3d-dark', state.isDark);
      },
      getOrgansData: GEO.cloneOrgansData,
      evalTelemetryWave: GEO.evalTelemetryWave,
      destroy: function () {
        state.destroyed = true;
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        if (typeof backendDestroy === 'function') { backendDestroy(); backendDestroy = null; }
        if (resizeObserver) { try { resizeObserver.disconnect(); } catch (_) {} resizeObserver = null; }
        global.removeEventListener('resize', onWindowResize);
        canvasHost.removeEventListener('pointerdown', onPointerDown);
        canvasHost.removeEventListener('pointermove', onPointerMove);
        canvasHost.removeEventListener('pointerup', onPointerEnd);
        canvasHost.removeEventListener('pointercancel', onPointerEnd);
        canvasHost.removeEventListener('wheel', onWheelZoom);
        resetBtn.removeEventListener('click', onResetClick);
        explodeBtn.removeEventListener('click', onExplodeClick);
        sliceBtn.removeEventListener('click', onSliceBtnClick);
        sliceAxisBtn.removeEventListener('click', onSliceAxisClick);
        sliceRange.removeEventListener('input', onSliceRangeInput);
        thermalBtn.removeEventListener('click', onThermalBtnClick);
        txBtn.removeEventListener('click', onTxBtnClick);
        calloutBtn.removeEventListener('click', onCalloutBtnClick);
        phase2Dock.removeEventListener('pointerdown', onStopProp);
        slicePanel.removeEventListener('pointerdown', onStopProp);
        langBar.removeEventListener('pointerdown', onStopProp);
        btnLangTh.removeEventListener('click', onLangThClick);
        btnLangEn.removeEventListener('click', onLangEnClick);
        leftColEl.removeEventListener('pointerdown', onStopProp);
        rightColEl.removeEventListener('pointerdown', onStopProp);
        leftColEl.removeEventListener('click', onGlassOrganClick);
        rightColEl.removeEventListener('click', onGlassOrganClick);
        hostEl.innerHTML = '';
      }
    };

    // ------------------------------------------------------------------------
    // I. BOOT GPU ENGINE ASYNCHRONOUSLY (WEBGPU FIRST -> WEBGL2 FALLBACK)
    // ------------------------------------------------------------------------
    refreshMetrics(true);
    state.camDist = state.targetCamDist;
    state.lookAt = state.targetLookAt.slice();

    (async function () {
      var meshes = GEO.buildAllMeshes();
      var started = false;
      try { started = await bootWebGPU(meshes); } catch (_) { started = false; }
      if (!started && !state.destroyed) {
        try { started = bootWebGL2(meshes); } catch (_) { started = false; }
      }
      if (!started && !state.destroyed) {
        hudBottom.style.display = 'none';
        resetBtn.style.display = 'none';
        phase2Dock.style.display = 'none';
        slicePanel.style.display = 'none';
        langBar.style.display = 'none';
        leftColEl.style.display = 'none';
        rightColEl.style.display = 'none';
        calloutLayer.style.display = 'none';
        var fb = document.createElement('div');
        fb.className = 'rja3d-fallback';
        fb.textContent = 'อุปกรณ์นี้ไม่รองรับการเรนเดอร์ 3 มิติ (WebGPU / WebGL2)';
        wrapEl.appendChild(fb);
        if (typeof options.onEngineReady === 'function') {
          options.onEngineReady({ backend: 'unsupported', compute: false, wboit: false, particleCount: 0 });
        }
      }
    })();

    return controller;
  }

  global.RJCLOUD_ANATOMY_3D = {
    version: '5.3.0-phase3-webgpu-compute-wboit-callouts',
    mount: mount,
    getOrgansData: function () { var g = getGeo(); return g ? g.cloneOrgansData() : []; },
    evalTelemetryWave: function (id, t) { var g = getGeo(); return g ? g.evalTelemetryWave(id, t) : 0; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
