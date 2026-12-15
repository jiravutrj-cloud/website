/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy Engine (v7.0 — Apple Intelligence Edition)
 * File: anatomy-3d-engine.js (Protected Production Module • Zero Placeholders)
 * License: Educational & Public Health Information Use Only. Unauthorized copying,
 *          3D canvas scraping, shader extraction, reverse engineering, or commercial use is prohibited.
 *
 * Key v7.0 Upgrades (Apple Intelligence & Liquid Glass Spatial Observatory):
 *  1. Liquid Glass Dynamic Capsule & Apple Intelligence Prismatic Edge Aura:
 *     - Unified floating Liquid Glass controls capsule + animated prismatic AI glow
 *  2. 4-Stage Organ Journey Scrubber ("1 Donor = 8 Lives"):
 *     - Living 37°C -> Cold Chain 4°C -> Explode 8 Organs -> Transplant & Reperfusion 37°C
 *     - Supports manual stage scrubbing and automatic guided playback
 *  3. Spatial Visual Intelligence Smart Callouts:
 *     - Interactive tap-to-inspect anatomical callouts with Spotlight Micro-Pill
 *     - Dispatches `rjcloud:anatomy-callout-ask` to AI Master Ultra 7.0
 *  4. Critically-Damped Spring Camera Physics & Hemodynamic Lighting Sync:
 *     - Smooth visionOS-style inertial camera transitions + cardiac-synced pedestal glow
 *  5. Compound Multi-State 3D Director API (`applyDirectorPreset`) + 3-Layer Anti-Black-Screen
 *  6. Official Rajavithi Hospital IP Protection Layer + Verified Syntax Fix on Layer-3 2D
 *
 * Requires Module 1 & Module 2 loaded beforehand (async = false):
 *   1. ./anatomy-3d-geometry.js  -> window.__RJA3D_GEO
 *   2. ./anatomy-3d-shaders.js   -> window.__RJA3D_SHADERS
 *   3. ./anatomy-3d-engine.js    -> window.RJCLOUD_ANATOMY_3D
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v7-liquid';
  var ipBannerLogged = false;
  var microAudioCtx = null;

  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    shortTH: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Vita-Lumina 7.0',
    shortEN: '© 2026–2027 Rajavithi Hospital COE in Organ Transplantation • Vita-Lumina 7.0',
    license: 'Educational & Public Health Use Only — All Rights Reserved (Copyright Act B.E. 2537)',
    module: 'anatomy-3d-engine.js',
    version: '7.0.0-vita-lumina-apple-intelligence'
  });

  // 4-Stage Organ Journey Story Definitions ("1 Donor = 8 Lives")
  var STORY_STAGES = [
    { id: 0, icon: '💓', th: '1. มีชีวิต 37°C', en: '1. Living 37°C', descTH: 'สรีรวิทยาปกติ 72 BPM • หายใจ 15 ครั้ง/นาที', descEN: 'Normal 72 BPM & 15 breaths/min physiology' },
    { id: 1, icon: '❄️', th: '2. ถนอม 4°C', en: '2. Cold 4°C', descTH: 'เก็บรักษา Cold Chain 2–4°C ชะลอเมตาบอลิซึม', descEN: 'Cold Chain 2–4°C preservation & CIT window' },
    { id: 2, icon: '💥', th: '3. แยก 8 อวัยวะ', en: '3. Explode 8', descTH: '1 ผู้บริจาคต่อชีวิตใหม่ได้สูงสุดถึง 8 ชีวิต', descEN: '1 donor saves up to 8 new lives + tissues' },
    { id: 3, icon: '🔥', th: '4. ปลูกถ่ายคืนชีพ', en: '4. Reperfuse 37°C', descTH: 'ปลูกถ่ายไตและคืนเลือดอุ่น 37°C สู่ผู้รับ', descEN: 'Transplant graft & warm 37°C reperfusion' }
  ];

  function logIpNoticeOnce() {
    if (ipBannerLogged) return;
    ipBannerLogged = true;
    try {
      if (typeof console !== 'undefined' && console.log) {
        console.log(
          '%c © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี %c Vita-Lumina 3D Anatomy 7.0 — Apple Intelligence Edition ',
          'background:#0f766e;color:#fff;font-weight:700;padding:3px 7px;border-radius:4px 0 0 4px;',
          'background:#0f172a;color:#5eead4;padding:3px 7px;border-radius:0 4px 4px 0;'
        );
      }
    } catch (_) {}
  }

  // Soft Apple-style acoustic crystal micro-feedback (zero external files)
  function playCrystalTap(freq) {
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!microAudioCtx) microAudioCtx = new AC();
      if (microAudioCtx.state === 'suspended') microAudioCtx.resume().catch(function () {});
      var t0 = microAudioCtx.currentTime + 0.005;
      var osc = microAudioCtx.createOscillator();
      var gain = microAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq || 660, t0);
      osc.frequency.exponentialRampToValueAtTime((freq || 660) * 1.18, t0 + 0.09);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.028, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      osc.connect(gain);
      gain.connect(microAudioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.18);
    } catch (_) {}
  }

  function getGeo() { return global.__RJA3D_GEO || null; }
  function getShaders() { return global.__RJA3D_SHADERS || null; }

  // ==========================================================================
  // 1. APPLE INTELLIGENCE LIQUID GLASS & RETINA DISPLAY STYLES
  // ==========================================================================
  function injectEngineStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '@keyframes rja3dPrismSpin{0%{background-position:0% 50%;}50%{background-position:100% 50%;}100%{background-position:0% 50%;}}',
      '@keyframes rja3dPopIn{0%{opacity:0;transform:translate3d(-50%,8px,0) scale(0.94);}100%{opacity:1;transform:translate3d(-50%,0,0) scale(1);}}',
      '.rja3d-wrap{position:relative;width:100%;height:100%;min-height:360px;background:transparent;border:none;outline:none;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Prompt","Anuphan",sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-optical-sizing:auto;}',
      '.rja3d-canvas-host{position:absolute;inset:0;z-index:2;width:100%;height:100%;cursor:grab;background:transparent;border:none;touch-action:pan-y;}',
      '.rja3d-canvas-host.rja3d-dragging{cursor:grabbing;}',
      '.rja3d-canvas-host canvas{display:block;width:100%;height:100%;border:none;outline:none;background:transparent !important;}',
      /* Apple Intelligence Prismatic Edge Aura */
      '.rja3d-ai-aura{position:absolute;inset:0;z-index:10;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity 0.45s cubic-bezier(0.22,1,0.36,1);padding:2.5px;background:linear-gradient(125deg,#14b8a6,#38bdf8,#a855f7,#f59e0b,#14b8a6);background-size:280% 280%;-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;filter:drop-shadow(0 0 12px rgba(56,189,248,0.45));}',
      '.rja3d-wrap.rja3d-ai-active .rja3d-ai-aura{opacity:0.92;animation:rja3dPrismSpin 3.6s ease infinite;}',
      /* Frameless Orbit Hint — lifted cleanly above Liquid Glass capsule */
      '.rja3d-hud-bottom{position:absolute;left:0;right:0;bottom:44px;z-index:8;display:flex;align-items:center;justify-content:center;pointer-events:none;}',
      '.rja3d-orbit-hint{display:inline-flex;align-items:center;gap:5px;color:#17665f;opacity:0.86;font-size:10.5px;font-weight:700;letter-spacing:0.01em;text-shadow:0 1px 8px rgba(255,255,255,0.94);transition:opacity 0.25s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-orbit-hint{color:#5eead4;text-shadow:0 1px 10px rgba(8,12,20,0.96);}',
      '.rja3d-wrap.rja3d-interacted .rja3d-orbit-hint{opacity:0.52;}',
      /* Reset Camera Liquid Glass Circle */
      '.rja3d-reset-btn{position:absolute;right:10px;bottom:8px;z-index:13;width:32px;height:32px;border-radius:9999px;border:1px solid rgba(255,255,255,0.72);background:rgba(255,255,255,0.56);backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);box-shadow:0 6px 18px rgba(15,23,42,0.10),inset 0 1px 0 rgba(255,255,255,0.88);color:#17665f;opacity:0.94;display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;cursor:pointer;pointer-events:auto;transition:transform 0.2s cubic-bezier(0.22,1,0.36,1),color 0.18s ease,background-color 0.18s ease;}',
      '.rja3d-reset-btn:hover{opacity:1;color:#c83357;background:rgba(255,255,255,0.88);transform:scale(1.08);}',
      '.rja3d-reset-btn:active{transform:scale(0.92);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn{background:rgba(16,24,38,0.68);border-color:rgba(255,255,255,0.18);color:#5eead4;box-shadow:0 6px 20px rgba(0,0,0,0.42),inset 0 1px 0 rgba(255,255,255,0.12);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn:hover{color:#fda4af;background:rgba(28,40,58,0.88);}',
      /* Liquid Glass Dynamic Capsule (Bottom Clinical Dock) */
      '.rja3d-phase2-dock{position:absolute;left:10px;bottom:7px;z-index:13;display:flex;flex-wrap:nowrap;align-items:center;gap:4px;padding:3px 4px;border-radius:9999px;background:rgba(255,255,255,0.56);backdrop-filter:blur(22px) saturate(185%);-webkit-backdrop-filter:blur(22px) saturate(185%);border:1px solid rgba(255,255,255,0.78);box-shadow:0 10px 26px -8px rgba(15,23,42,0.16),inset 0 1px 0 rgba(255,255,255,0.92);max-width:calc(100% - 58px);overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;pointer-events:auto;}',
      '.rja3d-wrap.rja3d-dark .rja3d-phase2-dock{background:rgba(14,22,36,0.68);border-color:rgba(255,255,255,0.16);box-shadow:0 12px 28px -8px rgba(0,0,0,0.58),inset 0 1px 0 rgba(255,255,255,0.12);}',
      '.rja3d-phase2-dock::-webkit-scrollbar{display:none;}',
      '.rja3d-p2-btn{flex-shrink:0;white-space:nowrap;height:27px;padding:0 9px;border-radius:9999px;border:1px solid transparent;background:transparent;color:#0f2f2c;opacity:0.94;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-family:inherit;font-size:10px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;cursor:pointer;pointer-events:auto;transition:transform 0.16s cubic-bezier(0.22,1,0.36,1),color 0.18s ease,background-color 0.18s ease,border-color 0.18s ease,box-shadow 0.18s ease;}',
      '.rja3d-p2-btn:hover{background:rgba(255,255,255,0.72);color:#0f766e;}',
      '.rja3d-p2-btn:active{transform:scale(0.94);}',
      '.rja3d-p2-btn.rja3d-is-exploded,.rja3d-p2-btn.rja3d-p2-rose{background:rgba(200,51,87,0.16);border-color:rgba(200,51,87,0.44);color:#a61b3f;}',
      '.rja3d-p2-btn.rja3d-p2-teal{background:rgba(15,118,110,0.16);border-color:rgba(15,118,110,0.48);color:#0f514b;}',
      '.rja3d-p2-btn.rja3d-p2-ice{background:rgba(14,165,233,0.18);border-color:rgba(14,165,233,0.52);color:#03598a;}',
      '.rja3d-p2-btn.rja3d-p2-amber{background:rgba(217,119,6,0.16);border-color:rgba(217,119,6,0.46);color:#92400e;}',
      '.rja3d-p2-btn.rja3d-p2-prism{background:linear-gradient(125deg,rgba(20,184,166,0.22),rgba(56,189,248,0.22),rgba(168,85,247,0.22));border-color:rgba(56,189,248,0.52);color:#0f4c5c;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn{color:#d8f5f0;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn:hover{background:rgba(255,255,255,0.12);color:#5eead4;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-is-exploded,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-rose{color:#fda4af;border-color:rgba(253,164,175,0.50);background:rgba(76,24,42,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-teal{color:#5eead4;border-color:rgba(94,234,212,0.52);background:rgba(15,62,58,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-ice{color:#7dd3fc;border-color:rgba(125,211,252,0.55);background:rgba(12,48,74,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-amber{color:#fde68a;border-color:rgba(253,230,138,0.50);background:rgba(66,46,14,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-prism{color:#e0f2fe;border-color:rgba(125,211,252,0.55);background:linear-gradient(125deg,rgba(20,184,166,0.34),rgba(56,189,248,0.32),rgba(168,85,247,0.34));}',
      /* Interactive MRI Slicer Liquid Glass Pill */
      '.rja3d-slice-panel{position:absolute;left:10px;bottom:48px;z-index:14;display:none;align-items:center;gap:7px;padding:5px 11px;border-radius:9999px;background:rgba(255,255,255,0.68);backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);border:1px solid rgba(15,118,110,0.40);box-shadow:0 8px 22px rgba(15,30,50,0.12),inset 0 1px 0 rgba(255,255,255,0.88);color:#0f172a;font-family:inherit;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;pointer-events:auto;max-width:calc(100% - 20px);}',
      '.rja3d-slice-panel.rja3d-slice-open{display:inline-flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-panel{background:rgba(14,22,36,0.78);border-color:rgba(94,234,212,0.44);color:#f8fafc;}',
      '.rja3d-slice-range{width:108px;accent-color:#17665f;cursor:pointer;height:16px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-range{accent-color:#5eead4;}',
      '.rja3d-slice-axis-btn{border:none;border-radius:9999px;padding:3px 8px;background:rgba(23,102,95,0.16);color:#145952;font-family:inherit;font-size:9.5px;font-weight:700;cursor:pointer;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-axis-btn{background:rgba(94,234,212,0.18);color:#5eead4;}',
      /* 4-Stage Organ Journey Story Scrubber (Dynamic Island Style) */
      '.rja3d-story-panel{position:absolute;left:50%;bottom:48px;transform:translate3d(-50%,0,0);z-index:15;display:none;flex-direction:column;gap:5px;padding:7px 10px;border-radius:20px;background:rgba(255,255,255,0.72);backdrop-filter:blur(24px) saturate(190%);-webkit-backdrop-filter:blur(24px) saturate(190%);border:1px solid rgba(255,255,255,0.86);box-shadow:0 14px 32px -10px rgba(15,23,42,0.22),inset 0 1px 0 rgba(255,255,255,0.92);color:#0f172a;pointer-events:auto;max-width:calc(100% - 20px);animation:rja3dPopIn 0.28s cubic-bezier(0.22,1,0.36,1);}',
      '.rja3d-story-panel.rja3d-story-open{display:flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-panel{background:rgba(14,22,36,0.82);border-color:rgba(94,234,212,0.30);color:#f8fafc;box-shadow:0 16px 36px -10px rgba(0,0,0,0.65);}',
      '.rja3d-story-row{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none;}',
      '.rja3d-story-row::-webkit-scrollbar{display:none;}',
      '.rja3d-story-step{flex-shrink:0;border:1px solid transparent;border-radius:9999px;padding:4px 9px;background:rgba(15,23,42,0.05);color:#334155;font-family:inherit;font-size:10px;font-weight:700;cursor:pointer;transition:all 0.18s ease;}',
      '.rja3d-story-step.rja3d-step-active{background:linear-gradient(135deg,#0f766e,#0284c7);color:#ffffff;box-shadow:0 4px 12px rgba(15,118,110,0.35);}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-step{background:rgba(255,255,255,0.08);color:#cbd5e1;}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-step.rja3d-step-active{background:linear-gradient(135deg,#14b8a6,#38bdf8);color:#06121b;}',
      '.rja3d-story-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;font-weight:600;color:#0f766e;padding:0 3px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-meta{color:#5eead4;}',
      /* Spatial Visual Intelligence Spotlight Popover */
      '.rja3d-callout-popover{position:absolute;left:50%;top:48px;transform:translate3d(-50%,0,0);z-index:16;display:none;align-items:center;gap:8px;padding:7px 12px;border-radius:9999px;background:rgba(255,255,255,0.82);backdrop-filter:blur(24px) saturate(195%);-webkit-backdrop-filter:blur(24px) saturate(195%);border:1px solid rgba(56,189,248,0.48);box-shadow:0 12px 30px -8px rgba(15,23,42,0.22),0 0 18px -4px rgba(56,189,248,0.32);color:#0f172a;pointer-events:auto;max-width:calc(100% - 24px);animation:rja3dPopIn 0.24s cubic-bezier(0.22,1,0.36,1);}',
      '.rja3d-callout-popover.rja3d-pop-open{display:inline-flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-popover{background:rgba(14,22,38,0.88);border-color:rgba(94,234,212,0.48);color:#f8fafc;}',
      '.rja3d-pop-ask{border:none;border-radius:9999px;padding:4px 10px;background:linear-gradient(125deg,#0f766e,#0284c7,#7c3aed);color:#ffffff;font-family:inherit;font-size:10px;font-weight:700;cursor:pointer;white-space:nowrap;box-shadow:0 4px 12px rgba(2,132,199,0.35);}',
      '.rja3d-pop-close{border:none;background:transparent;color:inherit;opacity:0.65;font-size:12px;font-weight:700;cursor:pointer;padding:2px 4px;}',
      /* Bilingual TH / EN + Live Adaptive Performance Telemetry Pill (Top Center) */
      '.rja3d-top-center{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:13;display:inline-flex;align-items:center;gap:6px;pointer-events:none;max-width:calc(100% - 20px);}',
      '.rja3d-lang-bar{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9999px;background:rgba(255,255,255,0.44);backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,0.68);box-shadow:0 4px 12px rgba(15,30,50,0.08),inset 0 1px 0 rgba(255,255,255,0.72);pointer-events:auto;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-bar{background:rgba(18,26,38,0.54);border-color:rgba(255,255,255,0.14);box-shadow:0 4px 14px rgba(0,0,0,0.28);}',
      '.rja3d-lang-btn{border:none;border-radius:9999px;padding:3px 9px;background:transparent;color:#334155;font-family:inherit;font-size:10px;font-weight:700;letter-spacing:0.03em;cursor:pointer;transition:background-color 0.18s ease,color 0.18s ease,box-shadow 0.18s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn{color:#cbd5e1;}',
      '.rja3d-lang-btn.rja3d-lang-active{background:rgba(23,102,95,0.90);color:#ffffff;box-shadow:0 2px 6px rgba(23,102,95,0.35);}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn.rja3d-lang-active{background:rgba(94,234,212,0.26);color:#5eead4;box-shadow:inset 0 0 0 1px rgba(94,234,212,0.45);}',
      '.rja3d-perf-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:9999px;background:rgba(255,255,255,0.44);backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,0.64);color:#17665f;font-family:"JetBrains Mono","SF Mono",ui-monospace,monospace;font-size:9.5px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:auto;cursor:pointer;transition:background-color 0.18s ease,border-color 0.18s ease;}',
      '.rja3d-perf-pill:hover{background:rgba(255,255,255,0.78);border-color:rgba(23,102,95,0.50);}',
      '.rja3d-wrap.rja3d-dark .rja3d-perf-pill{background:rgba(16,24,36,0.56);border-color:rgba(94,234,212,0.26);color:#5eead4;}',
      '.rja3d-wrap.rja3d-dark .rja3d-perf-pill:hover{background:rgba(24,38,54,0.82);border-color:rgba(94,234,212,0.55);}',
      '.rja3d-perf-dot{width:6px;height:6px;border-radius:9999px;background:#10b981;box-shadow:0 0 6px rgba(16,185,129,0.75);flex-shrink:0;}',
      '.rja3d-perf-pill.rja3d-tier-ultra .rja3d-perf-dot{background:#f59e0b;box-shadow:0 0 8px rgba(245,158,11,0.82);}',
      '.rja3d-perf-pill.rja3d-tier-safe .rja3d-perf-dot{background:#38bdf8;box-shadow:0 0 8px rgba(56,189,248,0.82);}',
      /* Flanking 2-Column Frosted Glass Organ Selector Overlay */
      '.rja3d-organ-col{position:absolute;top:52px;z-index:11;display:flex;flex-direction:column;gap:7px;width:clamp(124px,23%,168px);pointer-events:none;}',
      '.rja3d-organ-col-left{left:10px;}',
      '.rja3d-organ-col-right{right:10px;}',
      '.rja3d-glass-organ-btn{display:flex;align-items:center;gap:7px;width:100%;padding:6px 9px;border-radius:15px;border:1px solid rgba(255,255,255,0.58);background:rgba(255,255,255,0.34);backdrop-filter:blur(14px) saturate(165%);-webkit-backdrop-filter:blur(14px) saturate(165%);box-shadow:0 4px 12px rgba(15,30,50,0.06),inset 0 1px 0 rgba(255,255,255,0.68);color:#0f172a;text-align:left;cursor:pointer;pointer-events:auto;transition:transform 0.18s cubic-bezier(0.22,1,0.36,1),background-color 0.2s ease,border-color 0.2s ease,box-shadow 0.2s ease;}',
      '.rja3d-glass-organ-btn:hover{transform:translateY(-1.5px);background:rgba(255,255,255,0.58);border-color:rgba(23,102,95,0.48);}',
      '.rja3d-glass-organ-btn:active{transform:scale(0.96);}',
      '.rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(23,102,95,0.20);border-color:rgba(23,102,95,0.74);box-shadow:0 6px 16px rgba(23,102,95,0.20),inset 0 1px 0 rgba(255,255,255,0.74);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn{background:rgba(16,24,36,0.42);border-color:rgba(255,255,255,0.14);box-shadow:0 4px 14px rgba(0,0,0,0.28),inset 0 1px 0 rgba(255,255,255,0.09);color:#f8fafc;}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn:hover{background:rgba(26,38,56,0.64);border-color:rgba(94,234,212,0.45);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(24,78,76,0.52);border-color:rgba(94,234,212,0.80);box-shadow:0 0 16px rgba(94,234,212,0.24);}',
      '.rja3d-glass-icon{width:26px;height:26px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;background:rgba(255,255,255,0.52);box-shadow:inset 0 1px 2px rgba(15,30,50,0.10);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-icon{background:rgba(255,255,255,0.08);box-shadow:inset 0 1px 2px rgba(0,0,0,0.35);}',
      '.rja3d-glass-text{min-width:0;line-height:1.18;display:flex;flex-direction:column;}',
      '.rja3d-glass-name{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 6px rgba(255,255,255,0.90);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-name{text-shadow:0 1px 8px rgba(8,12,20,0.94);}',
      '.rja3d-glass-sub{font-size:9px;font-weight:600;color:#17665f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;text-shadow:0 1px 6px rgba(255,255,255,0.90);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-sub{color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.94);}',
      /* Interactive 3D-to-2D Projected Smart Callouts */
      '.rja3d-callout-layer{position:absolute;inset:0;z-index:9;pointer-events:none;overflow:hidden;}',
      '.rja3d-callout-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}',
      '.rja3d-callout-card{position:absolute;left:0;top:0;max-width:176px;padding:5px 9px;border-radius:13px;border:1px solid rgba(255,255,255,0.72);background:rgba(255,255,255,0.66);backdrop-filter:blur(14px) saturate(165%);-webkit-backdrop-filter:blur(14px) saturate(165%);box-shadow:0 6px 18px rgba(15,30,50,0.12);color:#0f172a;line-height:1.22;opacity:0;transform:translate3d(-999px,-999px,0);pointer-events:none;cursor:pointer;transition:opacity 0.2s ease,border-color 0.2s ease,box-shadow 0.2s ease;will-change:transform,opacity;}',
      '.rja3d-callout-card.rja3d-callout-visible{pointer-events:auto;}',
      '.rja3d-callout-card.rja3d-callout-visible:hover{border-color:#0f766e;box-shadow:0 8px 22px rgba(15,118,110,0.22);}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card{background:rgba(14,22,34,0.74);border-color:rgba(94,234,212,0.38);color:#f8fafc;box-shadow:0 6px 18px rgba(0,0,0,0.42);}',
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
      '.rja3d-wrap.rja3d-compact .rja3d-p2-btn{height:25px;padding:0 7px;font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-panel,.rja3d-wrap.rja3d-compact .rja3d-story-panel{bottom:44px;z-index:15;padding:5px 8px;}',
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
  // 2. ENGINE MOUNT CONTROLLER (v7.0 APPLE INTELLIGENCE + 3-LAYER FAILSAFE)
  // ==========================================================================
  function mount(options) {
// ... existing code ...
    wrapEl.className = 'rja3d-wrap' + (options.isDark ? ' rja3d-dark' : '');
    wrapEl.setAttribute('data-copyright', COPYRIGHT_META.shortEN);

    var aiAuraEl = document.createElement('div');
    aiAuraEl.className = 'rja3d-ai-aura';
    aiAuraEl.setAttribute('aria-hidden', 'true');

    var canvasHost = document.createElement('div');
    canvasHost.className = 'rja3d-canvas-host';
    canvasHost.setAttribute('role', 'img');
// ... existing code ...
    // Clinical & Performance Controls Dock (Liquid Glass Dynamic Capsule)
    var phase2Dock = document.createElement('div');
    phase2Dock.className = 'rja3d-phase2-dock';
    phase2Dock.setAttribute('data-rja3d-glass', 'capsule');
    phase2Dock.setAttribute('aria-label', 'Clinical & Performance Controls');

    var storyBtn = document.createElement('button');
    storyBtn.type = 'button'; storyBtn.className = 'rja3d-p2-btn';

    var explodeBtn = document.createElement('button');
    explodeBtn.type = 'button'; explodeBtn.className = 'rja3d-p2-btn';
// ... existing code ...
    var perfModeBtn = document.createElement('button');
    perfModeBtn.type = 'button'; perfModeBtn.className = 'rja3d-p2-btn';

    phase2Dock.appendChild(storyBtn);
    phase2Dock.appendChild(explodeBtn);
    phase2Dock.appendChild(sliceBtn);
    phase2Dock.appendChild(thermalBtn);
    phase2Dock.appendChild(txBtn);
    phase2Dock.appendChild(calloutBtn);
    phase2Dock.appendChild(perfModeBtn);

    // 4-Stage Organ Journey Story Scrubber Pill ("1 Donor = 8 Lives")
    var storyPanel = document.createElement('div');
    storyPanel.className = 'rja3d-story-panel';
    storyPanel.setAttribute('data-rja3d-glass', 'capsule');
    var storyRow = document.createElement('div');
    storyRow.className = 'rja3d-story-row';
    var storyStepBtns = STORY_STAGES.map(function (stObj) {
      var sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'rja3d-story-step';
      sb.setAttribute('data-rja3d-story', String(stObj.id));
      storyRow.appendChild(sb);
      return sb;
    });
    var storyMetaRow = document.createElement('div');
    storyMetaRow.className = 'rja3d-story-meta';
    var storyDescEl = document.createElement('span');
    var storyAutoBtn = document.createElement('button');
    storyAutoBtn.type = 'button';
    storyAutoBtn.className = 'rja3d-slice-axis-btn';
    storyMetaRow.appendChild(storyDescEl);
    storyMetaRow.appendChild(storyAutoBtn);
    storyPanel.appendChild(storyRow);
    storyPanel.appendChild(storyMetaRow);

    // Spatial Visual Intelligence Callout Spotlight Popover
    var calloutPopover = document.createElement('div');
    calloutPopover.className = 'rja3d-callout-popover';
    calloutPopover.setAttribute('data-rja3d-glass', 'capsule');
    var popTitleEl = document.createElement('span');
    popTitleEl.style.cssText = 'font-size:10.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px;';
    var popAskBtn = document.createElement('button');
    popAskBtn.type = 'button';
    popAskBtn.className = 'rja3d-pop-ask';
    var popCloseBtn = document.createElement('button');
    popCloseBtn.type = 'button';
    popCloseBtn.className = 'rja3d-pop-close';
    popCloseBtn.textContent = '✕';
    popCloseBtn.setAttribute('aria-label', 'Close');
    calloutPopover.appendChild(popTitleEl);
    calloutPopover.appendChild(popAskBtn);
    calloutPopover.appendChild(popCloseBtn);

    // Interactive MRI Slicer Slider Pill
// ... existing code ...
      var card = document.createElement('div');
      card.className = 'rja3d-callout-card rja3d-acc-' + (anc.accent || 'teal');
      card.setAttribute('data-rja3d-callout', anc.id);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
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
    wrapEl.appendChild(aiAuraEl);
    wrapEl.appendChild(calloutLayer);
    wrapEl.appendChild(calloutPopover);
    wrapEl.appendChild(topCenterBar);
    wrapEl.appendChild(leftColEl);
    wrapEl.appendChild(rightColEl);
    wrapEl.appendChild(hudBottom);
    wrapEl.appendChild(storyPanel);
    wrapEl.appendChild(slicePanel);
    wrapEl.appendChild(phase2Dock);
    wrapEl.appendChild(resetBtn);
    hostEl.appendChild(wrapEl);
// ... existing code ...
      targetLookAt: [0.0, 0.08, 0.0],
      camVel: { yaw: 0.0, pitch: 0.0, dist: 0.0, lookAt: [0.0, 0.0, 0.0] },
      aspect: 0.85,
      storyOpen: false,
      storyStage: 0,
      storyAutoPlay: false,
      storyTimer: 0.0,
      aiAuraActive: false,
      aiAuraUntil: 0,
      selectedCallout: null,
      organAlpha: {},
// ... existing code ...
      var expOn = state.targetExplode > 0.1;
      explodeBtn.classList.toggle('rja3d-is-exploded', expOn);
      explodeBtn.setAttribute('aria-pressed', expOn ? 'true' : 'false');
      explodeBtn.textContent = expOn ? tText('explodeOn', '💥 รวมกลับ') : tText('explodeOff', '💥 แยก 8');

      storyBtn.classList.toggle('rja3d-p2-prism', state.storyOpen || state.storyAutoPlay);
      storyBtn.setAttribute('aria-pressed', state.storyOpen ? 'true' : 'false');
      storyBtn.textContent = isEn ? '✨ Story 4' : '✨ สตอรี่ 4 ขั้น';
      storyPanel.classList.toggle('rja3d-story-open', state.storyOpen);
      for (var si = 0; si < storyStepBtns.length; si++) {
        var stDef = STORY_STAGES[si];
        storyStepBtns[si].textContent = stDef.icon + ' ' + (isEn ? stDef.en : stDef.th);
        storyStepBtns[si].classList.toggle('rja3d-step-active', state.storyStage === stDef.id);
      }
      var activeSt = STORY_STAGES[state.storyStage] || STORY_STAGES[0];
      storyDescEl.textContent = isEn ? activeSt.descEN : activeSt.descTH;
      storyAutoBtn.textContent = state.storyAutoPlay
        ? (isEn ? '❚❚ Pause' : '❚❚ หยุดเล่น')
        : (isEn ? '▶ Auto Play' : '▶ เล่นอัตโนมัติ');

      if (state.selectedCallout) {
        popTitleEl.textContent = isEn ? state.selectedCallout.labelEN : state.selectedCallout.labelTH;
        popAskBtn.textContent = isEn ? '✦ Ask AI Master' : '✦ ถาม AI Master';
        calloutPopover.classList.add('rja3d-pop-open');
      } else {
        calloutPopover.classList.remove('rja3d-pop-open');
      }

      var isSlicing = state.sliceMode !== 'off';
// ... existing code ...
        if (!shouldShow) {
          item.line.style.display = 'none';
          item.dot.style.display = 'none';
          item.ring.style.display = 'none';
          item.card.style.opacity = '0';
          item.card.classList.remove('rja3d-callout-visible');
          continue;
        }
// ... existing code ...
        if (!proj.visible || clipped) {
          item.line.style.display = 'none';
          item.dot.style.display = 'none';
          item.ring.style.display = 'none';
          item.card.style.opacity = '0';
          item.card.classList.remove('rja3d-callout-visible');
          continue;
        }
// ... existing code ...
        item.card.style.transform = 'translate3d(' + boxX.toFixed(1) + 'px,' + targetY.toFixed(1) + 'px,0)';
        item.card.style.opacity = '1';
        item.card.classList.add('rja3d-callout-visible');

        lastAnchorPositions.push({
// ... existing code ...
    // ------------------------------------------------------------------------
    // E. SIMULATION TICK (CRITICALLY-DAMPED SPRING CAMERA + STORY + HEMODYNAMICS)
    // ------------------------------------------------------------------------
    function stepSim(dt, timeSec) {
      // Critically-damped Apple spring physics for camera orbit, zoom & lookAt
      var camK = 48.0, camD = 13.8;
      var yawAcc = (state.targetYaw - state.yaw) * camK - state.camVel.yaw * camD;
      state.camVel.yaw += yawAcc * dt;
      state.yaw += state.camVel.yaw * dt;

      var pitchAcc = (state.targetPitch - state.pitch) * camK - state.camVel.pitch * camD;
      state.camVel.pitch += pitchAcc * dt;
      state.pitch += state.camVel.pitch * dt;

      var distAcc = (state.targetCamDist - state.camDist) * camK - state.camVel.dist * camD;
      state.camVel.dist += distAcc * dt;
      state.camDist += state.camVel.dist * dt;

      for (var k = 0; k < 3; k++) {
        var lAcc = (state.targetLookAt[k] - state.lookAt[k]) * camK - state.camVel.lookAt[k] * camD;
        state.camVel.lookAt[k] += lAcc * dt;
        state.lookAt[k] += state.camVel.lookAt[k] * dt;
      }

      // Auto-fade Apple Intelligence Prismatic Edge Aura after duration
      if (state.aiAuraActive && state.aiAuraUntil > 0 && performance.now() >= state.aiAuraUntil) {
        state.aiAuraActive = false;
        state.aiAuraUntil = 0;
        wrapEl.classList.remove('rja3d-ai-active');
      }

      // 4-Stage Organ Journey Auto-Play Timer
      if (state.storyAutoPlay && state.storyOpen) {
        state.storyTimer += dt;
        if (state.storyTimer >= 5.2) {
          state.storyTimer = 0.0;
          controller.setStoryStage((state.storyStage + 1) % STORY_STAGES.length, true);
        }
      }

      var springK = 56.0, damping = 13.5;
// ... existing code ...
      // Hemodynamic Ambient Sync: pedestal ring breathes softly with cardiac systolic Lub-Dub
      var heartPh = GEO.computeOrganPhysioPhases('heart', physT);
      var hemoPulse = (heartPh[0] || 0) * (1.0 - state.coldBlend * 0.85);
      transparent.push({
        key: 'ring', model: GEO.mat4Identity(),
        baseColor: dark ? [0.36, 0.92, 0.84, 0.34 + hemoPulse * 0.22] : [0.14, 0.52, 0.48, 0.30 + hemoPulse * 0.18],
        rimColor: [0.46, 0.96, 0.88, 1.4],
        params: [0.0, 0.18 + hemoPulse * 0.48, 0.28, 0.0], animMeta: [0, 0, 0, 0], fxMeta: [0, 0, 1, 0], distSq: 999
      });
// ... existing code ...
    function onStopProp(e) { e.stopPropagation(); }
    function onResetClick(e) { e.stopPropagation(); playCrystalTap(580); controller.resetCamera(); }
    function onStoryBtnClick(e) { e.stopPropagation(); playCrystalTap(640); controller.toggleStoryPanel(); }
    function onStoryStepClick(e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-rja3d-story]') : null;
      if (!btn) return;
      e.stopPropagation();
      playCrystalTap(700);
      state.storyAutoPlay = false;
      controller.setStoryStage(parseInt(btn.getAttribute('data-rja3d-story'), 10) || 0, false);
    }
    function onStoryAutoClick(e) { e.stopPropagation(); playCrystalTap(740); controller.toggleStoryAutoPlay(); }
    function onCalloutLayerClick(e) {
      var card = e.target && e.target.closest ? e.target.closest('[data-rja3d-callout]') : null;
      if (!card) return;
      e.stopPropagation();
      var cid = card.getAttribute('data-rja3d-callout');
      var found = null;
      for (var i = 0; i < CALLOUT_ANCHORS.length; i++) {
        if (CALLOUT_ANCHORS[i].id === cid) { found = CALLOUT_ANCHORS[i]; break; }
      }
      if (!found) return;
      playCrystalTap(780);
      state.selectedCallout = found;
      controller.setAiAura(true, 2600);
      if (found.organId && state.selectedOrganId !== found.organId) {
        controller.selectOrgan(found.organId, true);
        if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(found.organId);
      }
      syncControlsUi();
    }
    function onPopAskClick(e) {
      e.stopPropagation();
      if (!state.selectedCallout) return;
      playCrystalTap(840);
      controller.setAiAura(true, 3400);
      var anc = state.selectedCallout;
      var payload = {
        calloutId: anc.id,
        organId: anc.organId,
        labelTH: anc.labelTH,
        labelEN: anc.labelEN,
        subTH: anc.subTH,
        subEN: anc.subEN,
        lang: state.lang
      };
      if (typeof options.onCalloutAsk === 'function') options.onCalloutAsk(payload);
      try { global.dispatchEvent(new CustomEvent('rjcloud:anatomy-callout-ask', { detail: payload })); } catch (_) {}
      state.selectedCallout = null;
      syncControlsUi();
    }
    function onPopCloseClick(e) {
      e.stopPropagation();
      state.selectedCallout = null;
      syncControlsUi();
    }
    function onExplodeClick(e) { e.stopPropagation(); playCrystalTap(620); controller.toggleExplode(); }
// ... existing code ...
    resetBtn.addEventListener('click', onResetClick);
    storyBtn.addEventListener('click', onStoryBtnClick);
    storyPanel.addEventListener('click', onStoryStepClick);
    storyAutoBtn.addEventListener('click', onStoryAutoClick);
    storyPanel.addEventListener('pointerdown', onStopProp);
    calloutLayer.addEventListener('click', onCalloutLayerClick);
    calloutPopover.addEventListener('pointerdown', onStopProp);
    popAskBtn.addEventListener('click', onPopAskClick);
    popCloseBtn.addEventListener('click', onPopCloseClick);
    explodeBtn.addEventListener('click', onExplodeClick);
// ... existing code ...
        if (isSlicing || state.scanBlend > 0.02) {
          var scanPt = GEO.projectToScreen([0, isSlicing ? state.slicePosY : state.scanY, isCoronal ? state.slicePosZ : 0], vp, w, h);
          if (scanPt.visible) {
            ctx2d.strokeStyle = dark ? 'rgba(94, 234, 212, 0.62)' : 'rgba(23, 102, 95, 0.55)';
            ctx2d.lineWidth = 1.5;
            ctx2d.beginPath();
            ctx2d.ellipse(scanPt.x, scanPt.y, Math.min(w * 0.24, 130), 16, 0, 0, Math.PI * 2);
            ctx2d.stroke();
          }
        }

        // Subtle Institutional Watermark on Layer-3 2D Safe Fallback (Clear of bottom dock & orbit hint)
        if (w >= 540) {
          ctx2d.fillStyle = dark ? 'rgba(203, 213, 225, 0.34)' : 'rgba(15, 23, 42, 0.28)';
          ctx2d.font = '600 9.5px "JetBrains Mono", monospace';
          ctx2d.textAlign = 'center';
          ctx2d.fillText('© RAJAVITHI HOSPITAL COE • VITA-LUMINA 7.0', w * 0.5, Math.max(26, h - 62));
        }
        ctx2d.restore();
      }
// ... existing code ...
    // ------------------------------------------------------------------------
    // H. PUBLIC CONTROLLER API (100% BACKWARD COMPATIBLE + v7.0 AI DIRECTOR)
    // ------------------------------------------------------------------------
    var controller = {
      setAiAura: function (active, durationMs) {
        state.aiAuraActive = Boolean(active);
        state.aiAuraUntil = (state.aiAuraActive && durationMs > 0) ? (performance.now() + durationMs) : 0;
        wrapEl.classList.toggle('rja3d-ai-active', state.aiAuraActive);
        return state.aiAuraActive;
      },
      toggleStoryPanel: function (forceOpen) {
        state.storyOpen = forceOpen !== undefined ? Boolean(forceOpen) : !state.storyOpen;
        if (state.storyOpen) {
          if (state.sliceMode !== 'off') state.sliceMode = 'off';
          controller.setStoryStage(state.storyStage, true);
        } else {
          state.storyAutoPlay = false;
        }
        syncControlsUi();
        return state.storyOpen;
      },
      setStoryStage: function (stageIdx, keepAuto) {
        var idx = GEO.clamp(parseInt(stageIdx, 10) || 0, 0, STORY_STAGES.length - 1);
        state.storyStage = idx;
        state.storyTimer = 0.0;
        if (!keepAuto) state.storyAutoPlay = false;
        controller.setAiAura(true, 2200);
        if (idx === 0) {
          // Stage 1: Living 37°C
          state.selectedOrganId = null;
          state.isSoloMode = false;
          state.targetExplode = 0.0;
          state.transplantView = false;
          state.sliceMode = 'off';
          state.thermalMode = 'living';
          state.coldBlend = 0.0;
          state.reperfActive = 0.0;
          state.targetYaw = 0.0;
          state.targetPitch = 0.05;
        } else if (idx === 1) {
          // Stage 2: Cold Chain 2-4°C Preservation
          state.selectedOrganId = null;
          state.isSoloMode = false;
          state.targetExplode = 0.0;
          state.transplantView = false;
          state.thermalMode = 'cold';
          state.reperfProgress = 1.0;
          state.targetYaw = 0.28;
          state.targetPitch = 0.04;
        } else if (idx === 2) {
          // Stage 3: Explode 8 Organs (1 Donor = 8 Lives)
          state.selectedOrganId = null;
          state.isSoloMode = false;
          state.targetExplode = 1.0;
          state.transplantView = false;
          state.thermalMode = 'living';
          state.targetYaw = -0.24;
          state.targetPitch = 0.08;
        } else {
          // Stage 4: Transplant Graft & Warm 37°C Reperfusion Wave
          state.selectedOrganId = 'kidneys';
          state.isSoloMode = false;
          state.targetExplode = 0.0;
          state.transplantView = true;
          state.calloutsEnabled = true;
          state.thermalMode = 'living';
          state.coldBlend = Math.max(state.coldBlend, 0.92);
          state.reperfProgress = 0.0;
          state.reperfY = -1.25;
          state.reperfActive = 0.15;
          state.targetYaw = -0.32;
          state.targetPitch = 0.06;
        }
        updateCameraGoal(false);
        syncControlsUi();
        if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(state.selectedOrganId);
        return idx;
      },
      toggleStoryAutoPlay: function () {
        state.storyOpen = true;
        state.storyAutoPlay = !state.storyAutoPlay;
        state.storyTimer = 0.0;
        if (state.storyAutoPlay) controller.setStoryStage(state.storyStage, true);
        syncControlsUi();
        return state.storyAutoPlay;
      },
      applyDirectorPreset: function (preset) {
        if (!preset || typeof preset !== 'object') return false;
        controller.setAiAura(true, Number(preset.auraMs) || 3200);
        if (preset.storyStage !== undefined) {
          state.storyOpen = true;
          controller.setStoryStage(preset.storyStage, Boolean(preset.storyAutoPlay));
          if (preset.storyAutoPlay) state.storyAutoPlay = true;
        }
        if (preset.organId !== undefined) {
          controller.selectOrgan(preset.organId, preset.alignCamera !== false);
        }
        if (preset.solo !== undefined) controller.setSoloMode(Boolean(preset.solo));
        if (preset.explode !== undefined) controller.setExplode(Number(preset.explode));
        if (preset.sliceMode !== undefined) controller.setSliceMode(preset.sliceMode);
        if (preset.slicePos !== undefined) controller.setSlicePos(preset.slicePos);
        if (preset.thermalMode !== undefined) {
          if (preset.thermalMode === 'reperfuse') controller.triggerReperfusion();
          else controller.setThermalMode(preset.thermalMode);
        }
        if (preset.transplantView !== undefined) controller.setTransplantView(Boolean(preset.transplantView));
        if (preset.callouts !== undefined) controller.setCallouts(Boolean(preset.callouts));
        if (preset.domeMood !== undefined) controller.setDomeMood(preset.domeMood);
        if (preset.rotateBack) controller.rotateToBack();
        if (preset.reset) controller.resetCamera();
        syncControlsUi();
        return true;
      },
      selectOrgan: function (id, alignCamera) {
        var found = GEO.resolveOrgan(id);
        state.selectedOrganId = found ? found.id : null;
        state.selectedCallout = null;
        updateCameraGoal(alignCamera !== false);
        syncControlsUi();
      },
// ... existing code ...
      setSliceMode: function (mode) {
        state.sliceMode = (mode === 'axial' || mode === 'coronal') ? mode : 'off';
        if (state.sliceMode !== 'off') state.storyOpen = false;
        syncControlsUi();
        return state.sliceMode;
      },
// ... existing code ...
        resetBtn.removeEventListener('click', onResetClick);
        storyBtn.removeEventListener('click', onStoryBtnClick);
        storyPanel.removeEventListener('click', onStoryStepClick);
        storyAutoBtn.removeEventListener('click', onStoryAutoClick);
        storyPanel.removeEventListener('pointerdown', onStopProp);
        calloutLayer.removeEventListener('click', onCalloutLayerClick);
        calloutPopover.removeEventListener('pointerdown', onStopProp);
        popAskBtn.removeEventListener('click', onPopAskClick);
        popCloseBtn.removeEventListener('click', onPopCloseClick);
        explodeBtn.removeEventListener('click', onExplodeClick);
// ... existing code ...
  global.RJCLOUD_ANATOMY_3D = {
    version: '7.0.0-vita-lumina-apple-intelligence',
    COPYRIGHT_META: COPYRIGHT_META,
    STORY_STAGES: STORY_STAGES,
    mount: mount,
    getOrgansData: function () { var g = getGeo(); return g ? g.cloneOrgansData() : []; },
    evalTelemetryWave: function (id, t) { var g = getGeo(); return g ? g.evalTelemetryWave(id, t) : 0; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
