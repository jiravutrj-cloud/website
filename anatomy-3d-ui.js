/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy 7.0 (Module 3/5: Liquid Glass UI & Spatial HUD)
 * File: anatomy-3d-ui.js (v7.0.0 • Complete Self-Contained Module • Zero Placeholders)
 * Export: window.__RJA3D_UI
 *
 * Responsibilities:
 *  1. Apple Intelligence Liquid Glass CSS & Prismatic Edge Aura Styling
 *  2. Dynamic Glass Capsule Bottom Dock + 4-Stage Organ Journey Story Scrubber
 *  3. Interactive MRI Cross-Section Slicer Pill & Flanking 8-Organ Frosted Selectors
 *  4. 3D-to-2D Spatial Visual Intelligence Smart Callouts + Spotlight Micro-Pill
 *  5. Soft Web Audio Crystal Micro-Feedback (Zero External Audio Files)
 * ============================================================================
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v7-liquid';
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var microAudioCtx = null;

  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    shortTH: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Vita-Lumina 7.0',
    shortEN: '© 2026–2027 Rajavithi Hospital COE in Organ Transplantation • Vita-Lumina 7.0',
    module: 'anatomy-3d-ui.js',
    version: '7.0.0-vita-lumina-ui'
  });

  // 4-Stage Organ Journey Story ("1 Donor = 8 Lives")
  var STORY_STAGES = [
    {
      id: 0, icon: '💓',
      th: '1. มีชีวิต 37°C', en: '1. Living 37°C',
      descTH: 'สรีรวิทยาปกติ 72 BPM • หายใจ 15 ครั้ง/นาที',
      descEN: 'Normal 72 BPM & 15 breaths/min physiology'
    },
    {
      id: 1, icon: '❄️',
      th: '2. ถนอม 4°C', en: '2. Cold 4°C',
      descTH: 'เก็บรักษา Cold Chain 2–4°C ชะลอเมตาบอลิซึม',
      descEN: 'Cold Chain 2–4°C preservation & CIT window'
    },
    {
      id: 2, icon: '💥',
      th: '3. แยก 8 อวัยวะ', en: '3. Explode 8',
      descTH: '1 ผู้บริจาคต่อชีวิตใหม่ได้สูงสุดถึง 8 ชีวิต',
      descEN: '1 donor saves up to 8 new lives + tissues'
    },
    {
      id: 3, icon: '🔥',
      th: '4. ปลูกถ่ายคืนชีพ', en: '4. Reperfuse 37°C',
      descTH: 'ปลูกถ่ายไตและคืนเลือดอุ่น 37°C สู่ผู้รับ',
      descEN: 'Transplant graft & warm 37°C reperfusion'
    }
  ];

  /**
   * Soft Apple-style acoustic crystal micro-feedback on UI tap (Pure Sine Web Audio).
   * @param {number} freq - Starting frequency in Hz
   */
  function playCrystalTap(freq) {
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!microAudioCtx) microAudioCtx = new AC();
      if (microAudioCtx.state === 'suspended') microAudioCtx.resume().catch(function () {});
      var t0 = microAudioCtx.currentTime + 0.005;
      var osc = microAudioCtx.createOscillator();
      var gain = microAudioCtx.createGain();
      var baseF = Number(freq) || 660;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseF, t0);
      osc.frequency.exponentialRampToValueAtTime(baseF * 1.18, t0 + 0.085);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(0.026, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
      osc.connect(gain);
      gain.connect(microAudioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.17);
    } catch (_) {}
  }

  /**
   * Inject Vita-Lumina 7.0 Apple Intelligence & Liquid Glass CSS once into document head.
   */
  function injectEngineStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = [
      '@keyframes rja3dPrismSpin{0%{background-position:0% 50%;}50%{background-position:100% 50%;}100%{background-position:0% 50%;}}',
      '@keyframes rja3dPopIn{0%{opacity:0;transform:translate3d(-50%,8px,0) scale(0.94);}100%{opacity:1;transform:translate3d(-50%,0,0) scale(1);}}',
      '.rja3d-wrap{position:relative;width:100%;height:100%;min-height:340px;background:transparent;border:none;outline:none;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text","Anuphan","Inter",sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;}',
      '.rja3d-canvas-host{position:absolute;inset:0;z-index:2;width:100%;height:100%;cursor:grab;background:transparent;border:none;touch-action:pan-y;}',
      '.rja3d-canvas-host.rja3d-dragging{cursor:grabbing;}',
      '.rja3d-canvas-host canvas{display:block;width:100%;height:100%;border:none;outline:none;background:transparent !important;}',

      /* Apple Intelligence Prismatic Edge Aura */
      '.rja3d-ai-aura{position:absolute;inset:0;z-index:10;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity 0.45s cubic-bezier(0.22,1,0.36,1);padding:2.5px;background:linear-gradient(125deg,#14b8a6,#38bdf8,#a855f7,#f59e0b,#14b8a6);background-size:280% 280%;-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;filter:drop-shadow(0 0 12px rgba(56,189,248,0.45));}',
      '.rja3d-wrap.rja3d-ai-active .rja3d-ai-aura{opacity:0.92;animation:rja3dPrismSpin 3.6s ease infinite;}',

      /* Non-Overlapping Orbit Hint (Lifted cleanly above Liquid Glass Capsule) */
      '.rja3d-hud-bottom{position:absolute;left:0;right:0;bottom:44px;z-index:8;display:flex;align-items:center;justify-content:center;pointer-events:none;}',
      '.rja3d-orbit-hint{display:inline-flex;align-items:center;gap:5px;color:#0f766e;opacity:0.86;font-size:10.5px;font-weight:700;letter-spacing:0.01em;text-shadow:0 1px 8px rgba(255,255,255,0.94);transition:opacity 0.25s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-orbit-hint{color:#5eead4;text-shadow:0 1px 10px rgba(8,12,20,0.96);}',
      '.rja3d-wrap.rja3d-interacted .rja3d-orbit-hint{opacity:0.52;}',

      /* Reset Camera Liquid Glass Circle */
      '.rja3d-reset-btn{position:absolute;right:10px;bottom:8px;z-index:13;width:32px;height:32px;border-radius:9999px;border:1px solid rgba(255,255,255,0.78);background:rgba(255,255,255,0.62);backdrop-filter:blur(18px) saturate(180%);-webkit-backdrop-filter:blur(18px) saturate(180%);box-shadow:0 6px 18px rgba(15,23,42,0.12),inset 0 1px 0 rgba(255,255,255,0.90);color:#0f766e;display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;cursor:pointer;pointer-events:auto;transition:transform 0.2s cubic-bezier(0.22,1,0.36,1),color 0.18s ease,background-color 0.18s ease;}',
      '.rja3d-reset-btn:hover{color:#be123c;background:rgba(255,255,255,0.90);transform:scale(1.08);}',
      '.rja3d-reset-btn:active{transform:scale(0.92);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn{background:rgba(16,24,38,0.72);border-color:rgba(255,255,255,0.18);color:#5eead4;box-shadow:0 6px 20px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,255,255,0.12);}',

      /* Liquid Glass Dynamic Capsule Bottom Dock */
      '.rja3d-phase2-dock{position:absolute;left:10px;bottom:7px;z-index:13;display:flex;flex-wrap:nowrap;align-items:center;gap:4px;padding:3px 4px;border-radius:9999px;background:rgba(255,255,255,0.60);backdrop-filter:blur(22px) saturate(185%);-webkit-backdrop-filter:blur(22px) saturate(185%);border:1px solid rgba(255,255,255,0.82);box-shadow:0 10px 26px -8px rgba(15,23,42,0.16),inset 0 1px 0 rgba(255,255,255,0.92);max-width:calc(100% - 58px);overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;pointer-events:auto;}',
      '.rja3d-wrap.rja3d-dark .rja3d-phase2-dock{background:rgba(14,22,36,0.72);border-color:rgba(255,255,255,0.16);box-shadow:0 12px 28px -8px rgba(0,0,0,0.60),inset 0 1px 0 rgba(255,255,255,0.12);}',
      '.rja3d-phase2-dock::-webkit-scrollbar{display:none;}',
      '.rja3d-p2-btn{flex-shrink:0;white-space:nowrap;height:27px;padding:0 9px;border-radius:9999px;border:1px solid transparent;background:transparent;color:#0f2f2c;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-family:inherit;font-size:10px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;cursor:pointer;pointer-events:auto;transition:transform 0.16s ease,color 0.18s ease,background-color 0.18s ease,border-color 0.18s ease;}',
      '.rja3d-p2-btn:hover{background:rgba(255,255,255,0.75);color:#0f766e;}',
      '.rja3d-p2-btn:active{transform:scale(0.94);}',
      '.rja3d-p2-btn.rja3d-is-exploded,.rja3d-p2-btn.rja3d-p2-rose{background:rgba(190,18,60,0.15);border-color:rgba(190,18,60,0.42);color:#9f1239;}',
      '.rja3d-p2-btn.rja3d-p2-teal{background:rgba(15,118,110,0.16);border-color:rgba(15,118,110,0.46);color:#0f514b;}',
      '.rja3d-p2-btn.rja3d-p2-ice{background:rgba(14,165,233,0.18);border-color:rgba(14,165,233,0.52);color:#03598a;}',
      '.rja3d-p2-btn.rja3d-p2-amber{background:rgba(217,119,6,0.16);border-color:rgba(217,119,6,0.46);color:#92400e;}',
      '.rja3d-p2-btn.rja3d-p2-prism{background:linear-gradient(125deg,rgba(20,184,166,0.24),rgba(56,189,248,0.22),rgba(168,85,247,0.24));border-color:rgba(56,189,248,0.54);color:#0f4c5c;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn{color:#d8f5f0;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn:hover{background:rgba(255,255,255,0.12);color:#5eead4;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-is-exploded,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-rose{color:#fda4af;border-color:rgba(253,164,175,0.50);background:rgba(76,24,42,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-teal{color:#5eead4;border-color:rgba(94,234,212,0.52);background:rgba(15,62,58,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-ice{color:#7dd3fc;border-color:rgba(125,211,252,0.55);background:rgba(12,48,74,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-amber{color:#fde68a;border-color:rgba(253,230,138,0.50);background:rgba(66,46,14,0.72);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-prism{color:#e0f2fe;border-color:rgba(125,211,252,0.55);background:linear-gradient(125deg,rgba(20,184,166,0.34),rgba(56,189,248,0.32),rgba(168,85,247,0.34));}',

      /* Interactive MRI Slicer Pill */
      '.rja3d-slice-panel{position:absolute;left:10px;bottom:48px;z-index:14;display:none;align-items:center;gap:7px;padding:5px 11px;border-radius:9999px;background:rgba(255,255,255,0.72);backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);border:1px solid rgba(15,118,110,0.42);box-shadow:0 8px 22px rgba(15,30,50,0.14),inset 0 1px 0 rgba(255,255,255,0.88);color:#0f172a;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;pointer-events:auto;max-width:calc(100% - 20px);}',
      '.rja3d-slice-panel.rja3d-slice-open{display:inline-flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-panel{background:rgba(14,22,36,0.82);border-color:rgba(94,234,212,0.44);color:#f8fafc;}',
      '.rja3d-slice-range{width:108px;accent-color:#0f766e;cursor:pointer;height:16px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-range{accent-color:#5eead4;}',
      '.rja3d-slice-axis-btn{border:none;border-radius:9999px;padding:3px 9px;background:rgba(15,118,110,0.16);color:#0f514b;font-family:inherit;font-size:9.5px;font-weight:700;cursor:pointer;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-axis-btn{background:rgba(94,234,212,0.18);color:#5eead4;}',

      /* 4-Stage Organ Journey Story Scrubber */
      '.rja3d-story-panel{position:absolute;left:50%;bottom:48px;transform:translate3d(-50%,0,0);z-index:15;display:none;flex-direction:column;gap:5px;padding:7px 10px;border-radius:20px;background:rgba(255,255,255,0.78);backdrop-filter:blur(24px) saturate(190%);-webkit-backdrop-filter:blur(24px) saturate(190%);border:1px solid rgba(255,255,255,0.88);box-shadow:0 14px 32px -10px rgba(15,23,42,0.22),inset 0 1px 0 rgba(255,255,255,0.92);color:#0f172a;pointer-events:auto;max-width:calc(100% - 20px);animation:rja3dPopIn 0.28s cubic-bezier(0.22,1,0.36,1);}',
      '.rja3d-story-panel.rja3d-story-open{display:flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-panel{background:rgba(14,22,36,0.86);border-color:rgba(94,234,212,0.30);color:#f8fafc;box-shadow:0 16px 36px -10px rgba(0,0,0,0.65);}',
      '.rja3d-story-row{display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none;}',
      '.rja3d-story-row::-webkit-scrollbar{display:none;}',
      '.rja3d-story-step{flex-shrink:0;border:1px solid transparent;border-radius:9999px;padding:4px 9px;background:rgba(15,23,42,0.06);color:#334155;font-family:inherit;font-size:10px;font-weight:700;cursor:pointer;transition:all 0.18s ease;}',
      '.rja3d-story-step.rja3d-step-active{background:linear-gradient(135deg,#0f766e,#0284c7);color:#ffffff;box-shadow:0 4px 12px rgba(15,118,110,0.35);}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-step{background:rgba(255,255,255,0.08);color:#cbd5e1;}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-step.rja3d-step-active{background:linear-gradient(135deg,#14b8a6,#38bdf8);color:#06121b;}',
      '.rja3d-story-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:10px;font-weight:600;color:#0f766e;padding:0 3px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-story-meta{color:#5eead4;}',

      /* Spatial Visual Intelligence Spotlight Popover */
      '.rja3d-callout-popover{position:absolute;left:50%;top:48px;transform:translate3d(-50%,0,0);z-index:16;display:none;align-items:center;gap:8px;padding:7px 12px;border-radius:9999px;background:rgba(255,255,255,0.86);backdrop-filter:blur(24px) saturate(195%);-webkit-backdrop-filter:blur(24px) saturate(195%);border:1px solid rgba(56,189,248,0.48);box-shadow:0 12px 30px -8px rgba(15,23,42,0.22),0 0 18px -4px rgba(56,189,248,0.32);color:#0f172a;pointer-events:auto;max-width:calc(100% - 24px);animation:rja3dPopIn 0.24s cubic-bezier(0.22,1,0.36,1);}',
      '.rja3d-callout-popover.rja3d-pop-open{display:inline-flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-popover{background:rgba(14,22,38,0.90);border-color:rgba(94,234,212,0.48);color:#f8fafc;}',
      '.rja3d-pop-ask{border:none;border-radius:9999px;padding:4px 10px;background:linear-gradient(125deg,#0f766e,#0284c7,#7c3aed);color:#ffffff;font-family:inherit;font-size:10px;font-weight:700;cursor:pointer;white-space:nowrap;box-shadow:0 4px 12px rgba(2,132,199,0.35);}',
      '.rja3d-pop-close{border:none;background:transparent;color:inherit;opacity:0.65;font-size:12px;font-weight:700;cursor:pointer;padding:2px 4px;}',

      /* Top Center Bar (Lang + Performance Telemetry Pill) */
      '.rja3d-top-center{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:13;display:inline-flex;align-items:center;gap:6px;pointer-events:none;max-width:calc(100% - 20px);}',
      '.rja3d-lang-bar{display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9999px;background:rgba(255,255,255,0.48);backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,0.68);pointer-events:auto;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-bar{background:rgba(18,26,38,0.60);border-color:rgba(255,255,255,0.14);}',
      '.rja3d-lang-btn{border:none;border-radius:9999px;padding:3px 9px;background:transparent;color:#334155;font-family:inherit;font-size:10px;font-weight:700;cursor:pointer;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn{color:#cbd5e1;}',
      '.rja3d-lang-btn.rja3d-lang-active{background:rgba(15,118,110,0.92);color:#ffffff;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn.rja3d-lang-active{background:rgba(94,234,212,0.26);color:#5eead4;}',
      '.rja3d-perf-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:9999px;background:rgba(255,255,255,0.52);backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,0.68);color:#0f766e;font-family:"JetBrains Mono","SF Mono",ui-monospace,monospace;font-size:9.5px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:auto;cursor:pointer;}',
      '.rja3d-wrap.rja3d-dark .rja3d-perf-pill{background:rgba(16,24,36,0.62);border-color:rgba(94,234,212,0.26);color:#5eead4;}',
      '.rja3d-perf-dot{width:6px;height:6px;border-radius:9999px;background:#10b981;box-shadow:0 0 6px rgba(16,185,129,0.75);flex-shrink:0;}',
      '.rja3d-perf-pill.rja3d-tier-ultra .rja3d-perf-dot{background:#f59e0b;box-shadow:0 0 8px rgba(245,158,11,0.82);}',
      '.rja3d-perf-pill.rja3d-tier-safe .rja3d-perf-dot{background:#38bdf8;box-shadow:0 0 8px rgba(56,189,248,0.82);}',

      /* Flanking 2-Column Frosted Glass Organ Selector Overlay */
      '.rja3d-organ-col{position:absolute;top:52px;z-index:11;display:flex;flex-direction:column;gap:7px;width:clamp(124px,23%,168px);pointer-events:none;}',
      '.rja3d-organ-col-left{left:10px;}',
      '.rja3d-organ-col-right{right:10px;}',
      '.rja3d-glass-organ-btn{display:flex;align-items:center;gap:7px;width:100%;padding:6px 9px;border-radius:15px;border:1px solid rgba(255,255,255,0.62);background:rgba(255,255,255,0.38);backdrop-filter:blur(14px) saturate(165%);-webkit-backdrop-filter:blur(14px) saturate(165%);box-shadow:0 4px 12px rgba(15,30,50,0.06),inset 0 1px 0 rgba(255,255,255,0.70);color:#0f172a;text-align:left;cursor:pointer;pointer-events:auto;transition:transform 0.18s cubic-bezier(0.22,1,0.36,1),background-color 0.2s ease,border-color 0.2s ease;}',
      '.rja3d-glass-organ-btn:hover{transform:translateY(-1.5px);background:rgba(255,255,255,0.64);border-color:rgba(15,118,110,0.48);}',
      '.rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(15,118,110,0.20);border-color:rgba(15,118,110,0.74);box-shadow:0 6px 16px rgba(15,118,110,0.20);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn{background:rgba(16,24,36,0.48);border-color:rgba(255,255,255,0.14);color:#f8fafc;}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(24,78,76,0.56);border-color:rgba(94,234,212,0.80);}',
      '.rja3d-glass-icon{width:26px;height:26px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;background:rgba(255,255,255,0.55);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-icon{background:rgba(255,255,255,0.08);}',
      '.rja3d-glass-text{min-width:0;line-height:1.18;display:flex;flex-direction:column;}',
      '.rja3d-glass-name{font-size:11px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rja3d-glass-sub{font-size:9px;font-weight:600;color:#0f766e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-sub{color:#5eead4;}',

      /* Interactive 3D-to-2D Projected Smart Callouts */
      '.rja3d-callout-layer{position:absolute;inset:0;z-index:9;pointer-events:none;overflow:hidden;}',
      '.rja3d-callout-svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}',
      '.rja3d-callout-card{position:absolute;left:0;top:0;max-width:176px;padding:5px 9px;border-radius:13px;border:1px solid rgba(255,255,255,0.76);background:rgba(255,255,255,0.72);backdrop-filter:blur(14px) saturate(165%);-webkit-backdrop-filter:blur(14px) saturate(165%);box-shadow:0 6px 18px rgba(15,30,50,0.12);color:#0f172a;line-height:1.22;opacity:0;transform:translate3d(-999px,-999px,0);pointer-events:none;cursor:pointer;transition:opacity 0.2s ease,border-color 0.2s ease;will-change:transform,opacity;}',
      '.rja3d-callout-card.rja3d-callout-visible{pointer-events:auto;}',
      '.rja3d-callout-card.rja3d-callout-visible:hover{border-color:#0f766e;box-shadow:0 8px 22px rgba(15,118,110,0.22);}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card{background:rgba(14,22,34,0.80);border-color:rgba(94,234,212,0.38);color:#f8fafc;}',
      '.rja3d-callout-title{font-size:10px;font-weight:700;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rja3d-callout-sub{font-size:8.5px;font-weight:600;color:#0f766e;display:block;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-sub{color:#5eead4;}',
      '.rja3d-callout-card.rja3d-acc-rose{border-color:rgba(190,18,60,0.52);}.rja3d-callout-card.rja3d-acc-rose .rja3d-callout-sub{color:#9f1239;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-rose .rja3d-callout-sub{color:#fda4af;}',
      '.rja3d-callout-card.rja3d-acc-amber{border-color:rgba(180,83,9,0.48);}.rja3d-callout-card.rja3d-acc-amber .rja3d-callout-sub{color:#9a3412;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-amber .rja3d-callout-sub{color:#fde68a;}',
      '.rja3d-callout-card.rja3d-acc-sky{border-color:rgba(3,105,161,0.48);}.rja3d-callout-card.rja3d-acc-sky .rja3d-callout-sub{color:#03598a;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-sky .rja3d-callout-sub{color:#7dd3fc;}',
      '.rja3d-callout-card.rja3d-acc-violet{border-color:rgba(124,58,237,0.48);}.rja3d-callout-card.rja3d-acc-violet .rja3d-callout-sub{color:#6d28d9;}',
      '.rja3d-wrap.rja3d-dark .rja3d-callout-card.rja3d-acc-violet .rja3d-callout-sub{color:#c4b5fd;}',

      /* Responsive Compact (<520px) & Micro (<360px) Breakpoints */
      '.rja3d-wrap.rja3d-compact .rja3d-top-center{top:36px;}',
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
      '.rja3d-wrap.rja3d-compact .rja3d-slice-panel,.rja3d-wrap.rja3d-compact .rja3d-story-panel{bottom:44px;padding:5px 8px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-range{width:84px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-callout-card{max-width:128px;padding:3px 6px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-callout-sub{display:none;}',
      '.rja3d-wrap.rja3d-micro .rja3d-organ-col{top:64px;gap:4px;width:auto;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-organ-btn{width:34px;height:34px;padding:0;justify-content:center;border-radius:9999px;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-text{display:none;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-icon{width:26px;height:26px;font-size:14px;background:transparent;}',
      '.rja3d-wrap.rja3d-micro .rja3d-callout-layer{display:none;}'
    ].join('');
    document.head.appendChild(st);
  }

  /**
   * Build the complete Vita-Lumina 7.0 Liquid Glass HUD inside `hostEl`.
   * @param {HTMLElement} hostEl
   * @param {Object} options
   * @param {Object} GEO - window.__RJA3D_GEO
   * @param {Object} state - Shared reactive engine state
   * @param {Object} handlers - Action callbacks from anatomy-3d-engine.js
   */
  function createHud(hostEl, options, GEO, state, handlers) {
    injectEngineStyles();
    hostEl.innerHTML = '';

    var wrapEl = document.createElement('div');
    wrapEl.className = 'rja3d-wrap' + (state.isDark ? ' rja3d-dark' : '');
    wrapEl.setAttribute('data-copyright', COPYRIGHT_META.shortEN);

    var canvasHost = document.createElement('div');
    canvasHost.className = 'rja3d-canvas-host';
    canvasHost.setAttribute('role', 'img');

    var aiAuraEl = document.createElement('div');
    aiAuraEl.className = 'rja3d-ai-aura';
    aiAuraEl.setAttribute('aria-hidden', 'true');

    // Top Center Bar (Lang Switch + Live Performance Pill)
    var topCenterBar = document.createElement('div');
    topCenterBar.className = 'rja3d-top-center';

    var langBar = document.createElement('div');
    langBar.className = 'rja3d-lang-bar';
    if (options.showLangToggle === false || options.showLangSwitch === false) {
      langBar.style.display = 'none';
    }
    var thBtn = document.createElement('button');
    thBtn.type = 'button'; thBtn.className = 'rja3d-lang-btn'; thBtn.textContent = 'ไทย';
    var enBtn = document.createElement('button');
    enBtn.type = 'button'; enBtn.className = 'rja3d-lang-btn'; enBtn.textContent = 'EN';
    langBar.appendChild(thBtn);
    langBar.appendChild(enBtn);

    var perfPill = document.createElement('button');
    perfPill.type = 'button';
    perfPill.className = 'rja3d-perf-pill';
    var perfDot = document.createElement('span');
    perfDot.className = 'rja3d-perf-dot';
    var perfText = document.createElement('span');
    perfText.textContent = 'Vita-Lumina 7.0';
    perfPill.appendChild(perfDot);
    perfPill.appendChild(perfText);

    topCenterBar.appendChild(langBar);
    topCenterBar.appendChild(perfPill);

    // Flanking 2-Column Organ Overlay (4 left, 4 right)
    var leftColEl = document.createElement('div');
    leftColEl.className = 'rja3d-organ-col rja3d-organ-col-left';
    var rightColEl = document.createElement('div');
    rightColEl.className = 'rja3d-organ-col rja3d-organ-col-right';
    if (options.showOrganOverlay === false) {
      leftColEl.style.display = 'none';
      rightColEl.style.display = 'none';
    }

    var organButtons = {};
    (GEO.EIGHT_ORGANS || []).forEach(function (org, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rja3d-glass-organ-btn';
      btn.setAttribute('data-rja3d-organ', org.id);
      var ico = document.createElement('span');
      ico.className = 'rja3d-glass-icon';
      ico.textContent = org.icon;
      var txtWrap = document.createElement('span');
      txtWrap.className = 'rja3d-glass-text';
      var nm = document.createElement('span');
      nm.className = 'rja3d-glass-name';
      var sb = document.createElement('span');
      sb.className = 'rja3d-glass-sub';
      txtWrap.appendChild(nm);
      txtWrap.appendChild(sb);
      btn.appendChild(ico);
      btn.appendChild(txtWrap);
      (idx < 4 ? leftColEl : rightColEl).appendChild(btn);
      organButtons[org.id] = { btn: btn, nm: nm, sb: sb, org: org };
    });

    // Bottom Orbit Hint
    var hudBottom = document.createElement('div');
    hudBottom.className = 'rja3d-hud-bottom';
    var orbitHint = document.createElement('span');
    orbitHint.className = 'rja3d-orbit-hint';
    hudBottom.appendChild(orbitHint);

    // Liquid Glass Dynamic Capsule Bottom Dock
    var phase2Dock = document.createElement('div');
    phase2Dock.className = 'rja3d-phase2-dock';
    phase2Dock.setAttribute('data-rja3d-glass', 'capsule');
    phase2Dock.setAttribute('aria-label', 'Vita-Lumina 7.0 Clinical Controls');

    var storyBtn = document.createElement('button'); storyBtn.type = 'button'; storyBtn.className = 'rja3d-p2-btn';
    var explodeBtn = document.createElement('button'); explodeBtn.type = 'button'; explodeBtn.className = 'rja3d-p2-btn';
    var sliceBtn = document.createElement('button'); sliceBtn.type = 'button'; sliceBtn.className = 'rja3d-p2-btn';
    var thermalBtn = document.createElement('button'); thermalBtn.type = 'button'; thermalBtn.className = 'rja3d-p2-btn';
    var txBtn = document.createElement('button'); txBtn.type = 'button'; txBtn.className = 'rja3d-p2-btn';
    var calloutBtn = document.createElement('button'); calloutBtn.type = 'button'; calloutBtn.className = 'rja3d-p2-btn';
    var perfModeBtn = document.createElement('button'); perfModeBtn.type = 'button'; perfModeBtn.className = 'rja3d-p2-btn';

    [storyBtn, explodeBtn, sliceBtn, thermalBtn, txBtn, calloutBtn, perfModeBtn].forEach(function (b) {
      phase2Dock.appendChild(b);
    });

    // Reset Camera Button
    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'rja3d-reset-btn';
    resetBtn.textContent = '↺';

    // 4-Stage Organ Journey Story Scrubber Pill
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

    // Interactive MRI Slicer Pill
    var slicePanel = document.createElement('div');
    slicePanel.className = 'rja3d-slice-panel';
    slicePanel.setAttribute('data-rja3d-glass', 'capsule');
    var sliceAxisBtn = document.createElement('button');
    sliceAxisBtn.type = 'button';
    sliceAxisBtn.className = 'rja3d-slice-axis-btn';
    var sliceRange = document.createElement('input');
    sliceRange.type = 'range';
    sliceRange.min = '-100';
    sliceRange.max = '100';
    sliceRange.value = '20';
    sliceRange.className = 'rja3d-slice-range';
    var sliceValEl = document.createElement('span');
    sliceValEl.textContent = '+0.20';
    slicePanel.appendChild(sliceAxisBtn);
    slicePanel.appendChild(sliceRange);
    slicePanel.appendChild(sliceValEl);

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

    // 3D-to-2D Projected Callout Layer (SVG Leaders + Interactive Cards)
    var calloutLayer = document.createElement('div');
    calloutLayer.className = 'rja3d-callout-layer';
    var calloutSvg = document.createElementNS(SVG_NS, 'svg');
    calloutSvg.setAttribute('class', 'rja3d-callout-svg');
    calloutLayer.appendChild(calloutSvg);

    var calloutItems = (GEO.CALLOUT_ANCHORS || []).map(function (anc) {
      var line = document.createElementNS(SVG_NS, 'line');
      line.setAttribute('stroke-width', '1.25');
      line.setAttribute('stroke-dasharray', '3 2');
      line.style.display = 'none';
      var ring = document.createElementNS(SVG_NS, 'circle');
      ring.setAttribute('r', '5.5');
      ring.setAttribute('fill', 'none');
      ring.setAttribute('stroke-width', '1.2');
      ring.style.display = 'none';
      var dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('r', '2.8');
      dot.style.display = 'none';
      calloutSvg.appendChild(line);
      calloutSvg.appendChild(ring);
      calloutSvg.appendChild(dot);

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

      return { anchor: anc, line: line, ring: ring, dot: dot, card: card, titleEl: titleEl, subEl: subEl };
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

    // Event bindings with propagation guards so UI clicks don't trigger canvas orbit
    function stopProp(e) { e.stopPropagation(); }
    var listeners = [];
    function bind(el, ev, fn) {
      el.addEventListener(ev, fn);
      listeners.push({ el: el, ev: ev, fn: fn });
    }

    [phase2Dock, storyPanel, slicePanel, calloutPopover, topCenterBar, leftColEl, rightColEl, resetBtn].forEach(function (el) {
      bind(el, 'pointerdown', stopProp);
    });

    bind(thBtn, 'click', function (e) { stopProp(e); playCrystalTap(620); handlers.onSetLang('th'); });
    bind(enBtn, 'click', function (e) { stopProp(e); playCrystalTap(680); handlers.onSetLang('en'); });
    bind(perfPill, 'click', function (e) { stopProp(e); playCrystalTap(640); handlers.onCyclePerf(); });
    bind(resetBtn, 'click', function (e) { stopProp(e); playCrystalTap(580); handlers.onReset(); });
    bind(storyBtn, 'click', function (e) { stopProp(e); playCrystalTap(650); handlers.onToggleStory(); });
    bind(storyPanel, 'click', function (e) {
      var sb = e.target && e.target.closest ? e.target.closest('[data-rja3d-story]') : null;
      if (!sb) return;
      stopProp(e);
      playCrystalTap(710);
      handlers.onSelectStoryStage(parseInt(sb.getAttribute('data-rja3d-story'), 10) || 0);
    });
    bind(storyAutoBtn, 'click', function (e) { stopProp(e); playCrystalTap(750); handlers.onToggleStoryAuto(); });
    bind(explodeBtn, 'click', function (e) { stopProp(e); playCrystalTap(620); handlers.onToggleExplode(); });
    bind(sliceBtn, 'click', function (e) { stopProp(e); playCrystalTap(660); handlers.onCycleSlice(); });
    bind(sliceAxisBtn, 'click', function (e) { stopProp(e); playCrystalTap(700); handlers.onToggleSliceAxis(); });
    bind(sliceRange, 'input', function (e) { stopProp(e); handlers.onSliceSlider(parseFloat(sliceRange.value) / 100); });
    bind(thermalBtn, 'click', function (e) { stopProp(e); playCrystalTap(690); handlers.onToggleThermal(); });
    bind(txBtn, 'click', function (e) { stopProp(e); playCrystalTap(720); handlers.onToggleTransplant(); });
    bind(calloutBtn, 'click', function (e) { stopProp(e); playCrystalTap(640); handlers.onToggleCallouts(); });
    bind(perfModeBtn, 'click', function (e) { stopProp(e); playCrystalTap(660); handlers.onCyclePerf(); });

    bind(leftColEl, 'click', onOrganColClick);
    bind(rightColEl, 'click', onOrganColClick);
    function onOrganColClick(e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-rja3d-organ]') : null;
      if (!btn) return;
      stopProp(e);
      playCrystalTap(720);
      handlers.onOrganToggle(btn.getAttribute('data-rja3d-organ'));
    }

    bind(calloutLayer, 'click', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('[data-rja3d-callout]') : null;
      if (!card) return;
      stopProp(e);
      playCrystalTap(780);
      handlers.onCalloutClick(card.getAttribute('data-rja3d-callout'));
    });
    bind(popAskBtn, 'click', function (e) { stopProp(e); playCrystalTap(840); handlers.onCalloutAskAi(); });
    bind(popCloseBtn, 'click', function (e) { stopProp(e); handlers.onCalloutClose(); });

    function getUiDict() {
      var dict = GEO.UI_I18N || {};
      return state.lang === 'en' ? (dict.en || {}) : (dict.th || {});
    }

    function syncControlsUi() {
      var isEn = state.lang === 'en';
      var t = getUiDict();

      canvasHost.setAttribute('aria-label', t.ariaCanvas || 'Vita-Lumina 3D Anatomy 7.0');
      orbitHint.textContent = '⟳ ' + (t.orbitHint || (isEn ? '360° • Zoom' : '360° • ซูมได้'));
      resetBtn.title = t.resetTitle || (isEn ? 'Reset view' : 'รีเซ็ตมุมมอง');

      thBtn.classList.toggle('rja3d-lang-active', !isEn);
      enBtn.classList.toggle('rja3d-lang-active', isEn);

      Object.keys(organButtons).forEach(function (id) {
        var entry = organButtons[id];
        var active = state.selectedOrganId === id;
        entry.btn.classList.toggle('rja3d-organ-active', active);
        entry.btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        entry.nm.textContent = isEn ? entry.org.shortEN : entry.org.shortTH;
        entry.sb.textContent = isEn ? entry.org.citEN : entry.org.cit;
      });

      storyBtn.classList.toggle('rja3d-p2-prism', state.storyOpen || state.storyAutoPlay);
      storyBtn.textContent = isEn ? '✨ Story 4' : '✨ สตอรี่ 4 ขั้น';
      storyPanel.classList.toggle('rja3d-story-open', state.storyOpen);
      for (var i = 0; i < storyStepBtns.length; i++) {
        var sd = STORY_STAGES[i];
        storyStepBtns[i].textContent = sd.icon + ' ' + (isEn ? sd.en : sd.th);
        storyStepBtns[i].classList.toggle('rja3d-step-active', state.storyStage === sd.id);
      }
      var activeSt = STORY_STAGES[state.storyStage] || STORY_STAGES[0];
      storyDescEl.textContent = isEn ? activeSt.descEN : activeSt.descTH;
      storyAutoBtn.textContent = state.storyAutoPlay
        ? (isEn ? '❚❚ Pause' : '❚❚ หยุดเล่น')
        : (isEn ? '▶ Auto Play' : '▶ เล่นอัตโนมัติ');

      var expOn = state.targetExplode > 0.1;
      explodeBtn.classList.toggle('rja3d-is-exploded', expOn);
      explodeBtn.textContent = expOn ? (t.explodeOn || '💥 รวมกลับ') : (t.explodeOff || '💥 แยก 8');

      var isSlicing = state.sliceMode !== 'off';
      sliceBtn.classList.toggle('rja3d-p2-teal', isSlicing);
      sliceBtn.textContent = state.sliceMode === 'axial'
        ? (t.sliceAxial || '🔪 ผ่าขวาง')
        : (state.sliceMode === 'coronal' ? (t.sliceCoronal || '🔪 ผ่าตั้ง') : (t.sliceOff || '🔪 ผ่า MRI'));
      slicePanel.classList.toggle('rja3d-slice-open', isSlicing);
      sliceAxisBtn.textContent = state.sliceMode === 'coronal' ? (t.axisCoronal || 'แนวตั้ง Z') : (t.axisAxial || 'แนวขวาง Y');
      var curSlicePos = state.sliceMode === 'coronal' ? state.slicePosZ : state.slicePosY;
      sliceValEl.textContent = (curSlicePos >= 0 ? '+' : '') + curSlicePos.toFixed(2);

      var isCold = state.thermalMode === 'cold';
      thermalBtn.classList.toggle('rja3d-p2-ice', isCold);
      thermalBtn.classList.toggle('rja3d-p2-amber', state.reperfActive > 0.1);
      thermalBtn.textContent = isCold ? (t.reperfStart || '🔥 คืนชีพ 37°C') : (t.coldStart || '❄️ แช่ 4°C');

      txBtn.classList.toggle('rja3d-p2-teal', state.transplantView);
      txBtn.textContent = state.transplantView ? (t.txOn || '🏥 ปลูกถ่าย: เปิด') : (t.txOff || '🏥 ปลูกถ่าย');

      calloutBtn.classList.toggle('rja3d-p2-teal', state.calloutsEnabled);
      calloutBtn.textContent = state.calloutsEnabled ? (t.labelsOn || '🏷️ ป้ายชี้') : (t.labelsOff || '🏷️ ป้ายชี้: ปิด');

      perfModeBtn.textContent = state.perfMode === 'ultra'
        ? (t.perfUltra || '⚡ Ultra 65K')
        : (state.perfMode === 'smooth' ? (t.perfSmooth || '✨ Smooth') : (t.perfAuto || '⚙️ Auto'));

      if (state.selectedCallout) {
        popTitleEl.textContent = isEn ? state.selectedCallout.labelEN : state.selectedCallout.labelTH;
        popAskBtn.textContent = isEn ? '✦ Ask AI Master' : '✦ ถาม AI Master';
        calloutPopover.classList.add('rja3d-pop-open');
      } else {
        calloutPopover.classList.remove('rja3d-pop-open');
      }
    }

    function syncPerfBadge(fps) {
      var isEn = state.lang === 'en';
      var tier = (GEO.PERF_TIERS && GEO.PERF_TIERS[state.activeTierId]) || { labelTH: 'Vita-Lumina 7.0', labelEN: 'Vita-Lumina 7.0' };
      var lbl = isEn ? tier.labelEN : tier.labelTH;
      perfText.textContent = lbl + (fps > 0 ? (' • ' + Math.round(fps) + ' FPS') : '');
      perfPill.classList.toggle('rja3d-tier-ultra', state.activeTierId === 'ultra');
      perfPill.classList.toggle('rja3d-tier-safe', state.activeTierId === 'fallback_2d');
    }

    function syncResponsive(w) {
      wrapEl.classList.toggle('rja3d-compact', w < 520);
      wrapEl.classList.toggle('rja3d-micro', w < 360);
    }

    function updateCallouts(vp, width, height) {
      if (!state.calloutsEnabled || width < 360) {
        for (var h = 0; h < calloutItems.length; h++) {
          calloutItems[h].line.style.display = 'none';
          calloutItems[h].ring.style.display = 'none';
          calloutItems[h].dot.style.display = 'none';
          calloutItems[h].card.style.opacity = '0';
          calloutItems[h].card.classList.remove('rja3d-callout-visible');
        }
        return;
      }

      var isEn = state.lang === 'en';
      var strokeCol = state.isDark ? 'rgba(94,234,212,0.75)' : 'rgba(15,118,110,0.72)';
      var dotCol = state.isDark ? '#5eead4' : '#0f766e';
      var usedLeftY = [];
      var usedRightY = [];
      var isSlicing = state.sliceMode !== 'off';
      var isCoronal = state.sliceMode === 'coronal';
      var clipPos = isCoronal ? state.slicePosZ : state.slicePosY;

      for (var i = 0; i < calloutItems.length; i++) {
        var it = calloutItems[i];
        var anc = it.anchor;
        var shouldShow = false;
        if (anc.onlyTransplant) {
          shouldShow = state.transplantView && (!state.selectedOrganId || state.selectedOrganId === anc.organId);
        } else if (state.selectedOrganId) {
          shouldShow = state.selectedOrganId === anc.organId;
        } else {
          shouldShow = Boolean(anc.txHighlight && state.transplantView);
        }

        if (!shouldShow) {
          it.line.style.display = 'none';
          it.ring.style.display = 'none';
          it.dot.style.display = 'none';
          it.card.style.opacity = '0';
          it.card.classList.remove('rja3d-callout-visible');
          continue;
        }

        var org = GEO.resolveOrgan(anc.organId);
        var exp = state.explodeBlend || 0;
        var wx = anc.pos[0] + (org && org.explodeDir ? org.explodeDir[0] * exp : 0);
        var wy = anc.pos[1] + (org && org.explodeDir ? org.explodeDir[1] * exp : 0);
        var wz = anc.pos[2] + (org && org.explodeDir ? org.explodeDir[2] * exp : 0);

        var clipped = isSlicing && ((isCoronal ? wz : wy) > clipPos + 0.02);
        var proj = GEO.projectToScreen([wx, wy, wz], vp, width, height);
        if (!proj.visible || clipped) {
          it.line.style.display = 'none';
          it.ring.style.display = 'none';
          it.dot.style.display = 'none';
          it.card.style.opacity = '0';
          it.card.classList.remove('rja3d-callout-visible');
          continue;
        }

        var isRight = anc.side === 'right';
        var boxW = width < 520 ? 124 : 168;
        var boxX = isRight
          ? GEO.clamp(proj.x + 34, width * 0.50, Math.max(12, width - boxW - 10))
          : GEO.clamp(proj.x - boxW - 34, 10, Math.max(10, width * 0.50 - boxW));
        var targetY = GEO.clamp(proj.y - 18, 56, Math.max(60, height - 92));

        var bucket = isRight ? usedRightY : usedLeftY;
        for (var b = 0; b < bucket.length; b++) {
          if (Math.abs(targetY - bucket[b]) < 42) targetY = bucket[b] + 44;
        }
        targetY = GEO.clamp(targetY, 56, Math.max(60, height - 92));
        bucket.push(targetY);

        var anchorX = isRight ? boxX : (boxX + boxW);
        var anchorY = targetY + 14;
        it.line.setAttribute('x1', proj.x.toFixed(1));
        it.line.setAttribute('y1', proj.y.toFixed(1));
        it.line.setAttribute('x2', anchorX.toFixed(1));
        it.line.setAttribute('y2', anchorY.toFixed(1));
        it.line.setAttribute('stroke', strokeCol);
        it.line.style.display = 'block';

        it.ring.setAttribute('cx', proj.x.toFixed(1));
        it.ring.setAttribute('cy', proj.y.toFixed(1));
        it.ring.setAttribute('stroke', strokeCol);
        it.ring.style.display = 'block';

        it.dot.setAttribute('cx', proj.x.toFixed(1));
        it.dot.setAttribute('cy', proj.y.toFixed(1));
        it.dot.setAttribute('fill', dotCol);
        it.dot.style.display = 'block';

        it.titleEl.textContent = isEn ? anc.labelEN : anc.labelTH;
        it.subEl.textContent = isEn ? anc.subEN : anc.subTH;
        it.card.style.transform = 'translate3d(' + boxX.toFixed(1) + 'px,' + targetY.toFixed(1) + 'px,0)';
        it.card.style.opacity = '1';
        it.card.classList.add('rja3d-callout-visible');
      }
    }

    return {
      wrapEl: wrapEl,
      canvasHost: canvasHost,
      syncControlsUi: syncControlsUi,
      syncPerfBadge: syncPerfBadge,
      syncResponsive: syncResponsive,
      updateCallouts: updateCallouts,
      setAiAuraClass: function (active) { wrapEl.classList.toggle('rja3d-ai-active', Boolean(active)); },
      setDarkClass: function (dark) { wrapEl.classList.toggle('rja3d-dark', Boolean(dark)); },
      setInteractedClass: function () { wrapEl.classList.add('rja3d-interacted'); },
      setDraggingClass: function (dragging) { canvasHost.classList.toggle('rja3d-dragging', Boolean(dragging)); },
      destroy: function () {
        for (var i = 0; i < listeners.length; i++) {
          try { listeners[i].el.removeEventListener(listeners[i].ev, listeners[i].fn); } catch (_) {}
        }
        listeners.length = 0;
        if (wrapEl.parentNode) wrapEl.parentNode.removeChild(wrapEl);
      }
    };
  }

  global.__RJA3D_UI = {
    version: COPYRIGHT_META.version,
    COPYRIGHT_META: COPYRIGHT_META,
    STORY_STAGES: STORY_STAGES,
    playCrystalTap: playCrystalTap,
    injectEngineStyles: injectEngineStyles,
    createHud: createHud
  };
})(typeof window !== 'undefined' ? window : globalThis);
