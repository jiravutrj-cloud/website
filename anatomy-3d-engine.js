/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy Engine (v6.2 — Module 3/3: Core Runtime)
 * File: anatomy-3d-engine.js (Protected Production Module • Zero Placeholders)
 * License: Educational & Public Health Information Use Only. Unauthorized copying,
 *          3D canvas scraping, shader extraction, reverse engineering, or commercial use is prohibited.
 *
 * Key v6.2 Upgrades:
 *  1. Official Rajavithi Hospital IP Protection Layer:
 *     - Embedded COPYRIGHT_META + Authorized Domain Check (`GEO.verifyAuthorizedHost()`)
 *     - Anti-Ripping Right-Click / Drag-Save Guard on 3D WebGPU / WebGL2 / 2D Canvas
 *     - Official Institutional Console Attribution & Layer-3 2D Safe Watermark
 *  2. 2-Tier Adaptive Auto-Performance Governor:
 *     - Ultra Tier  : 65,536 WebGPU Compute Particles + 3D Divergence-Free Curl Noise + WBOIT
 *     - Smooth Tier : 4,096 WebGPU Compute Particles OR 640 WebGL2 Instanced Particles
 *     - Real-time rolling FPS monitor with hysteresis auto-downgrade / auto-upgrade + manual toggle
 *  3. 3-Layer Anti-Black-Screen Failsafe Architecture (Automatic Runtime Hot-Swap):
 *     - Layer 1: Native WebGPU with Validation / OOM Error Scope, Device-Lost & Frame-Error Guard
 *     - Layer 2: WebGL2 (GLSL ES 3.00) with Compile/Link Guard & `webglcontextlost` Recovery
 *     - Layer 3: Retina 2D Holographic 360° Interactive Fallback (Zero Black-Screen Guarantee)
 *  4. On-Demand Power Management (`pause()` / `resume()` / `isPaused()`):
 *     - True 0% CPU/GPU idle standby when paused (cancels requestAnimationFrame across all 3 layers)
 *     - Instant warm resume without recompiling shaders or rebuilding meshes
 *  5. Frameless Retina Display Presentation & Full Bilingual Support (Thai / English)
 *
 * Requires Module 1 & Module 2 loaded beforehand (async = false):
 *   1. ./anatomy-3d-geometry.js  -> window.__RJA3D_GEO
 *   2. ./anatomy-3d-shaders.js   -> window.__RJA3D_SHADERS
 *   3. ./anatomy-3d-engine.js    -> window.RJCLOUD_ANATOMY_3D
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v6-retina';
  var ipBannerLogged = false;

  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    shortTH: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Anatomy 3D',
    shortEN: '© 2026–2027 Rajavithi Hospital COE in Organ Transplantation • Anatomy 3D',
    license: 'Educational & Public Health Use Only — All Rights Reserved (Copyright Act B.E. 2537)',
    module: 'anatomy-3d-engine.js',
    version: '6.2.1-ip-protected-layout-fix'
  });

  function logIpNoticeOnce() {
    if (ipBannerLogged) return;
    ipBannerLogged = true;
    try {
      if (typeof console !== 'undefined' && console.log) {
        console.log(
          '%c © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี %c Vita-Lumina Anatomy 3D v6.2 — สงวนลิขสิทธิ์ ',
          'background:#0f766e;color:#fff;font-weight:700;padding:3px 7px;border-radius:4px 0 0 4px;',
          'background:#0f172a;color:#5eead4;padding:3px 7px;border-radius:0 4px 4px 0;'
        );
      }
    } catch (_) {}
  }

  function getGeo() { return global.__RJA3D_GEO || null; }
  function getShaders() { return global.__RJA3D_SHADERS || null; }

  // ==========================================================================
  // 1. FRAMELESS RETINA DISPLAY & FROSTED GLASS STYLES (SELF-CONTAINED)
  // ==========================================================================
  function injectEngineStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '.rja3d-wrap{position:relative;width:100%;height:100%;min-height:360px;background:transparent;border:none;outline:none;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Prompt","Anuphan",sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-optical-sizing:auto;}',
      '.rja3d-canvas-host{position:absolute;inset:0;z-index:2;width:100%;height:100%;cursor:grab;background:transparent;border:none;touch-action:pan-y;}',
      '.rja3d-canvas-host.rja3d-dragging{cursor:grabbing;}',
      '.rja3d-canvas-host canvas{display:block;width:100%;height:100%;border:none;outline:none;background:transparent !important;}',
      /* Frameless Orbit Hint — lifted cleanly above bottom controls dock */
      '.rja3d-hud-bottom{position:absolute;left:0;right:0;bottom:38px;z-index:8;display:flex;align-items:center;justify-content:center;pointer-events:none;}',
      '.rja3d-orbit-hint{display:inline-flex;align-items:center;gap:5px;color:#17665f;opacity:0.86;font-size:10.5px;font-weight:700;letter-spacing:0.01em;text-shadow:0 1px 8px rgba(255,255,255,0.94);transition:opacity 0.25s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-orbit-hint{color:#5eead4;text-shadow:0 1px 10px rgba(8,12,20,0.96);}',
      '.rja3d-wrap.rja3d-interacted .rja3d-orbit-hint{opacity:0.54;}',
      /* Reset Camera Pill */
      '.rja3d-reset-btn{position:absolute;right:8px;bottom:5px;z-index:12;width:30px;height:30px;border-radius:9999px;border:none;background:rgba(255,255,255,0.44);backdrop-filter:blur(10px) saturate(145%);-webkit-backdrop-filter:blur(10px) saturate(145%);color:#17665f;opacity:0.90;display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(255,255,255,0.95);transition:opacity 0.18s ease,transform 0.18s ease,color 0.18s ease,background-color 0.18s ease;}',
      '.rja3d-reset-btn:hover{opacity:1;color:#c83357;background:rgba(255,255,255,0.82);transform:scale(1.08);}',
      '.rja3d-reset-btn:active{transform:scale(0.94);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn{background:rgba(16,24,36,0.56);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn:hover{color:#fda4af;background:rgba(28,40,56,0.82);}',
      /* Clinical & Adaptive Performance Controls Dock (Single Non-Wrapping Row) */
      '.rja3d-phase2-dock{position:absolute;left:8px;bottom:5px;z-index:12;display:flex;flex-wrap:nowrap;align-items:center;gap:4px;max-width:calc(100% - 50px);overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;pointer-events:auto;}',
      '.rja3d-phase2-dock::-webkit-scrollbar{display:none;}',
      '.rja3d-p2-btn{flex-shrink:0;white-space:nowrap;height:28px;padding:0 9px;border-radius:9999px;border:1px solid rgba(255,255,255,0.54);background:rgba(255,255,255,0.46);backdrop-filter:blur(12px) saturate(150%);-webkit-backdrop-filter:blur(12px) saturate(150%);color:#133e3a;opacity:0.95;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-family:inherit;font-size:10px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(255,255,255,0.94);box-shadow:0 3px 10px rgba(15,30,50,0.07);transition:opacity 0.18s ease,transform 0.16s ease,color 0.18s ease,background-color 0.18s ease,border-color 0.18s ease;}',
      '.rja3d-p2-btn:active{transform:scale(0.95);}',
      '.rja3d-p2-btn.rja3d-is-exploded,.rja3d-p2-btn.rja3d-p2-rose{background:rgba(200,51,87,0.20);border-color:rgba(200,51,87,0.58);color:#a61b3f;}',
      '.rja3d-p2-btn.rja3d-p2-teal{background:rgba(23,102,95,0.20);border-color:rgba(23,102,95,0.62);color:#0f4c46;}',
      '.rja3d-p2-btn.rja3d-p2-ice{background:rgba(14,165,233,0.22);border-color:rgba(14,165,233,0.65);color:#03598a;}',
      '.rja3d-p2-btn.rja3d-p2-amber{background:rgba(217,119,6,0.18);border-color:rgba(217,119,6,0.55);color:#92400e;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn{background:rgba(16,24,36,0.58);border-color:rgba(255,255,255,0.16);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn:hover,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-is-exploded,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-rose{color:#fda4af;border-color:rgba(253,164,175,0.56);background:rgba(52,24,38,0.78);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-teal{color:#5eead4;border-color:rgba(94,234,212,0.62);background:rgba(16,52,50,0.78);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-ice{color:#7dd3fc;border-color:rgba(125,211,252,0.65);background:rgba(12,44,68,0.78);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-amber{color:#fde68a;border-color:rgba(253,230,138,0.55);background:rgba(58,42,14,0.78);}',
      /* Interactive MRI Slicer Slider */
      '.rja3d-slice-panel{position:absolute;left:8px;bottom:39px;z-index:13;display:none;align-items:center;gap:7px;padding:5px 10px;border-radius:9999px;background:rgba(255,255,255,0.54);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(23,102,95,0.44);box-shadow:0 6px 16px rgba(15,30,50,0.09);color:#0f172a;font-family:inherit;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;pointer-events:auto;max-width:calc(100% - 16px);}',
      '.rja3d-slice-panel.rja3d-slice-open{display:inline-flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-panel{background:rgba(16,24,36,0.66);border-color:rgba(94,234,212,0.45);color:#f8fafc;}',
      '.rja3d-slice-range{width:108px;accent-color:#17665f;cursor:pointer;height:16px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-range{accent-color:#5eead4;}',
      '.rja3d-slice-axis-btn{border:none;border-radius:9999px;padding:3px 8px;background:rgba(23,102,95,0.16);color:#145952;font-family:inherit;font-size:9.5px;font-weight:700;cursor:pointer;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-axis-btn{background:rgba(94,234,212,0.18);color:#5eead4;}',
      /* Bilingual TH / EN + Live Adaptive Performance Telemetry Pill (Top Center) */
      '.rja3d-top-center{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:13;display:inline-flex;align-items:center;gap:6px;pointer-events:none;max-width:calc(100% - 20px);}',
      '.rja3d-lang-bar{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9999px;background:rgba(255,255,255,0.38);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(255,255,255,0.60);box-shadow:0 4px 12px rgba(15,30,50,0.08),inset 0 1px 0 rgba(255,255,255,0.68);pointer-events:auto;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-bar{background:rgba(18,26,38,0.50);border-color:rgba(255,255,255,0.14);box-shadow:0 4px 14px rgba(0,0,0,0.28);}',
      '.rja3d-lang-btn{border:none;border-radius:9999px;padding:3px 9px;background:transparent;color:#334155;font-family:inherit;font-size:10px;font-weight:700;letter-spacing:0.03em;cursor:pointer;transition:background-color 0.18s ease,color 0.18s ease,box-shadow 0.18s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn{color:#cbd5e1;}',
      '.rja3d-lang-btn.rja3d-lang-active{background:rgba(23,102,95,0.90);color:#ffffff;box-shadow:0 2px 6px rgba(23,102,95,0.35);}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn.rja3d-lang-active{background:rgba(94,234,212,0.26);color:#5eead4;box-shadow:inset 0 0 0 1px rgba(94,234,212,0.45);}',
      '.rja3d-perf-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:9999px;background:rgba(255,255,255,0.38);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(255,255,255,0.56);color:#17665f;font-family:"JetBrains Mono","SF Mono",ui-monospace,monospace;font-size:9.5px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:auto;cursor:pointer;transition:background-color 0.18s ease,border-color 0.18s ease;}',
      '.rja3d-perf-pill:hover{background:rgba(255,255,255,0.72);border-color:rgba(23,102,95,0.50);}',
      '.rja3d-wrap.rja3d-dark .rja3d-perf-pill{background:rgba(16,24,36,0.52);border-color:rgba(94,234,212,0.26);color:#5eead4;}',
      '.rja3d-wrap.rja3d-dark .rja3d-perf-pill:hover{background:rgba(24,38,54,0.78);border-color:rgba(94,234,212,0.55);}',
      '.rja3d-perf-dot{width:6px;height:6px;border-radius:9999px;background:#10b981;box-shadow:0 0 6px rgba(16,185,129,0.75);flex-shrink:0;}',
      '.rja3d-perf-pill.rja3d-tier-ultra .rja3d-perf-dot{background:#f59e0b;box-shadow:0 0 8px rgba(245,158,11,0.82);}',
      '.rja3d-perf-pill.rja3d-tier-safe .rja3d-perf-dot{background:#38bdf8;box-shadow:0 0 8px rgba(56,189,248,0.82);}',
      /* Flanking 2-Column Frosted Glass Organ Selector Overlay */
      '.rja3d-organ-col{position:absolute;top:52px;z-index:11;display:flex;flex-direction:column;gap:7px;width:clamp(124px,23%,168px);pointer-events:none;}',
      '.rja3d-organ-col-left{left:10px;}',
      '.rja3d-organ-col-right{right:10px;}',
      '.rja3d-glass-organ-btn{display:flex;align-items:center;gap:7px;width:100%;padding:6px 9px;border-radius:15px;border:1px solid rgba(255,255,255,0.54);background:rgba(255,255,255,0.28);backdrop-filter:blur(12px) saturate(150%);-webkit-backdrop-filter:blur(12px) saturate(150%);box-shadow:0 4px 12px rgba(15,30,50,0.06),inset 0 1px 0 rgba(255,255,255,0.64);color:#0f172a;text-align:left;cursor:pointer;pointer-events:auto;transition:transform 0.18s cubic-bezier(0.22,1,0.36,1),background-color 0.2s ease,border-color 0.2s ease,box-shadow 0.2s ease;}',
      '.rja3d-glass-organ-btn:hover{transform:translateY(-1.5px);background:rgba(255,255,255,0.54);border-color:rgba(23,102,95,0.48);}',
      '.rja3d-glass-organ-btn:active{transform:scale(0.96);}',
      '.rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(23,102,95,0.20);border-color:rgba(23,102,95,0.74);box-shadow:0 6px 16px rgba(23,102,95,0.20),inset 0 1px 0 rgba(255,255,255,0.74);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn{background:rgba(16,24,36,0.36);border-color:rgba(255,255,255,0.14);box-shadow:0 4px 14px rgba(0,0,0,0.28),inset 0 1px 0 rgba(255,255,255,0.09);color:#f8fafc;}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn:hover{background:rgba(26,38,56,0.60);border-color:rgba(94,234,212,0.45);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(24,78,76,0.48);border-color:rgba(94,234,212,0.80);box-shadow:0 0 16px rgba(94,234,212,0.24);}',
      '.rja3d-glass-icon{width:26px;height:26px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;background:rgba(255,255,255,0.48);box-shadow:inset 0 1px 2px rgba(15,30,50,0.10);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-icon{background:rgba(255,255,255,0.08);box-shadow:inset 0 1px 2px rgba(0,0,0,0.35);}',
      '.rja3d-glass-text{min-width:0;line-height:1.18;display:flex;flex-direction:column;}',
      '.rja3d-glass-name{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 6px rgba(255,255,255,0.90);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-name{text-shadow:0 1px 8px rgba(8,12,20,0.94);}',
      '.rja3d-glass-sub{font-size:9px;font-weight:600;color:#17665f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;text-shadow:0 1px 6px rgba(255,255,255,0.90);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-sub{color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.94);}',
      /* 3D-to-2D Projected Clinical Callouts */
      '.rja3d-callout-layer{position:absolute;inset:0;z-index:9;pointer-events:none;overflow:hidden;}',
      '.rja3d-callout-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}',
      '.rja3d-callout-card{position:absolute;left:0;top:0;max-width:176px;padding:5px 9px;border-radius:12px;border:1px solid rgba(255,255,255,0.66);background:rgba(255,255,255,0.56);backdrop-filter:blur(10px) saturate(145%);-webkit-backdrop-filter:blur(10px) saturate(145%);box-shadow:0 6px 18px rgba(15,30,50,0.10);color:#0f172a;line-height:1.22;opacity:0;transform:translate3d(-999px,-999px,0);transition:opacity 0.2s ease;will-change:transform,opacity;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card{background:rgba(14,22,34,0.66);border-color:rgba(94,234,212,0.36);color:#f8fafc;box-shadow:0 6px 18px rgba(0,0,0,0.38);}',
      '.rja3d-callout-title{font-size:10px;font-weight:700;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rja3d-callout-sub{font-size:8.5px;font-weight:600;color:#17665f;display:block;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-sub{color:#5eead4;}',
      '.rja3d-callout-card.rja3d-acc-rose{border-color:rgba(200,51,87,0.55);}.rja3d-callout-card.rja3d-acc-rose .rja3d-callout-sub{color:#b01d44;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-rose .rja3d-callout-sub{color:#fda4af;}',
      '.rja3d-callout-card.rja3d-acc-amber{border-color:rgba(180,83,9,0.48);}.rja3d-callout-card.rja3d-acc-amber .rja3d-callout-sub{color:#9a3412;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-amber .rja3d-callout-sub{color:#fde68a;}',
      '.rja3d-callout-card.rja3d-acc-sky{border-color:rgba(3,105,161,0.48);}.rja3d-callout-card.rja3d-acc-sky .rja3d-callout-sub{color:#03598a;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-sky .rja3d-callout-sub{color:#7dd3fc;}',
      '.rja3d-callout-card.rja3d-acc-violet{border-color:rgba(124,58,237,0.48);}.rja3d-callout-card.rja3d-acc-violet .rja3d-callout-sub{color:#6d28d9;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-violet .rja3d-callout-sub{color:#c4b5fd;}',
      /* Responsive Compact & Micro Breakpoints */
      '.rja3d-wrap.rja3d-compact .rja3d-top-center{top:38px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-perf-pill{display:none;}',
      '.rja3d-wrap.rja3d-compact .rja3d-hud-bottom{top:34px;bottom:auto;}',
      '.rja3d-wrap.rja3d-compact .rja3d-organ-col{top:68px;gap:5px;width:clamp(88px,26%,118px);}',
      '.rja3d-wrap.rja3d-compact .rja3d-organ-col-left{left:6px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-organ-col-right{right:6px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-organ-btn{padding:4px 6px;border-radius:11px;gap:4px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-icon{width:20px;height:20px;font-size:11px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-name{font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-sub{display:none;}',
      '.rja3d-wrap.rja3d-compact .rja3d-p2-btn{height:26px;padding:0 7px;font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-panel{bottom:38px;z-index:15;padding:4px 8px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-range{width:84px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-callout-card{max-width:128px;padding:3px 6px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-callout-sub{display:none;}',
      '.rja3d-wrap.rja3d-micro .rja3d-organ-col{top:64px;gap:4px;width:auto;}',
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
  // 2. ENGINE MOUNT CONTROLLER (v6.2 IP-PROTECTED + ADAPTIVE 2-TIER + 3-LAYER)
  // ==========================================================================
  function mount(options) {
    options = options || {};
    var hostEl = options.hostEl || options.container;
    var GEO = getGeo();
    var SHADERS = getShaders();

    if (!hostEl) {
      throw new Error('RJCLOUD_ANATOMY_3D.mount requires options.hostEl');
    }

    logIpNoticeOnce();
    injectEngineStyles();

    if (!GEO) {
      console.warn('[RJCLOUD_ANATOMY_3D] Missing anatomy-3d-geometry.js.');
      hostEl.innerHTML = '<div class="rja3d-wrap"><div class="rja3d-fallback">กรุณาโหลดไฟล์ anatomy-3d-geometry.js ก่อนเริ่มต้นระบบค่ะ</div></div>';
      return { destroy: function () { hostEl.innerHTML = ''; } };
    }

    if (typeof GEO.verifyAuthorizedHost === 'function') {
      GEO.verifyAuthorizedHost();
    }

    var EIGHT_ORGANS = GEO.EIGHT_ORGANS;
    var CALLOUT_ANCHORS = GEO.CALLOUT_ANCHORS;
    var FOV_RAD = GEO.FOV_RAD;
    var TAN_HALF_Y = GEO.TAN_HALF_Y;
    var QUAD_CORNERS = GEO.QUAD_CORNERS;
    var ULTRA_PHOTON_COUNT = GEO.ULTRA_PHOTON_COUNT || 65536;
    var SMOOTH_PHOTON_COUNT = GEO.SMOOTH_PHOTON_COUNT || 4096;
    var GL_PHOTON_COUNT = GEO.GL_PHOTON_COUNT || 640;
    var CANVAS2D_PHOTON_COUNT = GEO.CANVAS2D_PHOTON_COUNT || 160;
    var PERF_TIERS = GEO.PERF_TIERS || {};
    var UI_I18N = GEO.UI_I18N || { th: {}, en: {} };

    function tText(key, fallback) {
      var dict = UI_I18N[state.lang] || UI_I18N.th || {};
      return dict[key] !== undefined ? dict[key] : (fallback || '');
    }

    // ------------------------------------------------------------------------
    // A. DOM SHELL (FRAMELESS RETINA STAGE, GLASS SELECTORS, DOCK & CALLOUTS)
    // ------------------------------------------------------------------------
    hostEl.innerHTML = '';
    var wrapEl = document.createElement('div');
    wrapEl.className = 'rja3d-wrap' + (options.isDark ? ' rja3d-dark' : '');
    wrapEl.setAttribute('data-copyright', COPYRIGHT_META.shortEN);

    var canvasHost = document.createElement('div');
    canvasHost.className = 'rja3d-canvas-host';
    canvasHost.setAttribute('role', 'img');

    var hudBottom = document.createElement('div');
    hudBottom.className = 'rja3d-hud-bottom';
    var orbitHintSpan = document.createElement('span');
    hudBottom.innerHTML =
      '<div class="rja3d-orbit-hint" aria-hidden="true">' +
        '<svg width="16" height="16" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M5.5 11.2 C2.8 12.6 2.8 16.2 6.8 17.8 C10.8 19.4 17.2 19.4 21.2 17.8 C25.2 16.2 25.2 12.6 22.5 11.2" />' +
          '<path d="M18.2 15.8 L21.8 17.7 L19.4 21.0" />' +
          '<circle cx="14" cy="10.2" r="2.4" fill="currentColor" opacity="0.88" />' +
        '</svg>' +
      '</div>';
    hudBottom.firstChild.appendChild(orbitHintSpan);

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'rja3d-reset-btn';
    resetBtn.textContent = '↺';

    // Clinical & Performance Controls Dock (Bottom Left)
    var phase2Dock = document.createElement('div');
    phase2Dock.className = 'rja3d-phase2-dock';
    phase2Dock.setAttribute('aria-label', 'Clinical & Performance Controls');

    var explodeBtn = document.createElement('button');
    explodeBtn.type = 'button'; explodeBtn.className = 'rja3d-p2-btn';

    var sliceBtn = document.createElement('button');
    sliceBtn.type = 'button'; sliceBtn.className = 'rja3d-p2-btn';

    var thermalBtn = document.createElement('button');
    thermalBtn.type = 'button'; thermalBtn.className = 'rja3d-p2-btn';

    var txBtn = document.createElement('button');
    txBtn.type = 'button'; txBtn.className = 'rja3d-p2-btn';

    var calloutBtn = document.createElement('button');
    calloutBtn.type = 'button'; calloutBtn.className = 'rja3d-p2-btn';

    var perfModeBtn = document.createElement('button');
    perfModeBtn.type = 'button'; perfModeBtn.className = 'rja3d-p2-btn';

    phase2Dock.appendChild(explodeBtn);
    phase2Dock.appendChild(sliceBtn);
    phase2Dock.appendChild(thermalBtn);
    phase2Dock.appendChild(txBtn);
    phase2Dock.appendChild(calloutBtn);
    phase2Dock.appendChild(perfModeBtn);

    // Interactive MRI Slicer Slider Pill
    var slicePanel = document.createElement('div');
    slicePanel.className = 'rja3d-slice-panel';
    var sliceAxisBtn = document.createElement('button');
    sliceAxisBtn.type = 'button'; sliceAxisBtn.className = 'rja3d-slice-axis-btn';
    var sliceRange = document.createElement('input');
    sliceRange.type = 'range'; sliceRange.className = 'rja3d-slice-range';
    sliceRange.min = '-110'; sliceRange.max = '165'; sliceRange.value = '38';
    var sliceValLabel = document.createElement('span');
    sliceValLabel.textContent = '+0.38';
    slicePanel.appendChild(sliceAxisBtn);
    slicePanel.appendChild(sliceRange);
    slicePanel.appendChild(sliceValLabel);

    // Top Center: Bilingual Switcher + Adaptive Performance Live Pill
    var showOverlay = options.showOrganOverlay !== undefined ? Boolean(options.showOrganOverlay) : true;
    var showLangSwitch = options.showLangSwitch !== undefined ? Boolean(options.showLangSwitch) : (options.showLangToggle !== undefined ? Boolean(options.showLangToggle) : true);
    var topCenterBar = document.createElement('div');
    topCenterBar.className = 'rja3d-top-center';

    var langBar = document.createElement('div');
    langBar.className = 'rja3d-lang-bar';
    langBar.setAttribute('role', 'group');
    langBar.setAttribute('aria-label', 'Language / ภาษา');

    var btnLangTh = document.createElement('button');
    btnLangTh.type = 'button'; btnLangTh.className = 'rja3d-lang-btn'; btnLangTh.textContent = 'ไทย';
    var btnLangEn = document.createElement('button');
    btnLangEn.type = 'button'; btnLangEn.className = 'rja3d-lang-btn'; btnLangEn.textContent = 'EN';
    langBar.appendChild(btnLangTh);
    langBar.appendChild(btnLangEn);
    if (!showLangSwitch) langBar.style.display = 'none';

    var perfPill = document.createElement('button');
    perfPill.type = 'button';
    perfPill.className = 'rja3d-perf-pill';
    var perfDot = document.createElement('span');
    perfDot.className = 'rja3d-perf-dot';
    var perfPillText = document.createElement('span');
    perfPillText.textContent = 'AUTO';
    perfPill.appendChild(perfDot);
    perfPill.appendChild(perfPillText);

    topCenterBar.appendChild(langBar);
    topCenterBar.appendChild(perfPill);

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
      topCenterBar.style.display = 'none';
      leftColEl.style.display = 'none';
      rightColEl.style.display = 'none';
    }

    // Pooled 3D-to-2D Projected Callout Layer (Zero per-frame DOM allocation)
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
    wrapEl.appendChild(topCenterBar);
    wrapEl.appendChild(leftColEl);
    wrapEl.appendChild(rightColEl);
    wrapEl.appendChild(hudBottom);
    wrapEl.appendChild(slicePanel);
    wrapEl.appendChild(phase2Dock);
    wrapEl.appendChild(resetBtn);
    hostEl.appendChild(wrapEl);

    // ------------------------------------------------------------------------
    // B. RUNTIME STATE & 2-TIER ADAPTIVE PERFORMANCE GOVERNOR
    // ------------------------------------------------------------------------
    var initialOrgan = GEO.resolveOrgan(options.initialOrganId);
    var initExplode = GEO.clamp(Number(options.initialExplode) || 0.0, 0.0, 1.0);
    var initZoom = GEO.clamp(Number(options.initialZoom) || 1.0, 0.42, 1.45);
    var initSliceMode = (options.initialSliceMode === 'axial' || options.initialSliceMode === 'coronal') ? options.initialSliceMode : 'off';
    var initThermalMode = options.initialThermalMode === 'cold' ? 'cold' : 'living';
    var initTxView = Boolean(options.initialTransplantView);
    var initCallouts = options.showCallouts !== undefined ? Boolean(options.showCallouts) : true;
    var initPerfMode = (options.performanceMode === 'ultra' || options.performanceMode === 'smooth') ? options.performanceMode : 'auto';

    function pickInitialWebGpuTier() {
      if (initPerfMode === 'ultra') return 'ultra';
      if (initPerfMode === 'smooth') return 'smooth_gpu';
      var cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 4;
      var isCoarse = Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
      var smallScreen = (global.innerWidth || 1280) < 768;
      if (isCoarse && smallScreen && cores <= 6) return 'smooth_gpu';
      return 'ultra';
    }

    var state = {
      lang: options.initialLang === 'en' ? 'en' : 'th',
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
      paused: Boolean(options.startPaused),
      backend: 'pending',
      failoverLayer: 0,
      usesCompute: false,
      usesWboit: false,
      perfMode: initPerfMode,
      perfTier: pickInitialWebGpuTier(),
      maxGpuParticles: ULTRA_PHOTON_COUNT,
      activeParticleCount: SMOOTH_PHOTON_COUNT,
      curlStrength: 0.42,
      maxDpr: 2.0,
      measuredFps: 60
    };

    EIGHT_ORGANS.forEach(function (o) {
      state.organAlpha[o.id] = o.id === 'tissues' ? 0.34 : 0.94;
      state.organScale[o.id] = 1.0;
      state.organAnimBlend[o.id] = 0.0;
    });

    var glPhotonInstanceData = new Float32Array(GL_PHOTON_COUNT * 8);
    var domSize = { w: 480, h: 580, dirty: true };
    var lastAnchorPositions = [];

    var perfGov = {
      winFrames: 0,
      winStart: 0,
      lowStreak: 0,
      highStreak: 0,
      cooldownUntil: 0
    };

    function applyTierParameters(tierId, notify) {
      var resolved = tierId;
      if (state.backend === 'webgpu') {
        if (resolved === 'ultra' && state.maxGpuParticles < ULTRA_PHOTON_COUNT) {
          resolved = 'smooth_gpu';
        }
        if (resolved !== 'ultra' && resolved !== 'smooth_gpu') {
          resolved = 'smooth_gpu';
        }
      } else if (state.backend === 'webgl2') {
        resolved = 'smooth_gl';
      } else if (state.backend === 'canvas2d') {
        resolved = 'fallback_2d';
      }

      var cfg = PERF_TIERS[resolved] || {
        id: resolved,
        particleCount: resolved === 'ultra' ? ULTRA_PHOTON_COUNT : (resolved === 'smooth_gpu' ? SMOOTH_PHOTON_COUNT : (resolved === 'smooth_gl' ? GL_PHOTON_COUNT : CANVAS2D_PHOTON_COUNT)),
        curlStrength: resolved === 'ultra' ? 1.0 : 0.40,
        maxDpr: resolved === 'ultra' ? 2.0 : 1.75
      };

      var changed = state.perfTier !== resolved;
      state.perfTier = resolved;
      state.activeParticleCount = cfg.particleCount;
      state.curlStrength = cfg.curlStrength;
      state.maxDpr = cfg.maxDpr || 2.0;

      syncPerfUi();
      if (changed && notify !== false && typeof options.onPerformanceChange === 'function') {
        options.onPerformanceChange(getPerformanceSnapshot());
      }
    }

    function getPerformanceSnapshot() {
      var tierCfg = PERF_TIERS[state.perfTier] || {};
      return {
        backend: state.backend,
        layer: state.failoverLayer,
        mode: state.perfMode,
        tier: state.perfTier,
        isUltra: state.perfTier === 'ultra',
        particleCount: state.activeParticleCount,
        curlNoise: state.curlStrength > 0.05,
        wboit: state.usesWboit,
        compute: state.usesCompute,
        fps: state.measuredFps,
        maxDpr: state.maxDpr,
        paused: state.paused,
        labelTH: tierCfg.labelTH || state.perfTier,
        labelEN: tierCfg.labelEN || state.perfTier
      };
    }

    function sampleFpsAndGovern(now) {
      if (perfGov.winStart === 0) {
        perfGov.winStart = now;
        perfGov.winFrames = 0;
        return;
      }
      perfGov.winFrames += 1;
      var elapsed = now - perfGov.winStart;
      if (elapsed < 1100) return;

      var fps = Math.round((perfGov.winFrames * 1000) / Math.max(1, elapsed));
      state.measuredFps = GEO.clamp(fps, 1, 240);
      perfGov.winFrames = 0;
      perfGov.winStart = now;

      if (state.backend === 'webgpu' && state.perfMode === 'auto' && now >= perfGov.cooldownUntil) {
        if (state.perfTier === 'ultra') {
          if (fps < 34) {
            perfGov.lowStreak += 1;
            perfGov.highStreak = 0;
            if (perfGov.lowStreak >= 2) {
              perfGov.lowStreak = 0;
              perfGov.cooldownUntil = now + 8000;
              applyTierParameters('smooth_gpu', true);
            }
          } else {
            perfGov.lowStreak = 0;
          }
        } else if (state.perfTier === 'smooth_gpu' && state.maxGpuParticles >= ULTRA_PHOTON_COUNT) {
          if (fps >= 54) {
            perfGov.highStreak += 1;
            perfGov.lowStreak = 0;
            if (perfGov.highStreak >= 4) {
              perfGov.highStreak = 0;
              perfGov.cooldownUntil = now + 10000;
              applyTierParameters('ultra', true);
            }
          } else {
            perfGov.highStreak = 0;
          }
        }
      }

      syncPerfUi();
    }

    // ------------------------------------------------------------------------
    // C. BILINGUAL UI & ADAPTIVE TELEMETRY SYNCHRONIZATION
    // ------------------------------------------------------------------------
    function syncPerfUi() {
      var isEn = state.lang === 'en';
      var isUltra = state.perfTier === 'ultra';
      var isSafe2d = state.backend === 'canvas2d';

      perfPill.classList.toggle('rja3d-tier-ultra', isUltra);
      perfPill.classList.toggle('rja3d-tier-safe', isSafe2d);

      var countStr = state.activeParticleCount >= 10000
        ? '65.5K'
        : (state.activeParticleCount >= 1000 ? (state.activeParticleCount / 1000).toFixed(1) + 'K' : String(state.activeParticleCount));

      if (isSafe2d) {
        perfPillText.textContent = '2D RETINA • ' + state.measuredFps + ' FPS';
      } else if (state.backend === 'webgpu') {
        perfPillText.textContent = (isUltra ? 'ULTRA ' : 'SMOOTH ') + countStr + ' • ' + state.measuredFps + ' FPS';
      } else if (state.backend === 'webgl2') {
        perfPillText.textContent = 'WEBGL2 ' + countStr + ' • ' + state.measuredFps + ' FPS';
      } else {
        perfPillText.textContent = 'GPU INIT...';
      }

      var modeTag = state.perfMode === 'auto'
        ? tText('perfAuto', isEn ? '⚙️ Auto' : '⚙️ อัตโนมัติ')
        : (state.perfMode === 'ultra'
          ? tText('perfUltra', '⚡ Ultra 65K')
          : tText('perfSmooth', '✨ Smooth'));

      perfModeBtn.textContent = modeTag;
      perfModeBtn.classList.toggle('rja3d-p2-amber', isUltra && state.backend === 'webgpu');
      perfModeBtn.classList.toggle('rja3d-p2-teal', state.perfMode === 'auto' && !isUltra);
      perfModeBtn.title = isEn
        ? 'Click to cycle performance tier: Auto -> Ultra (65,536 + Curl) -> Smooth (4,096)'
        : 'แตะเพื่อสลับระดับประสิทธิภาพ: อัตโนมัติ ➔ Ultra (65,536 + Curl) ➔ Smooth (4,096)';
      perfPill.title = perfModeBtn.title;
    }

    function syncControlsUi() {
      var isEn = state.lang === 'en';
      btnLangTh.classList.toggle('rja3d-lang-active', !isEn);
      btnLangEn.classList.toggle('rja3d-lang-active', isEn);
      canvasHost.setAttribute('aria-label', tText('ariaCanvas'));
      orbitHintSpan.textContent = tText('orbitHint', '360°');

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
      explodeBtn.textContent = expOn ? tText('explodeOn', '💥 รวมกลับ') : tText('explodeOff', '💥 แยก 8');

      var isSlicing = state.sliceMode !== 'off';
      sliceBtn.classList.toggle('rja3d-p2-teal', isSlicing);
      sliceBtn.setAttribute('aria-pressed', isSlicing ? 'true' : 'false');
      sliceBtn.textContent = isSlicing
        ? (state.sliceMode === 'coronal' ? tText('sliceCoronal', '🔪 ผ่าตั้ง') : tText('sliceAxial', '🔪 ผ่าขวาง'))
        : tText('sliceOff', '🔪 ผ่า MRI');

      slicePanel.classList.toggle('rja3d-slice-open', isSlicing);
      if (state.sliceMode === 'coronal') {
        sliceAxisBtn.textContent = tText('axisCoronal', 'แนวตั้ง Z');
        sliceRange.min = '-28'; sliceRange.max = '30';
        sliceRange.value = String(Math.round(state.slicePosZ * 100));
        sliceValLabel.textContent = (state.slicePosZ >= 0 ? '+' : '') + state.slicePosZ.toFixed(2);
      } else {
        sliceAxisBtn.textContent = tText('axisAxial', 'แนวขวาง Y');
        sliceRange.min = '-110'; sliceRange.max = '165';
        sliceRange.value = String(Math.round(state.slicePosY * 100));
        sliceValLabel.textContent = (state.slicePosY >= 0 ? '+' : '') + state.slicePosY.toFixed(2);
      }

      var isCold = state.thermalMode === 'cold';
      thermalBtn.classList.toggle('rja3d-p2-ice', isCold);
      thermalBtn.classList.toggle('rja3d-p2-rose', !isCold && state.reperfActive > 0.05);
      thermalBtn.setAttribute('aria-pressed', isCold ? 'true' : 'false');
      thermalBtn.textContent = isCold ? tText('reperfStart', '🔥 คืนชีพ 37°C') : tText('coldStart', '❄️ แช่ 4°C');

      txBtn.classList.toggle('rja3d-p2-teal', state.transplantView);
      txBtn.setAttribute('aria-pressed', state.transplantView ? 'true' : 'false');
      txBtn.textContent = state.transplantView ? tText('txOn', '🏥 ปลูกถ่าย: เปิด') : tText('txOff', '🏥 ปลูกถ่าย');

      calloutBtn.classList.toggle('rja3d-p2-teal', state.calloutsEnabled);
      calloutBtn.setAttribute('aria-pressed', state.calloutsEnabled ? 'true' : 'false');
      calloutBtn.textContent = state.calloutsEnabled ? tText('labelsOn', '🏷️ ป้ายชี้') : tText('labelsOff', '🏷️ ป้ายชี้: ปิด');

      resetBtn.title = tText('resetTitle', 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ');
      resetBtn.setAttribute('aria-label', resetBtn.title);

      for (var i = 0; i < calloutPool.length; i++) {
        var cp = calloutPool[i];
        cp.titleEl.textContent = isEn ? cp.anchor.labelEN : cp.anchor.labelTH;
        cp.subEl.textContent = isEn ? cp.anchor.subEN : cp.anchor.subTH;
      }

      syncPerfUi();
    }
    syncControlsUi();

    // ------------------------------------------------------------------------
    // D. CAMERA, EXPLODE OFFSETS, RAY PICKING & 3D-TO-2D CALLOUT PROJECTION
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

    var ACCENT_HEX_L = { teal: '#17665f', rose: '#c83357', amber: '#a14607', sky: '#03598a', violet: '#6d28d9' };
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
          id: anc.id, organId: anc.organId,
          labelTH: anc.labelTH, labelEN: anc.labelEN,
          x: proj.x, y: proj.y, depth: proj.depth, visible: true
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

      if (!state.usesCompute) {
        var selObj = GEO.resolveOrgan(state.selectedOrganId);
        var photonOff = selObj ? getOrganExplodeOffset(selObj) : null;
        GEO.fillBioPhotonsCpu(
          glPhotonInstanceData, timeSec, state.selectedOrganId, state.isDark, state.photonsEnabled, photonOff,
          {
            coldBlend: state.coldBlend,
            reperfActive: state.reperfActive,
            transplantBlend: state.transplantBlend,
            curlStrength: state.curlStrength
          }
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
          key: 'plinth', model: GEO.mat4Identity(),
          baseColor: dark ? [0.14, 0.19, 0.26, 1.0] : [0.91, 0.94, 0.97, 1.0],
          rimColor: dark ? [0.36, 0.94, 0.86, 2.2] : [0.22, 0.66, 0.62, 2.4],
          params: [0.0, 0.08, 0.42, 0.0], animMeta: [0, 0, 0, 0], fxMeta: [0, 0, 1, 0], distSq: 1000
        });
      }

      transparent.push({
        key: 'ring', model: GEO.mat4Identity(),
        baseColor: dark ? [0.36, 0.92, 0.84, 0.36] : [0.14, 0.52, 0.48, 0.32],
        rimColor: [0.46, 0.96, 0.88, 1.4],
        params: [0.0, 0.20, 0.28, 0.0], animMeta: [0, 0, 0, 0], fxMeta: [0, 0, 1, 0], distSq: 999
      });

      var vascFade = Math.max(0.06, 1.0 - state.explodeBlend * 0.72);
      var vascAlpha = ((state.selectedOrganId && state.isSoloMode) ? 0.08 : 0.42) * vascFade;
      transparent.push({
        key: 'vascular', model: GEO.mat4Identity(),
        baseColor: [0.78, 0.16, 0.28, vascAlpha],
        rimColor: [1.0, 0.54, 0.62, 2.2],
        params: [0.0, 0.0, 0.46, 0.0], animMeta: [0, 0, 0, 0], fxMeta: [0, 1, 0, 0.35], distSq: 8.0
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
          key: o.id, model: model,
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

      if (state.transplantBlend > 0.015) {
        var txFocus = (!state.selectedOrganId || state.selectedOrganId === 'kidneys');
        var txAlpha = state.transplantBlend * (txFocus ? 0.98 : (state.isSoloMode ? 0.0 : 0.28));
        if (txAlpha > 0.015) {
          var txPh = GEO.computeOrganPhysioPhases('kidneys', physT);
          var dTx = GEO.v3Sub([-0.178, -0.68, 0.080], cam.eye);
          var txItem = {
            key: 'transplantKidney', model: GEO.mat4Identity(),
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

      var baseBodyOp = (state.selectedOrganId && state.isSoloMode)
        ? (dark ? 0.08 : 0.09)
        : (dark ? 0.24 : 0.26);
      var bodyOp = baseBodyOp * Math.max(0.18, 1.0 - state.explodeBlend * 0.72);
      transparent.push({
        key: 'body', model: GEO.mat4Identity(),
        baseColor: dark ? [0.56, 0.78, 0.94, bodyOp] : [0.36, 0.54, 0.70, bodyOp],
        rimColor: dark ? [0.46, 0.94, 0.88, 2.2] : [0.16, 0.52, 0.52, 2.1],
        params: [1.0, 0.0, 0.46, 0.0], animMeta: [0, 0, 0, 0], fxMeta: [0, 1, 0, 0], distSq: -1
      });

      if (state.sliceMode !== 'off') {
        var sliceModel = state.sliceMode === 'coronal'
          ? GEO.mat4CoronalRing(0.12, state.slicePosZ)
          : GEO.mat4Translate(0, state.slicePosY, 0);
        transparent.push({
          key: 'scanRing', model: sliceModel,
          baseColor: dark ? [0.36, 0.98, 0.90, 0.72] : [0.10, 0.66, 0.60, 0.64],
          rimColor: [0.76, 1.0, 0.96, 1.1],
          params: [0.0, 0.85, 0.6, 1.0], animMeta: [0, 0, 0, 0], fxMeta: [0, 0, 1, 0], distSq: -2
        });
      } else if (state.scanBlend > 0.01) {
        transparent.push({
          key: 'scanRing', model: GEO.mat4Translate(0, state.scanY, 0),
          baseColor: dark ? [0.36, 0.96, 0.88, 0.55 * state.scanBlend] : [0.14, 0.62, 0.58, 0.48 * state.scanBlend],
          rimColor: [0.68, 1.0, 0.96, 1.2],
          params: [0.0, 0.65, 0.5, 1.0], animMeta: [0, 0, 0, 0], fxMeta: [0, 0, 1, 0], distSq: -2
        });
      }

      transparent.sort(function (a, b) { return b.distSq - a.distSq; });
      return { opaque: opaque, transparent: transparent };
    }

    // ------------------------------------------------------------------------
    // F. POINTER ORBIT, WHEEL ZOOM, 2-FINGER PINCH & ANTI-RIP GUARD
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

    function onPreventCanvasSave(e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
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
    function onCyclePerfClick(e) {
      e.stopPropagation();
      var nextMode = state.perfMode === 'auto' ? 'ultra' : (state.perfMode === 'ultra' ? 'smooth' : 'auto');
      controller.setPerformanceMode(nextMode);
    }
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

    canvasHost.addEventListener('contextmenu', onPreventCanvasSave);
    canvasHost.addEventListener('dragstart', onPreventCanvasSave);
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
    perfModeBtn.addEventListener('click', onCyclePerfClick);
    perfPill.addEventListener('click', onCyclePerfClick);
    phase2Dock.addEventListener('pointerdown', onStopProp);
    slicePanel.addEventListener('pointerdown', onStopProp);
    topCenterBar.addEventListener('pointerdown', onStopProp);
    btnLangTh.addEventListener('click', onLangThClick);
    btnLangEn.addEventListener('click', onLangEnClick);
    leftColEl.addEventListener('pointerdown', onStopProp);
    rightColEl.addEventListener('pointerdown', onStopProp);
    leftColEl.addEventListener('click', onGlassOrganClick);
    rightColEl.addEventListener('click', onGlassOrganClick);

    // ------------------------------------------------------------------------
    // G. 3-LAYER ANTI-BLACK-SCREEN RENDERER ORCHESTRATION
    // ------------------------------------------------------------------------
    var rafId = null;
    var backendDestroy = null;
    var activeResumeLoop = null;
    var resizeObserver = null;
    var activeMeshes = null;
    var activeLoopId = 0;

    var onWindowResize = function () { domSize.dirty = true; refreshMetrics(true); };
    global.addEventListener('resize', onWindowResize, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onWindowResize);
      resizeObserver.observe(wrapEl);
    }

    function teardownActiveBackend() {
      activeLoopId += 1;
      activeResumeLoop = null;
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (typeof backendDestroy === 'function') {
        try { backendDestroy(); } catch (_) {}
        backendDestroy = null;
      }
    }

    function registerAndStartLoop(loopId, frameFn, resetTsFn) {
      activeResumeLoop = function () {
        if (state.destroyed || state.paused || activeLoopId !== loopId || rafId) return;
        if (typeof resetTsFn === 'function') resetTsFn();
        rafId = requestAnimationFrame(frameFn);
      };
      if (!state.paused) {
        activeResumeLoop();
      }
    }

    function createFreshCanvas() {
      canvasHost.innerHTML = '';
      var cv = document.createElement('canvas');
      cv.style.cssText = 'display:block;width:100%;height:100%;border:none;outline:none;background:transparent;';
      cv.setAttribute('data-owner', COPYRIGHT_META.ownerEN);
      canvasHost.appendChild(cv);
      return cv;
    }

    function notifyEngineReady() {
      if (typeof options.onEngineReady === 'function') {
        options.onEngineReady(getPerformanceSnapshot());
      }
      if (typeof options.onPerformanceChange === 'function') {
        options.onPerformanceChange(getPerformanceSnapshot());
      }
    }

    function escalateToNextLayer(failedLayer, reason) {
      if (state.destroyed) return;
      console.warn('[RJCLOUD_ANATOMY_3D] Layer ' + failedLayer + ' failover triggered:', reason || 'runtime guard');
      teardownActiveBackend();
      if (failedLayer <= 1) {
        var okGl = false;
        try { okGl = bootWebGL2(activeMeshes); } catch (_) { okGl = false; }
        if (okGl) return;
      }
      bootCanvas2DFallback();
    }

    // ========================================================================
    // LAYER 1: NATIVE WEBGPU (ULTRA 65,536 + CURL / SMOOTH 4,096 + WBOIT)
    // ========================================================================
    async function bootWebGPU(meshes) {
      if (!navigator.gpu || !SHADERS) return false;
      if (!SHADERS.WGSL_MUSEUM_ENV || !SHADERS.WGSL_ANATOMY || !SHADERS.WGSL_COMPUTE_PHOTONS || !SHADERS.WGSL_PARTICLES) {
        return false;
      }

      var adapter = null;
      try { adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); } catch (_) {}
      if (!adapter) { try { adapter = await navigator.gpu.requestAdapter(); } catch (_) {} }
      if (!adapter || state.destroyed) return false;

      var device = null;
      try { device = await adapter.requestDevice(); } catch (_) { return false; }
      if (!device || state.destroyed) return false;

      var format = navigator.gpu.getPreferredCanvasFormat();
      var cv = createFreshCanvas();
      var ctx = cv.getContext('webgpu');
      if (!ctx) return false;

      try {
        ctx.configure({ device: device, format: format, alphaMode: 'premultiplied' });
      } catch (_) {
        return false;
      }

      var maxStorage = (device.limits && device.limits.maxStorageBufferBindingSize) ? device.limits.maxStorageBufferBindingSize : (128 * 1024 * 1024);
      var maxBuf = (device.limits && device.limits.maxBufferSize) ? device.limits.maxBufferSize : (256 * 1024 * 1024);
      var ultraBytes = ULTRA_PHOTON_COUNT * 32;
      var maxGpuCount = (maxStorage >= ultraBytes && maxBuf >= ultraBytes) ? ULTRA_PHOTON_COUNT : SMOOTH_PHOTON_COUNT;
      state.maxGpuParticles = maxGpuCount;

      device.pushErrorScope('out-of-memory');
      device.pushErrorScope('validation');

      var envMod = device.createShaderModule({ code: SHADERS.WGSL_MUSEUM_ENV });
      var aMod = device.createShaderModule({ code: SHADERS.WGSL_ANATOMY });
      var compMod = SHADERS.WGSL_WBOIT_COMPOSITE ? device.createShaderModule({ code: SHADERS.WGSL_WBOIT_COMPOSITE }) : null;
      var csMod = device.createShaderModule({ code: SHADERS.WGSL_COMPUTE_PHOTONS });
      var pMod = device.createShaderModule({ code: SHADERS.WGSL_PARTICLES });

      var mods = compMod ? [envMod, aMod, compMod, csMod, pMod] : [envMod, aMod, csMod, pMod];
      for (var mi = 0; mi < mods.length; mi++) {
        if (typeof mods[mi].getCompilationInfo === 'function') {
          var ci = await mods[mi].getCompilationInfo();
          if (ci && ci.messages && ci.messages.some(function (m) { return m.type === 'error'; })) {
            await device.popErrorScope();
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

      var envPipe = await device.createRenderPipelineAsync({
        layout: pLayout,
        vertex: { module: envMod, entryPoint: 'vs_env', buffers: [] },
        fragment: { module: envMod, entryPoint: 'fs_env', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' }
      });

      var opPipe = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: aMod, entryPoint: 'vs_main', buffers: vLayout },
        fragment: { module: aMod, entryPoint: 'fs_main', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' }
      });

      var trPipe = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: aMod, entryPoint: 'vs_main', buffers: vLayout },
        fragment: { module: aMod, entryPoint: 'fs_main', targets: [{ format: format, blend: premulBlend }] },
        primitive: { topology: 'triangle-list', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }
      });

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

      var pPipe = await device.createRenderPipelineAsync({
        layout: pLayout,
        vertex: {
          module: pMod, entryPoint: 'vs_p',
          buffers: [
            { arrayStride: 8, stepMode: 'vertex', attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }] },
            {
              arrayStride: 32, stepMode: 'instance',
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

      var valErr = await device.popErrorScope();
      var oomErr = await device.popErrorScope();
      if (valErr || oomErr || state.destroyed) return false;

      var wboitEnabled = false;
      var wboitPipe = null, wboitCompBgl = null, wboitCompPipe = null;
      if (compMod) {
        try {
          device.pushErrorScope('validation');
          wboitPipe = await device.createRenderPipelineAsync({
            layout: pipeLayout,
            vertex: { module: aMod, entryPoint: 'vs_main', buffers: vLayout },
            fragment: {
              module: aMod, entryPoint: 'fs_wboit',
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

          var wErr = await device.popErrorScope();
          if (!wErr) wboitEnabled = true;
        } catch (_) {
          wboitEnabled = false;
        }
      }

      device.pushErrorScope('out-of-memory');
      var sceneBuf = device.createBuffer({ size: 192, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var sceneBg = device.createBindGroup({ layout: sceneBgl, entries: [{ binding: 0, resource: { buffer: sceneBuf } }] });

      var quadBuf = device.createBuffer({ size: QUAD_CORNERS.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(quadBuf, 0, QUAD_CORNERS);

      var splineData = GEO.buildSplineLutData();
      var seedData = GEO.buildComputeSeedData(maxGpuCount);
      var computeUniformBuf = device.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var splineLutBuf = device.createBuffer({ size: splineData.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      var seedBuf = device.createBuffer({ size: seedData.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      var particleOutBuf = device.createBuffer({ size: maxGpuCount * 32, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX });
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
      var bufErr = await device.popErrorScope();
      if (bufErr || state.destroyed) return false;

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
          size: [rtW, rtH, 1], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT
        });
        if (wboitEnabled && wboitCompBgl) {
          wboitAccumTex = device.createTexture({
            size: [rtW, rtH, 1], format: 'rgba16float',
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING
          });
          wboitRevealTex = device.createTexture({
            size: [rtW, rtH, 1], format: 'rgba8unorm',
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
        var dpr = Math.min(global.devicePixelRatio || 1, state.maxDpr || 2);
        var nw = Math.max(120, Math.round(dim.w * dpr));
        var nh = Math.max(240, Math.round(dim.h * dpr));
        if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; }
        ensureRenderTargets(cv.width, cv.height);
      }

      state.backend = 'webgpu';
      state.failoverLayer = 1;
      state.usesCompute = true;
      state.usesWboit = wboitEnabled;
      applyTierParameters(state.perfTier, false);
      syncSize();

      var myLoopId = ++activeLoopId;
      var gpuRuntimeErrors = 0;
      var uncapturedHandler = function () {
        gpuRuntimeErrors += 1;
        if (gpuRuntimeErrors >= 3 && activeLoopId === myLoopId) {
          escalateToNextLayer(1, 'WebGPU uncaptured validation errors');
        }
      };
      if (typeof device.addEventListener === 'function') {
        device.addEventListener('uncapturederror', uncapturedHandler);
      }
      if (device.lost && typeof device.lost.then === 'function') {
        device.lost.then(function (info) {
          if (!state.destroyed && activeLoopId === myLoopId && (!info || info.reason !== 'destroyed')) {
            escalateToNextLayer(1, 'WebGPU device lost');
          }
        }).catch(function () {});
      }

      backendDestroy = function () {
        if (typeof device.removeEventListener === 'function') {
          try { device.removeEventListener('uncapturederror', uncapturedHandler); } catch (_) {}
        }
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

      var sceneArr = new Float32Array(48);
      var computeArr = new Float32Array(16);
      var lastTs = performance.now();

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
        rafId = null;
        if (state.destroyed || state.paused || activeLoopId !== myLoopId) return;
        rafId = requestAnimationFrame(frame);
        if (document.hidden) { lastTs = now; return; }
        syncSize();
        sampleFpsAndGovern(now);

        var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
        lastTs = now;
        var t = now * 0.001;

        stepSim(dt, t);
        var cam = getCameraBasis();
        var asp = cv.width / Math.max(1, cv.height);
        var vp = GEO.mat4Multiply(GEO.mat4Perspective(FOV_RAD, asp, 0.1, 24.0, true), GEO.mat4LookAt(cam.eye, cam.target, [0, 1, 0]));

        updateProjectedCallouts(vp, domSize.w, domSize.h);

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

        var activeCount = Math.min(state.activeParticleCount, maxGpuCount);
        var selObj = GEO.resolveOrgan(state.selectedOrganId);
        var expOff = selObj ? getOrganExplodeOffset(selObj) : [0, 0, 0];
        var beatCyc = (state.physioTime * 1.20) % 1.0;
        var systoleBoost = 1.0 + 0.68 * Math.exp(-Math.pow((beatCyc - 0.16) / 0.075, 2)) * (1.0 - state.coldBlend * 0.85);
        var flowRate = GEO.lerp(1.0, 0.16, state.coldBlend);
        var breathPhase = 0.5 - 0.5 * Math.cos(state.physioTime * 1.63);

        computeArr[0] = t; computeArr[1] = state.physioTime; computeArr[2] = selObj ? selObj.animType : 0.0; computeArr[3] = state.isDark ? 1.0 : 0.0;
        computeArr[4] = state.photonsEnabled ? 1.0 : 0.0; computeArr[5] = state.coldBlend; computeArr[6] = state.reperfActive; computeArr[7] = state.transplantBlend;
        computeArr[8] = expOff[0]; computeArr[9] = expOff[1]; computeArr[10] = expOff[2]; computeArr[11] = activeCount;
        computeArr[12] = systoleBoost; computeArr[13] = flowRate; computeArr[14] = breathPhase; computeArr[15] = state.curlStrength;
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

          if (state.photonsEnabled) {
            var cPass = enc.beginComputePass();
            cPass.setPipeline(computePipe);
            cPass.setBindGroup(0, computeBg);
            cPass.dispatchWorkgroups(Math.ceil(activeCount / 64));
            cPass.end();
          }

          var passA = enc.beginRenderPass({
            colorAttachments: [{
              view: cView, loadOp: 'clear', storeOp: 'store',
              clearValue: { r: 0, g: 0, b: 0, a: state.showMuseumEnv ? 1 : 0 }
            }],
            depthStencilAttachment: {
              view: dView, depthClearValue: 1.0, depthLoadOp: 'clear', depthStoreOp: 'store'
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
            var passB = enc.beginRenderPass({
              colorAttachments: [
                { view: wboitAccumTex.createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 0, g: 0, b: 0, a: 0 } },
                { view: wboitRevealTex.createView(), loadOp: 'clear', storeOp: 'store', clearValue: { r: 1, g: 1, b: 1, a: 1 } }
              ],
              depthStencilAttachment: { view: dView, depthLoadOp: 'load', depthStoreOp: 'store' }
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
              passC.draw(6, activeCount, 0, 0);
            }
            passC.end();
          } else {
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
              passA.draw(6, activeCount, 0, 0);
            }
            passA.end();
          }

          device.queue.submit([enc.finish()]);
          gpuRuntimeErrors = 0;
        } catch (err) {
          gpuRuntimeErrors += 1;
          if (gpuRuntimeErrors >= 3) {
            escalateToNextLayer(1, err && err.message ? err.message : 'WebGPU render pass error');
          }
        }
      }

      registerAndStartLoop(myLoopId, frame, function () {
        lastTs = performance.now();
      });
      notifyEngineReady();
      return true;
    }

    // ========================================================================
    // LAYER 2: WEBGL2 (GLSL ES 3.00 + 640 PARTICLES + CONTEXT-LOST GUARD)
    // ========================================================================
    function bootWebGL2(meshes) {
      if (!SHADERS || !SHADERS.GLSL_ENV_VS || !SHADERS.GLSL_VS || !SHADERS.GLSL_P_VS) return false;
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

      state.backend = 'webgl2';
      state.failoverLayer = 2;
      state.usesCompute = false;
      state.usesWboit = false;
      applyTierParameters('smooth_gl', false);

      function syncSize() {
        var dim = refreshMetrics(false);
        var dpr = Math.min(global.devicePixelRatio || 1, state.maxDpr || 1.75);
        var nw = Math.max(120, Math.round(dim.w * dpr));
        var nh = Math.max(240, Math.round(dim.h * dpr));
        if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; gl.viewport(0, 0, nw, nh); }
      }
      syncSize();

      var myLoopId = ++activeLoopId;
      var onContextLost = function (ev) {
        if (ev && ev.preventDefault) ev.preventDefault();
        if (!state.destroyed && activeLoopId === myLoopId) {
          escalateToNextLayer(2, 'WebGL2 context lost');
        }
      };
      cv.addEventListener('webglcontextlost', onContextLost, false);

      backendDestroy = function () {
        try { cv.removeEventListener('webglcontextlost', onContextLost); } catch (_) {}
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
        rafId = null;
        if (state.destroyed || state.paused || activeLoopId !== myLoopId) return;
        rafId = requestAnimationFrame(frame);
        if (document.hidden) { lastTs = now; return; }
        if (gl.isContextLost && gl.isContextLost()) {
          escalateToNextLayer(2, 'WebGL2 context lost in loop');
          return;
        }
        syncSize();
        sampleFpsAndGovern(now);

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

      registerAndStartLoop(myLoopId, frame, function () {
        lastTs = performance.now();
      });
      notifyEngineReady();
      return true;
    }

    // ========================================================================
    // LAYER 3: RETINA 2D INTERACTIVE HOLOGRAPHIC FALLBACK (ZERO BLACK SCREEN!)
    // ========================================================================
    function bootCanvas2DFallback() {
      var cv = createFreshCanvas();
      var ctx2d = cv.getContext('2d');
      if (!ctx2d) return false;

      state.backend = 'canvas2d';
      state.failoverLayer = 3;
      state.usesCompute = false;
      state.usesWboit = false;
      applyTierParameters('fallback_2d', false);

      var blueprint = GEO.FALLBACK_2D_BLUEPRINT || { bodyRings: [] };
      var myLoopId = ++activeLoopId;
      backendDestroy = function () {};

      function rgbCss(rgb, a) {
        var r = Math.round(GEO.clamp(rgb[0], 0, 1) * 255);
        var g = Math.round(GEO.clamp(rgb[1], 0, 1) * 255);
        var b = Math.round(GEO.clamp(rgb[2], 0, 1) * 255);
        return 'rgba(' + r + ',' + g + ',' + b + ',' + GEO.clamp(a, 0, 1).toFixed(3) + ')';
      }

      var lastTs = performance.now();
      function frame(now) {
        rafId = null;
        if (state.destroyed || state.paused || activeLoopId !== myLoopId) return;
        rafId = requestAnimationFrame(frame);
        if (document.hidden) { lastTs = now; return; }
        sampleFpsAndGovern(now);

        var dim = refreshMetrics(false);
        var w = dim.w, h = dim.h;
        var dpr = Math.min(global.devicePixelRatio || 1, 2.0);
        var nw = Math.max(120, Math.round(w * dpr));
        var nh = Math.max(240, Math.round(h * dpr));
        if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; }
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

        var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
        lastTs = now;
        var t = now * 0.001;

        stepSim(dt, t);
        var cam = getCameraBasis();
        var asp = w / Math.max(1, h);
        var vp = GEO.mat4Multiply(GEO.mat4Perspective(FOV_RAD, asp, 0.1, 24.0, false), GEO.mat4LookAt(cam.eye, cam.target, [0, 1, 0]));
        updateProjectedCallouts(vp, w, h);

        var dark = state.isDark;
        var peach = state.domeMood === 'peach';

        if (state.showMuseumEnv) {
          var bg = ctx2d.createRadialGradient(w * 0.5, h * 0.30, 12, w * 0.5, h * 0.48, Math.max(w, h) * 0.80);
          if (dark) {
            bg.addColorStop(0, peach ? '#36273c' : '#263447');
            bg.addColorStop(0.62, '#16202e');
            bg.addColorStop(1, '#0c121b');
          } else {
            bg.addColorStop(0, '#ffffff');
            bg.addColorStop(0.55, peach ? '#f9edf1' : '#eef3f8');
            bg.addColorStop(1, peach ? '#e3d4dc' : '#d4dfe9');
          }
          ctx2d.fillStyle = bg;
          ctx2d.fillRect(0, 0, w, h);
        } else {
          ctx2d.clearRect(0, 0, w, h);
        }

        ctx2d.save();
        ctx2d.strokeStyle = dark ? 'rgba(94, 234, 212, 0.42)' : 'rgba(23, 102, 95, 0.34)';
        ctx2d.lineWidth = 1.6;
        ctx2d.beginPath();
        for (var ri = 0; ri <= 36; ri++) {
          var ra = (ri / 36) * Math.PI * 2;
          var rp = GEO.projectToScreen([Math.cos(ra) * 0.88, -1.56, Math.sin(ra) * 0.88], vp, w, h);
          if (ri === 0) ctx2d.moveTo(rp.x, rp.y); else ctx2d.lineTo(rp.x, rp.y);
        }
        ctx2d.stroke();

        var bodyFade = Math.max(0.18, 1.0 - state.explodeBlend * 0.65);
        ctx2d.strokeStyle = dark
          ? ('rgba(125, 211, 252,' + (0.28 * bodyFade).toFixed(3) + ')')
          : ('rgba(23, 102, 95,' + (0.26 * bodyFade).toFixed(3) + ')');
        ctx2d.lineWidth = 1.15;
        for (var bi = 0; bi < blueprint.bodyRings.length; bi++) {
          var ring = blueprint.bodyRings[bi];
          ctx2d.beginPath();
          for (var si = 0; si <= 24; si++) {
            var sa = (si / 24) * Math.PI * 2;
            var bp = GEO.projectToScreen([Math.cos(sa) * ring.rx, ring.y, Math.sin(sa) * ring.rz], vp, w, h);
            if (si === 0) ctx2d.moveTo(bp.x, bp.y); else ctx2d.lineTo(bp.x, bp.y);
          }
          ctx2d.stroke();
        }

        var drawList = [];
        var isSlicing = state.sliceMode !== 'off';
        var isCoronal = state.sliceMode === 'coronal';
        var sliceVal = isCoronal ? state.slicePosZ : state.slicePosY;

        for (var oi = 0; oi < EIGHT_ORGANS.length; oi++) {
          var o = EIGHT_ORGANS[oi];
          var alpha = state.organAlpha[o.id];
          if (alpha < 0.04) continue;
          var pos = GEO.v3Add(o.focusPos, getOrganExplodeOffset(o));
          if (isSlicing && ((isCoronal ? pos[2] : pos[1]) > sliceVal + 0.06)) continue;
          var proj = GEO.projectToScreen(pos, vp, w, h);
          if (!proj.visible) continue;
          var ph = GEO.computeOrganPhysioPhases(o.id, state.physioTime);
          var pulse = 1.0 + ph[0] * 0.08 * (state.organAnimBlend[o.id] || 0);
          var radPx = Math.max(12, ((o.focusRadius * (state.organScale[o.id] || 1) * pulse) / Math.max(1.0, proj.depth)) * h * 0.56);
          drawList.push({ organ: o, proj: proj, rad: radPx, alpha: alpha, isSel: o.id === state.selectedOrganId });
        }

        if (state.transplantBlend > 0.08) {
          var txProj = GEO.projectToScreen([-0.178, -0.68, 0.080], vp, w, h);
          if (txProj.visible) {
            drawList.push({
              organ: { icon: '🫘', baseColor: [0.16, 0.70, 0.64], rimColor: [0.46, 0.98, 0.88] },
              proj: txProj, rad: Math.max(14, (0.11 / Math.max(1.0, txProj.depth)) * h * 0.65),
              alpha: state.transplantBlend, isSel: true
            });
          }
        }

        drawList.sort(function (a, b) { return b.proj.depth - a.proj.depth; });

        for (var di = 0; di < drawList.length; di++) {
          var d = drawList[di];
          var colB = d.organ.baseColor.slice();
          var colR = d.organ.rimColor.slice();
          if (state.coldBlend > 0.05) {
            colB[0] = GEO.lerp(colB[0], 0.48, state.coldBlend * 0.65);
            colB[1] = GEO.lerp(colB[1], 0.82, state.coldBlend * 0.65);
            colB[2] = GEO.lerp(colB[2], 0.96, state.coldBlend * 0.65);
          }
          var g = ctx2d.createRadialGradient(
            d.proj.x - d.rad * 0.28, d.proj.y - d.rad * 0.28, d.rad * 0.1,
            d.proj.x, d.proj.y, d.rad
          );
          g.addColorStop(0, rgbCss(colR, d.alpha * 0.95));
          g.addColorStop(0.58, rgbCss(colB, d.alpha * 0.85));
          g.addColorStop(1, rgbCss(colB, 0.0));
          ctx2d.fillStyle = g;
          ctx2d.beginPath();
          ctx2d.arc(d.proj.x, d.proj.y, d.rad, 0, Math.PI * 2);
          ctx2d.fill();

          if (d.isSel) {
            ctx2d.strokeStyle = rgbCss(colR, 0.85);
            ctx2d.lineWidth = 1.6;
            ctx2d.beginPath();
            ctx2d.arc(d.proj.x, d.proj.y, d.rad * 0.72, 0, Math.PI * 2);
            ctx2d.stroke();
          }
        }

        if (state.photonsEnabled) {
          var pMax = Math.min(CANVAS2D_PHOTON_COUNT, GL_PHOTON_COUNT);
          for (var pi = 0; pi < pMax; pi++) {
            var po = pi * 8;
            var pSz = glPhotonInstanceData[po + 3];
            var pA = glPhotonInstanceData[po + 7];
            if (pSz <= 0.0005 || pA <= 0.02) continue;
            var pp = GEO.projectToScreen([glPhotonInstanceData[po], glPhotonInstanceData[po + 1], glPhotonInstanceData[po + 2]], vp, w, h);
            if (!pp.visible) continue;
            var rPx = Math.max(1.4, (pSz / Math.max(1.0, pp.depth)) * h * 0.68);
            ctx2d.fillStyle = rgbCss([glPhotonInstanceData[po + 4], glPhotonInstanceData[po + 5], glPhotonInstanceData[po + 6]], pA * 0.88);
            ctx2d.beginPath();
            ctx2d.arc(pp.x, pp.y, rPx, 0, Math.PI * 2);
            ctx2d.fill();
          }
        }

        if (isSlicing || state.scanBlend > 0.02) {
          var scanPt = GEO.projectToScreen([0, isSlicing ? state.slicePosY : state.scanY, isCoronal ? state.slicePosZ : 0], vp, w, h);
          if (scanPt.visible) {
            ctx2d.strokeStyle = dark ? 'rgba(94, 234, 212, 0.62)' : 'rgba(23, 102, 95, 0.55)';
            ctx2d.lineWidth = 1.5;
            ctx2d.beginPath();
            ctx2d.ellipse(scanPt.x, scanPt.y, Math.min(w * 0.24, 130), 16, 0, 0, Math.PI * 2);
            ctx2d.stroke();
          }
        // Subtle Institutional Watermark on Layer-3 2D Safe Fallback (Clear of bottom dock & orbit hint)
        if (w >= 540) {
          ctx2d.fillStyle = dark ? 'rgba(203, 213, 225, 0.34)' : 'rgba(15, 23, 42, 0.28)';
          ctx2d.font = '600 9.5px "JetBrains Mono", monospace';
          ctx2d.textAlign = 'center';
          ctx2d.fillText('© RAJAVITHI HOSPITAL COE • ANATOMY 3D', w * 0.5, Math.max(26, h - 58));
        }
        ctx2d.restore();
      }

      registerAndStartLoop(myLoopId, frame, function () {
        lastTs = performance.now();
      });
      notifyEngineReady();
      return true;
    }

    // ------------------------------------------------------------------------
    // H. PUBLIC CONTROLLER API (100% BACKWARD COMPATIBLE + v6.2 IP METADATA)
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
      setPerformanceMode: function (mode) {
        var next = (mode === 'ultra' || mode === 'smooth') ? mode : 'auto';
        state.perfMode = next;
        perfGov.lowStreak = 0;
        perfGov.highStreak = 0;
        perfGov.cooldownUntil = performance.now() + 2500;
        if (state.backend === 'webgpu') {
          var targetTier = next === 'smooth' ? 'smooth_gpu' : (next === 'ultra' ? 'ultra' : pickInitialWebGpuTier());
          applyTierParameters(targetTier, true);
        } else {
          syncPerfUi();
        }
        return getPerformanceSnapshot();
      },
      getPerformanceState: getPerformanceSnapshot,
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
      pause: function () {
        if (state.destroyed) return true;
        if (state.paused) return true;
        state.paused = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        perfGov.winStart = 0;
        perfGov.winFrames = 0;
        perfGov.lowStreak = 0;
        perfGov.highStreak = 0;
        ptr.active = false;
        ptr.dragging = false;
        activeTouches = {};
        pinchDistStart = 0;
        canvasHost.classList.remove('rja3d-dragging');
        if (typeof options.onPauseChange === 'function') {
          options.onPauseChange(true, getPerformanceSnapshot());
        }
        return true;
      },
      resume: function () {
        if (state.destroyed) return false;
        var wasPaused = state.paused;
        state.paused = false;
        domSize.dirty = true;
        perfGov.winStart = 0;
        perfGov.winFrames = 0;
        perfGov.lowStreak = 0;
        perfGov.highStreak = 0;
        perfGov.cooldownUntil = performance.now() + 2200;
        if (typeof activeResumeLoop === 'function') {
          activeResumeLoop();
        }
        if (wasPaused && typeof options.onPauseChange === 'function') {
          options.onPauseChange(false, getPerformanceSnapshot());
        }
        return true;
      },
      isPaused: function () {
        return Boolean(state.paused);
      },
      getOrgansData: GEO.cloneOrgansData,
      evalTelemetryWave: GEO.evalTelemetryWave,
      destroy: function () {
        state.destroyed = true;
        teardownActiveBackend();
        if (resizeObserver) { try { resizeObserver.disconnect(); } catch (_) {} resizeObserver = null; }
        global.removeEventListener('resize', onWindowResize);
        canvasHost.removeEventListener('contextmenu', onPreventCanvasSave);
        canvasHost.removeEventListener('dragstart', onPreventCanvasSave);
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
        perfModeBtn.removeEventListener('click', onCyclePerfClick);
        perfPill.removeEventListener('click', onCyclePerfClick);
        phase2Dock.removeEventListener('pointerdown', onStopProp);
        slicePanel.removeEventListener('pointerdown', onStopProp);
        topCenterBar.removeEventListener('pointerdown', onStopProp);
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
    // I. 3-LAYER FAILSAFE BOOTSTRAP: WEBGPU -> WEBGL2 -> RETINA 2D FALLBACK
    // ------------------------------------------------------------------------
    refreshMetrics(true);
    state.camDist = state.targetCamDist;
    state.lookAt = state.targetLookAt.slice();

    (async function () {
      activeMeshes = GEO.buildAllMeshes();
      var started = false;

      try { started = await bootWebGPU(activeMeshes); } catch (_) { started = false; }

      if (!started && !state.destroyed) {
        try { started = bootWebGL2(activeMeshes); } catch (_) { started = false; }
      }

      if (!started && !state.destroyed) {
        started = bootCanvas2DFallback();
      }
    })();

    return controller;
  }

  global.RJCLOUD_ANATOMY_3D = {
    version: '6.2.1-adaptive-ultra65k-ondemand-pause-ip',
    COPYRIGHT_META: COPYRIGHT_META,
    mount: mount,
    getOrgansData: function () { var g = getGeo(); return g ? g.cloneOrgansData() : []; },
    evalTelemetryWave: function (id, t) { var g = getGeo(); return g ? g.evalTelemetryWave(id, t) : 0; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
