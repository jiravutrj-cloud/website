/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Main Application Orchestrator)
 * Build   : BUILD 08:05 (100% Complete Self-Contained Zero-Placeholder Edition)
 * Purpose : Orchestrates parallel ES Module loading (0% -> 100% -> GO with zero
 *           86% stall), bilingual Pearl Ceramic opening gate, 1989 Origami Paper
 *           Airplane Prologue, 3-Stage Atmospheric Cross-Dissolve into the IMAX
 *           Orbital Data Center (Launch Bay 01), 28s VALKYRIE X1 Orbital Launch
 *           & 3D Raymarched Volumetric Re-Entry, Everest flight with 5 giant
 *           white camera-synced IMAX titles, Row-2 SKIP positioning below TH/EN,
 *           Diamond Crystal Heart impact, and Scene 05 Liquid-Glass Portals.
 * ============================================================================
 */

// Signal Pre-Boot Watchdog immediately that src/main.js parsed & started executing
window.__COERJ_MAIN_BOOTED = true;

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, BUILD CACHE VERSION & SAFE INITIAL STATE
// ============================================================================
const BUILD_TAG = 'BUILD 08:05';
const MODULE_CACHE_VER = '?v=20261225-0805';
const PAPER_PROLOGUE_DURATION = 11.2;
const ORBITAL_TAKEOFF_DURATION = 28.0;

let configMod = null;
let rendererMod = null;
let engine = null;
let camDirector = null;
let drone = null;
let spaceWorld = null;
let everest = null;
let diamondPortal = null;
let audio = null;
let paperPrologue = null;

let PORTALS_LIST = [];
let toastTimer = null;
let rafId = 0;
let lastFrameMs = 0;
let fpsAccumFrames = 0;
let fpsLastSampleMs = 0;
let isDisposed = false;

// 5 Giant White Camera-Synced IMAX Titles across the Mount Everest Flight
const EVEREST_CINEMA_TITLES = Object.freeze([
  { text: 'ORGAN CLOUD 2.0', start: 0.025, end: 0.135 },
  { text: 'WEBSITE',         start: 0.175, end: 0.275 },
  { text: 'ANATOMY',         start: 0.305, end: 0.405 },
  { text: 'AI SKILL LAB',    start: 0.435, end: 0.540 },
  { text: 'PROGRAM',         start: 0.575, end: 0.675 }
]);

// Safe Default Runtime State (hydrated & merged with config.js on boot)
const state = {
  lang: window.__COERJ_PORTAL_INIT_LANG === 'en' ? 'en' : 'th',
  ultra: true,
  gpuBackend: 'WEBGPU',
  phase: window.__COERJ_PORTAL_SKIP_GATE ? 'cinema' : 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_takeoff' | 'cinema'
  engineReady: false,
  bootProgress: 0.0,
  bootTargetProgress: 0.16,
  chargeProgress: 0.0,

  // Paper Airplane Prologue & 3-Stage Atmospheric Cross-Dissolve State
  prologueClock: 0.0,
  prologueDuration: PAPER_PROLOGUE_DURATION,
  prologueWaitGrace: 0.0,
  prologueDissolvePhase: 'none', // 'none' | 'in' | 'hold' | 'out'
  prologueDissolveT: 0.0,
  prologueVoiceFinished: false,
  prologueVoiceStarted: false,
  prologueAutoplayBlocked: false,

  // 28s Orbital Launch & Re-Entry State
  takeoffClock: 0.0,
  takeoffDuration: ORBITAL_TAKEOFF_DURATION,
  cutMistFade: 0.0,
  orbitalWelcomeStarted: false,
  everestBgmStarted: false,
  everestWelcomeStarted: false,
  pendingEverestWelcome: true,

  // Everest Cinema, Auto-Director & Diamond Heart State
  autoFly: true,
  letterbox: true,
  camMode: 'auto', // 'auto' | 'chase' | 'flyby' | 'fpv'
  activeShot: 'chase',
  lastShot: 'chase',
  progress: 0.0,
  midProgress: 0.0,
  targetProgress: 0.0,
  scrollVel: 0.0,
  cinemaElapsed: 0.0,
  fpvBlend: 0.0,
  impactTriggered: false,
  impactPulse: 0.0,
  impactShock: 0.0,
  cutFlash: 0.0,

  // Pointer Parallax & Audio Flags
  mouseX: 0.0,
  mouseY: 0.0,
  smoothMouseX: 0.0,
  smoothMouseY: 0.0,
  audioOn: false,
  bgmActive: false,
  voicePlaying: false,
  activePortalIdx: 0
};

// Lightweight UI diff cache to prevent redundant DOM writes inside 60/120 FPS loop
const uiCache = {
  lastChapter: -1,
  portalsOpen: false,
  mountainTitleIdx: -1,
  lastLensText: '',
  lastAltText: '',
  lastCamChipText: '',
  lastSkipPhase: ''
};

// ============================================================================
// 2. RESILIENT LOCALIZATION, EASING & SAFE DOM HELPERS
// ============================================================================
function clamp01(x) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(x) ? x : 0.0));
}

function quinticEase(x) {
  const c = clamp01(x);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Safely extracts localized text from config portal objects regardless of
 * whether fields use `{ titleTh, titleEn }`, `{ title: { th, en } }`, or plain strings.
 */
function pickLocalized(obj, key, fallback = '') {
  if (!obj) return fallback;
  const isEn = state.lang === 'en';
  const suffixKey = isEn ? `${key}En` : `${key}Th`;
  const altSuffixKey = isEn ? `${key}Th` : `${key}En`;
  if (typeof obj[suffixKey] === 'string' && obj[suffixKey].trim()) return obj[suffixKey];
  if (typeof obj[key] === 'string' && obj[key].trim()) return obj[key];
  if (obj[key] && typeof obj[key] === 'object') {
    const nested = isEn ? obj[key].en || obj[key].th : obj[key].th || obj[key].en;
    if (typeof nested === 'string' && nested.trim()) return nested;
  }
  if (typeof obj[altSuffixKey] === 'string' && obj[altSuffixKey].trim()) return obj[altSuffixKey];
  return fallback;
}

function pickLocalizedList(obj, keys) {
  if (!obj) return [];
  const isEn = state.lang === 'en';
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const suff = isEn ? `${k}En` : `${k}Th`;
    if (Array.isArray(obj[suff]) && obj[suff].length) return obj[suff];
    if (Array.isArray(obj[k]) && obj[k].length) return obj[k];
    if (obj[k] && typeof obj[k] === 'object') {
      const arr = isEn ? obj[k].en || obj[k].th : obj[k].th || obj[k].en;
      if (Array.isArray(arr) && arr.length) return arr;
    }
  }
  return [];
}

function appendLangParam(rawUrl) {
  if (!rawUrl || rawUrl === '#') return './website.html';
  try {
    const u = new URL(rawUrl, window.location.href);
    u.searchParams.set('lang', state.lang);
    return u.toString();
  } catch (_) {
    return rawUrl;
  }
}

function showCinemaToast(msg, durationMs = 2400) {
  const host = document.getElementById('cinemaToast');
  const txt = document.getElementById('cinemaToastText');
  if (!host || !txt) return;
  txt.textContent = String(msg || '');
  host.classList.add('is-show');
  host.style.opacity = '1';
  host.style.visibility = 'visible';
  host.style.transform = 'translate(-50%, 0)';
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    host.classList.remove('is-show');
    host.style.opacity = '0';
    host.style.visibility = 'hidden';
  }, durationMs);
}

// ============================================================================
// 3. DYNAMIC IMAX OVERLAYS & CSS INJECTION (PEARL GATE, DISSOLVE, TITLES, SKIP)
// ============================================================================
function ensureDynamicOverlays() {
  if (!document.getElementById('organCloudDynamicStyles') && document.head) {
    const style = document.createElement('style');
    style.id = 'organCloudDynamicStyles';
    style.textContent = [
      '/* Hide duplicate top-bar skip button; Row-2 #floatingSkipBtn handles SKIP cleanly */',
      '#btnJumpPortals { display: none !important; }',
      '#droneTapZone { display: none !important; opacity: 0 !important; pointer-events: none !important; }',
      '',
      '/* Pearl Ceramic Opening Gate (Bilingual • 0% -> 100% -> Breathing GO) */',
      '#pearlGateOverlay {',
      '  position: fixed; inset: 0; z-index: 95; display: flex; flex-direction: column;',
      '  align-items: center; justify-content: center; padding: 24px;',
      '  background:',
      '    radial-gradient(circle at 22% 18%, rgba(224, 242, 254, 0.94), transparent 54%),',
      '    radial-gradient(circle at 80% 78%, rgba(204, 251, 241, 0.88), transparent 56%),',
      '    linear-gradient(155deg, #f9fbfe 0%, #f1f6fc 50%, #ebf3fa 100%);',
      '  color: #0f172a; transition: opacity 0.72s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.72s;',
      '}',
      '#pearlGateOverlay.is-hidden { opacity: 0; visibility: hidden; pointer-events: none; }',
      '.pearl-lang-toggle {',
      '  position: fixed; top: max(16px, env(safe-area-inset-top)); right: max(16px, env(safe-area-inset-right));',
      '  z-index: 98; padding: 7px 14px; border-radius: 999px; border: 1px solid rgba(15, 23, 42, 0.14);',
      '  background: rgba(255, 255, 255, 0.78); backdrop-filter: blur(12px);',
      '  color: #0f172a; font-family: "JetBrains Mono", monospace; font-size: 11px; font-weight: 600;',
      '  letter-spacing: 0.08em; cursor: pointer; box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);',
      '  transition: transform 0.2s ease, background 0.2s ease;',
      '}',
      '.pearl-lang-toggle:hover { background: #ffffff; transform: translateY(-1px); }',
      '.pearl-card-inner { width: 100%; max-width: 720px; text-align: center; display: flex; flex-direction: column; align-items: center; }',
      '.pearl-eyebrow {',
      '  font-family: "Anuphan", "JetBrains Mono", sans-serif; font-size: clamp(10.5px, 2.2vw, 12px);',
      '  font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #0284c7; margin-bottom: 12px;',
      '}',
      '.pearl-title {',
      '  font-family: "Montserrat", "Inter", sans-serif; font-size: clamp(26px, 5.6vw, 48px);',
      '  font-weight: 700; letter-spacing: 0.16em; color: #0b1a33; margin: 0 0 10px; line-height: 1.12;',
      '}',
      '.pearl-subtitle {',
      '  font-family: "Anuphan", "Inter", sans-serif; font-size: clamp(12.5px, 2.6vw, 15px);',
      '  font-weight: 400; color: #475569; margin: 0 0 18px; line-height: 1.55;',
      '}',
      '/* Fixed-height morph slot so title & hint never jump when pill morphs into the large circle */',
      '.pearl-launch-slot {',
      '  height: 148px; display: flex; align-items: center; justify-content: center; margin: 4px 0 6px;',
      '}',
      '#pearlLaunchBtn {',
      '  position: relative; width: 248px; height: 54px; border-radius: 999px; border: 1.5px solid rgba(14, 165, 233, 0.28);',
      '  background: rgba(255, 255, 255, 0.88); overflow: hidden; cursor: wait;',
      '  box-shadow: 0 12px 32px rgba(14, 165, 233, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.95);',
      '  display: inline-flex; align-items: center; justify-content: center; padding: 0; box-sizing: border-box;',
      '  transition:',
      '    width 0.62s cubic-bezier(0.22, 1, 0.36, 1),',
      '    height 0.62s cubic-bezier(0.22, 1, 0.36, 1),',
      '    border-radius 0.62s cubic-bezier(0.22, 1, 0.36, 1),',
      '    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),',
      '    box-shadow 0.32s ease, border-color 0.32s ease;',
      '}',
      '#pearlLaunchBtn.is-ready {',
      '  width: 132px; height: 132px; border-radius: 50%; cursor: pointer;',
      '  border: 2px solid rgba(255, 255, 255, 0.68);',
      '  box-shadow: 0 18px 42px rgba(14, 165, 233, 0.30), 0 0 0 0 rgba(45, 212, 191, 0.40), inset 0 2px 10px rgba(255, 255, 255, 0.42);',
      '  animation: pearlGoBreath 2.4s ease-in-out infinite;',
      '}',
      '#pearlLaunchBtn.is-ready:hover { transform: scale(1.06); }',
      '#pearlLaunchBtn.is-ready:active { transform: scale(0.97); }',
      '@keyframes pearlGoBreath {',
      '  0%, 100% {',
      '    transform: scale(1.0);',
      '    box-shadow: 0 16px 38px rgba(14, 165, 233, 0.28), 0 0 0 0 rgba(45, 212, 191, 0.38), inset 0 2px 10px rgba(255, 255, 255, 0.42);',
      '  }',
      '  50% {',
      '    transform: scale(1.045);',
      '    box-shadow: 0 22px 48px rgba(14, 165, 233, 0.40), 0 0 0 16px rgba(45, 212, 191, 0.0), inset 0 2px 14px rgba(255, 255, 255, 0.52);',
      '  }',
      '}',
      '#pearlFillBar {',
      '  position: absolute; inset: 0 auto 0 0; width: 0%; height: 100%; border-radius: inherit;',
      '  background: linear-gradient(90deg, #bae6fd 0%, #38bdf8 52%, #2dd4bf 100%);',
      '  transition: width 0.14s linear;',
      '}',
      '#pearlLaunchBtn.is-ready #pearlFillBar {',
      '  width: 100% !important; height: 100% !important; border-radius: 50%;',
      '  background: radial-gradient(circle at 32% 28%, #38bdf8 0%, #0ea5e9 44%, #06b6d4 74%, #14b8a6 100%);',
      '}',
      '#pearlPctLabel {',
      '  position: relative; z-index: 2; font-family: "JetBrains Mono", monospace;',
      '  font-size: 13px; font-weight: 700; letter-spacing: 0.1em; color: #0f172a;',
      '  transition: opacity 0.25s ease;',
      '}',
      '#pearlLaunchBtn.is-ready #pearlPctLabel { opacity: 0; pointer-events: none; position: absolute; }',
      '#pearlGoFace {',
      '  position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; justify-content: center;',
      '  font-family: "Montserrat", sans-serif; font-size: 28px; font-weight: 700;',
      '  letter-spacing: 0.20em; padding-left: 0.20em; color: #ffffff;',
      '  text-shadow: 0 2px 14px rgba(6, 42, 74, 0.28);',
      '  opacity: 0; transform: scale(0.84); pointer-events: none;',
      '  transition: opacity 0.36s ease 0.12s, transform 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.10s;',
      '}',
      '#pearlLaunchBtn.is-ready #pearlGoFace { opacity: 1; transform: scale(1); }',
      '@media (max-width: 480px) {',
      '  .pearl-launch-slot { height: 134px; }',
      '  #pearlLaunchBtn.is-ready { width: 118px; height: 118px; }',
      '  #pearlGoFace { font-size: 25px; }',
      '}',
      '.pearl-hint {',
      '  margin-top: 10px; font-family: "Anuphan", "JetBrains Mono", sans-serif; font-size: 11px;',
      '  letter-spacing: 0.06em; color: #64748b; min-height: 18px;',
      '}',
      '',
      '/* Phase Visibility Guards for Top HUD & Cinema Bars */',
      'body.pearl-gate-active .top-hud, body.pearl-gate-active .chapter-rail, body.pearl-gate-active .lens-telemetry, body.pearl-gate-active #camDirectorChip, body.pearl-gate-active #flightVoiceChip, body.pearl-gate-active .cinema-bar { opacity: 0 !important; pointer-events: none !important; }',
      'body.prologue-active .top-hud, body.prologue-active .chapter-rail, body.prologue-active .lens-telemetry, body.prologue-active #camDirectorChip, body.prologue-active #flightVoiceChip { opacity: 0 !important; pointer-events: none !important; }',
      'body.launch-active .top-hud, body.launch-active .chapter-rail, body.launch-active #camDirectorChip, body.launch-active #flightVoiceChip { opacity: 0 !important; pointer-events: none !important; }',
      '',
      '/* Seamless 3-Stage Atmospheric Cross-Dissolve Veil (Paper Airplane -> Data Center) */',
      '#dynamicCutMistOverlay {',
      '  position: fixed; inset: 0; z-index: 84; pointer-events: none; opacity: 0;',
      '  background: radial-gradient(circle at 50% 45%, rgba(248, 252, 255, 0.98) 0%, rgba(214, 232, 248, 0.95) 65%, rgba(190, 218, 242, 0.96) 100%);',
      '}',
      '#seamlessSceneDissolve {',
      '  position: fixed; inset: 0; z-index: 86; pointer-events: none; opacity: 0; visibility: hidden;',
      '  will-change: opacity, backdrop-filter;',
      '}',
      '#seamlessSceneDissolve::before, #seamlessSceneDissolve::after {',
      '  content: ""; position: absolute; inset: 0; pointer-events: none;',
      '}',
      '#seamlessSceneDissolve::before {',
      '  opacity: var(--dissolve-day, 1);',
      '  background: radial-gradient(ellipse 92% 78% at 50% 42%, rgba(255, 255, 255, 1.0) 0%, rgba(241, 248, 255, 0.99) 46%, rgba(214, 232, 248, 0.98) 100%);',
      '}',
      '#seamlessSceneDissolve::after {',
      '  opacity: var(--dissolve-space, 0);',
      '  background: radial-gradient(ellipse 86% 72% at 50% 46%, rgba(28, 58, 96, 0.98) 0%, rgba(13, 27, 50, 0.99) 54%, rgba(6, 14, 30, 1.0) 100%);',
      '}',
      '#dynamicImpactFlashOverlay {',
      '  position: fixed; inset: 0; z-index: 83; pointer-events: none; opacity: 0;',
      '  background: radial-gradient(circle at 50% 50%, rgba(235, 250, 255, 0.95) 0%, rgba(125, 211, 252, 0.55) 55%, rgba(15, 23, 42, 0.0) 100%);',
      '}',
      '',
      '/* Prologue Audio Tap Hint */',
      '#prologueSoundHint {',
      '  position: fixed; left: 50%; bottom: max(28px, calc(env(safe-area-inset-bottom) + 18px));',
      '  transform: translate(-50%, 8px); z-index: 89; padding: 8px 18px; border-radius: 999px;',
      '  background: rgba(10, 22, 42, 0.68); backdrop-filter: blur(12px);',
      '  border: 1px solid rgba(186, 230, 253, 0.36); color: #f0f9ff;',
      '  font-family: "Anuphan", "Inter", sans-serif; font-size: 12px; font-weight: 500;',
      '  cursor: pointer; opacity: 0; visibility: hidden; pointer-events: none;',
      '  transition: opacity 0.32s ease, transform 0.32s ease;',
      '}',
      '#prologueSoundHint.is-show { opacity: 1; visibility: visible; pointer-events: auto; transform: translate(-50%, 0); }',
      '',
      '/* Floating SKIP -> Pill (Locks neatly to Row 2 below TH/EN during Cinema) */',
      '#floatingSkipBtn {',
      '  position: fixed !important; z-index: 90 !important;',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 5px;',
      '  padding: 6px 13px; border-radius: 999px;',
      '  background: rgba(10, 22, 44, 0.56); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);',
      '  border: 1px solid rgba(186, 230, 253, 0.30); color: rgba(241, 248, 255, 0.96);',
      '  font-family: "JetBrains Mono", monospace; font-size: 10.5px; font-weight: 600;',
      '  letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer;',
      '  box-shadow: 0 6px 20px rgba(2, 8, 23, 0.34);',
      '  opacity: 0; visibility: hidden; pointer-events: none;',
      '  transition: opacity 0.3s ease, background 0.2s ease, transform 0.2s ease;',
      '}',
      '#floatingSkipBtn.is-visible { opacity: 1; visibility: visible; pointer-events: auto; }',
      '#floatingSkipBtn:hover { background: rgba(14, 165, 233, 0.34); border-color: rgba(186, 230, 253, 0.65); }',
      '',
      '/* 5 Giant White Camera-Synced Everest IMAX Titles (Upper Alpine Sky Zone) */',
      '#everestCinemaTitleLayer {',
      '  position: fixed; left: 0; right: 0; top: clamp(118px, 19vh, 178px);',
      '  z-index: 88; pointer-events: none; display: flex; align-items: center; justify-content: center;',
      '  padding: 0 20px; text-align: center; opacity: 0; will-change: opacity, transform;',
      '}',
      '@media (max-width: 640px) {',
      '  #everestCinemaTitleLayer { top: clamp(128px, 20vh, 168px); }',
      '}',
      '#everestCinemaTitleText {',
      '  font-family: "Montserrat", "Inter", sans-serif;',
      '  font-size: clamp(28px, 6.8vw, 84px); font-weight: 800;',
      '  letter-spacing: clamp(0.10em, 0.22vw, 0.22em); text-transform: uppercase;',
      '  color: #ffffff; line-height: 1.08; margin: 0;',
      '  text-shadow: 0 8px 34px rgba(5, 16, 36, 0.52), 0 2px 10px rgba(5, 16, 36, 0.38);',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // 1. Pearl Ceramic Gate Overlay
  if (!document.getElementById('pearlGateOverlay') && document.body) {
    const gate = document.createElement('div');
    gate.id = 'pearlGateOverlay';
    gate.innerHTML = `
      <button id="btnPearlLang" type="button" class="pearl-lang-toggle">TH / EN</button>
      <div class="pearl-card-inner">
        <div id="pearlEyebrow" class="pearl-eyebrow">ศูนย์ความเป็นเลิศฯ โรงพยาบาลราชวิถี • ตั้งแต่ปี 1989</div>
        <h1 class="pearl-title">ORGAN CLOUD 2.0</h1>
        <p id="pearlSubtitle" class="pearl-subtitle">ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี</p>
        <div class="pearl-launch-slot">
          <button id="pearlLaunchBtn" type="button" aria-label="เริ่มประสบการณ์ Organ Cloud 2.0">
            <span id="pearlFillBar" aria-hidden="true"></span>
            <span id="pearlPctLabel">0%</span>
            <span id="pearlGoFace">GO</span>
          </button>
        </div>
        <div id="pearlHint" class="pearl-hint">กำลังเตรียมอากาศยาน VALKYRIE X1 และฉาก 3 มิติ WebGPU</div>
      </div>
    `;
    document.body.appendChild(gate);
  }

  // 2. Prologue Sound Tap Hint
  if (!document.getElementById('prologueSoundHint') && document.body) {
    const hint = document.createElement('button');
    hint.id = 'prologueSoundHint';
    hint.type = 'button';
    hint.textContent = '🔊 แตะเพื่อเปิดเสียงเล่าเรื่อง';
    document.body.appendChild(hint);
  }

  // 3. Floating Row-2 SKIP -> Pill
  if (!document.getElementById('floatingSkipBtn') && document.body) {
    const skipBtn = document.createElement('button');
    skipBtn.id = 'floatingSkipBtn';
    skipBtn.type = 'button';
    skipBtn.setAttribute('aria-label', 'ข้ามไปยังหน้าเลือกแพลตฟอร์ม');
    skipBtn.textContent = 'SKIP →';
    document.body.appendChild(skipBtn);
  }

  // 4. Giant White Everest IMAX Titles Layer
  if (!document.getElementById('everestCinemaTitleLayer') && document.body) {
    const layer = document.createElement('div');
    layer.id = 'everestCinemaTitleLayer';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div id="everestCinemaTitleText"></div>';
    document.body.appendChild(layer);
  }

  // 5. Fallback Mist, 3-Stage Dissolve & Impact Flash Veils
  if (!document.getElementById('dynamicCutMistOverlay') && document.body) {
    const mist = document.createElement('div');
    mist.id = 'dynamicCutMistOverlay';
    mist.setAttribute('aria-hidden', 'true');
    document.body.appendChild(mist);
  }

  if (!document.getElementById('seamlessSceneDissolve') && document.body) {
    const dissolve = document.createElement('div');
    dissolve.id = 'seamlessSceneDissolve';
    dissolve.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dissolve);
  }

  if (!document.getElementById('dynamicImpactFlashOverlay') && document.body) {
    const flash = document.createElement('div');
    flash.id = 'dynamicImpactFlashOverlay';
    flash.setAttribute('aria-hidden', 'true');
    document.body.appendChild(flash);
  }
}

// ============================================================================
// 4. VISUAL VEIL, ROW-2 SKIP POSITIONER & GIANT WHITE IMAX TITLE DRIVERS
// ============================================================================
function setScreenMistOpacity(op) {
  const val = clamp01(Number(op) || 0.0);
  const str = val > 0.004 ? val.toFixed(3) : '0';
  const el =
    document.getElementById('whiteMistVeil') ||
    document.getElementById('dynamicCutMistOverlay');
  if (el) el.style.opacity = str;
}

/**
 * Drives the film-grade 3-Stage Atmospheric Dissolve Veil:
 *   • opacity01 : overall veil opacity (0 -> 1 -> 0 with quintic S-curve)
 *   • tone01    : 0 = luminous alpine sky cloud -> 1 = deep cool orbital space mist
 *   • blurPx    : soft optical dreamy lens defocus (0 -> 14px -> 0)
 */
function setSeamlessDissolveVisual(opacity01, tone01 = 0.0, blurPx = 0.0) {
  const el = document.getElementById('seamlessSceneDissolve');
  if (!el) return;
  const op = clamp01(Number(opacity01) || 0.0);
  const tn = clamp01(Number(tone01) || 0.0);
  const bl = Math.max(0.0, Math.min(18.0, Number(blurPx) || 0.0));

  if (op <= 0.003) {
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    el.style.backdropFilter = 'none';
    el.style.webkitBackdropFilter = 'none';
    return;
  }

  el.style.visibility = 'visible';
  el.style.opacity = op.toFixed(4);
  el.style.setProperty('--dissolve-day', (1.0 - tn).toFixed(3));
  el.style.setProperty('--dissolve-space', tn.toFixed(3));
  const blurStr = bl > 0.25 ? `blur(${bl.toFixed(1)}px)` : 'none';
  el.style.backdropFilter = blurStr;
  el.style.webkitBackdropFilter = blurStr;
}

function setImpactFlashOpacity(op) {
  const val = clamp01(Number(op) || 0.0);
  const str = val > 0.004 ? val.toFixed(3) : '0';
  const el =
    document.getElementById('cinemaCutFlash') ||
    document.getElementById('dynamicImpactFlashOverlay');
  if (el) el.style.opacity = str;
}

/**
 * Places #floatingSkipBtn cleanly in Row 2 directly beneath #btnLang (TH / EN)
 * right-aligned during Everest Cinema, and neatly at top-right during Prologue/Launch.
 */
function positionSkipButton() {
  const btn = document.getElementById('floatingSkipBtn');
  if (!btn) return;

  const showSkip =
    (state.phase === 'paper_prologue' ||
      state.phase === 'orbital_takeoff' ||
      (state.phase === 'cinema' && state.progress < 0.885)) &&
    !window.__COERJ_PORTAL_SKIP_GATE;

  btn.classList.toggle('is-visible', showSkip);
  if (!showSkip) return;

  const isCinema = state.phase === 'cinema';
  const langBtn = document.getElementById('btnLang');

  if (isCinema && langBtn) {
    const rect = langBtn.getBoundingClientRect();
    if (rect && rect.width > 12 && rect.height > 12 && rect.bottom > 10) {
      const topPx = Math.round(rect.bottom + 8);
      const rightPx = Math.max(10, Math.round(window.innerWidth - rect.right));
      btn.style.setProperty('top', `${topPx}px`, 'important');
      btn.style.setProperty('right', `${rightPx}px`, 'important');
      btn.style.setProperty('left', 'auto', 'important');
      btn.style.setProperty('bottom', 'auto', 'important');
      btn.style.setProperty('transform', 'none', 'important');
      return;
    }
  }

  // Clean fallback position (top-right inside letterbox safe zone)
  const fallbackTop = isCinema ? 62 : 20;
  btn.style.setProperty('top', `max(${fallbackTop}px, calc(env(safe-area-inset-top) + ${fallbackTop - 6}px))`, 'important');
  btn.style.setProperty('right', 'max(14px, env(safe-area-inset-right))', 'important');
  btn.style.setProperty('left', 'auto', 'important');
  btn.style.setProperty('bottom', 'auto', 'important');
  btn.style.setProperty('transform', 'none', 'important');
}

function updateEverestCinemaTitles(p) {
  const layer = document.getElementById('everestCinemaTitleLayer');
  const txtEl = document.getElementById('everestCinemaTitleText');
  if (!layer || !txtEl) return;

  if (state.phase !== 'cinema' || p < 0.015 || p > 0.69) {
    layer.style.opacity = '0';
    uiCache.mountainTitleIdx = -1;
    return;
  }

  let activeIdx = -1;
  let alpha = 0.0;
  let slideY = 0.0;

  for (let i = 0; i < EVEREST_CINEMA_TITLES.length; i++) {
    const item = EVEREST_CINEMA_TITLES[i];
    if (p >= item.start && p <= item.end) {
      activeIdx = i;
      const span = Math.max(0.001, item.end - item.start);
      const localU = (p - item.start) / span;
      const fadeIn = quinticEase(clamp01(localU / 0.24));
      const fadeOut = 1.0 - quinticEase(clamp01((localU - 0.74) / 0.26));
      alpha = fadeIn * fadeOut;
      slideY = (1.0 - fadeIn) * 14.0 - (1.0 - fadeOut) * 8.0;
      break;
    }
  }

  if (activeIdx === -1 || alpha <= 0.005) {
    layer.style.opacity = '0';
    return;
  }

  if (uiCache.mountainTitleIdx !== activeIdx) {
    uiCache.mountainTitleIdx = activeIdx;
    txtEl.textContent = EVEREST_CINEMA_TITLES[activeIdx].text;
  }
  layer.style.opacity = alpha.toFixed(3);
  layer.style.transform = `translate3d(0, ${slideY.toFixed(1)}px, 0)`;
}

function setPrologueSoundHintVisible(visible) {
  const el = document.getElementById('prologueSoundHint');
  if (!el) return;
  el.textContent =
    state.lang === 'en' ? '🔊 Tap for Narration' : '🔊 แตะเพื่อเปิดเสียงเล่าเรื่อง';
  el.classList.toggle('is-show', Boolean(visible && state.phase === 'paper_prologue'));
}

// ============================================================================
// 5. BILINGUAL UI, HUD SYNCHRONIZATION, SCENE 05 PORTALS & COPYRIGHT MODAL
// ============================================================================
function syncAutoFlyBtn() {
  const btn = document.getElementById('btnAutoFly');
  if (!btn) return;
  const isEn = state.lang === 'en';
  const fullLabel = state.autoFly
    ? isEn
      ? '❚❚ Pause Fly'
      : '❚❚ หยุดบิน'
    : isEn
      ? '▶ Auto-Fly'
      : '▶ บินอัตโนมัติ';
  const shortLabel = state.autoFly ? '❚❚' : '▶';
  btn.classList.toggle('is-active', state.autoFly);
  btn.innerHTML = `<span class="hud-lbl-full">${fullLabel}</span><span class="hud-lbl-short">${shortLabel}</span>`;
}

function syncAudioBtn() {
  const btn = document.getElementById('btnAudio');
  if (!btn) return;
  const isEn = state.lang === 'en';
  const on = Boolean(state.audioOn);
  const fullLabel = on
    ? isEn
      ? '🔊 Keynote ON'
      : '🔊 เสียงเปิด'
    : isEn
      ? '🔇 Audio OFF'
      : '🔇 เสียงปิด';
  const shortLabel = on ? '🔊' : '🔇';
  btn.classList.toggle('is-active', on);
  btn.innerHTML = `<span class="hud-lbl-full">${fullLabel}</span><span class="hud-lbl-short">${shortLabel}</span>`;
}

function syncQualityBtn() {
  const btn = document.getElementById('btnQuality');
  if (!btn) return;
  btn.classList.toggle('is-active', state.ultra);
  const backend = state.gpuBackend || 'WEBGPU';
  btn.textContent = state.ultra ? `⚡ ${backend} ULTRA` : `⚡ ${backend} HIGH`;
}

function syncTapVoiceHint() {
  const chip = document.getElementById('flightVoiceChip');
  const btn = document.getElementById('btnForceVoiceChip');
  if (!chip || !btn) return;
  const isEn = state.lang === 'en';
  btn.textContent = isEn
    ? '🔊 Tap to Enable 24kHz AI Keynote Voice'
    : '🔊 แตะหน้าจอเพื่อเปิดเสียง AI ต้อนรับ (24kHz)';
  const shouldShow =
    state.phase === 'cinema' &&
    state.progress > 0.02 &&
    state.progress < 0.86 &&
    !state.audioOn;
  chip.classList.toggle('is-show', shouldShow);
  chip.style.opacity = shouldShow ? '1' : '0';
  chip.style.pointerEvents = shouldShow ? 'auto' : 'none';
}

function renderPortals2026() {
  const indexCol = document.getElementById('portalIndexCol');
  const cardBody = document.getElementById('liquidCardBody');
  const cardShell = document.getElementById('liquidCard2026');
  if (!indexCol || !cardBody || !PORTALS_LIST.length) return;

  const isEn = state.lang === 'en';
  const activeIdx = Math.max(0, Math.min(PORTALS_LIST.length - 1, state.activePortalIdx));
  state.activePortalIdx = activeIdx;

  // Render left index selector tabs
  indexCol.innerHTML = PORTALS_LIST.map((p, idx) => {
    const num = p.num || `0${idx + 1}`;
    const label = pickLocalized(p, 'title', pickLocalized(p, 'name', `Portal ${num}`));
    const shortTag = pickLocalized(p, 'tag', pickLocalized(p, 'eyebrow', 'ORGAN CLOUD 2.0'));
    const isAct = idx === activeIdx;
    return `
      <button type="button" class="portal-idx-btn ${isAct ? 'is-active' : ''}" data-portal-idx="${idx}">
        <span class="portal-idx-num">${escapeHtml(num)}</span>
        <span class="portal-idx-meta">
          <span class="portal-idx-title">${escapeHtml(label)}</span>
          <span class="portal-idx-sub">${escapeHtml(shortTag)}</span>
        </span>
      </button>
    `;
  }).join('');

  indexCol.querySelectorAll('.portal-idx-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-portal-idx') || '0', 10) || 0;
      if (idx !== state.activePortalIdx) {
        state.activePortalIdx = idx;
        renderPortals2026();
      }
    });
  });

  // Render active Liquid-Glass showcase card
  const active = PORTALS_LIST[activeIdx];
  const eyebrow = pickLocalized(active, 'tag', pickLocalized(active, 'eyebrow', 'ORGAN CLOUD 2.0'));
  const title = pickLocalized(active, 'title', pickLocalized(active, 'name', 'ORGAN CLOUD 2.0'));
  const desc = pickLocalized(
    active,
    'desc',
    pickLocalized(active, 'description', pickLocalized(active, 'subtitle', ''))
  );
  const ctaText = pickLocalized(
    active,
    'cta',
    isEn ? 'Enter Platform →' : 'เข้าสู่แพลตฟอร์ม →'
  );
  const features = pickLocalizedList(active, ['features', 'highlights', 'bullets', 'tags']);
  const href = appendLangParam(active.url || active.href || './website.html');

  const accentHexStr =
    typeof active.accentHex === 'number'
      ? `#${active.accentHex.toString(16).padStart(6, '0')}`
      : active.accentColor || '#38bdf8';

  if (cardShell) {
    cardShell.style.setProperty('--portal-accent', accentHexStr);
  }
  diamondPortal?.setPortalAccent?.(active);

  const pillsHtml = features.length
    ? `<div class="flex flex-wrap gap-2 mt-4">
        ${features
          .map(
            (f) =>
              `<span class="inline-flex items-center px-3 py-1 rounded-full text-[11px] bg-white/10 border border-white/15 text-sky-100">${escapeHtml(f)}</span>`
          )
          .join('')}
      </div>`
    : '';

  cardBody.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-3">
        <span class="font-mono-clean text-[10.5px] tracking-[0.20em] uppercase text-sky-300">
          ${escapeHtml(active.num || `0${activeIdx + 1}`)} • ${escapeHtml(eyebrow)}
        </span>
        <span class="w-2.5 h-2.5 rounded-full" style="background:${accentHexStr};box-shadow:0 0 12px ${accentHexStr};"></span>
      </div>
      <h2 class="font-imax text-2xl sm:text-3xl font-semibold tracking-[0.06em] text-white m-0">
        ${escapeHtml(title)}
      </h2>
      <p class="text-xs sm:text-sm text-slate-200/90 leading-relaxed m-0">
        ${escapeHtml(desc)}
      </p>
      ${pillsHtml}
      <div class="pt-4 flex flex-wrap items-center gap-3">
        <a href="${escapeHtml(href)}" class="portal-cta-btn">
          <span>${escapeHtml(ctaText)}</span>
        </a>
      </div>
    </div>
  `;
}

function openIpModal() {
  const modal = document.getElementById('portalIpModal');
  if (!modal) return;
  const isEn = state.lang === 'en';
  const title = isEn
    ? 'Intellectual Property & Terms of Use'
    : 'ลิขสิทธิ์และข้อกำหนดการใช้งาน';
  const body = isEn
    ? '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services, Ministry of Public Health, Thailand. All 3D medical anatomy visualizations, WebGPU portal architecture, AI Skill Lab modules, and educational media are protected intellectual property.'
    : '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ กระทรวงสาธารณสุข • สื่อการเรียนรู้ 3 มิติ WebGPU โครงสร้างแพลตฟอร์ม organ cloud 2.0 และชุดฝึก AI Skill Lab ทั้งหมดเป็นทรัพย์สินทางปัญญาที่ได้รับความคุ้มครองตามกฎหมาย ห้ามคัดลอก ดัดแปลง หรือนำไปใช้เชิงพาณิชย์โดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร';

  modal.classList.remove('hidden');
  modal.style.cssText =
    'position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,10,22,0.78);backdrop-filter:blur(14px);';
  modal.innerHTML = `
    <div class="w-full max-w-[520px] rounded-2xl border border-white/20 bg-slate-950/92 p-6 text-slate-100 shadow-2xl space-y-4">
      <div class="font-mono-clean text-[10px] tracking-[0.2em] uppercase text-sky-300">
        ORGAN CLOUD 2.0 • RAJAVITHI HOSPITAL COE
      </div>
      <h3 class="font-imax text-lg font-semibold text-white m-0">${escapeHtml(title)}</h3>
      <p class="text-xs sm:text-sm text-slate-300 leading-relaxed m-0">${escapeHtml(body)}</p>
      <div class="pt-2 flex justify-end border-t border-white/15">
        <button id="btnCloseIpModal" type="button" class="hud-pill !px-5">
          ${isEn ? 'Close' : 'ปิดหน้าต่าง'}
        </button>
      </div>
    </div>
  `;
  const closeBtn = document.getElementById('btnCloseIpModal');
  if (closeBtn) closeBtn.addEventListener('click', closeIpModal);
}

function closeIpModal() {
  const modal = document.getElementById('portalIpModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.style.display = 'none';
}

function applyLanguageTexts() {
  const isEn = state.lang === 'en';
  document.documentElement.setAttribute('lang', state.lang);
  try {
    localStorage.setItem('rjcloud_lang_v2', state.lang);
  } catch (_) {}

  const eyebrow = document.getElementById('pearlEyebrow');
  if (eyebrow) {
    eyebrow.textContent = isEn
      ? 'CENTER OF EXCELLENCE • RAJAVITHI HOSPITAL • SINCE 1989'
      : 'ศูนย์ความเป็นเลิศฯ โรงพยาบาลราชวิถี • ตั้งแต่ปี 1989';
  }
  const subtitle = document.getElementById('pearlSubtitle');
  if (subtitle) {
    subtitle.textContent = isEn
      ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital'
      : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี';
  }
  const hint = document.getElementById('pearlHint');
  if (hint) {
    hint.textContent = state.engineReady
      ? isEn
        ? 'Tap GO to launch the 1989 → 2027 WebGPU Cinema Journey'
        : 'กด GO เพื่อเริ่มต้นการเดินทาง 1989 → 2027 พร้อมเสียงบรรยาย'
      : isEn
        ? 'Preparing VALKYRIE X1 • 3D WebGPU Stage & Audio'
        : 'กำลังชาร์จพลังงาน VALKYRIE X1 • เตรียมฉาก 3 มิติและระบบเสียง';
  }

  const heartSub = document.getElementById('heartCaptionSub');
  if (heartSub) {
    heartSub.textContent = isEn
      ? 'One Donor Can Save Up to Eight Lives — Continuing the Gift of Life from 1989 to 2027'
      : 'หนึ่งผู้บริจาค ต่อลมหายใจใหม่ได้ถึงแปดชีวิต — สืบสานความหวังแห่งการปลูกถ่ายอวัยวะตั้งแต่ ค.ศ. 1989 สู่ 2027';
  }

  const footerShort = document.getElementById('portalFooterShort');
  if (footerShort) {
    footerShort.textContent = isEn
      ? '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved'
      : '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์';
  }

  const replayBtn = document.getElementById('btnReplayFlight');
  if (replayBtn) {
    replayBtn.textContent = isEn ? '↺ Replay Journey' : '↺ ชมการเดินทางอีกครั้ง';
  }
  const ipBtn = document.getElementById('btnOpenIpModal');
  if (ipBtn) {
    ipBtn.textContent = isEn ? '© Copyright & Terms' : '© รายละเอียดลิขสิทธิ์และข้อกำหนดการใช้งาน';
  }

  syncAutoFlyBtn();
  syncAudioBtn();
  syncQualityBtn();
  syncTapVoiceHint();
  renderPortals2026();
}

function updateStoryUI(p, activeShot) {
  // Keep legacy ridge hero caption hidden so the 5 giant white IMAX titles shine cleanly
  const ridgeHero = document.getElementById('captionRidgeHero');
  if (ridgeHero) {
    ridgeHero.style.opacity = '0';
    ridgeHero.style.pointerEvents = 'none';
  }

  // Giant White Camera-Synced Everest IMAX Titles
  updateEverestCinemaTitles(p);

  // Scene 04 Diamond Heart "THE GIFT OF LIFE" Caption
  const captionHeart = document.getElementById('captionHeart');
  if (captionHeart) {
    const heartIn = quinticEase(clamp01((p - 0.695) / 0.045));
    const heartOut = 1.0 - quinticEase(clamp01((p - 0.835) / 0.045));
    const heartOp = heartIn * heartOut;
    captionHeart.style.opacity = heartOp > 0.005 ? heartOp.toFixed(3) : '0';
    captionHeart.classList.toggle('is-visible', heartOp > 0.05);
  }

  // Scene 05 Liquid-Glass 3-Portal Showcase Overlay
  const portalsEl = document.getElementById('portalsOverlay');
  const openPortals = state.phase === 'cinema' && p >= 0.892;
  if (portalsEl) {
    const portalAlpha = openPortals ? quinticEase(clamp01((p - 0.892) / 0.055)) : 0.0;
    portalsEl.classList.toggle('is-open', openPortals);
    portalsEl.classList.toggle('is-visible', openPortals);
    portalsEl.classList.toggle('is-interactive', openPortals && portalAlpha > 0.35);
    portalsEl.style.opacity = portalAlpha > 0.004 ? portalAlpha.toFixed(3) : '0';
    portalsEl.style.visibility = portalAlpha > 0.004 ? 'visible' : 'hidden';
    portalsEl.style.pointerEvents = openPortals && portalAlpha > 0.35 ? 'auto' : 'none';
  }
  if (uiCache.portalsOpen !== openPortals) {
    uiCache.portalsOpen = openPortals;
    document.body.classList.toggle('portals-active', openPortals);
    if (openPortals) {
      renderPortals2026();
    }
    positionSkipButton();
  }

  // FPV Optical HUD Overlay
  const fpvEl = document.getElementById('fpvHudOverlay');
  if (fpvEl) {
    const fpvOp = state.phase === 'cinema' ? clamp01(state.fpvBlend) : 0.0;
    fpvEl.style.opacity = fpvOp > 0.01 ? fpvOp.toFixed(3) : '0';
    fpvEl.classList.toggle('is-active', fpvOp > 0.15);
    const horizon = document.getElementById('fpvHorizonRig');
    if (horizon && fpvOp > 0.01 && drone) {
      const tel = drone.getTelemetryState();
      const rollDeg = ((-tel.bank || 0) * 180) / Math.PI;
      const pitchPx = (tel.pitch || 0) * 44;
      horizon.style.transform = `translate3d(0, ${pitchPx.toFixed(1)}px, 0) rotate(${rollDeg.toFixed(1)}deg)`;
    }
  }

  // Right 5-Chapter Rail Indicator
  let chapIdx = 0;
  if (p >= 0.89) chapIdx = 4;
  else if (p >= 0.65) chapIdx = 3;
  else if (p >= 0.42) chapIdx = 2;
  else if (p >= 0.17) chapIdx = 1;
  if (uiCache.lastChapter !== chapIdx) {
    uiCache.lastChapter = chapIdx;
    document.querySelectorAll('.chapter-dot-btn').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === chapIdx);
    });
  }

  // Bottom-Left Lens & Altitude Telemetry
  let lensTxt = '28MM REAR CHASE • VALKYRIE X1';
  let altTxt = 'ALT 7,120M • RONGBUK GLACIER';
  if (activeShot === 'flyby') {
    lensTxt = '35MM PANORAMA FLY-BY • VALKYRIE X1';
    altTxt = 'ALT 7,840M • NORTH COL RIDGE';
  } else if (activeShot === 'fpv') {
    lensTxt = '18MM OPTICAL FPV • VALKYRIE X1';
    altTxt = 'ALT 8,849M • MOUNT EVEREST SUMMIT';
  } else if (activeShot === 'impact') {
    lensTxt = '40MM AURORA CORE • IMPACT LOCK';
    altTxt = 'STRATOSPHERE • POLAR AURORA';
  } else if (p >= 0.89) {
    lensTxt = '28MM SPATIAL PORTALS';
    altTxt = 'ORGAN CLOUD 2.0 • 05 PORTALS';
  } else if (activeShot === 'diamond') {
    lensTxt = '50MM MACRO DIAMOND • n=2.417';
    altTxt = 'THE GIFT OF LIFE • CRYSTAL HEART';
  }

  if (uiCache.lastLensText !== lensTxt) {
    uiCache.lastLensText = lensTxt;
    const el = document.getElementById('lensReadout');
    if (el) el.textContent = lensTxt;
  }
  if (uiCache.lastAltText !== altTxt) {
    uiCache.lastAltText = altTxt;
    const el = document.getElementById('altReadout');
    if (el) el.textContent = altTxt;
  }

  // Bottom-Right Camera Director Chip
  const camTxt = `🎬 ${state.camMode.toUpperCase()} • ${String(activeShot || 'chase').toUpperCase()}`;
  if (uiCache.lastCamChipText !== camTxt) {
    uiCache.lastCamChipText = camTxt;
    const el = document.getElementById('btnCamDirector');
    if (el) el.textContent = camTxt;
  }

  syncTapVoiceHint();
}

// ============================================================================
// 6. SCENE CONTROLLERS & PHASE TRANSITIONS
//    pearl_gate -> paper_prologue (1989) -> 3-Stage Cross-Dissolve
//    -> orbital_takeoff (Data Center -> 4K Earth -> Re-Entry) -> cinema (Everest -> Portals)
// ============================================================================
function createPaperPrologueController({ stateRef }) {
  return {
    update(dt, t) {
      const dur = Math.max(1.0, stateRef.prologueDuration);
      const u = clamp01(stateRef.prologueClock / dur);
      const extraSec = Math.max(0.0, stateRef.prologueClock - dur);

      spaceWorld?.updateCinema?.();
      diamondPortal?.updateIdle?.();
      if (drone && drone.droneRig) {
        drone.droneRig.scale.setScalar(0.0001);
      }

      const prologueData = camDirector.updatePaperPrologueFrame(u, t, extraSec);
      everest.updatePaperPrologue({
        dt,
        t,
        prologueData,
        cameraPos: prologueData.camPos
      });

      engine.updateActLighting({
        dronePos: prologueData.paperPos,
        sunsetStr: 1.0 - prologueData.blizzardIntensity * 0.55,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });

      const dissolveFadeWind =
        stateRef.prologueDissolvePhase === 'in'
          ? Math.max(0.15, 1.0 - stateRef.prologueDissolveT * 0.65)
          : 1.0;
      audio?.updatePrologueWindAudio?.(prologueData.blizzardIntensity * dissolveFadeWind, true);
      setScreenMistOpacity(prologueData.stormWhiteout);

      engine.renderFrame({
        darkFactor: 0.0,
        auroraEnv: 0.0,
        warmGrade: 1.0 - prologueData.blizzardIntensity * 0.65
      });

      return prologueData;
    },
    hide() {
      audio?.stopPrologueWindAudio?.();
      setScreenMistOpacity(0.0);
      setSeamlessDissolveVisual(0.0, 0.0, 0.0);
    }
  };
}

function unlockAndStartPrologueNarration() {
  if (!audio || state.phase !== 'paper_prologue') {
    setPrologueSoundHintVisible(false);
    return;
  }
  state.prologueAutoplayBlocked = false;
  state.prologueVoiceStarted = true;
  setPrologueSoundHintVisible(false);
  audio.playPrologueNarration({
    fromGesture: true,
    onPlaying: () => setPrologueSoundHintVisible(false),
    onEnded: () => {
      state.prologueVoiceFinished = true;
    },
    onBlocked: () => {
      state.prologueAutoplayBlocked = true;
      setPrologueSoundHintVisible(true);
    }
  });
}

function beginContinuousJourneyFromPearlGate() {
  if (!state.engineReady || state.phase !== 'pearl_gate') return;

  audio?.unlockAllAudioOnGesture?.();
  state.audioOn = true;

  const gate = document.getElementById('pearlGateOverlay');
  if (gate) gate.classList.add('is-hidden');

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.add('prologue-active');

  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueDuration = PAPER_PROLOGUE_DURATION;
  state.prologueWaitGrace = 0.0;
  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.prologueVoiceFinished = false;
  state.prologueVoiceStarted = true;
  state.prologueAutoplayBlocked = false;
  state.pendingEverestWelcome = true;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;

  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  setImpactFlashOpacity(0.0);

  audio?.prewarmAllJourneyVoices?.();
  audio?.playPrologueNarration?.({
    fromGesture: true,
    onPlaying: () => setPrologueSoundHintVisible(false),
    onEnded: () => {
      state.prologueVoiceFinished = true;
    },
    onBlocked: () => {
      state.prologueAutoplayBlocked = true;
      setPrologueSoundHintVisible(true);
    }
  });

  syncAudioBtn();
  positionSkipButton();
}

function enterOrbitalLaunchFromPrologue() {
  if (state.phase === 'orbital_takeoff' || state.phase === 'cinema') return;

  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.add('launch-active');

  state.phase = 'orbital_takeoff';
  state.takeoffClock = 0.0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.cutMistFade = 0.0;
  state.prologueDissolvePhase = 'hold';
  state.prologueDissolveT = 0.0;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.pendingEverestWelcome = true;

  camDirector.captureTakeoffStart(null, true);

  if (state.audioOn) {
    if (typeof audio?.crossfadePrologueToOrbitalLaunch === 'function') {
      audio.crossfadePrologueToOrbitalLaunch();
    } else {
      audio?.stopPrologueWindAudio?.();
      audio?.stopPrologueCinemaBed?.(0.85);
      audio?.playOrbitalLaunchSfxOnly?.();
    }
  }

  positionSkipButton();
}

function enterEverestCinemaFromTakeoff(t) {
  if (state.phase === 'cinema') return;

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.remove('launch-active');
  document.body.classList.add('cinema-active');

  state.phase = 'cinema';
  state.autoFly = true;
  state.prologueDissolvePhase = 'none';
  setSeamlessDissolveVisual(0.0, 1.0, 0.0);
  setScreenMistOpacity(0.0);

  const initLook = camDirector.snapToCinemaStart(t);
  drone.handoffToCinema(initLook);

  if (state.audioOn) {
    if (!state.everestBgmStarted) {
      state.everestBgmStarted = true;
      audio?.startEverestKeynoteBgm?.();
    }
    if (!state.orbitalWelcomeStarted && !state.everestWelcomeStarted) {
      state.everestWelcomeStarted = true;
      audio?.startEverestWelcomeNarration?.();
    }
  }

  syncAutoFlyBtn();
  syncAudioBtn();

  // Lock Row-2 SKIP button directly below TH/EN immediately and after HUD slide-in finishes
  positionSkipButton();
  requestAnimationFrame(positionSkipButton);
  setTimeout(positionSkipButton, 260);
  setTimeout(positionSkipButton, 620);
}

function skipDirectlyToPortals() {
  audio?.stopPrologueWindAudio?.();
  audio?.stopPrologueCinemaBed?.(0.25);
  audio?.stopOrbitalCinemaScore?.(0.25);
  audio?.stopDroneRotorSfx?.();

  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  setImpactFlashOpacity(0.0);

  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.phase = 'cinema';
  state.autoFly = false;

  const gate = document.getElementById('pearlGateOverlay');
  if (gate) gate.classList.add('is-hidden');

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.remove('launch-active');
  document.body.classList.add('cinema-active');

  camDirector.snapToPortals();
  renderPortals2026();
  syncAutoFlyBtn();
  syncAudioBtn();
  positionSkipButton();
}

function replayFullJourney() {
  audio?.stopAllAudio?.(false);
  audio?.unlockAllAudioOnGesture?.();
  state.audioOn = true;

  const gate = document.getElementById('pearlGateOverlay');
  if (gate) gate.classList.add('is-hidden');

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('launch-active');
  document.body.classList.remove('cinema-active');
  document.body.classList.remove('portals-active');
  document.body.classList.add('prologue-active');

  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueDuration = PAPER_PROLOGUE_DURATION;
  state.prologueWaitGrace = 0.0;
  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.prologueVoiceFinished = false;
  state.takeoffClock = 0.0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.progress = 0.0;
  state.midProgress = 0.0;
  state.targetProgress = 0.0;
  state.autoFly = true;
  state.impactTriggered = false;
  state.impactPulse = 0.0;
  state.impactShock = 0.0;
  state.cutFlash = 0.0;
  uiCache.portalsOpen = false;
  uiCache.mountainTitleIdx = -1;

  const portalsEl = document.getElementById('portalsOverlay');
  if (portalsEl) {
    portalsEl.classList.remove('is-open', 'is-visible', 'is-interactive');
    portalsEl.style.opacity = '0';
    portalsEl.style.visibility = 'hidden';
    portalsEl.style.pointerEvents = 'none';
  }

  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  setImpactFlashOpacity(0.0);
  const titleLayer = document.getElementById('everestCinemaTitleLayer');
  if (titleLayer) titleLayer.style.opacity = '0';

  audio?.playPrologueNarration?.({
    fromGesture: true,
    onEnded: () => {
      state.prologueVoiceFinished = true;
    }
  });

  syncAutoFlyBtn();
  syncAudioBtn();
  positionSkipButton();
}

// ============================================================================
// 7. INPUT & INTERACTION BINDINGS
// ============================================================================
function bindEvents() {
  const bindClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  bindClick('pearlLaunchBtn', () => beginContinuousJourneyFromPearlGate());

  bindClick('btnPearlLang', () => {
    state.lang = state.lang === 'en' ? 'th' : 'en';
    applyLanguageTexts();
    audio?.prewarmAllJourneyVoices?.();
  });

  bindClick('prologueSoundHint', () => unlockAndStartPrologueNarration());

  bindClick('floatingSkipBtn', () => skipDirectlyToPortals());
  bindClick('btnJumpPortals', () => skipDirectlyToPortals());

  bindClick('btnLang', () => {
    state.lang = state.lang === 'en' ? 'th' : 'en';
    applyLanguageTexts();
    showCinemaToast(state.lang === 'en' ? 'Language: English' : 'ภาษา: ไทย');
    requestAnimationFrame(positionSkipButton);
  });

  bindClick('btnAutoFly', () => {
    if (state.phase !== 'cinema') return;
    if (state.progress >= 0.995) {
      state.progress = 0.0;
      state.midProgress = 0.0;
      state.targetProgress = 0.01;
      state.autoFly = true;
    } else {
      state.autoFly = !state.autoFly;
    }
    syncAutoFlyBtn();
  });

  bindClick('btnLetterbox', () => {
    state.letterbox = !state.letterbox;
    document.body.classList.toggle('letterbox-on', state.letterbox);
    const btn = document.getElementById('btnLetterbox');
    if (btn) btn.classList.toggle('is-active', state.letterbox);
    requestAnimationFrame(positionSkipButton);
  });

  bindClick('btnQuality', () => {
    if (!engine) return;
    engine.applyQualityProfile(!state.ultra);
    syncQualityBtn();
    showCinemaToast(
      state.ultra
        ? `${state.gpuBackend} ULTRA Mode`
        : `${state.gpuBackend} HIGH Performance Mode`
    );
  });

  bindClick('btnAudio', () => {
    if (!audio) return;
    audio.unlockAllAudioOnGesture();
    if (state.audioOn) {
      audio.stopAllAudio(false);
      showCinemaToast(state.lang === 'en' ? 'Audio Muted' : 'ปิดเสียงแล้ว');
    } else {
      state.audioOn = true;
      if (state.phase === 'paper_prologue') {
        unlockAndStartPrologueNarration();
      } else if (state.phase === 'orbital_takeoff') {
        audio.playOrbitalLaunchSfxOnly();
      } else {
        audio.startKeynoteWelcomeExperience({ keepDrone: true });
      }
      showCinemaToast(state.lang === 'en' ? 'Keynote Audio Enabled' : 'เปิดระบบเสียง Keynote แล้ว');
    }
    syncAudioBtn();
  });

  bindClick('btnForceVoiceChip', () => {
    if (!audio) return;
    audio.unlockAllAudioOnGesture();
    state.audioOn = true;
    audio.startKeynoteWelcomeExperience({ keepDrone: true });
    syncAudioBtn();
    syncTapVoiceHint();
  });

  bindClick('btnCamDirector', () => {
    if (!camDirector) return;
    const mode = camDirector.cycleCamMode();
    showCinemaToast(`Camera: ${mode.toUpperCase()}`);
  });

  bindClick('btnReplayFlight', () => replayFullJourney());
  bindClick('btnOpenIpModal', () => openIpModal());

  // 5-Chapter Right Rail Jump Buttons
  document.querySelectorAll('.chapter-dot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.phase !== 'cinema') return;
      const jump = parseFloat(btn.getAttribute('data-jump') || '0');
      if (Number.isFinite(jump)) {
        state.targetProgress = clamp01(jump);
        state.autoFly = jump < 0.96;
        syncAutoFlyBtn();
      }
    });
  });

  // Pointer parallax & Prologue tap-to-unlock fallback
  window.addEventListener(
    'pointermove',
    (ev) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      state.mouseX = (ev.clientX / w) * 2.0 - 1.0;
      state.mouseY = (ev.clientY / h) * 2.0 - 1.0;
    },
    { passive: true }
  );

  window.addEventListener(
    'pointerdown',
    () => {
      if (state.phase === 'paper_prologue' && state.prologueAutoplayBlocked) {
        unlockAndStartPrologueNarration();
      }
    },
    { passive: true }
  );

  // Smooth Wheel Scrubbing during Everest Cinema
  window.addEventListener(
    'wheel',
    (ev) => {
      if (state.phase !== 'cinema') return;
      const modal = document.getElementById('portalIpModal');
      if (modal && !modal.classList.contains('hidden')) return;
      const delta = Math.max(-140, Math.min(140, ev.deltaY || 0));
      if (Math.abs(delta) > 2) {
        state.targetProgress = clamp01(state.targetProgress + delta * 0.00038);
        if (state.targetProgress >= 0.995) {
          state.autoFly = false;
          syncAutoFlyBtn();
        }
      }
    },
    { passive: true }
  );

  // Responsive Resize & Row-2 SKIP Re-Alignment
  window.addEventListener('resize', () => {
    if (!engine) return;
    engine.resize();
    const asp = engine.getViewportAspect();
    everest?.syncResponsiveScale?.(asp);
    diamondPortal?.syncResponsiveScale?.(asp);
    positionSkipButton();
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') closeIpModal();
  });

  window.addEventListener('beforeunload', () => {
    isDisposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    audio?.dispose?.();
    drone?.dispose?.();
    spaceWorld?.dispose?.();
    everest?.dispose?.();
    diamondPortal?.dispose?.();
    engine?.dispose?.();
  });
}

// ============================================================================
// 8. SILENT BACKGROUND WEBGPU SHADER WARMUP (ZERO 86% BOOT STALL!)
// ============================================================================
function scheduleSilentWebGPUWarmup() {
  // Warm up key shaders quietly while user views the breathing Pearl Ceramic GO button
  setTimeout(() => {
    if (isDisposed || state.phase !== 'pearl_gate' || !engine || !camDirector) return;
    try {
      const idlePose = camDirector.updateIdleFrame(0.0);
      drone.updateIdlePose({
        dt: 0.016,
        t: 0.0,
        idlePose,
        chargeProgress: 1.0,
        camPos: camDirector.currentCamPos
      });
      spaceWorld.updateIdle({
        dt: 0.016,
        t: 0.0,
        cameraPos: camDirector.currentCamPos,
        chargeProgress: 1.0
      });
      everest.updateOrbitalReveal({ t: 0.0, cameraPos: camDirector.currentCamPos, reveal01: 0.0 });
      diamondPortal.updateIdle();
      engine.updateActLighting({
        dronePos: idlePose.dronePos,
        sunsetStr: 0.25,
        auroraEnv: 0.0,
        spaceMode: 1.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });
      engine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 0.25 });
    } catch (_) {}
  }, 180);
}

// ============================================================================
// 9. MASTER 60/120 FPS RENDER LOOP
// ============================================================================
function updatePearlGateChargeUI(dt) {
  const fillBar = document.getElementById('pearlFillBar');
  const pctEl = document.getElementById('pearlPctLabel');
  const btn = document.getElementById('pearlLaunchBtn');
  if (!fillBar || !pctEl || !btn) return;

  const target = state.engineReady ? 1.0 : Math.min(0.95, state.bootTargetProgress);
  const rate = state.engineReady ? 2.4 : 1.15;
  state.bootProgress = Math.min(target, state.bootProgress + dt * rate);

  const pct = Math.min(100, Math.round(state.bootProgress * 100));
  fillBar.style.width = `${pct}%`;
  pctEl.textContent = `${pct}%`;

  if (state.engineReady && state.bootProgress >= 0.995) {
    if (!btn.classList.contains('is-ready')) {
      btn.classList.add('is-ready');
      applyLanguageTexts();
      scheduleSilentWebGPUWarmup();
    }
  }
}

function animateLoop(nowMs) {
  if (isDisposed) return;
  rafId = requestAnimationFrame(animateLoop);

  if (!lastFrameMs) lastFrameMs = nowMs;
  const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000.0));
  lastFrameMs = nowMs;
  const t = nowMs * 0.001;

  // Lightweight 1Hz FPS Readout
  fpsAccumFrames += 1;
  if (!fpsLastSampleMs) fpsLastSampleMs = nowMs;
  if (nowMs - fpsLastSampleMs >= 650) {
    const fps = Math.round((fpsAccumFrames * 1000) / Math.max(1, nowMs - fpsLastSampleMs));
    const fpsEl = document.getElementById('fpsReadout');
    if (fpsEl) fpsEl.textContent = `${Math.min(120, Math.max(1, fps))} FPS`;
    fpsAccumFrames = 0;
    fpsLastSampleMs = nowMs;
  }

  // Smooth pointer parallax
  const mouseLerp = 1.0 - Math.exp(-dt * 5.2);
  state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mouseLerp;
  state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mouseLerp;

  // --------------------------------------------------------------------------
  // PHASE 0: PEARL CERAMIC OPENING GATE (0% -> 100% -> BREATHING GO)
  // --------------------------------------------------------------------------
  if (state.phase === 'pearl_gate') {
    updatePearlGateChargeUI(dt);
    return;
  }

  if (!engine || !camDirector || !drone || !spaceWorld || !everest || !diamondPortal) {
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 1: 1989 ORIGAMI PAPER AIRPLANE PROLOGUE + STAGE 1 CLOUD DISSOLVE
  // --------------------------------------------------------------------------
  if (state.phase === 'paper_prologue') {
    state.prologueClock += dt;
    paperPrologue.update(dt, t);

    const voiceStillSpeaking = Boolean(audio?.isPrologueVoicePlaying?.());

    // Begin ethereal 1.25s cloud-dissolve once the paper airplane has soared high
    // AND the 1989 narration has gracefully concluded (or reached the safety cap)
    if (state.prologueDissolvePhase === 'none') {
      if (state.prologueClock >= state.prologueDuration - 0.65) {
        if (!voiceStillSpeaking) {
          state.prologueWaitGrace += dt;
        }
        const readyToDissolve =
          (!voiceStillSpeaking && (state.prologueVoiceFinished || state.prologueWaitGrace >= 0.45)) ||
          state.prologueClock >= state.prologueDuration + 7.5;
        if (readyToDissolve) {
          state.prologueDissolvePhase = 'in';
          state.prologueDissolveT = 0.0;
        }
      }
    } else if (state.prologueDissolvePhase === 'in') {
      const DISSOLVE_IN_SEC = 1.25;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / DISSOLVE_IN_SEC);
      const easeIn = quinticEase(state.prologueDissolveT);
      // Warm alpine pearl cloud blooms softly with dreamy optical lens blur
      setSeamlessDissolveVisual(easeIn, easeIn * 0.14, easeIn * 14.0);
      if (state.prologueDissolveT >= 1.0) {
        enterOrbitalLaunchFromPrologue();
      }
    }
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 2: 28s ORBITAL DATA CENTER -> 4K EARTH -> 3D VOLUMETRIC RE-ENTRY
  // --------------------------------------------------------------------------
  if (state.phase === 'orbital_takeoff') {
    // Stage 2 ('hold'): 0.36s invisible WebGPU warmup breath behind opaque veil while
    // tone shifts smoothly from luminous alpine pearl cloud -> cool deep orbital mist!
    // Stage 3 ('out'): 1.75s silky quintic dissolve-reveal into Launch Bay 01!
    if (state.prologueDissolvePhase === 'hold') {
      const HOLD_SEC = 0.36;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / HOLD_SEC);
      const toneShift = 0.14 + quinticEase(state.prologueDissolveT) * 0.86;
      setSeamlessDissolveVisual(1.0, toneShift, 14.0);
      state.takeoffClock += dt * 0.12;
      if (state.prologueDissolveT >= 1.0) {
        state.prologueDissolvePhase = 'out';
        state.prologueDissolveT = 0.0;
      }
    } else if (state.prologueDissolvePhase === 'out') {
      const DISSOLVE_OUT_SEC = 1.75;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / DISSOLVE_OUT_SEC);
      const revealEase = quinticEase(state.prologueDissolveT);
      const remainingOp = 1.0 - revealEase;
      setSeamlessDissolveVisual(remainingOp, 1.0, remainingOp * 14.0);
      state.takeoffClock += dt;
      if (state.prologueDissolveT >= 1.0) {
        state.prologueDissolvePhase = 'none';
        setSeamlessDissolveVisual(0.0, 1.0, 0.0);
      }
    } else {
      state.takeoffClock += dt;
    }

    const u = Math.min(1.0, state.takeoffClock / Math.max(1.0, state.takeoffDuration));
    const takeoffData = camDirector.updateTakeoffFrame(u, t);

    if (state.cutMistFade > 0.002) {
      state.cutMistFade = Math.max(0.0, state.cutMistFade - dt * 1.65);
    }
    setScreenMistOpacity(Math.max(state.cutMistFade, takeoffData.mistOpacity || 0.0));

    // Trigger 2027 Welcome + Full Legacy Keynote Narration right on 360° Orbital Barrel Roll!
    if (u >= 0.165 && !state.orbitalWelcomeStarted && state.audioOn) {
      state.orbitalWelcomeStarted = true;
      audio?.startOrbital2027AndLegacyNarration?.();
    }

    // Crossfade Orbital Cinema Score -> 124 BPM Apple Keynote BGM as Everest appears below
    if (u >= 0.72 && !state.everestBgmStarted && state.audioOn) {
      state.everestBgmStarted = true;
      audio?.startEverestKeynoteBgm?.();
    }

    drone.updateTakeoffPose({
      dt,
      t,
      takeoffData,
      camPos: camDirector.currentCamPos
    });

    const dTel = drone.getTelemetryState();
    spaceWorld.updateLaunch({
      dt,
      t,
      cameraPos: camDirector.currentCamPos,
      dronePos: dTel.position,
      droneQuat: dTel.quaternion,
      velDir: takeoffData.velDir,
      clampRetract: takeoffData.clampRetract,
      plungeProgress: takeoffData.plungeProgress,
      reentryHeat: takeoffData.reentryHeat,
      meteorTail: takeoffData.meteorTail,
      sonicShock: takeoffData.sonicShock,
      reentryBackdrop: takeoffData.reentryBackdrop,
      snowWindIntensity: takeoffData.snowWindIntensity,
      cloudBreach: takeoffData.cloudBreach,
      spaceFade: takeoffData.spaceFade
    });

    everest.updateOrbitalReveal({
      t,
      cameraPos: camDirector.currentCamPos,
      reveal01: takeoffData.everestReveal
    });
    diamondPortal.updateIdle();

    engine.updateActLighting({
      dronePos: dTel.position,
      sunsetStr: takeoffData.everestReveal,
      auroraEnv: 0.0,
      spaceMode: takeoffData.spaceFade,
      reentryHeat: takeoffData.reentryHeat,
      darkFactor: 0.0
    });

    audio?.updateOrbitalLaunchAudio?.(takeoffData);

    engine.renderFrame({
      darkFactor: 0.0,
      auroraEnv: 0.0,
      warmGrade: 0.35 + takeoffData.everestReveal * 0.65
    });

    if (u >= 1.0) {
      enterEverestCinemaFromTakeoff(t);
    }
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 3: EVEREST 4K CINEMA -> 5 GIANT WHITE TITLES -> DIAMOND HEART -> PORTALS
  // --------------------------------------------------------------------------
  state.cinemaElapsed += dt;

  if (state.autoFly) {
    // Statelier pacing through Everest titles & Diamond Heart reveal (~42s total)
    const speedFactor =
      state.progress > 0.68 && state.progress < 0.89 ? 0.0195 : 0.0245;
    state.targetProgress = clamp01(state.targetProgress + dt * speedFactor);
    if (state.targetProgress >= 0.999) {
      state.targetProgress = 1.0;
      state.autoFly = false;
      syncAutoFlyBtn();
    }
  }

  const prevP = state.progress;
  const smoothA = 1.0 - Math.exp(-dt * 4.4);
  state.midProgress += (state.targetProgress - state.midProgress) * smoothA;
  state.progress += (state.midProgress - state.progress) * smoothA;
  state.scrollVel = Math.abs(state.progress - prevP) / Math.max(0.001, dt);

  const p = state.progress;
  const sunsetStr = 1.0 - quinticEase(clamp01((p - 0.16) / 0.24));
  const cobaltStr =
    quinticEase(clamp01((p - 0.16) / 0.20)) *
    (1.0 - quinticEase(clamp01((p - 0.50) / 0.14)));
  const auroraIn = quinticEase(clamp01((p - 0.50) / 0.12));
  const auroraEnv = auroraIn * (1.0 - quinticEase(clamp01((p - 0.78) / 0.14)));
  const darkFactor = quinticEase(clamp01((p - 0.54) / 0.14));

  const camData = camDirector.updateCinemaFrame({
    dt,
    t,
    p,
    onHeartImpact: () => {
      audio?.playHeartImpactSfx?.();
    }
  });

  spaceWorld.updateCinema();

  drone.updateCinemaPose({
    dt,
    t,
    activeShot: camData.activeShot,
    showFlyingDrone: camData.showFlyingDrone,
    droneVisibleFactor: camData.droneVisibleFactor,
    droneWorldPos: camData.droneWorldPos,
    droneLookTarget: camData.droneLookTarget,
    droneScaleTarget: camData.droneScaleTarget,
    camPos: camData.camPos,
    scrollVel: state.scrollVel,
    auroraEnv,
    airbrakeDeploy: camData.airbrakeDeploy,
    snowWindIntensity: camData.snowWindIntensity
  });

  everest.updateCinema({
    t,
    p,
    cameraPos: camData.camPos,
    sunsetStr,
    cobaltStr,
    auroraEnv,
    darkFactor
  });

  const portalCarry = clamp01((p - 0.805) / 0.175);
  const carryEase = portalCarry * portalCarry * (3.0 - 2.0 * portalCarry);
  const safeDiamondZ = camDirector.getSafeDiamondZ(carryEase);

  diamondPortal.updateCinema({
    t,
    p,
    auroraIn,
    auroraEnv,
    darkFactor,
    impactPulse: state.impactPulse,
    impactShock: state.impactShock,
    smoothMouseX: state.smoothMouseX,
    smoothMouseY: state.smoothMouseY,
    safeDiamondZ,
    aspect: engine.getViewportAspect()
  });

  engine.updateActLighting({
    dronePos: camData.droneWorldPos,
    sunsetStr,
    auroraEnv,
    spaceMode: 0.0,
    reentryHeat: 0.0,
    darkFactor
  });

  setImpactFlashOpacity(state.cutFlash);
  audio?.updateDroneFlightAudio?.(
    p,
    state.scrollVel,
    state.audioOn && p < 0.74,
    camData.airbrakeDeploy,
    camData.snowWindIntensity
  );

  updateStoryUI(p, camData.activeShot);

  engine.renderFrame({
    darkFactor,
    auroraEnv,
    warmGrade: sunsetStr
  });
}

// ============================================================================
// 10. FAST PARALLEL MODULE BOOTSTRAPPER (0% -> 100% -> GO WITH ZERO 86% STALL)
// ============================================================================
async function bootPortalEngine() {
  let bootStep = 'init:dom';
  try {
    ensureDynamicOverlays();
    document.body.classList.add('pearl-gate-active');
    applyLanguageTexts();

    // Start the smooth progress bar animation immediately before network imports finish
    state.bootTargetProgress = 0.24;
    rafId = requestAnimationFrame(animateLoop);

    // Parallel import of all 7 modular engine & world files (eliminates 9-step waterfall!)
    bootStep = 'import:parallel-modules';
    const [
      loadedConfig,
      loadedRenderer,
      loadedCam,
      loadedDrone,
      loadedSpace,
      loadedEverest,
      loadedDiamond,
      loadedAudio
    ] = await Promise.all([
      import(`./config.js${MODULE_CACHE_VER}`),
      import(`./engine/renderer.js${MODULE_CACHE_VER}`),
      import(`./engine/cameraDirector.js${MODULE_CACHE_VER}`),
      import(`./world/droneAero.js${MODULE_CACHE_VER}`),
      import(`./world/spaceDataCenter.js${MODULE_CACHE_VER}`),
      import(`./world/everestWorld.js${MODULE_CACHE_VER}`),
      import(`./world/diamondPortal.js${MODULE_CACHE_VER}`),
      import(`./audio/keynoteAudio.js${MODULE_CACHE_VER}`)
    ]);

    configMod = loadedConfig;
    rendererMod = loadedRenderer;
    PORTALS_LIST = Array.isArray(configMod.PORTALS) ? configMod.PORTALS : [];

    // Merge config defaults while strictly locking our 28s orbital & 11.2s prologue durations
    if (typeof configMod.createInitialState === 'function') {
      const cfgState = configMod.createInitialState();
      Object.assign(state, cfgState, {
        lang: window.__COERJ_PORTAL_INIT_LANG === 'en' ? 'en' : 'th',
        phase: window.__COERJ_PORTAL_SKIP_GATE ? 'cinema' : 'pearl_gate',
        takeoffDuration: ORBITAL_TAKEOFF_DURATION,
        prologueDuration: PAPER_PROLOGUE_DURATION,
        engineReady: false,
        bootTargetProgress: 0.48,
        prologueClock: 0.0,
        prologueWaitGrace: 0.0,
        prologueDissolvePhase: 'none',
        prologueDissolveT: 0.0,
        prologueVoiceFinished: false,
        cutMistFade: 0.0
      });
    }

    state.bootTargetProgress = 0.56;

    // Initialize WebGPU Ultra Renderer (with automatic WebGL2 resilience)
    bootStep = 'init:renderer';
    const stageHost = document.getElementById('stageHost');
    engine = await rendererMod.createWebGPUUltraEngine({ hostEl: stageHost, state });
    state.bootTargetProgress = 0.72;

    // Initialize Camera Director
    bootStep = 'init:cameraDirector';
    camDirector = loadedCam.createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    // Initialize Hero Spacecraft (VALKYRIE X1)
    bootStep = 'init:droneAero';
    drone = loadedDrone.createAeroDrone({ scene: engine.scene });
    state.bootTargetProgress = 0.80;

    // Initialize IMAX Orbital Space Data Center & 4K Earth
    bootStep = 'init:spaceWorld';
    spaceWorld = loadedSpace.createSpaceDataCenter({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    state.bootTargetProgress = 0.88;

    // Initialize Mount Everest Real-DEM World & 1989 Origami Paper Airplane
    bootStep = 'init:everestWorld';
    everest = loadedEverest.createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    // Initialize Polar Aurora, Diamond Crystal Heart & Scene 05 Portal Chamber
    bootStep = 'init:diamondPortal';
    diamondPortal = loadedDiamond.createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    state.bootTargetProgress = 0.94;

    // Initialize 24kHz AI Keynote & IMAX Aerospace Audio Engine
    bootStep = 'init:audio';
    audio = loadedAudio.createKeynoteAudioEngine({
      state,
      onStateChange: () => {
        syncAudioBtn();
        syncTapVoiceHint();
      }
    });

    paperPrologue = createPaperPrologueController({ stateRef: state });

    // Apply responsive scaling & bind all UI/pointer/wheel events
    const asp = engine.getViewportAspect();
    everest.syncResponsiveScale(asp);
    diamondPortal.syncResponsiveScale(asp);
    bindEvents();
    applyLanguageTexts();

    // Pre-cache 1989 Prologue voice quietly while waiting on GO
    audio.prewarmPrologueVoice();

    // Mark Engine Ready -> Smoothly completes 100% -> Reveals breathing GO button!
    state.bootTargetProgress = 1.0;
    state.engineReady = true;

    // Support direct ?view=cards shortcut straight to Scene 05 Portals
    if (window.__COERJ_PORTAL_SKIP_GATE) {
      skipDirectlyToPortals();
    }
  } catch (err) {
    console.error(`[organ cloud 2.0 | ${BUILD_TAG} | ${bootStep}] Startup error:`, err);
    const detailMsg = `[${BUILD_TAG} | ${bootStep}] ${err && err.message ? err.message : String(err)}`;
    if (rendererMod && typeof rendererMod.showEngineErrorBoundary === 'function') {
      const isEn = state.lang === 'en';
      rendererMod.showEngineErrorBoundary(
        isEn ? 'Unable to start 3D WebGPU Engine' : 'ไม่สามารถเริ่มระบบ 3 มิติ WebGPU ได้',
        isEn
          ? 'A module or graphics backend failed during startup. See the diagnostic line below or access Organ Cloud 2.0 directly.'
          : 'เกิดข้อผิดพลาดระหว่างเริ่มระบบกราฟิก 3 มิติ สามารถตรวจสอบรายละเอียดด้านล่างหรือเข้าสู่หน้าเว็บไซต์หลักได้ทันที',
        state.lang,
        detailMsg
      );
    } else if (typeof window.__COERJ_SHOW_WATCHDOG === 'function') {
      window.__COERJ_MAIN_BOOTED = false;
      window.__COERJ_SHOW_WATCHDOG(detailMsg);
    }
  }
}

bootPortalEngine();
